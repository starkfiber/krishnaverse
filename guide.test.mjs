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
const o={authorized:true,consent:true,key:'fixture',model:'mock',transport:mock('Focus on the action.')};
for(const change of [{authorized:false},{consent:false},{key:''},{model:''}])await assert.rejects(chat(p,{...o,...change}));
for(const change of [{ref:'0.0'},{ref:'ilangkural'},{name:'private'},{persona:'teacher'},{language:'unknown'},...['hi',[],[' '],['a@b'],['https://example.org'],['1','2','3','4'],['a'.repeat(361)]].map(messages=>({messages}))])assert.equal(valid({...p,...change}),false);
assert.equal(calls,0);
assert.equal((await chat(p,o)).text,'Focus on the action.');
assert.equal((await chat({...p,language:'ta'},{...o,transport:mock('கவனம் செலுத்துங்கள்.')})).language,'ta');
for(const value of ['BG 99.9','<script>','OUTSIDE','I am Krishna','“invented quote”','www.example.org'])assert.equal((await chat(p,{...o,transport:mock(value)})).outside,true);
await assert.rejects(chat(p,{...o,transport:async()=>new Response('',{status:429})}));
console.log('PASS access, schema, history, citations, languages, refusals and outage');
