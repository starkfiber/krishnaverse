// Kurukṣetra. The sun, ground, chariot and performers share one vanishing point.
// Distances in metres, with the eye at 1.46 m. The sculpture and original painted relief share a carriage.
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
 const actors3=tableau(T,carriage)
 const fill=new T.DirectionalLight(0xffebd3,1.9)
 fill.position.set(-2,3,4);group.add(fill)
 const dark=new T.MeshBasicMaterial({color:0x240d05})
 for(const sign of [-1,1]){
  const pad=add('Seat shadow',new T.CircleGeometry(.36,36),dark,actors3.stage)
  pad.position.set(sign*.46,-.971,-.24);pad.rotation.x=-Math.PI/2
 }
 let sculpture=true
 const lightAt=(n)=>Math.min(1,Math.max(0,n))
 function frame(t,cam,x,y,zoom,depart=0){
  time.value=t;light.value=lightAt((t-7)/10)
  const distance=cam.aspect<1.2?3.28:3.57
  const centre=1.46
  const s=(centre+.01)/(1.45+wheelRadius)
  carriage.scale.setScalar(s)
  carriage.position.y=centre+.01
  // Film gate changes the framing, not the size of the people relative to the plain.
  pair.visible=!sculpture;actors3.stage.visible=sculpture
  if(sculpture)actors3.pose(t)
  fill.intensity=sculpture?1.85:0
  key.intensity=3.7+light.value*2.3
  const span=sculpture?Math.max(1.46,1.51/cam.aspect)*s:Math.min(2.58,2.73/cam.aspect)*s
  const z=distance-.16*Math.sin(Math.PI*Math.min(t,17)/33)-depart*2.44
  const dolly=(sculpture?.49:.086)*Math.sin(.19*t-.8)
  cam.fov=Math.atan(span/(2*distance))*360/Math.PI
  cam.zoom=1+(zoom-1)*.68
  cam.position.set((x*.59+dolly)*(1-depart),centre+y*.52+depart*.18,z)
  cam.lookAt(.012+x*.085,centre+Math.max(.02,.795-span*.50)+y*.10+depart*.19,.02)
  if(sculpture){
   const orbital=(x*2.35+dolly)*(1-depart)
   const y0=1.28+(cam.aspect>1.2?-.05:0)+y*.2
   cam.position.set(orbital,y0+.18+y*.54+depart*.18,z)
   cam.lookAt(0,y0+depart*.3,-.09)
  }
  cam.updateProjectionMatrix()
  group.visible=t<27&&depart<.997
 }
 return {frame,sculpt:value=>{sculpture=value},lower:()=>{grassMesh.visible=false}}
}


// A small moving bronze tableau. Each rigid joint owns one batched surface.
// All dimensions are local to the chariot. +Z points out of a figure's face.
export function tableau(T,carriage){
 const V=T.Vector3,pi=Math.PI,{cos,sin}=Math
 const gold=0xe8a641,light=0xffda82,hair=0x201224,ivory=0xffe7bf,
  saffron=0xf38b11,wine=0x861e26,jade=0x069589
 const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.19,side:T.DoubleSide})
 const stage=new T.Group();stage.name='Between the armies';carriage.add(stage)
 // Bake ornaments and garment folds to vertex colours, retaining only the pivots.
 function joint(parent,name,x=0,y=0,z=0){
  const pivot=new T.Group();pivot.position.set(x,y,z);pivot.name=name;parent.add(pivot)
  const pos=[],colors=[],indices=[],normals=[]
  function add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
   const off=pos.length/3,shade=new T.Color(c)
   pos.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array)
   for(let i=0;i<g.attributes.position.count;i++)colors.push(shade.r,shade.g,shade.b)
   for(const n of g.index.array)indices.push(off+n)
   g.dispose()
  }
  const oval=(c,x,y,z,a,b,d,roll=0,tilt=0)=>add(new T.SphereGeometry(1,14,10).scale(a,b,d),c,x,y,z,tilt,0,roll)
  const band=(c,y,r,w,depth=1,z=0)=>add(new T.TorusGeometry(r,w,6,32).scale(1,depth,1),c,0,y,z,pi/2)
  const line=(c,w,...points)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),Math.max(8,points.length*3),w,6,false),c)
  // Rings are given as [height, radius, front depth, forward shift].
  function carve(c,rows,pleats=0){
   const verts=[],ix=[],n=40
   rows.forEach(([y,r,d=r,f=0],j)=>{
    for(let i=0;i<n;i++){
     const a=2*pi*i/n,k=1+pleats*cos(10*a+j*.22)
     verts.push(r*sin(a)*k,y,f+d*cos(a)*k)
     if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(a,b,a+n,a+n,b,b+n)}
    }
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();add(g,c)
  }
  function seal(){
   const g=new T.BufferGeometry()
   for(const [n,a] of [['position',pos],['color',colors],['normal',normals]])g.setAttribute(n,new T.Float32BufferAttribute(a,3))
   g.setIndex(indices);pivot.add(new T.Mesh(g,finish));return pivot
  }
  return {pivot,oval,band,line,carve,seal}
 }
 function figure(teacher){
  const side=teacher?-1:1,skin=teacher?0x4673aa:0xb46640,cloth=teacher?saffron:wine
  const leg=joint(stage,teacher?'Krishna':'Arjuna',side*.465,-.968,-.31)
  leg.pivot.rotation.y=-side*1.04
  leg.oval(cloth,0,.122,.07,.25,.15,.27)
  for(const s of [-1,1]){
   leg.oval(cloth,s*.18,.134,.21,.148,.132,.254,-s*.16)
   leg.oval(cloth,s*.096,.087,.313,.222,.087,.119,s*.24)
   for(let i=0;i<4;i++)leg.line(i===0?gold:teacher?0xb85212:0x541323,.007,
    [s*(.12+i*.023),.222,.07],[s*(.24+i*.018),.23-i*.012,.26],[s*(.23+i*.018),.128,.436-i*.014],[s*.09,.066,.415-i*.012])
  }
  const torso=joint(leg.seal(),'Breath',0,.185,0)
  torso.carve(teacher?skin:0x552327,[[0,.16,.112],[.094,.136,.099],[.22,.156,.108],[.34,.204,.13],[.412,.217,.098],[.45,.115,.085],[.47,.067,.062]])
  torso.oval(skin,0,.485,0,.072,.097,.066)
  torso.carve(cloth,[[-.045,.214,.169],[.025,.205,.135],[.107,.144,.115]],.064)
  for(const y of [.08,.105])torso.band(gold,y,.163,.012,.8)
  for(let i=0;i<3;i++)torso.line(i===1?light:gold,.007,[-.115,.457,0],[-.103,.397,.105],[0,.296+i*.033,.15],[.103,.397,.105],[.115,.457,0])
  torso.oval(gold,0,.288,.156,.033,.041,.011);torso.oval(jade,0,.288,.17,.018,.024,.007)
  if(teacher){
   for(let i=0;i<=24;i++){
    const t=i/24
    torso.oval(i%6===3?wine:ivory,.265*cos(pi*t),.438-.286*sin(pi*t),.073+.087*sin(pi*t),.023,.026,.023)
   }
  }else for(let i=0;i<5;i++)torso.band(gold,.14+i*.025,.159+i*.004,.006,.74)
  for(let i=0;i<7;i++)torso.line(i===0||i===6?light:cloth,.013,[-.19+i*.014,.419,-.084],[-.18+i*.014,.454,.019],[-.16+i*.014,.364,.116],[.074+i*.014,.117,.106-i*.009])
  const chest=torso.seal(),h=joint(chest,'Gaze',0,.51,.012)
  h.carve(skin,[[-.013,.012,.025,.058],[.003,.053,.064,.045],[.037,.084,.095,.021],[.082,.102,.111,.012],[.114,.111,.113,.006],[.151,.111,.119],[.208,.102,.103],[.239,.054,.072],[.245,0,0]])
  h.oval(hair,0,.131,-.061,.124,.152,.102)
  for(const s of [-1,1]){
   h.oval(skin,s*.11,.091,-.002,.022,.039,.021)
   h.oval(gold,s*.116,.054,.011,.014,.021,.012)
   h.oval(light,s*.116,.026,.011,.012,.017,.012)
   h.line(hair,.005,[s*.013,.135,.12],[s*.052,.141,.11],[s*.086,.13,.08])
   h.line(hair,.0036,[s*.019,.108,.121],[s*.049,.105,.112],[s*.08,.115,.087])
   for(let n=0;n<6;n++){
    const y=.201-n*.048
    h.oval(hair,s*(.093+.016*sin(n)),y,-.069,.044,.061,.053,s*.28)
    h.oval(0x392036,s*.114,y,-.047,.024,.038,.017,s*.19)
   }
  }
  h.oval(skin,0,.098,.12,.014,.037,.014,0,-.43)
  h.oval(skin,0,.078,.139,.018,.012,.012)
  h.line(0x702d32,.004,[-.031,.051,.115],[0,.047,.124],[.031,.051,.115])
  h.line(ivory,.003,[-.012,.183,.114],[0,.137,.124],[.012,.183,.114])
  h.oval(wine,0,.166,.121,.0035,.013,.004)
  h.carve(gold,[[.177,.116,.123],[.2,.13,.135],[.231,.107,.119],[.258,.112],[.303,.075],[.354,.035],[.392,.002]],.04)
  for(const [y,r] of [[.186,.126],[.21,.126],[.253,.112],[.292,.086],[.334,.055]])h.band(light,y,r,.006)
  for(let i=0;i<18;i++){
   const a=i*pi/9
   h.oval(i%2?wine:jade,.126*sin(a),.201,.133*cos(a),.009,.011,.009)
  }
  h.oval(light,0,.225,.136,.03,.046,.009);h.oval(teacher?jade:wine,0,.225,.146,.018,.03,.007)
  if(teacher){
   h.line(gold,.004,[0,.25,0],[-.05,.332,.04],[-.151,.426,.052])
   for(const [c,r,d,z] of [[0x1a6244,.058,.106,.05],[jade,.041,.065,.065],[gold,.032,.043,.077],[0x092460,.024,.031,.084]])
    h.oval(c,-.129,.422,z,r,d,.01,.62)
  }
  const head=h.seal(),arms=[]
  for(const s of [-1,1]){
   const upper=joint(chest,'Shoulder',s*.203,.381,0)
   upper.oval(skin,0,-.102,0,.06,.16,.062)
   upper.oval(teacher?skin:gold,0,-.008,0,.074,.078,.079)
   for(const y of [-.07,-.09,-.114])upper.band(gold,y,.06,.006)
   const arm=upper.seal(),lower=joint(arm,'Elbow',0,-.228,0)
   lower.carve(skin,[[-.226,.032],[-.177,.034],[-.068,.05],[0,.042],[.034,.009]])
   for(const y of [-.174,-.194,-.21])lower.band(gold,y,.037,.007)
   const fore=lower.seal(),palm=joint(fore,'Palm',0,-.218,0)
   palm.oval(skin,0,-.035,0,.044,.052,.021)
   for(let i=0;i<4;i++)palm.oval(skin,(i-1.5)*.019,-.092+(i===3?.01:0),.003,.009,.038,.01,(i-1.5)*.079,-.12)
   palm.oval(skin,-s*.043,-.048,.009,.014,.035,.015,-s*.47)
   arms.push({arm,fore,hand:palm.seal(),s})
  }
  return t=>{
   const ease=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)}
   const ask=ease(0,3)-ease(6,10),gift=ease(7,13)-ease(20,25)
   chest.rotation.x=.085+.019*sin(t*1.7+side)+(teacher?-.08*gift:.17*ask)
   head.rotation.x=(teacher?.115+.065*ask:.014+.21*ask-.24*gift)+.025*sin(t*1.22)
   head.rotation.y=-side*(.23-.21*gift)
   for(const {arm,fore,hand,s} of arms){
    const speaking=teacher&&s===-1
    arm.rotation.order='ZXY'
    arm.rotation.z=s*(teacher?.17:.09)
    arm.rotation.x=speaking?-.54-.49*gift:-.35
    fore.rotation.order='YXZ'
    fore.rotation.y=-s*(teacher?.22:.77)
    fore.rotation.x=speaking?-1.42-.79*gift:teacher?-.72:-1.96-.13*ask
    hand.rotation.x=speaking?-.25:teacher?.35:-.73
    hand.rotation.y=s*(teacher?.78:1.51)
   }
  }
 }
 const krishna=figure(true),arjuna=figure(false)
 return {stage,pose:t=>{krishna(t);arjuna(t)}}
}
