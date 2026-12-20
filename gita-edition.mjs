// One lightweight Tamil supplement shared by the reader, talks and guided journeys.
// The Sanskrit and English edition remains independently readable during an outage.
const revisions=[1395610,1395609,1395608,1395607,1395606,1396185,1395833,1397353,1397355,1397356,1397357,1397358,1397359,1397360,1397361,1397362,1397363,1397364]
const counts=[47,72,43,42,29,47,30,28,34,42,55,20,35,27,20,24,28,78]
export const license='https://creativecommons.org/licenses/by-sa/4.0/'
export const tamilSource='https://ta.wikisource.org/?curid=2218'
export const tamilNotes=new URL('./gita-ta.md',import.meta.url).href
export const tamilByline='சுப்பிரமணிய பாரதியார் · தமிழ் விக்கிமூலம் · தொகுக்கப்பட்ட உரை'
export const tamilUnavailable='தமிழ் உரையை ஏற்ற முடியவில்லை. மீண்டும் முயலப் பக்கத்தைப் புதுப்பிக்கவும்.'
export function tamilRevision(ref){
 const rev=revisions[parseInt(ref,10)-1]
 return rev?'https://ta.wikisource.org/w/index.php?oldid='+rev:tamilSource
}

let request
export function loadTamil(){
 return request??=fetchSupplement().catch(()=>{
  request=undefined // A later visit to the passage can try again.
  return {}
 })
}
async function fetchSupplement(){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),8000)
 try{
  const r=await fetch(new URL('./gita-ta.json?v=17',import.meta.url),{signal:controller.signal})
  if(!r.ok)throw Error('Tamil edition unavailable')
  const lines=await r.json()
  for(const [index,count] of counts.entries()){
   for(let n=1;n<=count;n++){
    const text=lines[(index+1)+'.'+n]
    if(typeof text!=='string'||!/[அ-ஹ]/u.test(text))throw Error('Incomplete Tamil edition')
   }
  }
  return lines
 }finally{clearTimeout(timeout)}
}

export async function loadEdition(){
 const [data,tamil]=await Promise.all([
  fetch(new URL('./gita.json',import.meta.url)).then(response=>{
   if(!response.ok)throw Error('Edition unavailable')
   return response.json()
  }),
  loadTamil()
 ])
 if(data.rows.length!==701)throw Error('Incomplete edition')
 for(const row of data.rows)row.ta=tamil[row.ref]
 return data
}

function anchor(label,url){
 const a=document.createElement('a')
 a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 return a
}
export function tamilCredit(ref){
 const note=document.createElement('small')
 note.className='tamilCredit'
 note.lang='ta'
 note.append(anchor('சுப்பிரமணிய பாரதியார் · தமிழ் விக்கிமூலம் ↗',tamilRevision(ref)),
  ' · ',anchor('தொகுக்கப்பட்ட உரை',tamilNotes),' · ',anchor('CC BY-SA 4.0',license))
 return note
}
export function tamilCitation(ref){
 return [tamilByline,tamilRevision(ref),'CC BY-SA 4.0 '+license].join('\n')
}
