const $=q=>document.querySelector(q), el=(tag,t='')=>{let e=document.createElement(tag);e.textContent=t;return e};
const ik=location.pathname.includes('ilangkural'),name=ik?'IlangKural':'Bhagavad Gītā',fallback='1.1';
const dialog=$('dialog'),box=$('#content'),stage=$('#stage'),anim=$('#play');
// Original prompts. Coordinates belong only to this experience.
const themes=(ik?[
 ['Listening','What did someone leave unsaid today?'],
 ['Kind words','Which sentence could you soften without losing its meaning?'],
 ['Gratitude','Whose quiet work made your day easier?'],
 ['Friendship','When did a friend tell you a difficult truth?'],
 ['Patience','Which conversation deserves more time?'],
 ['Generosity','What could you share without expecting thanks?'],
 ['Fairness','Whose voice is missing from the decision?'],
 ['Restraint','When might a pause be kinder than a reply?'],
 ['Courage','Who could use your support in a difficult room?'],
 ['Learning','What did a younger person teach you?'],
 ['Care','What small promise do you want to keep?']
]:[
 ['Action and its fruits','If the result is uncertain, what remains yours to do?'],
 ['Doubt','What question would you bring to a trusted guide?'],
 ['Duty','Which responsibility would you keep even without praise?'],
 ['Clarity','Where have you confused an assumption with a fact?'],
 ['Letting go','What expectation makes a simple task heavy?'],
 ['Attention','Where does your mind go in a moment of silence?'],
 ['Discernment','What helps you tell a passing impulse from a conviction?'],
 ['Remembrance','What do you want to remember under pressure?'],
 ['Trust','What allows you to act before you feel certain?'],
 ['Wonder','Which familiar sight surprised you today?'],
 ['Perspective','How might the same choice look from across a lifetime?'],
 ['Devotion','What work feels like an offering to you?'],
 ['Awareness','Can you notice a feeling before you name it?'],
 ['Habits','Which routine changes the way you meet difficulty?'],
 ['Roots','Which inherited belief still nourishes you?'],
 ['Compassion','Whose fear might be hiding behind anger?'],
 ['Faith','What do your daily choices say about what you trust?'],
 ['Freedom','What could you release after doing your part?']
]);
const lenses=['Notice','Reconsider','Practise'];
let rows,chapters,pos=0,draw=()=>{},saved=new Set();
const storage='kv-reflections-v1-'+(ik?'ik':'bg');
function makeButton(text,fn){let b=el('button',text);b.onclick=fn;return b}
function show(title){$('#title').textContent=title;box.replaceChildren();dialog.showModal()}
$('#close').onclick=()=>dialog.close();
function select(i,push=true){
 if(!rows[i])return;
 pos=i;dialog.close();let r=rows[i],ref=r.ref,[c,v]=ref.split('.');
 if(push&&location.hash!=='#'+ref)history.pushState(null,'','#'+ref);
 $('#error').textContent='';$('#name').textContent=r.title;$('#book').textContent=name+'　 /　 Reflection '+ref;
 document.title=name+' · Reflection '+ref+' · Krishnaverse';
 $('#choose').textContent='Theme '+c+' · Prompt '+v+'　⌄';
 $('#story').replaceChildren(el('small',r.theme),el('p',r.question),el('span','Original study prompt. Numbers mark positions on this map only.'));
 $('#prev').disabled=!i;$('#next').disabled=i===rows.length-1;$('#slider').value=i+1;$('#slider').setAttribute('aria-valuetext',ref);
 const related=rows[(pos+3)%rows.length];$('#reader').textContent='Explore '+related.title.toLowerCase()+' ↗';
 $('#reader').href='#'+related.ref;
 $('#total').textContent=saved.size;$('#save').textContent=saved.has(r.uid)?'✓ Saved':'＋ Save';$('#save').setAttribute('aria-pressed',saved.has(r.uid));draw()
}
function resolve(){let i=rows.findIndex(r=>r.ref===(location.hash.slice(1)||fallback));select(i<0?rows.findIndex(r=>r.ref===fallback):i,false);if(i<0)$('#error').textContent='Unknown prompt. Showing '+fallback+'.'}
function browse(c){
 show('Theme index');let s=el('select');s.setAttribute('aria-label','Theme');
 chapters.forEach((ch,j)=>s.add(new Option((j+1)+' · '+rows[ch[0]].title,j)));
 s.value=c;let grid=el('div');grid.className='grid';box.append(s,grid);
 function fill(){grid.replaceChildren();for(let i of chapters[s.value]){let b=makeButton(rows[i].ref.split('.')[1],()=>select(i));b.setAttribute('aria-label',name+' '+rows[i].ref);b.setAttribute('aria-pressed',i===pos);grid.append(b)}}s.onchange=fill;fill();s.focus()
}
async function init(){
 rows=themes.flatMap(([title,q],j)=>lenses.map((theme,k)=>{
   const ref=(j+1)+'.'+(k+1);
   return {title,ref,theme,uid:storage+'-'+ref,question:[q,'Think of a time when your understanding of '+title.toLowerCase()+' changed. What shifted?', 'How could you put '+title.toLowerCase()+' into practice in your next conversation?'][k]};
 }));


 chapters=Array.from({length:themes.length},(_,j)=>rows.flatMap((r,i)=>parseInt(r.ref)===j+1?[i]:[]));
 try{let prior=new Set(JSON.parse(localStorage.getItem(storage)||'[]'));saved=new Set(rows.filter(r=>prior.has(r.uid)).map(r=>r.uid))}catch{}
 $(ik?'#ik':'#bg').setAttribute('aria-current','page');
 $('#status').hidden=true;$('main').hidden=false;
 $('#counts').textContent=chapters.length+' themes · '+rows.length+' prompts';
 $('#slider').max=rows.length;$('#slider').oninput=e=>select(+e.target.value-1,false);$('#slider').onchange=()=>select(pos);
 $('#prev').onclick=()=>select(pos-1);$('#next').onclick=()=>select(pos+1);
 $('#choose').onclick=()=>browse(parseInt(rows[pos].ref)-1);
 $('form').onsubmit=e=>{e.preventDefault();let i=rows.findIndex(r=>r.ref===$('#find').value.trim().replace(':','.'));if(i>=0){select(i);$('#find').value=''}else $('#error').textContent='No matching prompt in '+name+'.'};
 $('#save').onclick=()=>{let k=rows[pos].uid;if(saved.has(k))saved.delete(k);else saved.add(k);select(pos,false);try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{$('#error').textContent='Session only.'}};
 $('#saved').onclick=()=>{show('Saved in '+name);if(!saved.size)box.append(el('p','Save a prompt to return to it on this device.'));rows.forEach((r,i)=>{if(saved.has(r.uid))box.append(makeButton(r.ref,()=>select(i)))})};
 $('#source').onclick=()=>{show('About this atlas');box.append(el('p','This is an original SFE reflection companion. It contains no book text or translations. The numbers are map coordinates, independent of any edition.'),el('p','Each petal holds three questions. Network connects prompts that share a way of reflecting. Saved prompts stay in this browser.'))};
 window.onhashchange=resolve;window.onpopstate=resolve;resolve();
 try{await universe(await import('./three.module.min.js'))}catch{flat()}
}
function flat(){
 $('.switch').remove();draw=()=>{};stage.className='flat';stage.replaceChildren(...chapters.map((a,j)=>makeButton(String(j+1),()=>browse(j))));$('.tools').hidden=true;$('.tools').remove();$('#tip').textContent='3D unavailable. Select a theme to browse its prompts.';$('#key').textContent='Theme index'
}
async function universe(T){
 const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPprompt:'low-power'});
 const camera=new T.PerspectiveCamera(39,1,.1,100),scene=new T.Scene(),lotus=new T.Group();
 scene.add(lotus);camera.position.z=12;
 const TAU=2*Math.PI,N=chapters.length,C=ik?0xffa374:0x55e1dc,G=0xffce79;
 const points=[],wires=[],glints=[],tips=[],labels=[],tints=[],dust=[];
 const vec=(a,r,z)=>new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,z);
 function petal(j,t,k){
  const s=Math.sin(Math.PI*t),angle=Math.PI/2-j*TAU/N+.20*s+Math.sin(t*TAU)*.047+k*s*.94*Math.PI/N;
  return vec(angle,.36+2.84*t+.06*s*k,1.06*s*(1-k*k)+.43*Math.sin(t*TAU+j*TAU*3/N)-.48*t)
 }
 function path(array,fn,n=54){let last=fn(0);for(let i=1;i<=n;i++){const next=fn(i/n);array.push(last,next);last=next}}
 function lines(arr,color,opacity,group=lotus){
 let obj=new T.LineSegments(new T.BufferGeometry().setFromPoints(arr),new T.LineBasicMaterial({color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));group.add(obj);return obj}
 for(let j=0;j<N;j++){
  for(let k=-5;k<=5;k++)path(Math.abs(k)===5?glints:wires,t=>petal(j,t,k/5));
  const idx=chapters[j];let prior;
  idx.forEach((i,k)=>{
    let t=.045+.92*(k+.5)/idx.length,p=petal(j,t,.65*Math.sin(t*TAU*2.5));
    points[i]=p;if(prior)wires.push(prior,p);prior=p;
    tints.push(...new T.Color(k%6===0?G:C).toArray())
  });
  tips.push(vec(Math.PI/2-j*TAU/N,3.63,0));
  const tag=makeButton(String(j+1),()=>select(idx[0]));tag.tabIndex=-1;$('#tags').append(tag);labels.push(tag)
 }
 const meshA=lines(wires,C,.145),meshB=lines(glints,C,.34);
 const initial=points.slice(),nodes=[],edges=[];
 chapters.forEach((idx,j)=>{
  const a=Math.PI/2-j*TAU/N;
  const origin=vec(a,2.38,.63*Math.sin(3*a));
  for(let k=0;k<idx.length;k++){
   const theta=12.57*k/idx.length,dist=.46*Math.sqrt((k+.8)/idx.length);
   const v=vec(theta,dist,Math.sin(theta*3)*.35).add(origin);
   nodes[idx[k]]=v;
   if(k)edges.push(nodes[idx[k-1]],v)
  }
 });
 const network=lines(edges,C,.37);network.visible=false;
 let graph=false,links;
 function connections(){

  const tag=rows[pos].theme;
  const related=rows.flatMap((r,i)=>i!==pos&&r.theme===tag?[i]:[]);
  if(links){lotus.remove(links);links.geometry.dispose();links.material.dispose();links=null}
  const segs=[];
  for(let i of related){
   const curve=new T.QuadraticBezierCurve3(nodes[pos],new T.Vector3(0,0,1.3),nodes[i]);
   path(segs,t=>curve.getPoint(t),32)
  }
  if(graph&&segs.length)links=lines(segs,G,.97);
  if(graph)$('#tip').textContent=tag+' · '+related.length+' connected prompts across themes';
 }
 async function switchMode(on){
  graph=on;meshA.visible=meshB.visible=!on;network.visible=on;
  $('#flower').setAttribute('aria-pressed',!on);$('#graph').setAttribute('aria-pressed',on);
  points.splice(0,points.length,...(on?nodes:initial));
  stars.geometry.setFromPoints(points);stars.geometry.attributes.position.needsUpdate=true;
  stars.geometry.computeBoundingSphere();
  $('#key').textContent=on?'One cluster per theme · Lines follow reading order':'One petal per theme · One star per prompt';
  $('#tip').textContent=on?'Theme sequence · Select a prompt to inspect it.':'Drag to orbit · Select a theme · Tap a star to read';
  draw();





 }
 $('#flower').onclick=()=>switchMode(false);$('#graph').onclick=()=>switchMode(true);
 const ornaments=[];
 for(let radius of [.46,.54,3.30,3.38])path(ornaments,t=>vec(t*TAU,radius,0),160);
 for(let i=0;i<180;i++)ornaments.push(vec(i*TAU/180,3.30,0),vec(i*TAU/180,i%5?3.33:3.38,0));
 lines(ornaments,G,.34);
 const ring=new T.Group();lotus.add(ring);let arcs=[];
 for(let j=0;j<8;j++)path(arcs,t=>vec(t*TAU+j*TAU/8,.48+.17*Math.cos(t*TAU),.48*Math.sin(t*TAU)),42);
 lines(arcs,G,.22,ring);
 function sprites(pts,colors,size,alpha,group=lotus){
  let geo=new T.BufferGeometry().setFromPoints(pts);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  let shader=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{size:{value:size},alpha:{value:alpha}},
  vertexShader:'uniform float size;varying vec3 tone;void main(){tone=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*12./(-p.z);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 tone;uniform float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-6.*d*d)*.38+exp(-85.*d*d);gl_FragColor=vec4(tone,alpha*a);}'});
  const obj=new T.Points(geo,shader);group.add(obj);return obj
 }
 const stars=sprites(points,tints,16,1);
 const sun=sprites([new T.Vector3(0,0,.32)],[1,.65,.22],110,1.7);
 const marker=sprites([new T.Vector3()],[1,.72,.36],68,2);
 let seed=31;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<980;i++)dust.push(vec(TAU*rand(),1+rand()*9,rand()*7-5));
 const field=sprites(dust,dust.flatMap(()=>[.44,.69,.91]),5,.6,scene);
 const focus=lines([],G,.78);
 let zoom=1,pitch=-.32,spin=-.10,raf=0,last=0,drag=null,disposed=false,shown=true,play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio,1.65,1300/Math.max(w,h));
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=Math.min(1,w/h)*zoom;camera.updateProjectionMatrix();
  [stars,sun,marker,field].forEach((s,i)=>s.material.uniforms.size.value=[ik?23:15,125,76,5][i]*dpr*Math.min(1.3,Math.min(w,h)/560));
  schedule()
 }
 function schedule(){if(!disposed&&!raf&&shown&&!document.hidden)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;let dt=Math.min(50,now-last)/1000;last=now;
  if(play&&!drag){spin+=dt*.048;ring.rotation.z+=dt*.24;field.rotation.z-=dt*.009}
  lotus.rotation.set(pitch,.12,spin);
  renderer.render(scene,camera);
  for(let j=0;j<N;j++){
   const v=tips[j].clone().applyMatrix4(lotus.matrixWorld).project(camera);
   labels[j].style.left=(v.x+1)*50+'%';labels[j].style.top=(1-v.y)*50+'%'
  }
  if(play&&!drag)schedule()
 }
 draw=()=>{
  let ch=parseInt(rows[pos].ref)-1,arr=[];for(let k of [-1,0,1])path(arr,t=>petal(ch,t,k));
  if(graph){arr=[];const idx=chapters[ch];for(let k=1;k<idx.length;k++)arr.push(nodes[idx[k-1]],nodes[idx[k]]);
  }
  connections();
  focus.geometry.dispose();focus.geometry=new T.BufferGeometry().setFromPoints(arr);
  marker.position.copy(points[pos]);labels.forEach((e,i)=>e.className=i===ch?'current':'');schedule()
 };
 const toggle=()=>{anim.textContent=play?'Pause':'Rotate';schedule()};
 anim.onclick=()=>{play=!play;toggle()};
 $('#plus').onclick=()=>{zoom=Math.min(2.6,zoom*1.2);resize()};
 $('#minus').onclick=()=>{zoom=Math.max(.65,zoom/1.2);resize()};
 $('#reset').onclick=()=>{zoom=1;pitch=-.32;spin=-.1;resize()};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,spin,pitch};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;spin=drag.spin+(e.clientX-drag.x)*.009;pitch=Math.min(1.28,Math.max(-1.28,drag.pitch+(e.clientY-drag.y)*.008));schedule()};
 canvas.onpointercancel=()=>{drag=null;schedule()};
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
   let rect=canvas.getBoundingClientRect(),best=18,idx=-1;
   points.forEach((p,i)=>{let q=p.clone().applyMatrix4(lotus.matrixWorld).project(camera),dist=Math.hypot((q.x+1)*rect.width/2+rect.left-e.clientX,(1-q.y)*rect.height/2+rect.top-e.clientY);if(dist<best){best=dist;idx=i}});
   if(idx>=0)select(idx)
  }
  drag=null;schedule()
 };
 canvas.addEventListener('webglcontextlost',()=>{disposed=true;cancelAnimationFrame(raf);flat()});
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;schedule()}).observe(stage);
 document.addEventListener('visibilitychange',schedule);
 resize();draw();toggle();stage.dataset.render='webgl'
}
init().catch(()=>{$('#status').hidden=false;$('main').hidden=true;$('#saved').disabled=true;$('#status').textContent='Unable to open the atlas. ';$('#status').append(makeButton('Retry',()=>location.reload()))});
