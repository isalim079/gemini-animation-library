import os,sys,runpy
from pathlib import Path
root=Path(__file__).resolve().parent
os.environ.setdefault('EARSHOT_HOME',str(root/'work/earshot-cache'))
os.environ.setdefault('HF_HOME',str(root/'work/huggingface'))
os.environ.setdefault('EARSHOT_THREADS','3')
os.environ.setdefault('MPLCONFIGDIR',str(root/'work/matplotlib'))
sys.path.insert(0,str(root/'work/python-deps'))
sys.path.insert(0,'/Users/salim/earshot')
runpy.run_module('earshot',run_name='__main__')
