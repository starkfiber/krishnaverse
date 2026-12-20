import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const names=readdirSync('paintings')
const seen=new Set()
for(let c=1;c<=11;c++)for(let i=1;i<=10;i++){
 const ref=c+'.'+i
 const files=names.filter(n=>n.startsWith('ik-'+ref+'-'))
 assert.ok(files.length,ref)
 const data=readFileSync('paintings/'+files.sort().at(-1))
 assert.equal(data.toString('ascii',8,12),'WEBP')
 seen.add(createHash('sha256').update(data).digest('hex'))
}
assert.equal(seen.size,110)
