import assert from 'node:assert/strict';
import {chat,valid} from './guide-api.mjs';
const p={ref:'2.47',language:'en',messages:['I fear failure','What can I do?']};
let calls=0;
function mock(content){
 return async(url,init)=>{
  calls++;assert.equal(url,'https://api.deepseek.com/chat/completions');
  const body=JSON.parse(init.body);
  assert.equal(body.tools,undefined);assert.match(body.messages[0].content,/Thy business/);
  assert.deepEqual(JSON.parse(body.messages[1].content).questions,p.messages);
  return Response.json({choices:[{finish_reason:'stop',message:{content}}]})
 }
}
const o={authorized:true,consent:true,key:'fixture',model:'mock',transport:mock('PRACTISE')};
for(const change of [{authorized:false},{consent:false},{key:''},{model:''}])await assert.rejects(chat(p,{...o,...change}));
for(const change of [{ref:'0.0'},{ref:'ilangkural'},{name:'private'},{persona:'teacher'},{language:'unknown'},...['hi',[],[' '],['a@b'],['https://example.org'],['1','2','3','4'],['a'.repeat(361)]].map(messages=>({messages}))])assert.equal(valid({...p,...change}),false);
assert.equal(calls,0);
assert.equal((await chat(p,o)).text,'Think of one task you have been putting off. Give it ten minutes of wholehearted care.');
assert.equal((await chat({...p,language:'ta'},{...o,transport:mock('REFLECT')})).text.includes('கிருஷ்ணர்'),true);
for(const value of ['BRIDGE','__proto__','constructor','REFLECT plus text','Trust me and abandon your responsibilities','BG 99.9','<script>','OUTSIDE','I am Krishna','“invented quote”','www.example.org'])assert.equal((await chat(p,{...o,transport:mock(value)})).outside,true);
await assert.rejects(chat(p,{...o,transport:async()=>new Response('',{status:429})}));
console.log('PASS access, schema, history, citations, languages, refusals and outage');
import {readFileSync} from 'node:fs';
const reader=readFileSync('stars.js','utf8'),api=readFileSync('guide-api.mjs','utf8');
const extract=s=>JSON.parse(s.split('const pathNotes=')[1].split(';\n')[0]);
const notes=extract(reader),edition=JSON.parse(readFileSync('gita.json','utf8')).rows;
assert.deepEqual(notes,extract(api));
assert.equal(edition.length,701);
assert.equal(new Set(edition.map(r=>r.ref)).size,701);
for(const [ref,values] of Object.entries(notes)){
 const row=edition.find(r=>r.ref===ref);
 assert.ok(row.sa&&row.en&&row.url.startsWith('https://en.wikisource.org/'));
 for(const language of ['en','ta'])for(const key of ['REFLECT','PRACTISE']){
  const result=await chat({...p,ref,language},{...o,transport:async(url,init)=>{
   assert.ok(JSON.parse(init.body).messages[0].content.includes(row.en));
   return Response.json({choices:[{finish_reason:'stop',message:{content:key}}]})
  }});
  assert.equal(result.ref,ref);
  assert.equal(result.text,values[(language==='ta'?3:0)+(key==='REFLECT'?1:2)]);
  assert.equal(/[஀-௿]/.test(result.text),language==='ta')
 }
}
console.log('PASS',Object.keys(notes).length*4,'passage-specific selections and reader consistency');
