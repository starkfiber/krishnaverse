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

const vertexShader=`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const fragmentShader=`
 varying vec2 v;
 uniform sampler2D frame;
 uniform vec4 crop;
 uniform vec2 sun;
 uniform float strength,time,aspect;
 void main(){
  vec2 uv=(v-.5)*crop.zw+crop.xy;
  vec3 c=texture2D(frame,uv).rgb;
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

export function countryside(T,scene,dawn,portraits){
 const u={frame:{value:dawn},crop:{value:new T.Vector4()},sun:{value:new T.Vector2()},
  time:{value:0},aspect:{value:1},strength:{value:0}}
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false
 }))
 screen.name='Kurukṣetra · the question and the answer'
 screen.frustumCulled=false;screen.renderOrder=-9;scene.add(screen)
 function frame(t,cam,x,y,zoom,depart=0){
  screen.visible=t<27&&depart<1
  const f=shot(t,cam.aspect,x,y,zoom,depart)
  const sun=f.id===0?[.557,.587]:f.id===1?[.375,.789]:[.68,.25]
  u.frame.value=f.id?portraits:dawn
  u.crop.value.set(f.cx,f.cy,f.w,f.h)
  u.sun.value.set(.5+(sun[0]-f.cx)/f.w,.5+(sun[1]-f.cy)/f.h)
  u.aspect.value=cam.aspect;u.time.value=t
  u.strength.value=.09+.21*f.light+.38*depart
  // The airborne field moves independently in camera space, with depth
  // and velocity set by the forward camera travel into the light.
  cam.position.set(x*.51+.16*Math.sin(.23*t),1.46+y*.46,4.4-.44*f.progress-2.65*depart)
  cam.lookAt(0,1.46,0);cam.fov=(f.id?31:41)/zoom
  cam.updateProjectionMatrix()
 }
 return {frame}
}
