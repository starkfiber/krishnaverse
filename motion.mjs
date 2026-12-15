// Local, opt-in orientation. Never request a compass or keep sensor data.
export const limit=(n,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,n))
export function attitude(beta,gamma,angle,origin){
 const db=((beta-origin[0]+540)%360-180)/31,dg=(gamma-origin[1])/27
 const a=angle*Math.PI/180
 return [limit(dg*Math.cos(a)+db*Math.sin(a)),limit(db*Math.cos(a)-dg*Math.sin(a))]
}
export function motion(field,change,signalTilt,hit,{turn,allowTurn=()=>true,onRim,hover=false}={}){
 const owner=new AbortController(),on=(el,key,fn)=>el.addEventListener(key,fn,{signal:owner.signal})
 const points=new Map()
 let tilt=false,origin=null,trial=0,timer=0,drag=null,dist=0,start=0
 const view={x:0,y:0,zoom:1},goal={...view}
 const set=(x,y,z=goal.zoom)=>{
   goal.x=limit(x);goal.y=limit(y);goal.zoom=limit(z,.74,1.84);change()
 }
 function reset(){origin=null;set(0,0,1)}
 function sensor(e){
   if(!tilt||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
   const angle=screen.orientation?.angle??window.orientation??0
   if(!origin||origin[2]!==angle){
    origin=[e.beta,e.gamma,angle];clearTimeout(timer);signalTilt('on')
   }
   if(!points.size)set(...attitude(e.beta,e.gamma,angle,origin))
 }
 function stop(state='off'){
   trial++;tilt=false;clearTimeout(timer);origin=null
   window.removeEventListener('deviceorientation',sensor);signalTilt(state)
 }
 async function toggle(){
   if(tilt){stop();reset();return}
   const C=window.DeviceOrientationEvent,token=++trial
   if(!C||!isSecureContext)return stop('missing')
   try{
    const grant=typeof C.requestPermission==='function'?await C.requestPermission():'granted'
    if(token!==trial||document.hidden)return
    if(grant!=='granted')return stop('missing')
    tilt=true;signalTilt('wait')
    window.addEventListener('deviceorientation',sensor)
    timer=setTimeout(()=>{if(!origin)stop('missing')},3200)
   }catch{if(token===trial)stop('missing')}
 }
 const distance=()=>{const [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 function xy(e){
   const r=field.getBoundingClientRect(),size=Math.min(r.width,r.height)
   return [(e.clientX-r.left-r.width/2)*2/size,(e.clientY-r.top-r.height/2)*2/size]
 }
 on(field,'pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,a,input'))return
  points.set(e.pointerId,e);field.setPointerCapture(e.pointerId)
  const [x,y]=xy(e)
  if(points.size===1)drag={x,y,startX:goal.x,startY:goal.y,ring:turn&&allowTurn()&&(onRim?onRim(x,y):Math.hypot(x,y)>.79*goal.zoom&&Math.hypot(x,y)<1.06*goal.zoom)}
  if(points.size===2){drag=null;dist=Math.max(distance(),1);start=goal.zoom}
 })
 on(field,'pointermove',e=>{
   const [x,y]=xy(e)
   if(!points.has(e.pointerId)){
    if((typeof hover==='function'?hover():hover)&&!tilt&&!points.size&&e.pointerType==='mouse'&&!e.buttons)set(x*.18,y*.18)
    return
   }
   points.set(e.pointerId,e)
   if(points.size===2&&dist)set(goal.x,goal.y,start*distance()/dist)
   else if(drag){
    if(Math.hypot(x-drag.x,y-drag.y)>.025)drag.moved=true
    if(drag.ring)turn(x,y)
    else if(drag.moved)set(drag.startX+(x-drag.x)*.86,drag.startY+(y-drag.y)*.86)
   }
 })
 on(field,'pointerup',e=>{
  if(!points.has(e.pointerId))return
  if(drag&&!drag.moved)(drag.ring?turn:hit)?.(...xy(e))
  points.delete(e.pointerId);drag=null
 })
 for(const ev of ['pointercancel','lostpointercapture'])on(field,ev,e=>{points.delete(e.pointerId);drag=null})
 on(field,'wheel',e=>{
  if(e.ctrlKey||e.metaKey||document.documentElement.scrollHeight>innerHeight+2)return
  e.preventDefault();set(goal.x,goal.y,goal.zoom*Math.exp(-limit(e.deltaY,-80,80)*.002))
 })
 on(document,'visibilitychange',()=>{if(document.hidden){stop();drag=null;points.clear()}})
 return {view,goal,set,toggle,reset,stop,step(dt,fixed=false){
   let dirty=false
   for(const key of ['x','y','zoom']){
    const delta=goal[key]-view[key]
    if(Math.abs(delta)<.0008||fixed)view[key]=goal[key]
    else{view[key]+=delta*(1-Math.exp(-dt*9));dirty=true}
   }
   return dirty
 },dispose(){stop();owner.abort()}}
}
