import {test} from 'node:test'
import assert from 'node:assert/strict'
import {motion} from './motion.mjs'

// Synthetic DOM and orientation events only. No hardware or user data.
const event=(target,name,fields={})=>target.dispatchEvent(Object.assign(new Event(name),fields))
function fixture(t,permission){
 const field=Object.assign(new EventTarget(),{
  closest:()=>null,
  setPointerCapture(){},
  getBoundingClientRect:()=>({left:0,top:0,width:390,height:480})
 })
 const win=new EventTarget(),doc=new EventTarget(),display={orientation:{angle:0}}
 const restore=[]
 const names={window:win,document:doc,screen:display,isSecureContext:true}
 for(const [key,v] of Object.entries(names)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value:v,configurable:true,writable:true})
  restore.push(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
 }
 const states=[]
 win.DeviceOrientationEvent=permission?{requestPermission:permission}:{}
 const control=motion(field,()=>{},state=>states.push(state))
 t.after(()=>{try{control.dispose()}finally{for(const f of restore)f()}})
 return {control,win,doc,display,field,states,sample:(beta,gamma)=>event(win,'deviceorientation',{beta,gamma})}
}
test('permission is opt-in, calibration is relative, portrait and landscape have distinct origins',async t=>{
 let calls=0
 const {control,sample,display,states}=fixture(t,async()=>{calls++;return 'granted'})
 sample(10,5);sample(20,10)
 assert.equal(calls,0);assert.deepEqual(states,[])
 await control.toggle()
 assert.equal(calls,1);assert.deepEqual(states,['wait'])
 sample(null,0);sample(NaN,2);assert.deepEqual(states,['wait'])
 sample(10,5);assert.deepEqual(states,['wait','on'])
 assert.equal(Math.abs(control.goal.x)+Math.abs(control.goal.y),0)
 sample(10,32);assert.equal(control.goal.x,1)
 display.orientation.angle=90
 sample(50,8);assert.equal(Math.abs(control.goal.x)+Math.abs(control.goal.y),0)
 sample(81,8);assert.equal(control.goal.x,1)
 await control.toggle()
 sample(40,25);assert.equal(states.at(-1),'off')
 assert.deepEqual(control.goal,{x:0,y:0,zoom:1})
})
test('denied, absent and insecure sensors leave touch navigation usable',async t=>{
 const {control,field,states,win}=fixture(t,async()=>'denied')
 await control.toggle()
 delete win.DeviceOrientationEvent;await control.toggle()
 win.DeviceOrientationEvent={};globalThis.isSecureContext=false;await control.toggle()
 assert.deepEqual(states,['missing','missing','missing'])
 const point={pointerId:1,button:0,clientX:140,clientY:200}
 event(field,'pointerdown',point)
 event(field,'pointermove',{...point,clientX:275})
 event(field,'pointerup',{...point,clientX:275})
 assert.ok(control.goal.x>.3)
})
test('background and disposal cancel pending permission and detach sensors',async t=>{
 let decide
 const {control,doc,states,sample}=fixture(t,()=>new Promise(ok=>{decide=ok}))
 const pending=control.toggle()
 doc.hidden=true;event(doc,'visibilitychange');doc.hidden=false
 decide('granted');await pending
 assert.deepEqual(states,['off'])
 const again=control.toggle();decide('granted');await again
 sample(1,2);sample(20,17)
 const snapshot={...control.goal}
 doc.hidden=true;event(doc,'visibilitychange')
 sample(0,0);sample(31,27)
 assert.deepEqual(control.goal,snapshot)
 doc.hidden=false
 const final=control.toggle()
 control.dispose();decide('granted');await final
 assert.equal(states.at(-1),'off')
})
test('touch takes priority over tilt and a pinch is bounded',async t=>{
 const {field,control,sample}=fixture(t)
 await control.toggle()
 sample(0,0)
 const point={pointerId:1,button:0,clientX:130,clientY:200}
 event(field,'pointerdown',point)
 event(field,'pointerdown',{...point,pointerId:2,clientX:155})
 sample(31,27)
 assert.equal(control.goal.x,0)
 event(field,'pointermove',{...point,pointerId:2,clientX:310})
 assert.equal(control.goal.zoom,1.84)
 event(field,'pointercancel',point)
 event(field,'lostpointercapture',{...point,pointerId:2})
 sample(31,27)
 assert.equal(control.goal.x,1)
 assert.equal(control.goal.zoom,1.84)
})
