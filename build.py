"""Build a new static tree with an explicit file list."""
from pathlib import Path
import json,shutil,sys
root=Path(__file__).resolve().parent
three=(Path(sys.argv[2]) if len(sys.argv)>2 else root/'node_modules')/'three'
assert json.loads((three/'package.json').read_text())['version']=='0.180.0'
out=Path(sys.argv[1])/'krishnaverse'
out.mkdir(parents=True,exist_ok=False)
for name in ('index.html','stars.js','stars.css','lotus.svg','gita.json'):
    shutil.copyfile(root/name,out/name)
for name in ('three.module.min.js','three.core.min.js'):
    shutil.copyfile(three/'build'/name,out/name)
shutil.copyfile(three/'LICENSE',out/'LICENSE.txt')
