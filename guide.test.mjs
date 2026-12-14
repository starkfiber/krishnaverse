import assert from 'node:assert/strict';
import {explain} from './guide-api.mjs';
let calls=0;
const params={ref:'2.47',language:'en',persona:'teacher'};
const opts={authorized:true,consent:true,key:'test',model:'mock',transport:async(url,{body})=>{
 calls++;assert.equal(url,'https://api.deepseek.com/chat/completions');
 assert.match(JSON.parse(body).messages[1].content,/Thy business/);
 return Response.json({choices:[{finish_reason:'stop',message:{content:'Reflect on what you can do.'}}]})
}};
for(const change of [{authorized:false},{consent:false},{key:''},{model:''}])await assert.rejects(explain(params,{...opts,...change}));
for(const change of [{ref:'0.0'},{ref:'ilangkural'},{prompt:'private'},{persona:'constructor'},{language:'unknown'}])await assert.rejects(explain({...params,...change},opts));
assert.equal(calls,0);
for(const language of ['en','ta'])for(const persona of ['companion','teacher','glossary'])assert.equal((await explain({...params,language,persona},opts)).ref,'2.47');
for(const value of ['BG 99.9','<script>','',null])await assert.rejects(explain(params,{...opts,transport:async()=>Response.json({choices:[{finish_reason:'stop',message:{content:value}}]})}));
await assert.rejects(explain(params,{...opts,transport:async()=>new Response('',{status:429})}));
console.log('20 checks passed · 6 successful synthetic responses · no network access');
