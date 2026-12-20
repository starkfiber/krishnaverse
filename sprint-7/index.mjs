import {loadTamil,tamilCredit,tamilUnavailable} from '../gita-edition.mjs?v=17'
import {sectionChooser} from '../sections.mjs?v=17'
import {motion} from '../motion.mjs'
import {createClock,qualityTier} from './playback.mjs'
import {beats,source,duration,reflection,speakerFor} from './story.mjs'
import {clamp,beatAt,span,timecode,route,slide,poses} from './sequence.mjs'

const paths={
  play:'M7 4L20 12L7 20Z', pause:'M8 5V19 M16 5V19',
  previous:'M6 5V19 M18 5L9 12L18 19', next:'M18 5V19 M6 5L15 12L6 19',
  replay:'M4 10A8 8 0 1 1 5 17M4 4V10H10', back:'M21 12H3M10 5L3 12L10 19',
  tilt:'M8 2L21 7L15 22L2 17Z M9 17L11 18',
  quiet:'M20 14A9 9 0 0 1 10 3A9 9 0 1 0 20 14Z',
  close:'M5 5L19 19M19 5L5 19', list:'M3 6H6 M10 6H21 M3 12H6 M10 12H21 M3 18H6 M10 18H21',
  book:'M12 7Q7 3 2 5V18Q7 16 12 20Q17 16 22 18V5Q17 3 12 7V20',
  arrow:'M3 12H21M14 5L21 12L14 19'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
const image=k=>new URL('./art/'+['dawn','sight','return'][k]+'.webp',import.meta.url).href
const make=(type,value,lang)=>{
  const el=document.createElement(type)
  el.textContent=value
  if(lang)el.lang=lang
  return el
}
const loadStyle=()=>new Promise((resolve,reject)=>{
  const s=document.createElement('link')
  s.rel='stylesheet';s.href=new URL('./style.css?v=9',import.meta.url).href
  s.onload=resolve;s.onerror=reject;document.head.append(s)
})

export async function openStory(){
 const old=document.querySelector('link[rel="stylesheet"]')
 await loadStyle()
 old?.remove()
 const first=route(location.hash)||{index:0}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 const review=local&&new URLSearchParams(location.search).has('review')
 let lang=first.lang
 if(!lang)try{lang=localStorage.getItem('kv7.language')}catch{}
 let k=Number(lang==='ta'), quiet=reduced.matches, at=beats[first.index].start, playing=false
 const clock=createClock(frame)
 let visible=true, alive=true, loading=0, stage=null
 let lastBeat=-1, lastSecond=-1, lastStill=-1, dialogVersion=0, failed=false
 let dx=0,dy=0,scale=1, take=0,peak=0,calls=0,frames=0,ready=0,slow=0
 const gaps=[],owner=new AbortController(),$=id=>document.getElementById(id)
 const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:owner.signal})
 const tr=(en,ta)=>k?ta:en
 const label=(name,value)=>{$(name).ariaLabel=value;$(name).title=value}
 document.body.innerHTML=`
  <main>
   <div id="field" role="img"><img id="still" alt=""><div id="set"></div></div>
   <nav>
    <div class="kvTrail"><a href="/krishnaverse#explore" id="exit">${icon('back')}</a>
    <button id="sectionsButton" class="kvBrand"><img src="/krishnaverse/lotus.svg" alt=""><span>Krishnaverse</span></button></div>
    <div class="navtools">
     <button id="lang"></button>
     <button id="tilt" aria-pressed="false">${icon('tilt')}</button>
     <button id="quiet">${icon('quiet')}<span id="quietName"></span></button>
     <button id="chapters">${icon('list')}<span id="chapterName"></span></button>
    </div>
   </nav>
   <div id="tiltStatus" role="status"></div>
   <section id="story">
    <div id="words" aria-live="polite" aria-atomic="true">
     <button id="verse">${icon('book')}<span></span></button>
     <h1></h1>
     <p id="line"></p>
    </div>
    <div id="actions">
     <a id="beyond" href="#beyond/space/en"></a>
     <button id="skip"><span></span>${icon('arrow')}</button>
     <button id="reflect" hidden><span></span>${icon('arrow')}</button>
    </div>
    <div id="track"><div id="rail"></div><input type="range" min="0" max="75" step="1" id="seek"></div>
    <div id="controls">
     <div id="buttons">
      <button id="previous">${icon('previous')}</button><button id="play"></button><button id="next">${icon('next')}</button>
     </div>
     <div id="time"></div><button id="index"><span id="num"></span><span id="name"></span></button>
    </div>
   </section>
   <dialog aria-labelledby="heading">
    <header><h2 id="heading"></h2><button id="close">${icon('close')}</button></header>
    <div id="contents"></div>
   </dialog>
  </main>`
 const dialog=document.querySelector('dialog'),field=$('field'),media=$('still'),seek=$('seek')
 let cameraFrame=0,previous=0,timer=0,departing=false
 const camera=motion(field,queueLook,state=>{
  clearTimeout(timer)
  $('tilt').setAttribute('aria-pressed',state==='on')
  $('tiltStatus').textContent=state==='missing'?tr('Drag to look around','இழுத்துப் பாருங்கள்'):state==='wait'?tr('Tilt your phone gently','கைபேசியை மெதுவாகச் சாயுங்கள்'):state==='on'?tr('Tilt on','சாய்வு இயக்கப்பட்டது'):''
  timer=setTimeout(()=>{$('tiltStatus').textContent=''},2600)
 },null,{hover:()=>playing&&!quiet&&!departing})
 function queueLook(){
  if(alive&&stage&&!document.hidden&&!playing&&!departing&&!cameraFrame)cameraFrame=requestAnimationFrame(look)
 }
 function look(now){
  cameraFrame=0
  if(!stage||document.hidden||departing||dialog.open||!alive)return
  const moved=camera.step(Math.min(.08,(now-previous)/1000)||.016,reduced.matches)
  previous=now
  dx=camera.view.x*.52;dy=camera.view.y*.22;scale=clamp(1+(camera.view.zoom-1)*.32,1,1.22)
  stage.adjust(dx,dy,scale,!playing)
  if(moved)queueLook()
 }
 const rail=$('rail')
 for(const b of beats.slice(1)){
   const dot=document.createElement('i');dot.style.left=(b.start/duration*100)+'%';rail.append(dot)
 }
 const caption=()=>beats[beatAt(at)]
 const title=()=>tr('The Gift of Sight','தெய்வீகப் பார்வை')
 function controls(){
  const end=at===duration
  $('play').innerHTML=icon(playing?'pause':end?'replay':'play')
  $('play').dataset.playing=playing
  label('play',playing?tr('Pause','இடைநிறுத்து'):end?tr('Replay','மீண்டும் காண்க'):tr('Play','தொடங்கு'))
  $('previous').disabled=at===0
  $('next').disabled=end
 }
 function update(force=false){
  const i=beatAt(at),b=beats[i], end=at===duration
  if(force||lastBeat!==i){
   lastBeat=i
   document.querySelector('h1').textContent=b.title[k]
   $('line').textContent=b.line[k]
   field.ariaLabel=b.description[k]
   $('num').textContent='0'+(i+1)+' / 08'
   $('verse').querySelector('span').textContent=tr('Bhagavad Gītā','பகவத் கீதை')+'   '+span(b.refs)
   $('beyond').textContent=tr('Fly into the vision','காட்சிக்குள் பறக்க')+' ↗'
   $('beyond').href='#beyond/space/'+(k?'ta':'en')+'/from/'+b.id
   $('beyond').hidden=i>5
   $('skip').hidden=i>=6;$('reflect').hidden=i<6
   document.title=title()+' · '+b.title[k]
   if(!force)address()
  }
  const j=slide(quiet?poses[i]:at)
  if(j!==lastStill){
   lastStill=j
   media.src=image(j)
  }
  const tick=Math.floor(at)
  if(force||lastSecond!==tick){
   lastSecond=tick
   $('time').textContent=timecode(tick)+' / 1:15'
   seek.value=tick;seek.setAttribute('aria-valuetext',timecode(tick)+' · '+b.title[k])
   $('previous').disabled=at===0;$('next').disabled=end
  }
  rail.style.setProperty('--done',(at/duration*100)+'%')
 }
 function translate(){
  document.documentElement.lang=k?'ta':'en'
  $('lang').textContent=tr('தமிழ்','English');$('lang').lang=tr('ta','en')
  $('quietName').textContent=tr('Still','நிலைக்காட்சி')
  $('chapterName').textContent=tr('Scenes','காட்சிகள்')
  $('quiet').setAttribute('aria-pressed',quiet)
  $('tilt').hidden=quiet||!stage
  label('tilt',tr('Use phone tilt','கைபேசியைச் சாய்க்க'))
  $('name').textContent=title()
  $('skip').querySelector('span').textContent=tr('Return to Krishna','கண்ணனிடம் திரும்புக')
  $('reflect').querySelector('span').textContent=tr('Reflect','சிந்திக்க')
  label('seek',tr('Story position','காட்சி நேரம்'))
  label('exit',tr('Back to the Lotus','தாமரைக்குத் திரும்புக'))
  $('exit').href='/krishnaverse#gita/'+(k?'ta':'en')
  sectionChooser('gift',k,()=>{pause();camera.stop()})
  label('previous',tr('Previous scene','முந்தைய காட்சி'))
  label('next',tr('Next scene','அடுத்த காட்சி'))
  label('chapters',tr('Scenes','காட்சிகள்'))
  label('quiet',tr('Still pictures','நிலைக்காட்சிகள்'))
  label('close',tr('Close','மூடு'))
  label('index',tr('All scenes','எல்லாக் காட்சிகளும்'))
  controls();update(true)
 }
 let sample=0
 function frame(gap){
  if(!playing||!alive)return
  if(document.hidden||!visible){pause();return}
  at=Math.min(duration,at+gap/1000)
  if(stage&&gap>0){
   look(performance.now())
   if(review&&gaps.length<5400)gaps.push(gap)
   if(gap>38)slow++
   if(++sample===60){
    const choice=qualityTier(slow,stage.metrics().quality)
    slow=sample=0
    if(choice==='reduce')stage.levelDown()
    if(choice==='still')stage.levelDown()
   }
  }
  draw()
  if(at>=duration)pause()
 }
 function draw(){
  update()
  if(!stage)return
  try{
   stage.render(at)
   if(!review)return
   const measure=stage.metrics()
   peak=Math.max(peak,measure.calls);calls+=measure.calls;frames++
  }catch{noGL()}
 }
 function pause(){
  clock.pause();playing=false;controls()
 }
 function play(){
  if(!alive||!visible||document.hidden||dialog.open)return
  if(at>=duration){adjust(0,0,1);jump(0)}
  if(!playing){playing=true;controls();clock.start(!quiet)}
 }
 function address(){
  if(!alive||!route(location.hash))return
  history.replaceState(null,'','#darshan/'+caption().id+'/'+(k?'ta':'en'))
 }
 function soften(to){
  if(!stage||quiet||reduced.matches||Math.abs(at-to)<.65)return
  stage.dissolve()
  $('words').animate?.([{opacity:0},{opacity:1}],{duration:700,easing:'ease-in-out'})
 }
 function jump(to,blend=true){
  pause()
  if(blend)soften(to)
  at=clamp(to,0,duration);controls();draw();address()
 }
 function move(dir){
  const next=beatAt(at)+dir
  jump(next>=beats.length?duration:beats[Math.max(0,next)].start)
 }
 function noGL(){
  failed=true;changeStyle(true)
 }
 function removeStage(){
  loading++
  cancelAnimationFrame(cameraFrame);cameraFrame=0
  stage?.dispose();stage=null;$('tilt').hidden=true
  media.hidden=false
 }
 async function mount(){
  if(quiet||!alive||stage)return
  const token=++loading
  try{
   const module=await import('./scene.mjs?v=17')
   if(token!==loading)return
   const next=await module.create($('set'),noGL)
   if(token!==loading){next.dispose();return}
   stage=next;stage.mount();draw()
   if(stage){$('tilt').hidden=false;media.hidden=true;ready=Math.round(performance.now());failed=false}
  }catch{if(token===loading)noGL()}
 }
 function changeStyle(value){
  pause();camera.stop();camera.reset();quiet=value;removeStage();dx=dy=0;scale=1;slow=sample=0
  translate()
  if(!quiet)mount()
 }
 function sheet(titleText){
  pause();const contents=$('contents')
  ++dialogVersion;contents.replaceChildren()
  $('heading').textContent=titleText
  if(!dialog.open)dialog.showModal()
  $('close').focus();dialog.scrollTop=0
  return contents
 }
 function chapters(){
  const box=sheet(title())
  beats.forEach((b,i)=>{
   const button=make('button','')
   button.className='scene'
   button.append(make('small','0'+(i+1)),make('span',b.title[k]),make('small',timecode(b.start)))
   if(i===beatAt(at))button.setAttribute('aria-current','step')
   button.onclick=()=>{dialog.close();jump(b.start)}
   box.append(button)
  })
  box.append(make('p',tr('An illustrated retelling of Arjuna’s vision in the eleventh chapter of the Bhagavad Gītā. Select a verse number to read the passage.','பகவத் கீதையின் பதினோராம் அத்தியாயத்தில் அர்ஜுனன் கண்ட காட்சியின் ஓவிய மறுகதை. மூலத்தை வாசிக்கச் செய்யுள் எண்ணைத் தொடுக.')))
 }
 async function read(record){
  const box=sheet(tr('Bhagavad Gītā ','பகவத் கீதை ')+span(record.refs))
  const version=dialogVersion
  box.append(make('p',tr('The scenes and their captions are a retelling. The verses below are in Sanskrit and English.','காட்சிகளும் அவற்றின் வரிகளும் ஒரு மறுகதை. கீழே சமஸ்கிருத மூலமும் தமிழ், ஆங்கில மொழிபெயர்ப்புகளும் உள்ளன.')))
  try{
   const r=await fetch(new URL('../gita.json',import.meta.url),{signal:owner.signal})
   if(!r.ok)throw Error()
   const [data,ta]=await Promise.all([r.json(),k?loadTamil():{}])
   if(!alive||version!==dialogVersion)return
   for(const ref of record.refs){
    const row=data.rows.find(x=>x.ref===ref)
    if(!row?.sa||!row.en||row.url!==source.url)throw Error()
    const part=make('section',''),link=make('a',tr('Open in reader','கீதையில் வாசிக்க')+' ↗')
    link.href='/krishnaverse#gita/'+ref+'/'+(k?'ta':'en')
    part.append(make('h3',ref+' · '+speakerFor(ref)[k]),make('p',row.sa,'sa'))
    if(k)part.append(make('p',ta[ref]||tamilUnavailable,'ta'),tamilCredit(ref))
    part.append(make('p',row.en,'en'),link)
    box.append(part)
   }
   const credit=make('p',data.credit,'en')
   credit.className='credit'
   const ed=make('a',source.edition+' ↗','en')
   ed.href=source.url;ed.target='_blank';ed.rel='noopener noreferrer'
   box.append(credit,ed)
  }catch{
   if(alive&&version===dialogVersion)box.append(make('p',tr('The passage could not be opened. Please try again.','இப்போது செய்யுளைத் திறக்க முடியவில்லை. மீண்டும் முயல்க.')))
  }
 }
 function close(){
  if(dialog.open){dialog.close();return}
  location.hash='explore'
 }
 function reflect(){
  const box=sheet(tr('An offering','ஓர் அர்ப்பணிப்பு'))
  const btn=make('button',tr('Read Gītā ','கீதையை வாசிக்க ')+span(reflection.refs)+' →')
  btn.onclick=()=>read(reflection)
  const journal=make('a',tr('Write in my journal','என் குறிப்பில் எழுதுக')+' ↗')
  journal.href='/krishnaverse#offering/'+(k?'ta':'en')
  box.append(make('p',reflection.line[k]),btn,make('br',''),journal)
 }
 function dispose(){
  if(!alive)return
  alive=false;pause();camera.dispose();clearTimeout(timer);owner.abort();observer.disconnect();removeStage()
 }
 function navigate(){
  const page=route(location.hash)
  if(!page){dispose();location.reload();return}
  dialog.close();if(page.lang)k=Number(page.lang==='ta')
  soften(beats[page.index].start)
  at=beats[page.index].start;pause();translate();draw()
  if(page.view==='journey')chapters()
 }
 const observer=new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting
   if(!visible)pause()
 })
 observer.observe(field)
 on(window,'pagehide',e=>{if(e.persisted){pause();removeStage()}else dispose()})
 on(window,'pageshow',e=>{if(e.persisted)mount()})
 on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 on(window,'hashchange',navigate)
 on(reduced,'change',e=>{if(e.matches)changeStyle(true)})
 on($('lang'),'click',()=>{k=1-k;translate();address()})
 on($('quiet'),'click',()=>changeStyle(!quiet))
 on($('tilt'),'click',()=>camera.toggle())
 on($('beyond'),'click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button||quiet||reduced.matches||!stage)return
  e.preventDefault()
  if(departing)return
  pause();camera.stop();address();departing=true
  const target=$('beyond').hash.replace('/from/','/fly/')
  const cover=new Image()
  cover.alt='';cover.src=new URL('./art/immensity.png',import.meta.url).href
  cover.id='threshold';document.body.append(cover)
  let loaded=false,openedAt=null
  cover.decode().then(()=>{loaded=true},()=>{})
  const style=document.createElement('link')
  style.rel='preload';style.as='style'
  style.href=new URL('./pilgrimage.css?v=17',import.meta.url).href
  document.head.append(style)
  for(const file of ['garden','hearth','orchard','offering']){
   const asset=new Image();asset.src=new URL('./art/'+file+'.webp',import.meta.url).href
  }
  const main=document.querySelector('main')
  main.inert=true
  const start=performance.now()
  const original=location.hash
  import('./flight.mjs').catch(()=>{})
  import('./pilgrimage.mjs?v=17').catch(()=>{})
  function cancel(e){
   if(e&&e.key!=='Escape')return
   departing=false;cover.remove();main.inert=false;main.style.opacity=''
   stage?.depart(0);window.removeEventListener('keydown',cancel,true)
   if(e){e.stopImmediatePropagation();$('beyond').focus()}
  }
  window.addEventListener('keydown',cancel,true)
  const travel=now=>{
   if(!departing)return
   if(location.hash!==original){cancel();return}
   if(!alive||!stage||quiet||document.hidden||reduced.matches||dialog.open){cancel();return}
   const f=clamp((now-start)/2850,0,1),smooth=f*f*f*(10+f*(-15+6*f))
   try{stage.depart(smooth)}catch{cancel();noGL();return}
   // Give a late first decode the same soft entrance as a warm cache.
   if(loaded&&openedAt===null)openedAt=now
   const blend=loaded?Math.min(clamp((smooth-.39)/.56,0,1),clamp((now-openedAt)/1100,0,1)):0
   cover.style.opacity=blend*blend*(3-2*blend)
   if(f<1||(!loaded&&now-start<5200)||(loaded&&blend<1)){requestAnimationFrame(travel);return}
   window.removeEventListener('keydown',cancel,true)
   // Keep a decoded frame above the router until the flight renderer has drawn.
   if(loaded){
    cover.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%;pointer-events:none;z-index:999;opacity:1'
    document.documentElement.append(cover)
    setTimeout(()=>cover.remove(),6500)
   }
   dispose();history.pushState(null,'',target)
   window.dispatchEvent(new Event('kv:take-flight'))
  }
  requestAnimationFrame(travel)
 })
 on($('play'),'click',()=>playing?pause():play())
 on(seek,'input',()=>jump(+seek.value,false))
 on($('previous'),'click',()=>move(-1))
 on($('next'),'click',()=>move(1))
 on($('skip'),'click',()=>{jump(65);$('play').focus()})
 on($('reflect'),'click',reflect)
 on($('verse'),'click',()=>read(caption()))
 on($('chapters'),'click',chapters)
 on($('index'),'click',chapters)
 on($('close'),'click',close)
 on(dialog,'close',()=>{dialogVersion++;if(location.hash.startsWith('#journey'))address()})
 function adjust(x,y,z){
  if(stage)camera.set(x/.52,y/.22,1+(clamp(z,1,1.22)-1)/.32)
 }
 on(document,'keydown',e=>{
  if(departing||e.ctrlKey||e.altKey||e.metaKey||dialog.open)return
  if(e.key==='Escape'){close();return}
  if(e.target===seek)return
  if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();playing?pause():play()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  if(['a','s','d','w','+','-','0'].includes(e.key)){
   if(e.key==='0')adjust(0,0,1)
   else adjust(dx+({a:-.18,d:.18}[e.key]||0),dy+({w:.1,s:-.1}[e.key]||0),scale+({'+':.06,'-':-.06}[e.key]||0))
  }
 })
 if(review){
  const audit=make('button','Stats')
  audit.id='audit';document.body.append(audit)
  audit.onclick=()=>{
   const sorted=gaps.slice().sort((a,b)=>a-b),pct=p=>+(sorted[Math.floor(sorted.length*p)]||0).toFixed(2)
   const box=sheet('Local frame review')
   box.append(make('pre',JSON.stringify({viewport:[innerWidth,innerHeight],quiet,failed,take,ready,seconds:+at.toFixed(2),frames,samples:gaps.length,
    p50:pct(.50),p95:pct(.95),p99:pct(.99),fps:+(gaps.length*1000/(gaps.reduce((a,b)=>a+b,0)||1)).toFixed(2),
    peak,calls:+(calls/(frames||1)).toFixed(2),...stage?.metrics()},null,2)))
   if(stage){
    const lose=make('button','Lose context')
    lose.onclick=()=>{dialog.close();stage?.loss()}
    box.append(lose)
   }
  }
 }
 translate();mount()
 if(first.view==='journey')chapters()
 take=Math.round(performance.now())
}
