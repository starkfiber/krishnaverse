// The five destinations share one language-aware switcher.
function el(tag,content=''){
 const e=document.createElement(tag)
 e.textContent=content
 return e
}
function sectionItems(ta){
 const locale=ta?'ta':'en'
 return [
  ['gita','Gītā','கீதை','#gita/'],
  ['book','Ilangkural','இளங்குறள்','/ilangkural#book/'],
  ['time','Sacred Time','புனிதக் காலம்','#chakra/ages/satya/'],
  ['gift','Vishvarūpa','விஸ்வரூபம்','#darshan/request/'],
  ['kids','Kids','சிறுவர்','#kids/1/']
 ].map(([id,en,name,path])=>({id,label:ta?name:en,href:'/krishnaverse'+path+locale}))
}
export function sectionChooser(active,ta,pause){
 const button=document.getElementById('sectionsButton'),label=ta?'பகுதிகள்':'Sections'
 button.ariaLabel='Krishnaverse · '+label
 button.lang=ta?'ta':'en'
 button.setAttribute('aria-label',button.ariaLabel)
 button.setAttribute('aria-haspopup','dialog')
 button.onclick=()=>{
  if(pause)pause()
  const panel=el('dialog'),header=el('div'),close=el('button','×')
  close.onclick=()=>panel.close()
  panel.onkeydown=e=>e.stopPropagation()
  panel.className='kvSections';panel.lang=button.lang;panel.ariaLabel=button.ariaLabel
  close.ariaLabel=ta?'மூடு':'Close';header.append(el('strong','Krishnaverse'),close)
  panel.setAttribute('aria-label',label);close.setAttribute('aria-label',close.ariaLabel)
  panel.append(header)
  const list=el('div');list.className='kvChoices';list.setAttribute('role','navigation')
  list.setAttribute('aria-label',label)
  sectionItems(ta).forEach(({id,label,href},i)=>{
   const a=el('a'),title=el('span',label),n=el('b','0'+(i+1)),arrow=el('b',id===active?'●':'›')
   n.setAttribute('aria-hidden','true');arrow.setAttribute('aria-hidden','true')
   if(id==='gift')title.append(el('small',ta?'தெய்வீகப் பார்வை':'The Gift of Sight'))
   a.href=href
   if(id===active)a.setAttribute('aria-current','page')
   a.append(n,title,arrow)
   a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
    if(id===active)e.preventDefault()
    panel.close()
   }
   list.append(a)
  })
  panel.append(list)
  panel.onclose=()=>panel.remove()
  panel.onclick=e=>{if(e.target===panel)panel.close()}
  document.body.append(panel)
  panel.showModal()
 }
}
