"""Install the pinned illustration model once. Reuse the cache without a network call."""
import os
from local_weights import MODEL, REVISION, SNAPSHOT, missing_files

if missing_files():
    if os.getenv('HF_HUB_OFFLINE', '').upper() in {'1', 'YES', 'TRUE', 'ON'}:
        raise SystemExit('Incomplete offline model. Missing ' + ', '.join(missing_files()))
    os.environ['HF_HUB_DISABLE_XET'] = '1'
    os.environ['HF_HUB_DOWNLOAD_TIMEOUT'] = '120'
    from huggingface_hub import snapshot_download
    snapshot_download(MODEL, revision=REVISION, max_workers=3)
    if missing_files():
        raise SystemExit('Incomplete download. Missing ' + ', '.join(missing_files()))
print(SNAPSHOT)
