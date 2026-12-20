// Load one application per document. Leave the legacy hash router and its journal alone.
const inStory=()=>/^#(darshan|journey)(\/|$)/.test(location.hash)
if(inStory()){
  import('./index.mjs?v=17').then(m=>m.openStory()).catch(()=>{
    const el=document.querySelector('#status')
    if(el){el.textContent='';const a=document.createElement('a');a.href='/krishnaverse#11.8';a.textContent='Bhagavad Gītā · பகவத் கீதை 11.8';el.append(a);a.onclick=()=>{location.replace(a.href);location.reload()}}
  })
}else{
  const enter=e=>{
    if(inStory()){e.stopImmediatePropagation(); location.reload()}
  }
  window.addEventListener('popstate',enter,true)
  window.addEventListener('hashchange',enter,true)
  import('../stars.js?v=17')
}
