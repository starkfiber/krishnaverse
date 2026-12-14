import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = name => readFileSync(new URL(name,import.meta.url),'utf8')
const js=read('stars.js')
const pairs=JSON.parse(js.split(',pairs=')[1].split(',titles=')[0])
const refs=new Map(JSON.parse(read('gita.json')).rows.map(r=>[r.ref,r]))
assert.equal(pairs.length,110)
for(const [i,[id,ref,en,ta]] of pairs.entries()){
 assert.equal(id,Math.floor(i/10)+1+'.'+(i%10+1))
 assert.ok(refs.get(ref)?.sa && refs.get(ref).en && refs.get(ref).url,id)
 assert.match(en,/[a-z]/)
 assert.match(ta,/\p{Script=Tamil}/u)
}
for(const k of [2,3]) assert.equal(new Set(pairs.map(p=>p[k])).size,110)
assert.equal(JSON.parse(js.split('const themesTogether=')[1].split(';')[0]).length,11)
console.log('110 paired reflections in two languages, 11 chapter themes,',new Set(pairs.map(p=>p[1])).size,'distinct verses')
