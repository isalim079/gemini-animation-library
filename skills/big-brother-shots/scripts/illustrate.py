"""Render keyed local film plates from a shot manifest with the studio's offline MLX model."""
import os, time, sys, json, argparse
from pathlib import Path
from importlib.metadata import version
from local_weights import SNAPSHOT, REVISION, missing_files
os.environ['HF_HUB_OFFLINE']='1'
os.environ['TOKENIZERS_PARALLELISM']='false'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('manifest',type=Path)
parser.add_argument('shots',nargs='+')
parser.add_argument('--wait-for-model',action='store_true')
args=parser.parse_args()
doc=json.loads(args.manifest.read_text())
base=args.manifest.resolve().parent
if doc['revision'] != REVISION:
    sys.exit('Manifest revision differs from installed model')
weights=SNAPSHOT
deadline=time.monotonic()+(1000 if args.wait_for_model else 0)
while missing_files():
    if time.monotonic()>=deadline:sys.exit('Local weights incomplete. Missing ' + ', '.join(missing_files()))
    time.sleep(4)
for subdir in ('assets','qa'):
    (base/subdir).mkdir(exist_ok=True)
if all((base/'assets'/(key+'.png')).is_file() for key in args.shots if key in doc['shots']) and all(key in doc['shots'] for key in args.shots):
    sys.exit(0)
import mlx.core as mx
from mflux.models.flux2.variants import Flux2KleinEdit, Flux2Klein
mx.set_cache_limit(800*1024**2)
model=None
for key in args.shots:
    if not key.replace('_','').isalnum():raise ValueError(key)
    shot=doc['shots'][key]
    dest=base/'assets'/(key+'.png')
    if dest.exists():print('Keeping',dest.name);continue
    files=[base/'assets'/(p+'.png') for p in shot.get('refs',[])]
    if any(not p.exists() for p in files):raise FileNotFoundError(files)
    cls=Flux2KleinEdit if files else Flux2Klein
    if type(model) is not cls:
        import gc
        del model
        gc.collect()
        mx.clear_cache()
        model=cls(model_path=str(weights))
        print('Loaded MFLUX',version('mflux'),model.bits,'bits',cls.__name__,flush=True)
    prompt=shot['text']+' '+doc['style']
    w,h=shot.get('size',[1024,576])
    print('Rendering',key,w,h,flush=True)
    start=time.monotonic()
    x=model.generate_image(seed=shot['seed'],prompt=prompt,width=w,height=h,num_inference_steps=4,**({'image_paths':files} if files else {}))
    x.save(path=str(dest))
    stats=dict(key=key,revision=doc['revision'],model='mlx-community/flux2-klein-4b-4bit',mflux=version('mflux'),
               width=w,height=h,steps=4,prompt=prompt,seed=shot['seed'],refs=shot.get('refs',[]),
               seconds=round(time.monotonic()-start,2),peak_mlx_gb=round(mx.get_peak_memory()/1e9,2))
    (base/'qa'/(key+'.json')).write_text(json.dumps(stats,indent=2))
    print(key,stats['seconds'],stats['peak_mlx_gb'],flush=True)
    del x
    model.prompt_cache.clear()
    mx.clear_cache()
