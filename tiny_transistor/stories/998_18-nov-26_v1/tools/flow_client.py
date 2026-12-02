"""Call the existing Flow MCP owner's HTTP interface without exposing credentials."""
import json
import os
import sys
import urllib.request
from pathlib import Path

original = '--original' in sys.argv
sys.argv = [a for a in sys.argv if a != '--original']
method = sys.argv[1]
arg = sys.argv[2] if len(sys.argv) > 2 else '{}'
args = json.loads(Path(arg[1:]).read_text() if arg.startswith('@') else arg)
root = Path(__file__).resolve().parents[1]
local = (root / 'runtime/token').exists() and not original
token = ((root / 'runtime/token') if local else (Path.home() / '.flow-mcp/token')).read_text().strip()
port = 8788 if local else 8787
request = urllib.request.Request(
    f'http://127.0.0.1:{port}/api/' + method,
    data=json.dumps(args).encode(),
    headers={'Content-Type': 'application/json', 'x-flow-token': token},
)
try:
    with urllib.request.urlopen(request, timeout=55) as response:
        result = json.load(response)
except urllib.error.HTTPError as exc:
    result = {'error': exc.read().decode(), 'status': exc.code}
if len(sys.argv) > 3:
    Path(sys.argv[3]).write_text(json.dumps(result, indent=2))
if isinstance(result, dict) and 'jobs' in result:
    display = {k: v for k, v in result.items() if k != 'jobs'}
    display['jobs'] = [{k:v for k,v in j.items() if k != 'prompt'} for j in result['jobs']]
else:
    display = result
if method == 'status' and isinstance(display, dict):
    display['jobs'] = [{k:v for k,v in j.items() if k in ('id','status','credits','progress','files','error')} for j in display.get('jobs',[])]
print(json.dumps(display, indent=None if method in ('status','wait') else 2))
