import {hubOrigin,isHubHost,sfeUser} from '@/lib/sfe-hub-auth';
import {readHubJson} from '@/lib/sfe-hub-validation';
import {readFileSync} from 'node:fs';
import {explain} from './guide-api.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});
const usage=new Map<string,number>();
let windowStart=0,total=0,active=0;
export async function GET(){return reply({languages:['en','ta'],access:'verified',scope:'gita'})}
export async function POST(req:Request){
 try{
  if(!isHubHost(req)||req.headers.get('origin')!==hubOrigin())return reply({error:'origin'},403);
  const body=await readHubJson(req,512);
  if(!body.ok)return reply({error:'body'},body.status);
  const data=body.value as Record<string,unknown>;
  if(!data||data.consent!==true)return reply({error:'consent'},403);
  const {consent,...params}=data;
  if(Object.keys(params).sort().join(',')!=='language,persona,ref'||typeof params.ref!=='string'||!/^\d{1,2}\.\d{1,2}$/.test(params.ref)||!['teacher','companion','glossary'].includes(String(params.persona))||!['ta','en'].includes(String(params.language)))return reply({error:'selection'},400);
  const user=await sfeUser(req.headers);
  if(!user)return reply({error:'login'},401);
  if(!user.emailVerified)return reply({error:'verify'},403);
  const now=Date.now();
  if(now-windowStart>=3600000){windowStart=now;total=0;usage.clear()}
  const used=usage.get(user.id)||0;
  if(active>=3||used>=8||total>=60)return reply({error:'limit'},429);
  usage.set(user.id,used+1);total++;active++;
  try{
   const {key,model}=JSON.parse(readFileSync('/etc/sfe-krishnaverse/provider.json','utf8'));
   const answer=await explain(params,{key,model,authorized:true,consent});
   return reply(answer);
  }finally{active--}
 }catch{return reply({error:'unavailable'},503)}
}
