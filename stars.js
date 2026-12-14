const $=q=>document.querySelector(q), el=(tag,t='')=>{let e=document.createElement(tag);e.textContent=t;return e};
const ik=location.pathname.includes('ilangkural'),name=ik?'IlangKural':'Bhagavad Gītā',fallback=ik?'1.1':'2.47';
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
]:['Arjuna’s sorrow','Wisdom and action','The path of action','Knowledge and sacrifice','Renunciation','Meditation','Knowing the divine','The imperishable','The royal secret','Divine manifestations','The universal form','Devotion','The field and its knower','Three qualities','The supreme person','Two dispositions','Three kinds of faith','Freedom and release']);
const unit=ik?'reflection':'verse',section=ik?'theme':'chapter';
const readings=[
 [
  "1.28",
  "6.32",
  "Whose pain counts?",
  "Arjuna recognises his own family across the field. The later teaching asks him to recognise another’s joy and suffering as intimately as his own."
 ],
 [
  "1.47",
  "18.73",
  "A decision regained",
  "Read the silence of a man who has put down his bow beside his final answer. What has changed in the way he chooses?"
 ],
 [
  "2.7",
  "4.34",
  "How to ask for guidance",
  "Arjuna admits that he has lost his bearings. Krishna later places inquiry alongside humility and service in the life of a student."
 ],
 [
  "2.7",
  "18.63",
  "Who decides?",
  "Arjuna asks to be told what to do. Near the end Krishna returns the choice to him, asking him to reflect on everything he has heard."
 ],
 [
  "2.20",
  "13.2",
  "Body and witness",
  "What could endure when the body changes? The image of a field and its knower gives the question a new shape."
 ],
 [
  "2.47",
  "3.20",
  "Who benefits from our work?",
  "Krishna asks Arjuna to loosen his claim on the reward. The example of Janaka gives him a reason to keep acting for the welfare of others."
 ],
 [
  "2.47",
  "2.48",
  "Meeting both outcomes",
  "What does freedom from the fruit of action feel like? The next verse names the balance that can survive success and failure."
 ],
 [
  "2.47",
  "18.11",
  "What can we give up?",
  "The closing chapter returns to a tension in the early teaching. An embodied person must still act. What remains possible is to release the claim on the result."
 ],
 [
  "2.48",
  "14.23",
  "Watching change",
  "Balance in success and failure becomes a way of watching the forces of nature move through us without being swept along."
 ],
 [
  "2.55",
  "2.70",
  "The ocean and desire",
  "The ocean receives rivers and keeps its level. How does that image change what you hear in the call to give up desire?"
 ],
 [
  "2.62",
  "2.63",
  "Before anger takes hold",
  "Trace the sequence from lingering attention to attachment and anger, then watch what anger does to memory and judgment."
 ],
 [
  "2.62",
  "6.26",
  "A moment to return",
  "One passage follows attention as it hardens into attachment. The other offers a practice for the moment you notice the mind wandering."
 ],
 [
  "2.63",
  "16.21",
  "The cost of anger",
  "The earlier account of clouded judgment helps explain why anger later stands beside craving and greed at a dangerous threshold."
 ],
 [
  "3.5",
  "4.18",
  "Stillness in action",
  "If nobody can remain completely inactive, what might it mean for the wise to recognise stillness in the middle of doing?"
 ],
 [
  "3.19",
  "5.10",
  "The lotus leaf",
  "An instruction becomes an image. A lotus leaf touches water without holding it, just as a person can work without clinging to the outcome."
 ],
 [
  "3.20",
  "3.21",
  "The example we set",
  "Janaka’s example opens a second question about responsibility. Who learns how to act by watching us?"
 ],
 [
  "3.30",
  "9.27",
  "An ordinary offering",
  "The invitation to entrust action to Krishna reaches into the smallest parts of the day, even the food we eat."
 ],
 [
  "3.35",
  "18.47",
  "Another person’s path",
  "The closing teaching repeats a difficult preference for imperfect work of one’s own. What does it add by speaking of one’s nature?"
 ],
 [
  "4.34",
  "13.8",
  "A student’s character",
  "The teacher and the act of inquiry come into focus again when humility and service appear among the qualities of knowledge."
 ],
 [
  "4.38",
  "7.19",
  "The long work of wisdom",
  "One passage lets wisdom ripen within a person over time. The other stretches that horizon across births and asks what wisdom finally recognises."
 ],
 [
  "5.18",
  "13.28",
  "A gaze that sees equally",
  "The sage looks across differences of rank and species. The later verse asks what endures equally in every perishable being."
 ],
 [
  "5.25",
  "12.13",
  "Care beyond the self",
  "Concern for the welfare of all takes a personal form in the devotee who meets living beings with friendship and compassion."
 ],
 [
  "6.26",
  "6.35",
  "Beginning again",
  "Krishna acknowledges how restless the mind can be. Returning again and again gives practical meaning to his counsel about practice and detachment."
 ],
 [
  "6.35",
  "12.9",
  "When attention slips",
  "The difficulty of keeping the mind steady returns in the teaching on devotion. Repeated practice gives someone who struggles a place to begin."
 ],
 [
  "6.47",
  "14.26",
  "Devotion and freedom",
  "Why give devotion such a central place in meditation? A later teaching connects service to Krishna with freedom from the three qualities of nature."
 ],
 [
  "7.7",
  "10.20",
  "Thread and heart",
  "One image holds a string of pearls together. The other places Krishna in each heart. Consider how each image brings unity into view."
 ],
 [
  "8.6",
  "8.7",
  "A lifetime of remembering",
  "Concern about the final thought leads to a practice for every day. What we repeatedly turn toward may shape what comes to mind at the end."
 ],
 [
  "8.7",
  "3.30",
  "Remembering while acting",
  "Both teachings meet Arjuna in the midst of responsibility. How might dedicating a task change the attention we bring to it?"
 ],
 [
  "9.26",
  "17.20",
  "The value of a gift",
  "A leaf can be enough when offered with devotion. The account of generosity asks what we expect back from a person who receives our gift."
 ],
 [
  "9.26",
  "9.27",
  "From a flower to a day",
  "The simple gift of a flower opens into a larger invitation. What would it mean to offer the whole day with the same care?"
 ],
 [
  "10.20",
  "15.15",
  "Within the heart",
  "The presence described in every being becomes intimate in the later verse, reaching into acts of remembering and knowing."
 ],
 [
  "10.41",
  "11.8",
  "The limits of sight",
  "A glimpse of splendour in the world prepares Arjuna for a vision that even his ordinary eyes cannot receive."
 ],
 [
  "11.45",
  "11.54",
  "Awe and intimacy",
  "Arjuna feels delight and fear together. What does devotion offer someone who has seen more than they can bear?"
 ],
 [
  "11.55",
  "12.13",
  "Living after the vision",
  "The vision closes with a call to live without enmity. The next chapter gives that life a recognisable face in friendship and compassion."
 ],
 [
  "12.8",
  "12.9",
  "A second way in",
  "The invitation to rest the mind in Krishna is followed by a gentler possibility for anyone who finds that difficult."
 ],
 [
  "13.28",
  "13.29",
  "What follows from seeing?",
  "Seeing the same presence everywhere carries an ethical consequence. What happens to the impulse to harm when separation weakens?"
 ],
 [
  "14.22",
  "14.23",
  "Giving a mood room",
  "Notice the difference between resisting a passing state and watching it move. These verses explore that distinction together."
 ],
 [
  "15.7",
  "13.2",
  "Who experiences the world?",
  "Read the image of the knower of the field beside the account of the enduring self gathering the senses and mind."
 ],
 [
  "16.2",
  "17.15",
  "When truth might hurt",
  "Truthfulness and harmlessness appear together as virtues. The discipline of speech asks how a single sentence might honour both."
 ],
 [
  "17.20",
  "2.47",
  "Giving without a claim",
  "A gift to someone who cannot repay us offers a concrete test of what it means to let go of the fruit of action."
 ],
 [
  "18.46",
  "18.66",
  "Duty and surrender",
  "Krishna describes one’s own work as worship, then calls Arjuna to seek refuge in him alone. How do you hold these two invitations together?"
 ],
 [
  "18.63",
  "18.73",
  "Freedom to answer",
  "After being invited to reflect and choose, Arjuna speaks in his own voice. Listen for the place he gives both understanding and grace."
 ]
];
const invitations=[
 ['When did you last listen without preparing an answer?', 'Ask someone to finish a thought you interrupted.'],
 ['Which difficult truth would you want a friend to tell you gently?', 'Try saying the same thing again, this time without blame.'],
 ['What work do you only notice when it goes undone?', 'Thank someone for one detail they might think you missed.'],
 ['Have you ever mistaken agreement for loyalty?', 'Call a friend whose last message deserves more than a quick reply.'],
 ['When has someone given you time to find your words?', 'Leave room for a pause before asking your next question.'],
 ['Which gift has stayed with you long after you used it?', 'Offer an hour of your time and let the other person choose how to spend it.'],
 ['Who carries the cost of the easiest solution?', 'Ask the person most affected what a fair outcome would look like.'],
 ['What did you learn the last time you chose to wait?', 'Read your reply once through the eyes of the person receiving it.'],
 ['Whose quiet courage made a difficult moment easier for you?', 'Say one thing in support of someone who is speaking alone.'],
 ['Which question changed a belief you had held for years?', 'Ask someone to show you a skill they make look easy.'],
 ['When did a small gesture mean more than advice?', 'Remember one detail someone shared and ask about it today.']
];
function connect(){
 const skip=new Set('which their those there shall these would having should among before behold speak where arjuna krishna mayest verily therefore himself himself without being ought called every through nothing though blessed again might other whose himself become stand indeed mighty greater always never knowest knoweth thereby hence forth alone'.split(' '));
 const index=new Map();
 rows.forEach((r,i)=>{
   r.words=ik?[r.theme]:[...new Set(r.en.toLowerCase().match(/[a-zâîûêôñç]{5,}/g)||[])].filter(w=>!skip.has(w));
   for(const w of r.words){if(!index.has(w))index.set(w,[]);index.get(w).push(i)}
 });
 rows.forEach((r,i)=>{
  const hits=new Map();
  for(const w of r.words)for(const j of index.get(w)){
    if(j===i||(!ik&&r.ref.split('.')[0]===rows[j].ref.split('.')[0]))continue;
    if(!hits.has(j))hits.set(j,{j,score:0,terms:[]});
    const e=hits.get(j);e.score+=1/Math.sqrt(index.get(w).length);e.terms.push(w)
  }
  r.edges=[...hits.values()].sort((a,b)=>b.score-a.score||((a.j-i+rows.length)%rows.length)-((b.j-i+rows.length)%rows.length)).slice(0,4);
  if(!r.edges.length)r.edges=[{j:i===rows.length-1?i-1:i+1,terms:['reading order']}]
 })
}
function weave(){
 if(ik)return;
 const byRef=new Map(rows.map((r,i)=>[r.ref,i]));
 const anchors=new Map();
 for(const [a,b,title,note] of readings){
   for(const [from,to] of [[a,b],[b,a]]){
     const r=rows[byRef.get(from)];
     (r.guides??=[]).push({j:byRef.get(to),title,note});
     if(!anchors.has(parseInt(from)))anchors.set(parseInt(from),byRef.get(from))
   }
 }
 for(const r of rows){
   const j=anchors.get(parseInt(r.ref));
   const primary=r.guides||[{j,title:rows[j].guides[0].title,note:'Begin a paired reading in this chapter at '+rows[j].ref+'.',entry:true}];
   r.edges=primary.concat(r.edges.filter(e=>!primary.some(g=>g.j===e.j)).slice(0,2));
 }
}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const lenses=['Notice','Reconsider','Practise'];
let rows,chapters,pos=0,draw=()=>{},saved=new Set();
const storage=ik?'kv-reflections-v1-ik':'kv-besant-1922';
function makeButton(text,fn){let b=el('button',text);b.onclick=fn;return b}
function show(title){$('#title').textContent=title;box.replaceChildren();dialog.showModal()}
$('#close').onclick=()=>dialog.close();
function select(i,push=true){
 if(!rows[i])return;
 pos=i;dialog.close();let r=rows[i],ref=r.ref,[c,v]=ref.split('.');
 if(push&&location.hash!=='#'+ref)history.pushState(null,'','#'+ref);
 $('#error').textContent='';$('#name').textContent=r.title;$('#book').textContent=name+'　 /　'+(ik?'Reflection ':'BG ')+ref;
 document.title=name+' · '+(ik?'Reflection ':'BG ')+ref+' · Krishnaverse';
 $('#choose').textContent=(ik?'Theme '+c+' · Reflection ':'Chapter '+c+' · Verse ')+v+'　⌄';
 if(ik)$('#story').replaceChildren(el('small',r.theme),el('p',r.question));
 else {
  const sa=el('p',r.sa);sa.lang='sa';
  $('#story').replaceChildren(sa,el('small','English · Annie Besant, 1922'),el('p',r.en),link('Wikisource contributors ↗',r.url),document.createTextNode(' · '),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
 }
 $('#trail').textContent=ik?'Continue reflecting':r.guides?'Read together':'Explore this chapter';
 const paths=$('#paths');paths.replaceChildren();
 for(const e of r.edges){
   const other=rows[e.j];
   const b=makeButton('',()=>{select(e.j);if(innerWidth<951)$('#book').scrollIntoView({block:'start'})});
   if(e.title){
     b.className='pair';
     b.append(el('strong',e.title),el('span',e.note),el('small','Read '+other.ref+' →'));
   }else b.textContent=ik?other.title+' →':other.ref+' · '+e.terms.join(' · ');
   paths.append(b);
 }
 $('#prev').disabled=!i;$('#next').disabled=i===rows.length-1;$('#slider').value=i+1;$('#slider').setAttribute('aria-valuetext',ref);
 $('#reader').href='#'+rows[r.edges[0].j].ref;$('#reader').textContent=ik?'Next reflection →':'Browse paired readings';if(ik)$('#reader').href='#'+rows[(i+1)%rows.length].ref;else $('#reader').onclick=e=>{e.preventDefault();show('Paired readings');for(const [a,b,title] of readings)box.append(makeButton(a+' · '+b+'　'+title,()=>{select(rows.findIndex(x=>x.ref===a));$('#paths').scrollIntoView({block:'center'})}))};
 $('#total').textContent=saved.size;$('#save').textContent=saved.has(r.uid)?'✓ Saved':'＋ Save';$('#save').setAttribute('aria-pressed',saved.has(r.uid));draw()
}
function resolve(){let i=rows.findIndex(r=>r.ref===(location.hash.slice(1)||fallback));select(i<0?rows.findIndex(r=>r.ref===fallback):i,false);if(i<0)$('#error').textContent='We couldn’t find that passage. Showing '+fallback+'.'}
function browse(c){
 show(ik?'Theme index':'Chapter index');let s=el('select');s.setAttribute('aria-label',section);
 chapters.forEach((ch,j)=>s.add(new Option((j+1)+' · '+rows[ch[0]].title,j)));
 s.value=c;let grid=el('div');grid.className='grid';box.append(s,grid);
 function fill(){grid.replaceChildren();for(let i of chapters[s.value]){let b=makeButton(rows[i].ref.split('.')[1],()=>select(i));b.setAttribute('aria-label',name+' '+rows[i].ref);b.setAttribute('aria-pressed',i===pos);grid.append(b)}}s.onchange=fill;fill();s.focus()
}
async function init(){
 if(!ik){
   const res=await fetch('/krishnaverse/gita.json');if(!res.ok)throw Error();
   rows=(await res.json()).rows;if(rows.length!==701)throw Error();
   rows.forEach(r=>{r.uid=storage+'-'+r.ref;r.title=themes[parseInt(r.ref)-1]});
   $('#source').textContent='Edition & notes';$('#find').placeholder='Verse or words · 2.47';$('#find').setAttribute('aria-label','Find a verse or words');
   $('#prev').ariaLabel='Previous verse';$('#next').ariaLabel='Next verse';

   $('#sky').ariaLabel='Three-dimensional chapter atlas';

 }else rows=themes.flatMap(([title,q],j)=>lenses.map((theme,k)=>{
   const ref=(j+1)+'.'+(k+1);
   return {title,ref,theme,uid:storage+'-'+ref,question:[q,...invitations[j]][k]};
 }));


 connect();weave();chapters=Array.from({length:themes.length},(_,j)=>rows.flatMap((r,i)=>parseInt(r.ref)===j+1?[i]:[]));
 try{let prior=new Set(JSON.parse(localStorage.getItem(storage)||'[]'));saved=new Set(rows.filter(r=>prior.has(r.uid)).map(r=>r.uid))}catch{}
 $(ik?'#ik':'#bg').setAttribute('aria-current','page');
 $('#status').hidden=true;$('main').hidden=false;
 $('#counts').textContent=chapters.length+' '+section+'s · '+rows.length+' '+unit+'s';
 $('#slider').max=rows.length;$('#slider').oninput=e=>select(+e.target.value-1,false);$('#slider').onchange=()=>select(pos);
 $('#prev').onclick=()=>select(pos-1);$('#next').onclick=()=>select(pos+1);
 $('#choose').onclick=()=>browse(parseInt(rows[pos].ref)-1);
 $('form').onsubmit=e=>{
   e.preventDefault();const q=$('#find').value.trim().toLowerCase().replace(':','.');
   const i=rows.findIndex(r=>r.ref===q);
   if(i>=0){select(i);$('#find').value='';return}
   const matches=q?rows.filter(r=>(ik?r.title+' '+r.question:r.sa+' '+r.en).toLowerCase().includes(q)):[];
   if(!matches.length){$('#error').textContent='No matching '+unit+'.';return}
   show(matches.length+' matches');for(const r of matches)box.append(makeButton(r.ref+' · '+(ik?r.question:r.en).slice(0,78)+'…',()=>select(rows.indexOf(r))))
 };
 $('#save').onclick=()=>{let k=rows[pos].uid;if(saved.has(k))saved.delete(k);else saved.add(k);select(pos,false);try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{$('#error').textContent='Session only.'}};
 $('#saved').onclick=()=>{show('Saved in '+name);if(!saved.size)box.append(el('p','Save a favourite to return to it here.'));rows.forEach((r,i)=>{if(saved.has(r.uid))box.append(makeButton(r.ref,()=>select(i)))})};
 $('#source').onclick=()=>{if(!ik){show('The 1922 edition');box.append(el('p','The Bhagavad-Gita · Annie Besant, fourth edition. This edition counts Arjuna’s opening question as 13.1, giving 701 verses. Other editions can differ by one in this chapter.'),el('p','English Wikisource contributors · CC BY-SA 4.0. We grouped text by Sanskrit numbering, normalised spacing and omitted notes and English number labels. The English labels at 17.19 and 18.14 repeat the following number. Chapter headings are editorial.'),el('p','Paired readings offer one interpretation of two verses. The smaller links trace words in the English translation. From any other verse, follow the chapter invitation to begin a pair.'),link('View the edition ↗','https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)'),link('Adapted transcription · CC BY-SA 4.0 ↗','https://creativecommons.org/licenses/by-sa/4.0/'));return}show('About this atlas');box.append(el('p','Choose a petal and take a question into your day. Notice a moment, reconsider it, then try one small act.'),el('p','Follow a golden thread to another theme, or save a reflection here to revisit it later.'))};
 window.onhashchange=resolve;window.onpopstate=resolve;resolve();
 try{await universe(await import('./three.module.min.js'))}catch{flat()}
}
function flat(){
 $('.switch').remove();draw=()=>{};stage.className='flat';stage.replaceChildren(...chapters.map((a,j)=>makeButton(String(j+1),()=>browse(j))));$('.tools').hidden=true;$('.tools').remove();$('#tip').textContent='3D unavailable. Use the index to browse.';$('#key').textContent='Choose a '+section
}
async function universe(T){
 const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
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
   const theta=2.39996*k,dist=.46*Math.sqrt((k+.8)/idx.length);
   const v=vec(theta,dist,Math.sin(theta*3)*.35).add(origin);
   nodes[idx[k]]=v;
   if(k)edges.push(nodes[idx[k-1]],v)
  }
 });
 const network=lines(edges,C,.37);network.visible=false;
 let graph=false,links;
 function connections(){

  const related=rows[pos].edges.map(e=>e.j);
  if(links){lotus.remove(links);links.geometry.dispose();links.material.dispose();links=null}
  const segs=[];
  for(let i of related){
   const curve=new T.QuadraticBezierCurve3(nodes[pos],new T.Vector3(0,0,1.3),nodes[i]);
   path(segs,t=>curve.getPoint(t),32)
  }
  if(graph&&segs.length)links=lines(segs,G,.97);
  if(graph)$('#tip').textContent=(ik?rows[pos].theme:'BG '+rows[pos].ref)+'　→　'+related.map(i=>rows[i].ref).join('  /  ');
 }
 async function switchMode(on){
  graph=on;meshA.visible=meshB.visible=!on;network.visible=on;
  $('#flower').setAttribute('aria-pressed',!on);$('#graph').setAttribute('aria-pressed',on);
  points.splice(0,points.length,...(on?nodes:initial));
  stars.geometry.setFromPoints(points);stars.geometry.attributes.position.needsUpdate=true;
  stars.geometry.computeBoundingSphere();
  $('#key').textContent=on?'Gold links · '+(ik?'Related reflections':'Reading paths'):'One petal per '+section+' · One star per '+unit;
  $('#tip').textContent='Drag to orbit · Tap a star to read';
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
 resize();switchMode(false);toggle();stage.dataset.render='webgl'
}
init().catch(()=>{$('#status').hidden=false;$('main').hidden=true;$('#saved').disabled=true;$('#status').textContent='Unable to open the atlas. ';$('#status').append(makeButton('Retry',()=>location.reload()))});
