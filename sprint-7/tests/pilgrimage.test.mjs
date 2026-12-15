import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { lenses } from '../lenses.mjs'
import { parse, path, hue, generator, journey, fly, perception, clearance, glide, glideStart } from '../route.mjs'
import { attitude } from '../../motion.mjs'

const ids = ['space','time','worlds','elements','life','qualities','action','mind','bond','devotion']
const refs = ['11.20','7.26','11.13','7.4','11.7','14.10','2.47','2.67','11.42','11.54']
const revisions = {2:'9206900', 7:'9475755', 11:'9822557', 14:'9816245'}
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-10, a+' ≠ '+b)

test('the ten lenses have distinct bilingual readings and deep links in both languages', () => {
  assert.deepEqual(lenses.map(l=>l.id),ids)
  assert.deepEqual(lenses.map(l=>l.term),[
    'Deśa','Kāla','Loka','Bhūta','Jīva','Guṇa','Karma','Indriya / Manas','Sambandha','Bhakti'
  ])
  for (const field of ['name','line','reflection','insight']) {
    for (const k of [0,1]) assert.equal(new Set(lenses.map(l=>l[field][k])).size,ids.length,field)
    for (const lens of lenses) {
      const pair = lens[field]
      assert.equal(pair.length,2)
      assert.match(pair[0],/[a-z]/i)
      assert.match(pair[1],/\p{Script=Tamil}/u)
      if (field==='reflection') for (const question of pair) assert.match(question,/^[^?]+\?$/u)
    }
  }
  for (const [at,id] of ids.entries()) {
    for (const [k,lang] of ['en','ta'].entries()) assert.deepEqual(parse('#beyond/'+id+'/'+lang),{at,k})
  }
  assert.deepEqual(parse('#beyond'),{at:0,k:0})
  assert.deepEqual(parse('#beyond/ta'),{at:0,k:1})
  assert.deepEqual(parse('#beyond/unknown/ta'),{at:0,k:1})
})

test('each lens points to its own passage and chapter revision in the pinned Gītā', () => {
  const bytes = readFileSync(new URL('../../gita.json',import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '622c4ce527bdf58365f89d72041d6292a52673c56b9007dac617098027d0924f')
  const {credit,rows} = JSON.parse(bytes)
  assert.match(credit,/Annie Besant, 4th ed\. \(1922\).*English Wikisource contributors.*CC BY-SA 4\.0/)
  assert.deepEqual(lenses.map(l=>l.ref),refs)
  for (const {ref,id} of lenses) {
    const matches = rows.filter(r=>r.ref===ref)
    assert.equal(matches.length,1,id)
    const [row] = matches
    assert.match(row.sa,/\p{Script=Devanagari}/u)
    assert.match(row.en,/[a-z]/i)
    assert.equal(row.rev,revisions[ref.split('.')[0]],id)
    assert.equal(row.url,'https://en.wikisource.org/w/index.php?oldid='+row.rev,id)
  }
})

test('both passage choices are valid and every starting lens can reach every other one', () => {
  assert.equal(path.length,ids.length)
  assert.equal(hue.length,ids.length)
  for (const [i,choices] of path.entries()) {
    assert.equal(choices.length,2)
    assert.equal(new Set([i,...choices]).size,3,ids[i])
    for (const n of choices) assert.ok(Number.isInteger(n) && ids[n],ids[i])
    assert.ok(Number.isInteger(hue[i]) && hue[i]>=0 && hue[i]<=0xffffff)
  }
  for (const start of path.keys()) {
    const seen = new Set([start])
    for (const i of seen) for (const target of path[i]) seen.add(target)
    assert.equal(seen.size,ids.length,ids[start])
  }
})

test('seeded journeys replay both directions and only suggest available paths', () => {
  const signs = new Set(), phases = new Set()
  const seen = path.map(()=>new Set())
  for (const seed of [0xffffffff,...Array.from({length:32},(_,i)=>i)]) {
    const a = generator(seed), b = generator(seed)
    for (let i=0;i<24;i++) {
      const v = a()
      assert.ok(v>=0 && v<1)
      assert.equal(v,b())
    }
    const walk = journey(seed), replay = journey(seed)
    signs.add(walk.sign)
    phases.add(walk.phase)
    assert.ok(Number.isFinite(walk.phase))
    assert.equal(walk.phase,replay.phase)
    assert.equal(walk.sign,replay.sign)
    assert.deepEqual(walk.destination,replay.destination)
    assert.equal(walk.destination.length,ids.length)
    walk.destination.forEach((target,i)=>seen[i].add(target))
    // The path winds about the depth axis, including between numbered stops.
    let prev = walk.position(0)
    assert.deepEqual(prev,replay.position(0))
    for (let u=.25;u<=ids.length-1;u+=.25) {
      const p = walk.position(u)
      assert.deepEqual(p,replay.position(u))
      assert.ok([p.x,p.y,p.z].every(Number.isFinite))
      assert.ok(p.z<prev.z)
      assert.equal(Math.sign(prev.y*p.x-prev.x*p.y),walk.sign)
      const mid = walk.position(u-.125)
      assert.ok(Math.hypot(mid.x-(prev.x+p.x)/2,mid.y-(prev.y+p.y)/2)>1e-6)
      prev = p
    }
  }
  assert.deepEqual(signs,new Set([1,-1]))
  assert.ok(phases.size>1)
  seen.forEach((choices,i)=>assert.deepEqual(choices,new Set(path[i]),ids[i]))
})

test('flights from all stops and fractional scrub positions ease to the target without overshoot', () => {
  for (const from of [...ids.keys(),.125,4.625,8.999]) for (const to of ids.keys()) {
    near(fly(from,to,-1),from)
    near(fly(from,to,0),from)
    const direction = Math.sign(to-from)
    let prev = from, between = false
    for (let tick=1;tick<=240;tick++) {
      const p = fly(from,to,tick/30)
      assert.ok(Number.isFinite(p))
      if (direction===0) near(p,from)
      else {
        assert.ok(direction*(p-prev)>=-1e-10)
        assert.ok(direction*(to-p)>=-1e-10)
        if (Math.abs(p-from)>1e-10 && Math.abs(p-to)>1e-10) between=true
      }
      prev=p
    }
    assert.equal(between,from!==to)
    near(prev,to)
    near(fly(from,to,60),to)
  }
})

test('tilt follows the calibrated screen axes in both landscapes and clamps extremes', () => {
  const origin = [30,-12]
  for (const [angle,x,y] of [[0,.25,.5],[90,.5,-.25],[180,-.25,-.5],[270,-.5,.25],[-90,-.5,.25],[360,.25,.5]]) {
    const [dx,dy] = attitude(45.5,-5.25,angle,origin)
    near(dx,x)
    near(dy,y)
    for (const neutral of attitude(...origin,angle,origin)) near(neutral,0)
  }
  assert.deepEqual(attitude(150,-89,0,origin),[-1,1])
  assert.deepEqual(attitude(-90,89,0,origin),[1,-1])
})

test('crossing ±180° uses the short pitch arc on either screen axis', () => {
  for (const sign of [1,-1]) {
    const origin = [179*sign,15]
    const [x,y] = attitude(-179*sign,15,0,origin)
    near(x,0)
    near(y,sign*2/31)
    const [rx,ry] = attitude(-179*sign,15,90,origin)
    near(rx,sign*2/31)
    near(ry,0)
  }
})

test('mixing the light never mixes readings or skips a neighbouring lens',()=>{
 const weights=new Float32Array(10)
 for(let n=-10;n<=910;n++){
  const u=n/100
  assert.equal(perception(u,weights),weights)
  const centre=Math.max(0,Math.min(u,9))
  assert.ok(weights.every((w,i)=>w>=0&&w<=1&&(!w||Math.abs(i-centre)<1)))
  assert.ok(Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-6)
  if(Number.isInteger(centre))assert.equal(weights[centre],1)
 }
})
test('planets recede at the focal point and reappear on the journey',()=>{
 for(const r of [.1,.3,.6]){
  near(clearance(0,r,.35,1),.028)
  near(clearance(0,r,.35,0),1)
  near(clearance(2,r,.35,1),1)
  let prev=0
  for(let j=0;j<200;j++){
   const f=clearance(j/100,r,.35,1)
   assert.ok(f>=prev&&f<=1);prev=f
  }
 }
})
test('a visit needs no profile, remote model, location or sensor log',()=>{
 const src=['pilgrimage','flight','motifs','lenses','route','../motion'].map(f=>readFileSync(new URL('../'+f+'.mjs',import.meta.url),'utf8')).join('\n')
 assert.doesNotMatch(src,/localStorage|sessionStorage|indexedDB|sendBeacon|geolocation|\.cookie|WebSocket|XMLHttpRequest/)
 assert.deepEqual(src.match(/\bfetch\([^\n]+/g),["fetch(new URL('../gita.json',import.meta.url))"])
 assert.match(src,/crypto.getRandomValues/)
})


test('roaming is continuous from the current point and returns along the spiral',()=>{
 const seen=new Set()
 for(let i=0;i<=1200;i++){
  const u=i*9/1200
  for(const d of [-1,1]){
   const p=glideStart(u,d)
   assert.ok(Math.abs(glide(p).position-u)<1e-6)
   assert.equal(glide(p).dir,d)
   near(glide(p+20).position,glide(p).position)
   near(glide(p).position,glide(20-p).position)
  }
  const here=glide(i/60).position
  assert.ok(here>=0&&here<=9)
  assert.ok(Math.abs(here-glide((i+1)/60).position)<.023)
  seen.add(Math.round(here))
 }
 assert.equal(seen.size,10)
 for(const fps of [30,60,120]){
  let p=0
  for(let i=0;i<fps*130;i++)p=(p+1/fps/6.5)%20
  near(glide(p).position,0)
 }
})

import {pilot} from '../route.mjs'
test('Manual flight visits each lens in both directions and brakes within the route',()=>{
 for(const hz of [30,60,120]){
  const craft=pilot(), zero={x:0,y:0}
  let u=0
  for(const direction of [1,-1]){
   const seen=new Set()
   craft.state.throttle=direction
   for(let i=0;i<21*hz;i++){
    u=craft.step(1/hz,u,{x:direction,y:-direction},zero)
    seen.add(Math.round(u))
    assert.ok(Math.abs(craft.state.x)<=3.6&&Math.abs(craft.state.y)<=2.4)
   }
   assert.equal(seen.size,10)
   assert.equal(u,direction>0?9:0)
   assert.equal(craft.state.throttle,0)
  }
  craft.state.throttle=1
  for(let i=0;i<hz;i++)u=craft.step(1/hz,u,zero,zero)
  const coast=u
  craft.state.throttle=0
  for(let i=0;i<2*hz;i++)u=craft.step(1/hz,u,zero,zero)
  assert.ok(u>coast&&u<coast+.09)
  assert.equal(craft.state.v,0)
  craft.reset()
  assert.deepEqual(craft.state,pilot().state)
 }
})
