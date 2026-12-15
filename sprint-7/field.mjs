// Three camera setups, one continuous daylight cue. Each photographic frame
// keeps its native proportions. Blocking and focus change at the speaker cuts.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)}
export function shot(t,aspect,x=0,y=0,zoom=1,depart=0){
 const id=t<4.75||t>=14.8?0:t<9?1:2
 const close=id!==0,wide=aspect>1.1
 const duration=id===1?4.25:id===2?5.8:4.75
 const elapsed=t-(id===1?4.75:id===2?9:t<4.75?0:14.8)
 const progress=ease(elapsed/duration)
 // Keep three texels between the two reverse angles. Keep the eyes in
 // the top third, clear of captions even when the mobile bar is present.
 const gate=close?3.05:1.5
 const focusX=id===1?.57:id===2?.50:.539
 const focusY=id===1?.75:id===2?.64:.72
 const scale=(1+.045*progress+.025*Number(close))*(1+depart*.65)*zoom
 const w=Math.min(1,aspect/gate)/scale,h=Math.min(1,gate/aspect)/scale
 const direction=id===1?-1:1
 const cx=clamp(focusX+(wide&&close?-.073:0)+x*.105+direction*(progress-.5)*.024,w/2,1-w/2)
 const cy=clamp(focusY-h*(wide?.155:.085)+y*.12,h/2,1-h/2)
 const range=close?.492:1
 return {id,w,h:h*range,cx,cy:(id===1?.504:id===2?.004:0)+cy*range,
  light:ease((t-10)/9),progress}
}

// One exposure clock for the portraits, lens and cloth, even during a seek.
export function performanceAt(t){
 const gesture=(start,down,hold,up)=>ease((t-start)/down)*(1-ease((t-start-down-hold)/up))
 const prayer=gesture(6.25,.27,.66,.42)
 const answer=gesture(11.51,.32,.4,.49)
 const lids=prayer+answer+gesture(10.03,.092,.022,.162)+gesture(8.12,.098,.018,.15)
 const mouth=gesture(5.76,.74,.94,.75)+gesture(10.62,1.45,1.43,1.16)
 const brow=gesture(6.05,.44,.69,.57)+gesture(11.29,.49,.48,.61)
 const cut=t<7?4.75:t<12?9:14.8
 const weight=ease((t-cut+.68)/1.36)
 return {lids,mouth,brow,cut,blend:t<cut?weight:1-weight}
}
const vertexShader=`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const fragmentShader=`
 varying vec2 v;
 uniform sampler2D frame,adjacent,gesture;
 uniform vec4 other;
 uniform float blend;
 uniform vec3 expression;
 float region(vec2 p,vec2 centre,vec2 radius,float slope){
  vec2 q=p-centre;q.y-=slope*q.x;
  return 1.-smoothstep(.57,1.,length(q/radius));
 }
 vec3 respond(vec2 uv,vec3 base){
  vec2 p=vec2(uv.x,1.-uv.y)*vec2(1536.,1024.);
  bool ask=p.y<512.;
  vec2 left=ask?vec2(819.,121.):vec2(705.,666.);
  vec2 right=ask?vec2(931.,148.):vec2(821.,724.);
  float slope=ask?.24:.47;
  float eyes=max(region(p,left,vec2(59.,41.),slope),region(p,right,vec2(62.,41.),slope));
  float brows=region(p,(left+right)*.5-vec2(0.,36.),vec2(150.,56.),slope);
  float lips=region(p,ask?vec2(831.,245.):vec2(702.,829.),vec2(91.,58.),slope);
  vec3 reaction=texture2D(gesture,vec2(uv.x,(2.+uv.y)/3.)).rgb;
  float a=max(eyes*expression.x,max(brows*(1.-eyes)*expression.y,lips*expression.z));
  return mix(base,reaction,a);
 }
 uniform vec4 crop;
 uniform vec2 sun;
 uniform float strength,time,aspect;
 void main(){
  vec2 uv=(v-.5)*crop.zw+crop.xy;
  vec3 c=texture2D(frame,uv).rgb;
  if(dot(expression,expression)>0.)c=respond(uv,c);
  if(blend>0.){
   vec2 neighbour=(v-.5)*other.zw+other.xy;
   c=mix(c,texture2D(adjacent,neighbour).rgb,blend);
  }
  vec2 d=(v-sun)*vec2(aspect,1.);
  float radius=length(d);
  float flare=exp(-radius*6.)+.17*exp(-abs(d.y)*95.-abs(d.x)*3.);
  // Grazing light runs over existing embroidery and catches the metal.
  float sheen=exp(-pow(abs((v.x-.45*v.y-.46+.33*cos(time*.56))*7.),2.));
  float glint=smoothstep(.32,.95,c.r)*smoothstep(.13,.66,c.g);
  c+=vec3(.13,.073,.025)*glint*sheen;
  c+=vec3(1.,.57,.21)*strength*flare;
  c*=1.-.34*smoothstep(.13,.54,dot(v-.5,v-.5));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }
`

export function countryside(T,scene,dawn,portraits,alternate){
 const response=alternate||portraits
 const u={frame:{value:dawn},crop:{value:new T.Vector4()},sun:{value:new T.Vector2()},
  gesture:{value:response},expression:{value:new T.Vector3()},
  adjacent:{value:dawn},other:{value:new T.Vector4()},blend:{value:0},
  time:{value:0},aspect:{value:1},strength:{value:0}}
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false
 }))
 screen.name='Kurukṣetra · the question and the answer'
 screen.frustumCulled=false;screen.renderOrder=-9;scene.add(screen)
 const shawl=silk(T,scene,u,portraits)
 function frame(t,cam,x,y,zoom,depart=0){
  screen.visible=t<27&&depart<1
  const f=shot(t,cam.aspect,x,y,zoom,depart)
  const {lids,brow,mouth,cut,blend}=performanceAt(t)
  const other=blend?shot(cut+(t<cut?.0001:-.0001),cam.aspect,x,y,zoom,depart):f
  u.other.value.set(other.cx,other.cy,other.w,other.h)
  u.adjacent.value=other.id?portraits:dawn
  u.blend.value=blend
  u.expression.value.set(lids,brow,mouth).multiplyScalar(alternate&&f.id?1:0)
  shawl(t,f.id,depart)
  function source(s){
   const [sx,sy]=s.id===0?[.557,.587]:s.id===1?[.375,.789]:[.68,.25]
   return new T.Vector2(.5+(sx-s.cx)/s.w,.5+(sy-s.cy)/s.h)
  }
  u.frame.value=f.id?portraits:dawn
  u.crop.value.set(f.cx,f.cy,f.w,f.h)
  u.sun.value.copy(source(f)).lerp(source(other),blend)
  u.aspect.value=cam.aspect;u.time.value=t
  u.strength.value=.09+.21*f.light+.38*depart
  // The airborne field moves independently in camera space, with depth
  // and velocity set by the forward camera travel into the light.
  cam.position.set(x*.51+.16*Math.sin(.23*t),1.46+y*.46,4.4-.44*(f.progress*(1-blend)+other.progress*blend)-2.65*depart)
  cam.lookAt(0,1.46,0);cam.fov=((f.id?31:41)*(1-blend)+(other.id?31:41)*blend)/zoom
  cam.updateProjectionMatrix()
 }
 return {frame}
}

// Local shoulder panels in millimetres. Pin the seam, keep the hem free,
// constrain diagonals against shear, and support the back against the body.
function silk(T,scene,screen,portraits){
 const cols=16,rows=14,stride=cols+1
 const grid=new T.PlaneGeometry(1,1,cols,rows)
 const points=grid.attributes.position,uv=grid.attributes.uv
 const rest=[],p=[],prior=[],ties=[]
 for(let i=0;i<points.count;i++){
  const x=i%stride,y=Math.floor(i/stride)
  const point=new T.Vector3(x*6,-y*6,3.3*Math.sin(x*.96+y*.12))
  rest.push(point);p.push(point.clone());prior.push(point.clone())
  const join=j=>ties.push([i,j,point.distanceTo(p[j])])
  if(x)join(i-1)
  if(y)join(i-stride)
  if(x&&y){join(i-stride-1);if(x<cols)join(i-stride+1)}
 }
 const delta=new T.Vector3(),force=new T.Vector3()
 function step(t){
  for(let i=stride;i<p.length;i++){
   const a=p[i],b=prior[i],o=rest[i]
   const wind=Math.sin(t*4.1-o.x*.041+o.y*.022)+.48*Math.sin(t*7.7+o.x*.084)
   delta.subVectors(a,b).multiplyScalar(.947)
   b.copy(a)
   force.subVectors(o,a).multiplyScalar(.014)
   force.y-=.084
   force.z+=.063*wind+.05
   force.x+=.025*wind
   a.add(delta).add(force)
   a.z=Math.max(o.z-1.5,a.z)
  }
  for(let pass=0;pass<4;pass++)for(const [i,j,length] of ties){
   delta.subVectors(p[i],p[j])
   delta.multiplyScalar((1-length/Math.max(.001,delta.length()))*(j<stride?1:.5))
   p[i].sub(delta)
   if(j>=stride)p[j].add(delta)
  }
 }
 grid.setAttribute('weave',new T.BufferAttribute(new Float32Array(points.count*2),2))
 const weave=grid.attributes.weave
 const uniforms={crop:screen.crop,cloth:{value:portraits},amount:{value:0}}
 const mesh=new T.Mesh(grid,new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   attribute vec2 weave;
   varying vec2 st,edge;
   varying vec3 n;
   uniform vec4 crop;
   void main(){
    n=normal;st=weave;edge=uv;
    vec2 pixel=position.xy/vec2(1536.,1024.);
    vec2 local=(vec2(pixel.x,1.-pixel.y)-crop.xy)/crop.zw;
    gl_Position=vec4(2.*local,0.,1.);
   }`,
  fragmentShader:`
   varying vec2 st,edge;
   varying vec3 n;
   uniform sampler2D cloth;
   uniform float amount;
   void main(){
    vec2 rim=min(edge,1.-edge);
    float weight=smoothstep(.01,.22,min(rim.x,rim.y));
    vec3 col=texture2D(cloth,st).rgb;
    vec3 N=normalize(n);
    float sun=dot(N,normalize(vec3(-.35,.64,.68)));
    float thread=pow(abs(dot(N,normalize(vec3(-.16,.25,.96)))),24.);
    col*=.84+.27*abs(sun);
    col+=vec3(1.,.69,.31)*thread*.13*smoothstep(.18,.66,col.r);
    gl_FragColor=vec4(col,amount*weight);
    #include <colorspace_fragment>
   }`
 }))
 mesh.material.forceSinglePass=true
 mesh.name='Embroidered silk';mesh.renderOrder=-8;mesh.frustumCulled=false
 scene.add(mesh)
 let tick=-1,actor=0
 return (t,id,depart)=>{
  const start=id===1?4.75:9,end=id===1?9:14.8
  const alpha=ease((Math.min(t-start,end-t)-.43)/.55)*(1-depart)
  mesh.visible=!!id&&alpha>.001
  if(!mesh.visible){actor=0;return}
  const target=Math.floor(t*60)
  if(actor!==id||tick>target||target-tick>10){
   for(let i=0;i<p.length;i++){p[i].copy(rest[i]);prior[i].copy(rest[i])}
   tick=target-10;actor=id
  }
  while(tick<target)step(++tick/60)
  uniforms.amount.value=alpha
  for(let i=0;i<points.count;i++){
   const a=uv.getX(i),b=1-uv.getY(i)
   const x=id===1?465+218*a-31*b:34+176*a+38*b
   const y=id===1?392-85*a+119*b+92*a*b:901-68*a+112*b+49*a*b
   weave.setXY(i,x/1536,1-y/1024)
   delta.subVectors(p[i],rest[i])
   points.setXYZ(i,x+1.6*delta.x+.41*delta.z,y-1.6*delta.y-.22*delta.z,2*p[i].z)
  }
  weave.needsUpdate=points.needsUpdate=true
  grid.computeVertexNormals()
 }
}
