import {lenses} from './lenses.mjs'
export const limit=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
export function parse(hash){
 const [,id,lang]=hash.split('/')
 return {at:Math.max(0,lenses.findIndex(l=>l.id===id)),k:+(lang==='ta'||id==='ta')}
}
export function generator(seed){
 let a=seed>>>0
 return ()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}
}
export const hue=[0x437bdf,0xd79461,0x429fdf,0xee7841,0x4dc69d,0x878ee6,0x9db97e,0x599fb7,0xd79868,0xf7cf8b]
export const path=[[1,2],[5,3],[4,0],[7,4],[6,8],[7,6],[8,4],[1,5],[9,2],[0,8]]
export function journey(seed){
 const r=generator(seed)
 const phase=r()*6.283185, radius=.36+r()*.48, sign=r()<.5?1:-1
 const destination=path.map(([a,b])=>r()<.5?a:b)
 function position(u){
  const theta=phase+sign*u*1.17
  const reach=radius*(1+.24*Math.sin(u*2.39996+phase))
  return {x:Math.sin(theta)*reach,y:Math.cos(theta)*reach*.63,z:-u*9}
 }
 return {phase,sign,position,destination}
}
export function smooth(u){u=limit(u);return u*u*(3-2*u)}
export function fly(from,to,elapsed){
 const end=1.95+.20*Math.abs(to-from)
 return from+(to-from)*smooth(elapsed/end)
}

// A shared, bounded set of weights for light and camera. The verse is
// always selected by the reader. No interpolation ever edits its text.
export function perception(position,out=new Float32Array(10)){
 const u=limit(position,0,9),a=Math.floor(u),b=Math.min(9,a+1)
 const mix=smooth(u-a)
 out.fill(0);out[a]=1-mix;out[b]+=mix
 return out
}
// Fade passing planets when their silhouettes approach the current object.
// d and radii use camera-space slopes, so the centre holds at any aspect.
export function clearance(d,radius,focus,near){
 return 1-near*(1-.028-.972*smooth((d-radius-focus*.75)/.135))
}

// Traverse the nine intervals in both directions with a still moment at each end.
// Fractional stations stay in view longer than they do during a reading jump.
export function glide(phase){
 const p=((phase%20)+20)%20
 const ramp=Math.min(p,20-p)
 const d=limit(ramp-.5,0,9)
 const i=Math.floor(d),f=d-i
 // A cubic ease only at the two ends. Velocity matches at the joins.
 const position=d<1?f*f*(2-f):d>8?9-(9-d)**2*(2-(9-d)):d
 return {position,dir:p<10?1:-1}
}
export function glideStart(position,direction){
 const u=limit(position,0,9)
 let l=.5,r=9.5
 for(let i=0;i<25;i++){
  const c=(l+r)*.5
  if(glide(c).position<u)l=c
  else r=c
 }
 return direction<0?20-r:r
}

// A pilot can leave the camera rail, coast, stop or reverse. The route
// coordinate selects the nearest reading while the pilot owns the camera.
export function pilot(){
 const state={x:0,y:0,v:0,throttle:0,yaw:0,pitch:0}
 return {state,step(dt,u,stick,view){
  const a=1-Math.exp(-6*dt)
  const dx=limit(stick.x+.78*view.x,-1,1),dy=limit(stick.y+.78*view.y,-1,1)
  state.yaw+=(dx-state.yaw)*a;state.pitch+=(dy-state.pitch)*a
  state.v+=(state.throttle*.48-state.v)*a
  if(!state.throttle&&Math.abs(state.v)<.001)state.v=0
  const speed=dt*(1.6+2.5*Math.abs(state.v))
  state.x=limit(state.x+state.yaw*speed,-3.6,3.6)
  state.y=limit(state.y-state.pitch*speed,-2.4,2.4)
  const next=limit(u+dt*state.v,0,9)
  if((next===9&&state.v>0)||(next===0&&state.v<0))state.v=state.throttle=0
  return next
 },reset(){Object.assign(state,{x:0,y:0,v:0,throttle:0,yaw:0,pitch:0})}}
}
