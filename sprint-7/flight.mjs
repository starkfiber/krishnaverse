import * as T from '../three.module.min.js'
import {makeMotifs} from './motifs.mjs'
import {generator,limit,hue,smooth,perception} from './route.mjs'

// The same dust map is sampled at different scales on the distant sky and on
// the bent stellar discs. Generate it only once, never in the animation loop.
// Filtering the octaves in hardware also limits distant sparkle on small screens.
function dustMap(rnd){
 const width=128,data=new Uint8Array(width*width)
 for(let i=0;i<data.length;i++)data[i]=Math.floor(256*rnd())
 const tex=new T.DataTexture(data,width,width,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 return tex
}
const medium=`
 uniform sampler2D dust;
 uniform float exposure;
 uniform vec3 tone;
 float cloud(vec2 p){
  mat2 octave=mat2(1.73,1.17,-1.17,1.73);
  vec2 uv=p/128.;
  float n=.49*texture2D(dust,uv).r;
  uv=octave*uv+.37;n+=.253*texture2D(dust,uv).r;
  uv=octave*uv+.23;n+=.135*texture2D(dust,uv).r;
  uv=octave*uv+.59;n+=.075*texture2D(dust,uv).r;
  uv=octave*uv+.11;n+=.047*texture2D(dust,uv).r;
  return n;
 }
 float bell(float x){return exp(-x*x);}
`

// Look along a world-space ray. A turn banks the whole sky together, rather
// than scrolling a screen-aligned image behind the nearer star clusters.
function farSky(parent,shared){
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:shared,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 look;varying vec2 screen;
   void main(){
    screen=position.xy;
    vec3 ray=vec3(screen.x/projectionMatrix[0][0],screen.y/projectionMatrix[1][1],-1.);
    look=ray*mat3(viewMatrix);
    gl_Position=vec4(screen,.9999,1.);
   }`,
  fragmentShader:medium+`
   varying vec3 look;varying vec2 screen;
   uniform float direction,aspect,stamp;
   void main(){
    vec3 ray=normalize(look);
    vec2 p=vec2(ray.x+.31*ray.z,ray.y-.17*ray.z);
    p+=cameraPosition.xy*.009+cameraPosition.z*vec2(.0029,-.0023);
    vec2 a=vec2(.91*p.x-.41*direction*p.y,.41*direction*p.x+.91*p.y);
    vec2 base=a*4.+stamp;
    float f=cloud(base);
    float m=cloud(base*2.27+vec2(1.51*f,.39*f));
    float w=cloud(base*7.9+vec2(m*4.5,f*3.7));
    float side=a.y-.12+.27*(f-.49)+.13*(m-.5);
    float band=bell(side*5.1);
    float haze=bell((side+.028)*2.8);
    float whorls=bell((m+.2*w-.6)*6.2);
    float dustLane=bell((side+.07*(w-.5))*23.)*smoothstep(.21,.65,m);
    float stars=texture2D(dust,base*1.43).r;
    vec3 cold=mix(vec3(.16,.37,.82),tone,.36);
    vec3 warm=vec3(1.,.55,.29);
    vec3 clouds=mix(cold,warm,smoothstep(.38,.74,f+.16*(m-.5)));
    vec3 col=vec3(.006,.015,.045)+cold*(.04+f*.09);
    col+=clouds*(.25*haze*(.13+whorls*w*2.)+.30*band*w);
    col+=vec3(.44,.60,.78)*haze*pow(max(.01,w),4.)*.55;
    col*=1.-.79*dustLane;
    col+=band*vec3(.37,.52,.86)*smoothstep(.86,.99,stars)*.6;
    col*=1.-.46*smoothstep(.2,1.85,dot(screen,screen));
    // A warm exposure opens from the heart of the supplied paintings.
    // At rest both endpoints remain visible through the transparent canvas.
    vec2 centre=screen-vec2(.01,.20);
    float d=length(centre*vec2(aspect,1.))/length(vec2(aspect,1.2));
    float edge=exposure*1.75-.38-d+.13*(m-.5);
    float alpha=smoothstep(-.32,.32,edge);
    col+=vec3(1.,.65,.23)*bell(edge*5.)*.18*exposure*(1.-exposure)*4.;
    gl_FragColor=vec4(col,alpha);
   }`
 }))
 sky.name='Beyond the galactic plane'
 sky.frustumCulled=false;sky.renderOrder=-40
 parent.add(sky)
}

// A projected point spread function with a bright unresolved core and a soft
// halo. Increasing the pixel ratio never changes the stars' apparent depth.
function lightField(count,rnd,shared,point){
 const xyz=new Float32Array(count*3),radiance=new Float32Array(count*3)
 const sizes=new Float32Array(count)
 for(let i=0;i<count;i++){
  const [x,y,z,color,size]=point(i,rnd)
  xyz.set([x,y,z],3*i);radiance.set(color,3*i);sizes[i]=size
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('light',new T.BufferAttribute(radiance,3))
 g.setAttribute('diameter',new T.BufferAttribute(sizes,1))
 const obj=new T.Points(g,new T.ShaderMaterial({
  uniforms:shared,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 light;attribute float diameter;
   uniform float ratio,brightness,seconds,velocity;
   varying vec3 power; varying vec2 streak;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=-p.z;
    float windowed=smoothstep(.9,4.2,d)*(1.-smoothstep(28.,54.,d));
    float twinkle=.92+.08*sin(.57*seconds+position.x*15.+position.y);
    float width=diameter*ratio*sqrt(14./max(2.,d));
    power=light*brightness*windowed*twinkle*min(1.,width*.44);
    // A short, perspective-dependent shutter trace, fading to pinpoints at rest.
    float blur=velocity*smoothstep(.05,.75,length(p.xy)/max(d,.2))*(1.-smoothstep(3.,14.,d));
    streak=p.xy/max(length(p.xy),.0001)*blur;
    gl_PointSize=clamp(width*(1.+3.5*blur),2.,36.);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 power; varying vec2 streak;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float stretch=length(streak);
    vec2 dir=streak/max(stretch,.0001);
    q.y=-q.y;
    q+=(q-dir*dot(dir,q))*stretch*3.5;
    float r=dot(q,q);
    float halo=exp(-19.*r)+.115*exp(-4.6*r);
    gl_FragColor=vec4(power,halo);
   }`
 }))
 obj.name='Stellar field';obj.renderOrder=-10
 return obj
}
const {sin,cos,log,sqrt}=Math,tau=Math.PI*2
const ice=[.55,.8,1.21],sun=[1.25,.87,.55],blue=[.27,.49,.94]
function transit(rnd,shared){
 return lightField(14400,rnd,shared,(i,r)=>{
  const a=r()*tau,radius=.26+19*sqrt(r())
  return [radius*cos(a),radius*sin(a),3-128*r(),i%7===0?sun:i%3===0?ice:blue,.94+8*r()**10]
 })
}

// Gas and stars obey a common logarithmic spiral, including the vertical warp.
// The dust ridge is displaced from the emitting arm to cut a trailing shadow.
// Inclination and near-side attenuation change as the observer crosses a disc.
const luminousDust=medium+`
 varying vec2 disc;
 varying float distanceFromEye;
 uniform float pitch,twist,arms,brightness;
 uniform vec3 rim;
 void main(){
  vec2 p=disc;
  float r=length(p);
  float angle=atan(p.y,p.x+.00001);
  float theta=arms*(angle-twist-pitch*log(r+.072));
  vec2 f=p*8.+twist;
  float a=cloud(f);
  float b=cloud(f*3.9+2.25*a);
  float c=cloud(f*12.6+2.95*b);
  float phase=theta+1.73*(a-.5)+1.4*(b-.5);
  float ridge=.5+.5*cos(phase);
  float outer=1.-smoothstep(.58,1.,r);
  float lanes=pow(ridge,3.8);
  float ash=pow(.5+.5*cos(phase+.88),8.);
  float clump=smoothstep(.26,.72,.26*a+.4*b+.34*c);
  float gas=outer*(.14+.61*ridge+.9*lanes)*(.22+1.45*clump)*exp(-r*1.38);
  float absorption=outer*ash*smoothstep(.15,.56,b+.21*c)*smoothstep(.04,.17,r);
  float nucleus=exp(-17.*r)+.6*exp(-58.*r);
  float bulge=exp(-5.6*r);
  vec3 amber=vec3(1.,.64,.33);
  vec3 spiral=mix(mix(rim,tone,.18),amber,.68*bulge);
  vec3 light=gas*spiral+vec3(1.,.57,.26)*bulge*.51;
  light+=vec3(.8,.88,1.)*outer*lanes*clump*.24;
  light*=1.-.92*absorption;
  light+=vec3(1.48,1.34,1.16)*nucleus;
  float depth=smoothstep(1.,6.,distanceFromEye)*(1.-smoothstep(30.,53.,distanceFromEye));
  float alpha=clamp(gas*.46+.86*absorption+bulge+nucleus,.001,1.)*outer;
  gl_FragColor=vec4(light/max(alpha,.001),alpha*depth*brightness);
 }
`

// The four inclined encounters are landmarks in a single volume, never
// billboard copies. Their poles and arms remain fixed on a return journey.
const encounters=[
 // depth, centre x/y, radius, inclination, roll, arms, winding, colour
 [15, 1.1,.6,7.1,.66,.52,2,2.68,[.30,.58,.98]],
 [36,-1.7,1.,10.8,1.24,-.30,3,-2.32,[.82,.36,.24]],
 [57, 1.5,-.8,8.4,-.86,.74,2,-2.88,[.32,.67,.8]],
 [81,-.4,.2,8.9,.48,-.68,2,2.46,[.49,.52,.97]]
]
function galaxy(parent,params,order,rnd,route,shared){
 const [depth,x,y,r,tilt,roll,arms,winding,color]=params
 const pitch=winding*route.sign,twist=route.phase+order*1.91
 const disc=new T.Group(),p=route.position((depth+4.78)/9)
 disc.name='Spiral '+(order+1)
 disc.position.set(p.x+x,p.y+y,-depth);disc.rotation.set(tilt,0,roll,'ZXY')
 disc.scale.setScalar(r)
 // Far galaxies draw first. Depth writes are off to allow dark clouds to
 // absorb the distant stellar field and to keep the readings in front.
 const layer=-32-2*order
 const warp=(x,y)=>.048*sin(x*4+twist)*sin(y*3.5+twist)*(x*x+y*y)
 const sheet=new T.PlaneGeometry(2,2,40,40)
 const a=sheet.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,warp(a.getX(i),a.getY(i)))
 const gas=new T.Mesh(sheet,new T.ShaderMaterial({
  uniforms:{...shared,arms:{value:arms},pitch:{value:pitch},twist:{value:twist},rim:{value:new T.Vector3(...color)}},
  vertexShader:`varying vec2 disc;varying float distanceFromEye;
   void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    disc=position.xy;
    distanceFromEye=-eye.z;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:luminousDust,side:T.DoubleSide,transparent:true,depthWrite:false
 }))
 gas.material.forceSinglePass=true
 gas.renderOrder=layer;gas.name='Luminous gas and absorbing dust'
 disc.add(gas)
 const stars=lightField(6800,rnd,shared,(i,r)=>{
  const radius=r()**1.15*.935
  const a=twist+pitch*log(radius+.072)+tau*(i%arms)/arms
  const angle=a+(r()+r()+r()-1.5)*(.31+.16*radius)+(i%6?0:r()*tau)
  const x=cos(angle)*radius,y=sin(angle)*radius
  const height=warp(x,y)+(r()+r()+r()-1.5)*(.021+.085*Math.exp(-8*radius))
  const tint=radius<.18||i%11===0?sun:i%3===0?ice:color
  return [x,y,height,tint,.92+4.2*r()**8]
 })
 stars.renderOrder=layer+1
 disc.add(stars);parent.add(disc)
 return {disc,stars,radius:r*1.12}
}

// A grazing passage below Worlds and an inclined ring system above Mind.
// The entire steerable envelope clears each solid limb, including on reverse.
// Render after distant starlight and keep a depth buffer for the rings.
function passage(parent,shared,ringed){
 const root=new T.Group(),radius=ringed?3.9:4.9
 root.name=ringed?'Rings in shadow':'Ocean at sunrise'
 root.position.set(ringed?1.7:-1,ringed?8.2:-8.45,ringed?-67:-25)
 parent.add(root)
 const axis=new T.Vector3(.23,.93,.29).normalize()
 const sun=new T.Vector3(.54,.76,-.36).normalize()
 const uniforms={...shared,axis:{value:axis},sunDir:{value:sun},giant:{value:+ringed},fade:{value:0}}
 const vertexShader=`
 varying vec3 v,eye;
 void main(){
  v=position;
  vec4 world=modelMatrix*vec4(v,1.);
  eye=cameraPosition-world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
 function surface(geometry,order,fragment,options={}){
  const mat=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,
   fragmentShader:medium+`
   varying vec3 v,eye;
   uniform vec3 sunDir,axis;
   uniform float fade,giant,seconds;
   `+fragment,...options})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geometry,mat)
  mesh.renderOrder=order
  root.add(mesh)
  return mesh
 }
 surface(new T.SphereGeometry(1,96,64),-7,`
  void main(){
   vec3 n=normalize(v),e=normalize(eye);
   float lat=dot(axis,n);
   float light=dot(n,sunDir),mu=clamp(dot(e,n),0.,1.);
   float day=smoothstep(-.09,.42,light);
   // Seamless projections on both poles. Cloud belts move faster than the ocean.
   vec2 p=vec2(n.x+.45*n.z,n.y-.26*n.z)*11.;
   float coarse=cloud(p+vec2(seconds*.009,0.));
   float storm=cloud(p*4.2+vec2(coarse*3.+seconds*.026,coarse));
   float grain=texture2D(dust,p*.93).r;
   float mist=smoothstep(.5,.72,storm*.45+coarse*.55+grain*.065);
   vec3 pigment=mix(vec3(.013,.073,.18),vec3(.055,.35,.46),coarse*coarse);
   float spec=pow(max(0.,dot(reflect(-sunDir,n),e)),85.);
   pigment+=vec3(1.,.69,.38)*spec*.94;
   pigment=mix(pigment,vec3(.99,.94,.88),mist);
   if(giant>.5){
    float belt=lat*55.+(storm-.5)*1.9+(coarse-.5)*2.;
    float band=.52+.24*sin(belt)+.11*sin(3.9*belt)+.12*cos(1.56*belt)+.045*grain;
    pigment=mix(vec3(.27,.115,.073),vec3(1.,.87,.68),band);
    float d=-lat/dot(axis,sunDir);
    float ring=length(n+sunDir*d);
    if(d>0.)pigment*=1.-.51*smoothstep(1.23,1.3,ring)*(1.-smoothstep(2.25,2.3,ring));
   }
   vec3 tint=mix(vec3(.22,.66,1.),vec3(.99,.59,.32),giant);
   vec3 col=pigment*(.046+day*(.28+.71*max(light,0.)));
   col+=tint*pow(1.-mu,3.6)*(.08+.88*day);
   col+=vec3(1.,.54,.28)*bell(light*11.)*pow(1.-mu,2.)*.61;
   gl_FragColor=vec4(col,fade);
  }`)
 if(ringed){
  const ring=new T.RingGeometry(1.22,2.3,180)
  ring.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis))
  surface(ring,-6,`
   void main(){
    float d=length(v);
    float pixel=fwidth(d);
    float bands=.52+.14*sin(45.*d)+.08*sin(176.*d)*(1.-smoothstep(.008,.021,pixel))
                +.12*sin(410.*d)*(1.-smoothstep(.003,.009,pixel));
    float opacity=smoothstep(1.23,1.56,d)*(1.-smoothstep(2.15,2.3,d))*bands;
    opacity*=smoothstep(.015,.034,abs(d-1.96))*smoothstep(.002,.01,abs(d-1.65));
    float shade=dot(v,sunDir)<0.?smoothstep(.95,1.04,length(cross(v,sunDir))):1.;
    gl_FragColor=vec4(mix(vec3(.11,.085,.1),vec3(1.,.83,.65),shade),opacity*fade);
   }`,{side:T.DoubleSide,depthWrite:false})
 }
 surface(new T.SphereGeometry(1.048,80,48),-5,`
  void main(){
   vec3 n=normalize(v);
   float path=length(cross(v,normalize(eye)));
   float sunlit=smoothstep(-.35,.66,dot(n,sunDir));
   float air=exp(-max(0.,path-1.)*89.)*(1.-smoothstep(1.024,1.048,path));
   vec3 tint=mix(vec3(.21,.62,1.),vec3(1.,.64,.38),giant);
   gl_FragColor=vec4(tint,air*(.05+.83*sunlit)*fade);
  }`,{side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false})
 root.scale.setScalar(radius)
 return (cameraZ,exposure)=>{
  const depth=cameraZ-root.position.z
  uniforms.fade.value=exposure*smooth((depth+radius)/radius)*(1-smooth((depth-23)/12))
  root.visible=uniforms.fade.value>.001
 }
}


export function flyStage(host,route,seed,lost){
 const r=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'})
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.setClearColor(0,0)
 let failed=false
 if(r.debug)r.debug.onShaderError=()=>{failed=true}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.06,90),rnd=generator(seed^335)
 const ratio={value:1},c=new T.Color()
 const tmpTone=new T.Color(),weights=new Float32Array(10),paint=hue.map(h=>new T.Color(h))
 const dust=dustMap(rnd)
 const shared={
  ratio,velocity:{value:0},tone:{value:c},dust:{value:dust},direction:{value:route.sign},stamp:{value:rnd()*37},
  seconds:{value:0},aspect:{value:1},exposure:{value:1},brightness:{value:1}
 }
 const space=new T.Group()
 space.name='Between readings';scene.add(space)
 farSky(space,shared)
 const converge=oneLight(space,shared,route)
 const ashes=passingStar(space,shared,route)
 const times=threeTimes(space,shared)
 const field=transit(rnd,shared)
 space.add(field)
 const systems=encounters.map((params,i)=>galaxy(space,params,i,rnd,route,shared))
 const ocean=passage(space,shared,false),rings=passage(space,shared,true)
 const hero=makeMotifs(T);scene.add(hero.root)
 const canvas=r.domElement;canvas.setAttribute('aria-hidden','true');host.append(canvas)
 canvas.addEventListener('webglcontextlost',lost)
 let small=false
 function resize(){
  const {clientWidth:w,clientHeight:h}=host
  if(!w||!h)return
  shared.aspect.value=cam.aspect=w/h
  ratio.value=Math.min(small?.84:1.5,devicePixelRatio,(small?816:1420)/Math.max(w,h))
  r.setPixelRatio(ratio.value);r.setSize(w,h,false)
 }
 resize()
 function draw(u,seconds,view,energy,phase=0,expansive=false,pilot=null,reading=null,readingLight=1){
  const fade=pilot?.fade??(pilot||expansive?1:1-smooth(readingLight))
  const j=Math.round(u),portrait=cam.aspect<1.04
  const at=route.position(u)
  const distance=Math.abs(u-j)
  const exposure=smooth(Math.min(u,9-u)/.61)
  perception(u,weights)
  c.setScalar(0)
  for(let i=0;i<10;i++)if(weights[i])c.add(tmpTone.copy(paint[i]).multiplyScalar(weights[i]))
  const crossing=smooth(distance*2)
  const a=phase*2+seconds*.065
  const dx=view.x*.85+.126*sin(a+u),dy=view.y*.68+.096*cos(a)
  cam.position.set(at.x+dx,at.y+dy,at.z+4.78)
  // The angle remains steady in free flight rather than pumping at each stop.
  const fov=(portrait?58:48)+(1-fade)*(crossing*4+weights[2]*2.5-weights[8]*2.5)
  cam.fov=fov/(1+(view.zoom-1)*.6)
  if(pilot){
   const speed=limit(Math.abs(pilot.v)/.48)
   cam.fov+=8*smooth(speed)
  }
  cam.updateProjectionMatrix()
  cam.lookAt(at.x-dx*.21,at.y-dy*.2-(.06*fade+(1-fade)*(portrait?.36:.32)),at.z)
  if(pilot){
   const grounded=fade<1?cam.quaternion.clone():null
   const bank=sin((u-1)*1.15)*.54
   const arc=-1.14*Math.exp(-((u-2)**2)/1.33)+1.08*Math.exp(-((u-7)**2)/1.15)
   cam.position.x+=(pilot.x+bank-dx)*fade
   cam.position.y+=(pilot.y+arc-dy)*fade
   cam.lookAt(at.x+bank*.63+pilot.x*.32+pilot.yaw*2,at.y+arc*1.55+pilot.y*.32-pilot.pitch*2,at.z)
   // Bank into the curve with the same damped input used by the pilot.
   cam.rotateZ(-pilot.yaw*.105+Math.sin(u*Math.PI*.5)*pilot.v*.055)
   if(grounded)cam.quaternion.slerp(grounded,1-fade)
  }
  cam.updateMatrixWorld()
  // Nothing from the other readings should surface while crossing them.
  const visibility=fade===1||j===0||j===9||reading!==null&&j!==reading
    ?0:(pilot?1-fade:smooth(readingLight))*(1-smooth((distance-.015)/.36))
  hero.root.visible=visibility>.001
  if(hero.root.visible)hero.update(j,seconds,limit((view.zoom-.74)/1.1),visibility,cam,view)
  space.visible=exposure>.0001&&!(hero.ready&&visibility>=.999)
  const focus=times.show(u,u>8.55?fade:space.visible?exposure*fade:0,pilot)
  if(space.visible){
   // Do not interrupt a landed illustration. Time on this path is reversible.
   const reveal=exposure*fade
   converge(u,reveal)
   ashes(u,reveal)
   // Keep foreground silhouettes clear of a face even at partial exposure.
   const clearance=reveal*(1-smooth(focus/.38))
   ocean(cam.position.z,clearance);rings(cam.position.z,clearance)
   shared.velocity.value=pilot?limit(Math.abs(pilot.v)/.48):0
   shared.seconds.value=seconds
   shared.exposure.value=exposure
   shared.brightness.value=smooth((exposure-.045)/.81)
   for(const {disc,radius} of systems){
    const depth=cam.position.z-disc.position.z
    disc.visible=depth+radius>0&&depth-radius<56
   }
  }
  r.render(scene,cam)
  if(failed){failed=false;lost({preventDefault(){}})}
 }
 return {
  draw,resize,caption:times.caption,prepare:()=>Promise.all([hero.loaded,times.ready]).then(([ok])=>ok),
  lower(){
   small=true
   field.geometry.setDrawRange(0,7600)
   for(const {stars} of systems)stars.geometry.setDrawRange(0,3400)
   resize()
  },
  stats:()=>({...r.info.render,ratio:ratio.value}),
  dispose(){
   canvas.removeEventListener('webglcontextlost',lost)
   times.dispose();hero.dispose?.();dust.dispose()
   scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose()})
   r.dispose();canvas.remove()
  }
 }
}

// Each encounter occupies an interval along the same reversible camera path.
// Derive both the reading and the light from distance, including at zero speed.
export function timeWindows(u){
 const n=Math.min(10,Math.max(1,Math.round(u/.9)))
 const index=[0,6,7,8,4,1,5,3,2,9][n-1]
 const offset=(u-9*n/10)/.45
 const a=limit((1-Math.abs(offset))/.76)
 return {index,offset,alpha:limit(a*a*a*(a*(6*a-15)+10))}
}
// A single draw call. The strands follow a contracting double spiral in
// world space. Their shared origin stays fixed as the viewer flies past.
function oneLight(parent,shared,route){
 const origin=route.position(6.3)
 const geometry=new T.BufferGeometry(),pts=[]
 for(let arm=0;arm<54;arm++){
  const angle=arm*2.399963
  for(let i=0;i<160;i++)pts.push(i/160,angle,Math.sin(3.3*angle))
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const power={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{...shared,power},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float seconds,ratio,power;
   varying vec3 glow;
   void main(){
    float t=position.x,phase=position.y,z=position.z;
    float a=phase+seconds*.12+4.*sqrt(t);
    float radius=t*t*6.;
    vec3 strand=vec3(cos(a),sin(a),.84*z)*radius;
    vec4 eye=modelViewMatrix*vec4(strand,1.);
    gl_Position=projectionMatrix*eye;
    float w=pow(.5+.5*cos(15.*t+seconds*2.+phase),4.);
    gl_PointSize=clamp(ratio*(8.+15.*w)/max(.25,-eye.z),1.,16.);
    glow=mix(vec3(1.,.55,.16),vec3(.22,.55,1.),smoothstep(.06,.7,t+.16*z));
    glow*=power*(.18+.62*w)*smoothstep(0.,.21,t)*(1.-smoothstep(.62,1.,t))*smoothstep(.1,1.,-eye.z);
   }`,
  fragmentShader:`varying vec3 glow;
   void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(glow,exp(-18.*dot(d,d)));}`
 })
 const threads=new T.Points(geometry,material)
 threads.position.set(origin.x-.18,origin.y,origin.z)
 threads.frustumCulled=false;threads.renderOrder=-9;threads.name='One light'
 parent.add(threads)
 return (u,light)=>{
  power.value=light*smooth((.55-Math.abs(u-6.3))/.29)
  threads.visible=power.value>.001
 }
}
// A dying star is the visual metaphor for the body's passing. The shell
// expands on the same distance clock as the caption and retraces on reverse.
function passingStar(parent,shared,route){
 const point=route.position(3.6),geometry=new T.BufferGeometry(),samples=[]
 const rnd=generator(2818)
 for(let i=0;i<10500;i++){
  const z=2*rnd()-1,phi=i*2.399963,r=Math.sqrt(1-z*z)
  const drift=(.58+.42*rnd())*(1+.13*Math.sin(8*phi+5*z))
  samples.push(drift*r*Math.cos(phi),drift*r*Math.sin(phi),z*drift)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(samples,3))
 const phase={value:0},alpha={value:0}
 const star=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{...shared,phase,alpha},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float phase,alpha,ratio;
   varying vec3 tint;
   void main(){
    float core=step(.86,length(position));
    float life=smoothstep(.04,.96,phase);
    float spread=.34+life*life*3.1;
    vec3 p=position*mix(spread,.31*(1.-life),core);
    p.xy+=.12*life*sin(9.*position.yx+3.*life)*length(p);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(13.*ratio/max(.4,-eye.z),1.,12.);
    tint=mix(vec3(1.,.43,.093),vec3(.23,.59,1.),smoothstep(.18,.92,life-.24*position.y));
    tint*=alpha*(.26+life*.4)*(1.-.97*core*life)*smoothstep(.12,1.,-eye.z);
   }`,
  fragmentShader:`varying vec3 tint;
   void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(tint,exp(-21.*dot(q,q)));}`
 }))
 star.frustumCulled=false;star.name='A breath returns';star.renderOrder=-8
 star.position.set(point.x+.1,point.y+.42,point.z)
 parent.add(star)
 return (u,reveal)=>{
  phase.value=limit((u-3.15)/.9)
  alpha.value=reveal*smooth((.46-Math.abs(u-3.6))/.23)
  star.visible=alpha.value>.001
 }
}
function threeTimes(parent,shared){
 const maps=new Map()
 let closed=false
 const ready=Promise.all(['plain','sight'].map(async id=>{
  if(typeof Image==='undefined')return
  const im=new Image()
  im.src=new URL('./art/'+id+'.webp?v='+(id==='plain'?12:9),import.meta.url).href
  try{await im.decode()}catch{return}
  if(closed||id==='plain'&&im.naturalHeight!==4096)return
  const tex=new T.Texture(im)
  if(id==='plain'){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}
  tex.needsUpdate=true
  maps.set(id,tex)
 }))
 const uniforms={...shared,story:{value:null},panel:{value:0},weight:{value:0},
  distanceAlong:{value:0},drift:{value:new T.Vector2()}}
 const scene=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 ndc;
   void main(){ndc=position.xy;gl_Position=vec4(ndc,0.,1.);}`,
  fragmentShader:medium+`
   varying vec2 ndc;
   uniform float panel,aspect,weight,distanceAlong,seconds;
   uniform sampler2D story;
   uniform vec2 drift;
   void main(){
    bool now=panel==1.;
    float wide=smoothstep(.58,1.44,aspect);
    float gate=now?1.5:.75;
    // Make space for the helm on narrow screens. Preserve each face's aspect.
    float height=(now?1.17:1.06)*mix(.67,1.,wide)*exp(.225*distanceAlong);
    vec2 p=ndc-vec2(0.,mix(.235,.09,wide))-drift;
    vec2 coord=.5+.5*p*vec2(aspect/gate,1.)/height;
    if(now)coord.x+=.055;
    if(panel==7.)coord=(coord-.5)*mix(1.18,1.,wide)+.5;
    vec2 edge=min(coord,1.-coord);
    if(min(edge.x,edge.y)<.002)discard;
    float rightSide=(panel==2.||panel==4.||panel==7.)?1.:0.;
    vec2 st=now?coord:vec2(.5*(coord.x+rightSide),(coord.y+2.-step(2.5,panel)-step(5.5,panel))/4.);
    vec3 color=texture2D(story,st).rgb;
    vec2 sky=coord*vec2(gate,1.);
    float fog=cloud(sky*6.+vec2(.1*seconds,distanceAlong));
    float detail=cloud(sky*21.+fog*2.-seconds*.085);
    float haze=.6*fog+.4*detail-.5;
    // Erode only the cloud boundary. Skin, hands and drapery keep their contours.
    float rim=min(edge.x*gate,edge.y);
    float arc=length((coord-.5)*vec2(1.65,1.41));
    float mask=min(rim,.87-arc)+.112*haze;
    float depth=mask-.245*(1.-weight);
    float veil=smoothstep(-.044,.158,depth)*smoothstep(.003,.09,rim);
    vec3 ember=panel==0.?vec3(.4,.67,1.):vec3(1.,.71,.36);
    color+=ember*(.11+.16*detail)*bell((depth-.06)*16.);
    if(now){
     vec2 v=(coord-vec2(.554,.546))*vec2(1.5,1.);
     color+=ember*bell(length(v)*7.)*(.12+.07*cos(seconds*1.6));
    }
    gl_FragColor=vec4(color,weight*veil);
   }`
 }))
 scene.name='The three times'
 scene.renderOrder=-4;scene.frustumCulled=false;scene.visible=false;parent.add(scene)
 let caption=null
 return {ready,caption:()=>caption,show(u,light,pilot){
  const {index,offset,alpha}=timeWindows(u)
  const map=maps.get(index===1?'sight':'plain')
  const radiant=index===5||index===8||index===9
  const centre=radiant?alpha*light:0
  const a=!radiant&&map?alpha*light:0
  const opacity=smooth((Math.max(centre,a)-.035)/.48)
  caption=opacity>.001?{index,opacity}:null
  scene.visible=a>.001
  if(!scene.visible)return centre
  uniforms.story.value=map
  uniforms.panel.value=index
  uniforms.weight.value=a
  uniforms.distanceAlong.value=offset
  uniforms.drift.value.set(-.036*(pilot?.x||0)-.11*(pilot?.yaw||0)+.05*offset,
   -.03*(pilot?.y||0)+.075*(pilot?.pitch||0))
  return Math.max(a,centre)
 },dispose(){closed=true;for(const tex of maps.values())tex.dispose();maps.clear()}}
}
