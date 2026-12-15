// Kurukṣetra. The sun, ground, chariot and performers share one vanishing point.
// Distances in metres, with the eye at 1.46 m. The people use a painted theatrical
// relief on the carriage, with a bounded viewing cone, never a free orbit.
const common=`
varying vec2 st;
varying vec3 world;
uniform float time;
uniform float light;
uniform sampler2D surface;
`
const vs=common+`
void main(){
 st=uv;
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const out=`
 #include <colorspace_fragment>
}`
const horizon=common+`
void main(){
 vec3 c=texture2D(surface,st).rgb;
 float r=length((st-vec2(.499,.421))*vec2(1.777,1.));
 float glare=exp(-r*r*118.);
 c+=vec3(1.,.56,.16)*glare*(.14+.08*light);
 gl_FragColor=vec4(c,1.);
`+out
const earth=common+`
void main(){
 vec3 sun=normalize(vec3(.05,.19,-1.));
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 vec3 c=texture2D(surface,st).rgb;
 float sunlight=max(0.,dot(normal,sun));
 float path=smoothstep(.6,2.7,abs(world.x));
 float shade=smoothstep(.8,2.55,length((world.xz-vec2(0.,1.))/vec2(1.8,2.)));
 vec3 grit=texture2D(surface,vec2(.5,.12)+fract(world.xz*.182)*vec2(.27,.13)).rgb;
 c*=mix(vec3(1.),(.78+sunlight)*(.65+grit*1.2),path*.51);
 c*=.16+.84*shade;
 float depth=smoothstep(1.,28.,-world.z);
 c=mix(c,vec3(.92,.365,.105),.31*depth);
 gl_FragColor=vec4(c,1.-smoothstep(18.,34.,-world.z));
`+out
const grass=common+`
attribute vec2 bend;
varying float variation;
void main(){
 vec3 p=position;
 float wind=sin(p.x*.98-time*1.8+sin(p.z))+.4*sin(p.z*.72-time*2.6);
 p.x+=bend.x*wind;
 st=uv;world=p;variation=bend.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const blades=common+`
varying float variation;
void main(){
 vec3 c=mix(vec3(.029,.009,.003),vec3(.52,.185,.035),st.y*st.y);
 c*=.2+variation*1.2;
 c+=vec3(.43,.23,.08)*smoothstep(.94,1.,st.y);
 c=mix(c,vec3(.9,.33,.09),smoothstep(2.,25.,-world.z)*.55);
 gl_FragColor=vec4(c,1.);
`+out
const players=common+`
void main(){
 vec4 c=texture2D(surface,st);
 if(c.a<.02)discard;
 float glow=exp(-15.*dot(st-vec2(.5,.67),st-vec2(.5,.67)));
 c.rgb*=1.+glow*light*.65;
 c.rgb+=vec3(1.,.45,.1)*light*.16*glow;
 gl_FragColor=c;
`+out

export function countryside(T,scene,sky,portrait){
 const group=new T.Group();group.name='Kurukṣetra';scene.add(group)
 const time={value:0},light={value:0}
 const add=(name,geo,mat,parent=group)=>{
  const m=new T.Mesh(geo,mat);m.name=name;parent.add(m);return m
 }
 const shade=(fragmentShader,surface,opts={})=>new T.ShaderMaterial({
  vertexShader:vs,fragmentShader,uniforms:{surface:{value:surface},time,light},...opts
 })
 let seed=8003
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 // A curved sky encloses the plain. Its central 82° contain the original sky.
 const panorama=new T.PlaneGeometry(1,1,112,1),p=panorama.attributes.position
 for(let i=0;i<p.count;i++){
  const angle=p.getX(i)*1.51
  p.setXYZ(i,49*Math.sin(angle),5.7+(p.getY(i)+.079)*41.62,4.6-49*Math.cos(angle))
 }
 add('The distant armies',panorama,shade(horizon,sky))
 const rough=(x,z)=>.032*Math.sin(x*2.7-z*.35)+.012*Math.cos(z*3.2+x)+.028*Math.sin(x*.69+z*1.6)
 const soil=new T.PlaneGeometry(64,41,126,90),v=soil.attributes.position,q=soil.attributes.uv
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=-v.getY(i)-14.5,y=rough(x,z)+.012*random()
  const d=Math.max(.01,4.6-z)
  v.setXYZ(i,x,y,z)
  q.setXY(i,.5+Math.atan2(x,d)/1.51,Math.max(.014,.319-(1.46-y)*1.18/Math.hypot(d,x)))
 }
 add('Rutted earth',soil,shade(earth,sky,{transparent:true})).renderOrder=-6
 // Rooted ribbons on the ground mesh, all responding to one moving wind front.
 const pos=[],uv=[],bend=[]
 for(let i=0;i<3800;i++){
  const z=3.3-21*Math.pow(random(),1.7),x=(random()-.5)*(12-z*1.7)
  if(Math.abs(x)<1.7+.07*Math.abs(z))continue
  const y=rough(x,z)-.014
  for(let j=0;j<3;j++){
   const h=.06+random()*.20,w=.003+random()*.012,k=(random()-.43)*h,br=random()
   for(const [a,b] of [[-1,0],[1,0],[0,1]]){
    pos.push(x+a*w+b*k,y+h*b,z+random()*.022);uv.push(a,b);bend.push(b*h*.18,br)
   }
  }
 }
 const field=new T.BufferGeometry()
 for(const [n,data,k] of [['position',pos,3],['uv',uv,2],['bend',bend,2]])field.setAttribute(n,new T.Float32BufferAttribute(data,k))
 const grassMesh=add('Wind over the plain',field,shade(blades,sky,{side:T.DoubleSide,vertexShader:grass,transparent:true}))
 grassMesh.renderOrder=-5
 const carriage=new T.Group();carriage.name='Chariot';group.add(carriage)
 const warm=new T.HemisphereLight(0xffe2be,0x7d3417,1.04)
 const key=new T.DirectionalLight(0xffcc7e,3.7)
 key.position.set(1,3,-4);group.add(key,warm)
 const wood=new T.MeshStandardMaterial({color:0x542212,roughness:.77})
 const brass=new T.MeshStandardMaterial({color:0xcca05c,roughness:.39,metalness:.42})
 const base=add('Teak carriage',new T.BoxGeometry(3.52,.63,1.32),wood,carriage)
 base.position.set(0,-1.29,-.61)
 for(const y of [-.994,-1.12,-1.52]){
  const rail=add('Burnished edge',new T.BoxGeometry(3.54,.026,1.35),brass,carriage)
  rail.position.set(0,y,-.61)
 }
 // Wheel seen edge-on at the base. Its hub is attached to a real axle and
 // the diameter determines the height of the floor above uneven ground.
 const wheelRadius=.62
 const axle=add('Axle',new T.CylinderGeometry(.09,.09,3.68,20),wood,carriage)
 axle.rotation.z=Math.PI/2;axle.position.set(0,-1.45,-.74)
 for(const sign of [-1,1]){
  const wheel=new T.Group();carriage.add(wheel);wheel.position.set(sign*1.75,-1.45,-.74);wheel.rotation.y=sign*Math.PI/2
  for(const [r,t,mat] of [[.577,.043,wood],[.614,.008,brass],[.485,.013,brass]]){
   add('Wheel rim',new T.TorusGeometry(r,t,8,56),mat,wheel)
  }
  const spokes=new T.InstancedMesh(new T.CylinderGeometry(.016,.029,1.15,8),wood,8)
  for(let n=0;n<8;n++)spokes.setMatrixAt(n,new T.Matrix4().makeRotationZ(n*Math.PI/8))
  wheel.add(spokes)
 }
 // Camera-projected relief. Fixed planes for the faces preserve anatomy.
 // The plinth, knees, hand, shoulders and the backs of the seats lie at
 // different depths. No per-frame movement of painted vertices.
 const actors=new T.PlaneGeometry(3,2,104,80),a=actors.attributes.position
 const lobe=(x,y,rx,ry)=>Math.exp(-(x*x/rx/rx+y*y/ry/ry))
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i)
  const depth=.15*lobe(x-.02,y-.04,.30,.22)+.085*lobe(Math.abs(x)-.65,y+.46,.51,.32)-.11*lobe(Math.abs(x)-1.35,y,.39,.55)
  a.setXYZ(i,x*1.17,y,depth+.07)
 }
 const pair=add('Krishna and Arjuna',actors,shade(players,portrait,{transparent:true,side:T.DoubleSide}),carriage)
 // Keep the camera-facing texture at its authored 3:2 aspect.
 pair.scale.x=1/1.17;pair.renderOrder=-3
 const lightAt=(n)=>Math.min(1,Math.max(0,n))
 function frame(t,cam,x,y,zoom,depart=0){
  time.value=t;light.value=lightAt((t-7)/10)
  const distance=cam.aspect<1.2?3.28:3.57
  const centre=1.46
  const s=(centre+.01)/(1.45+wheelRadius)
  carriage.scale.setScalar(s)
  carriage.position.y=centre+.01
  // Film gate changes the framing, not the size of the people relative to the plain.
  const span=Math.min(2.58,2.73/cam.aspect)*s
  const z=distance-.16*Math.sin(Math.PI*Math.min(t,17)/33)-depart*2.44
  const dolly=.086*Math.sin(.22*t-.8)
  cam.fov=Math.atan(span/(2*distance))*360/Math.PI
  cam.zoom=1+(zoom-1)*.68
  cam.position.set((x*.59+dolly)*(1-depart),centre+y*.52+depart*.18,z)
  cam.lookAt(.012+x*.085,centre+Math.max(.02,.795-span*.50)+y*.10+depart*.19,.02)
  cam.updateProjectionMatrix()
  group.visible=t<27&&depart<.997
 }
 return {frame,lower:()=>{grassMesh.visible=false}}
}

