import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ages,anchors,sources,questions} from '../ages.mjs'
import {events} from '../astro.mjs'
import {total,share,turns,starts,fromHash,point,advance,initial,toggle,jump,ageAt,tracks,selectEvent} from '../clock.mjs'
import {illumination} from '../illumination.mjs'
import {attitude} from '../../motion.mjs'
const near=(x,y)=>assert(Math.abs(x-y)<.000001,x+' differs from '+y)
test('traditional ages, exact boundaries, proportions and review sources',()=>{
 assert.deepEqual(ages.map(a=>a.years),[1728000,1296000,864000,432000])
 assert.equal(total,4320000)
 assert.deepEqual(starts,[0,.4,.7,.9])
 assert.deepEqual([0,.39999,.4,.7,.9,1].map(ageAt),[0,0,1,2,3,3])
 assert.equal(share.toFixed(3),'1.878')
 assert.equal(turns.toFixed(2),'53.24')
 assert.equal(sources.length,9)
 for(const x of sources)assert(x.url.startsWith('https://'))
})
test('scripture anchors match the edition and all four reading paths',()=>{
 const {rows}=JSON.parse(readFileSync(new URL('../../gita.json',import.meta.url)))
 assert.deepEqual(ages.map(a=>a.reading),['6.26','9.27','9.26','9.14'])
 for(const [i,a] of ages.entries()){
  assert.equal(rows.filter(row=>row.ref===a.reading).length,1)
  const {s,k}=fromHash('#chakra/ages/'+a.id+'/ta')
  assert.equal(k,1);assert.equal(point(s).age,i)
  assert.equal(4-point(s).age,[4,3,2,1][i])
  for(const value of [a.quality,a.story,a.bridge,a.practice,a.name,a.path,a.teaching,a.invitation])assert(value[0]&&/[அ-ஹ]/u.test(value[1]))
  for(const id of a.refs){
   const v=anchors[id]
   assert.equal(v.sanskrit,rows.find(x=>x.ref===id).sa)
   assert(v.iast&&v.meaning[0]&&/[அ-ஹ]/u.test(v.meaning[1]))
  }
 }
 assert.deepEqual(new Set(ages.flatMap(a=>a.refs)),new Set(['3.16','4.7','4.8','8.17','9.7','9.8','10.30']))
})
test('cadence, reverse wrap, independent scales and tilt calibration',()=>{
 const s=initial()
 for(let i=0;i<600;i++)advance(s,.01)
 near(s.pos[0],6/96);s.direction=-1;advance(s,12);near(s.pos[0],1-6/96)
 s.mode=1;s.pos[1]=.2;jump(s,1);assert.equal(s.pos[1],.25)
 s.pos[1]=.3;jump(s,-1);assert.equal(s.pos[1],.25)
 near(s.pos[0],1-6/96)
 s.mode=3;s.direction=1;advance(s,2);near(point(s).days,2)
 assert.deepEqual(attitude(20,4,0,[20,4]),[0,0])
 const [x,y]=attitude(51,4,90,[20,4]);near(x,1);near(y,0)
})
test('links, stepping, filter stability including in-between dates, final boundary',()=>{
 for(const e of events){
  const {s,k}=fromHash('#chakra/history/'+e.id+'/ta')
  assert.equal(k,1);assert.equal(point(s).e,e);near(point(s).myr,e.t)
 }
 const s=initial();s.mode=2;selectEvent(s,'today')
 s.pos[2]+=.5/(events.length-1);near(point(s).myr,2500)
 assert(toggle(s,'life'));near(point(s).myr,2500)
 jump(s,-1);near(point(s).myr,0)
 for(const track of tracks.filter(x=>!['universe','life'].includes(x)))toggle(s,track)
 assert.equal(toggle(s,'universe'),false)
 assert.equal(selectEvent(s,'red-giant'),false)
 assert.equal(advance(s,300),false);near(s.pos[2],1)
})

test('the four illustrations have distinct bilingual titles and local, scoped references',()=>{
 const titles=new Set(),ids=new Set()
 for(let a=0;a<4;a++)for(let lang=0;lang<2;lang++){
  const scene=illumination(a,lang)
  assert.match(scene,/role="img"/)
  const title=scene.match(/<title>(.+?)<\/title>/)[1]
  assert.equal(/[\u0b80-\u0bff]/.test(title),!!lang)
  titles.add(title)
  assert.doesNotMatch(scene,/<script|<foreignObject|href=|<image/)
  assert.match(scene,/prefers-reduced-motion:reduce/)
  const localIds=new Set()
  for(const [,id] of scene.matchAll(/\bid="([^"]+)"/g)){
   assert.ok(id.startsWith('kv-art-'+a+'-'+lang+'-'))
   assert.ok(!ids.has(id),id)
   ids.add(id);localIds.add(id)
  }
  for(const [,id] of scene.matchAll(/url\(#([^)]+)\)/g))assert.ok(localIds.has(id),id)
 }
 assert.equal(titles.size,8)
 assert.equal(illumination(4,0),'')
})

test('every event has a scene and a separately authored reflection with a return to the same age',()=>{
 assert.deepEqual(Object.keys(questions).sort(),events.map(e=>e.id).sort())
 const s=initial()
 s.pos[0]=.674359
 s.mode=2
 for(const e of events){
  assert.equal(e.cue,({universe:'expansion',galaxy:'galaxy',sun:'sun',earth:'earth',life:'earth',future:'sun'})[e.track])
  assert.ok(questions[e.id][0].endsWith('?')&&/[அ-ஹ]/u.test(questions[e.id][1]))
  assert.ok(!('reflection' in e))
  assert.ok(selectEvent(s,e.id))
  s.mode=0
  assert.equal(point(s).age,1)
  assert.equal(point(s).p,.674359)
  s.mode=2
  assert.equal(point(s).e.id,e.id)
 }
})
