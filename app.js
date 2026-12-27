const API_BASE="https://lzbtieafktfgscrainjz.supabase.co/functions/v1/cards",API_KEY="sb_publishable_4ntEuc6A1r7tcaAgAXkEDA_u-O4R2SE";
// Register the primary mailbox action before optional UI initialization.
document.addEventListener("click",e=>{const trigger=e.target instanceof Element?e.target.closest("[data-create-mailbox]"):null;if(trigger){e.preventDefault();showCreate()}});
setTimeout(()=>{try{if(!socialPopupState().welcomeDismissed)showGlobalFriendsPopup("welcome")}catch(error){console.error("Welcome popup failed to open:",error)}},900);
const $=id=>document.getElementById(id),zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
const headers={Accept:"application/json","Content-Type":"application/json",apikey:API_KEY},OWNER_KEY="midnight-mail-owner-v1",BROWSER_KEY="midnight-mail-browser-v1",OWNER_TOKEN_KEY="midnight-mail-owner-token-v1";
let mailboxId=null,toastTimer=null,currentPage="",pendingMailboxId=null,ownerMessages=[],releaseTimer=null,ownerReleased=false;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
function browserId(){let id=get(BROWSER_KEY);if(!id){id=crypto.randomUUID();if(!set(BROWSER_KEY,id))throw Error("Enable browser storage to create your mailbox.")}return id}
function toast(s){const t=$("toast");if(!t)return;t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2500)}
function urlFor(id){return location.origin+"/mailbox/"+encodeURIComponent(id)}
function ownerUrl(token){return location.origin+"/my-mailbox/"+encodeURIComponent(token)}

function publicMailboxShareText(link){
 return "Leave me a New Year wish: "+String(link||"").trim();
}
function mmRoundRect(ctx,x,y,w,h,r){
 const radius=Math.min(r,w/2,h/2);
 ctx.beginPath();ctx.moveTo(x+radius,y);ctx.arcTo(x+w,y,x+w,y+h,radius);ctx.arcTo(x+w,y+h,x,y+h,radius);ctx.arcTo(x,y+h,x,y,radius);ctx.arcTo(x,y,x+w,y,radius);ctx.closePath();
}
function mmWrapText(ctx,value,maxWidth,maxLines){
 const words=String(value||"").trim().split(/\s+/).filter(Boolean),lines=[];let line="";
 for(const word of words){
  const next=line?line+" "+word:word;
  if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word;if(lines.length>=maxLines)break}else line=next;
 }
 if(line&&lines.length<maxLines)lines.push(line);
 if(words.length&&lines.length===maxLines){
  const joined=lines.join(" ");if(joined.length<String(value||"").trim().length)lines[lines.length-1]=lines[lines.length-1].replace(/[.,;:]?$/,"…");
 }
 return lines;
}
function mmDrawSpark(ctx,x,y,size,color,alpha=1){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-size);ctx.quadraticCurveTo(x+size*.18,y-size*.18,x+size,y);ctx.quadraticCurveTo(x+size*.18,y+size*.18,x,y+size);ctx.quadraticCurveTo(x-size*.18,y+size*.18,x-size,y);ctx.quadraticCurveTo(x-size*.18,y-size*.18,x,y-size);ctx.fill();ctx.restore();
}
function mmDrawEnvelope(ctx,cx,cy,scale,gold,ink,paper){
 const w=170*scale,h=112*scale,x=cx-w/2,y=cy-h/2;
 ctx.save();ctx.shadowColor="rgba(0,0,0,.24)";ctx.shadowBlur=22*scale;ctx.shadowOffsetY=9*scale;
 const gradient=ctx.createLinearGradient(x,y,x+w,y+h);gradient.addColorStop(0,"#fffaf0");gradient.addColorStop(1,paper);
 ctx.fillStyle=gradient;mmRoundRect(ctx,x,y,w,h,12*scale);ctx.fill();ctx.shadowColor="transparent";
 ctx.strokeStyle=gold;ctx.lineWidth=3*scale;mmRoundRect(ctx,x,y,w,h,12*scale);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+3*scale,y+5*scale);ctx.lineTo(cx,y+h*.62);ctx.lineTo(x+w-3*scale,y+5*scale);ctx.moveTo(x+3*scale,y+h-5*scale);ctx.lineTo(cx,y+h*.57);ctx.lineTo(x+w-3*scale,y+h-5*scale);ctx.stroke();
 ctx.fillStyle=gold;ctx.beginPath();ctx.arc(cx,y+h*.57,18*scale,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=ink;ctx.font="bold "+(19*scale)+"px Georgia,serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("✦",cx,y+h*.57+1*scale);
 ctx.restore();
}
function mailboxInvitationOptions(link,format="portrait",filename="midnight-mail-invitation.png"){
 return {kind:"invite",eyebrow:"A LITTLE NOTE FOR 2027",title:"Leave me a New Year wish",body:"Send me a personal New Year wish for 2027.",footer:"A PERSONAL WISH. A FRESH NEW YEAR.",letterStyle:"classic",link,format,filename,shareText:format==="square"?publicMailboxShareText(link):"",shareTarget:format==="square"?"whatsapp":"instagram"};
}
function mmDrawFirework(ctx,cx,cy,r,color,phase=0){
 ctx.save();ctx.translate(cx,cy);ctx.rotate(phase);ctx.lineCap="round";
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,inner=r*(i%2?.69:.52),outer=r*(i%3?.91:1.12);
  ctx.strokeStyle=color;ctx.globalAlpha=i%3?.78:.98;ctx.lineWidth=i%4?3.2:5;
  ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);ctx.stroke();
  if(i%2===0){ctx.globalAlpha=.8;ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(a)*outer,Math.sin(a)*outer,3.2,0,Math.PI*2);ctx.fill()}
 }
 ctx.globalAlpha=1;ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.45;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();
}
function mmDrawRibbon(ctx,cx,cy,w,h,color){
 ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=24;
 mmRoundRect(ctx,cx-w/2,cy-h/2,w,h,h/2);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle="#10213a";ctx.font="bold "+Math.round(h*.42)+"px Arial,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("YOU’RE INVITED",cx,cy+1);ctx.restore();
}
const SHARE_IMAGE_CACHE_DB="midnight-mail-share-images-v1";
const SHARE_IMAGE_CACHE_STORE="images";
const shareImageMemoryCache=new Map();
function shareImageCacheKey(o){
 const format=o.format==="square"||o.layout==="square"?"square":"portrait";
 const style=["classic","rose","midnight","emerald","lavender","sunset"].includes(o.letterStyle)?o.letterStyle:"classic";
 return [format,style,o.link||"",o.title||"",o.body||"",o.eyebrow||"",o.message||"",o.sender||""].join("|");
}
function openShareImageCache(){
 return new Promise((resolve,reject)=>{
  if(!("indexedDB" in window)){reject(new Error("Browser image storage unavailable."));return}
  const request=indexedDB.open(SHARE_IMAGE_CACHE_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(SHARE_IMAGE_CACHE_STORE))db.createObjectStore(SHARE_IMAGE_CACHE_STORE)};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error("Could not open browser image storage."));
 });
}
async function getCachedShareImage(o){
 const key=shareImageCacheKey(o);
 if(shareImageMemoryCache.has(key))return shareImageMemoryCache.get(key);
 try{
  const db=await openShareImageCache();
  const blob=await new Promise((resolve,reject)=>{
   const tx=db.transaction(SHARE_IMAGE_CACHE_STORE,"readonly"),request=tx.objectStore(SHARE_IMAGE_CACHE_STORE).get(key);
   request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);
  });db.close();
  if(!blob)return null;
  const file=new File([blob],o.filename||"midnight-mail.png",{type:"image/png"});
  shareImageMemoryCache.set(key,file);return file;
 }catch{return null}
}
async function cacheShareImage(o,file){
 const key=shareImageCacheKey(o);shareImageMemoryCache.set(key,file);
 try{
  const db=await openShareImageCache();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(SHARE_IMAGE_CACHE_STORE,"readwrite");
   tx.objectStore(SHARE_IMAGE_CACHE_STORE).put(file.slice(0,file.size,"image/png"),key);
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error("Image cache write aborted."));
  });db.close();
 }catch{/* Keep the image in memory for this page session if persistent storage is unavailable. */}
}
async function getOrCreateShareImage(o){
 const cached=await getCachedShareImage(o);if(cached)return cached;
 const file=await makeStoryFile(o);await cacheShareImage(o,file);return file;
}
async function makeStoryFile(o){
 const square=o.format==="square"||o.layout==="square",width=1080,height=square?1080:1920;
 const palette=["classic","rose","midnight","emerald","lavender","sunset"].includes(o.letterStyle)?o.letterStyle:"classic";
 const palettes={
  classic:["#06152b","#18385a","#f5c96a","#fff3d8","#f8e7c4","#e7b85d"],
  rose:["#211326","#63334e","#ffc3d2","#fff0f2","#ffe1e9","#f39ab4"],
  midnight:["#030b20","#142c56","#f4d27d","#f7f0df","#dce6ff","#93b9ff"],
  emerald:["#061d1a","#145247","#e7ce83","#f4f8e9","#d9eedf","#a8d6a5"],
  lavender:["#17102e","#40336c","#e7c8ff","#fbf3ff","#eadfff","#b8a0ff"],
  sunset:["#28101d","#733b3c","#ffd09b","#fff0df","#ffe1bd","#ff9e78"]
 };
 const c=palettes[palette],canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image export is unavailable.");
 const bg=ctx.createLinearGradient(0,0,width,height);bg.addColorStop(0,c[0]);bg.addColorStop(.48,c[1]);bg.addColorStop(1,"#080d20");ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 const isInvite=o.kind==="invite"||!!(o.title||o.body||o.eyebrow);
 const glow=ctx.createRadialGradient(width*.5,height*(square?.43:.42),10,width*.5,height*(square?.43:.42),width*.72);glow.addColorStop(0,"rgba(255,218,140,.24)");glow.addColorStop(.55,"rgba(255,184,104,.07)");glow.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
 // Rich layered fireworks: large bursts in the upper sky and smaller bursts framing the poster.
 const bursts=square?[[145,145,94,c[2]],[900,160,112,c[5]],[145,820,62,c[5]],[930,830,70,c[2]],[540,95,45,c[2]]]:[[145,210,118,c[2]],[930,250,142,c[5]],[95,800,65,c[5]],[990,930,78,c[2]],[170,1510,74,c[2]],[925,1570,96,c[5]],[540,115,55,c[2]]];
 bursts.forEach((b,i)=>mmDrawFirework(ctx,b[0],b[1],b[2],b[3],i*.13));
 for(let i=0;i<190;i++){
  const x=24+((Math.sin(i*127.1)*.5+.5)*(width-48)),y=24+((Math.sin(i*311.7+9)*.5+.5)*(height-48));
  ctx.fillStyle=i%3===0?c[5]:c[2];ctx.globalAlpha=.24+(i%5)*.12;ctx.beginPath();ctx.arc(x,y,1.5+(i%4)*.9,0,Math.PI*2);ctx.fill();
  if(i%17===0)mmDrawSpark(ctx,x,y,7+(i%3)*3,c[2],.8);
 }
 ctx.globalAlpha=1;
 // Fine double frame and luminous corner ornaments.
 ctx.strokeStyle=c[2];ctx.lineWidth=3;ctx.strokeRect(28,28,width-56,height-56);ctx.lineWidth=1;ctx.globalAlpha=.55;ctx.strokeRect(43,43,width-86,height-86);ctx.globalAlpha=1;
 const invite= isInvite;
 if(invite){
  const topY=square?150:260;
  ctx.textAlign="center";ctx.textBaseline="alphabetic";
  ctx.shadowColor=c[2];ctx.shadowBlur=26;ctx.fillStyle=c[2];ctx.font="bold "+(square?26:32)+"px Arial,sans-serif";ctx.fillText("THE COUNTDOWN TO 2027",width/2,topY);ctx.shadowBlur=0;
  ctx.fillStyle="#fff9ed";ctx.font="bold "+(square?120:176)+"px Georgia,serif";ctx.shadowColor="rgba(255,225,160,.45)";ctx.shadowBlur=30;ctx.fillText("2027",width/2,topY+(square?132:190));ctx.shadowBlur=0;
  ctx.fillStyle=c[2];ctx.font="bold "+(square?34:46)+"px Georgia,serif";ctx.fillText("MIDNIGHT MAIL",width/2,topY+(square?185:260));
  ctx.strokeStyle=c[2];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(width*.24,topY+(square?220:300));ctx.lineTo(width*.76,topY+(square?220:300));ctx.stroke();
  const cardX= square?68:82,cardY=square?390:650,cardW=width-cardX*2,cardH=square?440:790;
  ctx.save();ctx.shadowColor="rgba(0,0,0,.42)";ctx.shadowBlur=48;ctx.shadowOffsetY=18;
  const paper=ctx.createLinearGradient(cardX,cardY,cardX+cardW,cardY+cardH);paper.addColorStop(0,"#fffaf0");paper.addColorStop(.52,"#fff0d5");paper.addColorStop(1,"#f7dfb8");
  ctx.fillStyle=paper;mmRoundRect(ctx,cardX,cardY,cardW,cardH,34);ctx.fill();ctx.restore();
  ctx.strokeStyle=c[2];ctx.lineWidth=3;mmRoundRect(ctx,cardX+14,cardY+14,cardW-28,cardH-28,25);ctx.stroke();
  mmDrawRibbon(ctx,width/2,cardY+(square?58:80),square?330:390,square?52:62,c[2]);
  mmDrawEnvelope(ctx,width/2,cardY+(square?140:220),square?.75:1.12,c[2],c[0],"#fff4df");
  const title=String(o.title||"Leave me a New Year wish"),titleFont=square?42:60;
  ctx.fillStyle=c[0];ctx.font="bold "+titleFont+"px Georgia,serif";ctx.textAlign="center";ctx.textBaseline="alphabetic";
  const titleLines=mmWrapText(ctx,title,cardW-100,2),titleTop=cardY+(square?255:420),titleLine=titleFont*1.12;
  titleLines.forEach((line,i)=>ctx.fillText(line,width/2,titleTop+i*titleLine));
  const bodyFont=square?22:32;ctx.font=bodyFont+"px Georgia,serif";ctx.fillStyle="#624a37";
  const bodyLines=mmWrapText(ctx,o.body||"Send me a personal New Year wish for 2027.",cardW-120,square?2:3),bodyTop=titleTop+titleLines.length*titleLine+(square?16:26);
  bodyLines.forEach((line,i)=>ctx.fillText(line,width/2,bodyTop+i*bodyFont*1.38));
  const bodyLastBaseline=bodyTop+Math.max(0,bodyLines.length-1)*bodyFont*1.38;
  const ctaY=cardY+cardH-(square?45:58),ctaW=square?430:520,ctaH=square?58:72;
  if(bodyLastBaseline+bodyFont*.35>ctaY-ctaH/2-(square?24:36))throw new Error("Invitation text is too long for the reserved button spacing. Shorten the message.");
  ctx.fillStyle=c[0];mmRoundRect(ctx,width/2-ctaW/2,ctaY-ctaH/2,ctaW,ctaH,ctaH/2);ctx.fill();
  ctx.fillStyle="#fff5df";ctx.font="bold "+(square?19:23)+"px Arial,sans-serif";ctx.textBaseline="middle";ctx.fillText("LEAVE YOUR WISH",width/2,ctaY+1);
  ctx.fillStyle="#fff2d4";ctx.font="italic "+(square?22:30)+"px Georgia,serif";ctx.textBaseline="alphabetic";ctx.fillText("A little message can make a big year.",width/2,height-(square?90:150));
  ctx.fillStyle=c[2];ctx.font="bold "+(square?20:26)+"px Arial,sans-serif";ctx.fillText("MIDNIGHT MAIL  ✦  NEW YEAR 2027",width/2,height-(square?45:75));
 }else{
  const cardX=82,cardY=height*(square?.235:.235),cardW=width-164,cardH=height*(square?.605:.605);
  ctx.save();ctx.shadowColor="rgba(0,0,0,.34)";ctx.shadowBlur=40;ctx.shadowOffsetY=18;
  const paper=ctx.createLinearGradient(cardX,cardY,cardX+cardW,cardY+cardH);paper.addColorStop(0,"#fffdf6");paper.addColorStop(1,c[3]);ctx.fillStyle=paper;mmRoundRect(ctx,cardX,cardY,cardW,cardH,24);ctx.fill();ctx.restore();
  ctx.strokeStyle=c[2];ctx.lineWidth=2;mmRoundRect(ctx,cardX+12,cardY+12,cardW-24,cardH-24,18);ctx.stroke();
  mmDrawEnvelope(ctx,cardX+cardW-130,cardY+(square?105:135),square?.48:.62,c[2],c[0],c[3]);
  const left=cardX+66,contentWidth=cardW-132;
  ctx.textAlign="left";ctx.textBaseline="alphabetic";ctx.fillStyle=c[0];ctx.font="italic "+(square?34:48)+"px Georgia,serif";ctx.fillText("Dear Friend,",left,cardY+(square?190:255));
  const bodyFont=square?30:41;ctx.font=bodyFont+"px Georgia,serif";ctx.fillStyle=c[4];
  const lines=mmWrapText(ctx,o.message||"",contentWidth,square?8:13),lineHeight=bodyFont*(square?1.48:1.52),messageY=cardY+(square?255:350);
  lines.forEach((line,i)=>ctx.fillText(line,left,messageY+i*lineHeight));
  const signY=Math.min(cardY+cardH-(square?145:195),messageY+lines.length*lineHeight+(square?62:90));
  ctx.font=(square?25:34)+"px Georgia,serif";ctx.fillText("With warm wishes,",left,signY);
  ctx.fillStyle=c[0];ctx.font="bold "+(square?34:44)+"px Georgia,serif";ctx.fillText(String(o.sender||"A friend").slice(0,48),left,signY+(square?47:60));
  ctx.fillStyle=c[2];ctx.textAlign="center";ctx.font="italic "+(square?23:30)+"px Georgia,serif";ctx.fillText("A message delivered with care",width/2,height*(square?.925:.925));
 }
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG export failed.")),"image/png"));
 return new File([blob],o.filename||"midnight-mail.png",{type:"image/png"});
}
async function runShareButton(button,action,loadingText="Opening…"){
 if(!button||button.dataset.sharing==="true")return;
 const original=button.innerHTML;
 button.dataset.sharing="true";button.disabled=true;button.setAttribute("aria-busy","true");
 button.innerHTML='<span class="share-loading-spinner" aria-hidden="true"></span><span>'+loadingText+'</span>';
 try{return await action()}finally{
  button.innerHTML=original;button.disabled=false;button.removeAttribute("aria-busy");delete button.dataset.sharing;
 }
}
function downloadShareImage(file){
 const u=URL.createObjectURL(file),a=document.createElement("a");a.href=u;a.download=file.name;a.style.display="none";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
}
async function shareMailboxInvite(button,options){
 return runShareButton(button,async()=>{
  const file=await getOrCreateShareImage(options);
  await sharePreparedStoryFile(button,file,options);
 },"Preparing image…");
}
async function sharePreparedStoryFile(button,file,o){
 if(!file)return;
 if(navigator.share&&navigator.canShare?.({files:[file]})){
  const payload={files:[file],title:"Midnight Mail · New Year 2027"};
  if(o.shareText)payload.text=o.shareText;
  try{await navigator.share(payload);return}
  catch(e){if(e?.name==="AbortError")return;toast(e?.message||"Could not open the share sheet.");return}
 }
 downloadShareImage(file);
 if(o.shareTarget==="whatsapp"){shareWhatsApp(publicMailboxShareText(o.link));toast("Image saved. Attach it to WhatsApp before sending.")}
 else toast("Story image saved. Open Instagram and add it to your Story.");
}
async function shareStoryImage(o){
 try{
  const file=await makeStoryFile(o);
  if(navigator.share&&navigator.canShare?.({files:[file]})){
   const payload={files:[file],title:"Midnight Mail · New Year 2027"};
   if(o.shareText)payload.text=o.shareText;
   await navigator.share(payload);return;
  }
  downloadShareImage(file);
  if(o.shareTarget==="whatsapp"){shareWhatsApp(publicMailboxShareText(o.link));toast("Image saved. Attach it to WhatsApp before sending.")}
  else toast("Story image saved. Open Instagram and add it to your Story.");
 }catch(e){if(e?.name!=="AbortError")toast(e?.message||"Could not prepare the sharing image.")}
}
async function shareLetterWhatsApp(letter){
 try{
  const file=await makeStoryFile({message:letter.message,sender:letter.sender_name||"A friend",letterStyle:letter.letter_style,format:"square",filename:"midnight-mail-letter-whatsapp.png"});
  const text="A New Year wish shared with me through Midnight Mail 💌";
  if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"Midnight Mail · New Year 2027",text});return}
  const u=URL.createObjectURL(file),a=document.createElement("a");a.href=u;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);shareWhatsApp(text);toast("Letter image saved. Attach it to your WhatsApp message.");
 }catch(e){if(e?.name!=="AbortError")toast(e?.message||"Could not prepare letter image.")}
}
function shareWhatsApp(text){window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener,noreferrer")}
async function shareMailboxWhatsApp(link,filename="midnight-mailbox-whatsapp.png"){
 if(!link)return;
 await shareStoryImage(mailboxInvitationOptions(link,"square",filename));
}
function shareWhatsAppInvite(link){return shareMailboxWhatsApp(link)}
function downloadMailboxLinks(format,publicLink,privateLink){
 if(!publicLink||!privateLink){toast("Both mailbox links are not available yet.");return}
 const content=["MIDNIGHT MAIL - YOUR MAILBOX LINKS","","PUBLIC MAILBOX LINK",publicLink,"","PRIVATE OWNER LINK",privateLink,"","SECURITY NOTICE","Keep your private owner link secret. Anyone with it can access your owner mailbox and messages."];
 let blob,name;
 if(format==="txt"){blob=new Blob([content.join("\r\n")],{type:"text/plain;charset=utf-8"});name="midnight-mail-mailbox-links.txt"}
 else{
  const safe=content.map(line=>line.replace(/[^\x20-\x7E]/g,"?")),lines=[];
  for(const line of safe){if(!line){lines.push("");continue}let rest=line;while(rest.length>82){let cut=rest.lastIndexOf(" ",82);if(cut<1)cut=82;lines.push(rest.slice(0,cut));rest=rest.slice(cut).trimStart()}lines.push(rest)}
  const esc=t=>t.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)");
  const commands=["BT","/F1 16 Tf","50 790 Td"];
  lines.forEach((line,i)=>{if(i)commands.push("0 -19 Td");commands.push("("+esc(line)+") Tj");if(i===0)commands.push("/F1 11 Tf")});commands.push("ET");
  const stream=commands.join("\n"),objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream"];
  let pdf="%PDF-1.4\n";const offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+objects[i]+"\nendobj\n"}const xref=pdf.length;pdf+="xref\n0 6\n0000000000 65535 f \n";for(let i=1;i<offsets.length;i++)pdf+=String(offsets[i]).padStart(10,"0")+" 00000 n \n";pdf+="trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
  blob=new Blob([pdf],{type:"application/pdf"});name="midnight-mail-mailbox-links.pdf";
 }
 const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;link.style.display="none";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast(format==="txt"?"TXT file downloaded.":"PDF file downloaded.");
}
function downloadCurrentMailboxLinks(format){
 const publicLink=$("shareUrl")?.value||(mailboxId?urlFor(mailboxId):"");
 const privateLink=$("shareOwnerUrl")?.value||(get(OWNER_TOKEN_KEY)?ownerUrl(get(OWNER_TOKEN_KEY)):"");
 downloadMailboxLinks(format,publicLink,privateLink);
}


function closeOwnerMenu(){
 const panel=$("ownerMenuPanel"),button=$("ownerMenuToggle");
 if(panel)panel.hidden=true;
 button?.setAttribute("aria-expanded","false");
}
function closeOwnerUtility(){
 const modal=$("ownerUtilityModal");if(!modal)return;
 modal.hidden=true;modal.setAttribute("aria-hidden","true");
 document.body.classList.remove("owner-utility-open");
 $("ownerMenuToggle")?.focus();
}
function utilityNode(tag,className,text){
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(text!==undefined)node.textContent=text;
 return node;
}
async function openOwnerUtility(kind){
 closeOwnerMenu();
 const modal=$("ownerUtilityModal"),content=$("ownerUtilityContent"),title=$("ownerUtilityTitle");
 if(!modal||!content||!title)return;
 content.replaceChildren();
 if(kind==="connect"){
  title.textContent="Connect";
  const intro=utilityNode("p","owner-utility-intro","Let's stay connected beyond the New Year.");
  const instagram=utilityNode("a","owner-utility-social owner-utility-instagram");
  instagram.href="https://www.instagram.com/dammit.forever/";
  instagram.target="_blank";instagram.rel="noopener noreferrer";
  instagram.append(utilityNode("span","owner-utility-social-icon","◎"),utilityNode("span","owner-utility-social-copy","Instagram"));
  instagram.append(utilityNode("span","owner-utility-arrow","↗"));
  const whatsapp=utilityNode("a","owner-utility-social owner-utility-whatsapp");
  whatsapp.href="https://chat.whatsapp.com/F4IBfjSyencGBjnWqvI9Xo?s=sh&p=a&iam=2";
  whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";
  whatsapp.append(utilityNode("span","owner-utility-social-icon","◉"),utilityNode("span","owner-utility-social-copy","Join WhatsApp group"));
  whatsapp.append(utilityNode("span","owner-utility-arrow","↗"));
  content.append(intro,instagram,whatsapp);
 }else{
  title.textContent="My Links";
  content.append(utilityNode("p","owner-utility-intro","Your public link is for sharing. Keep your private owner link secret."));
  const token=get(OWNER_TOKEN_KEY);
  let savedMailboxId=mailboxId||get(OWNER_KEY)||"";
  if(!savedMailboxId&&token){
   content.append(utilityNode("p","owner-utility-intro","Loading your saved public mailbox link…"));
   try{
    const ownerData=await api("/owner/"+token);
    if(!ownerData?.id)throw Error("The owner service did not return a mailbox ID.");
    savedMailboxId=ownerData.id;mailboxId=ownerData.id;set(OWNER_KEY,ownerData.id);
   }catch(error){
    content.append(utilityNode("p","owner-link-warning",error?.message||"Could not load your public mailbox link."));
   }
  }
  const publicLink=savedMailboxId?urlFor(savedMailboxId):"",privateLink=token?ownerUrl(token):"";
  const makeLinkCard=(label,description,value,privateMode)=>{
   const card=utilityNode("section","owner-link-entry");
   const heading=utilityNode("div","owner-link-entry-heading");
   heading.append(utilityNode("strong","",label),utilityNode("small","",description));
   const field=utilityNode("input","owner-link-value");field.type="text";field.readOnly=true;field.value=value;field.setAttribute("aria-label",label);
   const actions=utilityNode("div","owner-link-entry-actions");
   const copyButton=utilityNode("button","button button-gold", "Copy link");copyButton.type="button";copyButton.disabled=!value;
   copyButton.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(value);toast(privateMode?"Private link copied. Keep it safe.":"Public link copied!")}
    catch{field.focus();field.select();const ok=document.execCommand("copy");toast(ok?"Link copied!":"Press and hold the selected link to copy it.")}
   });
   const openLink=utilityNode("a","button button-quiet","Open link ↗");
   openLink.href=value||"#";openLink.target="_blank";openLink.rel="noopener noreferrer";
   if(!value){openLink.setAttribute("aria-disabled","true");openLink.addEventListener("click",e=>e.preventDefault())}
   actions.append(copyButton,openLink);
   if(!privateMode){
    const instagram=utilityNode("button","button button-quiet","Share on Instagram");instagram.type="button";instagram.disabled=!value;
    const whatsapp=utilityNode("button","button button-whatsapp","Share on WhatsApp");whatsapp.type="button";whatsapp.disabled=!value;
    const shareOptions={
     instagram:mailboxInvitationOptions(value,"portrait","midnight-mailbox-instagram-story.png"),
     whatsapp:mailboxInvitationOptions(value,"square","midnight-mailbox-whatsapp.png")
    };
    instagram.addEventListener("click",()=>shareMailboxInvite(instagram,shareOptions.instagram));
    whatsapp.addEventListener("click",()=>shareMailboxInvite(whatsapp,shareOptions.whatsapp));
    const shareActions=utilityNode("div","owner-link-entry-actions owner-link-share-actions");
    shareActions.append(instagram,whatsapp);card.append(heading,field,actions,shareActions);
   }else card.append(heading,field,actions);
   if(privateMode&&!value)card.append(utilityNode("p","owner-link-warning","Your private owner link isn't saved in this browser. Reopen the original private owner link to recover it."));
   if(privateMode&&value)card.append(utilityNode("p","owner-link-warning","Anyone with this link can access your private mailbox. Do not share it publicly."));
   return card;
  };
  content.append(
   makeLinkCard("Public mailbox link","Share this with friends, family and followers.",publicLink,false),
   makeLinkCard("Private owner link","Use this link to open your owner mailbox.",privateLink,true)
  );
  const downloads=utilityNode("section","mailbox-downloads");
  downloads.append(utilityNode("p","","Download both links for safekeeping"));
  const downloadActions=utilityNode("div","mailbox-download-actions");
  for(const format of ["txt","pdf"]){const button=utilityNode("button","button "+(format==="pdf"?"button-gold":"button-quiet"),"Download "+format.toUpperCase());button.type="button";button.addEventListener("click",()=>downloadMailboxLinks(format,publicLink,privateLink));downloadActions.append(button)}
  downloads.append(downloadActions);content.append(downloads);

 }
 modal.hidden=false;modal.setAttribute("aria-hidden","false");document.body.classList.add("owner-utility-open");
 $("ownerUtilityClose")?.focus();
}

async function api(path,options={}){const r=await fetch(API_BASE+path,{...options,headers:{...headers,"x-device-time":String(Date.now()),...options.headers},cache:"no-store",credentials:"omit"}),data=await r.json().catch(()=>({}));if(!r.ok){const error=new Error(data.message||"Mailbox service unavailable.");error.status=r.status;error.code=data.error||data.code||null;throw error}return data}

// Internet-verified visitor clock. Date.now() is sampled only for comparison;
// all countdown decisions use the server time advanced by performance.now().
const TRUSTED_CLOCK_KEY="mm-trusted-clock-v1";
let trustedClock=null,clockSyncInFlight=null,visitorCelebrationTimer=null,fireworksFrame=0,fireworksResize=null;
function trustedNow(){if(!trustedClock)throw new Error("Internet time has not been verified.");return trustedClock.serverAtAnchor+(performance.now()-trustedClock.perfAnchor)}
function scheduleAtTrustedTime(releaseAt,callback){
 clearTimeout(releaseTimer);releaseTimer=null;
 const target=Date.parse(releaseAt);if(!Number.isFinite(target)||typeof callback!=="function")return;
 const arm=()=>{
  const remaining=target-Date.now();
  if(remaining<=0){releaseTimer=setTimeout(()=>{releaseTimer=null;callback()},30000);return}
  releaseTimer=setTimeout(arm,Math.min(remaining,2147480000));
 };
 arm();
}
function formatClockSkew(ms){const seconds=Math.round(Math.abs(ms)/1000);return seconds<1?"less than a second":seconds+" second"+(seconds===1?"":"s")}
async function syncTrustedClock(){
 if(clockSyncInFlight)return clockSyncInFlight;
 clockSyncInFlight=(async()=>{
  const perfStart=performance.now(),deviceStart=Date.now();
  const response=await fetch("/api/time.js?nonce="+encodeURIComponent(crypto.randomUUID()),{method:"GET",cache:"no-store",credentials:"same-origin",headers:{Accept:"application/json"}});
  const perfEnd=performance.now(),deviceEnd=Date.now();
  const payload=await response.json().catch(()=>null);
  if(!response.ok||!Number.isFinite(payload?.serverTime))throw new Error("Internet time could not be verified from the website server.");
  const rtt=Math.max(0,perfEnd-perfStart);
  const serverAtEnd=payload.serverTime+rtt/2;
  const deviceAtEnd=deviceEnd;
  const skew=serverAtEnd-deviceAtEnd;
  trustedClock={serverAtAnchor:serverAtEnd,perfAnchor:perfEnd,verifiedAt:perfEnd,skew,rtt};
  try{localStorage.setItem(TRUSTED_CLOCK_KEY,JSON.stringify({verifiedAt:Date.now(),skew,rtt}))}catch{}
  if(Math.abs(skew)>2000)toast("Your device clock differs from internet time by "+formatClockSkew(skew)+". Midnight Mail is using verified internet time.");
  scheduleVisitorNewYear();
  return trustedClock;
 })().finally(()=>{clockSyncInFlight=null});
 return clockSyncInFlight;
}
const CLOCK_SKEW_TOLERANCE_MS=60*60*1000;
function serverClockMismatchCopy(){return "Your phone clock differs from internet time by more than 1 hour. Turn on automatic date and time, then refresh. Tap the letter again after correcting your device clock."}
async function verifyClockForRelease(){
 try{
  const clock=await syncTrustedClock();
  const difference=Math.abs(clock.skew);
  if(difference>CLOCK_SKEW_TOLERANCE_MS){
   const minutes=Math.ceil(difference/60000);
   return {ok:false,message:"Your phone clock differs from internet time by about "+minutes+" minutes. The allowed difference is 1 hour. Turn on automatic date and time, then refresh. Tap the letter again after correcting your device clock."};
  }
  return {ok:true};
 }catch(error){
  return {ok:false,message:"We couldn't verify internet time. Your New Year cards will stay sealed until an internet time check succeeds. Check your connection and refresh."};
 }
}
function holdOwnerRevealForClock(message){
 clearTimeout(releaseTimer);releaseTimer=null;
 ownerReleased=false;ownerMessages=[];
 $("ownerStatus").textContent=message;
 $("ownerRevealButton").hidden=true;$("ownerShareActions").hidden=true;
 $("ownerRevealedMessages").hidden=true;
 const unread=$("ownerUnreadTotal");if(unread)unread.textContent="—";
 const latest=$("ownerLatestStatus");if(latest)latest.textContent="Sealed";
 clearTimeout(releaseTimer);releaseTimer=null;
}
function zonedParts(epoch, timeZone){
 const parts=new Intl.DateTimeFormat("en-US",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date(epoch));
 return Object.fromEntries(parts.filter(p=>p.type!=="literal").map(p=>[p.type,Number(p.value)]));
}
function localMidnightUtc(year,month,day,timeZone){
 const target=Date.UTC(year,month-1,day);let guess=target;
 for(let i=0;i<6;i++){const p=zonedParts(guess,timeZone),shown=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second),next=guess+(target-shown);if(next===guess)break;guess=next}
 return guess;
}
function scheduleVisitorNewYear(){
 clearTimeout(visitorCelebrationTimer);
 const now=Date.now(),p=zonedParts(now,zone),target=localMidnightUtc(2027,1,1,zone),seenKey="mm-visitor-new-year-2027:"+zone;
 let seen=false;try{seen=localStorage.getItem(seenKey)==="1"}catch{}
 if(seen)return;
 if(now>=target&&now<target+86400000){launchVisitorCelebration(seenKey);return}
 if(now<target){
  visitorCelebrationTimer=setTimeout(()=>{if(Date.now()>=target)launchVisitorCelebration(seenKey)},Math.min(target-now,2147480000));
 }
}
function launchVisitorCelebration(seenKey){
 if(!trustedClock)return;
 try{localStorage.setItem(seenKey,"1")}catch{}
 const overlay=$("visitorNewYearCelebration"),canvas=$("visitorFireworksCanvas"),close=$("visitorCelebrationClose");
 if(!overlay||!canvas)return;
 overlay.hidden=false;document.body.classList.add("visitor-celebrating");
 close?.focus();
 const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return;
 let width=0,height=0,dpr=1,particles=[],rockets=[],lastLaunch=0,lastFrame=0,elapsed=0,stopped=false;
 const resize=()=>{const rect=overlay.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);width=rect.width;height=rect.height;canvas.width=Math.max(1,Math.floor(width*dpr));canvas.height=Math.max(1,Math.floor(height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0)};
 const explode=(x,y,hue)=>{const count=88+Math.floor(Math.random()*54),power=2.1+Math.random()*2.8;for(let i=0;i<count;i++){const angle=Math.PI*2*i/count+(Math.random()-.5)*.09,speed=power*(.35+Math.random()*.85);particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,decay:.006+Math.random()*.008,size:1+Math.random()*2.1,hue:hue+Math.random()*38,twinkle:Math.random()})}};
 const launch=()=>{const x=width*(.08+Math.random()*.84),targetY=height*(.12+Math.random()*.48),hue=Math.floor(Math.random()*360);rockets.push({x,y:height+8,targetY,vx:(Math.random()-.5)*1.1,vy:-(7+Math.random()*3),hue})};
 const draw=now=>{
  if(stopped||overlay.hidden)return;
  fireworksFrame=requestAnimationFrame(draw);
  const dt=Math.min(2,(now-(lastFrame||now))/16.67);lastFrame=now;elapsed+=dt;
  ctx.clearRect(0,0,width,height);
  const launchGap=elapsed<1100?7:elapsed<2600?11:elapsed<5200?17:25;
  if(now-lastLaunch>launchGap*16){lastLaunch=now;launch();if(Math.random()>.24)launch()}
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.045*dt;ctx.beginPath();ctx.fillStyle="hsla("+r.hue+",100%,75%,.95)";ctx.shadowBlur=14;ctx.shadowColor="hsl("+r.hue+",100%,65%)";ctx.arc(r.x,r.y,2.2,0,Math.PI*2);ctx.fill();if(r.y<=r.targetY||r.vy>=-1){explode(r.x,r.y,r.hue);rockets.splice(i,1)}}
  ctx.shadowBlur=0;
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.985,dt);p.vy=p.vy*Math.pow(.985,dt)+.035*dt;p.life-=p.decay*dt;if(p.life<=0){particles.splice(i,1);continue}const alpha=Math.max(0,p.life)*(p.twinkle>.82&&Math.random()>.65?.35:1);ctx.globalAlpha=alpha;ctx.fillStyle="hsl("+p.hue+",100%,"+(58+p.life*28)+"%)";ctx.shadowBlur=5;ctx.shadowColor="hsl("+p.hue+",100%,65%)";ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  if(particles.length>1900)particles.splice(0,particles.length-1900);
 };
 const stop=()=>{if(stopped)return;stopped=true;cancelAnimationFrame(fireworksFrame);window.removeEventListener("resize",resize);close?.removeEventListener("click",stop);overlay.removeEventListener("click",onBackdrop);document.removeEventListener("keydown",onKey);overlay.hidden=true;document.body.classList.remove("visitor-celebrating")};
 const onBackdrop=e=>{if(e.target===overlay)stop()};
 const onKey=e=>{if(e.key==="Escape"&&!overlay.hidden)stop()};
 close?.addEventListener("click",stop);overlay.addEventListener("click",onBackdrop);document.addEventListener("keydown",onKey);window.addEventListener("resize",resize,{passive:true});resize();fireworksFrame=requestAnimationFrame(draw);
}
function readCache(key){try{const x=JSON.parse(sessionStorage.getItem("mm:"+key)||"null");if(x&&Date.now()-x.at<20000)return x.data}catch{}return null}
function writeCache(key,data){try{const safe={ownerName:data.ownerName,releaseAt:data.releaseAt,messageCount:data.messageCount,released:false};sessionStorage.setItem("mm:"+key,JSON.stringify({at:Date.now(),data:safe}))}catch{}}
function count(n,owner=false){const v=Number(n??0),a=$(owner?"ownerMessageTotal":"messageTotal"),b=$(owner?"ownerMessageLabel":"messageTotalLabel");if(a)a.textContent=v.toLocaleString();if(b)b.textContent=v===1?"message received":"messages received"}
function showOnly(which){const main=$("main"),head=document.querySelector(".site-header"),foot=document.querySelector(".site-footer"),owner=$("ownerScreen"),recipient=$("recipientScreen"),letter=$("letterScreen");if(which!=="my-mailbox"){clearTimeout(releaseTimer);releaseTimer=null}document.body.classList.remove("owner-mode","recipient-mode");if(owner)owner.hidden=which!=="my-mailbox";if(recipient)recipient.hidden=which!=="mailbox";if(letter)letter.hidden=which!=="letter";if(head)head.hidden=which==="mailbox";if(foot)foot.hidden=which==="mailbox";if(main)main.hidden=which==="mailbox";if(main){const how=$("how"),hero=$("home"),closing=document.querySelector(".closing-section");if(how)how.hidden=which!=="how";if(hero)hero.hidden=which==="how";if(closing)closing.hidden=which==="how"}if(which==="my-mailbox")document.body.classList.add("owner-mode");if(which==="mailbox")document.body.classList.add("recipient-mode");document.body.dataset.page=which;currentPage=which}
const SESSION_KEY="mm-last-session-v1";
let sessionSaveTimer=null;
function readLastSession(){try{const value=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");return value&&typeof value.path==="string"?value:null}catch{return null}}
function saveLastSession(scrollY=window.scrollY){
 const path=location.pathname+location.search+location.hash;
 // Keep the last meaningful in-app destination when Back reaches the landing page.
 if(path==="/" ){
  const previous=readLastSession();
  if(previous&&validSavedPath(previous.path)&&previous.path!=="/")return;
 }
 try{localStorage.setItem(SESSION_KEY,JSON.stringify({path,scrollY:Number.isFinite(scrollY)?scrollY:0,updatedAt:Date.now()}))}catch{}
}
function scheduleSessionSave(){clearTimeout(sessionSaveTimer);sessionSaveTimer=setTimeout(()=>saveLastSession(),180)}
function validSavedPath(path){if(typeof path!=="string"||!path.startsWith("/")||path.startsWith("//"))return false;return path==="/"||path==="/create"||path==="/how"||path==="/dashboard"||path==="/my-mailbox"||/^\/mailbox\/[A-Za-z0-9_-]{32}(?:\?.*)?$/.test(path)||/^\/letter\/[A-Za-z0-9_-]{32}$/.test(path)||/^\/my-mailbox\/[A-Za-z0-9_-]{40,50}$/.test(path)}
function navigate(path,replace=false){const createdId=createdMailboxId();if(path==="/"&&createdId)path="/letter/"+createdId;if(replace)history.replaceState({}, "",path);else history.pushState({}, "",path);saveLastSession(0);route()}
function showCreate(){const popup=$("globalFriendsPopup");if(popup&&!popup.hidden)closeSocialPopup();navigate("/create")}
const CREATOR_PROGRESS_KEY="mm-creator-progress-v1";
function createdMailboxId(){
 const id=get(OWNER_KEY),token=get(OWNER_TOKEN_KEY);
 return id&&/^[A-Za-z0-9_-]{32}$/.test(id)&&token&&/^[A-Za-z0-9_-]{40,50}$/.test(token)?id:null;
}
function saveCreatorProgress(){
 const data={
  ownerName:$("ownerName")?.value||"",
  created:!!pendingMailboxId,
  mailboxId:pendingMailboxId||mailboxId||"",
  publicLink:$("shareUrl")?.value||"",
  privateLink:$("shareOwnerUrl")?.value||"",
  formHidden:!!$("mailboxForm")?.hidden
 };
 try{localStorage.setItem(CREATOR_PROGRESS_KEY,JSON.stringify(data))}catch{}
}
function restoreCreatorProgress(){
 let data=null;try{data=JSON.parse(localStorage.getItem(CREATOR_PROGRESS_KEY)||"null")}catch{}
 if(!data)return;
 if($("ownerName"))$("ownerName").value=data.ownerName||"";
 if(data.created&&data.mailboxId&&data.publicLink&&data.privateLink){
  pendingMailboxId=data.mailboxId;mailboxId=data.mailboxId;
  set(OWNER_KEY,data.mailboxId);
  const token=get(OWNER_TOKEN_KEY);
  if(token){$("shareOwnerUrl").value=data.privateLink;$("shareUrl").value=data.publicLink;
   $("mailboxForm").hidden=true;$("shareResult").hidden=false;
   $("creatorTitle").textContent="Your mailbox is ready!";
   document.querySelector(".dialog-intro")?.setAttribute("hidden","");
   $("whatsappShare").href="https://wa.me/?text="+encodeURIComponent(publicMailboxShareText(data.publicLink));
  }
 }else{
  $("mailboxForm").hidden=false;$("shareResult").hidden=true;
 }
}
async function createMailbox(){const form=$("mailboxForm"),error=$("formError"),btn=form?.querySelector('[type="submit"]'),cancel=$("cancelCreator");if(!form||btn?.disabled)return;error.textContent="";const original=btn?.textContent||"Create mailbox →";if(btn){btn.disabled=true;btn.classList.add("is-loading");btn.setAttribute("aria-busy","true");btn.textContent="Creating mailbox…"}if(cancel)cancel.disabled=true;try{const data=await api("/mailboxes",{method:"POST",body:JSON.stringify({ownerName:$("ownerName").value.trim(),timeZone:zone,browserId:browserId()})});pendingMailboxId=data.id;mailboxId=data.id;set(OWNER_KEY,data.id);if(data.ownerToken)set(OWNER_TOKEN_KEY,data.ownerToken);else throw Error("Mailbox created, but the private owner link was not returned. Please contact support before closing this window.");const pub=urlFor(data.id),priv=ownerUrl(data.ownerToken);$("shareUrl").value=pub;$("shareOwnerUrl").value=priv;$("whatsappShare").href="https://wa.me/?text="+encodeURIComponent(publicMailboxShareText(pub));form.hidden=true;$("shareResult").hidden=false;$("creatorTitle").textContent="Your mailbox is ready!";document.querySelector(".dialog-intro")?.setAttribute("hidden","");saveCreatorProgress();if(socialPopupState().welcomeDismissed)setTimeout(()=>showGlobalFriendsPopup("created"),450);}catch(e){error.textContent=e.message}finally{if(btn){btn.disabled=false;btn.classList.remove("is-loading");btn.removeAttribute("aria-busy");btn.textContent=original}if(cancel)cancel.disabled=false}}

const SOCIAL_POPUP_KEY="mm-global-friends-popup-v4";
function socialPopupState(){try{return JSON.parse(localStorage.getItem(SOCIAL_POPUP_KEY)||"{}")}catch{return {}}}
function saveSocialPopupState(state){try{localStorage.setItem(SOCIAL_POPUP_KEY,JSON.stringify(state))}catch{}}
function closeSocialPopup(){
 const el=$("globalFriendsPopup");if(!el)return;
 el.hidden=true;document.body.classList.remove("social-popup-open");
 const state=socialPopupState();state[el.dataset.stage+"Dismissed"]=true;saveSocialPopupState(state);
}
function showGlobalFriendsPopup(stage){
 const state=socialPopupState();
 const field=stage==="welcome"?"welcomeShown":stage==="created"?"createdShown":"letterShown";
 const dismissedField=stage==="welcome"?"welcomeDismissed":stage==="created"?"createdDismissed":"letterDismissed";
 if(state[dismissedField])return;
 let el=$("globalFriendsPopup");
 if(!el){
  el=document.createElement("section");el.id="globalFriendsPopup";el.className="global-friends-popup";el.hidden=true;
  el.innerHTML='<div class="global-friends-card" role="dialog" aria-modal="true" aria-labelledby="globalFriendsTitle"><button type="button" class="global-friends-close" aria-label="Close invitation">×</button><div class="global-friends-globe" aria-hidden="true">🌍</div><p class="eyebrow">A WORLDWIDE NEW YEAR COMMUNITY</p><h2 id="globalFriendsTitle">New Year, New Friends!</h2><p class="global-friends-lead">Make 2027 more memorable.</p><p class="global-friends-copy">Meet people from different countries, share cultures, celebrate the New Year together and make genuine friendships that last beyond the celebrations.</p><div class="global-friends-actions"><a class="global-social-link instagram-link" href="https://www.instagram.com/dammit.forever/" rel="noopener noreferrer">Instagram <span>↗</span></a><a class="global-social-link whatsapp-link" href="https://chat.whatsapp.com/F4IBfjSyencGBjnWqvI9Xo?s=sh&amp;p=a&amp;iam=2" rel="noopener noreferrer">Join our WhatsApp group <span>↗</span></a><button type="button" class="global-create-link" data-create-mailbox>✉ Create your mailbox</button></div><p class="global-friends-foot">Different countries. Different cultures. One global community. ❤️</p></div>';
  document.body.append(el);
  el.querySelector(".global-friends-close").addEventListener("click",closeSocialPopup);
  el.addEventListener("click",e=>{if(e.target===el)closeSocialPopup()});
  document.addEventListener("keydown",e=>{if(!el.hidden&&e.key==="Escape")closeSocialPopup()});
 }
 el.dataset.stage=stage;el.hidden=false;document.body.classList.add("social-popup-open");
 state[field]=true;saveSocialPopupState(state);
 el.querySelector(".global-friends-close").focus();
}
function maybeShowCreatedSocialPopup(){const state=socialPopupState();if(state.welcomeDismissed&&!state.createdShown)showGlobalFriendsPopup("created")}
function maybeShowLetterSocialPopup(){const state=socialPopupState();if(state.welcomeDismissed&&state.createdDismissed&&!state.letterShown)showGlobalFriendsPopup("letter")}

function dismissOwnerReveal(){
 const el=$("ownerRevealCelebration");if(el)el.hidden=true;
 document.body.classList.remove("new-year-reveal");
}
function showOwnerRevealCelebration(){
 const key="mm-owner-reveal-seen:"+mailboxId;
 try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,"1")}catch{}
 let el=$("ownerRevealCelebration");
 if(!el){
  el=document.createElement("section");el.id="ownerRevealCelebration";el.className="owner-reveal-celebration";
  el.innerHTML='<canvas class="owner-fireworks" aria-hidden="true"></canvas><div class="owner-reveal-celebration-card" role="dialog" aria-modal="true" aria-labelledby="ownerRevealHeading"><div class="owner-reveal-confetti" aria-hidden="true">✦ ✧ ✦ ✧ ✦</div><p class="eyebrow">THE WAIT IS OVER</p><h2 id="ownerRevealHeading">Your wishes have arrived!</h2><p>Your New Year letters are ready. Choose any envelope in the 3D scene to open it.</p><button type="button" class="button button-gold">Open my letters ✉</button></div>';
  document.body.append(el);
  el.querySelector("button").addEventListener("click",()=>{dismissOwnerReveal();$("ownerMailScene").scrollIntoView({behavior:"smooth",block:"center"});mailbox3d?.reveal()});
  document.addEventListener("keydown",e=>{if(!el.hidden&&e.key==="Escape")dismissOwnerReveal()});
  el.addEventListener("click",e=>{if(e.target===el)dismissOwnerReveal()});
  const canvas=el.querySelector("canvas"),ctx=canvas.getContext("2d");let raf=0,particles=[],last=0;
  const resize=()=>{const r=el.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));canvas.style.width=r.width+"px";canvas.style.height=r.height+"px";ctx.setTransform(dpr,0,0,dpr,0,0)};
  const burst=(x,y)=>{for(let i=0;i<46;i++){const a=Math.PI*2*i/46,v=1.2+Math.random()*3.1;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,size:1.5+Math.random()*2.5})}};
  const draw=now=>{raf=requestAnimationFrame(draw);if(el.hidden){cancelAnimationFrame(raf);return}if(now-last>650){last=now;burst(canvas.clientWidth*(.18+Math.random()*.64),canvas.clientHeight*(.12+Math.random()*.42))}ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.life-=.012;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle="#f4cf91";ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1};
  new ResizeObserver(resize).observe(el);resize();raf=requestAnimationFrame(draw);
 }
 el.hidden=false;document.body.classList.add("new-year-reveal");el.querySelector("button")?.focus();
}

function renderMailboxScene(total){
 const host=$("ownerMailScene"),ground=$("ownerMailGround"),caption=$("ownerMailSceneCaption"),countLabel=$("ownerMailCount");
 if(!host||!ground)return;
 const n=Math.max(0,Math.floor(Number(total)||0));
 ground.replaceChildren();
 host.classList.toggle("has-mail",n>0);
 if(countLabel){countLabel.hidden=n===0;countLabel.textContent=n+" "+(n===1?"letter received":"letters received");}
 if(n===0){caption.textContent="Your mailbox is waiting for its first letter.";if(mailbox3d)mailbox3d.setLetters(0);renderFallbackLetters(0);return}
 caption.textContent=n===1?"A letter has arrived. It will open when the reveal begins.":"Your letters are arriving. They will open when the reveal begins.";
 if(mailbox3d)mailbox3d.setLetters(n,0,ownerMessages);
 renderFallbackLetters(n);
 host.setAttribute("aria-label",n+" "+(n===1?"letter":"letters")+" received. Individual envelopes are falling toward the snow.");
}
function renderFallbackLetters(total){
 const ground=$("ownerMailGround"),fallback=$("ownerThreeScene")?.classList.contains("three-fallback");
 if(!ground||!fallback)return;
 ground.replaceChildren();
 const n=Math.max(0,Math.floor(Number(total)||0)),visible=Math.min(n,24);
 for(let index=0;index<visible;index++){
  const letter=document.createElement("button");
  letter.type="button";letter.className="falling-mail";letter.disabled=!ownerReleased;
  letter.setAttribute("aria-label","Letter "+(index+1)+(ownerReleased?" — open letter":" — sealed until reveal"));
  letter.style.setProperty("--fall-delay",(index*1.35)+"s");
  letter.style.setProperty("--land-x",((Math.random()-.5)*Math.min(360,ground.clientWidth*.78))+"px");
  letter.style.setProperty("--land-y",(170+Math.random()*100)+"px");
  letter.style.setProperty("--land-rotate",((Math.random()-.5)*38)+"deg");
  const record=ownerMessages[index],alreadyOpened=!!record?.opened_at,canResume=alreadyOpened&&!!getOpenedLetterCache(record.id);
  letter.disabled=!ownerReleased||(alreadyOpened&&!canResume);
  if(alreadyOpened)letter.setAttribute("aria-label","Letter "+(index+1)+(canResume?" — continue reading":" — already opened"));
  letter.dataset.landed="false";letter.addEventListener("animationend",event=>{if(event.animationName==="owner-mail-fall"){letter.dataset.landed="true";letter.disabled=!ownerReleased||(alreadyOpened&&!canResume)}});letter.addEventListener("click",()=>{if(letter.dataset.landed!=="true"){toast("Wait for the letter to land on the ground.");return}if(ownerReleased&&(!alreadyOpened||canResume))openFallingLetter(index);else if(alreadyOpened)toast("This letter has already been opened.")});
  ground.append(letter);
 }
}
function getOpenedLetterCache(id){
 try{const value=JSON.parse(sessionStorage.getItem("mm-opened-letter:"+mailboxId+":"+id)||"null");return value&&String(value.id)===String(id)&&typeof value.message==="string"?value:null}catch{return null}
}
function saveOpenedLetterCache(letter){try{sessionStorage.setItem("mm-opened-letter:"+mailboxId+":"+letter.id,JSON.stringify(letter))}catch{}}
function clearOpenedLetterCache(id){try{sessionStorage.removeItem("mm-opened-letter:"+mailboxId+":"+id)}catch{}}
function renderOwnerMessages(messages,updateScene=true){
 ownerMessages=Array.isArray(messages)?messages:[];
 if(updateScene&&mailbox3d)mailbox3d.setLetters(ownerMessages.length,0,ownerMessages);
 const host=$("ownerRevealedMessages");if(!host)return;
 host.replaceChildren();
 const heading=document.createElement("h2");heading.textContent="Your New Year wishes";
 const summary=document.createElement("p");summary.className="owner-read-summary";
 summary.textContent="Tap a letter lying on the ground to open it. Each letter can be read only once.";
 const unread=ownerMessages.filter(message=>!message.opened_at).length;
 const unreadEl=$("ownerUnreadTotal");if(unreadEl)unreadEl.textContent=String(unread);
 const latest=$("ownerLatestStatus");if(latest)latest.textContent=ownerMessages.some(message=>message.opened_at)?"Some letters opened":"Revealed";
 host.append(heading,summary);
 ownerMessages.forEach((m,i)=>{
  const card=document.createElement("article");card.className="revealed-message owner-message letter-"+(m.letter_style||"classic")+(m.opened_at?" is-read":"");
  const title=document.createElement("h3");title.textContent=m.sender_name||"A friend";
  const status=document.createElement("p");status.className="owner-letter-status";status.textContent=m.opened_at?"Already opened — this letter cannot be opened again.":"A sealed wish, waiting for its one-time opening.";
  card.append(title,status);host.append(card);
 });
 host.hidden=false;
}

async function syncOwnerRelease(data=null){
 const token=get(OWNER_TOKEN_KEY);if(!token||!mailboxId||currentPage!=="my-mailbox")return false;
 try{
  const d=data||await api("/owner/"+token);

  if(!d.released)return false;

  const wasReleased=ownerReleased;ownerReleased=true;
  clearTimeout(releaseTimer);releaseTimer=null;
  $("ownerStatus").textContent="Your messages are revealed.";
  $("ownerRevealButton").hidden=false;$("ownerShareActions").hidden=false;
  ownerMessages=Array.isArray(d.messages)?d.messages:[];
  if(Number.isFinite(d.messageCount))count(d.messageCount,true);
  renderMailboxScene(d.messageCount);renderOwnerMessages(ownerMessages,!wasReleased);
  mailbox3d?.resize();
  if(!wasReleased)showOwnerRevealCelebration();
  return true;
 }catch(e){
  $("ownerError").textContent="Could not refresh your mailbox. Retrying automatically.";
  return false;
 }
}
async function openFallingLetter(index=0){
 if(!mailboxId)return;
 const token=get(OWNER_TOKEN_KEY);if(!token){toast("Open your private mailbox link to continue.");return}
 const clockCheck=await verifyClockForRelease();if(!clockCheck.ok){$("ownerError").textContent=clockCheck.message;toast("Time verification failed. The letter remains closed.");return}
 try{
  if(!ownerReleased){
   const d=await api("/owner/"+token);

   if(!d.released){toast("This letter is still sealed. Come back when the reveal time arrives.");return}

   ownerReleased=true;ownerMessages=Array.isArray(d.messages)?d.messages:[];
   $("ownerStatus").textContent="Your messages are revealed."; $("ownerRevealButton").hidden=false;$("ownerShareActions").hidden=false;
   renderFallbackLetters(ownerMessages.length);renderOwnerMessages(ownerMessages,false);mailbox3d?.setLetters(ownerMessages.length,0,ownerMessages);
  }
  const record=ownerMessages[index];if(!record)return;
  let letter=getOpenedLetterCache(record.id);
  if(!letter){
   if(record.opened_at){toast("This letter has already been opened and cannot be opened again.");return}
   const opened=await api("/owner/"+token+"/messages/"+encodeURIComponent(record.id)+"/open",{method:"POST",body:"{}"});
   letter=opened.letter;if(!letter||String(letter.id)!==String(record.id))throw new Error("The opened letter could not be verified.");
   ownerMessages[index]={...record,opened_at:letter.opened_at||new Date().toISOString()};saveOpenedLetterCache(letter);renderOwnerMessages(ownerMessages,false);
  }
  showLetterReader(index,letter);
 }catch(error){
  if(error.status===409&&ownerMessages[index]){ownerMessages[index]={...ownerMessages[index],opened_at:ownerMessages[index].opened_at||new Date().toISOString()};renderOwnerMessages(ownerMessages,false)}
  $("ownerError").textContent=error.message||"This letter could not be opened.";
 }
}
function requestCloseLetterReader(){
 const modal=$("individualLetterReader");if(!modal||modal.hidden)return;
 const confirmation=modal.querySelector(".letter-delete-confirmation");
 if(confirmation){confirmation.hidden=false;confirmation.querySelector(".letter-delete-button")?.focus()}
}
function keepReadingLetter(){
 const modal=$("individualLetterReader");if(!modal)return;
 const confirmation=modal.querySelector(".letter-delete-confirmation");if(confirmation)confirmation.hidden=true;
 modal.querySelector(".individual-letter-close")?.focus();
}
async function deleteOpenedLetter(){
 const modal=$("individualLetterReader");if(!modal||!modal._letter)return;
 const token=get(OWNER_TOKEN_KEY),letter=modal._letter,button=modal.querySelector(".letter-delete-button"),error=modal.querySelector(".letter-delete-error");
 if(!token){if(error)error.textContent="Your private owner link is unavailable. Reopen it and try again.";return}
 if(button){button.disabled=true;button.textContent="Deleting…"}if(error)error.textContent="";
 try{
  const result=await api("/owner/"+token+"/messages/"+encodeURIComponent(letter.id)+"/delete",{method:"POST",body:"{}"});
  clearOpenedLetterCache(String(letter.id));ownerMessages=ownerMessages.filter(item=>String(item.id)!==String(letter.id));
  modal._letter=null;modal.hidden=true;modal.querySelector(".letter-delete-confirmation").hidden=true;document.body.classList.remove("letter-reader-open");
  const nextCount=Number.isFinite(result.messageCount)?result.messageCount:ownerMessages.length;
  count(nextCount,true);renderMailboxScene(ownerMessages.length);renderOwnerMessages(ownerMessages,false);
  $("ownerStatus").textContent=ownerMessages.length?"Your mailbox is revealed. Each letter can be opened once.":"All letters have been opened and removed from your mailbox.";
  modal._returnFocus?.focus?.();toast("Letter deleted permanently. It cannot be opened again.");
 }catch(problem){if(error)error.textContent=problem.message||"The letter could not be deleted. Please try again."}
 finally{if(button){button.disabled=false;button.textContent="Delete message & close"}}
}
function showLetterReader(index,letter){
 if(!letter)return;
 let modal=$("individualLetterReader");
 if(!modal){
  modal=document.createElement("section");modal.id="individualLetterReader";modal.className="individual-letter-reader";
  modal.innerHTML='<div class="individual-letter-card" role="dialog" aria-modal="true" aria-labelledby="individualLetterTitle"><button type="button" class="individual-letter-close" aria-label="Close letter">×</button><p class="eyebrow">A NEW YEAR WISH · 2027</p><p class="individual-letter-index"></p><h2 id="individualLetterTitle" tabindex="-1"></h2><p class="individual-letter-body"></p><div class="individual-letter-share"><button type="button" class="button button-whatsapp letter-share-whatsapp">Share on WhatsApp</button><button type="button" class="button button-quiet letter-share-instagram">Share Story image</button></div><p class="letter-share-note">Share this wish with someone. Your private owner link is never included.</p><div class="letter-delete-confirmation" hidden role="alertdialog" aria-modal="true" aria-labelledby="letterDeleteTitle"><p class="eyebrow">ONE-TIME LETTER</p><h3 id="letterDeleteTitle">Close this letter?</h3><p>Once you close it, this letter will be permanently deleted and cannot be opened again.</p><div class="letter-delete-actions"><button type="button" class="button button-gold letter-delete-button">Delete message &amp; close</button><button type="button" class="button button-quiet letter-keep-button">Keep reading</button></div><p class="letter-delete-error" role="alert"></p></div></div>';
  document.body.append(modal);
  modal.querySelector(".individual-letter-close").addEventListener("click",requestCloseLetterReader);
  modal.addEventListener("click",event=>{if(event.target===modal)requestCloseLetterReader()});
  modal.querySelector(".letter-delete-button").addEventListener("click",deleteOpenedLetter);
  modal.querySelector(".letter-keep-button").addEventListener("click",keepReadingLetter);
  modal.querySelector(".letter-share-whatsapp").addEventListener("click",e=>{const current=modal._letter;if(current)runShareButton(e.currentTarget,()=>shareLetterWhatsApp(current))});
  modal.querySelector(".letter-share-instagram").addEventListener("click",e=>{const current=modal._letter;if(current)runShareButton(e.currentTarget,()=>shareStoryImage({message:current.message,sender:current.sender_name||"A friend",letterStyle:current.letter_style,filename:"midnight-mail-instagram-letter.png"}))});
  modal.addEventListener("keydown",event=>{
   if(event.key==="Escape"){event.preventDefault();const confirmation=modal.querySelector(".letter-delete-confirmation");if(confirmation&&!confirmation.hidden)keepReadingLetter();else requestCloseLetterReader();return}
   if(event.key!=="Tab")return;
   const nodes=[...modal.querySelectorAll('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(node=>!node.closest("[hidden]"));
   if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  });
 }
 if(modal.hidden)modal._returnFocus=document.activeElement;
 modal._letter=letter;modal.dataset.index=String(index);modal.dataset.messageId=String(letter.id);
 modal.querySelector(".individual-letter-index").textContent="LETTER "+(index+1)+" OF "+ownerMessages.length+" · ONE-TIME OPENING";
 modal.querySelector("h2").textContent=letter.sender_name||"A friend";
 modal.querySelector(".individual-letter-body").textContent=letter.message||"";
 modal.querySelector(".letter-delete-confirmation").hidden=true;modal.querySelector(".letter-delete-error").textContent="";
 modal.hidden=false;document.body.classList.add("letter-reader-open");modal.querySelector(".individual-letter-close").focus();
}
async function refreshOwnerMailbox(){
 const token=get(OWNER_TOKEN_KEY);
 if(!token||!mailboxId||currentPage!=="my-mailbox"||document.visibilityState!=="visible")return;
 try{
  // Summary refreshes deliberately return only mailbox status and an exact message count.
  const d=await api("/owner/"+token+"?summary=1");

  const next=Number(d.messageCount??0),current=Number($("ownerMessageTotal")?.textContent||0);
  if(Number.isFinite(next)&&next!==current){count(next,true);renderMailboxScene(next)}
  if(!d.released){
   $("ownerStatus").textContent="Your mailbox is sealed. Your messages will appear here when the reveal opens.";
   scheduleOwnerReveal(d.releaseAt);
   return;
  }
  // Fetch message bodies once, only when the reveal first opens. Later refreshes stay count-only.
  if(!ownerReleased){await syncOwnerRelease();return}
  $("ownerStatus").textContent="Your messages are revealed.";
 }catch(e){$("ownerError").textContent="Live refresh is temporarily unavailable. We will retry automatically."}
}
function scheduleOwnerReveal(releaseAt){if(ownerReleased||currentPage!=="my-mailbox"||!releaseAt)return;scheduleAtTrustedTime(releaseAt,()=>{if(currentPage==="my-mailbox"&&document.visibilityState==="visible")refreshOwnerMailbox()})}
async function openOwner(id,initialData=null){
 mailboxId=id;showOnly("my-mailbox");requestAnimationFrame(()=>mailbox3d?.resize());
 $("ownerError").textContent="";$("ownerStatus").textContent="Checking your mailbox…";
 const totalLabel=$("ownerMessageTotal");if(totalLabel)totalLabel.textContent="—";
 try{
  const token=get(OWNER_TOKEN_KEY);
  if(!token)throw Error("Your private owner link is not saved on this browser. Open the original private owner link to access your mailbox.");
  const d=initialData||await api("/owner/"+token);
  if(!d||!d.ownerName||typeof d.released!=="boolean")throw Error("Mailbox details were incomplete. Please refresh your private owner link.");
  $("ownerGreeting").textContent="Your mailbox, "+d.ownerName;
  count(d.messageCount,true);renderMailboxScene(d.messageCount);

  if(d.released){
   if(!clockCheck.ok){holdOwnerRevealForClock(clockCheck.message);return}
   ownerReleased=true;
   renderFallbackLetters(d.messageCount);
   
   $("ownerStatus").textContent="Your messages are revealed.";
   $("ownerRevealButton").hidden=false;renderOwnerMessages(d.messages||[]);
   $("ownerShareActions").hidden=false;if(mailbox3d)mailbox3d.resize();showOwnerRevealCelebration();
  }else{
   ownerReleased=false;
   $("ownerStatus").textContent="Your mailbox is sealed. Your messages will appear here when the reveal opens.";
   $("ownerShareActions").hidden=true;$("ownerRevealedMessages").hidden=true;
   const unread=$("ownerUnreadTotal");if(unread)unread.textContent="—";
   const latest=$("ownerLatestStatus");if(latest)latest.textContent="Sealed";
   scheduleOwnerReveal(d.releaseAt);
  }
 }catch(e){
  ownerReleased=false;ownerMessages=[];
  if(totalLabel)totalLabel.textContent="—";
  const unread=$("ownerUnreadTotal");if(unread)unread.textContent="—";
  const latest=$("ownerLatestStatus");if(latest)latest.textContent="Unavailable";
  $("ownerStatus").textContent="Mailbox details are temporarily unavailable.";
  $("ownerError").textContent=e.status===404?"This private owner link is invalid or expired. Open your original private owner link.":e.message;
 }
}
function renderMessages(messages){count(messages.length);$("messageList").replaceChildren();$("revealedCount").textContent=messages.length+" message"+(messages.length===1?"":"s")+" collected";if(!messages.length){const p=document.createElement("p");p.textContent="No messages were submitted."; $("messageList").append(p);return}for(const m of messages){const a=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p");a.className="revealed-message letter-"+(m.letter_style||"classic");h.textContent=m.sender_name;p.textContent=m.message;a.append(h,p);$("messageList").append(a)}}
async function openLetter(id){mailboxId=id;showOnly("letter");$("letterOwnerName").textContent="Your mailbox";try{const d=await api("/mailboxes/"+id);$("letterOwnerName").textContent=d.ownerName+"’s mailbox"}catch(e){$("letterOwnerName").textContent="Your mailbox is ready"}}
async function loadMailbox(id){
 mailboxId=id;showOnly("mailbox");
 const notFound=$("mailboxNotFound"),publicCounter=$("messageCounter");
 if(notFound)notFound.hidden=true;
 if(publicCounter)publicCounter.hidden=true;
 $("submissionPanel").hidden=true;
 $("revealedMessages").hidden=true;
 $("arrivalTitle").textContent="Loading mailbox…";
 $("arrivalCopy").textContent="Checking this mailbox link.";
 try{
  const d=await api("/mailboxes/"+id);
  if(!d.released)writeCache("mailbox:"+id,d);
  $("arrivalTitle").textContent="A New Year mailbox for "+d.ownerName;
  $("mailboxLabel").textContent=d.ownerName.toUpperCase()+"'S MAILBOX";
  count(d.messageCount);
  if(publicCounter)publicCounter.hidden=false;

  if(d.released){

   $("submissionPanel").hidden=true;$("revealedMessages").hidden=true;
   $("arrivalTitle").textContent="The New Year wishes have arrived";
   $("arrivalCopy").textContent="The mailbox has been revealed. The owner can open each letter once from their private mailbox.";
   const celebration=$("revealCelebration");
   if(celebration){celebration.hidden=false;document.body.classList.add("new-year-reveal")}
  }else{
   $("submissionPanel").hidden=false;
     $("revealedMessages").hidden=true;
   restoreDraft(id);updateLivePreview();
   scheduleAtTrustedTime(d.releaseAt,()=>{if(currentPage==="mailbox"&&mailboxId===id)loadMailbox(id)});
  }
 }catch(e){
  const missing=e.status===404||/mailbox not found|mailbox does not exist|mailbox was not found/i.test(e.message);
  $("submissionPanel").hidden=true;
   $("revealedMessages").hidden=true;
  if(publicCounter)publicCounter.hidden=true;
  if(missing){
   $("arrivalTitle").textContent="Mailbox not found";
   $("arrivalCopy").textContent="This link doesn't lead to an active mailbox. You can create a new one and share it with your friends.";
   if(notFound)notFound.hidden=false;
  }else{
   $("arrivalTitle").textContent="We couldn't load this mailbox";
   $("arrivalCopy").textContent="Please check your connection and try opening this link again.";
   if(notFound)notFound.hidden=true;
  }
 }
}
async function route(){let path=location.pathname.replace(/\/+$/,"")||"/";const lockedMailboxId=createdMailboxId();if(path==="/"&&lockedMailboxId){path="/letter/"+lockedMailboxId;history.replaceState({}, "",path);saveLastSession(0)}const creatorDialog=$("creatorDialog");if(path!=="/create"&&creatorDialog?.open)creatorDialog.close();if(path==="/mailbox"||path.startsWith("/mailbox/")){const id=path.split("/")[2]||new URLSearchParams(location.search).get("mailbox");if(id&&/^[A-Za-z0-9_-]{32}$/.test(id)){await loadMailbox(id)}else{showOnly("home");toast("That mailbox link is not valid.")}return}if(path.startsWith("/letter/")){const id=path.split("/")[2];if(id&&/^[A-Za-z0-9_-]{32}$/.test(id)){await openLetter(id)}else{showOnly("home");toast("That mailbox page is not valid.")}return}if(path.startsWith("/my-mailbox/")){
 const token=path.split("/")[2];
 if(token&&/^[A-Za-z0-9_-]{40,50}$/.test(token)){
  try{
   let activeToken=token,d;
   try{d=await api("/owner/"+activeToken)}
   catch(primaryError){
    const savedToken=get(OWNER_TOKEN_KEY),savedId=get(OWNER_KEY);
    if(primaryError.status!==404||!savedToken||savedToken===token||!savedId)throw primaryError;
    const savedData=await api("/owner/"+savedToken);
    if(savedData.id!==savedId)throw primaryError;
    activeToken=savedToken;d=savedData;
    history.replaceState({},"",ownerUrl(activeToken));
   }
   set(OWNER_KEY,d.id);set(OWNER_TOKEN_KEY,activeToken);await openOwner(d.id,d)
  }catch(e){
   showOnly("my-mailbox");
   const total=$("ownerMessageTotal");if(total)total.textContent="—";
   $("ownerStatus").textContent="Mailbox details are temporarily unavailable.";
   $("ownerError").textContent=e.status===404?"This private owner link is invalid or expired. Open your original private owner link.":e.message;
  }
 }else navigate("/",true);
 return;
}if(path==="/dashboard"||path==="/my-mailbox"){const id=get(OWNER_KEY);if(id){if(path==="/dashboard")navigate("/my-mailbox",true);await openOwner(id);return}navigate("/",true);toast("Create a mailbox on this browser first.");return}if(path==="/create"){showOnly("home");restoreCreatorProgress();if(!$("creatorDialog").open)$("creatorDialog").showModal();return}if(path==="/how"){showOnly("how");window.scrollTo({top:0,behavior:"instant"});return}showOnly("home")}
$("mailboxForm").addEventListener("submit",e=>{e.preventDefault();saveCreatorProgress();createMailbox()});
$("ownerName")?.addEventListener("input",saveCreatorProgress);
function draftKey(id){return "mm-draft:"+id}
function saveDraft(){if(!mailboxId)return;const draft={sender:$("messageSender").value,message:$("messageText").value,style:document.querySelector('input[name="letterStyle"]:checked')?.value||"classic"};try{localStorage.setItem(draftKey(mailboxId),JSON.stringify(draft));$("draftNote").textContent="Draft saved on this device."}catch{$("draftNote").textContent="Draft could not be saved on this device."}}
function restoreDraft(id){try{const d=JSON.parse(localStorage.getItem(draftKey(id))||"null");if(!d)return;$("messageSender").value=d.sender||"";$("messageText").value=d.message||"";const radio=document.querySelector('input[name="letterStyle"][value="'+(d.style||"classic")+'"]');if(radio)radio.checked=true;$("messageCount").textContent=$("messageText").value.length+" / 420";}catch{}}
function updateLivePreview(){const msg=$("messageText")?.value.trim(),sender=$("messageSender")?.value.trim(),style=document.querySelector('input[name="letterStyle"]:checked')?.value||"classic";const paper=$("previewPaper");if(!paper)return;paper.className="preview-paper letter-"+style;$("previewSender").textContent=sender||"Your name";$("previewMessage").textContent=msg||"Your New Year wish will appear here…";$("previewStyleName").textContent=style.charAt(0).toUpperCase()+style.slice(1);}
$("messageForm").addEventListener("submit",async e=>{e.preventDefault();$("messageError").textContent="";const b=$("submitMessage");b.disabled=true;try{const d=await api("/mailboxes/"+mailboxId+"/messages",{method:"POST",body:JSON.stringify({senderName:$("messageSender").value.trim(),message:$("messageText").value.trim(),letterStyle:document.querySelector('input[name="letterStyle"]:checked')?.value||"classic"})});if(Number.isFinite(d.messageCount))count(d.messageCount);$("messageForm").reset();try{localStorage.removeItem(draftKey(mailboxId))}catch{}$("messageCount").textContent="0 / 420";$("messageForm").hidden=true;$("sealedNote").hidden=true;$("messageSuccess").hidden=false;toast("Your letter has been sent!")}catch(err){$("messageError").textContent=err.message}finally{b.disabled=false}});

$("closeCelebration")?.addEventListener("click",()=>{$("revealCelebration").hidden=true;document.body.classList.remove("new-year-reveal")});$("messageText").addEventListener("input",()=>{$("messageCount").textContent=$("messageText").value.length+" / 420";saveDraft();updateLivePreview()});$("messageSender").addEventListener("input",()=>{saveDraft();updateLivePreview()});document.querySelectorAll('input[name="letterStyle"]').forEach(x=>x.addEventListener("change",()=>{saveDraft();updateLivePreview()}));
async function copy(id){try{await navigator.clipboard.writeText($(id).value);toast("Link copied!")}catch{$(id).select();toast("Select and copy your link.")}}
$("copyLink").addEventListener("click",()=>copy("shareUrl"));$("copyOwnerLink").addEventListener("click",()=>copy("shareOwnerUrl"));
$("whatsappShare")?.addEventListener("click",e=>{
 e.preventDefault();
 const button=e.currentTarget,link=$("shareUrl")?.value||"";
 if(!link){toast("Your public mailbox link is not available yet.");return}
 shareMailboxInvite(button,mailboxInvitationOptions(link,"square","midnight-mailbox-whatsapp.png"));
});
$("instagramShare")?.addEventListener("click",e=>{
 const button=e.currentTarget,link=$("shareUrl")?.value||"";
 if(!link){toast("Your public mailbox link is not available yet.");return}
 shareMailboxInvite(button,mailboxInvitationOptions(link,"portrait","midnight-mailbox-instagram-story.png"));
});
document.querySelectorAll("[data-download-links]").forEach(button=>button.addEventListener("click",()=>downloadCurrentMailboxLinks(button.dataset.downloadLinks)));
$("ownerRefresh").addEventListener("click",()=>openOwner(mailboxId));
$("ownerPageRefresh")?.addEventListener("click",()=>window.location.reload());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&currentPage==="my-mailbox"&&!ownerReleased&&releaseTimer===null)refreshOwnerMailbox()});
$("ownerScrollDown")?.addEventListener("click",()=>{const target=$("ownerStatsRow");if(target)target.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})});

const mailboxView=$("ownerMailScene"),threeHost=$("ownerThreeScene");
let mailbox3d=null;
async function initMailbox3D(){
 if(!mailboxView||!threeHost||mailbox3d)return;
 try{
  let THREE;
  try{THREE=await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js")}
  catch(primaryImportError){
   try{THREE=await import("https://unpkg.com/three@0.170.0/build/three.module.js")}
   catch(backupImportError){throw new Error("3D engine load failed: "+(backupImportError?.message||primaryImportError?.message||"network error"))}
  }
  class RoundedBoxGeometry extends THREE.BoxGeometry{constructor(w,h,d){super(w,h,d,3,3,3)}}
  const scene=new THREE.Scene();scene.background=null;
  const cameraFov=36,targetY=4.15;
  const camera=new THREE.PerspectiveCamera(cameraFov,1,.1,160);
  const fitDistance=()=>{const stageWidth=Math.min(920,window.innerWidth),stageHeight=window.innerWidth<=600?window.innerHeight:Math.min(980,window.innerHeight*.88),aspect=stageWidth/Math.max(1,stageHeight);return Math.max(13.5/(2*Math.tan(cameraFov*Math.PI/360)*.92),4.85/(Math.tan(cameraFov*Math.PI/360)*Math.max(.4,aspect))*1.02)};
  const cameraDistance=fitDistance();
  camera.position.set(0,targetY+2.35,cameraDistance);camera.lookAt(0,targetY,0);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.22;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden","true");
  threeHost.replaceChildren(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xdceaff,0x463322,1.85);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffdfb3,3.15);key.position.set(-4,8,6);key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=8;key.shadow.camera.bottom=-3;key.shadow.bias=-.00035;scene.add(key);
  const rim=new THREE.DirectionalLight(0x8dbdff,1.4);rim.position.set(4,5,-5);scene.add(rim);
  const world=new THREE.Group();world.name="Complete rotating winter diorama";scene.add(world);
  let activeGroup=world;
  const add=(geo,mat,pos,rot,parent=activeGroup)=>{const m=new THREE.Mesh(geo,mat);m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  const between=(a,b,r,mat,parent=activeGroup)=>{const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),dir=vb.clone().sub(va),len=dir.length();const m=add(new THREE.CylinderGeometry(r*.68,r,len,7),mat,[(va.x+vb.x)/2,(va.y+vb.y)/2,(va.z+vb.z)/2],null,parent);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m};
  const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const wood=mat(0x80502f,.82),woodLight=mat(0xa66b3d,.76),woodDark=mat(0x503321,.9),woodEdge=mat(0x623e28,.86);
  const brass=mat(0xd6a65f,.46,.18),roofWood=mat(0x49372e,.88),snow=mat(0xf0f4f0,.96),snowShade=mat(0xdce8ed,.92);
  const evergreen=mat(0x173c34,1),bark=mat(0x62432e,1),stoneMats=[mat(0x4d4a45,1),mat(0x655b50,1),mat(0x777065,1),mat(0x393d40,1)];
  const lanternGlass=new THREE.MeshStandardMaterial({color:0xffd17a,emissive:0xffa52f,emissiveIntensity:2.5,roughness:.22});
  const darkMetal=mat(0x292c2c,.48,.5),redFlag=mat(0xb93e32,.55);
  const gold=mat(0xffd28a,.4,.3);

  // Circular island: thick, visibly rocky sides with a soft snowy top.
  add(new THREE.CylinderGeometry(4.56,4.56,1.26,72),stoneMats[0],[0,-.40,0]);
  for(let i=0;i<64;i++){
   const a=i/64*Math.PI*2,r=4.49+(i%3)*.025,size=.19+(i%4)*.018;
   const rock=add(new THREE.DodecahedronGeometry(1,0),stoneMats[i%stoneMats.length],[Math.cos(a)*r,.015+((i%3)-1)*.025,Math.sin(a)*r]);
   rock.scale.set(size*.95,.16+(i%3)*.018,size*.68);rock.rotation.y=a;rock.rotation.z=(i%4)*.12;
  }
  add(new THREE.CylinderGeometry(4.60,4.60,.16,72),snow,[0,.34,0]);
  add(new THREE.CylinderGeometry(4.49,4.55,.035,72),snowShade,[0,.43,0]);
  const rimSnow=add(new THREE.TorusGeometry(4.49,.085,10,96),snow,[0,.39,0],[Math.PI/2,0,0]);
  for(let i=0;i<28;i++){
   const a=i/28*Math.PI*2,r=4.27+(i%3)*.035;
   const puff=add(new THREE.SphereGeometry(.16+(i%4)*.025,12,8),snow,[Math.cos(a)*r,.51,Math.sin(a)*r]);
   puff.scale.set(1.45,.45,.85);
  }

  // Curved half-round timber fence across the rear of the island.
  const fencePosts=[];
  for(let i=0;i<=12;i++){
   const a=Math.PI*i/12,x=3.65*Math.cos(a),z=-3.32*Math.sin(a)-.05;
   const post=add(new RoundedBoxGeometry(.105,.68,.105),wood,[x,.70,z]);
   add(new THREE.SphereGeometry(.085,10,8),snow,[x,1.06,z]);
   fencePosts.push([x,z]);
  }
  for(const y of [.62,.91]){
   const pts=[];for(let i=0;i<=40;i++){const a=Math.PI*i/40;pts.push(new THREE.Vector3(3.65*Math.cos(a),y,-3.32*Math.sin(a)-.05))}
   const curve=new THREE.CatmullRomCurve3(pts);
   add(new THREE.TubeGeometry(curve,64,.052,8,false),woodLight,[0,0,0]);
   const snowPts=pts.map(p=>new THREE.Vector3(p.x,p.y+.045,p.z));
   add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(snowPts),64,.018,6,false),snow,[0,0,0]);
  }
  for(let i=0;i<12;i++){
   const a=Math.PI*(i+.5)/12,x=3.65*Math.cos(a),z=-3.32*Math.sin(a)-.05;
   add(new THREE.SphereGeometry(.065,8,6),brass,[x,.76,z]);
  }

  // Two bare snow-covered trees on the left, with tapering trunks and visible branch structure.
  const makeBareTree=(x,z,height,seed)=>{
   between([x,.36,z],[x,height*.58,z],.105,bark);
   between([x,height*.58,z],[x+((seed%2)?-.08:.08),height,z],.045,bark);
   for(let level=0;level<5;level++){
    const y=height*(.36+level*.115),spread=.34+level*.095,up=.38+level*.045;
    for(const side of [-1,1]){
     const end=[x+side*spread,y+up,z+((level+seed)%2?-.08:.08)];
     const mid=[x+side*spread*.58,y+up*.58,z];
     between([x,y,z],mid,.045-level*.004,bark);
     between(mid,end,.026,bark);
     const twig=[end[0]+side*.16,end[1]+.19,end[2]+.025];
     between(end,twig,.014,bark);
     add(new THREE.SphereGeometry(.07,8,6),snow,[end[0],end[1]+.015,end[2]]);
     add(new THREE.SphereGeometry(.045,8,6),snow,[twig[0],twig[1]+.01,twig[2]]);
    }
   }
   for(let j=0;j<8;j++){
    const y=height*(.42+j*.065),side=j%2?1:-1;
    add(new THREE.SphereGeometry(.055+(j%3)*.018,8,6),snow,[x+side*(.2+j*.035),y+.08,z+.035]);
   }
  };
  makeBareTree(-2.43,-1.72,7.65,0);
  makeBareTree(-1.48,-2.15,6.7,1);

  // One full snowy evergreen in the front-left corner.
  const pineX=-3.15,pineZ=.21;
  add(new THREE.CylinderGeometry(.055,.105,1.0,8),bark,[pineX,.84,pineZ]);
  for(const tier of [{y:.86,r:.56,h:.9},{y:1.25,r:.46,h:.82},{y:1.61,r:.34,h:.72}]){
   add(new THREE.ConeGeometry(tier.r,tier.h,10),evergreen,[pineX,tier.y,pineZ]);
   add(new THREE.ConeGeometry(tier.r*.94,tier.h*.78,10),snow,[pineX,tier.y+.095,pineZ]);
   for(let j=0;j<5;j++){
    const a=j/5*Math.PI*2;
    add(new THREE.SphereGeometry(.075,8,6),snow,[pineX+Math.cos(a)*tier.r*.72,tier.y-tier.h*.18,pineZ+Math.sin(a)*tier.r*.72]);
   }
  }
  // Small snow-laden shrubs frame the base without competing with the mailbox.
  const makeShrub=(x,z,scale=1)=>{
   for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2,len=(.28+(i%3)*.08)*scale;
    const start=[x,.51,z],tip=[x+Math.cos(a)*len,.55+(.2+(i%4)*.08)*scale,z+Math.sin(a)*len];
    between(start,tip,.024,bark);
    add(new THREE.SphereGeometry(.075*scale,8,6),snow,tip);
   }
  };
  makeShrub(3.25,-1.27,.85);makeShrub(-3.96,1.13,.62);

  // Single vintage street lamp at the right side of the island.
  const lampX=3.18,lampZ=.68;
  add(new THREE.CylinderGeometry(.045,.08,4.3,10),darkMetal,[lampX,2.50,lampZ]);
  add(new THREE.CylinderGeometry(.13,.11,.09,10),darkMetal,[lampX,.39,lampZ]);
  add(new THREE.CylinderGeometry(.09,.045,.11,10),darkMetal,[lampX,4.68,lampZ]);
  add(new THREE.BoxGeometry(.34,.38,.34),lanternGlass,[lampX,4.91,lampZ]);
  for(const dx of [-.19,.19])for(const dz of [-.19,.19])add(new THREE.CylinderGeometry(.012,.012,.4,6),darkMetal,[lampX+dx,4.91,lampZ+dz]);
  add(new THREE.ConeGeometry(.26,.2,4),darkMetal,[lampX,5.20,lampZ]);
  add(new THREE.SphereGeometry(.045,8,6),gold,[lampX,5.32,lampZ]);
  const lampGlow=new THREE.PointLight(0xffbf65,3.4,4.4);lampGlow.position.set(lampX,4.88,lampZ);world.add(lampGlow);

  // Tall central wooden pole and forked braces supporting the mailbox high above the island.
  add(new RoundedBoxGeometry(.25,4.95,.25),wood,[0,2.875,0]);
  add(new RoundedBoxGeometry(.32,.13,.32),woodDark,[0,5.39,0]);
  for(const side of [-1,1]){
   between([0,4.91,0],[side*.53,5.53,0],.105,wood);
   add(new RoundedBoxGeometry(.09,.09,.34),woodLight,[side*.32,5.17,0]);
  }
  // Mailbox housing now sits at a balanced height above the island.
  const mailboxHousing=new THREE.Group();world.add(mailboxHousing);mailboxHousing.position.y=.98;activeGroup=mailboxHousing;
  // Mailbox is a genuinely volumetric chalet box with separate front, back and side boards.
  const boxBottom=4.28,boxTop=5.36,boxMid=(boxBottom+boxTop)/2;
  add(new RoundedBoxGeometry(1.78,1.08,1.10),wood,[0,boxMid,0]);
  // Front and back plank faces.
  add(new RoundedBoxGeometry(1.68,.94,.055),woodLight,[0,boxMid,.565]);
  add(new RoundedBoxGeometry(1.68,.94,.055),woodLight,[0,boxMid,-.565],[0,Math.PI,0]);
  for(const z of [.596,-.596]){
   for(const y of [4.54,4.78,5.02])add(new RoundedBoxGeometry(1.62,.025,.025),woodEdge,[0,y,z]);
   for(const x of [-.79,.79])add(new RoundedBoxGeometry(.075,.98,.075),brass,[x,boxMid,z]);
  }
  // Left and right solid side panels have timber grain rails and corner joinery.
  for(const side of [-1,1]){
   add(new RoundedBoxGeometry(.06,.96,.98),woodDark,[side*.91,boxMid,0]);
   for(const y of [4.54,4.78,5.02])add(new RoundedBoxGeometry(.07,.025,.91),woodLight,[side*.945,y,0]);
   for(const z of [-.44,.44])add(new RoundedBoxGeometry(.07,.98,.07),woodLight,[side*.946,boxMid,z]);
  }

  // Gabled front and rear ends, plus exposed chalet trusses.
  const gableShape=new THREE.Shape();gableShape.moveTo(-.91,0);gableShape.lineTo(.91,0);gableShape.lineTo(0,.91);gableShape.closePath();
  const gableGeo=new THREE.ShapeGeometry(gableShape);
  add(gableGeo,woodLight,[0,5.32,.57]);
  add(gableGeo,woodLight,[0,5.32,-.57],[0,Math.PI,0]);
  for(const z of [.626,-.626]){
   for(const side of [-1,1])between([side*.78,5.39,z],[0,6.14,z],.065,brass);
   between([-.78,5.39,z],[.78,5.39,z],.055,brass);
   between([0,5.4,z],[0,6.08,z],.045,woodLight);
   between([-.32,5.72,z],[.32,5.72,z],.035,woodDark);
  }

  // Thick timber roof slopes run front-to-back, meeting at a proper ridge.
  for(const side of [-1,1]){
   const rot=side<0?.66:-.66;
   add(new RoundedBoxGeometry(1.42,.18,1.42),roofWood,[side*.52,5.78,0],[0,0,rot]);
   add(new RoundedBoxGeometry(1.50,.12,1.50),snow,[side*.52,5.89,0],[0,0,rot]);
   add(new RoundedBoxGeometry(1.50,.11,.10),woodLight,[side*.52,5.34,.73],[0,0,rot]);
   add(new RoundedBoxGeometry(1.50,.11,.10),woodLight,[side*.52,5.34,-.73],[0,0,rot]);
  }
  add(new RoundedBoxGeometry(.14,.16,1.52),woodDark,[0,6.20,0]);
  add(new RoundedBoxGeometry(.19,.12,1.58),snow,[0,6.29,0]);

  // Front mail slot, 2027 plaque, two warm eave lamps and red flag.
  const doorPivot=new THREE.Group();doorPivot.position.set(0,4.78,.66);mailboxHousing.add(doorPivot);
  const frontDoor=new THREE.Mesh(new RoundedBoxGeometry(.92,.2,.045),woodLight);frontDoor.position.set(0,-.10,.02);frontDoor.castShadow=true;frontDoor.receiveShadow=true;doorPivot.add(frontDoor);
  for(const x of [-.38,.38])add(new THREE.SphereGeometry(.025,8,8),brass,[x,4.78,.70]);
  add(new RoundedBoxGeometry(.86,.07,.035),woodDark,[0,4.98,.63]);
  add(new RoundedBoxGeometry(.74,.13,.045),darkMetal,[0,4.91,.635]);
  add(new RoundedBoxGeometry(.86,.22,.045),brass,[0,4.91,.61]);
  const plaque=add(new RoundedBoxGeometry(.72,.28,.06),woodDark,[0,4.56,.625]);
  add(new RoundedBoxGeometry(.67,.035,.025),brass,[0,4.72,.665]);
  add(new RoundedBoxGeometry(.67,.035,.025),brass,[0,4.40,.665]);
  const yearCanvas=document.createElement("canvas");yearCanvas.width=512;yearCanvas.height=160;
  const yearCtx=yearCanvas.getContext("2d");yearCtx.fillStyle="#ffe0a5";yearCtx.font="bold 92px Georgia";yearCtx.textAlign="center";yearCtx.textBaseline="middle";yearCtx.fillText("2027",256,82);
  const yearTexture=new THREE.CanvasTexture(yearCanvas);yearTexture.colorSpace=THREE.SRGBColorSpace;
  const yearLabel=add(new THREE.PlaneGeometry(.54,.19),new THREE.MeshBasicMaterial({map:yearTexture,transparent:true,depthWrite:false}),[0,4.56,.662]);
  const sconceMat=new THREE.MeshStandardMaterial({color:0xffc86c,emissive:0xffa22a,emissiveIntensity:2.4,roughness:.3});
  for(const side of [-1,1]){
   add(new RoundedBoxGeometry(.18,.24,.13),darkMetal,[side*.69,5.17,.61]);
   add(new THREE.SphereGeometry(.075,12,10),sconceMat,[side*.69,5.17,.69]);
   const glow=new THREE.PointLight(0xffb64d,1.8,2.4);glow.position.set(side*.69,5.17,.83);world.add(glow);
  }
  const flagStem=add(new RoundedBoxGeometry(.055,.66,.055),brass,[1.02,5.48,.02]);
  const flag=add(new RoundedBoxGeometry(.35,.2,.07),redFlag,[1.18,5.72,.02]);

  // Rear access door with real hinge barrels, latch plate and screws.
  add(new RoundedBoxGeometry(.98,.67,.06),woodDark,[0,4.82,-.625],[0,Math.PI,0]);
  add(new RoundedBoxGeometry(.87,.55,.035),woodLight,[0,4.82,-.665],[0,Math.PI,0]);
  for(const x of [-.42,.42]){
   add(new RoundedBoxGeometry(.065,.21,.09),brass,[x,5.09,-.695]);
   for(const y of [5.02,5.16])add(new THREE.SphereGeometry(.022,8,8),gold,[x,y,-.746]);
  }
  add(new RoundedBoxGeometry(.18,.11,.06),brass,[0,4.77,-.71]);
  add(new THREE.SphereGeometry(.06,12,10),gold,[0,4.82,-.75]);

  // Keep all snowfall and distant stars in the night sky while the complete model orbits.
  activeGroup=world;
  const stars=new THREE.Group();
  for(let i=0;i<90;i++){
   const dot=add(new THREE.SphereGeometry(.012+(i%4)*.006,6,5),new THREE.MeshBasicMaterial({color:i%5===0?0xffd994:0xc7d8e8}),[(Math.random()-.5)*15,1+Math.random()*8,-5-Math.random()*5],[0,0,0],stars);
  }
  scene.add(stars);
  const snowCount=window.matchMedia("(max-width:600px)").matches?65:110;
  const snowPositions=new Float32Array(snowCount*3),snowSpeeds=new Float32Array(snowCount);
  for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*9;snowPositions[i*3+1]=Math.random()*7;snowPositions[i*3+2]=(Math.random()-.5)*8;snowSpeeds[i]=.004+Math.random()*.009}
  const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute("position",new THREE.BufferAttribute(snowPositions,3));
  const snowPoints=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xeaf4ff,size:.035,transparent:true,opacity:.78,sizeAttenuation:true}));scene.add(snowPoints);

  const resize=()=>{const w=Math.max(1,threeHost.clientWidth),h=Math.max(1,threeHost.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  resize();const observer=new ResizeObserver(resize);observer.observe(threeHost);
  let yaw=0,pitch=0,distance=cameraDistance,drag=null,frame=0;
  const activePointers=new Map();let pinchStart=0,pinchDistance=distance;
  const applyView=()=>{
   world.rotation.y=yaw;world.rotation.x=pitch;
   const ratio=distance/cameraDistance;camera.position.set(0,targetY+(5.15-targetY)*ratio,distance);camera.lookAt(0,targetY,0);
  };
  const pointerDown=e=>{
   activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(activePointers.size===2){const pts=[...activePointers.values()];pinchStart=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);pinchDistance=distance;drag=null;return}
   if(e.target.closest(".falling-mail"))return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
   try{mailboxView.setPointerCapture(e.pointerId)}catch{}
   mailboxView.classList.add("is-dragging");
  };
  const pointerMove=e=>{
   if(activePointers.has(e.pointerId))activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(activePointers.size>=2){
    const pts=[...activePointers.values()],d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    if(pinchStart>0){distance=Math.max(12.5,Math.min(19,pinchDistance+(pinchStart-d)*.018));applyView()}
    return;
   }
   if(!drag||drag.id!==e.pointerId)return;
   yaw=drag.yaw+(e.clientX-drag.x)*.011;
   pitch=Math.max(-.20,Math.min(.24,drag.pitch-(e.clientY-drag.y)*.005));
   applyView();
  };
  const pointerEnd=e=>{activePointers.delete(e.pointerId);if(activePointers.size<2)pinchStart=0;if(drag&&drag.id===e.pointerId){drag=null;mailboxView.classList.remove("is-dragging")}};
  const wheel=e=>{e.preventDefault();distance=Math.max(12.5,Math.min(19,distance+e.deltaY*.008));applyView()};
  mailboxView.addEventListener("wheel",wheel,{passive:false});
  const keyControl=e=>{
   if(e.key==="ArrowLeft")yaw-=.18;else if(e.key==="ArrowRight")yaw+=.18;
   else if(e.key==="ArrowUp")pitch=Math.min(.24,pitch+.06);else if(e.key==="ArrowDown")pitch=Math.max(-.20,pitch-.06);
   else if(e.key==="+"||e.key==="=")distance=Math.max(cameraDistance*.82,distance-1);else if(e.key==="-")distance=Math.min(cameraDistance*1.5,distance+1);else return;
   applyView();
  };
  mailboxView.addEventListener("keydown",keyControl);mailboxView.tabIndex=0;
  threeHost.tabIndex=0;threeHost.setAttribute("role","img");threeHost.setAttribute("aria-label","Complete three-dimensional snowy mailbox diorama. Drag to rotate the whole island, mailbox, trees, fence and lamp through 360 degrees. Pinch to zoom.");
  mailboxView.addEventListener("pointerdown",pointerDown);mailboxView.addEventListener("pointermove",pointerMove);mailboxView.addEventListener("pointerup",pointerEnd);mailboxView.addEventListener("pointercancel",pointerEnd);

  const envelopeGroup=new THREE.Group();world.add(envelopeGroup);
  const envelopePalettes={
   classic:{paper:0xfff0d5,flap:0xe5c99b,ink:0x805333,seal:0xb94e50,edge:0xc9a977},
   rose:{paper:0xf4dce2,flap:0xe8bdca,ink:0x713b4d,seal:0xa83f61,edge:0xd59aaa},
   midnight:{paper:0x253b5b,flap:0x354f74,ink:0xffe4b2,seal:0xd5a65f,edge:0x7289ad},
   emerald:{paper:0x20584d,flap:0x327565,ink:0xe4f2d6,seal:0xd2b16e,edge:0x78a994},
   lavender:{paper:0xeee7ff,flap:0xcfc0ef,ink:0x4d3d70,seal:0x9878bd,edge:0xc3b2e5},
   sunset:{paper:0xffe2c5,flap:0xf1ad91,ink:0x713e32,seal:0xb95f49,edge:0xe7ad8e}
  };
  const envelopeMeshes=[],raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const sparkleGroup=new THREE.Group();world.add(sparkleGroup);
  const sparkleMat=new THREE.MeshStandardMaterial({color:0xf4cf91,emissive:0xd99b38,emissiveIntensity:1.4});
  const sparkles=[];for(let i=0;i<36;i++){const m=add(new THREE.SphereGeometry(.025+Math.random()*.025,8,6),sparkleMat,[0,0,0],[0,0,0],sparkleGroup);m.visible=false;sparkles.push({mesh:m,v:new THREE.Vector3((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*1.5),life:0})}
  let revealActive=false,doorAngle=0,doorTarget=0;
  const pageSize=24;let totalLetters=0,letterPage=0,letterPageControl=null;
  const setLetters=(n,page=0,letterRecords=[])=>{
   totalLetters=Math.max(0,Math.floor(Number(n)||0));
   letterPage=Math.max(0,Math.min(Math.floor(page),Math.max(0,Math.ceil(totalLetters/pageSize)-1)));
   for(const old of envelopeMeshes){old.traverse(part=>{if(part.geometry)part.geometry.dispose();if(part.material&&!Array.isArray(part.material))part.material.dispose()})}
   envelopeGroup.clear();envelopeMeshes.length=0;
   const first=letterPage*pageSize,count=Math.min(pageSize,totalLetters-first),startTime=performance.now()+160,landings=[];
   const nextLanding=()=>{
    for(let attempt=0;attempt<90;attempt++){
     const point={x:(Math.random()-.5)*5.1,z:1.05+Math.random()*3.25};
     if(landings.every(existing=>Math.hypot(existing.x-point.x,(existing.z-point.z)*1.15)>.88)){landings.push(point);return point}
    }
    const point={x:(Math.random()-.5)*5.1,z:1.05+Math.random()*3.25};landings.push(point);return point;
   };
   for(let local=0;local<count;local++){
    const index=first+local,record=letterRecords[index]||{},style=String(record.letter_style||record.letterStyle||record.style||"classic").toLowerCase(),palette=envelopePalettes[style]||envelopePalettes.classic;
    const paper=mat(palette.paper,.76),flapMat=mat(palette.flap,.8),inkMat=new THREE.MeshStandardMaterial({color:palette.ink,roughness:.9}),edgeMat=mat(palette.edge,.62),sealMat=mat(palette.seal,.38,.08);
    const g=new THREE.Group();
    const body=new THREE.Mesh(new RoundedBoxGeometry(.72,.48,.085),paper);body.castShadow=true;body.receiveShadow=true;g.add(body);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(.70,.012,.018),edgeMat);edge.position.set(0,-.225,.047);g.add(edge);
    const flap=new THREE.Mesh(new THREE.ConeGeometry(.37,.25,3),flapMat);flap.rotation.z=Math.PI;flap.rotation.x=Math.PI/2;flap.position.set(0,.035,.052);g.add(flap);
    const greetingCanvas=document.createElement("canvas");greetingCanvas.width=512;greetingCanvas.height=128;
    const greetingCtx=greetingCanvas.getContext("2d");greetingCtx.clearRect(0,0,512,128);greetingCtx.fillStyle="#"+palette.ink.toString(16).padStart(6,"0");greetingCtx.font="bold 48px Georgia";greetingCtx.textAlign="center";greetingCtx.textBaseline="middle";greetingCtx.fillText("Happy New Year",256,64);
    const greetingTexture=new THREE.CanvasTexture(greetingCanvas);greetingTexture.colorSpace=THREE.SRGBColorSpace;
    const greeting=new THREE.Mesh(new THREE.PlaneGeometry(.56,.14),new THREE.MeshBasicMaterial({map:greetingTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    greeting.position.set(0,-.045,.052);g.add(greeting);
    const seal=new THREE.Mesh(new THREE.SphereGeometry(.065,16,12),sealMat);seal.scale.set(1,.78,.42);seal.position.set(.235,.135,.105);g.add(seal);
    const sealMark=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:palette.ink}));sealMark.position.set(.235,.135,.13);g.add(sealMark);
    // The envelope starts OUTSIDE the front mail slot, then travels forward and downward.
    const landing=nextLanding(),landX=landing.x,landZ=landing.z,landY=.62;
    const startX=local%2?-.12:.12,startZ=1.12;
    g.position.set(startX,5.72+(local%3)*.09,startZ);
    g.rotation.set(0,(Math.random()-.5)*.32,(Math.random()-.5)*.28);g.visible=false;
    g.userData={letterIndex:index,letterStyle:style,opened:!!record.opened_at,spawnAt:startTime+local*390,started:false,velocityY:-.15,velocityX:(landX-startX)*.52,velocityZ:(landZ-startZ)*.72,angularVelocityX:-1.05+(Math.random()-.5)*.25,angularVelocity:(Math.random()-.5)*.65,landed:false,bounces:0,landY,landX,landZ,greetingTexture};
    envelopeGroup.add(g);envelopeMeshes.push(g);
   }
   if(letterPageControl){
    letterPageControl.querySelector(".envelope-page-label").textContent=totalLetters?("Envelopes "+(first+1)+"–"+(first+count)+" of "+totalLetters):"No letters yet";
    letterPageControl.querySelector(".envelope-page-prev").disabled=letterPage===0;
    letterPageControl.querySelector(".envelope-page-next").disabled=letterPage>=Math.ceil(totalLetters/pageSize)-1;
    letterPageControl.hidden=totalLetters===0;
    const hint=letterPageControl.querySelector(".envelope-ground-hint");if(hint)hint.textContent="Tap an envelope only after it has landed on the ground.";
   }
  };
  const pickEnvelope=e=>{
   if(!envelopeMeshes.length)return;
   const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
   raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(envelopeMeshes,true)[0];
   if(hit){let obj=hit.object;while(obj.parent&&obj.userData.letterIndex===undefined)obj=obj.parent;const idx=obj.userData.letterIndex;if(Number.isInteger(idx)){if(obj.userData.landed!==true){toast("Wait for the letter to land on the ground.");return}const record=ownerMessages[idx],canResume=!!record?.opened_at&&!!getOpenedLetterCache(record.id);if(obj.userData.opened&&!canResume)toast("This letter has already been opened.");else openFallingLetter(idx)}}
  };
  renderer.domElement.addEventListener("click",pickEnvelope);

  letterPageControl=document.createElement("div");letterPageControl.className="envelope-page-control";
  letterPageControl.innerHTML='<div class="envelope-page-nav"><button type="button" class="button button-quiet envelope-page-prev">← Earlier</button><span class="envelope-page-label" aria-live="polite"></span><button type="button" class="button button-quiet envelope-page-next">Later →</button></div><p class="envelope-ground-hint">Tap an envelope only after it has landed on the ground.</p>';
  mailboxView.insertAdjacentElement("afterend",letterPageControl);
  letterPageControl.querySelector(".envelope-page-prev").addEventListener("click",()=>setLetters(totalLetters,letterPage-1,ownerMessages));
  letterPageControl.querySelector(".envelope-page-next").addEventListener("click",()=>setLetters(totalLetters,letterPage+1,ownerMessages));
  const animate=()=>{
   frame=requestAnimationFrame(animate);
   const now=performance.now(),dt=Math.min(.04,Math.max(.001,(now-(animate.last||now))/1000));animate.last=now;
   flag.rotation.z=Math.sin(now*.0018)*.08;
   doorAngle+=(doorTarget-doorAngle)*.055;
   doorPivot.rotation.x=doorAngle;
   for(const g of envelopeMeshes){
    const d=g.userData;
    if(!d.started){if(now<d.spawnAt)continue;d.started=true;g.visible=true}
    if(!d.landed){
     d.velocityY-=9.2*dt;g.position.y+=d.velocityY*dt;g.position.x+=d.velocityX*dt;g.position.z+=d.velocityZ*dt;
     g.rotation.x+=d.angularVelocityX*dt;g.rotation.z+=d.angularVelocity*dt;
     d.velocityX*=Math.pow(.985,dt*60);d.velocityZ*=Math.pow(.985,dt*60);d.angularVelocityX*=Math.pow(.992,dt*60);d.angularVelocity*=Math.pow(.985,dt*60);
     if(g.position.y<=d.landY){
      g.position.y=d.landY;
      if(Math.abs(d.velocityY)>.48&&d.bounces<2){d.velocityY=Math.abs(d.velocityY)*.28;d.velocityX*=.52;d.velocityZ*=.52;d.angularVelocityX*=.45;d.angularVelocity*=.42;d.bounces++}
      else{d.velocityY=0;d.landed=true;d.velocityX=0;d.velocityZ=0;d.angularVelocityX=0;d.angularVelocity=0;g.rotation.x=-Math.PI/2;g.rotation.y=0;g.rotation.z=0}
     }
    }
   }
   const p=snowGeo.attributes.position.array;
   for(let i=0;i<snowCount;i++){p[i*3+1]-=snowSpeeds[i];p[i*3]+=.0015*Math.sin(now*.0007+i);if(p[i*3+1]<.1){p[i*3+1]=7.5;p[i*3]=(Math.random()-.5)*9}}
   snowGeo.attributes.position.needsUpdate=true;
   if(revealActive){let active=0;for(const p of sparkles){if(p.life<=0){p.mesh.visible=false;continue}active++;p.mesh.position.addScaledVector(p.v,dt);p.v.y-=2.2*dt;p.life-=dt*.72;p.mesh.scale.setScalar(Math.max(.05,p.life))}if(!active)revealActive=false}
   renderer.render(scene,camera);
  };
  animate();
  const resizeToCanvas=()=>{resize()};
  mailbox3d={renderer,scene,camera,observer,frame,resize:resizeToCanvas,setLetters,reveal:()=>{doorTarget=-Math.PI/1.9;revealActive=true;sparkles.forEach(p=>{p.mesh.visible=true;p.mesh.position.set((Math.random()-.5)*1.5,4.8+Math.random()*.6,.7);p.v.set((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*1.5);p.life=1})},reset:()=>{yaw=0;pitch=0;distance=cameraDistance;applyView()}};
  setLetters(Number($("ownerMessageTotal")?.textContent||0),0,ownerMessages);
 }catch(error){
  console.error("3D mailbox could not initialize:",error);
  threeHost.dataset.initError=String(error?.message||error);
  threeHost.classList.add("three-fallback");
  mailboxView.dataset.sceneFallback="true";
  renderFallbackLetters(Number($("ownerMessageTotal")?.textContent||0));
  if(!mailboxView.dataset.fallbackControls){
   mailboxView.dataset.fallbackControls="ready";
   let fallbackDrag=null,fallbackYaw=0,fallbackPitch=0;
   mailboxView.addEventListener("pointerdown",e=>{if(e.target.closest("#ownerViewReset,.falling-mail"))return;fallbackDrag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:fallbackYaw,pitch:fallbackPitch};try{mailboxView.setPointerCapture(e.pointerId)}catch{}});
   mailboxView.addEventListener("pointermove",e=>{if(!fallbackDrag||fallbackDrag.id!==e.pointerId)return;fallbackYaw=fallbackDrag.yaw+(e.clientX-fallbackDrag.x)*.012;fallbackPitch=Math.max(-.32,Math.min(.32,fallbackDrag.pitch-(e.clientY-fallbackDrag.y)*.006));mailboxView.style.setProperty("--view-rotate-y",(fallbackYaw*57.2957795)+"deg");mailboxView.style.setProperty("--view-rotate-x",(fallbackPitch*48)+"deg")});
   const stopFallbackDrag=e=>{if(fallbackDrag&&fallbackDrag.id===e.pointerId)fallbackDrag=null};
   mailboxView.addEventListener("pointerup",stopFallbackDrag);mailboxView.addEventListener("pointercancel",stopFallbackDrag);
   mailboxView.addEventListener("wheel",e=>{e.preventDefault();const scale=Math.max(.82,Math.min(1.2,Number(mailboxView.style.getPropertyValue("--view-scale")||1)-e.deltaY*.0005));mailboxView.style.setProperty("--view-scale",scale.toFixed(3))},{passive:false});
  }
 }
}
initMailbox3D();
$("ownerViewReset")?.addEventListener("click",()=>{if(mailbox3d)mailbox3d.reset();else{mailboxView.style.removeProperty("--view-rotate-x");mailboxView.style.removeProperty("--view-rotate-y");mailboxView.style.removeProperty("--view-scale")}});

$("ownerRevealButton").addEventListener("click",()=>$("ownerRevealedMessages")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"}));
$("ownerMenuToggle").addEventListener("click",e=>{
 e.stopPropagation();
 const panel=$("ownerMenuPanel"),button=$("ownerMenuToggle"),opening=!!panel?.hidden;
 if(panel)panel.hidden=!opening;
 button?.setAttribute("aria-expanded",String(opening));
});
$("ownerMenuPanel").addEventListener("click",e=>{
 const item=e.target.closest("[data-owner-menu-action]");if(!item)return;
 openOwnerUtility(item.dataset.ownerMenuAction);
});
$("ownerUtilityClose").addEventListener("click",closeOwnerUtility);
$("ownerUtilityModal").addEventListener("click",e=>{if(e.target===$("ownerUtilityModal"))closeOwnerUtility()});
document.addEventListener("click",e=>{
 const wrap=document.querySelector(".owner-menu-wrap");
 if(wrap&&!wrap.contains(e.target))closeOwnerMenu();
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  const modal=$("ownerUtilityModal");if(modal&&!modal.hidden){closeOwnerUtility();return}
  closeOwnerMenu();
 }
});
$("closeCreator").addEventListener("click",()=>{const dialog=$("creatorDialog");if(dialog?.open)dialog.close();navigate(pendingMailboxId?"/letter/"+pendingMailboxId:"/")});
$("cancelCreator").addEventListener("click",()=>{const dialog=$("creatorDialog");if(dialog?.open)dialog.close();navigate("/")});
$("creatorDialog").addEventListener("close",()=>{if(location.pathname==="/create"){history.replaceState({},"","/");saveLastSession(0);route()}});

document.querySelectorAll('a[href="#how"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate("/how")}));
document.querySelectorAll(".brand,.recipient-brand").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate("/")}));
$("openLetterMailbox").addEventListener("click",async()=>{if(!mailboxId){$("letterOwnerName").textContent="Mailbox ID is missing. Please reopen your private owner link.";return}await openOwner(mailboxId)});$("shareWishesWhatsApp")?.addEventListener("click",e=>{if(!ownerReleased){toast("Your letters are still sealed.");return}runShareButton(e.currentTarget,()=>shareMailboxWhatsApp(urlFor(mailboxId),"midnight-mailbox-whatsapp.png"))});
$("shareWishesInstagram")?.addEventListener("click",e=>{if(!ownerReleased){toast("Your letters are still sealed.");return}runShareButton(e.currentTarget,()=>shareStoryImage(mailboxInvitationOptions(urlFor(mailboxId),"portrait","midnight-mailbox-invite.png")))});
window.addEventListener("scroll",scheduleSessionSave,{passive:true});
window.addEventListener("pagehide",()=>saveLastSession());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveLastSession()});
window.addEventListener("popstate",()=>{route().then(()=>saveLastSession());});
async function startWithSavedSession(){
 const saved=readLastSession();
 let restoreY=0;
 if(location.pathname==="/"&&saved&&validSavedPath(saved.path)&&saved.path!=="/"){
  history.replaceState({}, "",saved.path);restoreY=Math.max(0,Number(saved.scrollY)||0);
 }else if(saved&&saved.path===location.pathname+location.search+location.hash){
  restoreY=Math.max(0,Number(saved.scrollY)||0);
 }
 await route();
 saveLastSession(restoreY);
 if(restoreY)requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:restoreY,behavior:"instant"})));
}

startWithSavedSession();
