"""Run at the site root after editing files. Build static, verified offline downloads."""
from pathlib import Path
import json,hashlib,base64,gzip
root=Path(__file__).resolve().parents[1]
target=root/'sw.js'
logic=target.read_text(encoding='utf-8').split('// Worker logic\n',1)[1]
assets={}
groups=[]
group={}
size=0
def sri(data):
    return 'sha256-'+base64.b64encode(hashlib.sha256(data).digest()).decode()
def as_json(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode('utf-8')
for f in sorted(root.rglob('*')):
    rel=f.relative_to(root)
    if not f.is_file() or any(p.startswith('.') for p in rel.parts):continue
    if f.parent==root/'data' and f.match('offline-*.json'):continue
    if rel.parts[0] not in ('images','js','css','fonts','audio','data','vendor','pages') and rel.as_posix() not in ('index.html','source.html','games.html','manifest.webmanifest','voice/Setup.txt','voice/Search.txt'):continue
    raw=f.read_bytes()
    assets[rel.as_posix()]=sri(raw)
    if len(raw)>65000 or f.suffix not in ('.js','.css','.svg','.html','.webmanifest','.txt'):continue
    if size+len(raw)>580000:
        groups.append(group)
        size=0
        group={}
    group[rel.as_posix()]=raw.decode('utf-8')
    size+=len(raw)
if group:groups.append(group)
packs={}
for n,items in enumerate(groups):
    path=f'data/offline-{n}.json'
    data=as_json(items)
    (root/path).write_bytes(data)
    packs[path]=[sri(data),list(items)]
# The compressed OCR core is a data resource. Include it in an integrity-
# checked group, so offline setup has the same delivery path as lesson text.
for name,asset in [('ocr','js/ocr/wasm1.js'),('english-1','js/ocr/english1.js'),('english-2','js/ocr/english2.js')]:
    if any(asset in keys for digest,keys in packs.values()):continue
    path='data/offline-'+name+'.json'
    data=as_json({asset:(root/asset).read_bytes().decode('utf8')})
    (root/path).write_bytes(data)
    packs[path]=[sri(data),[asset]]
# Compress the PDF rendering worker for offline transfer. Its Apache license
# notice is retained in the worker source and the adjacent vendor directory.
for label,file in [('letters','js/note-ink/weights.js'),('vocabulary','js/note-ink/words.js'),('reader','js/ocr/engine.js'),('pdf','vendor/pdf/pdf.worker.min.mjs'), ('viewer','vendor/pdf/pdf.min.mjs'), ('stories','js/games/conversations.js'), ('orbit','js/assistant/orbit.js')]:
    if any(file in keys for digest,keys in packs.values()):continue
    path='data/offline-'+label+'.json'
    data=as_json({'gzip':base64.b64encode(gzip.compress((root/file).read_bytes(),mtime=0)).decode('ascii')})
    (root/path).write_bytes(data)
    packs[path]=[sri(data),[file]]
body=json.dumps(assets,indent=1,sort_keys=True)+';\nconst GROUPS='+as_json(packs).decode()
version=hashlib.sha256((body+logic).encode()).hexdigest()[:16]
target.write_bytes(("const CACHE='neway-shell-"+version+"';\nconst FILES="+body+";\n// Worker logic\n"+logic).encode())
print('Offline cache',version,len(assets),'files',sum((root/f).stat().st_size for f in assets),'bytes',len(assets)-sum(len(keys)-1 for _,keys in packs.values()),'requests')
