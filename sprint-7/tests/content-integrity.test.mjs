import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { beats, citations, duration, reflection, source, speakerFor } from '../story.mjs'

const data = readFileSync(new URL('../../gita.json', import.meta.url))
assert.equal(createHash('sha256').update(data).digest('hex'), '622c4ce527bdf58365f89d72041d6292a52673c56b9007dac617098027d0924f')
const {credit, rows} = JSON.parse(data)
const edition = new Map(rows.map(r=>[r.ref, r]))
assert(credit.includes(source.credit) && credit.includes(source.licence))
assert.equal(duration, 75)
assert.deepEqual(beats.map(b=>b.start),[0,9,18,29,42,51,60,69])
assert.deepEqual(beats.map(b=>b.id),['request','sight','radiance','universe','time','fear','consolation','return'])
assert.equal(beats.at(-1).reflection, reflection)
assert.deepEqual(beats.at(-1).refs,['11.51'])
assert.deepEqual(reflection.refs,['11.54','11.55'])
const records = [...beats, reflection]
const refs = records.flatMap(b=>b.refs)
assert.deepEqual(refs, [3,4,8,9,10,11,12,13,14,32,45,46,49,50,51,54,55].map(n=>'11.'+n))
assert.equal(new Set(citations.map(e=>e.edgeId)).size, refs.length)
assert.equal(citations.length, refs.length)
const bilingual = pair => {
  assert.equal(pair.length,2)
  assert.match(pair[0],/[a-z]/i)
  assert.match(pair[1],/\p{Script=Tamil}/u)
  for (const s of pair) assert(s.trim().split(/\s+/u).length < 22,s)
}
for(const b of records){
  bilingual(b.line)
  bilingual(b.speaker)
  if(b!==reflection){bilingual(b.title);bilingual(b.description)}
  for(const ref of b.refs){
    const r=edition.get(ref)
    assert(r?.sa && r.en && r.url === source.url, ref)
    assert(b.speaker.every((s,k)=>s.includes(speakerFor(ref)[k])))
    const e=citations.find(e=>e.from==='arjuna.'+b.id && e.to===source.editionId+'.'+ref)
    assert.equal(e.relation,'cites')
    assert(e.editorialNote)
    assert.deepEqual(e.evidence,[{sourceWorkId:'bhagavad-gita',editionId:source.editionId,reference:ref,url:r.url,supportType:'editorial',reviewStatus:'pending'}])
  }
}
assert.match(edition.get('11.32').sa,/^श्रीभगवानुवाच/)
assert.equal(speakerFor('11.32')[0],'Krishna')
assert.equal(speakerFor('11.49')[0],'Krishna')
assert.equal(speakerFor('11.50')[0],'Sañjaya')
assert.equal(speakerFor('11.51')[0],'Arjuna')
assert.equal(speakerFor('10.8'),null)
console.log('PASS · 8 bilingual beats, 1 reflection, 17 edition-linked citations and speaker boundaries. Editorial review pending.')
