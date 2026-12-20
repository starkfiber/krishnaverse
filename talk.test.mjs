import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {editionSource,parseReference,restorePassages} from './talk-data.mjs'

const {rows}=JSON.parse(readFileSync(new URL('./gita.json',import.meta.url),'utf8'))
const edition=new Map(rows.map(row=>[row.ref,row]))
assert.deepEqual(restorePassages(null,edition).map(item=>item.ref),['2.47','2.48','3.19'])
assert.deepEqual(restorePassages('[]',edition),[])
assert.deepEqual(restorePassages('broken',edition),restorePassages(null,edition))
const saved=[{ref:'3.19',note:'My introduction'},{ref:'2.47',note:'<script>shown as text</script>'}]
assert.deepEqual(restorePassages(JSON.stringify([...saved,saved[0],null,{ref:'99.2'}]),edition),saved)
assert.equal(parseReference(' 06 : 26 '),'6.26')
assert.equal(parseReference('6.26.1'),null)
for(const {url,rev} of rows)assert.equal(editionSource(url),'https://en.wikisource.org/w/index.php?oldid='+rev)
assert.equal(editionSource('https://example.org/?oldid=1'),null)
console.log('PASS · Gītā talk defaults, saved order and notes, reset recovery, references and source revisions')
import {reflections,defaultPassages} from './talk-data.mjs'
assert.equal(parseReference('௦௬.௨௬'),'6.26')
for(const ref of defaultPassages)assert.ok(reflections[ref])
for(const [ref,copy] of Object.entries(reflections)){
 assert.ok(edition.has(ref))
 assert.match(copy,/[அ-ஹ]/)
}
