import { beats, duration } from './story.mjs'
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const beatAt = seconds => Math.max(0, beats.findLastIndex(b=>b.start <= seconds))
export const poses = [2, 13, 24, 35, 47, 54, 65, 72]
export const slide = t => t>=60?2:t>=21?1:0
export function route(hash){
 const [,view,id,lang]=/^#(darshan|journey)(?:\/([a-z-]+))?(?:\/(ta|en))?$/.exec(hash)||[]
 if(!lang && ['ta','en'].includes(id))return {view,index:0,lang:id}
 return view ? {view, index:Math.max(0,beats.findIndex(b=>b.id===id)), lang} : null
}
export function span(refs){
 return refs.length===1 ? refs[0] : refs[0]+'–'+refs.at(-1).split('.')[1]
}
export function timecode(t){
 const s=Math.floor(clamp(t,0,duration))
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
export function smooth(a,b,x){
 const u=clamp((x-a)/(b-a),0,1)
 return u*u*(3-2*u)
}
export function phase(t){
 return {vision:smooth(15,27,t)*(1-smooth(54,65,t)),shadow:smooth(39,49,t)*(1-smooth(52,60,t)),home:smooth(54,65,t)}
}
