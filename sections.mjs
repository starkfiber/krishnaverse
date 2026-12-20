import {loadEdition,tamilCredit,tamilCitation,tamilUnavailable} from './gita-edition.mjs?v=17'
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
  if(active!=='kids'){
   const talk=el('button',ta?'கீதையைப் பகிர்வோம் · 10 நிமிடங்கள்':'Give a Gītā talk · 10 minutes')
   talk.className='kvTalk'
   talk.onclick=()=>showTalk(panel,list,talk,ta)
   panel.append(talk)
  }
  panel.onclose=()=>panel.remove()
  panel.onclick=e=>{if(e.target===panel)panel.close()}
  document.body.append(panel)
  panel.showModal()
 }
}

// Editorial notes keyed by verse. Edition text is loaded separately, never machine translated.
function showTalk(panel,list,talk,ta){
 const copy={
  en:['English','Whose shade?','Who planted a tree whose shade you have enjoyed?','Read the last words. Can letting go of a result become an excuse to stop caring?','The soil is still damp. You put down the pail. Can you accept that the tree grows at its own pace?','What will you return to tomorrow, even if nobody sees you do it?','Copy references','Copied','Reflection','Back'],
  ta:['தமிழ்','யார் தந்த நிழல்?','நீங்கள் இளைப்பாறிய மரத்தை நட்டவர் யார்?','கடைசி வரியை வாசியுங்கள். பலனை விட்டுவிடுவது, கடமையைச் செய்யாமல் இருக்க ஒரு காரணமாகுமா?','மண் இன்னும் ஈரமாக உள்ளது. வாளியைக் கீழே வைக்கிறீர்கள். மரம் தன் காலத்தில் வளர்வதை ஏற்க முடியுமா?','யாரும் பார்க்காவிட்டாலும் நாளை எந்தப் பணியைத் தொடர்வீர்கள்?','சான்றுகளை நகலெடு','நகலெடுத்தது','சிந்தனை','திரும்புக'],
  ms:['Bahasa Melayu','Teduh di bawah pohon','Siapakah yang menanam pohon tempat anda berteduh?','Baca baris terakhir. Bolehkah kita menggunakan sikap tidak terikat pada hasil sebagai alasan untuk mengabaikan tanggungjawab?','Tanah masih lembap. Anda meletakkan baldi. Bolehkah anda menerima bahawa pohon itu tumbuh mengikut waktunya sendiri?','Apakah yang akan anda terus lakukan esok walaupun tiada siapa yang melihatnya?','Salin rujukan','Disalin','Renungan','Kembali'],
  ja:['日本語','木陰の贈り物','あなたが木陰で休んだあの木を植えたのは、誰でしょう。','最後の一節を読みましょう。結果への執着を手放すことを、何もしない口実にしていませんか。','土はまだ湿っています。あなたはバケツを置きます。木には木の育つ速さがあると受け入れられますか。','誰も見ていなくても、明日も続けたいことは何ですか。','出典をコピー','コピーしました','問い','戻る'],
  de:['Deutsch','Wer schenkt uns Schatten?','Wer hat den Baum gepflanzt, in dessen Schatten du dich ausgeruht hast?','Lies den letzten Satz. Kann das Loslassen des Ergebnisses zum Vorwand werden, sich nicht mehr zu kümmern?','Die Erde ist noch feucht. Du stellst den Eimer ab. Kannst du dem Baum die Zeit lassen, die er zum Wachsen braucht?','Was wirst du morgen weiter tun, auch wenn es niemand sieht?','Quellen kopieren','Kopiert','Zum Nachdenken','Zurück']
 }
 const refs=['2.47','2.48','3.19'],box=el('div'),select=el('select'),body=el('div'),back=el('button')
 list.hidden=talk.hidden=true
 box.className='kvSpeaker';panel.append(box);box.append(back,select,body)
 select.ariaLabel=ta?'மொழி':'Talk language'
 for(const [lang,c] of Object.entries(copy)){
  const option=el('option',c[0]+(['ms','ja','de'].includes(lang)?' · β':''))
  option.value=option.lang=lang;select.append(option)
 }
 select.value=ta?'ta':'en'
 back.onclick=()=>{box.remove();list.hidden=talk.hidden=false;talk.focus()}
 let rows,credit
 function draw(){
  const lang=select.value,c=copy[lang]
  box.lang=lang;back.textContent='← '+c[9]
  body.replaceChildren(el('h2',c[1]),el('p',c[2]))
  const prepare=el('a',lang==='ta'?'கீதை உரையைத் தயாரிக்க ↗':'Prepare a Gītā talk ↗')
  prepare.href='/krishnaverse/talk.html?lang='+(lang==='ta'?'ta':'en')
  body.append(prepare,el('hr'))
  refs.forEach((ref,i)=>{
   const row=rows?.[i],a=el('a', ['02–05','05–07','07–10'][i]+(lang==='ta'?' நிமி':' min')+'　·　'+ref+' ↗')
   a.href='/krishnaverse#gita/'+ref+'/'+(lang==='ta'?'ta':'en')
   a.target='_blank';a.rel='noopener';body.append(a)
   if(row){
    const d=el('details'),src=el('a','Annie Besant · 1922 ↗')
    src.href=row.url;src.target='_blank';src.rel='noopener'
    const translated=lang==='ta'&&row.ta
    d.append(el('summary',translated?'தமிழ் · संस्कृतम्':'संस्कृतम् · English'))
    if(lang==='ta'&&!translated)d.append(el('small',tamilUnavailable))
    for(const l of translated?['ta','sa']:['sa','en']){
     const verse=el('p',row[l]);verse.lang=l;d.append(verse)
    }
    if(translated)d.append(tamilCredit(row.ref))
    d.append(src);body.append(d)
   }
   body.append(el('p',c[8]+' · '+c[i+3]))
  })
  if(rows){
   const button=el('button',c[6]),citations=rows.map(r=>lang==='ta'&&r.ta?'பகவத் கீதை '+r.ref+'\n'+tamilCitation(r.ref)+'\n'+r.url:'Bhagavad Gītā '+r.ref+' — '+r.url).join('\n')+'\n'+credit
   button.onclick=async()=>{try{await navigator.clipboard.writeText(citations);button.textContent=c[7]}catch{button.replaceWith(el('p',citations))}}
   const note=el('small',credit);note.lang='en';body.append(button,note)
  }
 }
 select.onchange=draw;draw();select.focus()
 loadEdition().then(data=>{
  const selected=refs.map(ref=>data.rows.find(r=>r.ref===ref))
  if(!box.isConnected||!selected.every(r=>r&&/^https:\/\/en\.wikisource\.org\/w\/index\.php\?oldid=\d+$/.test(r.url)))return
  rows=selected;credit=data.credit;draw()
 }).catch(()=>{}) // Passage links remain available independently.
}
