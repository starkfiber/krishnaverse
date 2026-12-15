// A symbolic volume of luminous gas. Neither a centred explosion nor survey data.
export function makeDawn(T){
 const uniforms={age:{value:0},phase:{value:0}}
 const root=new T.Mesh(new T.PlaneGeometry(6.8,5.2),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float age,phase;
  float h(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
  }
  float n(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);
  }
  float f(vec2 p){
    float s=0.,a=.48;
    for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.64,-1.29,1.29,1.64)*p+2.1;a*=.518;}
    return s;
  }
  void main(){
    vec2 pos=(v-.5)*vec2(1.3,1.);
    vec2 xy=pos*(7.-phase*2.)+vec2(0.1,age*2.);
    float flow=f(xy+f(xy*1.4));
    float dust=f(xy*1.6+flow*3.);
    float w=pow(dust,2.)*(.38+1.3*flow);
    vec3 hot=vec3(1.5,.53,.12)*w*2.+vec3(1.,.76,.45)*pow(flow,4.)*3.;
    vec3 glow=mix(vec3(.10,.45,.92),vec3(1.,.45,.047),smoothstep(.37,.61,dust))*w*2.;
    vec3 cloud=vec3(.22,.53,.94)*w*.83+vec3(.26,.09,.2)*flow*flow;
    vec3 rgb=age<.5?hot:age<1.5?glow:cloud;
    float a=1.-smoothstep(.22,.53,length(pos));
    gl_FragColor=vec4(rgb,a);
  }`}))
 return {root,update(index,t){uniforms.age.value=index;uniforms.phase.value=t}}
}
