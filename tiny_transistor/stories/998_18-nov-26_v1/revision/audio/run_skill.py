import os,sys,runpy
from pathlib import Path
root=Path(__file__).resolve().parent
os.environ.setdefault('EARSHOT_HOME',str(root/'work/earshot-cache'));os.environ.setdefault('EARSHOT_THREADS','3');os.environ.setdefault('EARSHOT_OFFLINE','1');os.environ.setdefault('MPLCONFIGDIR',str(root/'work/matplotlib'))
sys.path.insert(0,str(root/'work/python-deps'));sys.path.insert(0,'/Users/salim/earshot')
script=sys.argv.pop(1)
runpy.run_path('/Users/salim/.agents/skills/real-sound/scripts/'+script,run_name='__main__')
