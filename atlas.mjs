const sacred=()=>/^#chakra(?:\/|$)/.test(location.hash)
const app=()=>sacred()?'time':/^#beyond(?:\/|$)/.test(location.hash)?'flight':'reader'
let first=app()
const routing=e=>{if(first!==app()){e.stopImmediatePropagation();location.reload()}}
addEventListener('hashchange',routing,true)
addEventListener('popstate',routing,true)
if(first==='reader'){
 import('./sprint-7/entry.mjs?v=17')
 window.addEventListener('kv:take-flight',()=>{
  if(app()!=='flight')return
  first='flight'
  openView()
 },{once:true})
}else openView()
function openView(){
 const previous=document.querySelector('link[rel=stylesheet]:not([href*="sections.css"])')
 const sheet=document.createElement('link')
 sheet.rel='stylesheet';sheet.href=first==='time'?'/krishnaverse/sacred-time/style.css?v=14':'/krishnaverse/sprint-7/pilgrimage.css?v=17'
 const ready=new Promise((ok,fail)=>{sheet.onload=ok;sheet.onerror=fail})
 document.head.append(sheet)
 Promise.all([ready,first==='time'?import('./sacred-time/app.mjs?v=17'):import('./sprint-7/pilgrimage.mjs?v=17')]).then(([,m])=>{previous?.remove();m.start()}).catch(e=>{
  console.error(e)
  document.body.innerHTML='<a href="#explore">Return to Krishnaverse · திரும்புக</a>'
 })
}
