// A compressed orrery and its inspection lens. The shared clock supplies
// all motion. Positions and spin come from the same model as the readout.
import { planets, orbitAt, events } from './astro.mjs'

const TAU = 2 * Math.PI
const SUN = 8
const distance = [.390,.613,.824,1.043,1.288,1.556,1.800,2.027]
const radius = [.047,.059,.063,.048,.102,.077,.070,.068,.178]
const haze = [0xb39c85,0xffcc80,0x55aaff,0xff8944,0xf4cca6,0xffdeaf,0x8ceedf,0x69a4ff,0xffb148]
const clamp = x => Math.max(0,Math.min(x,1))

// A small hand-drawn geography mask for the modern Earth illustration only.
// Ancient shores use a separate procedural field and are deliberately schematic.
const shores = [
  [[-17,15],[-10,31],[0,36],[11,37],[14,32],[32,31],[43,12],[51,11],[42,0],[40,-13],[34,-22],[31,-29],[20,-35],[14,-29],[11,-17],[13,-8],[8,3],[-6,5],[-15,11]],
  [[-10,37],[-9,44],[-2,44],[-5,49],[6,53],[10,55],[14,54],[21,56],[32,60],[22,64],[16,60],[8,57],[5,61],[15,69],[30,71],[42,66],[52,69],[61,69],[72,72],[84,71],[101,77],[115,74],[131,71],[144,72],[160,69],[180,68],[176,62],[162,60],[156,51],[157,61],[141,54],[132,42],[126,41],[128,34],[121,39],[118,35],[122,29],[117,23],[108,21],[109,12],[104,9],[100,14],[103,2],[98,8],[94,19],[90,23],[82,17],[78,8],[73,18],[68,23],[57,25],[47,30],[55,23],[60,23],[56,17],[45,13],[36,27],[34,36],[26,36],[28,41],[24,39],[22,36],[18,41],[13,45],[17,39],[13,41],[9,44],[3,43],[0,38]],
  [[-168,66],[-154,72],[-142,70],[-127,70],[-113,68],[-99,72],[-82,70],[-95,58],[-84,53],[-74,62],[-59,53],[-67,48],[-59,46],[-71,43],[-77,36],[-81,31],[-81,25],[-84,29],[-96,28],[-96,20],[-87,21],[-84,12],[-78,8],[-82,7],[-94,15],[-104,19],[-114,28],[-117,33],[-124,41],[-124,49],[-133,55],[-147,60],[-163,56],[-158,61],[-166,62]],
  [[-81,8],[-73,12],[-64,10],[-51,4],[-49,-1],[-35,-6],[-40,-18],[-46,-24],[-53,-33],[-61,-40],[-66,-51],[-68,-55],[-74,-49],[-72,-36],[-70,-19],[-77,-12],[-81,-4]],
  [[-73,78],[-60,82],[-33,84],[-14,78],[-20,70],[-40,60],[-50,62],[-54,71]],
  [[113,-22],[123,-15],[131,-12],[137,-16],[143,-11],[154,-27],[149,-37],[142,-38],[134,-32],[117,-35]],
  [[47,-15],[50,-13],[47,-25],[44,-24]], [[-8,50],[1,52],[-4,59],[-6,56]],
  [[-24,64],[-14,64],[-18,67]], [[131,32],[139,36],[143,45],[141,37],[137,34]],
  [[96,6],[106,-6],[114,-8],[108,-6]], [[109,2],[117,6],[119,-3],[112,-4]],
  [[131,-3],[145,-5],[151,-10],[139,-8]], [[166,-46],[178,-37],[174,-43]],
  [[-180,-71],[-132,-75],[-80,-70],[-63,-64],[-56,-77],[-24,-74],[10,-69],[68,-66],[121,-68],[165,-76],[180,-73],[180,-90],[-180,-90]]
]

// One 256 KiB repeatable data atlas. RG contains adjoining slices of coherent
// noise, B holds the coast mask, A is the relief of the cratered rocky surfaces.
function surfaceAtlas(T) {
  const size=256, bytes=new Uint8Array(size*size*4)
  const offset=(x,y)=>4*((x&255)+size*(y&255))
  let seed=1806371
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<bytes.length;i+=4){bytes[i]=random()*256; bytes[i+3]=128}
  for(let y=0;y<size;y++) {
    for(let x=0;x<size;x++) bytes[offset(x,y)+1]=bytes[offset(x+37,y+17)]
    const lat=(y+.5)*180/size-90
    for(const polygon of shores){
      const cuts=[]
      for(let i=0;i<polygon.length;i++){
        const [a,b]=polygon[i], [c,d]=polygon[(i+1)%polygon.length]
        if((b>lat)!==(d>lat)) cuts.push(((a+(c-a)*(lat-b)/(d-b))/360+.5)*size)
      }
      cuts.sort((a,b)=>a-b)
      for(let j=0;j<cuts.length;j+=2){
        for(let x=Math.round(cuts[j]);x<Math.round(cuts[j+1]);x++)bytes[offset(x,y)+2]=255
      }
    }
  }
  for(let i=0;i<780;i++){
    const cx=random()*size,cy=random()*size,r=1.2+10*random()**5
    for(let x=Math.floor(cx-r);x<=cx+r;x++)for(let y=Math.floor(cy-r);y<=cy+r;y++){
      const u=(x-cx)/r,v=(y-cy)/r,d=Math.hypot(u,v)
      if(d<1){
        const relief=(.52*u-.79*v)*Math.sin(d*Math.PI)+.55*Math.exp(-140*(d-.85)**2)-.18
        bytes[offset(x,y)+3]=Math.max(0,Math.min(255,128+124*relief))
      }
    }
  }
  const atlas=new T.DataTexture(bytes,size,size,T.RGBAFormat)
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping
  atlas.magFilter=atlas.minFilter=T.LinearFilter
  atlas.needsUpdate=true
  return atlas
}

const vertex=/* glsl */`
  varying vec3 local;
  varying vec3 eye;
  varying vec3 norm;
  varying vec3 relativeToCentre;
  void main(){
    local=position;
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=p.xyz;
    // Position in the camera frame, in units of this world's radius.
    relativeToCentre=(eye-modelViewMatrix[3].xyz)/length(modelViewMatrix[0].xyz);
    norm=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
  }
`
const field=/* glsl */`
  uniform sampler2D atlas;
  varying vec3 local;
  varying vec3 eye;
  varying vec3 norm;
  float grain(vec3 p){
    vec3 n=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    vec2 uv=n.xy+vec2(37.,17.)*n.z+f.xy;
    vec2 g=texture2D(atlas,(uv+.5)/256.).rg;
    return mix(g.x,g.y,f.z);
  }
  float clouds(vec3 p){
    // Change basis between octaves to suppress the lattice axes.
    mat3 m=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
    float value=.53*grain(p);
    p=m*p*2.07; value+=.27*grain(p);
    p=m*p*2.17; value+=.135*grain(p);
    return value+.065*grain(m*p*2.31);
  }
  mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  float sq(float x){return x*x;}
`
const output=/* glsl */`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
`

const surface=field+/* glsl */`
  uniform int world;
  uniform vec3 illumination;
  uniform vec3 air;
  uniform float days;
  uniform float molten;
  uniform float shallows;
  uniform float oxygen;
  uniform float modern;
  uniform float impact;
  uniform float giant;
  uniform float dwarf;
  uniform float detail;

  vec3 star(vec3 p,float viewAngle){
    // Illustrative latitude-dependent rotation between equator and pole.
    // Keep a bounded shear on a continually renewed surface. Integrating
    // latitude for centuries would wrap the texture into parallel bands.
    float phase=6.2831853*days/25.;
    float shear=.37*sin(.53*phase)*p.y*p.y;
    p.xz=turn(phase-shear)*p.xz;
    float convection=clouds(p*7.+clouds(p*3.+.35*sin(phase*.61))*2.);
    float cells=clouds(p*mix(74.,22.,giant));
    float pores=grain(p*148.+convection*1.8);
    float bright=clamp(.54*convection+.38*cells+.12*pores,0.,1.);
    float spots=smoothstep(.69,.79,convection)*(1.-smoothstep(.32,.57,abs(p.y)));
    vec3 fire=mix(vec3(.84,.092,.007),vec3(2.1,1.19,.39),smoothstep(.36,.71,bright));
    vec3 red=mix(vec3(.51,.02,.004),vec3(3.8,.65,.070),smoothstep(.38,.80,bright));
    vec3 c=mix(fire,red,giant)*(1.-.86*spots);
    c=mix(c,vec3(2.7,3.4,4.2)*(.85+.21*cells),dwarf);
    return c*(.23+.77*pow(viewAngle,.59));
  }

  vec3 earth(vec3 p,vec2 uv,float sunlit,float spec){
    float textureDetail=clouds(p*32.)-.5;
    float mass=clouds(p*3.+1.75*clouds(p*6.));
    vec2 warp=vec2(clouds(p*23.),clouds(p*31.+31.))-.5;
    vec2 coast=uv+vec2(.054,0.)+warp*.025;
    coast.y=clamp(coast.y,.003,.997);
    float land=texture2D(atlas,coast).b;
    float height=mix((mass-.57)*5.+.40,land,modern)+textureDetail*.81;
    float shore=smoothstep(.41,.59,height);
    float shelf=smoothstep(.14,.50,height);
    float dry=smoothstep(.05,.32,abs(p.y))*(1.-smoothstep(.43,.69,abs(p.y)+warp.x*.36));
    vec3 water=mix(vec3(.025,.063,.095),vec3(.003,.042,.144),oxygen);
    water*=.81+.64*mass;
    // Hue separates the early-life shallows from the earlier open ocean.
    // This is an illustration, not a measurement of ancient ocean colour.
    water+=vec3(.002,.109,.062)*shallows*smoothstep(.26,.60,mass);
    water+=vec3(.00,.17,.18)*shelf + spec*vec3(.81,.87,.95);
    vec3 soil=mix(vec3(.066,.074,.037),vec3(.10,.18,.059),modern);
    soil=mix(soil,vec3(.54,.335,.152),dry*(.40+.60*modern));
    soil*=.76+.47*mass+.58*textureDetail;
    vec3 ground=mix(water,soil,shore);
    float ice=smoothstep(.90,.995,abs(p.y)+.10*textureDetail);
    ground=mix(ground,vec3(.72,.84,.92),ice*oxygen);
    vec3 q=p;
    q.xz=turn(.21*sin(p.y*8.)+.53*mass+days*.005)*q.xz;
    float vapor=clouds(q*vec3(6.,14.,6.)+vec3(warp,textureDetail)*1.7);
    float veil=smoothstep(.46,.76,vapor+.14*textureDetail);
    vec3 mist=mix(vec3(.67,.63,.53),vec3(.95,.975,1.),oxygen);
    ground=mix(ground,mist,veil*.92);
    ground=mix(ground,vec3(.33,.22,.13),impact*(.34+.52*vapor));
    float lava=abs(clouds(p*9.+mass*2.)-.51);
    vec3 crust=vec3(.073,.029,.021)*(.65+mass);
    vec3 fissure=vec3(2.25,.33,.021)*(1.-smoothstep(.004,.12*molten+.011,lava));
    return mix(ground*sunlit, crust*sunlit+fissure,molten);
  }

  vec3 rocky(vec3 p, vec2 uv) {
    float height=clouds(p*5.+2.*grain(p*4.));
    float dust=clouds(p*49.);
    float dents=texture2D(atlas,uv*vec2(2.,1.)).a;
    if(world==0){
      return vec3(.39,.343,.30)*(.42+.88*height+.20*dust)*(.35+1.24*dents);
    }
    vec3 ochre=mix(vec3(.132,.049,.025),vec3(.66,.21,.082),smoothstep(.31,.69,height));
    float canyon=abs(p.y+.17-.09*grain(p*5.)-.013*dust);
    ochre*=.79+.31*dust+.16*dents-.39*(1.-smoothstep(.001,.025,canyon))*smoothstep(-.31,.86,p.z);
    return mix(ochre,vec3(.94,.76,.55),smoothstep(.931,.99,abs(p.y)+.045*height));
  }

  vec3 bands(vec3 p){
    float v=p.y;
    float storm=0.;
    if(world==4 || world==7){
      vec2 d=vec2(p.x-.25,v+.35)/vec2(.255,.119);
      float r=length(d);
      storm=(1.-smoothstep(.85,1.09,r))*smoothstep(.48,.70,p.z);
      d=turn(-1.85*exp(-.8*r*r))*d;
      p.xy=mix(p.xy,d*vec2(.255,.119)+vec2(.25,-.35),smoothstep(.40,.71,p.z));
    }
    float fine=clouds(p*vec3(13.,62.,13.));
    float swirls=clouds(7.*p+2.*grain(3.*p));
    float lat=p.y+.049*(swirls-.5)+.021*(fine-.5);
    float broad=.5+.5*sin(24.*lat+.7*sin(28.*lat));
    float narrow=.55*grain(vec3(5.,lat*82.,4.))+.45*fine;
    float stripes=.45*broad+.27*narrow+.28*swirls;
    if(world==1){
      float eddies=clouds(p*vec3(3.,9.,3.)+3.*swirls+.76*fine);
      return mix(vec3(.38,.12,.026),vec3(1.,.80,.46),smoothstep(.17,.78,eddies));
    }
    if(world==4){
      float belt=exp(-65.*sq(abs(lat)-.29))+.28*exp(-95.*sq(abs(lat)-.65));
      vec3 ivory=vec3(.96,.82,.63), sienna=vec3(.34,.125,.048);
      vec3 c=mix(ivory,sienna,clamp(belt*.61+.18+.46*(stripes-.5),0.,1.));
      c=mix(c,vec3(.68,.16,.060)*(.73+.72*swirls),storm);
      return c*(.54+.48*narrow+.38*stripes+.38*swirls-.23*abs(v));
    }
    if(world==5){
      vec3 c=mix(vec3(.41,.238,.115),vec3(.93,.777,.44),.34+.78*stripes);
      return c*(.73+.53*narrow-.34*abs(v));
    }
    if(world==6) return mix(vec3(.111,.437,.535),vec3(.47,.81,.795),.47+.26*stripes-.25*abs(v));
    float cirrus=smoothstep(.64,.76,narrow)*smoothstep(.25,.48,abs(lat));
    return mix(vec3(.032,.146,.49)*(.81+.60*stripes-.43*storm),vec3(.67,.82,.96),cirrus);
  }

  void main(){
    vec3 p=normalize(local), n=normalize(norm), v=normalize(-eye);
    float mu=max(dot(n,v),0.);
    vec3 c;
    if(world==8){
      c=star(p,mu);
    }else{
      vec3 l=normalize(illumination);
      float facing=dot(n,l);
      float lit=.041+.074*(1.-detail)+1.31*pow(max(0.,facing),.79);
      vec2 uv=vec2(atan(p.x,p.z)/6.2831853,asin(clamp(p.y,-1.,1.))/3.14159265)+.5;
      if(world==2){
        float spec=.52*pow(max(dot(reflect(-l,n),v),0.),58.);
        c=earth(p,uv,lit,spec);
      }else if(world==0 || world==3){
        c=rocky(p,uv)*lit;
      }else{
        c=bands(p)*lit;
      }
      float fresnel=pow(1.-mu,2.62)*(.09+.82*smoothstep(-.38,.54,facing));
      c+=air*fresnel;
    }
    gl_FragColor=vec4(c,1.);
    ${output}
  }
`

const atmosphere=field+/* glsl */`
  uniform int world;
  uniform vec3 illumination;
  uniform vec3 air;
  uniform float giant;
  uniform float dwarf;
  void main(){
    vec3 n=normalize(norm);
    float width=abs(dot(normalize(eye),n));
    float daylight=.12+.88*smoothstep(-.32,.63,dot(n,normalize(illumination)));
    float alpha=pow(clamp(width/.42,0.,1.),4.)*daylight*.63;
    vec3 c=air;
    if(world==8){
      float h=max(0.,1.38*sqrt(max(0.,1.-width*width))-1.);
      vec3 radial=normalize(local);
      float rays=clouds(radial*16.+grain(radial*36.)*.65);
      float lace=grain(79.*radial);
      alpha=exp(-h*(23.-16.*rays))*(.36+.55*lace)*smoothstep(.0,.32,width);
      alpha+=.38*exp(-85.*h);
      c=mix(air,vec3(1.,.125,.025),giant);
      c=mix(c,vec3(.38,.66,1.),dwarf);
    }
    gl_FragColor=vec4(c,alpha);
    ${output}
  }
`

// The rings occupy the equatorial plane. Depth testing supplies the occultation
// by the planet, and the shadow falls away from the key light.
const rings=field+/* glsl */`
  uniform int world;
  uniform vec3 illumination;
  varying vec3 relativeToCentre;
  void main(){
    float r=length(local.xy);
    float density=smoothstep(1.18,1.54,r)*(1.-smoothstep(2.13,2.23,r));
    float gap=smoothstep(.031,.045,abs(r-1.94));
    float grainLine=grain(vec3(r*149.,0.,1.));
    float bands=.54+.19*grainLine+.26*grain(vec3(r*32.,2.,7.));
    float opacity=density*gap*bands;
    vec3 c=mix(vec3(.38,.251,.147),vec3(.99,.88,.64),bands);
    if(world==6){
      opacity=.37*(1.-smoothstep(.0,.015,min(abs(r-1.62),abs(r-1.91))));
      c=vec3(.42,.75,.77);
    }
    // Only the half-line from a point on the ring towards the Sun can
    // intersect the unit sphere. Feather its projected limb.
    float along=min(0.,dot(relativeToCentre,normalize(illumination)));
    float missSquared=dot(relativeToCentre,relativeToCentre)-along*along;
    float shadow=1.-smoothstep(.91,1.09,missSquared);
    gl_FragColor=vec4(c*(1.-.84*shadow),opacity);
    ${output}
  }
`

// A dusty disk around a forming Sun and the much later, expanding shells
// around its remnant share a radial coordinate, but have distinct structures.
const gas=field+/* glsl */`
  uniform float dwarf;
  uniform float progress;
  void main(){
    vec2 p=local.xy;
    float r=length(p);
    float shear=progress*2.8/pow(.24+r,1.5);
    vec2 q=turn(dwarf>0.?3.2*r-6.28*progress:1.36*r-shear)*p;
    float m=clouds(vec3(q*2.,3.));
    float mist=clouds(vec3(q*7.+m*1.2,1.));
    vec3 c;
    float density;
    if(dwarf>.0){
      float s=r+.34*(m-.5)+.18*(mist-.5);
      density=(.92*exp(-28.*sq(s-1.38))+.64*exp(-21.*sq(s-1.02)))*dwarf;
      c=mix(vec3(.135,.64,.89),vec3(.93,.24,.092),smoothstep(1.,1.56,s));
    }else{
      float ridge=clouds(vec3(q*19.+m*2.1,mist*4.));
      float ripples=sin(41.*r+mist*3.+ridge);
      float filaments=.37*m+.39*mist+.24*ridge+.055*ripples;
      float lane=1.-.79*exp(-480.*sq(r-1.29+.07*(mist-.5)));
      float arm=sin(2.*atan(q.y,q.x+.0001)-4.*log(.12+r)+m*2.);
      density=(.24+1.12*smoothstep(.26,.73,filaments+.06*arm))*lane*smoothstep(.12,.39,r);
      c=mix(vec3(1.74,.69,.16),vec3(.12,.26,.49),smoothstep(.47,1.93,r+.42*(m-.5)));
      c+=vec3(.62,.42,.28)*smoothstep(.51,.74,filaments);
      c*=.48+1.16*ridge;
    }
    float alpha=density*smoothstep(.19,.76,mist)*(1.-smoothstep(1.74,2.11,r));
    gl_FragColor=vec4(c,alpha);
    ${output}
  }
`

// Each displayed ellipse gets its own scale, preserving the eccentricity,
// focus and Kepler timing while making the inner planets legible together.
function pointOnOrbit(index,days,target) {
  const {x,y,spin}=orbitAt(index,days)
  const {au,perihelion}=planets[index]
  const c=Math.cos(perihelion),s=Math.sin(perihelion)
  target.set(c*x-s*y,s*x+c*y,0).multiplyScalar(distance[index]/au)
  return spin
}

function signedTilt(index) {
  // With signed spin, applying the complete >90° tilt a second time would
  // flip the direction twice. Keep the same physical line for the axis.
  const t=planets[index].tilt
  return (t>90?t-180:t)*TAU/360
}

export function makeSolar(T) {
  const root=new T.Group(), system=new T.Group()
  root.name='Sun and eight worlds'
  root.add(system)
  system.rotation.x=-.47
  const atlas=surfaceAtlas(T)
  function attach(parent,mesh){parent.add(mesh);return mesh}
  function shader(fragmentShader,uniforms,options={}) {
    return new T.ShaderMaterial({vertexShader:vertex,fragmentShader,uniforms,...options})
  }
  const translucent={transparent:true,depthWrite:false,blending:T.AdditiveBlending}

  function globe(parent,index,detail){
    const anchor=attach(parent,new T.Group())
    const axis=attach(anchor,new T.Group())
    const uniforms={
      world:{value:index}, atlas:{value:atlas}, air:{value:new T.Color(haze[index])},
      illumination:{value:new T.Vector3(-.86,.42,.55)},
      detail:{value:detail?1:0}, days:{value:0}, molten:{value:0},
      shallows:{value:0}, oxygen:{value:1}, modern:{value:1}, impact:{value:0},
      giant:{value:0}, dwarf:{value:0}
    }
    const body=attach(axis,new T.Mesh(
      new T.SphereGeometry(1,detail?96:32,detail?64:20),shader(surface,uniforms)))
    const shell=attach(axis,new T.Mesh(
      new T.SphereGeometry(1,detail?72:24,detail?48:16),
      shader(atmosphere,uniforms,{...translucent,side:T.BackSide})))
    const belt=detail||index===5||index===6?attach(axis,new T.Mesh(
      new T.RingGeometry(1.12,2.24,detail?192:64),
      shader(rings,uniforms,{side:T.DoubleSide,depthWrite:false,transparent:true}))):null
    if(belt)belt.rotation.x=-Math.PI/2
    function setWorld(id,size,spin,days){
      anchor.name=id===SUN?'Sun':planets[id].name[0]
      anchor.scale.setScalar(size)
      uniforms.world.value=id
      uniforms.days.value=days
      uniforms.air.value.set(haze[id])
      body.rotation.y=spin
      const tilt=id===SUN?0:signedTilt(id)
      if(detail)axis.rotation.set(id===5 ? .42 : .19,0,-tilt,'ZXY')
      else axis.rotation.set(Math.PI/2,-tilt,0,'YXZ')
      shell.scale.setScalar(id===SUN?1.38:1.095)
      if(belt)belt.visible=id===5||id===6
    }
    setWorld(index,radius[index],0,0)
    return {anchor,body,shell,setWorld,uniforms}
  }

  const tracks=planets.map((p,i)=>{
    const pts=Array.from({length:224},(_,j)=>{
      const v=new T.Vector3()
      pointOnOrbit(i,j*p.orbit/224,v)
      return v
    })
    const line=attach(system,new T.LineLoop(
      new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({transparent:true,depthWrite:false,toneMapped:false})))
    line.name=p.name[0]+' orbit'
    return line
  })
  const bodies=planets.map((_,i)=>globe(system,i,false))
  const sun=globe(system,SUN,false)
  const halo=attach(system,new T.Mesh(
    new T.RingGeometry(.903,1,64),
    new T.MeshBasicMaterial({color:0xffdf9b,toneMapped:false,transparent:true,opacity:.94,
      depthWrite:false,side:T.DoubleSide,forceSinglePass:true})))
  halo.name='Selected planet'
  halo.rotation.x=-system.rotation.x

  const lens=globe(root,2,true)
  const u=lens.uniforms
  const veil=attach(root,new T.Mesh(
    new T.CircleGeometry(2.12,128),shader(gas,{
      atlas:{value:atlas},progress:{value:0},dwarf:u.dwarf
    },{...translucent,side:T.DoubleSide})))
  // Scatter material above and below the disc, rotating faster near the star.
  const seeds=[]
  for(let i=0;i<6200;i++){
    const radius=.37+1.67*((i*.754877666)%1)
    seeds.push(radius,i*2.399963%TAU,.035*Math.sin(i*121.4)*Math.cos(i*2.872))
  }
  const dustGeometry=new T.BufferGeometry()
  dustGeometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const grains=attach(root,new T.Points(dustGeometry,new T.ShaderMaterial({
    ...translucent,uniforms:veil.material.uniforms,
    vertexShader:`uniform float progress;varying vec3 tint;
      void main(){
        float r=position.x;
        float a=position.y+progress*2.8/pow(.24+r,1.5)-1.36*r;
        float weight=pow(.5+.5*cos(37.*position.y),5.);
        tint=mix(vec3(1.,.64,.31),vec3(.58,.81,1.),smoothstep(.72,1.92,r));
        tint*=smoothstep(.0,.16,abs(r-1.29))*(1.-smoothstep(1.64,2.04,r))*(.27+.73*weight);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(r*cos(a),r*sin(a),position.z*(r+.3),1.);
        gl_PointSize=1.3+2.*weight;
      }`,
    fragmentShader:`varying vec3 tint;
      void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint,exp(-16.*dot(p,p)));}`
  })))
  grains.frustumCulled=false
  veil.name='Stellar gas'
  veil.visible=false
  // One shared atlas, with one disposal owner in the stage traversal.
  sun.body.material.addEventListener('dispose',()=>atlas.dispose())

  // Always use the full catalogue to place a moment, even when the reader
  // hides tracks. Otherwise changing a filter moves coastlines and clouds.
  function epochFraction(myr){
    const i=Math.min(events.length-2,Math.max(0,events.findLastIndex(e=>e.t<=myr)))
    return (i+clamp((myr-events[i].t)/(events[i+1].t-events[i].t)))/(events.length-1)
  }
  function interval(event,myr){
    return clamp((epochFraction(myr)-epochFraction(event.t))*(events.length-1))
  }

  function update({mode,days=0,planet=2,event,myr=0,focus=false}){
    const history=mode===2
    system.visible=!history&&!focus
    lens.anchor.visible=!system.visible
    grains.visible=veil.visible=false
    if(system.visible){
      sun.uniforms.days.value=days
      // Include the reader's viewing tilt and the tilted orbital plane. The
      // stage camera has no rotation. Its translation cancels for directions.
      system.updateWorldMatrix(true,false)
      for(let i=0;i<bodies.length;i++){
        const {anchor,body,shell,uniforms}=bodies[i]
        const selected=i===planet
        body.rotation.y=pointOnOrbit(i,days,anchor.position)
        // The Sun is at the origin of the common inclined orbital plane.
        uniforms.illumination.value.copy(anchor.position).negate().transformDirection(system.matrixWorld)
        shell.visible=selected
        const line=tracks[i].material
        line.color.set(selected?0xe7ba73:0x99bad5)
        line.opacity=selected ? .82 : .40
        if(selected){
          halo.position.copy(anchor.position)
          halo.scale.setScalar(i===5||i===6 ? radius[i]*2.58 : radius[i]+.051)
        }
      }
      return
    }

    const progress=history?epochFraction(myr):0
    const star=history&&event?.cue==='sun'
    const id=history?(star?SUN:2):planet
    u.giant.value=star?clamp(myr/5000):0
    u.dwarf.value=star?clamp((myr-7700)/2300):0
    u.molten.value=history?clamp((-4400-myr)/140):0
    u.oxygen.value=history?clamp((myr+3400)/1400):1
    u.shallows.value=clamp((myr+4400)/750)*(1-u.oxygen.value)
    u.modern.value=history?clamp((myr+66)/65):1
    u.impact.value=history&&event?.id==='chicxulub'?clamp(-myr/66):0
    if(star){
      const forming=event.id==='solar-nebula'
      const dwarf=u.dwarf.value
      const size=forming ? .35+.75*clamp((myr+4600)/50) :
        (1.15+.40*u.giant.value)*(1.-dwarf)+.38*dwarf
      lens.setWorld(SUN,size,0,progress*380)
      veil.visible=forming||dwarf>0
      veil.rotation.set(forming?1.13:.41,0,forming?-.36:.37,'ZXY')
      veil.material.uniforms.progress.value=forming?interval(event,myr):progress
      grains.visible=forming
      grains.rotation.copy(veil.rotation)
    }else{
      // Deep history uses an illustrative viewpoint rather than propagating a
      // J2000 sky through geologic time. The ephemeris drives the planets tab.
      const spin=history?progress*TAU:orbitAt(id,days).spin
      const size=id===5 ? .91 : id===6 ? .95 : 1.54
      lens.setWorld(id,size,spin,history?progress*24:days)
      if(history&&u.molten.value>0)u.air.value.set(0xff7030)
    }
  }
  return {root,update,interval,atlas,targets:[...bodies,sun].map(b=>b.anchor)}
}
