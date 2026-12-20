// Test the shipped Book One router and bilingual lookup entirely in memory.
// The minimal reader here checks state changes. Browser layout is checked separately.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {license,tamilCitation,tamilRevision} from './gita-edition.mjs'
import {route} from './sprint-7/sequence.mjs'
import {fromHash} from './sacred-time/clock.mjs'
import {beats} from './sprint-7/story.mjs'
const source=readFileSync(new URL('stars.js',import.meta.url),'utf8')
const between=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const printed=JSON.parse(source.split('const printed=')[1].split(';\nfunction original')[0])
const titles=JSON.parse(source.split(',titles=')[1].split(';let edition')[0])
const rows=JSON.parse(source.split(',pairs=')[1].split(',titles=')[0]).map(([ref,bg,en,ta])=>({
 ref,bg,uid:'kv-ik-book-1-'+ref,
 get title(){return titles[parseInt(ref)-1][+ctx.tamil]},
 get question(){return ctx.tamil?ta:en}
}))
const edition=new Map(JSON.parse(readFileSync(new URL('gita.json',import.meta.url),'utf8')).rows.map(r=>[r.ref,r]))
const translations=JSON.parse(readFileSync(new URL('gita-ta.json',import.meta.url),'utf8'))
for(const row of edition.values())row.ta=translations[row.ref]
const location={hash:''},historyStack=[],memory=new Map()
const history={
 state:null,
 replaceState(state,_,hash){this.state=state;location.hash=hash},
 pushState(state,_,hash){historyStack.push([this.state,location.hash]);this.replaceState(state,'',hash)},
 back(){const [state,hash]=historyStack.pop();this.replaceState(state,'',hash)}
}
function el(tag,textContent=''){
 return {
  showModal(){this.open=true},close(){this.open=false;this.onclose?.()},remove(){this.removed=true},
  tag,textContent,classList:{toggle(){},remove(){}},style:{},children:[],setAttribute(k,v){this[k]=String(v)},getAttribute(k){return this[k]},
  append(...kids){this.children.push(...kids)},replaceChildren(...kids){this.children=kids},
  replaceWith(other){this.altView=other},querySelectorAll(type){return this.children.filter(k=>k.tag===type)}
 }
}
const nodes=new Map(),$=key=>{
 if(!nodes.has(key))nodes.set(key,el(key))
 return nodes.get(key)
}
const ctx={anim:null,
 rows,printed,titles,location,history,$,el,edition,license,tamilCitation,
 tamilCredit:ref=>el('small',tamilRevision(ref)),document:{documentElement:{},body:el('body')},book:true,ik:true,name:'Ilangkural',
 stage:$('#stage'),box:$('#content'),window:{},
 dialog:{close(){this.open=false},showModal(){this.open=true}},pref:key=>memory.get(key),remember:(key,value)=>memory.set(key,value),
 tamil:false,walk:null,saved:new Set(),draw(){},pos:0
}
ctx.document.getElementById=id=>$('#'+id)
ctx.document.createElement=el
const switcher=readFileSync(new URL('sections.mjs',import.meta.url),'utf8')
runInNewContext(switcher.slice(switcher.indexOf('function sectionItems(')).replace('export function','function'),ctx)
runInNewContext([
 between('function words(','function languageUI('),
 between('const themesTogether=','const cycle='),
 between('function link(label','const lenses='),
 between('function makeButton(',"$('#close').onclick"),
 between('function scene(n)','function gallery('),
 between('function original(ref)','function bookList('),
 between('function openBookPanel(','function setupBook('),
 between('function select(i,push=','function resolve('),
 between('function refreshBookNavigation(','function toolSheet('),
 "function bookPanelContent(panel){ document.panel=panel }"
].join('\n'),ctx)
const {bookRoute,bookMatches,bookHome,bookEnglish,select}=ctx
const landing=readFileSync(new URL('index.html',import.meta.url),'utf8')
assert.match(landing,/<nav id=lotusJourneys[^>]*>\s*<a id=giftJourney href="\/krishnaverse#darshan\/request\/en"/)
assert.match(landing,/<a id=timeJourney href="\/krishnaverse#chakra\/ages\/satya\/en"/)
assert.match(landing,/<button type=button class=logo id=sectionsButton aria-haspopup=dialog/)
assert.match(source,/class="logo" id="sectionsButton" aria-haspopup="dialog"/)
const {readerEntry,childEntry,childHash,sectionChooser}=ctx
for(const ta of [false,true]){
 const lang=ta?'ta':'en'
 for(const active of ['gita','book','time','gift','kids']){
  let pauses=0
  sectionChooser(active,ta,active==='kids'?()=>pauses++:null)
  $('#sectionsButton').onclick()
  const panel=ctx.document.body.children.at(-1)
  assert.equal(panel.lang,lang)
  assert.equal(panel.open,true)
  assert.equal(pauses,active==='kids'?1:0)
  const items=panel.children[1].children
  assert.equal(items.length,5)
  assert.equal(items.filter(item=>item['aria-current']==='page').length,1)
  const all=items.map(a=>new URL(a.href,'http://127.0.0.1'))
  assert.deepEqual(all.map(u=>u.pathname+u.hash),[
   '/krishnaverse#gita/'+lang,
   '/krishnaverse/ilangkural#book/'+lang,
   '/krishnaverse#chakra/ages/satya/'+lang,
   '/krishnaverse#darshan/request/'+lang,
   '/krishnaverse#kids/1/'+lang
  ])
  assert.equal(readerEntry(all[0].hash,false).tamil,ta)
  assert.equal(readerEntry(all[1].hash,true).tamil,ta)
  assert.equal(readerEntry(all[1].hash,false),null)
  assert.equal(fromHash(all[2].hash).k,+ta)
  assert.equal(route(all[3].hash).lang,lang)
  assert.equal(childEntry(all[4].hash,!ta).tamil,ta)
  const current=items[['gita','book','time','gift','kids'].indexOf(active)]
  assert.equal(current['aria-current'],'page')
  let prevented=false
  current.onclick({preventDefault(){prevented=true}})
  assert.ok(prevented)
  assert.equal(panel.open,false)
 }
 for(let i=0;i<18;i++)for(const mode of [0,1,2]){
  const link=childHash(i,mode,lang),page=childEntry(link,!ta)
  assert.equal(page.index,i)
  assert.equal(page.mode,mode)
  assert.equal(page.tamil,ta)
  assert.equal(page.explicit,true)
  assert.equal(childEntry(childHash(i,mode),ta).tamil,ta)
 }
 assert.equal(childEntry('#kids/1/song',ta).mode,1)
 assert.equal(readerEntry('#gita/18.66/'+lang,false).ref,'18.66')
 assert.equal(readerEntry('#book/8.7/'+lang,true).ref,'8.7')
}
assert.ok(source.includes("tile(11,tr('Sacred time'"))
assert.ok(source.includes("box.append(door(tr('The Gift of Sight"))
ctx.stage.append(...titles.map(()=>el('button')))
assert.equal(rows.length,110)
assert.equal(bookRoute('','bad data').ref,'1.1')
for(const invalid of ['#chapter/0','#chapter/12','#chapter/08','#b/1.11','#b/8.7x','#kidsX']){
 const route=bookRoute(invalid,'3.8')
 assert.equal(route.missing,true)
 assert.equal(route.ref,'3.8')
}
for(const language of [false,true]){
 ctx.tamil=language
 ctx.lotusLinks()
 const lang=language?'ta':'en'
 const gift=new URL($('#giftJourney').href,'http://127.0.0.1')
 const time=new URL($('#timeJourney').href,'http://127.0.0.1')
 assert.equal($('#lotusJourneys').lang,lang)
 assert.equal($('#giftJourney span').textContent,language?'தெய்வீகப் பார்வை':'The Gift of Sight')
 assert.equal($('#timeJourney span').textContent,language?'புனிதக் காலம்':'Sacred Time')
 assert.equal(gift.pathname,'/krishnaverse')
 assert.equal(gift.hash,'#darshan/'+beats[0].id+'/'+lang)
 assert.deepEqual(route(gift.hash),{view:'darshan',index:0,lang})
 assert.equal(time.pathname,'/krishnaverse')
 assert.equal(time.hash,'#chakra/ages/satya/'+lang)
 const {s,k}=fromHash(time.hash)
 assert.equal(s.mode,0)
 assert.equal(s.pos[0],0)
 assert.equal(k,+language)
 for(const [i,r] of rows.entries()){
  location.hash='#b/'+r.ref
  bookHome()
  assert.equal(ctx.pos,i)
  assert.equal($('#prev').disabled,i===0)
  assert.equal($('#next').disabled,i===109)
  assert.equal($('#slider').value,i+1)
  assert.ok(ctx.document.title.includes((language?'குறள் ':'Verse ')+r.ref))
  assert.equal($('#name').textContent,r.title)
  assert.equal($('#name').lang,lang)
  assert.equal($('#bookPosition').textContent,(i+1)+' / 110')
  assert.equal(ctx.stage.children.findIndex(b=>b['aria-current']==='location'),Math.floor(i/10))
  const [ta,en]=printed[r.ref]
  const [figure,byline,illustration,note,actions]=$('#story').children
  assert.ok(byline.textContent.includes('IK · Infinite Krishna'))
  const [panel,caption,adaptation]=figure.children
  assert.equal(panel.alt,ta)
  assert.equal(panel.lang,'ta')
  panel.onerror()
  assert.equal(panel.altView.textContent,ta)
  assert.equal(panel.altView.lang,'ta')
  assert.equal(caption.lang,'en')
  assert.equal(caption.textContent,bookEnglish(r.ref))
  assert.equal(Boolean(adaptation),r.ref==='8.7')
  const [pair,gita]=actions.children
  assert.equal(gita.href,'/krishnaverse#gita/'+r.bg+'/'+lang)
  assert.equal(readerEntry(new URL(gita.href,'http://127.0.0.1').hash,false).ref,r.bg)
  assert.equal(ctx.readerHref(r.ref,true),'/krishnaverse/ilangkural#book/'+r.ref+'/'+lang)
  pair.onclick()
  const [, ,pairedNote, ,sanskrit]=ctx.box.children
  const translation=ctx.box.children.find(n=>n.className==='translation')
  const [link,tools]=ctx.box.children.slice(-2)
  assert.equal(sanskrit.lang,'sa')
  assert.equal(sanskrit.textContent,edition.get(r.bg).sa)
  assert.equal(translation.lang,lang)
  assert.equal(translation.textContent,edition.get(r.bg)[lang])
  if(language){
   assert.ok(ctx.box.children.some(n=>n.textContent===tamilRevision(r.bg)))
   const parallel=ctx.box.children.find(n=>n.className==='parallel')
   assert.equal(parallel.children[1].textContent,edition.get(r.bg).en)
   assert.ok(bookMatches(edition.get(r.bg).ta).includes(r))
  }
  assert.equal(link.href,gita.href)
  assert.equal(note.lang,lang)
  const copy=note.children[1].textContent
  assert.equal(pairedNote.children[1].textContent,copy)
  assert.ok(copy.length>50 && !/[\0�]/u.test(copy))
  assert.ok(bookMatches(copy).includes(r))
  assert.ok(!ctx.box.children.some(n=>n.textContent===r.question))
  assert.equal(tools.children.length,2)
  assert.equal(actions.children[2].textContent,tools.children[1].textContent)
  const file=ctx.bookText(r)
  assert.ok(file.includes(edition.get(r.bg)[lang])&&file.includes(license))
  if(language)assert.ok(file.includes(tamilRevision(r.bg)))
  assert.ok(file.includes(copy)&&file.includes(ta)&&file.includes(gita.href)&&file.includes('IK · Infinite Krishna'))
  assert.equal(bookEnglish(r.ref),r.ref==='8.7'?'In a blink he dives deep, and becomes a child of the shore.':en)
  assert.equal(bookMatches(r.ref.replace('.',':'))[0],r)
  assert.ok(bookMatches(ta.normalize('NFD')).includes(r))
  assert.ok(bookMatches(bookEnglish(r.ref).toUpperCase()).includes(r))
 }
}
for(let i=1;i<=11;i++){
 assert.equal(bookMatches(String(i)).length,10)
 for(const title of titles[i-1])assert.ok(bookMatches(title).some(r=>r.ref===i+'.1'))
 assert.equal(bookRoute('#chapter/'+i,'2.2').panel,'chapter/'+i)
}
assert.equal(bookMatches('௮ : ௭')[0].ref,'8.7')
assert.equal(bookMatches('1.1').length,1)
assert.equal(bookMatches('1.10')[0].ref,'1.10')
assert.equal(bookMatches('  ').length,0)
assert.equal(bookMatches('0').length,0)
assert.equal(bookMatches('11.11').length,0)
assert.equal(bookMatches('<img>').length,0)
// A new visit resumes the last chosen reading, never a half-completed drag.
location.hash='#b/8.7';bookHome()
select(43,false,false)
location.hash='';bookHome()
assert.equal(location.hash,'#b/8.7')
for(const panel of ['chapters','find','saved']){
 history.pushState({bookFrom:'8.7'},'','#'+panel);bookHome()
 assert.equal(ctx.document.panel,panel)
 assert.equal(rows[ctx.pos].ref,'8.7')
 select(109)
 assert.equal(location.hash,'#b/11.10')
 history.back();bookHome()
 assert.equal(location.hash,'#b/8.7')
 assert.equal(rows[ctx.pos].ref,'8.7')
}
// Route aliases into the actual reader resolver, including return to a saved verse.
ctx.fallback='1.1'
ctx.refreshPaths=()=>{}
ctx.resolvePath=()=>false
runInNewContext(between('function languageUI(','function languageChange(')+'\n'+between('function resolve(){','function browse('),ctx)
for(const lang of ['en','ta']){
 const ta=lang==='ta'
 for(const ref of ['1.1','8.7','11.10']){
  location.hash='#book/'+ref+'/'+lang
  ctx.resolve()
  assert.equal(location.hash,'#b/'+ref)
  assert.equal(rows[ctx.pos].ref,ref)
  assert.equal(ctx.tamil,ta)
  assert.equal($('#name').lang,lang)
  assert.equal($('#bg').href,'/krishnaverse#gita/'+lang)
  assert.equal($('#little').href,'/krishnaverse#kids/1/'+lang)
  location.hash='#book/'+lang
  ctx.resolve()
  assert.equal(location.hash,'#b/'+ref)
 }
}
const gita={...ctx,book:false,ik:false,rows:[...edition.values()],fallback:'2.47',select(i){this.pos=i}}
runInNewContext([
 between('function words(','function languageChange('),
 between('function resolve(){','function browse('),
 'function select(i){pos=i}'
].join('\n'),gita)
for(const lang of ['en','ta']){
 for(const ref of ['','2.47/','11.8/','18.66/']){
  location.hash='#gita/'+ref+lang
  gita.resolve()
  assert.equal(gita.tamil,lang==='ta')
  assert.equal(location.hash,'#'+(ref.slice(0,-1)||'2.47'))
  assert.equal(gita.rows[gita.pos].ref,location.hash.slice(1))
  assert.equal($('#ik').href,'/krishnaverse/ilangkural#book/'+lang)
 }
}
// Exercise the actual Kids page entry point, including links generated by render().
const modes=[el('button'),el('button'),el('button')]
ctx.document.getElementById=id=>$('#'+id)
ctx.document.createElement=el
ctx.document.querySelectorAll=()=>modes
ctx.document.addEventListener=()=>{}
ctx.clearTimeout=clearTimeout
location.hash='#kids/1/en'
runInNewContext(source.slice(source.indexOf('function openGarden(){'))+'\nopenGarden()',ctx)
for(const lang of ['en','ta']){
 const ta=lang==='ta'
 for(let i=0;i<18;i++)for(const m of [0,1,2]){
  const hash=childHash(i,m,lang)
  location.hash=hash
  ctx.window.onhashchange()
  assert.equal(ctx.document.documentElement.lang,lang)
  assert.equal(location.hash,hash)
  assert.equal(modes[m]['aria-pressed'],'true')
  const passage=readerEntry(new URL($('#verse').href,'http://127.0.0.1').hash,false)
  assert.equal(passage.tamil,ta)
  assert.ok(edition.has(passage.ref))
  assert.equal(parseInt(passage.ref),i+1)
 }
 $('#next').onclick()
 assert.equal(location.hash,'#kids/1/chant/'+lang)
 $('#lang').onclick()
 assert.equal(location.hash,'#kids/1/chant/'+(ta?'en':'ta'))
 $('#sectionsButton').onclick()
 const menu=ctx.document.body.children.at(-1)
 assert.equal(menu.open,true)
 assert.equal(menu.children[1].children[4]['aria-current'],'page')
 menu.close()
}
console.log('PASS · Ilangkural. 220 paired readings and Tamil image fallbacks, 11 chapter links, Tamil and English lookup, resume, Back, panel history, all five destinations and 108 Kids routes.')
