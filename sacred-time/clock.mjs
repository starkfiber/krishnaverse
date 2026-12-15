import {ages} from './ages.mjs'
import {events,galacticOrbit} from './astro.mjs'
export const total=ages.reduce((s,a)=>s+a.years,0),galactic=galacticOrbit.years
export const share=total/galactic*100, turns=galactic/total
export const starts=ages.map((a,i)=>ages.slice(0,i).reduce((s,y)=>s+y.years,0)/total)
export const colour=['#ffda8f','#ffa67d','#8eeaff','#d1afff']
export const tracks=[...new Set(events.map(e=>e.track))]
export const modes=['ages','galaxy','history','planets']
export const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
export const wrap=n=>n-Math.floor(n)
export const ageAt=t=>Math.max(0,starts.findLastIndex(p=>t>=p))
export const seconds=[96,90,150,365.25]
export function initial(){
 return {mode:0, pos:[0,0,0,0], tracks:new Set(tracks),planet:2, direction:1, speed:1}
}
export function stops(s){return events.filter(e=>s.tracks.has(e.track))}
export const indexAt=(s,list=stops(s))=>Math.min(list.length-1,Math.floor(s.pos[2]*(list.length-1)+1e-8))
export function point(s){
 const list=stops(s), i=indexAt(s,list), e=list[i],u=list.length===1?0:s.pos[2]*(list.length-1)-i
 return {list,i,e,u:clamp(u),myr:e.t+u*((list[i+1]||e).t-e.t),age:ageAt(s.pos[0]),p:s.pos[s.mode],days:s.pos[3]*365.25}
}
export function selectEvent(s,id){
 const list=stops(s),i=list.findIndex(e=>e.id===id)
 if(i<0)return false
 s.pos[2]=i/Math.max(1,list.length-1)
 return true
}
export function toggle(s,track){
 const {myr}=point(s)
 if(s.tracks.has(track)){if(s.tracks.size===1)return false;s.tracks.delete(track)}
 else if(tracks.includes(track))s.tracks.add(track)
 else return false
 const seq=stops(s),j=seq.findIndex(x=>x.t>=myr)
 if(j<=0)s.pos[2]=j===0?0:1
 else s.pos[2]=(j-1+(myr-seq[j-1].t)/(seq[j].t-seq[j-1].t))/(seq.length-1)
 return true
}
export function jump(s,step){
 const {list,i,age,u}=point(s)
 if(!s.mode)s.pos[0]=starts[(4+age+step)%4]
 if(s.mode===1)s.pos[1]=clamp(((step>0?Math.floor:Math.ceil)(s.pos[1]*4)+step)/4)
 if(s.mode===2)selectEvent(s,list[clamp(i+(step<0&&u>1e-7?0:step),0,list.length-1)].id)
 if(s.mode===3)s.planet=(8+s.planet+step)%8
}
export function advance(s,dt){
 const x=s.pos[s.mode]+s.direction*s.speed*dt/seconds[s.mode]
 const circular=s.mode<2
 s.pos[s.mode]=circular?wrap(x):clamp(x)
 return circular||x>0&&x<1
}
export function fromHash(hash){
 const s=initial(),[,mode,item,lang]=hash.split('/')
 s.mode=Math.max(0,modes.indexOf(mode))
 if(!s.mode)s.pos[0]=starts[ages.findIndex(a=>a.id===item)]||0
 if(s.mode===1)s.pos[1]=clamp((+item||0)/100)
 if(s.mode===2)selectEvent(s,item)
 if(s.mode===3)s.planet=clamp((parseInt(item)||3)-1,0,7)
 return {s,k:+(lang==='ta'||item==='ta')}
}
