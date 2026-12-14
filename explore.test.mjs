import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const js=file('stars.js'),refs=new Set(JSON.parse(file('gita.json')).rows.map(x=>x.ref))
const cycle=[...js.split('const cycle=[')[1].split('function scene')[0].matchAll(/^ \['([\d.]+)'/gm)].map(x=>x[1])
assert.equal(cycle.length,7)
for(const ref of cycle) assert(refs.has(ref))
for(const word of ['#explore','#chapters','#path','#time','a child of the shore','English adaptation','autoRead','kv.path.','pairs.slice(n*10,n*10+10)'])assert(js.includes(word),word)
console.log('Seven sacred time citations and reader entry points checked')
