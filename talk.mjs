import {loadEdition,tamilCredit,tamilRevision,tamilUnavailable} from './gita-edition.mjs?v=17'
import {reflections,editionSource,parseReference,restorePassages,storageKey} from './talk-data.mjs'

const byId=id=>document.getElementById(id)
const slides=byId('slides')
const status=byId('status')
const controls=['present','print','save']
let preferred
try{preferred=localStorage.getItem('kv7.language')}catch{}
let tamil=(new URLSearchParams(location.search).get('lang')||preferred||'ta')==='ta'
const reader=new URL('./',location.href)
const t=(en,ta)=>tamil?ta:en
const themes=[
 ['Steady action','செயலும் சமநிலையும்',['2.47','2.48','3.19']],
 ['The wandering mind','அலைபாயும் மனம்',['2.62','6.26','17.15']],
 ['Surrender','சரணாகதி',['9.27','18.66','18.73']]
]
const messages={
 series:['Bhagavad Gītā','பகவத் கீதை'],
 guide:['Choose a theme or enter a verse number. This browser saves your notes and order when storage is available. Downloads and printouts include your notes.','தலைப்பைத் தேர்ந்தெடுக்கவும் அல்லது சுலோக எண்ணை உள்ளிடவும். வசதி இருந்தால் இந்த உலாவி குறிப்புகளையும் வரிசையையும் சேமிக்கும். அச்சிலும் பதிவிறக்கத்திலும் குறிப்புகள் இடம்பெறும்.'],
 add:['Add verse','சேர்க்க'],present:['Present','திரையிடு'],print:['Print','அச்சிடு'],save:['Download with notes','குறிப்புகளுடன் பதிவிறக்கு'],
 previous:['Previous','முந்தையது'],next:['Next','அடுத்தது'],exit:['Exit presentation','வெளியேறு']
}
function localise(){
 const lang=tamil?'ta':'en'
 document.documentElement.lang=lang
 document.querySelector('h1').textContent=t('Prepare a Gītā talk','கீதை உரை தயாரிக்க')
 document.title=document.querySelector('h1').textContent+' · Krishnaverse'
 byId('home').href=new URL('#gita/'+lang,reader).href
 byId('home').textContent=t('← Krishnaverse','← கிருஷ்ணவெர்ஸ்')
 byId('language').textContent=t('தமிழ்','English')
 byId('language').lang=t('ta','en')
 for(const [id,pair] of Object.entries(messages))byId(id).textContent=t(...pair)
 document.querySelector('label').textContent=t('Chapter and verse','அத்தியாயமும் சுலோகமும்')
 byId('reference').placeholder=t('e.g. 6.26','எ.கா. 6.26')
 slides.ariaLabel=t('Selected passages','தேர்ந்தெடுத்த சுலோகங்கள்')
 byId('outline').ariaLabel=t('Jump to a verse','சுலோகத்திற்குச் செல்ல')
 byId('transport').ariaLabel=t('Presentation controls','திரையிடல் கட்டுப்பாடுகள்')
}
localise()
byId('language').onclick=()=>{
 tamil=!tamil
 try{localStorage.setItem('kv7.language',tamil?'ta':'en')}catch{}
 const url=new URL(location.href)
 url.searchParams.set('lang',tamil?'ta':'en')
 history.replaceState(null,'',url)
 localise()
 status.textContent=''
 draw()
}


function element(tag,text){
 const node=document.createElement(tag)
 if(text!==undefined)node.textContent=text
 return node
}

let edition=new Map()
let passages=[]
let credit=''
let current=0
let presenting=false

function persist(){
 try{
  localStorage.setItem(storageKey,JSON.stringify(passages))
  status.textContent=t('Talk saved on this device.','இந்தச் சாதனத்தில் உரை சேமிக்கப்பட்டது.')
 }catch{
  status.textContent=t('Browser storage is unavailable. Download a copy to keep your talk.','உலாவியில் சேமிக்க முடியவில்லை. உரையைப் பதிவிறக்கிக் கொள்ளுங்கள்.')
 }
}

function sourceLink(label,url){
 const link=element('a',label)
 link.href=url
 return link
}

function passageCard(item,index,editable){
 const row=edition.get(item.ref)
 const card=element('article')
 card.id='verse-'+item.ref
 const heading=element('h2',t(...messages.series)+' '+item.ref)
 heading.tabIndex=-1
 const sanskrit=element('p',row.sa)
 sanskrit.lang='sa'
 const ta=tamil&&!!row.ta
 const translation=element('p',ta?row.ta:row.en)
 translation.className='translation'
 translation.lang=ta?'ta':'en'
 const notes=element('div')
 notes.className='notes'
 notes.append(element('h3',t('Speaker notes','பேச்சாளர் குறிப்புகள்')),element('p',item.note))
 notes.hidden=!item.note.trim()
 const references=element('div')
 references.className='references'
 references.append(sourceLink(t('Read in Krishnaverse','கீதையில் படிக்க'),new URL('#gita/'+item.ref+'/'+(tamil?'ta':'en'),reader)))
 if(ta)references.append(sourceLink('பாரதியார் · தமிழ் விக்கிமூலம் ↗',tamilRevision(item.ref)))
 if(editionSource(row.url))references.append(sourceLink(t('Source revision · ','சமஸ்கிருதம் · ')+row.rev,row.url))
 card.append(heading,sanskrit)
 if(tamil&&!ta)card.append(element('small',tamilUnavailable))
 card.append(translation)
 if(ta&&reflections[item.ref]){
  const thought=element('aside')
  thought.className='thought'
  thought.append(element('small','சிந்தனை'),element('p',reflections[item.ref]))
  card.append(thought)
 }
 if(ta){
  const parallel=element('details'),english=element('p',row.en)
  parallel.className='parallel'
  english.lang='en'
  parallel.append(element('summary','English · Annie Besant'),english)
  card.append(parallel)
 }
 card.append(notes,references)
 if(!editable)return card
 const editor=element('div')
 editor.className='editing'
 const label=element('label',t('Speaker notes for ','பேச்சாளர் குறிப்புகள் · ')+item.ref)
 const input=element('textarea')
 input.id='note-'+item.ref
 label.htmlFor=input.id
 input.value=item.note
 input.rows=3
 input.maxLength=4000
 input.oninput=()=>{
  item.note=input.value
  notes.querySelector('p').textContent=item.note
  notes.hidden=!item.note.trim()
  persist()
 }
 const buttons=element('div')
 buttons.className='controls'
 for(const [action,label,offset] of [['up',t('Move up','மேலே'),-1],['down',t('Move down','கீழே'),1],['remove',t('Remove','நீக்கு'),0]]){
  const button=element('button',label)
  button.type='button'
  button.id=action+'-'+item.ref
  button.setAttribute('aria-label',label+' '+item.ref)
  button.disabled=action!=='remove'&&(index+offset<0||index+offset>=passages.length)
  button.onclick=()=>{
   const [selected]=passages.splice(index,1)
   if(action!=='remove')passages.splice(index+offset,0,selected)
   persist()
   draw()
   const focus=byId(button.id)
   if(focus&&!focus.disabled)focus.focus()
   else (slides.children[Math.min(index,passages.length-1)]?.querySelector('h2')||byId('reference')).focus()
  }
  buttons.append(button)
 }
 editor.append(label,input,buttons)
 card.append(editor)
 return card
}

function attribution(){
 const node=element('div')
 if(tamil&&edition.get('1.1')?.ta)node.append(tamilCredit())
 const original=element('small',credit)
 original.lang='en'
 node.append(original)
 return node
}
function draw(){
 byId('credit').replaceChildren(attribution())
 byId('outline').replaceChildren(...passages.map(({ref})=>{
  const button=element('button',ref)
  button.onclick=()=>byId('verse-'+ref).querySelector('h2').focus()
  return button
 }))
 const library=byId('themes')
 library.replaceChildren(element('small',t('Add a theme','தலைப்பைச் சேர்க்க')))
 for(const [en,ta,refs] of themes){
  const add=element('button','＋ '+t(en,ta))
  add.title=refs.join(' · ')
  add.disabled=refs.every(ref=>passages.some(item=>item.ref===ref))
  add.onclick=()=>{
   for(const ref of refs)if(edition.has(ref)&&!passages.some(item=>item.ref===ref))passages.push({ref,note:''})
   persist();draw()
   byId('verse-'+refs[0]).querySelector('h2').focus()
  }
  library.append(add)
 }
 slides.replaceChildren(...passages.map((item,index)=>passageCard(item,index,true)))
 controls.forEach(id=>byId(id).disabled=!passages.length)
 if(!passages.length)slides.append(element('p',t('Add a verse reference to begin.','தொடங்க ஒரு சுலோக எண்ணைச் சேர்க்கவும்.')))
}

function updatePresentation(){
 Array.from(slides.children).forEach((card,i)=>card.hidden=presenting&&i!==current)
 byId('position').textContent=(current+1)+' / '+passages.length
 byId('previous').disabled=current===0
 byId('next').disabled=current>=passages.length-1
 if(presenting){
  slides.children[current]?.querySelector('h2').focus({preventScroll:true})
  window.scrollTo(0,0)
 }
}

function navigate(delta){
 current=Math.max(0,Math.min(passages.length-1,current+delta))
 updatePresentation()
}

let timer
byId('audience').onclick=async()=>{
 const dialog=byId('share'),ref=passages[current].ref
 const url=new URL('#gita/'+ref+'/'+t('en','ta'),reader).href
 const link=dialog.querySelector('a'),canvas=dialog.querySelector('canvas')
 link.href=url;link.textContent=t('Read verse ','சுலோகத்தைப் படிக்க ')+ref
 dialog.querySelector('h2').textContent=t('Follow along','இணைந்து படிக்க')
 canvas.hidden=true
 dialog.showModal()
 try{
  const {qrcode}=await import('./qr.mjs')
  const code=qrcode(0,'M')
  code.addData(url);code.make()
  const n=code.getModuleCount(),ctx=canvas.getContext('2d')
  canvas.width=canvas.height=(n+8)*6
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='black'
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(code.isDark(i,j))ctx.fillRect((j+4)*6,(i+4)*6,6,6)
  canvas.hidden=false
 }catch{link.textContent=url}
}
function exitPresentation(){
 clearInterval(timer)
 presenting=false
 document.body.classList.remove('presenting')
 byId('transport').hidden=true
 updatePresentation()
 byId('present').focus()
}

byId('present').onclick=()=>{
 current=0
 presenting=true
 const start=performance.now()
 const tick=()=>{
  const seconds=Math.floor((performance.now()-start)/1000)
  byId('clock').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 tick();timer=setInterval(tick,1000)
 document.body.classList.add('presenting')
 byId('transport').hidden=false
 updatePresentation()
}
byId('next').onclick=()=>navigate(1)
byId('previous').onclick=()=>navigate(-1)
byId('exit').onclick=exitPresentation
document.addEventListener('keydown',event=>{
 if(byId("share").open||!presenting||!['Escape','ArrowRight','ArrowLeft'].includes(event.key))return
 event.preventDefault()
 if(event.key==='Escape')exitPresentation()
 else navigate(event.key==='ArrowRight'?1:-1)
})
byId('print').onclick=()=>window.print()
byId('save').onclick=()=>{
 const output=document.implementation.createHTMLDocument(t('Gītā talk · Krishnaverse','கீதை உரை · கிருஷ்ணவெர்ஸ்'))
 output.documentElement.lang=document.documentElement.lang
 const meta=output.createElement('meta')
 meta.setAttribute('charset','utf-8')
 output.head.prepend(meta)
 const viewport=output.createElement('meta')
 viewport.name='viewport'
 viewport.content='width=device-width, initial-scale=1'
 output.head.append(viewport)
 const style=element('style','body{max-width:46rem;margin:2rem auto;padding:0 1rem;font:1rem/1.8 system-ui;color:#211e1b}article{border-top:1px solid #888;padding:1rem 0}p{white-space:pre-wrap;overflow-wrap:anywhere}[lang=sa]{font-size:1.2em}.tamilCredit{display:block;margin:1em 0}.references a{margin-right:1rem}@media print{article{break-inside:avoid}a{color:inherit}}')
 output.head.append(style)
 output.body.append(element('h1',t('My Gītā talk','என் கீதை உரை')),...passages.map((item,index)=>passageCard(item,index,false)),attribution())
 const url=URL.createObjectURL(new Blob(['<!doctype html>\n',output.documentElement.outerHTML],{type:'text/html;charset=utf-8'}))
 const link=sourceLink('Download',url)
 link.download=t('gita-talk.html','gita-talk-ta.html')
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}

byId('add-form').onsubmit=event=>{
 event.preventDefault()
 const input=byId('reference')
 const ref=parseReference(input.value)
 if(!edition.has(ref)){
  status.textContent=t('Enter a verse in this edition, such as 6.26.','இந்தப் பதிப்பில் உள்ள சுலோக எண்ணை உள்ளிடவும். எடுத்துக்காட்டு 6.26.')
  return
 }
 if(passages.some(item=>item.ref===ref)){
  status.textContent=t('This passage is already in your talk.','இந்தச் சுலோகம் ஏற்கெனவே உரையில் உள்ளது.')
  byId('verse-'+ref).querySelector('h2').focus()
  return
 }
 passages.push({ref,note:''})
 input.value=''
 persist()
 draw()
 byId('verse-'+ref).querySelector('h2').focus()
}

byId('language').disabled=byId('add').disabled=true
controls.forEach(id=>byId(id).disabled=true)
status.textContent=t('Opening the Gītā edition…','கீதை திறக்கப்படுகிறது…')
try{
 const data=await loadEdition()
 edition=new Map(data.rows.map(row=>[row.ref,row]))
 credit=data.credit
 byId('language').disabled=byId('add').disabled=false
 let raw=null
 try{raw=localStorage.getItem(storageKey)}catch{}
 passages=restorePassages(raw,edition)
 status.textContent=''
 draw()
}catch{
 status.textContent=t('The edition could not be opened. Reload the page to try again.','கீதையைத் திறக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றவும்.')
}
