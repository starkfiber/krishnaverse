import {sectionChooser} from '../sections.mjs?v=17'
import {loadTamil,tamilCredit} from '../gita-edition.mjs?v=17'
import {ages,anchors,sources,questions} from './ages.mjs'
import {events,galacticOrbit,planetSources,planets} from './astro.mjs'
import {total,share,turns,starts,colour,modes,tracks,point,selectEvent,toggle,jump,advance,fromHash,clamp} from './clock.mjs'
import {illumination,stillChakra} from './illumination.mjs'
import {motion} from '../motion.mjs'
const icons={
 prev:'M14 5L7 12L14 19',next:'M10 5L17 12L10 19',back:'M20 12H4M11 5L4 12L11 19',
 play:'M7 4L20 12L7 20Z',pause:'M8 5V19 M16 5V19',
 turn:'M3 12a9 9 0 1 0 3-6l-2 2M4 2v6h6',
 plus:'M12 5V19M5 12H19',minus:'M5 12H19',
 reset:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15 M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 book:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20',
 close:'M5 5L19 19M5 19L19 5',adjust:'M4 7H13M17 7H20M4 17H7M11 17H20 M13 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 tilt:'M8 2L21 7L15 22L2 17Z M9 17L11 18',info:'M12 16V11M12 8V7M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0 -20'
}
const svg=i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>`
const link=(href,txt)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${txt} ↗</a>`
const $=id=>document.getElementById(id)
const num=(n,d=0)=>n.toLocaleString('en-US',{maximumFractionDigits:d})
const scale=[['Four ages','நான்கு யுகங்கள்'],['Milky Way','பால்வீதி'],['Cosmos','பிரபஞ்சம்'],['Planets','கோள்கள்']]
const trackName={universe:['Universe','அண்டம்'],galaxy:['Milky Way','பால்வீதி'],sun:['Sun','சூரியன்'],earth:['Earth','பூமி'],life:['Life','உயிர்'],future:['Future','எதிர்காலம்']}
const unit=(n,k)=>num(n)+(k?' ஆண்டுகள்':' years')
const low=matchMedia('(prefers-reduced-motion: reduce)')
export function start(){
 let {s,k}=fromHash(location.hash)
 let play=!low.matches&&s.mode<=1,still=low.matches,focus=true,follow=false,stage,frame=0,old=0,dirty='',current='',lowered=false,showText=true,showMeaning=true,showSacred=true
 let gold=false,visible=true,version=0
 const tr=(a,b)=>k?b:a
 const name=i=>ages[i].name[k]+tr(' Yuga',' யுகம்')
 const label=(id,t)=>{$(id).setAttribute('aria-label',t);$(id).title=t}
 document.body.innerHTML=`
 <main>
  <header><button id="sectionsButton" class="home kvBrand"><img src="/krishnaverse/lotus.svg" alt=""><span>Krishnaverse</span></button>
  <nav id="scales"></nav>
  <div class="tools"><button id="lang"></button><button id="info">${svg('info')}</button></div></header>
  <section id="observatory">
   <div id="stage">
    <div id="sky" role="img"><div id="static" hidden></div></div>
    <div id="pins" hidden></div>
    <button id="perspective" hidden></button>
    <span id="landmark" hidden></span>
    <button id="orbitNote" hidden></button>
    <div id="zoom"><button id="plus">${svg('plus')}</button><button id="reset">${svg('reset')}</button><button id="minus">${svg('minus')}</button></div>
    <div id="badge"></div><button id="tilt">${svg('tilt')}</button><span id="hint" role="status"></span>
   </div>
   <div id="ages"></div>
   <div id="reader">
     <section id="chapter" aria-live="polite" aria-atomic="true"></section>
     <div id="actions"></div>
   </div>
  </section>
  <footer>
    <div id="readout"><span id="axis"></span><output id="tick" aria-live="off"></output></div>
    <div id="strip"><div id="stems"></div><input type="range" id="range" min="0" max="1000000" step="1" value="0"></div>
    <div id="transport">
    <button id="turn">${svg('turn')}</button><button id="prev">${svg('prev')}</button>
    <button id="play"></button><button id="next">${svg('next')}</button>
    <button id="speed">1×</button><button id="settings">${svg('adjust')}</button>
    </div>
  </footer>
  <dialog aria-labelledby="title"><div class="bar"><h2 id="title"></h2><button id="close">${svg('close')}</button></div><div id="page"></div></dialog>
 </main>`
 const dialog=document.querySelector('dialog')
 const cam=motion($('sky'),schedule,state=>{
  $('tilt').setAttribute('aria-pressed',state==='on')
  $('hint').textContent=state==='missing'?tr('Tilt unavailable · Drag to look around','சாய்வு கிடைக்கவில்லை · இழுத்துப் பாருங்கள்'):state==='wait'?tr('Tilt gently','மெதுவாகச் சாயுங்கள்'):''
 },(x,y)=>{
   if(s.mode===3){
    if(!cameraReady())return pick()
    if(focus)return planetZoom()
    const target=stage.pickPlanet(x,y)
    if(target===8)return solarHistory()
    if(target!==null)visitPlanet(target)
   }else if(s.mode===1){
    if(cameraReady())trackSun()
    else info()
   }else if(!s.mode)aboutAge()
   else sourcesForEvent()
 },{
   allowTurn:()=>cameraReady()&&(!s.mode||s.mode===1&&!follow),
   onRim:(x,y)=>{
    const r=stage.dial(x,y,s.mode===1)?.radius
    return s.mode===1?Math.abs(r-1.48)<.22:r>1.91&&r<2.42
   },
   turn:(x,y)=>{
    const reading=stage?.dial(x,y,s.mode===1)
    if(s.mode<=1&&reading&&reading.radius>.15){s.pos[s.mode]=reading.fraction;pause();sync()}
   }
 })
 function visitPlanet(i){s.planet=i;focus=true;cam.reset();sync(true)}
 function trackSun(){follow=!follow;cam.reset();sync(true)}
 function solarHistory(){
  s.tracks.add('sun');selectEvent(s,'solar-nebula');s.direction=1
  play=!still&&!low.matches;old=0;switchMode(2)
 }
 function cameraReady(){return stage&&!still}
 function open(title,content){
  pause();cam.stop();$('title').textContent=title;$('page').innerHTML=content
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0;$('close').focus({preventScroll:true})
 }
 const eyebrow=t=>`<small>${t}</small>`
 const refLink=ref=>`<a href="/krishnaverse#gita/${ref}/${k?'ta':'en'}">${tr('Read Gītā','கீதை')} ${ref} ↗</a>`
 function aboutAge(){
  const {age}=point(s),a=ages[age]
  open(name(age)+' · '+a.sanskrit,`
   ${illumination(age,k)}
   <h3>${a.quality[k]}</h3><p>${a.story[k]}</p><blockquote>${a.practice[k]}</blockquote>
   ${eyebrow(tr('Traditional calculation','மரபுக் கணக்கு'))}
   <p>${unit(a.years,k)} · ${a.years*100/total}% · ${tr('Dharma','தர்மம்')} ${4-age}/4</p>
   <p>${tr('The Bhāgavatam pictures Dharma as a bull. Each leg is a support for right living. The four ages trace what happens as those supports give way.','பாகவதத்தில் தர்மம் ஒரு காளையின் உருவில் வருகிறது. ஒவ்வொரு காலும் அறவாழ்வின் ஓர் ஆதாரம். அந்த ஆதாரங்கள் தளர்வதை நான்கு யுகங்கள் காட்டுகின்றன.')}</p>
   ${a.refs.map(id=>{const v=anchors[id];return `<hr>${eyebrow(tr('Scripture · Bhagavad Gītā','திருநூல் · பகவத் கீதை')+' '+id)}<p lang="sa" class="verse">${v.sanskrit}</p>
   <p lang="sa-Latn" class="roman">${v.iast}</p><div data-tamil="${id}"></div><h3>${tr('A reading of the verse','செய்யுளின் கருத்து')}</h3><p>${v.meaning[k]}</p>${refLink(id)}`}).join('')}
   <p class="muted">${tr('Readings follow Annie Besant’s fourth edition (1922). The images of everyday life are reflections.','கருத்துரைகள் அன்னி பெசன்ட்டின் நான்காம் பதிப்பை (1922) அடிப்படையாகக் கொண்டவை. அன்றாட வாழ்வின் காட்சிகள் சிந்தனைக்கானவை.')}</p>
   <hr><p>${a.bridge[k]}</p>
   <button id="across" class="primary">${name((age+1)%4)} →</button>
   <button id="basis">${tr('Sources','ஆதாரங்கள்')}</button>`)
  if(k){
   const slots=$('page').querySelectorAll('[data-tamil]')
   loadTamil().then(lines=>{
    for(const slot of slots){
     const ref=slot.dataset.tamil
     if(!slot.isConnected||!lines[ref])continue
     const verse=document.createElement('p')
     verse.lang='ta';verse.textContent=lines[ref]
     slot.append(verse,tamilCredit(ref))
    }
   })
  }
  $('across').onclick=()=>{dialog.close();chooseAge((age+1)%4);$('ages').children[(age+1)%4].focus({preventScroll:true})}
  $('basis').onclick=info
 }
 const cite=e=>[e,...(e.related||[])].map(r=>link(r.url,r.source)).join('<br>')
 function info(){
  open(tr('Sacred Time','புனிதக் காலம்'),`
   ${eyebrow(tr('The wheel · Traditional calculation','சக்கரம் · மரபுக் கணக்கு'))}
   <p>${tr('One turn of the Sudarshana Chakra here represents one Mahāyuga. Draw your finger along its rim to move through the four ages. The wheel is a visual metaphor for return.','இங்கே சுதர்சன சக்கரத்தின் ஒரு சுற்று ஒரு மகாயுகம். அதன் விளிம்பில் விரலை நகர்த்தி நான்கு யுகங்களைக் கடக்கலாம். மீண்டும் தொடங்கும் சுழற்சியின் உருவகம் இந்தச் சக்கரம்.')}</p>
   ${ages.map((a,i)=>`<button data-go="${i}">${name(i)} · ${unit(a.years,k)} · ${4-i}/4 →</button>`).join('')}
   <p>${tr('The Gītā speaks of a thousand yugas in a day of Brahmā and as many in a night. Prabhupāda’s commentary counts a thousand four-age cycles in each. The four feet of Dharma are a traditional symbol.','பிரம்மாவின் பகலும் இரவும் தலா ஆயிரம் யுகங்கள் என்கிறது கீதை. பிரபுபாதரின் உரையில் அவை நான்கு யுகங்கள் சேர்ந்த ஆயிரம் சுழற்சிகள். தர்மத்தின் நான்கு கால்கள் மரபு வழி வரும் குறியீடு.')}</p>
   ${refLink('8.17')} · <a href="#time">${tr('Seven readings','ஏழு வாசிப்புகள்')} →</a>
   <hr>${eyebrow(tr('Science · Comparing durations','அறிவியல் · கால அளவுகளின் ஒப்பீடு'))}
   <p>${tr('One Mahāyuga lasts about '+share.toFixed(3)+'% of the Sun’s orbit around our galaxy. Compare lengths of time without assigning a Yuga to a geological date.','ஒரு மகாயுகத்தின் நீளம், சூரியன் பால்வீதியைச் சுற்ற எடுக்கும் காலத்தில் சுமார் '+share.toFixed(3)+'%. கால அளவுகளை மட்டுமே ஒப்பிடுகிறோம். புவியியல் நிகழ்வுகளுக்கு யுகம் குறிக்கவில்லை.')}</p>
   <p>${tr('The cosmic journey gives each interval equal space. Dates reflect the evidence for each moment. The sky is a model. Planet sizes and orbital distances use separate scales.','அண்டப் பயணத்தில் நிகழ்வுகளுக்கு இடையில் சம இடைவெளி தரப்பட்டுள்ளது. காலம் சான்றுகளின் அடிப்படையில் குறிக்கப்பட்டுள்ளது. வானம் ஓர் உருவகம். கோள்களின் அளவும் தொலைவும் வெவ்வேறு அளவுகோல்களில் அமைந்தவை.')}</p>
   ${sources.map(r=>link(r.url,r.title[k])).join('<br>')}<br>${cite(galacticOrbit)}<br>${Object.values(planetSources).map(cite).join('<br>')}`)
  $('page').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{dialog.close();chooseAge(+b.dataset.go)})
 }
 function settings(){
  const check=(id,title,v)=>`<label><input type="checkbox" id="${id}" ${v?'checked':''}>${title}</label>`
  open(tr('Viewing options','காட்சி அமைப்புகள்'),
   `<button id="rewind" class="primary">${tr('Reset this view','முதலிலிருந்து காண்க')} ↺</button>`+
   check('quiet',tr('Still view · Save power','நிலைக்காட்சி · ஆற்றல் சேமிப்பு'),still)+
   check('gold',tr('Emphasise gold','பொன் நிறத்தை முன்னிறுத்து'),gold)+
   check('notes',tr('Reflections','சிந்தனைகள்'),showMeaning)+
   check('facts',tr('Astronomy notes','வானியல் குறிப்புகள்'),showText)+
   check('tradition',tr('Sacred chronology details','யுகக் கால விவரங்கள்'),showSacred)+
   '<hr>'+eyebrow(tr('Cosmic history · Tracks','அண்டத்தின் வரலாறு · தடங்கள்'))+
   tracks.map(t=>check('t-'+t,trackName[t][k],s.tracks.has(t))).join('')+
   `<button id="today" class="primary">${tr('Go to the present','இன்றைக்குச் செல்க')} →</button>`)
  $('rewind').onclick=()=>{
   dialog.close();pause();s.speed=1;s.direction=1;s.pos[s.mode]=0
   if(s.mode===3){s.planet=2;focus=true}
   cam.reset();sync(true)
  }
  $('quiet').onchange=e=>{still=e.target.checked;load();sync(true)}
  $('gold').onchange=e=>{gold=e.target.checked;sync(true)}
  $('notes').onchange=e=>{showMeaning=e.target.checked;sync(true)}
  $('facts').onchange=e=>{showText=e.target.checked;sync(true)}
  $('tradition').onchange=e=>{showSacred=e.target.checked;sync(true)}
  const locks=()=>tracks.forEach(t=>$('t-'+t).disabled=s.tracks.size===1&&s.tracks.has(t))
  locks()
  for(const t of tracks)$('t-'+t).onchange=()=>{toggle(s,t);locks();sync(true)}
  $('today').onclick=()=>{dialog.close();s.tracks.add('earth');selectEvent(s,'today');switchMode(2)}
 }
 function pick(){
  const {list,e}=point(s),planet=s.mode===3
  open(planet?tr('Eight planets','எட்டு கோள்கள்'):tr('Milestones','காலச் சுவடுகள்'),(planet?planets:list).map((x,i)=>
   `<button class="item" data-i="${i}" aria-pressed="${planet?s.planet===i:e===x}"><span>${planet?x.name[k]:x.title[k]}</span><small>${planet?num(x.au,3)+' AU':x.date[k]}</small></button>`).join(''))
  $('page').querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.i
   if(planet){s.planet=i;focus=true;cam.reset()}else selectEvent(s,list[i].id)
   dialog.close();sync(true)
  })
 }
 function compare(){
  const p=planets[s.planet]
  open(p.name[k],`${eyebrow(tr('Science · Relative diameters','அறிவியல் · விட்ட ஒப்பீடு'))}
   <p>${tr('Every circle uses the same scale. Earth is one unit.','வட்டங்கள் ஒரே அளவுகோலில் வரையப்பட்டுள்ளன. பூமியின் விட்டம் ஓர் அலகு.')}</p>
   ${planets.map((x,i)=>`<button data-planet="${i}" class="compare" aria-pressed="${s.planet===i}"><span>${x.name[k]}</span><i style="--size:${x.diameter/planets[4].diameter*94}px;--planet:#${x.color.toString(16).padStart(6,'0')}"></i>${num(x.diameter/planets[2].diameter,2)}×</button>`).join('')}
   <p>${tr('Motion follows elliptical paths in one plane, starting from the J2000 orbital elements. The sizes and distances in the moving view are compressed. Spin is measured against the stars, independently of the time from noon to noon.','கோள்கள் ஒரே தளத்தில் நீள்வட்டப் பாதைகளில் செல்கின்றன. தொடக்க நிலை J2000 அடிப்படையில் அமைந்தது. இயங்கும் காட்சியில் அளவும் தொலைவும் சுருக்கப்பட்டுள்ளன. சுழற்சிக்கான நேரம் விண்மீன்களைக் கொண்டு அளக்கப்பட்டது. அது சூரிய நாளிலிருந்து வேறுபடும்.')}</p>${Object.values(planetSources).map(cite).join('<br>')}`)
  $('page').querySelectorAll('button').forEach(b=>b.onclick=()=>{s.planet=+b.dataset.planet;dialog.close();focus=true;sync(true)})
 }
 function sourcesForEvent(){
  const {e,age}=point(s)
  const reflection=showMeaning?`<hr>${eyebrow(tr('A moment to reflect','சிந்திக்க ஒரு கணம்'))}<blockquote>${questions[e.id][k]}</blockquote>`:''
  const ageLine=(id,en,ta)=>{
   const origin=events.find(x=>x.id===id)
   const years=e.t-origin.t
   if(years<0||e.t>0)return ''
   const value=years===0?tr('Taking shape','உருவாகிறது'):tr(
    years<1000?'About '+num(years)+' million years':'About '+num(years/1000,2)+' billion years',
    'சுமார் '+num(years/10,1)+' கோடி ஆண்டுகள்')
   return `<dt>${tr(en,ta)}</dt><dd>${value}</dd>`
  }
  const agesHere=ageLine('solar-nebula','Sun','சூரியன்')+ageLine('earth-forms','Earth','பூமி')
  const basis=events.filter(x=>showText&&e.t<=0&&x.t<=e.t&&['solar-nebula','earth-forms'].includes(x.id))
  const links=[e,...(e.related||[]),...basis].filter((r,i,list)=>list.findIndex(l=>l.url===r.url)===i)
    .map(r=>link(r.url,r.source)).join('<br>')
  const clock=agesHere&&showText?`<dl>${agesHere}</dl><small>${tr('Approximate ages from formation','உருவானதிலிருந்து தோராயமான வயது')}</small><br>`:''
  open(e.title[k],eyebrow(e.certainty[k])+`<h3>${e.date[k]}</h3><p>${e.detail[k]}</p>${clock}${links}${reflection}
    <button class="primary" id="return-age">${tr('Return to '+name(age),name(age)+' · திரும்புக')} →</button>`)
  $('return-age').onclick=()=>{dialog.close();switchMode(0);$('ages').children[age].focus({preventScroll:true})}
 }
 function planetZoom(){focus=!focus;cam.reset();sync(true)}
 function switchMode(m){s.mode=m;cam.reset();if(m===2&&point(s).list.length<2)pause();sync(true)}
 function chooseAge(i){pause();s.pos[0]=starts[i];switchMode(0)}
 function position(){
  const {e,age}=point(s)
  const id=[ages[age].id,Math.round(s.pos[1]*100),e.id,s.planet+1][s.mode]
  const url='#chakra/'+modes[s.mode]+'/'+id+'/'+(k?'ta':'en')
  if(location.hash!==url)try{history.replaceState(null,'',url)}catch{/* Keep the wheel usable under Safari history throttling. */}
 }
 function controls(){
  $('play').innerHTML=svg(play?'pause':'play')
  label('play',play?tr('Pause','இடைநிறுத்து'):tr('Play','தொடங்கு'))
  label('turn',s.direction===1?tr('Reverse playback','பின்னோக்கிச் செல்க'):tr('Play forward','முன்னோக்கிச் செல்க'))
  $('turn').setAttribute('aria-pressed',s.direction<0)
  $('speed').textContent=s.speed+'×'
  $('play').disabled=still||s.mode===2&&s.tracks.size===1&&point(s).list.length===1
 }
 function setup(){
  document.documentElement.lang=k?'ta':'en'
  sectionChooser('time',k,()=>{pause();cam.stop()})
  document.title=tr('Sacred Time','புனிதக் காலம்')+' · Krishnaverse'
  $('lang').textContent=tr('தமிழ்','English');$('lang').lang=tr('ta','en')
  for(const [id,en,ta] of [
   ['plus','Zoom in','பெரிதாக்கு'],['minus','Zoom out','சிறிதாக்கு'],['reset','Centre view','நடுவில் அமை'],
   ['info','About Sacred Time','புனிதக் காலம் பற்றி'],['prev','Previous','முந்தையது'],['next','Next','அடுத்தது'],
   ['settings','Viewing options','காட்சி அமைப்புகள்'],['speed','Change speed','வேகத்தை மாற்று'],['tilt','Look around by tilting','சாய்த்துப் பாருங்கள்'],
   ['close','Close','மூடு'],['ages','The four ages','நான்கு யுகங்கள்'],['scales','Scale','கால அளவு']
  ])label(id,tr(en,ta))
  $('pins').innerHTML=ages.map((a,i)=>`<button aria-label="${name(i)}" style="--age:${colour[i]}"><span>${['I','II','III','IV'][i]}</span></button>`).join('')
  Array.from($('pins').children).forEach((b,i)=>b.onclick=()=>chooseAge(i))
  $('scales').innerHTML=scale.map((x,i)=>`<button data-m="${i}">${x[k]}</button>`).join('')

  Array.from($('scales').children).forEach((b,i)=>b.onclick=()=>switchMode(i))

  sync(true)
 }
 function waypoints(){
  const row=$('ages'),mode=s.mode
  const key=[mode,k,...s.tracks].join('.')
  if(row.dataset.set===key)return
  row.dataset.set=key;delete row.dataset.quarter
  label('ages',scale[mode][k])
  if(mode===3){
   row.replaceChildren(...planets.map((planet,i)=>{
    const b=document.createElement('button')
    b.style.setProperty('--age','#ffddaa')
    b.style.setProperty('--body','#'+planet.color.toString(16).padStart(6,'0'))
    b.textContent=planet.name[k]
    b.onclick=()=>visitPlanet(i)
    return b
   }))
   return
  }
  const stops=mode===2?['big-bang','solar-nebula','earth-forms','today']:[]
  row.replaceChildren(...ages.map((a,i)=>{
   const b=document.createElement('button'),title=document.createElement('span'),detail=document.createElement('small')
   b.style.setProperty('--age',colour[i]);b.dataset.j=i
   title.textContent=[a.name[k],(25*i)+'%',[tr('Origins','தோற்றம்'),tr('Sun','சூரியன்'),tr('Earth','பூமி'),tr('Today','இன்று')][i],tr('Day ','நாள் ')+Math.round(i*365.25/4)][mode]
   detail.textContent=mode===0?num(a.years):mode===1?(k?num(23*i/4,2)+' கோடி':num(230*i/4,1)+' million yr'):mode===2?[tr('13.8 bn yr','1380 கோடி'),tr('4.6 bn yr','460 கோடி'),tr('4.54 bn yr','454 கோடி'),tr('Present','இப்போது')][i]:num(i*25)+'%'
   b.append(title,detail)
   b.onclick=()=>{
    if(!mode){chooseAge(i);return}
    pause()
    if(mode===2){
     const target=events.find(x=>x.id===stops[i])
     s.tracks.add(target.track);selectEvent(s,target.id)
    }else s.pos[mode]=i/4
    sync(true)
   }
   return b
  }))
 }
 function paint(q){
  waypoints()
  document.body.classList.toggle('still',still)
  const {age,e,list,i,u}=q,m=s.mode,a=ages[age],p=planets[s.planet]
  const action=(text,fn,primary=false)=>{
   const b=document.createElement('button')
   b.textContent=text;b.onclick=fn
   if(primary)b.className='primary'
   $('actions').append(b)
  }
  $('actions').replaceChildren()
  const hh=(small,title,sub)=>eyebrow(small)+`<h1>${title}</h1><div class="sub">${sub}</div>`
  const text=t=>`<p>${t}</p>`
  const aside=t=>showMeaning?`<blockquote>${t}</blockquote>`:''
  let h,badge
  if(!m){
   h=hh(tr('Sudarshana Chakra','சுதர்சன சக்கரம்')+'　/　0'+(age+1),name(age),unit(a.years,k)+' · '+a.path[k])
   h+=text(a.teaching[k])
   if(showSacred)h+=`<div class="dharma"><span aria-hidden="true">${'◆ '.repeat(4-age)+'◇ '.repeat(age)}</span> ${tr('Dharma','தர்மம்')} ${4-age}/4</div>`
   h+=aside('<span id="thought">'+a.invitation[k]+'</span>')
   $('stage').dataset.age=age
   action(tr('Enter this age','இந்த யுகத்தை அறிக')+' →',aboutAge,true)
   action(tr('Gītā ','கீதை ')+a.reading+' ↗',()=>{location.href='/krishnaverse#gita/'+a.reading+'/'+(k?'ta':'en')})
   badge=s.direction>0?tr('↻ Clockwise','↻ வலஞ்சுழி'):tr('↺ Reverse','↺ இடஞ்சுழி')
  }else if(m===1){
   h=hh(tr('Science　/　The Milky Way','அறிவியல்　/　பால்வீதி'),tr('A year of the Sun','சூரியனின் ஓராண்டு'),tr('One orbit · about 230 million years','ஒரு சுற்று · சுமார் 23 கோடி ஆண்டுகள்'))
   if(showText)h+=text(tr('Find the gold light on the ring. It carries Earth and all her neighbours around the heart of the Milky Way. Our Sun travels in the Orion Spur at about 828,000 km/h.','வளையத்தில் ஒளிரும் பொன்னிறச் சுடரைக் காணுங்கள். சூரியன் பூமியையும் பிற கோள்களையும் தன்னுடன் அழைத்துச் செல்கிறது. பால்வீதியின் ஓரையன் கிளையில் அதன் வேகம் மணிக்கு சுமார் 8,28,000 கி.மீ.'))
   if(showSacred)h+=`<div class="sub">≈ ${turns.toFixed(2)} ${tr('Mahāyugas in one orbit','மகாயுகங்கள் ஒரு சுற்றில்')}</div>`
   if(showSacred)h+=text(tr('One Mahāyuga takes '+share.toFixed(3)+'% of this time.','ஒரு மகாயுகம் இந்தக் காலத்தில் '+share.toFixed(3)+'% ஆகும்.'))
   action(tr('The Sun’s story','சூரியனின் கதை')+' →',solarHistory,true)
   action(tr('Compare','ஒப்பிடுக'),info)
   badge=follow?tr('Travelling with the Sun','சூரியனுடன் பயணம்'):tr('Drag the gold orbit','பொன் வளையத்தை இழுக்கவும்')
  }else if(m===2){
   h=hh(tr('Science','அறிவியல்')+'　/　'+trackName[e.track][k],e.title[k],e.date[k])
   if(showText)h+=text(e.detail[k])+`<div class="muted">${e.certainty[k]}</div>`
   if(list[i+(s.direction<0?-1:1)])h+='<div class="interval">'+tr('Next · ','அடுத்து · ')+list[s.direction<0?i-1:i+1].title[k]+(s.direction<0?' ←':' →')+'</div>'
   if(e.id==='white-dwarf')h+=aside(questions[e.id][k])
   action(tr('Milestones','நிகழ்வுகள்')+'　'+(i+1)+' / '+list.length,pick,true)
   action((showMeaning?tr('Evidence & reflection','சான்றும் சிந்தனையும்'):tr('Evidence','சான்றுகள்'))+' ↗',sourcesForEvent)
   badge=tr('Illustrated history','வரலாற்றின் காட்சி')
  }else{
   const back=p.spin<0,day=tr(' days',' நாட்கள்')
   h=hh(tr('Science　/　Planet ','அறிவியல்　/　கோள் ')+(s.planet+1),p.name[k],num(p.au,3)+' AU　·　'+num(p.diameter)+' km')
   if(showText)h+=text(p.note[k])+`<dl>${[
    [tr('Sidereal spin','விண்மீன் சுழற்சி'),num(Math.abs(p.spin),2)+tr(' h',' மணி')+' · '+(back?tr('retrograde','எதிர்த்திசை'):tr('prograde','நேர்த்திசை'))],
    [tr('Orbit','சுற்று'),num(p.orbit,2)+day+' · '+tr('prograde','நேர்த்திசை')],
    [tr('Axial tilt','அச்சுச் சாய்வு'),p.tilt+'°']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`
   action(tr('Choose planet','கோளைத் தேர்க'),pick,true)
   if(!still)action(focus?tr('Orbits','சுற்றுப்பாதை'):tr('Close up','அருகில்'),planetZoom)
   action(tr('Compare','ஒப்பிடுக'),compare)
   badge=focus?tr('Drag to turn','இழுத்துச் சுழற்றவும்'):tr('Tap a planet · Sizes and distances compressed','கோளைத் தொடவும் · சுருக்கிய அளவும் தொலைவும்')
  }
  $('chapter').innerHTML=h
  if(!still&&!low.matches&&$('chapter').animate)$('chapter').animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
  $('sky').ariaLabel=badge+' · '+$('chapter').querySelector('h1').textContent
  $('badge').textContent=badge
  $('badge').hidden=still
  $('orbitNote').hidden=!!m||!showText
  $('pins').hidden=!!m||!cameraReady()
  Array.from($('pins').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===age))
  if(still){
   const tone=m===3?'#'+p.color.toString(16).padStart(6,'0'):colour[age]
   $('static').style.setProperty('--tint',tone)
   $('static').innerHTML=!m?stillChakra(age,gold):`<div class="seal" data-scale="${m}"><div>${[a.sanskrit,'✧',trackName[e.track][k],p.name[k]][m]}</div></div>`
  }
  $('stage').dataset.mode=m
  const view=$('perspective')
  view.hidden=!cameraReady()||m!==1&&m!==3
  view.textContent=m===1?(follow?tr('Whole galaxy','முழுப் பால்வீதி'):tr('Follow the Sun','சூரியனைத் தொடர்க')):
    (focus?tr('All orbits','சுற்றுப்பாதைகள்'):tr('Close up','அருகில்'))
  view.onclick=m===1?trackSun:planetZoom
  $('landmark').hidden=true
  $('landmark').textContent=m===1?tr('Sun','சூரியன்'):p.name[k]
  document.documentElement.style.setProperty('--accent',!m?colour[age]:'#f1cb94')
  delete $('ages').dataset.quarter
  const here=m===2?['big-bang','solar-nebula','earth-forms','today'].indexOf(e.id):!m?age:m===3?s.planet:-1
  for(const [id,choice] of [['scales',m],['ages',here]])Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',choice===j))
  $('axis').textContent=[tr('Mahāyuga · 4,320,000 years','மகாயுகம் · 43,20,000 ஆண்டுகள்'),tr('Galactic orbit · 230 million years','பால்வீதி · 23 கோடி ஆண்டுகள்'),tr('Milestones · variable scale','நிகழ்வுகள் · மாறும் அளவு'),tr('One Earth year','ஒரு பூமி ஆண்டு')][m]
  label('range',$('axis').textContent)
  $('stems').innerHTML=(m===2?list.map((x,j)=>j/Math.max(1,list.length-1)):m===0?starts:[0,.25,.5,.75,1]).map(v=>`<i style="left:${v*100}%"></i>`).join('')
  $('range').disabled=m===2&&list.length===1
  $('range').max=String([total,230000000,Math.max(1,list.length-1)*100000,365250][m])
  $('range').step='1'
  $('range').ariaDescription=tr('Use the previous and next controls to step through milestones.','நிகழ்வுகளைத் தேர்ந்தெடுக்க முந்தையது, அடுத்தது பொத்தான்களைப் பயன்படுத்தவும்.')
  controls();position()
 }
 function sync(force=false){
  const q=point(s),key=[s.mode,q.age,q.i,s.planet,k,focus,still,s.direction].join('/')
  if(force||dirty!==key){dirty=key;paint(q)}
  const {p,days,myr}=q
  if(s.mode===1){
   const row=$('ages'),quarter=Math.min(3,Math.floor(p*4))
   if(row.dataset.quarter!==String(quarter)||force){
    row.dataset.quarter=quarter
    Array.from(row.children).forEach((b,i)=>b.setAttribute('aria-pressed',quarter===i))
   }
  }
  if(!s.mode&&showMeaning){
   const i=q.age,edge=(p-starts[i])/((starts[i+1]??1)-starts[i])
   const line=ages[i][edge>.76?'bridge':'invitation'][k]
   const thought=$('thought')
   if(thought&&thought.textContent!==line){
    thought.textContent=line
    if(!still&&!low.matches)thought.animate([{opacity:.3},{opacity:1}],{duration:520})
   }
  }
  if(!s.mode&&showText){
   const label=tr('Galactic orbit','பால்வீதிச் சுற்று')+' ≈ '+(p*share).toFixed(2)+'%'
   if($('orbitNote').textContent!==label)$('orbitNote').textContent=label
  }
  const t=[()=>unit(p*total,k),()=>tr(num(p*230,2)+' million years',num(p*23,2)+' கோடி ஆண்டுகள்')+' · '+num(p*100,2)+'%',
   ()=>Math.abs(myr)<1e-8?tr('Today','இன்று'):tr('≈ '+num(Math.abs(myr),Math.abs(myr)<1?4:2)+' Myr '+(myr<0?'ago':'ahead'),'≈ '+num(Math.abs(myr)*10,2)+' இலட்சம் ஆண்டுகள் '+(myr<0?'முன்':'பின்')),
   ()=>tr('Day ','நாள் ')+num(days,2)][s.mode]()
  if(t!==current){current=t;$('tick').textContent=t;$('range').setAttribute('aria-valuetext',t)}
  $('range').value=Math.round(p*Number($('range').max))
  $('strip').style.setProperty('--fill',p*100+'%')
  $('zoom').hidden=$('tilt').hidden=!cameraReady()
  if(still)$('static').style.setProperty('--dial',p*360+'deg')
  schedule()
 }
 function pause(){play=false;old=0;controls();position();schedule()}
 function run(){
  if(still)return
  if(play){pause();return}
  if(s.pos[s.mode]===(s.direction>0?1:0))s.pos[s.mode]=s.direction>0?0:1
  play=true;old=0;controls();schedule()
 }
 let frames=0,elapsed=0,bad=0,resizePending=false
 function schedule(){if(!frame&&stage&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  const dt=old?Math.min(.12,(now-old)/1000):0
  old=now
  if(!stage||!visible||document.hidden){frame=0;return}
  if(play){
   if(!advance(s,dt))pause()
   sync()
   if(dt>0){frames++;elapsed+=dt;bad+=dt>.045?1:0}
   if(frames===90){
    if(bad>28&&!lowered){stage.lower();lowered=true}
    const report=$('fps')
    if(report)report.textContent=num(frames/elapsed,1)+' fps · '+stage.stats().calls+' draws'
    frames=0;elapsed=0;bad=0
   }
  }
  // Resizing clears WebGL pixels. Resize and present in the same frame,
  // even when the clock is stopped or returning from a background tab.
  if(resizePending){stage.resize();resizePending=false}
  const moving=cam.step(dt||.016,low.matches)
  const animating=stage.draw({...point(s),...s,focus,gold,follow},cam.view,now,low.matches)
  if(s.mode===1||s.mode===3&&!focus){
   const tag=$('landmark'),[x,y]=stage.landmark(s.mode===1?-1:s.planet)
   tag.hidden=x<9||x>91||y<5||y>94
   tag.style.left=x+'%';tag.style.top=y+'%'
   tag.classList.toggle('below',y<24)
  }
  if(!s.mode)for(let i=0;i<4;i++){
   const [x,y]=stage.pin(i),b=$('pins').children[i]
   if(!b)continue
   const pos=x.toFixed(2)+'/'+y.toFixed(2)
   if(b.dataset.pos===pos)continue
   b.dataset.pos=pos
   b.hidden=x<3||x>97||y<4||y>96
   b.style.left=x+'%';b.style.top=y+'%'
  }
  frame=0
  if(moving||play||animating)schedule();else old=0
 }
 function fallback(){
  version++;cancelAnimationFrame(frame);frame=0
  stage?.dispose();stage=null;still=true;play=false;cam.stop()
  if($('fps'))$('fps').textContent=''
  $('static').hidden=false;sync(true)
 }
 async function load(){
   if(still){fallback();return}
   const token=++version
   try{
    const mod=await import('./sky.mjs')
    if(token!==version)return
    stage=mod.createStage($('sky'),e=>{e.preventDefault();fallback()})
    $('static').hidden=true;sync(true)
   }catch(error){console.error(error);fallback()}
 }
 if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('review')){
  const meter=document.createElement('small');meter.id='fps';$('stage').append(meter)
 }
 $('range').oninput=e=>{pause();s.pos[s.mode]=+e.target.value/+e.target.max;sync()}
 // A tap near a marker selects its exact stop. A drag can still reach every in-between time.
 let startX=null,moved=false
 const slider=$('range')
 slider.addEventListener('pointerdown',e=>{startX=e.clientX;moved=false})
 slider.addEventListener('pointermove',e=>{if(startX!==null&&Math.abs(e.clientX-startX)>4)moved=true})
 slider.addEventListener('pointercancel',()=>{startX=null})
 slider.addEventListener('pointerup',e=>{
  if(startX!==null&&!moved&&(s.mode===2||s.mode===0)){
   const rect=slider.getBoundingClientRect(),w=rect.width-14
   const n=point(s).list.length-1
   const choices=s.mode===0?starts:n>0?Array.from({length:n+1},(_,j)=>j/n):[0]
   const d=x=>Math.abs(e.clientX-rect.left-7-x*w)
   const hit=choices.reduce((x,y)=>d(x)<d(y)?x:y)
   if(d(hit)<10){pause();s.pos[s.mode]=hit;sync(true)}
  }
  startX=null
 })
 slider.onchange=position
 slider.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const d={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,PageDown:-1,PageUp:1}[e.key]
  if(!d&&e.key!=='Home'&&e.key!=='End')return
  e.preventDefault();pause()
  if(!d)s.pos[s.mode]=e.key==='Home'?0:1
  else if(s.mode===2&&!e.shiftKey)jump(s,d)
  else {
   const amount=e.shiftKey?1:e.key.startsWith('Page')?+slider.max*.1:[10000,1000000,1,1000][s.mode]
   s.pos[s.mode]=clamp(s.pos[s.mode]+amount*d/(+slider.max))
  }
  sync();position()
 }
 $('orbitNote').onclick=()=>{
  const ageSpan=unit(s.pos[0]*total,k),percent=num(s.pos[0]*share,4)+'%'
  open(tr('A turn around the Milky Way','பால்வீதியில் ஒரு சுற்று'),`
   ${eyebrow(tr('Time on the wheel','சக்கரத்தில் கடந்த காலம்'))}
   <h3>${ageSpan}</h3>
   <p>${tr('In that time, the Sun would travel about '+percent+' of its way around the Milky Way.','அந்தக் காலத்தில் சூரியன் பால்வீதியைச் சுற்றி வரும் பாதையில் சுமார் '+percent+' கடந்திருக்கும்.')}</p>
   <p>${tr('One orbit takes about 230 million years. In that span the wheel could turn '+turns.toFixed(2)+' times.','ஒரு சுற்றுக்கு சுமார் 23 கோடி ஆண்டுகள் ஆகும். அதற்குள் இந்தச் சக்கரம் '+turns.toFixed(2)+' முறை சுழலும்.')}</p>
   <button id="visitGalaxy" class="primary">${tr('See the Milky Way','பால்வீதியைக் காண்க')} →</button>
   <hr>${cite(galacticOrbit)}`)
  $('visitGalaxy').onclick=()=>{dialog.close();switchMode(1)}
 }
 $('play').onclick=run
 $('turn').onclick=()=>{s.direction*=-1;sync(true)}
 $('speed').onclick=()=>{const v=[.1,.5,1,2,5,20];s.speed=v[(v.indexOf(s.speed)+1)%v.length];controls()}
 for(const [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{pause();jump(s,d);sync(true)}
 $('lang').onclick=()=>{k=1-k;setup()}
 $('close').onclick=()=>dialog.close()
 $('settings').onclick=settings;$('info').onclick=info
 $('tilt').onclick=cam.toggle;$('reset').onclick=()=>{follow=false;cam.reset();sync(true)}
 const zoom=n=>cam.set(cam.goal.x,cam.goal.y,cam.goal.zoom+n)
 $('plus').onclick=()=>zoom(.22);$('minus').onclick=()=>zoom(-.22)
 document.addEventListener('keydown',e=>{
   if(dialog.open||e.metaKey||e.ctrlKey||e.altKey||e.target===$('range'))return
   if(e.key==='Escape')location.hash='explore'
   else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();run()}
   else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pause();jump(s,e.key==='ArrowRight'?1:-1);sync(true)}
   else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?.22:-.22)
   else if(e.key==='0')cam.reset()
 })
 low.addEventListener('change',()=>{if(low.matches)fallback()})
 new ResizeObserver(()=>{resizePending=true;schedule()}).observe($('sky'))
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;old=0;schedule()}).observe($('sky'))
 document.addEventListener('visibilitychange',()=>{old=0;resizePending=true;schedule()})
 window.addEventListener('pageshow',()=>{old=0;resizePending=true;schedule()})
 window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#chakra'))return;({s,k}=fromHash(location.hash));play=false;dialog.close();setup()})
 window.addEventListener('pagehide',e=>{if(e.persisted){pause();return}cam.dispose();stage?.dispose()})
 setup();load()
}
