// Wall time drives cue selection. Still mode only needs the next second boundary.
// A hidden document never catches up by skipping a passage on return.
export function createClock(onFrame,host=window){
 let stamp,handle=null,moving=false,playing=false
 const step=now=>{
  if(!playing)return
  const elapsed=Math.max(0,now-stamp)
  stamp=now
  onFrame(elapsed)
  if(playing)queue()
 }
 function tick(){step(host.performance.now())}
 function queue(){
  handle=moving?host.requestAnimationFrame(step):host.setTimeout(tick,1000)
 }
 function start(motion){
  if(playing)return
  moving=motion;stamp=host.performance.now();playing=true;queue()
 }
 function pause(){
  if(playing){
   if(moving)host.cancelAnimationFrame(handle)
   else host.clearTimeout(handle)
  }
  playing=false;handle=null
 }
 return {start,pause,dispose:pause}
}
export function qualityTier(slowFrames,quality){
 if(quality>.7&&slowFrames>14)return 'reduce'
 if(quality<.7&&slowFrames>40)return 'still'
 return 'keep'
}
