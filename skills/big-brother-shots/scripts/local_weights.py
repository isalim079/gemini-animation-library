"""Check the complete set of files needed by the studio's 4-bit Klein snapshot."""
from pathlib import Path
import os

MODEL = 'mlx-community/flux2-klein-4b-4bit'
REVISION = '860e87183ceb29e39627c0612ebd66d8ea66e68c'
HOME = Path(__file__).resolve().parents[3] / '.cache' / 'huggingface'
os.environ['HF_HOME'] = str(HOME)
SNAPSHOT = HOME / 'hub' / ('models--' + MODEL.replace('/', '--')) / 'snapshots' / REVISION


def missing_files():
    paths = ['tokenizer/' + name for name in ('tokenizer_config.json', 'tokenizer.json', 'chat_template.jinja')]
    for key, count in [('text_encoder', 2), ('transformer', 2), ('vae', 1)]:
        paths.append(key + '/model.safetensors.index.json')
        paths.extend(f'{key}/{index}.safetensors' for index in range(count))
    return [item for item in paths if not (SNAPSHOT / item).is_file() or not (SNAPSHOT / item).stat().st_size]
