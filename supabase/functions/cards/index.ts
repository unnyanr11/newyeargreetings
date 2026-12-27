import { createClient } from "npm:@supabase/supabase-js@2.89.0";
const url=Deno.env.get("SUPABASE_URL")!;const secrets=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")??"{}");const key=secrets.default??Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!key)throw new Error("Missing server credentials");
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info, x-device-time","Access-Control-Max-Age":"86400","Vary":"Origin"};
function json(body:unknown,status=200,extraHeaders:Record<string,string>={}){return new Response(JSON.stringify(body),{status,headers:{...CORS,...extraHeaders,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff"}})}
function validZone(z:unknown):z is string{if(typeof z!=="string"||z.length>80)return false;try{new Intl.DateTimeFormat("en-US",{timeZone:z}).format(0);return true}catch{return false}}
function releaseInstant(zone:string){const target=Date.UTC(2027,0,1);let guess=target;const f=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});for(let i=0;i<5;i++){const p=Object.fromEntries(f.formatToParts(new Date(guess)).filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));const shown=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);const next=guess+(target-shown);if(next===guess)break;guess=next}return new Date(guess)}
function randomId(){const b=crypto.getRandomValues(new Uint8Array(24));let s="";for(const n of b)s+=String.fromCharCode(n);return btoa(s).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")}
function randomSecret(){const b=crypto.getRandomValues(new Uint8Array(32));let s="";for(const n of b)s+=String.fromCharCode(n);return btoa(s).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")}
async function secretHash(s:string){const b=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));return "\\x"+[...b].map(x=>x.toString(16).padStart(2,"0")).join("")}
function clean(v:unknown,n:number){return typeof v==="string"?v.trim().slice(0,n):""}
async function limited(req:Request,scope:string,limit:number,windowSeconds=3600){
 const ip=req.headers.get("cf-connecting-ip")?.trim()||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(scope+":"+ip));
 const hash=[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
 const {data,error}=await db.rpc("consume_mailbox_rate_limit",{p_bucket_key:hash,p_limit:limit,p_window_seconds:windowSeconds});
 if(error){console.error("rate_limit_unavailable",error.code);return {allowed:false,unavailable:true}}
 return {allowed:data===true,unavailable:false};
}
function rateLimited(result:{allowed:boolean;unavailable:boolean},windowSeconds:number){
 return json({message:result.unavailable?"Security check temporarily unavailable. Please try again shortly.":"Too many requests. Please wait before trying again."},result.unavailable?503:429,{"Retry-After":String(windowSeconds)});
}
function clientClockOutOfRange(req:Request){const raw=req.headers.get("x-device-time");const deviceTime=raw===null?NaN:Number(raw);return !Number.isFinite(deviceTime)||Math.abs(Date.now()-deviceTime)>10*60*1000}
async function messageCount(id:number){const {count,error}=await db.from("mailbox_messages").select("id",{count:"exact",head:true}).eq("mailbox_id",id);if(error)throw error;return count??0}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:CORS});
 const requestUrl=new URL(req.url);const path=requestUrl.pathname;if(Number(req.headers.get("content-length")||0)>4096)return json({message:"Request too large."},413);
 if(req.method==="POST"&&/\/mailboxes\/?$/.test(path)){
  const gate=await limited(req,"mailbox-create",5,3600);if(!gate.allowed)return rateLimited(gate,3600);
  let body:any;try{body=await req.json()}catch{return json({message:"Invalid JSON."},400)}
  const ownerName=clean(body.ownerName,48),zone=body.timeZone,browserId=clean(body.browserId,64);
  if(!ownerName||!validZone(zone)||!/^[a-f0-9-]{36}$/i.test(browserId))return json({message:"Enter your name and use a valid browser profile."},400);
  const {data:existing,error:lookupError}=await db.from("mailboxes").select("public_id,release_at").eq("browser_id",browserId).maybeSingle();
  if(lookupError)return json({message:"Mailbox service unavailable."},503);
  if(existing)return json({id:existing.public_id,releaseAt:existing.release_at,alreadyExists:true,ownerLinkAvailable:false},200);
  const release=releaseInstant(zone);if(release.getTime()<=Date.now())return json({message:"The 2027 reveal time has already passed in your timezone."},409);
  const publicId=randomId(),ownerToken=randomSecret(),ownerTokenHash=await secretHash(ownerToken);const {error}=await db.from("mailboxes").insert({public_id:publicId,owner_name:ownerName,browser_id:browserId,release_at:release.toISOString(),owner_token_hash:ownerTokenHash});
  if(error){if(error.code==="23505"){const {data:again}=await db.from("mailboxes").select("public_id,release_at").eq("browser_id",browserId).maybeSingle();if(again)return json({id:again.public_id,releaseAt:again.release_at,alreadyExists:true})}console.error("mailbox_create",error.code);return json({message:"Could not create mailbox. Try again."},503)}
  return json({id:publicId,ownerToken,releaseAt:release.toISOString(),messageCount:0},201)
 }
 const submit=path.match(/\/mailboxes\/([A-Za-z0-9_-]{32})\/messages\/?$/);
 if(req.method==="POST"&&submit){
  const gate=await limited(req,"message-submit",30,3600);if(!gate.allowed)return rateLimited(gate,3600);
  let body:any;try{body=await req.json()}catch{return json({message:"Invalid JSON."},400)}
  const senderName=clean(body.senderName,48),message=clean(body.message,420),letterStyle=clean(body.letterStyle,16)||"classic";if(!senderName||!message)return json({message:"Please enter your name and message."},400);if(!["classic","rose","midnight","emerald","lavender","sunset"].includes(letterStyle))return json({message:"Choose a valid letter design."},400);
  const {data:box,error}=await db.from("mailboxes").select("id,release_at").eq("public_id",submit[1]).maybeSingle();if(error)return json({message:"Mailbox service unavailable."},503);if(!box)return json({message:"Mailbox not found."},404);
  if(Date.now()>=new Date(box.release_at).getTime())return json({message:"This mailbox is sealed for submissions now. The messages are ready to reveal."},409);
  const {error:insertError}=await db.from("mailbox_messages").insert({mailbox_id:box.id,sender_name:senderName,message,letter_style:letterStyle});if(insertError){console.error("message_submit",insertError.code);return json({message:"Could not save your message. Please try again."},503)}
  try{return json({saved:true,messageCount:await messageCount(box.id)},201)}catch{return json({saved:true},201)}
 }
 const ownerOpen=path.match(/\/owner\/([A-Za-z0-9_-]{40,50})\/messages\/(\d+)\/open\/?$/);
 if(req.method==="POST"&&ownerOpen){
  const messageId=Number(ownerOpen[2]);if(!Number.isSafeInteger(messageId)||messageId<1)return json({message:"Invalid letter."},400);
  const hash=await secretHash(ownerOpen[1]);
  const {data:box,error}=await db.from("mailboxes").select("id,release_at").eq("owner_token_hash",hash).maybeSingle();
  if(error)return json({message:"Mailbox service unavailable."},503);if(!box)return json({message:"Owner link is invalid or expired."},404);
  if(Date.now()<new Date(box.release_at).getTime())return json({message:"This letter is still sealed."},409);
  if(clientClockOutOfRange(req))return json({message:"Your device clock must be within 10 minutes of internet time."},403);
  const {data:letter,error:openError}=await db.from("mailbox_messages").update({opened_at:new Date().toISOString()}).eq("mailbox_id",box.id).eq("id",messageId).is("opened_at",null).select("id,sender_name,message,letter_style,opened_at").maybeSingle();
  if(openError){console.error("owner_letter_open",openError.code);return json({message:"This letter could not be opened. Please try again."},503)}
  if(!letter)return json({message:"This letter has already been opened and cannot be opened again."},409);
  return json({opened:true,letter});
 }
 const ownerDelete=path.match(/\/owner\/([A-Za-z0-9_-]{40,50})\/messages\/(\d+)\/delete\/?$/);
 if(req.method==="POST"&&ownerDelete){
  const messageId=Number(ownerDelete[2]);if(!Number.isSafeInteger(messageId)||messageId<1)return json({message:"Invalid letter."},400);
  const gate=await limited(req,"owner-letter-delete",60,3600);if(!gate.allowed)return rateLimited(gate,3600);
  const hash=await secretHash(ownerDelete[1]);
  const {data:box,error}=await db.from("mailboxes").select("id,release_at").eq("owner_token_hash",hash).maybeSingle();
  if(error)return json({message:"Mailbox service unavailable."},503);if(!box)return json({message:"Owner link is invalid or expired."},404);
  if(Date.now()<new Date(box.release_at).getTime())return json({message:"Letters cannot be deleted before the reveal."},409);
  if(clientClockOutOfRange(req))return json({message:"Your device clock must be within 10 minutes of internet time."},403);
  const {data:deleted,error:deleteError}=await db.from("mailbox_messages").delete().eq("mailbox_id",box.id).eq("id",messageId).not("opened_at","is",null).select("id");
  if(deleteError){console.error("owner_letter_delete",deleteError.code);return json({message:"The letter could not be deleted. Please try again."},503)}
  if(!deleted?.length)return json({message:"This opened letter no longer exists."},404);
  let total=0;try{total=await messageCount(box.id)}catch{return json({deleted:true,messageCount:null})}
  return json({deleted:true,messageCount:total});
 }
 const owner=path.match(/\/owner\/([A-Za-z0-9_-]{40,50})\/?$/);
 if(req.method==="GET"&&owner){
  const hash=await secretHash(owner[1]);
  const {data:box,error}=await db.from("mailboxes").select("id,public_id,owner_name,release_at").eq("owner_token_hash",hash).maybeSingle();
  if(error)return json({message:"Mailbox service unavailable."},503);if(!box)return json({message:"Owner link is invalid or expired."},404);
  let total=0;try{total=await messageCount(box.id)}catch{return json({message:"Mailbox service unavailable."},503)}
  const summary={owner:true,id:box.public_id,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:total};
  if(Date.now()<new Date(box.release_at).getTime())return json({...summary,released:false,summary:true});
  if(clientClockOutOfRange(req))return json({...summary,released:false,clockMismatch:true,summary:true});
  if(requestUrl.searchParams.get("summary")==="1")return json({...summary,released:true,summary:true});
  const {data:messages,error:messageError}=await db.from("mailbox_messages").select("id,sender_name,letter_style,opened_at").eq("mailbox_id",box.id).order("id",{ascending:true}).limit(500);
  if(messageError)return json({message:"Messages could not be loaded."},503);
  return json({owner:true,released:true,id:box.public_id,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:total,messages:messages||[]});
 }
 const get=path.match(/\/mailboxes\/([A-Za-z0-9_-]{32})\/?$/);
 if(req.method==="GET"&&get){
  const {data:box,error}=await db.from("mailboxes").select("id,owner_name,release_at").eq("public_id",get[1]).maybeSingle();if(error)return json({message:"Mailbox service unavailable."},503);if(!box)return json({message:"Mailbox not found."},404);
  if(Date.now()<new Date(box.release_at).getTime()){try{return json({released:false,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:await messageCount(box.id)})}catch{return json({released:false,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:null})}}
  if(clientClockOutOfRange(req))return json({released:false,clockMismatch:true,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:await messageCount(box.id)});
  let total=0;try{total=await messageCount(box.id)}catch{return json({message:"Mailbox service unavailable."},503)}
  return json({released:true,ownerName:box.owner_name,releaseAt:box.release_at,messageCount:total,messages:[]})
 }
 return json({message:"Not found."},404)
});