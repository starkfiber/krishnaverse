import {makeDawn} from './dawn.mjs'
import * as T from '../three.module.min.js'
import {makeChakra} from './chakra.mjs'
import {makeSolar} from './planets.mjs'
import {colour,starts,clamp} from './clock.mjs'

const tau=2*Math.PI,{cos,sin,sqrt}=Math
const point=(r,x,z=0)=>new T.Vector3(r*sin(tau*x),r*cos(tau*x),z)
const add=(parent,obj)=>{parent.add(obj);return obj}
const group=p=>add(p,new T.Group())
function arc(parent,r,a,b,c,w,z=0){
 const geo=new T.RingGeometry(r-w/2,r+w/2,Math.ceil(320*(b-a)),1,tau*(.25-b),tau*(b-a))
 return add(parent,new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:T.DoubleSide}))).translateZ(z)
}
function bead(parent,r,c){
 return add(parent,new T.Mesh(new T.SphereGeometry(r,20,12),new T.MeshBasicMaterial({color:c})))
}
function glow(p,c,r){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{shade:{value:new T.Color(c)}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform vec3 shade;void main(){float d=length(2.*v-1.);gl_FragColor=vec4(shade,pow(max(1.-d,0.),3.0));}'})
 return add(p,new T.Mesh(new T.PlaneGeometry(r,r),m))
}
// A deterministic, bounded catalogue. The angle here is a design choice only.
function dust(parent,kind,n){
 let seed=1777
 const rand=()=>((seed=seed*16807%2147483647)/2147483647), noise=()=>rand()+rand()+rand()-1.5
 const positions=[],colors=[],sizes=[]
 const rgb=new T.Color()
 for(let i=0;i<n;i++){
  let a=i*2.39996323,r=rand(),x,y,z,c,size
  if(kind==='field'){
   r=9*sqrt(r);x=r*sin(a);y=r*cos(a);z=-1.1-5*rand()
   c=rand()<.17?0xffd09e:0xaacffd;size=.55+rand()**6*2.6
  }else if(kind==='arms'){
   const bar=i%6===0, arm=i%4
   r=.1+2.6*r**.8
   a=arm*1.571+Math.log(.28+r)*2.28+noise()*(arm%2?.48:.27)
   x=bar?noise()*.57:r*cos(a);y=bar?noise()*.18:r*sin(a);z=noise()*(.09+.13*Number(bar))
   c=bar||r<.56?0xffb568:rand()<.09?0xfaaac2:rand()<.28?0x91efff:0x739bff
   size=.42+rand()**3*2.15
  }else{
   r=1.81+rand()**.55*.7;x=r*sin(a);y=r*cos(a);z=noise()*.48
   c=0xffd897;size=.65+rand()**3*1.9
  }
  positions.push(x,y,z);colors.push(...rgb.set(c).toArray());sizes.push(size)
 }
 const g=new T.BufferGeometry()
 for(const [name,data,k] of [['position',positions,3],['colour',colors,3],['radius',sizes,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
 return add(parent,new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{ratio:{value:1},fade:{value:1}},
  vertexShader:`attribute vec3 colour;attribute float radius;uniform float ratio;varying vec3 rgb;void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);rgb=colour;
    gl_PointSize=clamp(3.5*ratio*radius*7./(-p.z),1.,32.);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 rgb;uniform float fade;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-21.*d*d)+.13*exp(-4.*d*d);
    gl_FragColor=vec4(rgb,a*fade);}`
 })))
}
// Eighteen threads of light, from the first Sacred Time study. All animation
// comes from the same Mahāyuga clock, including while scrubbing in reverse.
function lightWheel(parent){
 const wheel=group(parent),petals=group(wheel)
 petals.name='Eighteen petals of light'
 wheel.scale.setScalar(2.10)
 const {PI}=Math,vec=(x,y,z=0)=>new T.Vector3(x,y,z),col=c=>new T.Color(c)
 let seed=117
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),noise=()=>rnd()+rnd()+rnd()-1.5
 const gold=0xffcf75,blue=0x57c6ff,ice=0xd6faff
 const blend={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
 function line(parent,pts,c,opacity){
  let l=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({...blend,color:c,opacity,toneMapped:false}));parent.add(l);return l
 }
 function trace(buf,fn,n=100){let a=fn(0);for(let i=1;i<=n;i++){let b=fn(i/n);buf.push(a,b);a=b}}
 const polar=(r,a,z=0)=>vec(r*sin(a),r*cos(a),z)

 function field(p,count,fn){
  const xyz=[],rgb=[],sizes=[]
  for(let j=0;j<count;j++){let [v,c,s,intensity]=fn(j);xyz.push(...v.toArray());rgb.push(...col(c).multiplyScalar(intensity).toArray());sizes.push(s)}
  const geo=new T.BufferGeometry()
  for(const [n,a,d] of [['position',xyz,3],['tint',rgb,3],['size',sizes,1]])geo.setAttribute(n,new T.Float32BufferAttribute(a,d))
  const mat=new T.ShaderMaterial({...blend,uniforms:{scale:{value:1},fade:{value:1}},vertexShader:'attribute vec3 tint; attribute float size; uniform float scale; varying vec3 c; void main(){ c=tint; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,scale*size);}',fragmentShader:'varying vec3 c;uniform float fade;void main(){float r=length(gl_PointCoord-.5)*2.;float f=max(0.,1.-r);gl_FragColor=vec4(c*(1.+3.*pow(f,8.)),fade*f*f);}'})
  const o=new T.Points(geo,mat);p.add(o);return o
 }
 const dot=(p,c,size,intensity=1)=>field(p,1,()=>[vec(0,0),c,size,intensity])
 function petal(j,t,k){
  const h=sin(t*PI),a=tau*j/18-.25*h+.05*sin(t*tau)+k*.16*h,r=.073+.844*t
  // Thread the open spaces behind the raised lotus and the engraved band.
  // The last blue sweep curves around the outer flame tips.
  return polar(r,a,-.086+.057*h*(1-k*k)+.021*sin(t*tau+j*PI/3)+.098*t**5)
 }
 const wires=[],silk=[],trim=[]
 for(let j=0;j<18;j++)for(let k=-6;k<=6;k++)trace(k===0?trim:Math.abs(k)===6?silk:wires,t=>petal(j,t,k/6),45)
 const warp=line(petals,wires,0x159cff,.23)
 const edges=line(petals,silk,0x4ad4ff,.82)
 line(petals,trim,0x82e8ff,.36)
 const sparks=field(petals,2300,j=>[petal(j%18,rnd(),noise()*.8),j%7?blue:gold,1+rnd()**5*7,.3+rnd()*.85])
 const flare=[]
 for(let i=0;i<110;i++){
  const a=tau*rnd(),r=.07+rnd()**4*.47
  flare.push(polar(.01,a),polar(r,a))
 }
 line(petals,flare,gold,.23).position.z=.12
 const tracer=field(wheel,280,j=>[polar(.941+noise()*.008,Math.floor(j/70)*PI/2-(j%70)*.006,.034),j%140<70?blue:gold,1+7*(1-j%70/70),1.35*(1-j%70/70)])
 const core=dot(wheel,gold,81,.58),rim=dot(wheel,ice,21,1.28)
 core.position.z=rim.position.z=.123
 const rays=field(wheel,650,j=>[polar(.12+rnd()**2*.69,rnd()*tau,noise()*.26),j%3?gold:blue,1+rnd()*3,rnd()*.58])
 const lights=[sparks,tracer,core,rim,rays]
 return {root:wheel,resize(size){for(const l of lights)l.material.uniforms.scale.value=size},
  seek(p,age,warm){
   warp.material.opacity=warm?.13:.26
   edges.material.opacity=warm?.53:.92
   const a=tau*p
   petals.rotation.z=-a
   rays.rotation.z=-a
   tracer.rotation.z=-a
   core.material.uniforms.fade.value=1+.14*sin(a*28)
   sparks.material.uniforms.fade.value=(warm?.70:1.19)+.12*sin(a*34)
   // One comet for each remaining support of Dharma.
   tracer.geometry.setDrawRange(0,(4-age)*70)
  }}
}
export function createStage(host,lost){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 renderer.setClearColor(0,0)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15
 const cam=new T.PerspectiveCamera(38,1,.1,60),scene=new T.Scene(),front=group(scene)
 cam.position.z=7
 add(scene,new T.HemisphereLight(0xffffff,0x071027,1.4))
 add(scene,new T.DirectionalLight(0xffdeb1,2.6)).position.set(-3,4,4)
 add(scene,new T.DirectionalLight(0xaddbff,1.8)).position.set(4,1,2)
 const field=dust(scene,'field',2200)
 const disc=group(front),silk=lightWheel(disc)
 // The gold relief and the blue lattice share a single pivot. Their depths
 // keep the jewelled centre and the engraved rim clear of the filaments.
 const wheel=makeChakra(T)
 disc.add(wheel.root)
 const pins=starts.map((v,i)=>point(2.15,(v+(starts[i+1]??1))/2))
 const ray=new T.Raycaster(), plane=new T.Plane(),normal=new T.Vector3(),hit=new T.Vector3()
 const cursor=new T.Vector2(),projected=new T.Vector3()
 // Motion coordinates have the shorter screen axis normalised to [-1,1].
 function dial(x,y,orbit=false){
  const target=orbit?solarRoute:disc
  cursor.set(x/Math.max(1,cam.aspect),-y*Math.min(1,cam.aspect))
  ray.setFromCamera(cursor,cam)
  plane.setFromNormalAndCoplanarPoint(normal.set(0,0,1).transformDirection(target.matrixWorld),projected.setFromMatrixPosition(target.matrixWorld))
  if(!ray.ray.intersectPlane(plane,hit))return null
  target.worldToLocal(hit)
  return {radius:hit.length(),fraction:(Math.atan2(hit.x,hit.y)/tau+1)%1}
 }
 // Use the actual model transforms for both labels and touch targets.
 function landmark(i){
  const body=i===-1?sun:cosmos.targets[i]
  projected.setFromMatrixPosition(body.matrixWorld).project(cam)
  return [(1+projected.x)*50,(1-projected.y)*50]
 }
 function pickPlanet(x,y){
  const half=Math.min(host.clientWidth,host.clientHeight)/2
  let nearest=null,best=24
  for(let i=0;i<cosmos.targets.length;i++){
   const [left,top]=landmark(i)
   const d=Math.hypot((left/100-.5)*host.clientWidth-x*half,(top/100-.5)*host.clientHeight-y*half)
   if(d<best){best=d;nearest=i}
  }
  return nearest
 }
 function pin(i){
  projected.copy(pins[i]).applyMatrix4(disc.matrixWorld).project(cam)
  return [(1+projected.x)*50,(1-projected.y)*50]
 }
 const rays=dust(disc,'rays',930),light=glow(disc,colour[0],7)
 light.position.z=-.36
 const rings=starts.map((s,i)=>arc(disc,2.105,s+.002,(starts[i+1]??1)-.002,colour[i],.02))
 arc(disc,2.26,0,1,0xa69b7e,.005).material.opacity=.65
 const pts=[]
 for(let i=0;i<200;i++)pts.push(point(i%10?2.19:2.145,i/200),point(2.24,i/200))
 add(disc,new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xc5aa78,transparent:true,opacity:.65})))
 const pointer=group(disc)
 bead(pointer,.042,0xfff8e1)
 glow(pointer,0xffc15b,.53)
 const gal=group(front),stars=dust(gal,'arms',24000),nucleus=glow(gal,0xffbf73,1.89),steam=glow(gal,0x335ba7,5.4)
 nucleus.scale.y=.57
 const solarRoute=group(gal),sun=group(solarRoute)
 solarRoute.name='Solar orbit';sun.name='Solar position'
 solarRoute.position.z=.058
 arc(solarRoute,1.48,0,1,0xffda89,.014).renderOrder=2
 bead(sun,.035,0xfffcf1);glow(sun,0xffb850,.72);arc(sun,.104,0,1,0xffecb0,.009)
 const mini=group(gal);const companion=dust(mini,'arms',4500);glow(mini,0xff9977,1.78)
 const dawn=makeDawn(T);front.add(dawn.root)
 const embers=group(front)
 for(let i=0;i<24;i++){
  const ember=glow(embers,0xffe7ba,i%5===0?.36:.14)
  ember.position.copy(point(1.93*Math.sqrt((i+.5)/24),i*.61803,.1+.3*(i%4)/4))
 }
 const cosmos=makeSolar(T);front.add(cosmos.root)
 // The dust lanes use the same logarithmic arm centres as the star catalogue.
 const lanes=add(gal,new T.Mesh(new T.PlaneGeometry(5.6,5.6),new T.ShaderMaterial({
  uniforms:{atlas:{value:cosmos.atlas}},depthWrite:false,transparent:true,side:T.DoubleSide,
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D atlas;varying vec2 p;
   float grain(vec2 q){return texture2D(atlas,q/256.).r;}
   void main(){
    float r=length(p);
    float winding=2.28*log(.28+r);
    float angle=atan(p.y,p.x+.0001)-winding;
    vec2 q=mat2(cos(winding),-sin(winding),sin(winding),cos(winding))*p;
    float fog=.48*grain(q*6.)+.3*grain(q*19.)+.16*grain(q*59.)+.06*grain(q*176.);
    float d=4.*angle+3.5*(fog-.5);
    float arms=pow(.5+.5*cos(d),3.);
    float lanes=pow(.5+.5*cos(d+.76),11.)*smoothstep(.3,.62,fog);
    float bar=exp(-5.*p.x*p.x-27.*p.y*p.y);
    float gas=smoothstep(.15,.82,fog)*(.2+.85*arms);
    vec3 tint=mix(vec3(.98,.59,.33),vec3(.25,.45,.86),smoothstep(.26,1.32,r));
    tint+=vec3(.48,.42,.4)*smoothstep(.49,.9,fog);
    tint+=vec3(.47,.04,.12)*smoothstep(.63,.83,fog)*arms;
    gl_FragColor=vec4((tint*gas+vec3(1.,.74,.44)*bar)*(1.-.89*lanes),.86*(1.-smoothstep(1.49,2.76,r)));
   }`
 })))
 lanes.position.z=-.075;lanes.renderOrder=-2
 const wake=add(solarRoute,new T.Mesh(new T.RingGeometry(1.467,1.493,80,1,Math.PI/2,.62),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`varying float strength;void main(){strength=1.-(atan(position.y,position.x)-1.570796)/.62;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float strength;void main(){gl_FragColor=vec4(1.,.66,.25,strength*strength);}`
 })))
 wake.renderOrder=3
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 canvas.addEventListener('webglcontextlost',lost)
 host.prepend(canvas)
 let pixel=1,small=false,lastMode=-1,focusAt=0,trans=1
 // Only capture at a cut. A second texture lets a new cut inherit a partial
 // dissolve without sampling from the texture currently being written.
 const frames=[]
 const mixFrame=add(scene,new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusConstantAlphaFactor,
  uniforms:{previous:{value:null},amount:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;uniform sampler2D previous;uniform float amount;
   void main(){gl_FragColor=texture2D(previous,v)*amount;}`
 })))
 mixFrame.visible=false;mixFrame.frustumCulled=false;mixFrame.renderOrder=999
 function capture(now){
  const {width,height}=canvas
  if(!renderer.copyFramebufferToTexture||!width||!height)return
  const slot=Number(frames[0]===mixFrame.material.uniforms.previous.value)
  if(frames[slot]?.width!==width||frames[slot]?.height!==height){
   frames[slot]?.dispose()
   frames[slot]=new T.FramebufferTexture(width,height)
  }
  renderer.render(scene,cam)
  renderer.copyFramebufferToTexture(frames[slot])
  mixFrame.material.uniforms.previous.value=frames[slot]
  focusAt=now
 }
 let viewport=''
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  const next=[w,h,devicePixelRatio,small].join('/')
  if(viewport===next)return
  viewport=next
  const a=w/h
  cam.aspect=a;cam.fov=360/Math.PI*Math.atan(2.46/7/Math.min(1,a));cam.updateProjectionMatrix()
  pixel=Math.min(devicePixelRatio,small?.9:1.8,(small?760:1360)/Math.max(w,h))
  silk.resize(pixel*clamp(Math.min(w,h)/395,.72,1.75))
  renderer.setPixelRatio(pixel);renderer.setSize(w,h,false)
  for(const d of [field,rays,stars,companion])d.material.uniforms.ratio.value=pixel
 }
 resize()
 function draw({mode,p,age,e,days,myr,focus,planet,gold=false,follow=false},view,now,still){
  const id=mode+'-'+(mode===2?e.id:mode===3?planet+':'+focus:mode===1?follow:'')
  if(lastMode!==id){
   if(lastMode!==-1&&!still)capture(now)
   lastMode=id
  }
  trans=still||!focusAt?1:clamp((now-focusAt)/1100)
  mixFrame.visible=trans<1
  mixFrame.material.uniforms.amount.value=1-trans*trans*(3-2*trans)
  mixFrame.material.blendAlpha=mixFrame.material.uniforms.amount.value
  front.position.set(0,0,0)
  front.scale.setScalar(view.zoom)
  const lightMode=mode===0
  front.rotation.set(lightMode?-.41+view.y*.31:view.y*(mode===3&&focus?1.1:.45),view.x*(mode===3&&focus?Math.PI:mode===1?1.2:.53),0,'YXZ')
  if(lightMode)front.scale.multiplyScalar(.955)
  field.position.set(view.x*.08,-view.y*.08,-1)
  disc.visible=mode===0
  gal.visible=mode===1||mode===2&&e.cue==='galaxy'
  dawn.root.visible=mode===2&&e.cue==='expansion'
  embers.visible=dawn.root.visible&&e.id==='first-stars'
  if(dawn.root.visible){
   const phase=['big-bang','afterglow','first-stars'].indexOf(e.id)
   dawn.update(phase,cosmos.interval(e,myr))
  }
  field.visible=!dawn.root.visible||embers.visible
  cosmos.root.visible=!disc.visible&&!gal.visible&&!dawn.root.visible
  if(disc.visible){
   wheel.root.scale.setScalar(gold?.95:.87)
   wheel.update({rotation:-tau*p,age,accent:colour[age],warm:gold})
   silk.seek(p,age,gold)
   rays.material.uniforms.fade.value=gold?.52:.27
   rays.rotation.z=-tau*p
   pointer.position.copy(point(2.105,p,.014))
   light.material.uniforms.shade.value.set(gold?colour[age]:0x157bff).multiplyScalar(gold?.20:.42)
   rings.forEach((m,i)=>m.material.opacity=i===age?1:.34)
  }else if(gal.visible){
   const orbit=mode===1||e.id==='galactic-year'
   gal.rotation.set(-.68,.04,-.24)
   gal.scale.setScalar(mode===1?(follow?2.15:1.07):.9)
   stars.scale.z=1
   stars.material.uniforms.fade.value=.42*clamp(Math.min(host.clientWidth,host.clientHeight)/500,.56,1)
   steam.scale.y=.75
   solarRoute.visible=orbit
   // Keep the bead on the orbital plane at every viewing angle.
   // In history this interval starts exactly one galactic year ago.
   sun.position.copy(point(1.48,mode===1?p:orbit?myr/Math.abs(e.t):0))
   if(mode===1&&follow){
    // Translate the full inclined orbit so the star stays in the viewfinder.
    sun.updateWorldMatrix(true,false)
    front.position.setFromMatrixPosition(sun.matrixWorld).negate()
   }
   mini.visible=!orbit&&e.cue==='galaxy'
   const incoming=mini.visible?cosmos.interval(e,myr):0
   mini.scale.setScalar(.31);mini.position.set(-1.48+.86*incoming,.97*(1-incoming),.29);mini.rotation.x=1.2
   // Filtering the milestones changes their spacing, never their alignment.
   wake.rotation.z=-tau*(mode===1?p:orbit?myr/Math.abs(e.t):0)
   lanes.rotation.z=stars.rotation.z=orbit?0:-.7*(myr+13800)/13800
  }else if(cosmos.root.visible){
   if(mode===3&&!focus)front.scale.multiplyScalar(1.11)
   cosmos.update({mode,planet,days,event:e,myr,focus})
  }
  renderer.render(scene,cam)
  return trans<1
 }
 return {draw,resize,pin,dial,landmark,pickPlanet,lower(){small=true;resize()},stats:()=>({...renderer.info.render,pixel}),
  dispose(){
   canvas.removeEventListener('webglcontextlost',lost)
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   for(const tex of frames)tex?.dispose()
   renderer.dispose();canvas.remove()
  }}
}
