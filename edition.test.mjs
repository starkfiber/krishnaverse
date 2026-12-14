import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const js=readFileSync('stars.js','utf8')
const edition=JSON.parse(js.split('const printed=')[1].split(';\nfunction original')[0])
assert.equal(Object.keys(edition).length,110)
for(let i=0;i<110;i++){
 const ref=(1+Math.floor(i/10))+'.'+(i%10+1)
 const [ta,en,page,bits]=edition[ref]
 assert.equal(ta.split('\n').length,2)
 assert.ok(!ta.includes('\0')&&en.length)
 assert.equal(en==='--',ref==='8.7')
 assert.equal(page,5+i+Math.floor(i/10))
 const buf=Buffer.from(bits,'base64')
 assert.equal(buf.readUInt32BE(16),960)
 assert.equal(buf.readUInt32BE(20),101)
}
const lyrics=JSON.parse(js.split('const lyrics=')[1].split('\n')[0])
assert.equal(lyrics.length,36)
for(const v of lyrics){assert.equal(v.length,8);assert.ok(v.every(Boolean))}
console.log('PASS 110 printed Tamil panels, 109 English lines and 8.7 dash, 36 two-verse lyrics')
