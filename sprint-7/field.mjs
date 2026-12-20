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
 const narrow=1-ease((aspect-.48)/.46)
 const focusX=id===1?.57-.010*narrow:id===2?.50-.016*narrow:.539
 const focusY=id===1?.75:id===2?.64:.72
 const scale=(1+.045*progress+.025*Number(close))*(1+depart*.65)*zoom
 const w=Math.min(1,aspect/gate)/scale,h=Math.min(1,gate/aspect)/scale
 const direction=id===1?-1:1
 const cx=clamp(focusX+(close?-.073*ease((aspect-.97)/.42):0)+x*.105+
  direction*(progress-.5)*.024*(1-.68*narrow),w/2,1-w/2)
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
 // A blink lasts much less than a bow. The eyes lead a change of
 // attention and hold it for a moment before the head follows.
 const bow=gesture(6.04,.76,.27,.83)+.85*gesture(11.24,.68,.37,.96)
 const glance=gesture(5.38,.096,.48,.17)-.53*gesture(7.54,.105,.32,.11)
   -gesture(9.68,.09,.26,.14)+.86*gesture(10.84,.14,.56,.25)-.62*gesture(13.14,.09,.77,.19)
 const breath=gesture(5.01,.95,.04,1.36)+.8*gesture(9.31,1.71,.08,1.84)
 const smile=gesture(12.16,.81,.61,.87)
 return {lids,mouth,brow,bow,glance,breath,smile,cut,blend:t<cut?weight:1-weight}
}
const vertexShader=`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const portraitGLSL=`
 varying vec2 v;
 uniform sampler2D frame,adjacent,gesture;
 uniform vec4 other;
 uniform float blend;
 uniform vec3 expression;
 uniform vec2 gaze;
 float region(vec2 p,vec2 centre,vec2 radius,float slope){
  vec2 q=p-centre;q.y-=slope*q.x;
  return 1.-smoothstep(.57,1.,length(q/radius));
 }
 vec3 respond(vec2 uv,vec3 base){
  vec2 p=vec2(uv.x,1.-uv.y)*vec2(1536.,1024.);
  bool ask=p.y<512.;
  vec2 left=ask?vec2(819.,119.):vec2(705.,665.);
  vec2 right=ask?vec2(931.,145.):vec2(821.,722.);
  float slope=ask?.24:.47;
  bool first=p.x<(left.x+right.x)*.5;
  vec2 q=p-(first?left:right);
  float eyes=region(q,vec2(0.),vec2(54.,38.),slope);
  float brows=region(p,(left+right)*.5-vec2(0.,36.),vec2(150.,56.),slope);
  float lips=region(p,ask?vec2(831.,245.):vec2(702.,829.),vec2(91.,58.),slope);
  vec3 reaction=texture2D(gesture,vec2(uv.x,(3.+uv.y)/4.)).rgb;
  vec3 skin=mix(base,reaction,max(brows*(1.-eyes)*expression.y,lips*expression.z));
  if(eyes<.001)return skin;
  // Each upper lid follows the curvature of its own eye. The closed lid
  // supplies the lashes and crease, occluding the cornea as the rim falls.
  float x=q.x/(ask?(first?24.:32.):(first?36.:25.));
  float closed=ask?(first?11.-.07*q.x:14.+.32*q.x-4.*x*x)
                  :(first?14.+.31*q.x-5.*x*x:16.+.65*q.x-2.*x*x);
  float openY=ask?(first?-11.+.08*q.x:-9.+.24*q.x):(-11.+.42*q.x);
  float travel=max(0.,(closed-openY)*(1.-.76*min(1.,x*x)));
  float blink=expression.x;
  float rim=closed-(1.-blink)*travel;
  float aperture=1.-smoothstep(rim+1.,rim+4.,q.y);
  vec2 iris=q-gaze;
  float ocular=1.-smoothstep(11.,19.,length(iris));
  ocular*=1.-smoothstep(5.,11.,abs(q.y-slope*q.x));
  vec3 eye=texture2D(frame,uv-gaze*ocular/vec2(1536.,-1024.)).rgb;
  vec2 glint=iris-vec2(-3.,-3.);
  eye+=vec3(.48,.36,.2)*exp(-dot(glint,glint)*.7);
  skin=mix(skin,eye,eyes);
  if(blink<=.001)return skin;
  float offset=(closed-rim)*(1.-smoothstep(0.,26.,rim-q.y));
  vec3 lid=texture2D(gesture,vec2(uv.x,(3.+uv.y)/4.-offset/4096.)).rgb;
  float edge=max(aperture,smoothstep(.77,1.,blink));
  return mix(skin,lid,eyes*edge*smoothstep(.0,.22,blink));
 }
`
const fragmentShader=portraitGLSL+`
 uniform vec4 crop;
 uniform vec2 sun;
 uniform float strength,time,aspect;
 void main(){
  vec2 uv=(v-.5)*crop.zw+crop.xy;
  vec3 c=texture2D(frame,uv).rgb;
  if(dot(expression,expression)+dot(gaze,gaze)>0.)c=respond(uv,c);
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
  gesture:{value:response},expression:{value:new T.Vector3()},gaze:{value:new T.Vector2()},
  adjacent:{value:dawn},other:{value:new T.Vector4()},blend:{value:0},
  time:{value:0},aspect:{value:1},strength:{value:0}}
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false
 }))
 screen.name='Kurukṣetra · the question and the answer'
 screen.frustumCulled=false;screen.renderOrder=-9;scene.add(screen)
 const shawl=silk(T,scene,u,portraits)
 const animate=actors(T,scene,u,dawn,portraits)
 const pendants=earrings(T,scene,u,portraits)
 const breathe=seatedFigures(T,scene,u,dawn)
 function frame(t,cam,x,y,zoom,depart=0){
  screen.visible=t<27&&depart<1
  const f=shot(t,cam.aspect,x,y,zoom,depart)
  const cue=performanceAt(t)
  const {lids,brow,mouth,cut,blend,glance,bow}=cue
  const other=blend?shot(cut+(t<cut?.0001:-.0001),cam.aspect,x,y,zoom,depart):f
  u.other.value.set(other.cx,other.cy,other.w,other.h)
  u.adjacent.value=other.id?portraits:dawn
  u.blend.value=blend
  u.expression.value.set(lids,brow,mouth).multiplyScalar(alternate&&f.id?1:0)
  u.gaze.value.set(1.65*glance,-.65*glance+1.8*bow).multiplyScalar(f.id?1:0)
  shawl(t,f.id,depart,cue)
  animate(t,f.id,x,y,depart,blend,cue)
  pendants(t,f.id,x,depart,blend,cue)
  breathe(t,f.id,x,depart,blend)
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
  const breath=performanceAt(t).breath
  for(let i=stride;i<p.length;i++){
   const a=p[i],b=prior[i],o=rest[i]
   const wind=Math.sin(t*4.1-o.x*.041+o.y*.022)+.48*Math.sin(t*7.7+o.x*.084)
   delta.subVectors(a,b).multiplyScalar(.947)
   b.copy(a)
   force.subVectors(o,a).multiplyScalar(.014)
   force.y-=.084
   force.z+=.063*wind+.05+.132*breath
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
 return (t,id,depart,cue)=>{
  const start=id===1?4.75:9,end=id===1?9:14.8
  const alpha=ease((Math.min(t-start,end-t)-.43)/.55)*(1-depart)
  mesh.visible=!!id&&alpha>.001
  if(!mesh.visible){actor=0;return}
  const target=Math.floor(t*60),fraction=t*60-target
  if(actor!==id||tick>target||target-tick>10){
   for(let i=0;i<p.length;i++){p[i].copy(rest[i]);prior[i].copy(rest[i])}
   tick=target-18;actor=id
  }
  while(tick<target)step(++tick/60)
  uniforms.amount.value=alpha
  for(let i=0;i<points.count;i++){
   const a=uv.getX(i),b=1-uv.getY(i)
   const x=id===1?465+218*a-31*b:34+176*a+38*b
   const y=id===1?392-85*a+119*b+92*a*b:901-68*a+112*b+49*a*b
   weave.setXY(i,x/1536,1-y/1024)
   delta.lerpVectors(prior[i],p[i],fraction).sub(rest[i])
   const rise=cue.breath*b*(1.-b)
   points.setXYZ(i,x+1.6*delta.x+.41*delta.z,y-1.6*delta.y-.22*delta.z-7*rise,2*(rest[i].z+delta.z))
  }
  weave.needsUpdate=points.needsUpdate=true
  grid.computeVertexNormals()
 }
}

// Portrait rigs in the camera coordinates of each shot. Sections run around
// the entire skull, with denser loops over the eyes, lips and chin. The film
// only visits the front arc for which we have matching material.
export function headForm(T,who,wide=false){
 const asks=who===1
 // y, centre, half width, front-to-back radius, sagittal offset
 const sections=asks?[
  [-145,975,3,6,0],[-60,967,162,153,0],[30,946,190,180,2],
  [97,939,183,175,5],[152,930,175,169,6],[210,916,158,154,7],
  [275,898,141,138,4],[316,892,118,120,0],[346,875,75,87,-1],[357,864,2,3,0]
 ]:[
  [450,701,5,4,0],[514,692,149,151,0],[590,678,205,183,1],
  [672,662,201,192,7],[732,652,184,173,13],[803,642,164,147,10],
  [861,639,138,129,3],[900,653,90,95,0],[928,663,49,55,0],[937,669,3,3,0]
 ]
 const [noseX,noseY]=asks?[834,185]:[754,777]
 const [lipX,lipY]=asks?[833,246]:[701,829]
 const eyes=asks?[[819,121],[931,148]]:[[705,666],[821,724]]
 const [cx,cy]=asks?[922,157]:[675,689]
 const slope=asks?.24:.47
 const geo=new T.BufferGeometry(),pos=[],skin=[],faces=[],projected=[],weights=[],local=[]
 const loops=wide?50:112,around=wide?72:162
 for(let j=0;j<=loops;j++){
  const f=j/loops*(sections.length-1),i=Math.min(sections.length-2,Math.floor(f))
  const [row,mid,width,depth,offset]=sections[i].map((v,k)=>{
   const a=sections[Math.max(i-1,0)][k],b=sections[i+1][k],c=sections[Math.min(i+2,sections.length-1)][k]
   const t=f-i
   return v+.5*t*(b-a+t*(2*a-5*v+4*b-c+t*(3*(v-b)+c-a)))
  })
  for(let h=0;h<=around;h++){
   const theta=Math.PI*(2*h/around-1)
   const x=mid+width*Math.sin(theta),y=row
   const mask=(a,b,w,k,m=slope)=>Math.exp(-(((x-a)/w)**2+((y-b-m*(x-a))/k)**2))
   const sockets=(dy,w,k)=>eyes.reduce((s,[a,b])=>s+mask(a,b+dy,w,k),0)
   const lid=sockets(0,32,14),brow=sockets(-30,44,19)
   const mouth=mask(lipX,lipY,56,24)
   const bridge=mask(noseX+(asks?23:17),noseY-42,22,54,asks?-1.26:-1.08)
   const front=ease(Math.cos(theta)*3)
   const cheek=sockets(51,57,38)
   const orbit=sockets(-5,28,15)
   const corner=mask(lipX-45,lipY-1,23,22)+mask(lipX+45,lipY+1,23,22)
   const upperLip=mask(lipX,lipY-6,36,9)
   const lowerLip=mask(lipX,lipY+9,36,10)
   const relief=34*bridge+45*mask(noseX,noseY,30,21)+13*cheek
     +10*brow-18*sockets(0,43,27)+11*orbit+11*mouth+4*upperLip+5*lowerLip
     +13*mask(lipX,lipY+64,51,38)
   const z=depth*Math.cos(theta)+offset+front*relief
   const size=wide?(asks?.363:.34):1
   const X=wide?(asks?1032:674)+(x-cx)*size:x
   const Y=wide?(asks?337:248)+(y-cy)*size:y
   const anchor=wide?(asks?1032:674):cx,level=wide?(asks?337:248):cy
   pos.push((X-anchor),level-Y,(z-115)*size)
   projected.push(X/1536,1-Y/1024)
   skin.push(front*ease((Math.cos(theta)-.1)/.52)*ease(j/loops*6)*ease((1-j/loops)*8))
   weights.push(lid,brow,mouth,ease((y-lipY+8)/72))
   if(!wide)local.push(orbit,corner,cheek,lowerLip-upperLip)
   if(h&&j){
    const b=j*(around+1)+h,a=b-around-1
    faces.push(a-1,b-1,a,b-1,b,a)
   }
  }
 }
 geo.setIndex(faces)
 for(const [name,array,n] of [['position',pos,3],['uv',projected,2],['edge',skin,1],['muscle',weights,4]])
  geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
 if(!wide){
  // Signed displacement weights fit into one normalized byte per channel.
  geo.setAttribute('localPose',new T.Int8BufferAttribute(
   Int8Array.from(local,w=>Math.round(clamp(w,-1,1)*127)),4,true))
 }
 geo.computeVertexNormals()
 return geo
}

function actors(T,scene,screen,dawn,portraits){
 const rigs=[]
 for(const wide of [true,false])for(const who of [1,2]){
  const uniforms={
   ...screen,frame:{value:wide?dawn:portraits},amount:{value:0},motion:{value:new T.Vector3()},
   size:{value:wide?(who===1?.363:.34):1},side:{value:who===1?-1:1},
   performance:{value:new T.Vector3()}
  }
  const mat=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,depthTest:false,
   defines:wide?{}:{PORTRAIT:1},
   vertexShader:`
    attribute vec4 muscle;
    #ifdef PORTRAIT
     attribute vec4 localPose;
    #endif
    attribute float edge;
    varying vec2 v;
    varying float cover;
    varying vec3 N;
    uniform vec4 crop;
    uniform vec3 expression,motion,performance;
    uniform float size,side;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
     vec3 p=position;
     vec3 n=normal;
     #ifdef PORTRAIT
      float closure=expression.x;
      float inhale=performance.x;
      float smile=performance.y;
      float jaw=(inhale*(1.-expression.z)-.36*expression.z)*muscle.w;
      // Lower the mandible. Draw the cheeks, mouth corners and
      // lower lids up together as Krishna's face softens into a smile.
      p.y+=3.8*expression.y*muscle.y-3.6*jaw-1.25*localPose.w*inhale;
      p.z+=1.9*muscle.z*expression.z-2.7*jaw;
      p.y+=smile*(3.4*localPose.y+2.1*localPose.z);
      p.z+=smile*(1.6*localPose.z-.7*localPose.y);
      // Eyelids roll over the orbit. The corneal apex catches the sun as
      // it becomes visible again, independently of the bow.
      p.y-=2.6*localPose.x*closure;
      p.z+=localPose.x*(3.4*sin(3.141593*closure)+1.1*closure);
      p.x+=performance.z*muscle.x*.36;
     #endif
     mat2 nod=turn(motion.x),look=turn(motion.y);
     p.yz=nod*p.yz;n.yz=nod*n.yz;
     p.xz=look*p.xz;n.xz=look*n.xz;
     p.y+=motion.z*size;
     // The facial plane is registered to the portrait at rest. Project
     // relative displacement at the depth of each articulated vertex.
     vec2 delta=(p.xy-position.xy)*edge/(1.-p.z/(1300.*size));
     vec2 st=uv+delta/vec2(1536.,1024.);
     vec2 pixel=2.*(st-crop.xy)/crop.zw;
     float w=1.-p.z/(1300.*size);
     gl_Position=vec4(pixel*w,-.18*w,w);
     v=uv;N=n;cover=edge;
    }`,
   fragmentShader:portraitGLSL+`
    varying vec3 N;
    varying float cover;
    uniform float amount,side,size,time;
    uniform vec4 crop;
    uniform vec2 sun;
    uniform float strength,aspect;
    void main(){
     if(cover<.001)discard;
     vec3 c=texture2D(frame,v).rgb;
     #ifdef PORTRAIT
      c=respond(v,c);
     #endif
     vec3 n=normalize(N);
     vec3 light=normalize(vec3(.79*side,.42+.15*sin(time*.8),.34));
     vec3 halfDir=normalize(light+vec3(0.,0.,1.));
     float direct=max(0.,dot(light,n));
     float rim=pow(1.-clamp(n.z,0.,1.),3.);
     float spec=pow(max(0.,dot(halfDir,n)),38.);
     float wrap=clamp((dot(n,light)+.33)/1.33,0.,1.);
     c*=vec3(.927,.913,.908)+vec3(.16,.155,.14)*wrap;
     c+=vec3(1.,.68,.36)*(.033*spec+.067*rim*direct);
     vec2 screen=(v-crop.xy)/crop.zw+.5;
     vec2 d=(screen-sun)*vec2(aspect,1.);
     c+=vec3(1.,.57,.21)*strength*(exp(-length(d)*6.)+.17*exp(-abs(d.y)*95.-abs(d.x)*3.));
     c*=1.-.34*smoothstep(.13,.54,dot(screen-.5,screen-.5));
     gl_FragColor=vec4(c,cover*amount);
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(headForm(T,who,wide),mat)
  mesh.frustumCulled=false;mesh.renderOrder=-7;mesh.visible=false
  mesh.name=(who===1?'Arjuna':'Krishna')+(wide?' · chariot':' · portrait')
  scene.add(mesh);rigs.push({who,wide,mesh,uniforms})
 }
 return (t,id,x,y,depart,blend,cue)=>{
  for(const {who,wide,mesh,uniforms:u} of rigs){
   const alpha=(1-ease(blend*2))*(1-ease(depart*1.55))
   mesh.visible=(wide?id===0:id===who)&&t<27&&alpha>.001
   if(!mesh.visible)continue
   const k=who===1?-1:1
   const nod=wide?ease((t-1.2)/2.7):cue.bow
   const breath=wide?Math.sin(t*1.6+who*2):cue.breath
   u.amount.value=alpha
   u.performance.value.set(breath,cue.smile,cue.glance)
   u.motion.value.set(nod*.064-.024*breath-.08*y,k*(.027*Math.sin(t*.94)+.032*nod)-.097*x,2.5*breath-2.7*nod)
  }
 }
}

// A pair of suspended ornaments in the portrait camera. Join the gold
// links, settings and pearls into one indexed mesh per shot. The first
// ring is fixed to the lobe, with a second hinge at the lowest fitting.
function earrings(T,scene,screen,portraits){
 const pieces=[]
 for(const who of [1,2]){
  const positions=[],normal=[],gold=[],index=[]
  const ask=who===1
  const [px,py,pivot]=ask?[1051,302,327]:[485,693,767]
  function add(geometry,x,y,z,metal=1){
   const start=positions.length/3
   const {position:p,normal:n}=geometry.attributes
   for(let i=0;i<p.count;i++){
    positions.push(x+p.getX(i),-y+p.getY(i),z+p.getZ(i))
    normal.push(n.getX(i),n.getY(i),n.getZ(i))
    gold.push(metal)
   }
   for(const ix of geometry.index.array)index.push(start+ix)
  }
  const bead=new T.SphereGeometry(1.3,8,6)
  const link=new T.TorusGeometry(2.1,.72,6,12)
  const pearl=new T.SphereGeometry(6.15,18,12)
  const setting=new T.TorusGeometry(ask?8.3:8.7,1.18,8,24)
  const ring=(x,y)=>{
   add(setting,x,y,1)
   for(let i=0;i<16;i++){
    const a=Math.PI*i/8
    add(bead,x+10*Math.cos(a),y+10*Math.sin(a),1.5)
   }
  }
  if(ask){
   ring(1051,302);ring(1049,326)
   add(link,1047,339,0);add(link,1046,344,0)
   add(pearl,1045.5,356,1,0)
  }else{
   ring(485,695);ring(479,732);ring(476,763)
   for(const [x,y] of [[483,711],[482,717],[478,745],[477,750],[475,786],[475,792]])add(link,x,y,0)
   add(pearl,475,805,1,0)
  }
  for(const g of [bead,link,pearl,setting])g.dispose()
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('metal',new T.Uint8BufferAttribute(gold,1))
  geometry.setIndex(index)
  const uniforms={crop:screen.crop,cloth:{value:portraits},time:screen.time,
   motion:{value:new T.Vector2()},anchor:{value:new T.Vector3(px,-py,-pivot)},amount:{value:0}}
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
   uniforms,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:`
    uniform vec4 crop;
    uniform vec3 anchor;
    uniform vec2 motion;
    attribute float metal;
    varying vec3 N;
    varying vec2 st;
    varying float gilt;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
     mat2 hinge=turn(motion.x),twist=turn(motion.y);
     vec3 p=position,n=normal;
     float hingeY=min(0.,p.y-anchor.z);
     p.x+=.48*hingeY*motion.x;
     p.xz=twist*(p.xz-vec2(anchor.x,0.))+vec2(anchor.x,0.);
     p.xy=hinge*(p.xy-anchor.xy)+anchor.xy;
     n.xy=hinge*n.xy;n.xz=twist*n.xz;
     N=n;gilt=metal;
     st=vec2(0.,1.)+position.xy/vec2(1536.,1024.);
     vec2 pos=vec2(0.,1.)+p.xy/vec2(1536.,1024.);
     float w=1.-p.z/1300.;
     gl_Position=vec4(2.*(pos-crop.xy)/crop.zw*w,-.23*w,w);
    }`,
   fragmentShader:`
    varying vec3 N;
    varying vec2 st;
    varying float gilt;
    uniform sampler2D cloth;
    uniform float amount,time;
    void main(){
     vec3 n=normalize(N);
     vec3 l=normalize(vec3(-.58+.33*sin(time*1.7),.65,.72));
     float glint=pow(max(dot(n,l),0.),mix(24.,64.,gilt));
     vec3 tint=mix(vec3(.93,.89,.80),vec3(1.,.58,.19),gilt);
     vec3 c=texture2D(cloth,st).rgb;
     c=c*(.92+.17*max(0.,dot(n,l)))+tint*(.027+glint*.74);
     gl_FragColor=vec4(c,amount*smoothstep(.0,.48,n.z));
     #include <colorspace_fragment>
    }`
  }))
  mesh.name=(ask?'Arjuna':'Krishna')+' · pearl'
  mesh.frustumCulled=false;mesh.renderOrder=-6;mesh.visible=false
  scene.add(mesh);pieces.push(mesh)
 }
 return (t,id,x,depart,blend,cue)=>{
  const amount=.7*(1-ease(blend*2))*(1-ease(depart*1.55))
  for(const [i,mesh] of pieces.entries()){
   mesh.visible=id===i+1&&amount>.001
   if(!mesh.visible)continue
   const u=mesh.material.uniforms
   const lag=performanceAt(t-.135).bow-cue.bow
   u.motion.value.set((.009*Math.sin(t*4.8)-.069*lag+.005*x)*(id===1?1.7:1),
    .154*Math.sin(t*3.1)+.12*cue.bow-.08*x)
   u.amount.value=amount
  }
 }
}

// Tapered forms for the seated shot. Each section follows the costume seam.
// Project the fabric at bind pose so ornaments move with the chest and arm.
function seatedFigures(T,scene,screen,dawn){
 const parts=[]
 function part(name,sections,arm=false){
  const geometry=new T.BufferGeometry(),points=[],st=[],weights=[],indices=[]
  const seg=60,rows=48
  for(let j=0;j<=rows;j++){
   const v=j/rows,f=v*(sections.length-1),i=Math.min(sections.length-2,Math.floor(f))
   const [mid,along,radius,depth]=sections[i].map((a,k)=>a+(sections[i+1][k]-a)*(f-i))
   for(let h=0;h<=seg;h++){
    const a=(h/seg-.5)*2*Math.PI
    const cross=radius*Math.sin(a),nz=Math.cos(a),z=depth*nz
    const x=arm?along:mid+cross,y=arm?mid+cross:along
    const w=ease(nz*1.8)*ease(v*7)*ease((1-v)*7)
    points.push(x,-y,z);st.push(x/1536,1-y/1024)
    weights.push(w,v)
    if(h*j){
     const b=j*(seg+1)+h,a=b-seg-1
     if(arm)indices.push(a-1,a,b-1,b-1,a,b)
     else indices.push(a-1,b-1,a,b-1,b,a)
    }
   }
  }
  geometry.setIndex(indices)
  for(const [id,array,size] of [['position',points,3],['uv',st,2],['weight',weights,2]])
   geometry.setAttribute(id,new T.Float32BufferAttribute(array,size))
  geometry.computeVertexNormals()
  const uniforms={...screen,albedo:{value:dawn},pose:{value:new T.Vector3()},opacity:{value:0},arm:{value:Number(arm)}}
  const material=new T.ShaderMaterial({
   uniforms,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:`attribute vec2 weight;
    uniform vec4 crop;
    uniform vec3 pose;
    uniform float arm;
    varying vec2 st;varying vec3 normalAt;varying float coverage;
    void main(){
     float breathing=pose.x,advance=pose.y,view=pose.z;
     vec3 p=position;
     if(arm>.5){
      vec2 hinge=vec2(523.,-491.);
      float a=.034*advance;
      p.xy=hinge+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xy-hinge);
      p.z+=advance*13.*weight.y;
      p.y+=1.4*breathing;
     }else{
      p.z+=breathing*4.5;
      p.y+=breathing*3.2*(1.-weight.y);
      p.x+=breathing*normal.x*1.6;
     }
     float z=p.z/1550.;
     p.x-=view*z*44.;
     vec2 delta=(p.xy-position.xy)*weight.x/(1.-z);
     vec2 ndc=2.*(uv+delta/vec2(1536.,1024.)-crop.xy)/crop.zw;
     st=uv;normalAt=normal;coverage=weight.x;
     gl_Position=vec4(ndc*(1.-z),-.12,1.-z);
    }`,
   fragmentShader:`uniform sampler2D albedo;
    uniform float opacity,time;
    uniform vec4 crop;
    varying vec2 st;varying vec3 normalAt;varying float coverage;
    void main(){
     vec3 c=texture2D(albedo,st).rgb;
     vec3 n=normalize(normalAt);
     vec3 light=normalize(vec3(.32*cos(time*.81),.42,.9));
     float glint=pow(max(dot(n,light),0.),32.)*smoothstep(.17,.67,c.r);
     c+=vec3(1.,.74,.33)*glint*.13;
     vec2 q=(st-crop.xy)/crop.zw;
     c*=1.-.34*smoothstep(.13,.54,dot(q,q));
     gl_FragColor=vec4(c,opacity*coverage);
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=arm?-6:-8
  scene.add(mesh);parts.push(mesh)
 }
 part('Krishna · breathing',[[586,288,38,35],[559,323,93,68],[557,376,126,118],[550,435,124,114],[538,518,95,98],[537,573,65,73]])
 part('Arjuna · breathing',[[1057,414,42,42],[1055,456,99,88],[1066,501,149,129],[1078,574,155,136],[1086,676,103,106],[1094,763,88,91]])
 part('Krishna · reassurance',[[495,493,17,18],[491,539,41,43],[476,602,34,36],[465,668,32,32],[444,724,40,41],[438,769,16,18],[427,804,4,5]],true)
 return (t,id,x,depart,blend)=>{
  const amount=(1-ease(blend*2))*(1-ease(depart*1.6))
  for(const [i,part] of parts.entries()){
   part.visible=!id&&t<27&&amount>.001
   if(!part.visible)continue
   const u=part.material.uniforms
   u.opacity.value=amount
   u.pose.value.set(Math.sin(t*1.6+(i===1?1:2)),ease((t-1)/2.5)-ease((t-15)/3),x)
  }
 }
}
