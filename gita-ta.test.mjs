import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const rows = JSON.parse(read('gita.json')).rows
const raw = read('gita-ta.json')
const tamil = JSON.parse(raw)
const credits = read('gita-ta.md')
const lengths = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78]
const refs = lengths.flatMap((length, i) => Array.from({length}, (_, j) => (i+1)+'.'+(j+1)))
assert.equal(refs.length, 701)
assert.deepEqual(rows.map(row => row.ref), refs)
assert.deepEqual(Object.keys(tamil), refs)
assert.equal(new Set(Object.values(tamil)).size, refs.length)
assert.equal([...raw.matchAll(/"\d+\.\d+"\s*:/g)].length, refs.length, 'duplicate references')
assert.match(credits, /https:\/\/creativecommons.org\/licenses\/by-sa\/4\.0\//)
const sources = [...credits.matchAll(/\[(\d+)\]\(https:\/\/ta\.wikisource\.org\/w\/index\.php\?oldid=(\d+)\) \| (\d+) \|/g)]
assert.deepEqual(sources.map(m => [+m[1], +m[3]]), lengths.map((n,i) => [i+1, n]))
assert.equal(new Set(sources.map(m => m[2])).size, 18)

const speakers = [
  [/धृतराष्ट्र उवाच/, /திருதராஷ்டிரன் சொல்லுகிறான்:/],
  [/सञ्जय उवाच/, /ச(?:ஞ்ஜ|ஞ்ச)யன் (?:சொல்லுகிறான்|சொல்லிக் கொண்டு வருகிறான்):/],
  [/अर्जुन उवाच/, /அர்ஜுனன் சொல்லுகிறான்:/],
  [/श्रीभगवानुवाच/, /(?:பகவான்|கடவுள்) சொல்லுகிறான்:/]
]
let changes = 0
for (const {ref,sa} of rows) {
  const line = tamil[ref]
  assert.equal(typeof line, 'string', ref)
  assert.equal(line, line.trim().normalize('NFC'), ref)
  assert.ok(line.length >= 50, ref)
  assert.match(line, /\p{Script=Tamil}/u, ref)
  assert.doesNotMatch(line, /[\p{Script=Latin}\p{Script=Devanagari}\d\n*^<>\[\]{}\uFFFD]|\s\s/u, ref)
  assert.doesNotMatch(line, /(?:பகவான்|அர்ஜுனன்|கடவுள்|சஞ்ஜயன்|சஞ்சயன்|திருதராஷ்டிரன்) சொல்லுகிறான்:$/u, ref)
  const from = speakers.findIndex(([pattern]) => pattern.test(sa))
  const to = speakers.findIndex(([,pattern]) => pattern.test(line))
  assert.equal(to, from, 'speaker mismatch in '+ref)
  if (from >= 0) changes++
}
assert.equal(changes, 60)
assert.match(tamil['2.47'], /தொழில் செய்யத்தான்/)
assert.match(tamil['11.32'], /காலமே நான்/)
assert.match(tamil['13.1'], /அறிய விரும்புகிறேன்/)
assert.match(tamil['13.2'], /இந்த உடம்பு/)
assert.match(tamil['13.35'], /பரம்பொருளை அடைகின்றனர்/)
assert.match(tamil['18.65'], /என்னை வணங்கு/)
assert.match(tamil['18.66'], /என்னையே சரண் புகு/)
assert.match(tamil['18.78'], /இஃதென் மதம்/)
console.log('PASS Tamil edition, 701 verses, 18 chapters, 60 speaker headings, '+gzipSync(raw).length+' bytes gzip')

import {loadEdition,loadTamil,tamilRevision,tamilCitation,license} from './gita-edition.mjs'
for(const [i,source] of sources.entries()){
 assert.equal(tamilRevision((i+1)+'.1'),'https://ta.wikisource.org/w/index.php?oldid='+source[2])
 assert.ok(tamilCitation((i+1)+'.1').includes(license))
}
const previousFetch=globalThis.fetch
try{
 // A partial response must never displace a working edition or poison a later retry.
 globalThis.fetch=async()=>Response.json({'1.1':tamil['1.1']})
 assert.deepEqual(await loadTamil(),{})
 globalThis.fetch=async url=>url.pathname.endsWith('/gita.json')?Response.json({rows}):new Response('',{status:503})
 const fallback=await loadEdition()
 assert.ok(fallback.rows.every(row=>row.en&&row.sa&&!row.ta))
 let requested=0
 globalThis.fetch=async url=>{
  if(url.pathname.endsWith('/gita.json'))return Response.json({rows})
  assert.equal(url.pathname.split('/').pop(),'gita-ta.json')
  requested++
  return Response.json(tamil)
 }
 const [a,b]=await Promise.all([loadEdition(),loadEdition()])
 assert.equal(requested,1)
 assert.ok(a.rows.every(row=>row.ta===tamil[row.ref]))
 assert.deepEqual(a,b)
}finally{globalThis.fetch=previousFetch}
const pairings=JSON.parse(read('stars.js').split('const readings=')[1].split(';\nconst invitations=')[0])
assert.equal(pairings.length,42)
for(const [a,b,title,note,titleTa,noteTa] of pairings){
 assert.ok(tamil[a]&&tamil[b]&&title&&note)
 assert.match(titleTa,/\p{Script=Tamil}/u)
 assert.match(noteTa,/\p{Script=Tamil}/u)
}
console.log('PASS Tamil supplement reuse, interrupted transfer, retry, 18 citation revisions, 42 bilingual prompts')
