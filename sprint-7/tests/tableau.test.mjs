import assert from 'node:assert/strict'
import {shot,countryside} from '../field.mjs'
import {readFileSync} from 'node:fs'
const T=await import(process.env.KV_THREE || 'three')
const scene=new T.Scene(),camera=new T.PerspectiveCamera()
const dawn=new T.Texture(),portraits=new T.Texture()
const stage=countryside(T,scene,dawn,portraits)
const screen=scene.children[0]
const close=(x,y)=>assert(Math.abs(x-y)<1e-6)
let count=0
for(const aspect of [.58,.79,1,1.48,1.77,2.12,2.38]){
 camera.aspect=aspect
 for(const t of [0,4.74,4.75,7,8.99,9,12,14.79,14.8,18,24,0]){
  for(const x of [-.58,0,.58])for(const y of [-.24,0,.24])for(const z of [1,1.22]){
   const f=shot(t,aspect,x,y,z)
   assert.equal(f.id,t<4.75||t>=14.8?0:t<9?1:2)
   assert(f.cx-f.w/2>=-1e-6&&f.cx+f.w/2<=1.000001)
   assert(f.cy-f.h/2>=-1e-6&&f.cy+f.h/2<=1.000001)
   if(f.id===1)assert(f.cy-f.h/2>.503)
   if(f.id===2)assert(f.cy+f.h/2<.497)
   assert(Math.abs(1.5*f.w/f.h/aspect-1)<.002)
   stage.frame(t,camera,x,y,z)
   assert(camera.projectionMatrix.elements.every(Number.isFinite))
   assert.equal(screen.material.uniforms.frame.value,f.id?portraits:dawn)
   close(screen.material.uniforms.crop.value.x,f.cx)
   count++
  }
 }
}
stage.frame(28,camera,0,0,1)
assert(!screen.visible)
stage.frame(2,camera,0,0,1)
assert(screen.visible)
const refs=JSON.parse(readFileSync(new URL('../../gita.json',import.meta.url))).rows
for(const ref of ['2.47','2.48','3.19']){
 const row=refs.find(r=>r.ref===ref)
 assert(row.sa && row.en && row.url==='https://en.wikisource.org/w/index.php?oldid='+row.rev)
}
console.log('PASS portrait framing, reverse angles, seeking and speaker references',count)

import {performanceAt} from '../field.mjs'
for(const cut of [4.75,9,14.8]){
 const before=performanceAt(cut-.00000001),after=performanceAt(cut)
 close(before.blend,.5)
 close(after.blend,.5)
 assert.equal(after.lids+after.mouth+after.brow,0)
}
for(const time of [7,12]){
 const g=performanceAt(time)
 assert.equal(g.lids,1)
 assert(g.mouth>.9)
 stage.frame(time,camera,0,0,1)
 const cloth=scene.getObjectByName('Embroidered silk')
 assert(cloth.visible)
 const vertices=cloth.geometry.attributes.position
 const start=vertices.array.slice()
 for(let i=1;i<=18;i++)stage.frame(time+i/60,camera,0,0,1)
 assert.deepEqual(vertices.array.slice(0,51),start.slice(0,51))
 assert.notDeepEqual(vertices.array,start)
 assert(vertices.array.every(Number.isFinite))
}
const flight=readFileSync(new URL('../flight.mjs',import.meta.url),'utf8')
const moduleUrl='data:text/javascript;base64,'+Buffer.from('const limit=x=>Math.max(0,Math.min(x,1))\n'+flight.slice(flight.indexOf('export function timeWindows'),flight.indexOf('function threeTimes'))).toString('base64')
const {timeWindows}=await import(moduleUrl)
let prev=0
for(let n=0;n<=9000;n++){
 const u=n/1000,a=timeWindows(u),b=timeWindows(9.9-u)
 assert(a.alpha>=0&&a.alpha<=1)
 if(n>=900)close(a.alpha,b.alpha)
 assert(Math.abs(a.alpha-prev)<.006)
 prev=a.alpha
}
for(const [index,u] of [.9,5.4,8.1,7.2,4.5,6.3,1.8,2.7,3.6,9].entries()){
 assert.deepEqual(timeWindows(u),{index,offset:0,alpha:1})
}
for(const u of [0,.45,1.35,2.25,3.15,4.05,4.95,5.85,6.75,7.65,8.55])close(timeWindows(u).alpha,0)
console.log('PASS soft cuts, portrait cues, pinned silk and reversible visions')

for(const who of ['Krishna','Arjuna'])for(const view of ['portrait','chariot']){
 const face=scene.getObjectByName(who+' · '+view)
 const g=face.geometry
 g.computeBoundingBox()
 assert(g.boundingBox.max.z-g.boundingBox.min.z>(view==='portrait'?300:100))
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
 const t=view==='chariot'?2:who==='Krishna'?12:7
 stage.frame(t,camera,0,0,1)
 assert(face.visible)
 const before=face.material.uniforms.motion.value.clone()
 stage.frame(t+.3,camera,0,0,1)
 assert(before.distanceTo(face.material.uniforms.motion.value)>.001)
 stage.frame(29,camera,0,0,1)
 assert(!face.visible)
}
const journey=readFileSync(new URL('../pilgrimage.mjs',import.meta.url),'utf8')
for(const ref of ['4.7','16.21','16.2','2.20','11.15','11.13','10.42','10.20','7.26','18.66']){
 assert(refs.some(r=>r.ref===ref&&r.sa&&r.en))
 assert(journey.includes('Gītā '+ref+"'")&&journey.includes('கீதை '+ref+"'"))
}
console.log('PASS four articulated head meshes and ten bilingual flight references')

// The brief blinks must not pull the entire head down. Replaying a cue
// after a seek must restore the same motion even with the page paused.
const cast=new T.Scene(),reaction=new T.Texture()
const portraitsRig=countryside(T,cast,dawn,portraits,reaction)
camera.aspect=390/844
for(const [name,t,blink,iris] of [
 ['Arjuna',6.39,8.225,[819,931]],['Krishna',11.68,10.13,[705,821]]
]){
 const head=cast.getObjectByName(name+' · portrait')
 const pearl=cast.getObjectByName(name+' · pearl')
 assert(head.geometry.attributes.localPose.normalized)
 assert(pearlHasDepth(pearl))
 const pose=at=>{
  portraitsRig.frame(at,camera,0,0,1)
  const u=head.material.uniforms
  return [u.gaze,u.performance,u.motion,pearl.material.uniforms.motion].flatMap(a=>a.value.toArray())
 }
 const initial=pose(t)
 assert(pearl.visible&&head.visible)
 assert(initial.every(Number.isFinite))
 const f=shot(t,camera.aspect)
 for(const pixel of iris)assert(Math.abs(pixel/1536-f.cx)<.45*f.w)
 assert(performanceAt(t).lids>0&&performanceAt(t).lids<1)
 assert(performanceAt(blink).lids>.99&&performanceAt(blink).bow===0)
 assert.notDeepEqual(initial,pose(blink))
 pose(28)
 assert(!pearl.visible&&!head.visible)
 assert.deepEqual(initial,pose(t))
}
function pearlHasDepth(mesh){
 mesh.geometry.computeBoundingBox()
 const {min,max}=mesh.geometry.boundingBox
 return max.z-min.z>10
}
assert(performanceAt(13.25).smile===1)
console.log('PASS eyelid, gaze and breath cues, portrait framing, 3D pendants and seek replay')
