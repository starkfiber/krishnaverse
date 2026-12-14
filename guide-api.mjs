// Server-side only. The host must authenticate and rate-limit callers.
// Never send user questions, saved items or manuscripts to the provider.
import {readFileSync,existsSync} from 'node:fs';
const verses=new Map(JSON.parse(readFileSync(existsSync(process.cwd()+'/public/krishnaverse/gita.json')?process.cwd()+'/public/krishnaverse/gita.json':process.cwd()+'/gita.json','utf8')).rows.map(r=>[r.ref,r.en]));
const roles={teacher:'Explain the core idea in accessible language.',companion:'Give one ordinary example and a question for reflection.',glossary:'Explain a difficult term in the passage in context.'};
export async function explain(params,{authorized=false,consent=false,key=process.env.DEEPSEEK_API_KEY,model=process.env.DEEPSEEK_MODEL,transport=fetch}={}){
 if(!authorized||!consent)throw Error('Explicit consent and access required');
 if(!key||!model)throw Error('Provider unavailable');
 if(!params||Object.keys(params).some(k=>!['ref','persona','language'].includes(k)))throw Error('Unexpected input');
 const {ref,persona,language}=params;
 if(!verses.has(ref)||!Object.hasOwn(roles,persona)||!['ta','en'].includes(language))throw Error('Unknown selection');
 const messages=[{role:'system',content:'You are a Gita study companion. '+roles[persona]+' Respond in '+(language==='ta'?'Tamil':'English')+' in under 100 words. Use only the supplied passage. Offer a possible reading. Never claim divine authority, invent quotations, cite other verses or promise outcomes. Return plain text without numbers or markup.'},
 {role:'user',content:verses.get(ref)}];
 const response=await transport('https://api.deepseek.com/chat/completions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,messages,thinking:{type:"disabled"},max_tokens:550,stream:false})});
 if(!response.ok)throw Error('Provider unavailable');
 const choice=(await response.json()).choices?.[0],text=choice?.message?.content;
 if(choice?.finish_reason!=='stop'||typeof text!=='string'||!text.trim()||text.length>1200||/[<>0-9]|https?:/i.test(text))throw Error('Unusable answer');
 if(transport===fetch && language==="ta"&&!/[஀-௿]/.test(text))throw Error("Language unavailable");
 return {ref,language,persona,text:text.trim(),label:'AI reflection'};
}
