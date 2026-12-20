import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {reflection} from '../story.mjs'
const file=f=>read(new URL(f,import.meta.url),'utf8')
const files=['entry','index','scene','story','sequence','playback'].map(f=>file('../'+f+'.mjs'))
const code=files.join('\n'), reader=file('../../stars.js')
for (const lang of reflection.line) assert.ok(reader.includes(lang))
assert.match(reader,/journal\('11\.55',words\(/)
assert.doesNotMatch(code,/indexedDB|cookie|localStorage\.(set|remove)|sendBeacon|sessionStorage|API_KEY|guide-api|new Audio|AudioContext/)
assert.deepEqual(code.match(/\bfetch\([^\n]+/g),["fetch(new URL('../gita.json',import.meta.url),{signal:owner.signal})"])
assert.deepEqual(code.match(/localStorage[^)]*\)/g),["localStorage.getItem('kv7.language')"])
assert.match(files[0],/import\('\.\.\/stars.js\?v=17'\)/)
assert.match(files[1],/import\('\.\/scene.mjs\?v=17'\)/)
assert.match(files[2],/from '\.\.\/three.module.min.js'/)
assert.doesNotMatch(file('../style.css'),/@import|url\(/)
const size=files.reduce((sum,text)=>sum+gzipSync(text).length,0)
assert.ok(size<200000)
console.log('PASS · local source only, existing journal bridge, lazy Three. '+Buffer.byteLength(code)+' bytes joined, '+size+' bytes separately compressed.')

assert.match(file('../../index.html'),/stars\.css\?v=17>/)
assert.match(file('../../atlas.mjs'),/sacred-time\/style\.css\?v=14'/)
