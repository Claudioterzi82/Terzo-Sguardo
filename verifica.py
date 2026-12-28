from pathlib import Path
from hashlib import sha256
import json
root = Path(__file__).resolve().parent
items = [x for idx in ('indice.json', 'speciale-cuba.json') for x in json.loads((root/idx).read_bytes())]
errors = 0
for row in items:
    path = root/row['path']
    if not path.is_file() or path.stat().st_size != row['bytes'] or sha256(path.read_bytes()).hexdigest() != row['sha256']:
        print('Da controllare', row['path'])
        errors += 1
print(len(items)-errors, 'file verificati su', len(items))
raise SystemExit(int(bool(errors)))
