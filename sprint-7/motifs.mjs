// The eight close readings stay on earth. Each photograph-like study includes
// its own horizon, scale, contact shadows and light source. No orbiting props.
// [atlas, column, row from top, subdivision]. Coordinates shared by still mode.
export const studies=[
 null,['garden',0,0,2],['garden',1,0,2],['hearth',0,0,1],
 ['garden',1,1,2],['offering',0,0,2],['orchard',0,0,1],
 ['offering',0,1,2],['offering',1,1,2],null
]
const vertex=`
varying vec2 st;
uniform vec2 centre,gate;
void main(){
 st=centre+(uv-.5)*gate;
 gl_Position=vec4(position.xy,0.,1.);
}`
const lighting=`
uniform float sceneId,t,visibility;
uniform vec3 tile;
uniform sampler2D art;
varying vec2 st;
float pool(vec2 p, vec2 r){p/=r;return exp(-dot(p,p));}
float ripple(vec2 p){
 return .5+.27*sin(190.*p.y+t*3.+3.*cos(p.x*35.+t))+.18*sin(352.*p.y+27.*p.x-5.3*t);
}
void main(){
 vec3 rgb=texture2D(art,(st+tile.xy)/tile.z).rgb;
 vec2 p=st;
 float flicker=sin(t*8.3)+.46*sin(t*13.77+.2)+.2*cos(21.9*t);
 vec3 sun=vec3(1.,.54,.19);
 if(sceneId==3.){
  // The hearth lights the clay and both stones. Ripples catch light only
  // inside the foreshortened surface of the water, behind the near lip.
  float fire=pool(p-vec2(.499,.306),vec2(.177,.166));
  float water=pool(p-vec2(.5,.735),vec2(.12,.028));
  rgb*=1.+sun*(.145*flicker*fire+.23*water*ripple(p));
  rgb+=sun*max(0.,flicker)*.021*fire;
 }else if(sceneId==5.){
  vec2 wick=vec2(.531,.459);
  rgb+=sun*pool(p-wick,vec2(.044,.087))*(.028+.009*flicker);
  rgb*=1.+.07*flicker*pool(p-wick,vec2(.23,.39));
 }else if(sceneId==7.){
  float light=pool(p-vec2(.711,.274),vec2(.106,.263));
  rgb+=sun*light*ripple(p)*.15*(1.-smoothstep(.25,.33,p.y));
 }else if(sceneId==8.){
  rgb+=sun*pool(p-vec2(.525,.71),vec2(.064,.076))*(.08+.03*sin(t*.57));
 }else if(sceneId==2.){
  rgb+=sun*pool(p-vec2(.646,.364),vec2(.013,.018))*(.28+.24*sin(t*.92));
 }else{
  float beam=p.x-.45*p.y+.012*cos(13.*p.y+.4*t);
  float breeze=sin(18.*beam+.8*sin(t*.83))+sin(31.*beam-t*.71);
  rgb*=1.+.035*breeze*smoothstep(.05,.76,p.y);
  if(sceneId==6.)rgb+=sun*pool(p-vec2(.659,.511),vec2(.005,.009))*(.24+.19*sin(t*1.66));
 }
 gl_FragColor=vec4(rgb,visibility);
 #include <colorspace_fragment>
}`
// Water and heat move through a small volume aligned to the study's focal
// plane. Vapour rises with buoyancy and diffuses. Drips accelerate downwards.
const weather=`
uniform float t,sceneId,visibility;
uniform vec2 centre,gate;
attribute vec4 life;
varying vec2 radiance;
void main(){
 float r=life.x;
 float vapor=1.-step(4.,sceneId);
 float age=fract(life.w+t*mix(.79+r*.36,.19+r*.13,vapor));
 float z=life.y-.5;
 vec2 steam=vec2(.49+z*(.125+.1*age)+.017*sin(6.*age+life.z+t*.88)+.065*age,.756+.344*age);
 vec2 rain=vec2(.5+(life.z-.5)*1.3+.015*age,1.1-.76*age*age);
 vec2 p=mix(rain,steam,vapor);
 // Eye -> focus is 1.25 m. Falling water in front of the focal plane
 // remains in front of the roots, with gaps under the canopy.
 p=.5+(p-.5)*(1.25/(1.25-z*mix(.34,.024,vapor)));
 vec2 unit=(p-centre)/gate;
 float safe=mix(smoothstep(.14,.23,abs(p.x-.5)),1.,vapor);
 gl_Position=vec4(unit*2.,z*.03,1.);
 gl_PointSize=mix(2.+r*2.,13.+age*47.,vapor);
 radiance=vec2(vapor,visibility*safe*age*(1.-age)*mix(.92,.061,vapor));
}`
const diffusion=`
varying vec2 radiance;
void main(){
 vec2 p=gl_PointCoord-.5;
 p.x*=mix(3.6,1.,radiance.x);
 float a=1.-smoothstep(.015,.5,length(p));
 gl_FragColor=vec4(1.,.875,.716,a*a*radiance.y);
}`
export function makeMotifs(T){
 const root=new T.Group();root.name='Reflections'
 const u={
  centre:{value:new T.Vector2()},gate:{value:new T.Vector2()},tile:{value:new T.Vector3()},
  t:{value:0},art:{value:null},sceneId:{value:1},visibility:{value:0}
 }
 const surface=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  vertexShader:vertex,fragmentShader:lighting,uniforms:u,depthTest:false,depthWrite:false,transparent:true
 }))
 surface.name='Place of reflection';surface.renderOrder=2;surface.frustumCulled=false
 const flow=new T.BufferGeometry(),bits=[]
 let state=8127
 for(let n=0;n<92*4;n++)bits.push((state=state*16807%2147483647)/2147483647)
 flow.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(bits.length/4*3),3))
 flow.setAttribute('life',new T.Float32BufferAttribute(bits,4))
 const air=new T.Points(flow,new T.ShaderMaterial({
  vertexShader:weather,fragmentShader:diffusion,uniforms:u,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending
 }))
 air.name='Convection and water';air.renderOrder=3;air.frustumCulled=false
 root.add(surface,air)
 const materials=new Map()
 let done=false,dead=false
 const loaded=Promise.all([...new Set(studies.filter(Boolean).map(x=>x[0]))].map(async id=>{
  if(typeof Image==='undefined')return
  const image=new Image()
  image.src=new URL('./art/'+id+'.webp',import.meta.url).href
  await image.decode()
  if(dead)return
  const tex=new T.Texture(image)
  tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
  materials.set(id,tex)
 })).then(()=>done=!dead,()=>false)
 function update(j,seconds,zoom,alpha,cam,view){
  const [id,x,y,k]=studies[j]
  const w=Math.min(1,cam.aspect/1.5),h=Math.min(1,1.5/cam.aspect)
  const scale=.982/(1+zoom*.32)
  u.sceneId.value=j;u.t.value=seconds;u.visibility.value=alpha
  u.art.value=materials.get(id);u.tile.value.set(x,k-1-y,k)
  u.gate.value.set(w*scale,h*scale)
  const place=(a,span)=>.5+Math.max(-.48,Math.min(.48,a))*(1-span-.012)
  u.centre.value.set(place(view.x*.37,w*scale),place(.11-view.y*.34,h*scale))
  air.visible=done&&(j===3||j===6)
  surface.visible=done
 }
 return {root,update,loaded,get ready(){return done},dispose(){
  dead=true
  for(const texture of materials.values())texture.dispose()
  materials.clear()
 }}
}
