import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const js=readFileSync('stars.js','utf8').split('function openGarden(){')[1]
const stories=JSON.parse(js.split('const petals = ')[1].split('const art=')[0])
const refs=new Set(JSON.parse(readFileSync('gita.json')).rows.map(r=>r.ref))
assert.equal(stories.length,18)
for(const [j,r] of stories.entries()){
 assert.ok(refs.has((j+1)+'.'+r[0]))
 assert.equal(r.length,7)
 for(const k of [2,4,6]){assert.match(r[k],/\p{Script=Tamil}/u);assert.match(r[k-1],/[a-z]/)}
 for(const k of [5,6])assert.equal(r[k].split(' / ').length,2)
}
const art=JSON.parse(js.split('const art=')[1].split('\n')[0])
assert.equal(art.length,3)
for(const a of art)assert.equal(Buffer.from(a,'base64').toString('ascii',8,12),'WEBP')
assert.doesNotMatch(js,/fetch\(|getUserMedia|localStorage\.setItem|XMLHttpRequest/)
console.log('18 bilingual stories, songs and references, three WebP sheets, child module boundary passed')
