import {loadTamil,tamilCredit,tamilUnavailable} from '../gita-edition.mjs?v=17'
import {sectionChooser} from '../sections.mjs?v=17'
import {studies} from './motifs.mjs'
import {beats} from './story.mjs'
import {motion} from '../motion.mjs'
import {lenses} from './lenses.mjs'
import {journey,parse,limit,fly,path,glide,glideStart,pilot} from './route.mjs'
const low=matchMedia('(prefers-reduced-motion: reduce)')
const $=id=>document.getElementById(id)
const titles={
 back:'M21 12H4 M11 5L4 12L11 19',
 left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',
 close:'M5 5L19 19M5 19L19 5',play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19',
 tilt:'M8 2L21 7L15 22L2 17Z M9 17L11 18',book:'M12 6Q7 3 2 5V18Q7 16 12 20Q17 16 22 18V5Q17 3 12 6V20',
 immerse:'M3 9V4H9 M15 4H21V9 M21 15V20H15 M9 20H3V15',restore:'M9 4V9H3 M21 9H15V4 M15 20V15H21 M3 15H9V20',
 moon:'M21 14A9 9 0 0 1 10 3A9 9 0 0 0 21 14Z',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15 M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 crown:'M12 21C7 17 6 10 12 2C18 10 17 17 12 21ZM12 21Q2 21 2 8Q5 8 8 11M12 21Q22 21 22 8Q19 8 16 11'
}
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${titles[id]}"/></svg>`
const button=id=>`<button id="${id}">${icon(id)}</button>`
const art=i=>new URL('./art/'+(i===0?'immensity.png':i===9?'flute.png':studies[i][0]+'.webp'),import.meta.url).href
const labels=[
 ['A traveller before the cosmic form of Krishna','கண்ணனின் பேருருவம் முன் ஒரு பயணி'],
 ['Jasmine in bud, bloom and decline','மல்லிகை மொட்டு, மலர், வாடிய பூ'],
 ['A drop of water cradling small worlds','சிறு உலகங்களைத் தாங்கும் நீர்த்துளி'],
 ['A flame dances beneath an earthen vessel','மண்பானையின் கீழே ஆடும் சுடர்'],
 ['A sparrow perched in the sunlight','வெயிலில் கிளை மீது ஒரு குருவி'],
 ['A single lamp in a stone temple','கற்கோயிலில் ஒரு தீபம்'],
 ['A mango sapling in damp soil','ஈர மண்ணில் ஒரு மாங்கன்று'],
 ['A sailboat at sea before a storm','புயலுக்கு முன் கடலில் ஒரு பாய்மரப் படகு'],
 ['Two friends watching the evening sky','அந்தி வானத்தைப் பார்க்கும் இரு நண்பர்கள்'],
 ['Krishna looks up from his flute','குழலூதும் கண்ணனின் பார்வை']
]
export function start(){
 let {at,k}=parse(location.hash)
 const [,,,entry,origin]=location.hash.split('/')
 const source=beats.find(b=>b.id===origin)?.id
 let launchOnce=entry==='fly'&&!!source&&!low.matches
 const originSuffix=source?'/from/'+source:''
 let bridge=document.getElementById('threshold')
 function uncover(){
  if(!bridge)return
  const frame=bridge;bridge=null
  if(low.matches){frame.remove();return}
  frame.style.transition='opacity 850ms ease-in-out'
  frame.style.opacity='0'
  setTimeout(()=>frame.remove(),950)
 }
 let prepared=false,quiet=low.matches,active=!quiet,auto=!quiet,stage,frameId=0,last=0,elapsed=0,alive=true,request=0
 const seed=crypto.getRandomValues(new Uint32Array(1))[0],walk=journey(seed)
 const craft=pilot(),pressed=new Set()
 let flying=false,readingLight=1,flightLight=0,rest=0,arriving=false
 const pilotView=()=>flying||flightLight>0?craft.state:null
 let expansive=false,roam=false,orbit=0,dir=1
 let progress=at,from=at,transit=0,hold=0,version=0,lastPhoto=-1,manual=false,level=0
 const tr=(a,b)=>k?b:a
 const label=(id,v)=>{$(id).setAttribute('aria-label',v);$(id).title=v}
 document.body.innerHTML=`
 <main>
  <div id="cosmos" role="img"><img id="plate" alt="" draggable="false"><div id="gl"></div></div>
  <header>
   <div class="kvTrail"><a id="back" href="#darshan/universe/en">${icon('back')}<span></span></a>
    <button id="sectionsButton" class="kvBrand kvIcon"><img src="/krishnaverse/lotus.svg" alt=""></button></div>
   <div><button id="lang"></button>${button('moon')}${button('tilt')}</div>
  </header>
  <div id="probe" hidden></div>
  <aside id="zoom">${button('plus')}${button('reset')}${button('minus')}</aside>
  <button id="launch"></button>
  <div id="helm" hidden>
   <button id="land"></button>
   <div id="engine"><button id="reverse">−</button><button id="thrust"></button><button id="ahead">+</button></div>
   <div id="instructions"></div>
  </div>
  <div id="witness" role="status" aria-atomic="true"><b><button id="moment" style="color:inherit;font:inherit;letter-spacing:inherit;min-height:38px;background:none;border:0;text-shadow:inherit;text-transform:inherit"></button></b><span></span></div>
  <div id="tip" role="status"></div>
  <section id="deck">
   <div id="caption" aria-live="polite" aria-atomic="true">
    <button id="passage">${icon('book')}<span></span></button>
    <h1></h1>
    <p id="line"></p>
    <button id="practice" aria-haspopup="dialog"><span></span><b aria-hidden="true">→</b></button>
   </div>
   <div id="choice"><button id="follow"></button><a id="home" href="#darshan/consolation/en"></a></div>
   <div id="timeline">
    <div id="spine"></div>
    <input id="travel" type="range" min="0" max="9000" step="1">
   </div>
   <footer>
    <div id="move">${button('left')}${button('play')}${button('right')}</div>
    <button id="guide"></button>
    ${button('immerse')}
    <button id="index">${icon('crown')}<span></span><b></b></button>
   </footer>
  </section>
  <dialog aria-labelledby="title"><div class="bar"><h2 id="title"></h2>${button('close')}</div><div id="body"></div></dialog>
 </main>`
 const dialog=document.querySelector('dialog'),probe=$('probe')
 const review=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('review')
 const q=(sel)=>document.querySelector(sel)
 const cam=motion($('cosmos'),schedule,state=>{
  $('tilt').setAttribute('aria-pressed',state==='on')
  $('tip').textContent=state==='missing'?tr('Tilt unavailable. Drag to look around.','சாய்வு கிடைக்கவில்லை. இழுத்துப் பாருங்கள்.'):state==='wait'?tr('Tilt your phone gently','மெதுவாகச் சாயுங்கள்'):state==='on'?tr('Tilt on · Tap again to stop','சாய்வு இயங்குகிறது · நிறுத்த மீண்டும் தொடுக'):''
 },(x,y)=>{if(flying){land();return}if(Math.abs(x)<.65&&Math.abs(y)<.7)read();else go(at+(x<0?-1:1))},{hover:()=>!flying&&active&&!low.matches&&!quiet})
 $('spine').innerHTML=lenses.map((l,i)=>`<i style="left:${i/9*100}%"></i>`).join('')
 function updateButtons(){
  $('play').innerHTML=icon(active?'pause':'play')
  label('play',active?tr('Pause','இடைநிறுத்து'):tr('Resume motion','அசைவைத் தொடங்கு'))
  $('guide').textContent=expansive?(roam?tr('Stop','நிறுத்து'):tr('∞ Roam','∞ உலா')):auto?tr('Stay here','இங்கே இரு'):tr('Travel with me','பயணம்')
  label('guide',expansive?(roam?tr('Stop roaming','உலாவை நிறுத்து'):tr('Roam through the spiral','சுருளில் உலாவுங்கள்')):$('guide').textContent)
  $('guide').setAttribute('aria-pressed',auto||roam)
  $('left').disabled=at===0;$('right').disabled=at===9
  label('immerse',expansive?tr('Show words','வரிகளைக் காட்டு'):tr('Hide words','வரிகளை மறை'))
  $('immerse').innerHTML=icon(expansive?'restore':'immerse')
  $('immerse').setAttribute('aria-pressed',expansive)
  $('cosmos').ariaLabel=expansive?tr('Star path','விண்மீன் பாதை')+' · '+lenses[at].name[k]:quiet?lenses[at].line[k]:labels[at][k]
  document.body.classList.toggle('expansive',expansive)
  $('moon').setAttribute('aria-pressed',quiet)
  for(const el of ['zoom','tilt','guide','play'])$(el).hidden=quiet
  $('launch').disabled=!stage||!prepared
  $('launch').hidden=quiet||flying
  $('launch').textContent=tr('Fly','பற')+' ↗'
  $('helm').hidden=!flying
  document.body.classList.toggle('flying',flying)
  $('tip').hidden=quiet
  document.body.classList.toggle('quiet',quiet)
 }
 function translate(){
  const item=lenses[at],lang=k?'ta':'en'
  document.documentElement.lang=lang
  document.title=item.name[k]+' · '+tr('The Gift of Sight','தெய்வீகப் பார்வை')
  $('lang').lang=k?'en':'ta';$('lang').textContent=tr('தமிழ்','English')
  $('back').href='#darshan/'+(source||'universe')+'/'+lang
  q('#back span').textContent=tr('The Gift of Sight','தெய்வீகப் பார்வை')
  $('back').setAttribute('aria-label',q('#back span').textContent)
  $('home').href='#darshan/consolation/'+lang
  $('home').textContent=tr('Return to Krishna','கண்ணனிடம் திரும்புக')+' →'
  for(const [id,a,b] of [
   ['moon','Still view','நிலைக்காட்சி'],['tilt','Use phone tilt','கைபேசியைச் சாய்க்க'],['travel','Move through the ten lenses','பத்துப் பார்வைகளில் பயணிக்க'],
   ['plus','Zoom in','பெரிதாக்கு'],['minus','Zoom out','சிறிதாக்கு'],['reset','Centre view','நடுவில் அமை'],['close','Close','மூடு'],
   ['left','Previous lens','முந்தைய பார்வை'],['right','Next lens','அடுத்த பார்வை']
  ])label(id,tr(a,b))
  $('index').setAttribute('aria-label',tr('Ten lenses','பத்துப் பார்வைகள்')+' · '+(at+1)+' / 10 · '+item.name[k])
  q('#passage span').textContent=tr('Gītā ','கீதை ')+item.ref+'　·　'+item.term
  q('h1').textContent=item.name[k];$('line').textContent=item.line[k]
  q('#practice span').textContent=item.practice[k]
  $('practice').setAttribute('aria-label',item.practice[k]+' '+tr('Read the reflection','சிந்தனையை வாசிக்க'))
  sectionChooser('gift',k,pause)
  q('#index span').textContent=tr('Ten lenses','பத்துப் பார்வைகள்')
  q('#index b').textContent=('0'+(at+1)).slice(-2)+' / 10'
  $('follow').textContent=tr('Follow ','தொடர்க · ')+lenses[walk.destination[at]].name[k]+' ↗'
  $('follow').hidden=at===9
  if(flying)helmLabels()
  if(!expansive&&!quiet&&active&&!low.matches)$('caption').animate([{opacity:.48,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'})
  updateButtons();paint()
 }
 function save(){
  history.replaceState(null,'','#beyond/'+lenses[at].id+'/'+(k?'ta':'en')+originSuffix)
 }
 function pause(){
  pressed.clear();active=false;last=0;cam.stop();updateButtons()
 }
 function go(n,walkOn=false){
  if(n<0||n>9)return
  if(!walkOn&&(expansive||flying||roam||!active))auto=false
  if(flying){
   flying=false;expansive=false;pressed.clear();craft.state.throttle=0
   if(active&&!low.matches)readingLight=1
   witness()
  }
  roam=false
  $('guide').style.setProperty('--read','0%')
  from=progress;at=n;transit=0;hold=0;manual=false
  if(quiet||low.matches){progress=from=at}
  else if(!active){active=true;auto=false}
  cam.reset();translate();save();schedule()
 }
 function framePlate(){
  const tile=studies[lastPhoto],img=$('plate'),host=$('cosmos')
  img.removeAttribute('style')
  if(!tile||tile[3]===1)return
  const [,col,row]=tile,w=host.clientWidth,h=host.clientHeight
  const span=Math.max(w,h*1.5)*1.024
  Object.assign(img.style,{width:span*2+'px',height:span*2/1.5+'px',
   left:(w-span)/2-span*col+'px',top:(h-span/1.5)*.39-span*row/1.5+'px'})
 }
 function paint(){
  const j=quiet||!prepared?at:progress<4.5?0:9
  if(lastPhoto!==j){lastPhoto=j;$('plate').src=art(j);$('plate').dataset.plate=j;framePlate()}
  $('travel').value=Math.round(progress*1000)
  $('travel').setAttribute('aria-valuetext',lenses[Math.round(progress)].name[k])
  $('spine').style.setProperty('--distance',progress*100/9+'%')
  Array.from($('spine').children).forEach((dot,i)=>dot.classList.toggle('here',i===at))
 }
 function visibleReading(){
  return manual||progress===at||Math.abs(progress-from)>.45?at:Math.round(from)
 }
 function schedule(){if(!frameId&&alive&&stage&&prepared&&!document.hidden&&!dialog.open)frameId=requestAnimationFrame(render)}
 let count=0,acc=0,bad=0
 function render(now){
  if(!stage||!alive||document.hidden||dialog.open){last=0;frameId=0;return}
  const dt=last?limit((now-last)/1000,0,.15):0
  last=now
  const moving=cam.step(dt||.016,low.matches||!active)
  if(active){
   elapsed+=dt
   if(flying){
    const axis=(a,b)=>Number(pressed.has(a))-Number(pressed.has(b))
    const stick={x:axis('d','a'),y:axis('s','w')}
    const cruising=craft.state.throttle!==0
    progress=craft.step(dt,progress,stick,cam.view)
    if(cruising&&!craft.state.throttle)arriving=true
    if(at!==Math.round(progress)){at=Math.round(progress);translate();save()}
    if(arriving&&(progress===0||progress===9)&&!craft.state.v&&!craft.state.throttle){
     rest+=dt
     if(rest>4.6){go(Math.round(progress));auto=false}
    }
    paint();gauges()
   }else if(roam){
    orbit=(orbit+dt/6.5)%20
    const drift=glide(orbit)
    progress=drift.position;dir=drift.dir
    if(at!==Math.round(progress)){at=Math.round(progress);translate();save()}
    else paint()
   }else if(!manual&&progress!==at){
    transit+=dt;progress=fly(from,at,transit)
    if(Math.abs(progress-at)<.0001)progress=at
    paint()
   }else if(auto){
    hold+=dt
    $('guide').style.setProperty('--read',Math.min(100,hold*12.5)+'%')
    if(hold>=8){
     hold=0
     if(at===9){auto=false;pause()}else go(at+1,true)
    }
   }
   if(dt>0){count++;acc+=dt;bad+=Number(dt>.047)}
   if(count>=90){
    if(review){probe.hidden=false;probe.textContent=(count/acc).toFixed(1)+' fps · '+stage.stats().calls+' draws'}
    if(bad>25){
     if(!level){stage.lower();level=1}
     else level=2
    }
    count=0;acc=0;bad=0
   }
  }
  // Let the illustration settle into the reading, including after a direct landing.
  flightLight=active?limit(flightLight+(flying?dt:-dt)/1.18):flightLight
  craft.state.fade=flightLight**2*(3-2*flightLight)
  if(active&&!flying)craft.state.v*=Math.exp(-6*dt)
  if(expansive&&!flying&&active)readingLight=Math.max(0,readingLight-dt/.82)
  else if(flightLight>0)readingLight=1
  else if(low.matches)readingLight=1
  else if(active)readingLight=Math.min(1,readingLight+dt/.72)
  try{stage.draw(progress,elapsed,cam.view,Math.abs(at-progress),walk.phase,expansive&&readingLight===0,pilotView(),visibleReading(),readingLight);witness()}catch{fallback();return}
  if(!stage)return
  uncover()
  $('plate').style.visibility=progress>=.61&&progress<=8.39?'hidden':'visible'
  frameId=0
  if(active||moving)schedule();else last=0
 }
 function fallback(){
  uncover()
  request++;pause();cancelAnimationFrame(frameId);frameId=0
  prepared=false;stage?.dispose();stage=null;quiet=true;probe.hidden=true
  $('plate').style.visibility='visible'
  flightLight=0;flying=auto=roam=false;craft.reset();expansive=false;manual=false;progress=at;translate()
 }
 async function load(){
  if(quiet){launchOnce=false;fallback();return}
  const token=++request
  try{
   const m=await import('./flight.mjs')
   if(!alive||token!==request)return
   stage=m.flyStage($('gl'),walk,seed,e=>{e.preventDefault();fallback()})
   if(!await stage.prepare()||!alive||token!==request){
    if(alive&&token===request)fallback()
    return
   }
   prepared=true;updateButtons();paint();schedule()
   if(launchOnce&&!low.matches&&!document.hidden){launchOnce=false;save();$('launch').click()}
  }catch(e){if(token===request)fallback()}
 }
 let resumeAfterReading=false
 function open(title){
  resumeAfterReading=active
  version++;pressed.clear();last=0;cancelAnimationFrame(frameId);frameId=0
  $('title').textContent=title;$('body').replaceChildren()
  if(!dialog.open)dialog.showModal()
  $('close').focus();dialog.scrollTop=0
 }
 function choose(n){dialog.close();if(!quiet&&!low.matches&&resumeAfterReading)active=true;go(n)}
 function menu(single){
  if(typeof single==='number'){
   open(moments[single][0][k])
   const body=$('body')
   const ref=['1.9','11.9','4.8','1.4','8.1','1.10','2.3','5.4','5.9','2.8'][single]
   const image=document.createElement('img')
   image.className='visionPlate'
   image.alt=''
   image.onerror=()=>image.remove()
   image.src='/krishnaverse/paintings/ik-'+ref+'-420.webp'
   const label=document.createElement('small')
   label.textContent=(single+1)+' / 10 · '+tr('Within the vision','திருக்காட்சியின் ஆழத்தில்')
   body.append(label,image)
   reflections(body,single)
   const partner=document.createElement('a')
   partner.href='/krishnaverse/ilangkural#book/'+ref+'/'+(k?'ta':'en')
   partner.textContent=tr('Companion painting · Ilangkural ','இணை ஓவியம் · இளங்குறள் ')+ref+' ↗'
   body.append(partner)
   const nav=document.createElement('div')
   nav.className='visionNav'
   for(const step of [-1,1]){
    const next=single+step
    if(!moments[next])continue
    const b=document.createElement('button')
    b.textContent=step<0?tr('← Previous','← முந்தையது'):tr('Next →','அடுத்தது →')
    b.onclick=()=>menu(next)
    nav.append(b)
   }
   body.append(nav)
   return
  }
  open(tr('Ten ways of seeing','பத்துப் பார்வைகள்'))
  const piece=$('body')
  const intro=document.createElement('p')
  intro.textContent=tr('Each image is a reflection on a passage. Choose a lens, or travel through them in order.','ஒவ்வொரு காட்சியும் ஒரு செய்யுளைச் சார்ந்த சிந்தனை. ஒரு பார்வையைத் தேர்ந்தெடுங்கள் அல்லது வரிசையில் பயணியுங்கள்.')
  piece.append(intro)
  lenses.forEach((x,i)=>{
    const b=document.createElement('button');b.className='item'
    b.innerHTML=`<span>${(i+1).toString().padStart(2,'0')}</span>${x.name[k]}<small>${x.ref}</small>`
    if(i===at)b.setAttribute('aria-current','step')
    b.onclick=()=>choose(i);piece.append(b)
  })
  const heading=document.createElement('h3')
  heading.textContent=tr('Within the vision','திருக்காட்சியின் ஆழத்தில்')
  piece.append(heading)
  const tour=document.createElement('button')
  tour.className='item visionTour'
  tour.textContent=tr('Ten illustrated moments →','பத்து ஓவியங்களின் வழியே →')
  tour.onclick=()=>menu(0)
  piece.append(tour)
  reflections(piece)
 }
 function reflections(piece,single){
  for(const [id,ref,en,ta] of [
   [0,'4.7','Vasudeva steps into the river with a newborn. When dharma falters, Krishna says, he comes among us. Here the one who shelters the world is carried in a father’s arms.','குழந்தையுடன் ஆற்றில் இறங்குகிறார் வசுதேவர். தர்மம் தளரும்போது தாம் தோன்றுவதாகக் கண்ணன் சொல்கிறார். உலகைக் காப்பவரை இங்கே ஒரு தந்தை சுமந்து செல்கிறார்.'],
   [6,'16.21','A harsh word can travel through a family for years. Krishna names desire, anger and greed as three gates to ruin. Which one can you close before you speak?','ஒரு கொடுஞ்சொல் குடும்பத்தில் பல ஆண்டுகள் எதிரொலிக்கலாம். ஆசை, கோபம், பேராசை ஆகிய மூன்றும் அழிவின் வாயில்கள் என்கிறார் கண்ணன். பேசும் முன் எந்த வாயிலை உன்னால் மூட முடியும்?'],
   [7,'16.2','He sets down the argument long enough to see her thirst. A cup of water is a beginning. If his words have hurt her, what will he say when she has finished drinking?','வாதத்தை நிறுத்தியதும் அவளுடைய தாகம் அவனுக்குத் தெரிகிறது. தண்ணீர் தருவது ஒரு தொடக்கம். தன் சொற்கள் அவளைக் காயப்படுத்தியிருந்தால், அவள் குடித்து முடித்ததும் அவன் என்ன சொல்வான்?'],
   [8,'2.20','The light of a star scatters. Krishna speaks of what does not perish when the body dies. Sit beside someone who grieves. There is time enough for words.','விண்மீனின் ஒளி சிதறுகிறது. உடல் அழிந்தாலும் அழியாத ஆத்மாவைப் பற்றிக் கண்ணன் பேசுகிறார். துயரத்தில் இருப்பவரின் அருகில் அமர்ந்து பார். பேசுவதற்கு நேரம் இருக்கிறது.'],
   [4,'11.15','Arjuna recognises the gods he knows. What astonishes him is where he sees them. Even Brahmā on his lotus is here, within Krishna.','அர்ஜுனனுக்குத் தெரிந்த தேவர்கள்தான். அவர்களைக் காணும் இடமே வியப்பு. தாமரையில் அமர்ந்த பிரம்மனும் கண்ணனின் திருமேனிக்குள் இருக்கிறார்.'],
   [1,'11.13','Arjuna sees the many gathered into one. Even the person he struggles to love has a place in that vision.','பலவும் ஒன்றாகத் திரண்டிருப்பதை அர்ஜுனன் காண்கிறான். அவன் நேசிக்கத் தவிக்கும் ஒருவருக்கும் அந்தக் காட்சியில் இடமுண்டு.'],
   [5,'10.42','Think of all the light in all the worlds. Krishna tells Arjuna that a single part of him sustains this whole universe. What could a pair of eyes ever take in?','எல்லா உலகங்களின் ஒளியையும் நினைத்துப் பார். தம் ஓர் அம்சத்தால் இந்தப் பிரபஞ்சம் முழுவதையும் தாங்குவதாகக் கண்ணன் சொல்கிறார். இரு கண்களால் எவ்வளவு காண முடியும்?'],
   [3,'10.20','The vision comes close enough to hear a heartbeat. When someone you find difficult speaks today, listen for a moment longer. Krishna is there too.','இதயத்துடிப்பு கேட்கும் அளவுக்குக் காட்சி நெருங்குகிறது. இன்று உனக்குப் பிடிக்காதவர் பேசும்போது இன்னும் ஒரு கணம் கேட்டுப் பார். அங்கும் கண்ணன் இருக்கிறார்.'],
   [2,'7.26','A child you may never meet sits beneath your tree. Krishna knows past, present and future. What can you plant today?','நீ சந்திக்காமலே போகக்கூடிய குழந்தை உன் மரத்தின் கீழே அமர்கிறது. கடந்த காலம், நிகழ்காலம், எதிர்காலம் அனைத்தையும் கண்ணன் அறிவார். இன்று நீ எதை நடலாம்?'],
   [9,'18.66','After the words, after the work of repair, you may still be afraid. Bring even that fear to Krishna. What would you like to say to him in your own words?','மன்னிப்புக் கேட்டுத் தவறைத் திருத்திய பின்னும் பயமிருக்கலாம். அந்தப் பயத்தையும் கண்ணனிடம் கொண்டு செல். உன் சொந்த வார்த்தைகளில் அவரிடம் என்ன சொல்ல விரும்புகிறாய்?']
  ]){
   if(single!==undefined&&id!==single)continue
   const text=document.createElement('p'),a=document.createElement('a')
   text.textContent=tr(en,ta);a.textContent=moments[id][0][k]+' ↗'
   a.href='/krishnaverse#gita/'+ref+'/'+(k?'ta':'en');piece.append(a,text)
  }
 }
 async function read(){
  const item=lenses[at],index=at
  open(tr('Gītā ','கீதை ')+item.ref+' · '+item.name[k])
  const v=version,body=$('body')
  body.innerHTML=`<small>${tr('A moment to reflect','ஒரு கணம் சிந்திப்போம்')}</small><p>${item.insight[k]}</p><blockquote>${item.reflection[k]}</blockquote>
    <section id="edition"></section><a href="/krishnaverse#gita/${item.ref}/${k?'ta':'en'}" >${tr('Read in the Gītā','கீதையில் வாசிக்க')} ↗</a>
    <hr><small>${tr('Continue through','தொடர்க')}</small>`
  for(const n of path[index]){
   const b=document.createElement('button')
   b.className='item';b.textContent=lenses[n].name[k]+'　·　'+lenses[n].ref+' →'
   b.onclick=()=>choose(n);body.append(b)
  }
  try{
   const r=await fetch(new URL('../gita.json',import.meta.url))
   if(!r.ok)throw Error()
   const [data,ta]=await Promise.all([r.json(),k?loadTamil():{}]),row=data.rows.find(x=>x.ref===item.ref)
   if(v!==version||!dialog.open)return
   if(!row||row.url!=='https://en.wikisource.org/w/index.php?oldid='+row.rev||!/^\d+$/.test(row.rev))throw Error()
   const ed=$('edition')
   for(const [type,t,lang] of [['h3',tr('Scripture','திருநூல்'),''],['p',row.sa,'sa'],['p',row.en,'en'],['small',data.credit,'en'],['a',tr('Besant · 1922','அன்னி பெசன்ட் · 1922')+' ↗','']]){
    const el=document.createElement(type);el.textContent=t
    if(lang)el.lang=lang
    if(type==='a'){el.href=row.url;el.target='_blank';el.rel='noopener noreferrer'}
    ed.append(el)
    if(lang==='sa'&&k){
     const tamil=document.createElement('p')
     tamil.lang='ta';tamil.textContent=ta[row.ref]||tamilUnavailable
     ed.append(tamil,tamilCredit(row.ref))
    }
   }
  }catch{if(v===version&&$('edition'))$('edition').textContent=tr('Open the reader to see the verse.','செய்யுளைக் காண கீதையைத் திறக்கவும்.')}
 }
 const moments=[
  [['Birth · Gītā 4.7','பிறப்பு · கீதை 4.7'],['Across the Yamunā, a father carries Krishna.','கண்ணனைத் தலையில் சுமந்து யமுனையைக் கடக்கிறார் வசுதேவர்.']],
  [['Present · Gītā 11.13','நிகழ்காலம் · கீதை 11.13'],['Arjuna sees all worlds gathered in Krishna.','கண்ணனின் திருவுருவில் எல்லா உலகங்களையும் காண்கிறான் அர்ஜுனன்.']],
  [['Future · Gītā 7.26','எதிர்காலம் · கீதை 7.26'],['In the shade of a tree you planted, a child hears the Gītā.','நீ நட்ட மரத்தின் நிழலில் ஒரு குழந்தை கீதையைக் கேட்கிறது.']],
  [['Ātman · Gītā 10.20','ஆத்மா · கீதை 10.20'],['Krishna dwells in the heart of every being.','ஒவ்வோர் உயிரின் உள்ளத்திலும் கண்ணன் உறைகிறார்.']],
  [['Devas · Gītā 11.15','தேவர்கள் · கீதை 11.15'],['Arjuna sees the gods together, and Brahmā seated on a lotus.','தேவர்களையும் தாமரையில் அமர்ந்த பிரம்மனையும் ஒன்றாகக் காண்கிறான் அர்ஜுனன்.']],
  [['One light · Gītā 10.42','ஒரே ஒளி · கீதை 10.42'],['Imagine countless universes meeting in one point of light.','எண்ணற்ற அண்டங்கள் ஓர் ஒளிப்புள்ளியில் கூடுவதைக் கற்பனை செய்.']],
  [['Anger · Gītā 16.21','சினம் · கீதை 16.21'],['His fist closes. A cruel word waits on his tongue.','கை இறுகுகிறது. ஒரு கொடுஞ்சொல் நாவின் நுனியில் நிற்கிறது.']],
  [['Compassion · Gītā 16.2','கருணை · கீதை 16.2'],['The same hand opens. He brings her water.','அதே கை திறக்கிறது. அவளுக்குத் தண்ணீர் தருகிறான்.']],
  [['Death · Gītā 2.20','இறப்பு · கீதை 2.20'],['A last breath leaves the body. The Self does not die.','கடைசி மூச்சு உடலை விட்டுப் பிரிகிறது. ஆத்மா அழிவதில்லை.']],
  [['Surrender · Gītā 18.66','சரணாகதி · கீதை 18.66'],['Krishna, I come to you with all I still carry.','கண்ணா, என் சுமைகளோடு உன்னிடம் சரணடைகிறேன்.']]
 ]
 const witnessBox=$('witness')
 let prior=''
 const moment=$('moment')
 moment.onclick=()=>{const cue=stage?.caption();if(flying&&cue)menu(cue.index)}
 function witness(){
  const cue=flying&&stage?stage.caption():null
  const key=cue?cue.index+'-'+k:''
  if(key!==prior){
   prior=key
   const row=moments[cue?.index]
   moment.textContent=row?row[0][k]+' ↗':''
   witnessBox.lastChild.textContent=row?row[1][k]:''
  }
  $('instructions').style.opacity=limit(1-progress*1.8)
  const enabled=!!cue&&cue.opacity>.35&&rest<4.15
  if(moment.disabled===enabled){
   moment.disabled=!enabled
   moment.style.pointerEvents=enabled?'auto':'none'
  }
  witnessBox.style.opacity=cue?cue.opacity*(cue.index===9?limit((4.6-rest)/1.1):1):0
 }
 function gauges(){
  const d=craft.state.throttle
  const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
  text('land',lenses[at].name[k]+' · '+tr('Enter','நுழைக')+' ↗')
  text('thrust',d?((d>0?'▲ ':'▼ ')+Math.abs(d*100).toFixed(0)+'% · '+tr('Brake','நிறுத்து')):tr('Glide','நகர்க'))
 }
 function power(n){
  rest=0;arriving=false;craft.state.throttle=limit(n,-1,1)
  if(!active){active=true;updateButtons();schedule()}
  gauges()
 }
 function land(){
  if(!flying)return
  const destination=Math.round(progress)
  go(destination)
  $('passage').focus({preventScroll:true})
 }
 function helmLabels(){
  $('instructions').textContent=tr('Drag to steer · Tap to land nearby','இழுத்துத் திருப்புங்கள் · தொட்டு நுழையுங்கள்')
  label('reverse',tr('Slow down or reverse','வேகத்தைக் குறை அல்லது பின்னோக்கிச் செல்'))
  label('ahead',tr('Fly faster','வேகமாகப் பற'))
  gauges();witness()
 }
 $('launch').onclick=()=>{
  if(!stage||!prepared||quiet)return
  if(expansive)flightLight=1
  flying=active=manual=expansive=true;auto=roam=false;craft.reset();cam.reset()
  helmLabels()
  power(progress>8.7?-.22:.22);updateButtons();schedule();$('thrust').focus({preventScroll:true})
 }
 $('land').onclick=land
 $('reverse').onclick=()=>power(craft.state.throttle-.22)
 $('ahead').onclick=()=>power(craft.state.throttle+.22)
 let cruise=.22
 $('thrust').onclick=()=>{
  if(craft.state.throttle){cruise=craft.state.throttle;power(0)}
  else power(progress>=8.99?-Math.abs(cruise):progress<=.01?Math.abs(cruise):cruise)
 }
 window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()))
 window.addEventListener('blur',()=>pressed.clear())
 $('immerse').onclick=()=>{
  if(flying){land();return}
  expansive=!expansive
  if(expansive&&auto){auto=false;beginRoam()}
  else if(!expansive&&manual)go(at)
  updateButtons();schedule()
 }
 $('play').onclick=()=>{
  if(active){pause();return}
  active=true
  if(!expansive&&!auto&&!manual){
   auto=true
   if(at===9&&progress===9)go(0,true)
  }
  updateButtons();schedule()
 }
 function beginRoam(){
  orbit=glideStart(progress,progress===9?-1:progress===0?1:dir)
  active=true;auto=false;roam=true;manual=true
 }
 $('guide').onclick=()=>{
  if(auto||roam){
   auto=roam=false;hold=0;updateButtons();return
  }
  if(expansive)beginRoam()
  else{
   active=true
   go(at===9?0:at,true);auto=true
  }
  updateButtons();schedule()
 }
 $('follow').onclick=()=>go(walk.destination[at])
 $('practice').onclick=read;$('passage').onclick=read;$('close').onclick=()=>dialog.close();$('index').onclick=menu
 dialog.onclose=()=>{version++;last=0;schedule()}
 $('moon').onclick=()=>{quiet=!quiet;if(!quiet){active=true;translate()}load()}
 $('tilt').onclick=()=>{if(!active){active=true;updateButtons();schedule()}cam.toggle()}
 $('lang').onclick=()=>{k=1-k;translate();save()}
 $('right').onclick=()=>go(at+1);$('left').onclick=()=>go(at-1)
 // In the open sky a resting finger can leave the camera between two lenses.
 $('travel').oninput=e=>{
  if(flying){
   // A seek is not a command to resume. Keep the chosen cruise for Play.
   if(active)power(0)
   craft.state.v=0;rest=0;arriving=false
  }
  roam=false;auto=false;manual=true;progress=+e.target.value/1000
  if(at!==Math.round(progress)){at=Math.round(progress);translate()}else paint()
  updateButtons();schedule()
 }
 $('travel').onchange=()=>{
  if(flying){save();return}
  if(!active&&!quiet&&!low.matches){
   progress=from=at;manual=false;transit=hold=0
   translate();save();schedule();return
  }
  if(expansive&&!quiet&&!low.matches&&Math.abs(progress-at)>.09){
   manual=true;save();schedule()
  }else go(at)
 }
 $('travel').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();go(e.key==='Home'?0:e.key==='End'?9:at+(e.key==='ArrowRight'?1:-1))
  }
 }
 function zoom(d){cam.set(cam.goal.x,cam.goal.y,cam.goal.zoom+d)}
 $('minus').onclick=()=>zoom(-.18);$('plus').onclick=()=>zoom(.18);$('reset').onclick=cam.reset
 document.addEventListener('keydown',e=>{
   if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return
   if(flying){
    const key=e.key.toLowerCase()
    if(['w','a','s','d'].includes(key)){e.preventDefault();pressed.add(key);return}
    if(key==='escape'||key==='f'){e.preventDefault();land();return}
    if(key==='r')return
    if(key==='arrowup'||key==='arrowdown'){e.preventDefault();power(craft.state.throttle+(key==='arrowup'?.25:-.25));return}
   }
   if(e.key.toLowerCase()==='f'){e.preventDefault();$('immerse').click();return}
   if(e.key.toLowerCase()==='r'&&expansive&&!quiet){e.preventDefault();$('guide').click();return}
   if(e.target===$('travel')&&e.key!=='Escape')return
   if(e.key==='Escape'){if(expansive)$('immerse').click();else location.hash=$('back').hash;return}
   if(e.key===' '&&!e.target.closest('button,a')&&!quiet){e.preventDefault();$('play').click()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(at+(e.key==='ArrowLeft'?-1:1))}
   if(/^\d$/.test(e.key))go((Number(e.key)+9)%10)
   if(e.key==='+'||e.key==='-')zoom(e.key==='+'?.18:-.18)
 })
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#beyond')){const p=parse(location.hash);k=p.k;dialog.close();go(p.at)}})
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&flying){pause();gauges()}else if(!document.hidden)schedule()})
 window.addEventListener('pagehide',e=>{if(e.persisted){pause();return}alive=false;cam.dispose();stage?.dispose()})
 low.addEventListener('change',()=>{if(low.matches)fallback()})
 // Resizing clears the drawing buffer. Repaint before this frame is
 // presented, without ticking the clock or adding a second animation loop.
 new ResizeObserver(()=>{
  if(quiet)framePlate()
  if(!alive||!stage)return
  stage.resize()
  if(!prepared||document.hidden)return
  try{stage.draw(progress,elapsed,cam.view,Math.abs(at-progress),walk.phase,expansive&&readingLight===0,pilotView(),visibleReading(),readingLight)}
  catch{fallback()}
 }).observe($('gl'))
 translate();load()
}
