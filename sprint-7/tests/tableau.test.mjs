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
