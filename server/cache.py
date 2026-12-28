"""Rebuild the offline asset index after editing or adding files, before deploying."""
from pathlib import Path
import json,hashlib,base64
root=Path(__file__).resolve().parents[1]
target=root/'sw.js'
logic=target.read_text(encoding='utf-8').split('// Worker logic\n',1)[1]
assets={}
for f in sorted(root.rglob('*')):
    rel=f.relative_to(root)
    if not f.is_file() or any(p.startswith('.') for p in rel.parts):continue
    if rel.parts[0] not in ('images','js','css','fonts','audio','data','vendor','pages') and str(rel) not in ('index.html','source.html','games.html','manifest.webmanifest','voice/Setup.txt','voice/Search.txt'):continue
    assets[rel.as_posix()]='sha256-'+base64.b64encode(hashlib.sha256(f.read_bytes()).digest()).decode()
body=json.dumps(assets,indent=1,sort_keys=True)
version=hashlib.sha256((body+logic).encode()).hexdigest()[:16]
target.write_bytes(("const CACHE='neway-shell-"+version+"';\nconst FILES="+body+";\n// Worker logic\n"+logic).encode())
print('Offline cache',version,len(assets),'files',sum((root/f).stat().st_size for f in assets),'bytes')
