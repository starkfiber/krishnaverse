import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createClock,qualityTier} from '../playback.mjs'
function device(){
 let now=0,id=0
 const jobs=new Map()
 return {performance:{now:()=>now},requestAnimationFrame:fn=>jobs.set(++id,{fn,ms:16}).size&&id,
  setTimeout:(fn,ms)=>jobs.set(++id,{fn,ms}).size&&id,
  cancelAnimationFrame:i=>jobs.delete(i),clearTimeout:i=>jobs.delete(i),jobs,
  step(){const [key,{fn,ms}]=[...jobs][0];now+=ms;jobs.delete(key);fn(now)},
  hide(){now+=45000}}
}
test('one clock across one hundred pauses, no skipped hidden time, no outstanding callback',()=>{
 const host=device()
 let elapsed=0
 const c=createClock(ms=>elapsed+=ms,host)
 for(let i=0;i<100;i++){
  c.start(true);c.start(true);assert.equal(host.jobs.size,1)
  host.step();c.pause();host.hide();assert.equal(host.jobs.size,0)
 }
 assert.equal(elapsed,1600)
 c.start(true);c.dispose();c.dispose();assert.equal(host.jobs.size,0)
})
test('still mode uses seconds, terminates inside the cue and does not request a frame',()=>{
 const host=device()
 host.requestAnimationFrame=()=>assert.fail('still motion')
 let elapsed=0
 const c=createClock(ms=>{elapsed+=ms;if(elapsed>=75000)c.pause()},host)
 c.start(false)
 for(let i=0;i<75;i++)host.step()
 assert.equal(elapsed,75000)
 assert.equal(host.jobs.size,0)
})
test('first reduce resolution and motes, then hold a still if the device remains slow',()=>{
 assert.equal(qualityTier(14,1),'keep')
 assert.equal(qualityTier(15,1),'reduce')
 assert.equal(qualityTier(59,1),'reduce')
 assert.equal(qualityTier(40,.69),'keep')
 assert.equal(qualityTier(41,.69),'still')
})
