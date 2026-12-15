import assert from 'node:assert/strict'
import {tableau} from '../field.mjs'
import {readFileSync} from 'node:fs'
const T=await import(process.env.KV_THREE || 'three')
const carriage=new T.Group()
const {stage,pose}=tableau(T,carriage)
const people=['Krishna','Arjuna'].map(name=>stage.getObjectByName(name))
const sample=t=>{
 pose(t);stage.updateMatrixWorld(true)
 return people.map(person=>{
  assert.equal(person.children.filter(c=>c.name==='Breath').length,1)
  const hands=[]
  person.traverse(n=>{
   if(n.name==='Palm')hands.push(new T.Vector3().setFromMatrixPosition(n.matrixWorld))
   assert(n.matrixWorld.elements.every(Number.isFinite))
  })
  assert.equal(hands.length,2)
  return {hands,gaze:person.getObjectByName('Gaze').rotation.x}
 })
}
let calls=0,triangles=0
stage.traverse(m=>{
 if(!m.isMesh)return
 calls++
 const g=m.geometry
 assert(g.attributes.position.array.every(Number.isFinite))
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 triangles+=g.index.count/3
})
assert(calls<=24 && triangles<150000)
const a=sample(0),b=sample(4),c=sample(14)
assert(b[1].gaze>a[1].gaze)
assert(c[0].hands[0].y>a[0].hands[0].y+.1)
assert.deepEqual(sample(0),a)
for(let t=0;t<=25;t+=.1)sample(t)
const refs=JSON.parse(readFileSync(new URL('../../gita.json',import.meta.url))).rows
for(const ref of ['2.47','2.48','3.19']){
 const row=refs.find(r=>r.ref===ref)
 assert(row.sa && row.en && row.url==='https://en.wikisource.org/w/index.php?oldid='+row.rev)
}
console.log('PASS articulated figures, deterministic seeking, speaker references', {calls,triangles})
