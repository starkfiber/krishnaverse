import * as T from '../three.module.min.js'
import {clamp,phase} from './sequence.mjs'


import {countryside} from './field.mjs?v=17'
const art=['dawn','sight','return','conversation'].map(x=>new URL('./art/'+x+'.webp?v=9',import.meta.url).href)
const cloudVertex=`
uniform float t,ratio;
attribute vec3 drift;
varying float light;
void main(){
 vec3 p=position;
 p.x+=drift.x*sin(.27*t+position.z*2.)+.06*t;
 p.x=mod(p.x+8.,16.)-8.;
 p.y+=drift.y*sin(.53*t+position.x*3.);
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(drift.z*ratio*4./max(-v.z,.2),1.,12.);
 light=(.19+.16*sin(t*.94+position.z*15.))*smoothstep(.3,1.5,-v.z);
}`
const cloudFragment=`
varying float light;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(1.,.75,.36,(1.-smoothstep(.08,.5,r))*light);
}`
// Revelation opens from the same light that shines across the three-dimensional field.
const mural=`
varying vec2 uv0;
uniform sampler2D cosmic,evening;
uniform float t,aspect,vision,shadow,home,lens,departure;
uniform vec2 offset;
float bell(float x,float w){return exp(-x*x/w);}
void main(){
 vec2 frame=vec2(min(1.,aspect/1.5),min(1.,1.5/aspect));
 // Pan within the painted field. Keep the light between Krishna and Arjuna
 // as the optical centre and never expose a hard edge outside the painting.
 vec2 centre=vec2(.5)+vec2(.047,.07)*(1.-frame);
 frame/=lens;
 centre=clamp(centre+offset,.5*frame,1.-.5*frame);
 vec2 st=(uv0-.5)*frame+centre;
 vec2 d=(st-vec2(.555,mix(.59,.547,max(vision,home))))*vec2(1.5,1.);
 float r=length(d);
 float a=atan(d.y,d.x);
 float rays=.5+.21*cos(13.*a+t*.18)+.15*sin(25.*a-t*.28)+.1*cos(61.*a+t*.09);
 float aperture=r*(1.+.09*sin(5.*a+t*.23)+.065*cos(9.*a));
 float sweep=max(vision,departure)*1.48-.23;
 float inside=1.-smoothstep(sweep-.09,sweep+.14,aperture);
 float edge=bell(aperture-sweep,.018)*smoothstep(.001,.18,vision);
 vec3 earth=texture2D(evening,st).rgb;
 vec3 sky=texture2D(cosmic,st).rgb;
 // Preserve the miniature field where the light of the river meets the grass.
 float river=bell(st.x-.542-.03*sin(31.*st.y),.0019)*bell(st.y-.34,.012);
 float glimmer=.5+.5*sin(370.*st.y+t*2.6+sin(270.*st.x+3.*t));
 sky+=vec3(.17,.095,.042)*glimmer*river;
 // At 11.13 light follows the painted river into the sun in Krishna’s heart.
 float gathering=smoothstep(28.,30.,t)*(1.-smoothstep(37.,42.,t));
 float focus=mix(.32,.547,smoothstep(29.,38.,t));
 float gleam=bell(st.y-focus,.002);
 sky+=vec3(.33,.176,.057)*gathering*(gleam*river*glimmer+bell(r,.017)*(.6+rays));
 sky*=1.+.07*sin(t*.86+17.*r)*rays;
 float tide=smoothstep(.03,.55,st.x+st.y*.32-(t-43.)*.1);
 sky=mix(sky,sky*vec3(.28,.44,.7),shadow*(.45+.55*(1.-tide)));
 vec3 c=mix(earth,sky,inside);
 float dawn=smoothstep(14.8,18.,t)*(1.-smoothstep(20.,28.,t));
 float glow=bell(r,.087)*dawn+edge*.53;
 c+=vec3(1.,.66,.26)*glow*(rays+.26);
 c*=1.-.23*pow(length(uv0-.5)*1.36,2.);
 float veil=max(smoothstep(0.,.2,home),max(inside,min(1.,glow*.85)));
 gl_FragColor=vec4(c,veil);
 #include <colorspace_fragment>
}`
function mesh(parent,geometry,mat){
 const o=new T.Mesh(geometry,mat);parent.add(o);return o
}
export async function create(container,onLoss){
 const images=await Promise.all(art.map(async url=>{const im=new Image();im.src=url;await im.decode();return im}))
 const alternate=new Image()
 alternate.src=new URL('./art/plain.webp?v=12',import.meta.url).href
 try{await alternate.decode();if(alternate.naturalHeight===4096)images.push(alternate)}catch{/* use the open expressions */}
 const textures=images.map(im=>{const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;if(im===alternate){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}tex.needsUpdate=true;return tex})
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power',alpha:false})
 const canvas=renderer.domElement, scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,80)
 const resources=new AbortController(),t={value:0},u={t,offset:{value:new T.Vector2()},lens:{value:1},aspect:{value:1.5},vision:{value:0},shadow:{value:0},home:{value:0}}
 u.departure={value:0};u.cosmic={value:textures[1]};u.evening={value:textures[2]}
 const place=countryside(T,scene,textures[0],textures[3],textures[4])
 let failed=false
 renderer.debug.onShaderError=()=>{failed=true}
 const bg=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,uniforms:u,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:mural}))
 bg.frustumCulled=false;bg.renderOrder=4
 let seed=81
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const mist=new T.BufferGeometry(),points=[],drift=[]
 for(let i=0;i<175;i++){points.push(rand()*16-8,rand()*4-2,rand()*4-2);drift.push(rand()*.45,rand()*.25,1+rand()**3*3)}
 mist.setAttribute('position',new T.Float32BufferAttribute(points,3));mist.setAttribute('drift',new T.Float32BufferAttribute(drift,3))
 const ratio={value:1}
 const motes=new T.Points(mist,new T.ShaderMaterial({vertexShader:cloudVertex,fragmentShader:cloudFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t,ratio}}))
 motes.position.y=1.46;scene.add(motes)
 let disposed=false,at=0,pan=0,tilt=0,zoom=1,quality=1,width=1,height=1
 function resize(){
  if(disposed)return
  width=container.clientWidth;height=container.clientHeight
  if(!height||!width)return
  const aspect=width/height
  camera.aspect=aspect;camera.updateProjectionMatrix()
  u.aspect.value=aspect
  ratio.value=Math.min(devicePixelRatio,width<760?1.75:1.55,1920/Math.max(width,height))*quality
  renderer.setPixelRatio(ratio.value);renderer.setSize(width,height,false)
  render(at)
 }
 function render(seconds){
  if(disposed)return
  at=seconds
  const {vision,shadow,home}=phase(seconds)
  u.vision.value=vision;u.home.value=home;u.shadow.value=shadow;t.value=seconds
  // Let the reply settle before its addressable chapter boundary.
  const ramp=v=>{const x=clamp(v,0,1);return x*x*(3-2*x)}
  const portraitTime=seconds+.74*ramp((seconds-7.4)/1.6)*ramp((11.4-seconds)/2.4)
  place.frame(portraitTime,camera,pan,tilt,zoom,u.departure.value)
  bg.visible=seconds>=14.8||u.departure.value>0
  motes.visible=seconds<23&&quality>.7&&u.departure.value<.55
  u.offset.value.set(pan*.18,tilt*.21)
  u.lens.value=zoom
  renderer.render(scene,camera)
  if(failed)throw Error('Shader unavailable')
 }
 const ro=new ResizeObserver(()=>{try{resize()}catch{onLoss()}})
 // Blend manual cuts from the actual framebuffer. Reuse the composite
 // during rapid navigation and release it as soon as the new shot settles.
 let hold
 function dissolve(){
  if(!canvas.animate||!width||!height||disposed)return
  render(at)
  const still=document.createElement('canvas')
  still.width=canvas.width;still.height=canvas.height
  const ctx=still.getContext('2d')
  if(!ctx)return
  ctx.drawImage(canvas,0,0)
  if(hold){
   ctx.globalAlpha=Number(getComputedStyle(hold).opacity)
   ctx.drawImage(hold,0,0,still.width,still.height)
   hold.remove()
  }
  hold=still;still.style.pointerEvents='none';still.setAttribute('aria-hidden','true')
  container.append(still)
  const mix=still.animate([{opacity:1},{opacity:0}],{duration:710,easing:'ease-in-out',fill:'forwards'})
  mix.onfinish=()=>{still.remove();if(hold===still)hold=null}
 }
 function dispose(){
  hold?.remove();hold=null
  if(disposed)return
  disposed=true;resources.abort();ro.disconnect()
  const owned=new Set(textures)
  scene.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.material)owned.add(o.material);if(o.isInstancedMesh)owned.add(o)})
  for(const obj of owned)obj.dispose()
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
 }
 function levelDown(){
  if(quality<=.54)return
  quality=quality>.7?.69:.54;resize()
 }
 function adjust(x,y,z,redraw=true){
  pan=clamp(x,-.58,.58);tilt=clamp(y,-.24,.24);zoom=clamp(z,1,1.22)
  if(redraw)render(at)
 }
 const arrays=new Set()
 scene.traverse(obj=>{
  if(!obj.geometry)return
  for(const attr of [...Object.values(obj.geometry.attributes),obj.geometry.index,obj.instanceMatrix]){
   if(attr)arrays.add(attr.array.buffer)
  }
 })
 const geometryBytes=[...arrays].reduce((sum,a)=>sum+a.byteLength,0)
 const metrics=()=>({calls:renderer.info.render.calls,...renderer.info.memory,dpr:ratio.value,quality,geometryBytes})
 function mount(){
  canvas.setAttribute('aria-hidden','true')
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onLoss()},{signal:resources.signal})
  container.append(canvas);ro.observe(container);resize()
 }
 function depart(amount){u.departure.value=clamp(amount,0,1);render(at)}
 return {mount,render,dissolve,depart,adjust,dispose,metrics,levelDown,loss:()=>renderer.forceContextLoss()}
}
