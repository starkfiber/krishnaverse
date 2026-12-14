import * as T from '../three.module.min.js'
import {clamp,phase,smooth} from './sequence.mjs'
const tau=2*Math.PI

const art=['dawn','sight','return'].map(x=>new URL('./art/'+x+'.webp',import.meta.url).href)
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
 gl_PointSize=clamp(drift.z*ratio*7./-v.z,1.,10.);
 light=.35+.32*sin(t*.94+position.z*15.);
}`
const cloudFragment=`
varying float light;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(1.,.75,.36,(1.-smoothstep(.08,.5,r))*light);
}`
// The landscape is a static painted cyclorama. Reveal it from the light in the hand.
// A second, dimensional stage shares that light at different depths.
const mural=`
varying vec2 uv0;
uniform sampler2D morning,cosmic,evening;
uniform float t,aspect,vision,shadow,home;
float bell(float x,float w){return exp(-x*x/w);}
void main(){
 vec2 frame=vec2(min(1.,aspect/1.5),min(1.,1.5/aspect));
 vec2 st=(uv0-.5)*frame+vec2(.5,.5);
 st.x+=.047*(1.-frame.x);
 st.y+=.07*(1.-frame.y);
 vec2 d=(st-vec2(.555,mix(.59,.547,max(vision,home))))*vec2(1.5,1.);
 float r=length(d);
 float a=atan(d.y,d.x);
 float rays=.5+.21*cos(13.*a+t*.18)+.15*sin(25.*a-t*.28)+.1*cos(61.*a+t*.09);
 float aperture=r*(1.+.09*sin(5.*a+t*.23)+.065*cos(9.*a));
 float sweep=vision*1.48-.23;
 float inside=1.-smoothstep(sweep-.09,sweep+.14,aperture);
 float edge=bell(aperture-sweep,.018)*smoothstep(.001,.18,vision);
 vec3 earth=texture2D(morning,st).rgb;
 if(home>0.)earth=texture2D(evening,st).rgb;
 vec3 sky=texture2D(cosmic,st).rgb;
 // Preserve the miniature field where the light of the river meets the grass.
 float river=bell(st.x-.542-.03*sin(31.*st.y),.0019)*bell(st.y-.34,.012);
 float glimmer=.5+.5*sin(370.*st.y+t*2.6+sin(270.*st.x+3.*t));
 sky+=vec3(.17,.095,.042)*glimmer*river;
 sky*=1.+.07*sin(t*.86+17.*r)*rays;
 float tide=smoothstep(.03,.55,st.x+st.y*.32-(t-43.)*.1);
 sky=mix(sky,sky*vec3(.28,.44,.7),shadow*(.45+.55*(1.-tide)));
 vec3 c=mix(earth,sky,inside);
 float dawn=smoothstep(6.,18.,t)*(1.-smoothstep(20.,28.,t));
 float glow=bell(r,.087)*dawn+edge*.53;
 c+=vec3(1.,.66,.26)*glow*(rays+.26);
 c*=1.-.23*pow(length(uv0-.5)*1.36,2.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
function material(c,metal=.4,rough=.56){
 return new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough})
}
function mesh(parent,geometry,mat){
 const o=new T.Mesh(geometry,mat);parent.add(o);return o
}
function group(parent){const g=new T.Group();parent.add(g);return g}
function instances(parent,geo,mat,n,place){
 const o=new T.InstancedMesh(geo,mat,n),tmp=new T.Object3D()
 for(let j=0;j<n;j++){place(tmp,j);tmp.updateMatrix();o.setMatrixAt(j,tmp.matrix)}
 parent.add(o);return o
}
// A carved wheel in the near field gives the camera a fixed scale and occluder.
function wheel(parent){
 const w=group(parent),oak=material(0x482014,.08),brass=material(0xc88739,.76,.39)
 const ring=(r,d,m,z)=>{mesh(w,new T.TorusGeometry(r,d,10,96),m).position.z=z}
 ring(1,.097,oak,0);ring(1.076,.027,brass,0);ring(1,.025,brass,.084)
 ring(.926,.024,brass,.06);ring(.26,.064,oak,.01);ring(.195,.036,brass,.07)
 const hub=mesh(w,new T.CylinderGeometry(.17,.24,.27,36),brass)
 hub.rotation.x=Math.PI/2
 instances(w,new T.LatheGeometry([[.05,.17],[.074,.29],[.041,.32],[.031,.66],[.062,.79],[.043,.83],[.05,.96]].map(p=>new T.Vector2(...p)),10),oak,18,(o,j)=>o.rotation.z=tau*j/18)
 instances(w,new T.SphereGeometry(.017,6,5),brass,72,(o,j)=>o.position.set(Math.cos(tau*j/72),Math.sin(tau*j/72),.105))
 w.rotation.y=.64;w.rotation.x=-.13
 return w
}
function grass(parent,random,t){
 const geo=new T.PlaneGeometry(.022,1,1,5).translate(0,.5,0)
 const mat=new T.ShaderMaterial({uniforms:{t},side:T.DoubleSide,
 vertexShader:`varying vec2 g;uniform float t;
 void main(){g=uv;vec3 p=position;p.x*=1.-uv.y*.95;
 vec4 world=instanceMatrix*vec4(p,1.);
 world.x+=uv.y*uv.y*(.054*sin(world.x*2.+t*1.5)+.028*sin(world.z*4.+t*2.));
 gl_Position=projectionMatrix*modelViewMatrix*world;}`,
 fragmentShader:`varying vec2 g;void main(){gl_FragColor=vec4(mix(vec3(.053,.031,.022),vec3(.41,.25,.10),pow(g.y,2.)),1.);}`})
 return instances(parent,geo,mat,550,(o,j)=>{
  const x=random()*2-1
  o.position.set(x*8,-2.08,-random()*.72)
  o.rotation.z=(random()-.38)*.98
  o.scale.set(1,.24+(.17+.7*Math.abs(x))*random(),1)
 })
}
function banners(parent,t){
 const fabric=new T.PlaneGeometry(.47,.26,16,6).translate(.235,-.13,0)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t},
 vertexShader:`varying vec2 st;uniform float t;void main(){st=uv;vec3 p=position;
 float f=sin(p.x*16.-t*3.+p.y*3.);
 p.z+=.095*f*uv.x;p.y+=.045*uv.x*(f-1.)+.016*cos(9.*p.x-t);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 st;void main(){if(st.x>.73+abs(st.y-.5)*.54)discard;
 float silk=.8+.2*sin(st.x*7.+st.y);vec3 red=vec3(.65,.18,.07)*silk;
 gl_FragColor=vec4(mix(red,vec3(.9,.57,.19),step(.47,abs(st.y-.5))),1.);}`})
 const g=group(parent)
 for(const side of [-1,1]){
  const staff=group(g);staff.scale.x=-.63;staff.position.set(side*2.35,-.22+side*.13,-1.6);staff.rotation.z=side*.11
  mesh(staff,new T.CylinderGeometry(.009,.014,1.27,6),material(0x743811)).position.y=-.63
  mesh(staff,fabric,mat)
 }
 return g
}
// A bead, a world, and a field reflected in the bead. Two curved strands follow
// the opening between the two friends, keeping the centre of the scene clear.
function garland(parent,field,t){
 const group0=group(parent)
 const mat=new T.ShaderMaterial({uniforms:{field:{value:field},stretch:{value:1},t,opacity:{value:0},eclipse:{value:0}},
 transparent:true,depthWrite:false,
 vertexShader:`varying vec3 n,p;varying float id;
 uniform float stretch;
 void main(){n=normal;p=position;id=instanceMatrix[3].x;
 vec4 local=instanceMatrix*vec4(position,1.);
 local.x+=id*(stretch-1.);
 gl_Position=projectionMatrix*modelViewMatrix*local;}`,
 fragmentShader:`uniform sampler2D field; uniform float t,opacity,eclipse;varying vec3 n,p;varying float id;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
 void main(){
 vec3 v=normalize(n);float key=fract(abs(id)*17.);
 float a=t*.036+id;vec3 q=vec3(p.x*cos(a)-p.z*sin(a),p.y,p.z*cos(a)+p.x*sin(a));
 float f=noise(q*3.+id)+noise(q*9.)*.53+noise(q*33.)*.24;
 vec3 land=mix(vec3(.08,.27,.26),vec3(.96,.68,.33),smoothstep(.78,1.14,f));
 vec3 c=mix(vec3(.016,.102,.19),land,smoothstep(.79,.85,f));
 if(key<.31)c=mix(vec3(.55,.24,.09),vec3(.99,.85,.48),f*.7);
 if(abs(id)>2.48&&abs(id)<2.65)c=pow(texture2D(field,vec2(.54,.5)+v.xy*vec2(.31,.38)).rgb,vec3(.48));
 float rim=pow(1.-max(v.z,0.),2.);
 vec3 l=normalize(vec3(-sign(id)*.9,.6,.6-eclipse*1.8));
 float sun=max(dot(v,l),0.);
 c*=.19+sun*.97;c+=vec3(1.,.78,.44)*(rim+.48*pow(sun,32.));
 gl_FragColor=vec4(c,opacity);
 }`})
 const spheres=new T.InstancedMesh(new T.SphereGeometry(1,28,18),mat,18)
 group0.add(spheres)
 // Move centres only. A narrow device must still see round worlds.
 const o=new T.Object3D()
 function fit(aspect){
  const size=Math.min(1,aspect/1.47)
  for(let j=0;j<18;j++){
  const h=j%9,u=h/8,s=j<9?-1:1
  o.position.set(s*(.66+2.13*u),-.47+1.76*u*u,.24+1.37*Math.sin(4*u+s))
  o.scale.setScalar([.034,.074,.041,.12,.047,.086,.038,.158,.038][h]*size)
  o.updateMatrix()
  spheres.setMatrixAt(j,o.matrix)
  }
  spheres.instanceMatrix.needsUpdate=true
  mat.uniforms.stretch.value=aspect/1.5
 }
 spheres.frustumCulled=false
 return {group:group0,mat,fit}
}
export async function create(container,onLoss){
 const images=await Promise.all(art.map(async url=>{const im=new Image();im.src=url;await im.decode();return im}))
 const textures=images.map(im=>{const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;return tex})
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power',alpha:false})
 const canvas=renderer.domElement, scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,80)
 const resources=new AbortController(),t={value:0},u={t,aspect:{value:1.5},vision:{value:0},shadow:{value:0},home:{value:0}}
 for(const [j,key] of ['morning','cosmic','evening'].entries())u[key]={value:textures[j]}
 let failed=false
 renderer.debug.onShaderError=()=>{failed=true}
 const bg=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:mural}))
 bg.frustumCulled=false;bg.renderOrder=-5
 const warm=new T.DirectionalLight(0xffc474,3.6);warm.position.set(4,4,3);scene.add(warm,new T.HemisphereLight(0xffe4bf,0x833c22,1.12))
 let seed=81
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const w=wheel(scene),blades=grass(scene,rand,t),flags=banners(scene,t),strand=garland(scene,textures[0],t)
 const mist=new T.BufferGeometry(),points=[],drift=[]
 for(let i=0;i<380;i++){points.push(rand()*16-8,rand()*4-2,rand()*4-2);drift.push(rand()*.45,rand()*.25,1+rand()**3*5)}
 mist.setAttribute('position',new T.Float32BufferAttribute(points,3));mist.setAttribute('drift',new T.Float32BufferAttribute(drift,3))
 const ratio={value:1}
 const motes=new T.Points(mist,new T.ShaderMaterial({vertexShader:cloudVertex,fragmentShader:cloudFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t,ratio}}))
 scene.add(motes)
 let disposed=false,at=0,pan=0,tilt=0,zoom=1,quality=1,width=1,height=1
 function resize(){
  if(disposed)return
  width=container.clientWidth;height=container.clientHeight
  if(!height||!width)return
  const aspect=width/height
  camera.aspect=aspect;camera.updateProjectionMatrix()
  u.aspect.value=aspect;strand.fit(aspect)
  ratio.value=Math.min(devicePixelRatio,width<760?1.22:1.55,1300/Math.max(width,height))*quality
  renderer.setPixelRatio(ratio.value);renderer.setSize(width,height,false)
  render(at)
 }
 function render(seconds){
  if(disposed)return
  at=seconds
  const {vision,shadow,home}=phase(seconds)
  const aspect=camera.aspect
  u.vision.value=vision;u.home.value=home;u.shadow.value=shadow;t.value=seconds
  const turn=Math.sin(Math.PI*seconds/75)
  camera.position.set(.16*turn+pan,.05*vision+tilt,6.6-.32*turn)
  camera.lookAt(0,0,0)
  if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
  w.position.set(-aspect*1.65-.5,-1.12,1.59)
  w.rotation.z=.12+smooth(0,8,seconds)*.15
  flags.visible=aspect>1.12;flags.scale.set(aspect*.935,.62,.75)
  flags.position.y=-.02-.25*vision
  warm.intensity=3.6-2.7*shadow
  strand.group.visible=vision>.001
  strand.group.position.y=.045*vision
  strand.group.rotation.z=.032*Math.sin(seconds*.18)
  strand.group.position.z=-1.15+.76*vision-.85*shadow
  strand.mat.uniforms.opacity.value=smooth(18,30,seconds)*(1-smooth(48,58,seconds))
  strand.mat.uniforms.eclipse.value=shadow
  blades.position.z=-.2
  renderer.render(scene,camera)
  if(failed)throw Error('Shader unavailable')
 }
 const ro=new ResizeObserver(()=>{try{resize()}catch{onLoss()}})
 function dispose(){
  if(disposed)return
  disposed=true;resources.abort();ro.disconnect()
  const owned=new Set(textures)
  scene.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.material)owned.add(o.material);if(o.isInstancedMesh)owned.add(o)})
  for(const obj of owned)obj.dispose()
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
 }
 function levelDown(){
  if(quality<=.7)return
  quality=.69;motes.visible=false;resize()
 }
 function adjust(x,y,z){
  pan=clamp(x,-.58,.58);tilt=clamp(y,-.24,.24);zoom=clamp(z,1,1.22)
  render(at)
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
 return {mount,render,adjust,dispose,metrics,levelDown,loss:()=>renderer.forceContextLoss()}
}
