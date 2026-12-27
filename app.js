const API_BASE="https://lzbtieafktfgscrainjz.supabase.co/functions/v1/cards",API_KEY="sb_publishable_4ntEuc6A1r7tcaAgAXkEDA_u-O4R2SE";
// Register the primary mailbox action before optional UI initialization.
document.addEventListener("click",e=>{const trigger=e.target instanceof Element?e.target.closest("[data-create-mailbox]"):null;if(trigger){e.preventDefault();showCreate()}});
setTimeout(()=>{try{showGlobalFriendsPopup("welcome")}catch(error){console.error("Welcome popup failed to open:",error)}},900);
const $=id=>document.getElementById(id),zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
const headers={Accept:"application/json","Content-Type":"application/json",apikey:API_KEY},OWNER_KEY="midnight-mail-owner-v1",BROWSER_KEY="midnight-mail-browser-v1",OWNER_TOKEN_KEY="midnight-mail-owner-token-v1";
let mailboxId=null,timer=null,toastTimer=null,currentPage="",pendingMailboxId=null,ownerMessages=[],revealTimer=null,ownerReleased=false;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
function browserId(){let id=get(BROWSER_KEY);if(!id){id=crypto.randomUUID();if(!set(BROWSER_KEY,id))throw Error("Enable browser storage to create your mailbox.")}return id}
function toast(s){const t=$("toast");if(!t)return;t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2500)}
function urlFor(id){return location.origin+"/mailbox/"+encodeURIComponent(id)}
function ownerUrl(token){return location.origin+"/my-mailbox/"+encodeURIComponent(token)}
async function api(path,options={}){const r=await fetch(API_BASE+path,{...options,headers:{...headers,...options.headers},cache:"no-store",credentials:"omit"}),data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.message||"Mailbox service unavailable.");return data}
function readCache(key){try{const x=JSON.parse(sessionStorage.getItem("mm:"+key)||"null");if(x&&Date.now()-x.at<20000)return x.data}catch{}return null}
function writeCache(key,data){try{const safe={ownerName:data.ownerName,releaseAt:data.releaseAt,messageCount:data.messageCount,released:false};sessionStorage.setItem("mm:"+key,JSON.stringify({at:Date.now(),data:safe}))}catch{}}
function countdown(iso,id){clearInterval(timer);const el=$(id);if(!el)return;const tick=()=>{const n=Math.max(0,Math.floor((new Date(iso)-Date.now())/1000));if(!n){el.textContent="The reveal time has arrived.";clearInterval(timer);return}el.textContent=Math.floor(n/86400)+"d "+Math.floor(n%86400/3600)+"h "+Math.floor(n%3600/60)+"m "+n%60+"s"};tick();timer=setInterval(tick,1000)}
function count(n,owner=false){const v=Number(n??0),a=$(owner?"ownerMessageTotal":"messageTotal"),b=$(owner?"ownerMessageLabel":"messageTotalLabel");if(a)a.textContent=v.toLocaleString();if(b)b.textContent=v===1?"message received":"messages received"}
function showOnly(which){const main=$("main"),head=document.querySelector(".site-header"),foot=document.querySelector(".site-footer"),owner=$("ownerScreen"),recipient=$("recipientScreen"),letter=$("letterScreen");clearInterval(timer);document.body.classList.remove("owner-mode","recipient-mode");if(owner)owner.hidden=which!=="my-mailbox";if(recipient)recipient.hidden=which!=="mailbox";if(letter)letter.hidden=which!=="letter";if(head)head.hidden=which==="mailbox";if(foot)foot.hidden=which==="mailbox";if(main)main.hidden=which==="mailbox";if(main){const how=$("how"),hero=$("home"),closing=document.querySelector(".closing-section");if(how)how.hidden=which!=="how";if(hero)hero.hidden=which==="how";if(closing)closing.hidden=which==="how"}if(which==="my-mailbox")document.body.classList.add("owner-mode");if(which==="mailbox")document.body.classList.add("recipient-mode");document.body.dataset.page=which;currentPage=which}
const SESSION_KEY="mm-last-session-v1";
let sessionSaveTimer=null;
function readLastSession(){try{const value=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");return value&&typeof value.path==="string"?value:null}catch{return null}}
function saveLastSession(scrollY=window.scrollY){try{localStorage.setItem(SESSION_KEY,JSON.stringify({path:location.pathname+location.search+location.hash,scrollY:Number.isFinite(scrollY)?scrollY:0,updatedAt:Date.now()}))}catch{}}
function scheduleSessionSave(){clearTimeout(sessionSaveTimer);sessionSaveTimer=setTimeout(()=>saveLastSession(),180)}
function validSavedPath(path){if(typeof path!=="string"||!path.startsWith("/")||path.startsWith("//"))return false;return path==="/"||path==="/create"||path==="/how"||path==="/dashboard"||path==="/my-mailbox"||/^\/mailbox\/[A-Za-z0-9_-]{32}(?:\?.*)?$/.test(path)||/^\/letter\/[A-Za-z0-9_-]{32}$/.test(path)||/^\/my-mailbox\/[A-Za-z0-9_-]{40,50}$/.test(path)}
function navigate(path,replace=false){if(replace)history.replaceState({}, "",path);else history.pushState({}, "",path);saveLastSession(0);route()}
function showCreate(){const popup=$("globalFriendsPopup");if(popup&&!popup.hidden)closeSocialPopup();navigate("/create")}
async function createMailbox(){const form=$("mailboxForm"),error=$("formError"),btn=form?.querySelector('[type="submit"]'),cancel=$("cancelCreator");if(!form||btn?.disabled)return;error.textContent="";const original=btn?.textContent||"Create mailbox →";if(btn){btn.disabled=true;btn.classList.add("is-loading");btn.setAttribute("aria-busy","true");btn.textContent="Creating mailbox…"}if(cancel)cancel.disabled=true;try{const data=await api("/mailboxes",{method:"POST",body:JSON.stringify({ownerName:$("ownerName").value.trim(),timeZone:zone,browserId:browserId()})});pendingMailboxId=data.id;mailboxId=data.id;set(OWNER_KEY,data.id);if(data.ownerToken)set(OWNER_TOKEN_KEY,data.ownerToken);else throw Error("Mailbox created, but the private owner link was not returned. Please contact support before closing this window.");const pub=urlFor(data.id),priv=ownerUrl(data.ownerToken);$("shareUrl").value=pub;$("shareOwnerUrl").value=priv;$("whatsappShare").href="https://wa.me/?text="+encodeURIComponent("Leave me a New Year message: "+pub);form.hidden=true;$("shareResult").hidden=false;$("creatorTitle").textContent="Your mailbox is ready!";document.querySelector(".dialog-intro")?.setAttribute("hidden","");if(socialPopupState().welcomeDismissed)setTimeout(()=>showGlobalFriendsPopup("created"),450);}catch(e){error.textContent=e.message}finally{if(btn){btn.disabled=false;btn.classList.remove("is-loading");btn.removeAttribute("aria-busy");btn.textContent=original}if(cancel)cancel.disabled=false}}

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
 if(state[field])return;
 state[field]=true;saveSocialPopupState(state);
 let el=$("globalFriendsPopup");
 if(!el){
  el=document.createElement("section");el.id="globalFriendsPopup";el.className="global-friends-popup";el.hidden=true;
  el.innerHTML='<div class="global-friends-card" role="dialog" aria-modal="true" aria-labelledby="globalFriendsTitle"><button type="button" class="global-friends-close" aria-label="Close invitation">×</button><div class="global-friends-globe" aria-hidden="true">🌍</div><p class="eyebrow">A WORLDWIDE NEW YEAR COMMUNITY</p><h2 id="globalFriendsTitle">New Year, New Friends!</h2><p class="global-friends-lead">Make 2027 more memorable.</p><p class="global-friends-copy">Meet people from different countries, share cultures, celebrate the New Year together and make genuine friendships that last beyond the celebrations.</p><div class="global-friends-actions"><a class="global-social-link instagram-link" href="https://www.instagram.com/dammit.forever/" rel="noopener noreferrer">Instagram <span>↗</span></a><a class="global-social-link whatsapp-link" href="https://chat.whatsapp.com/F4IBfjSyencGBjnWqvI9Xo?s=sh&amp;p=a&amp;iam=2" rel="noopener noreferrer">Join our WhatsApp group <span>↗</span></a><button type="button" class="global-create-link" data-create-mailbox>✉ Create your mailbox</button></div><p class="global-friends-foot">Different countries. Different cultures. One global community. ❤️</p></div>';
  document.body.append(el);
  el.querySelector(".global-friends-close").addEventListener("click",closeSocialPopup);
  el.addEventListener("click",e=>{if(e.target===el)closeSocialPopup()});
  document.addEventListener("keydown",e=>{if(!el.hidden&&e.key==="Escape")closeSocialPopup()});
 }
 el.dataset.stage=stage;el.hidden=false;document.body.classList.add("social-popup-open");el.querySelector(".global-friends-close").focus();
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
 if(n===0){caption.textContent="Your mailbox is waiting for its first letter.";if(mailbox3d)mailbox3d.setLetters(0);return;}
 caption.textContent=n===1?"A letter has arrived. Tap its envelope to open it after the reveal.":"Your letters are arriving. Tap any envelope after the reveal to read it.";
 if(mailbox3d)mailbox3d.setLetters(n);
 host.setAttribute("aria-label",n+" "+(n===1?"letter":"letters")+" received. Individual 3D envelopes are waiting below the mailbox.");
}
function renderOwnerMessages(messages){
 ownerMessages=Array.isArray(messages)?messages:[];
 const host=$("ownerRevealedMessages");if(!host)return;
 host.replaceChildren();
 const heading=document.createElement("h2");heading.textContent="Your New Year wishes";
 const summary=document.createElement("p");summary.className="owner-read-summary";
 const key="mm-read:"+mailboxId;
 let read={};try{read=JSON.parse(localStorage.getItem(key)||"{}")}catch{}
 const update=()=>{const n=Object.values(read).filter(Boolean).length;summary.textContent=n+" of "+ownerMessages.length+" marked as read";const unreadEl=$("ownerUnreadTotal");if(unreadEl)unreadEl.textContent=String(ownerMessages.length-n);};
 host.append(heading,summary);
 ownerMessages.forEach((m,i)=>{
  const card=document.createElement("article");card.className="revealed-message owner-message letter-"+(m.letter_style||"classic")+(read[i]?" is-read":"");
  const title=document.createElement("h3");title.textContent=m.sender_name||"A friend";
  const body=document.createElement("p");body.textContent=m.message||"";
  const actions=document.createElement("div");actions.className="message-owner-actions";
  const toggle=document.createElement("button");toggle.type="button";toggle.className="button button-quiet";toggle.textContent=read[i]?"Mark unread":"Mark as read";
  toggle.addEventListener("click",()=>{read[i]=!read[i];try{localStorage.setItem(key,JSON.stringify(read))}catch{}card.classList.toggle("is-read",!!read[i]);toggle.textContent=read[i]?"Mark unread":"Mark as read";update()});
  actions.append(toggle);card.append(title,body,actions);host.append(card);
 });
 update();const unread=ownerMessages.length-Object.values(read).filter(Boolean).length;const unreadEl=$("ownerUnreadTotal");if(unreadEl)unreadEl.textContent=String(unread);const latest=$("ownerLatestStatus");if(latest)latest.textContent=ownerMessages.length?"Revealed":"None";host.hidden=false;
}

async function openFallingLetter(index=0){
 if(!mailboxId)return;
 const token=get(OWNER_TOKEN_KEY);
 if(!token){toast("Open your private mailbox link to continue.");return}
 try{
  const d=await api("/owner/"+token);
  if(!d.released){toast("This letter is still sealed. Come back when the reveal time arrives.");return}
  ownerReleased=true;$("ownerStatus").textContent="Your messages are revealed.";
  $("ownerRevealButton").hidden=false;$("ownerShareActions").hidden=false;
  ownerMessages=Array.isArray(d.messages)?d.messages:[];
  renderOwnerMessages(ownerMessages);
  showLetterReader(Math.max(0,Math.min(index,ownerMessages.length-1)));
 }catch(e){$("ownerError").textContent=e.message}
}
function markLetterRead(index){
 const key="mm-read:"+mailboxId;let read={};try{read=JSON.parse(localStorage.getItem(key)||"{}")}catch{}
 if(read[index])return;
 const button=$("ownerRevealedMessages")?.querySelectorAll(".owner-message")[index]?.querySelector(".message-owner-actions button");
 if(button)button.click();
 else{read[index]=true;try{localStorage.setItem(key,JSON.stringify(read))}catch{}}
}
function closeLetterReader(){
 const modal=$("individualLetterReader");if(!modal)return;modal.hidden=true;
 document.body.classList.remove("letter-reader-open");
 modal._returnFocus?.focus?.();
 maybeShowLetterSocialPopup();
}
function showLetterReader(index){
 const m=ownerMessages[index];if(!m)return;
 let modal=$("individualLetterReader");
 if(!modal){
  modal=document.createElement("section");modal.id="individualLetterReader";modal.className="individual-letter-reader";
  modal.innerHTML='<div class="individual-letter-card" role="dialog" aria-modal="true" aria-labelledby="individualLetterTitle"><button type="button" class="individual-letter-close" aria-label="Close letter">×</button><p class="eyebrow">A NEW YEAR WISH · 2027</p><p class="individual-letter-index"></p><h2 id="individualLetterTitle" tabindex="-1"></h2><p class="individual-letter-body"></p><div class="individual-letter-nav"><button type="button" class="button button-quiet letter-prev">← Previous</button><button type="button" class="button button-gold letter-next">Next letter →</button></div></div>';
  document.body.append(modal);
  modal.querySelector(".individual-letter-close").addEventListener("click",closeLetterReader);
  modal.addEventListener("click",e=>{if(e.target===modal)closeLetterReader()});
  modal.querySelector(".letter-prev").addEventListener("click",()=>showLetterReader(Math.max(0,Number(modal.dataset.index)-1)));
  modal.querySelector(".letter-next").addEventListener("click",()=>showLetterReader(Math.min(ownerMessages.length-1,Number(modal.dataset.index)+1)));
  modal.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const nodes=[...modal.querySelectorAll('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')];if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
  document.addEventListener("keydown",e=>{if(modal.hidden)return;if(e.key==="Escape"){closeLetterReader();return}if(e.key==="ArrowLeft")showLetterReader(Math.max(0,Number(modal.dataset.index)-1));if(e.key==="ArrowRight")showLetterReader(Math.min(ownerMessages.length-1,Number(modal.dataset.index)+1))});
 }
 if(modal.hidden)modal._returnFocus=document.activeElement;
 markLetterRead(index);
 modal.dataset.index=String(index);modal.querySelector(".individual-letter-index").textContent="LETTER "+(index+1)+" OF "+ownerMessages.length;
 modal.querySelector("h2").textContent=m.sender_name||"A friend";modal.querySelector(".individual-letter-body").textContent=m.message||"";
 modal.querySelector(".letter-prev").disabled=index===0;modal.querySelector(".letter-next").disabled=index===ownerMessages.length-1;
 modal.hidden=false;document.body.classList.add("letter-reader-open");modal.querySelector(".individual-letter-close").focus();
}
async function openOwner(id){mailboxId=id;showOnly("my-mailbox");requestAnimationFrame(()=>mailbox3d?.resize());$("ownerError").textContent="";try{let token=get(OWNER_TOKEN_KEY),d=null;if(token){try{d=await api("/owner/"+token)}catch(e){if(!/invalid or expired/i.test(e.message))throw e;token=null}}if(!token){throw Error("Your private owner link is not saved on this browser. Open the original private owner link to access your mailbox.");}$("ownerGreeting").textContent="Your mailbox, "+d.ownerName;count(d.messageCount,true);ownerReleased=!!d.released;renderMailboxScene(d.messageCount);countdown(d.releaseAt,"ownerCountdown");$("ownerStatus").textContent=d.released?"Your messages are revealed.":"Your mailbox is sealed until the countdown ends.";if(d.released){$("ownerRevealButton").hidden=false;renderOwnerMessages(d.messages||[]);$("ownerShareActions").hidden=false;if(mailbox3d)mailbox3d.resize();showOwnerRevealCelebration()}else{$("ownerShareActions").hidden=true;$("ownerRevealedMessages").hidden=true;const unread=$("ownerUnreadTotal");if(unread)unread.textContent="—";const latest=$("ownerLatestStatus");if(latest)latest.textContent="Sealed";}}catch(e){$("ownerError").textContent=e.message}}
function renderMessages(messages){count(messages.length);$("messageList").replaceChildren();$("revealedCount").textContent=messages.length+" message"+(messages.length===1?"":"s")+" collected";if(!messages.length){const p=document.createElement("p");p.textContent="No messages were submitted."; $("messageList").append(p);return}for(const m of messages){const a=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p");a.className="revealed-message letter-"+(m.letter_style||"classic");h.textContent=m.sender_name;p.textContent=m.message;a.append(h,p);$("messageList").append(a)}}
async function openLetter(id){mailboxId=id;showOnly("letter");$("letterOwnerName").textContent="Your mailbox";try{const d=await api("/mailboxes/"+id);$("letterOwnerName").textContent=d.ownerName+"’s mailbox";$("letterCountdown").textContent="Reveal: "+new Date(d.releaseAt).toLocaleString()}catch(e){$("letterOwnerName").textContent="Your mailbox is ready";$("letterCountdown").textContent=""}}
async function loadMailbox(id){mailboxId=id;showOnly("mailbox");$("arrivalCopy").textContent="Leave your name and a New Year message. Every wish stays sealed until the reveal.";try{const d=await api("/mailboxes/"+id);if(!d.released)writeCache("mailbox:"+id,d);$("arrivalTitle").textContent="A New Year mailbox for "+d.ownerName;$("mailboxLabel").textContent=d.ownerName.toUpperCase()+"'S MAILBOX";const publicCounter=$("messageCounter");if(publicCounter)publicCounter.hidden=true;countdown(d.releaseAt,"tapHint");if(d.released){$("submissionPanel").hidden=true;$("senderCountdownPanel").hidden=true;$("revealedMessages").hidden=false;renderMessages(d.messages||[]);$("arrivalCopy").textContent="The New Year wishes have been revealed.";const celebration=$("revealCelebration");if(celebration){celebration.hidden=false;document.body.classList.add("new-year-reveal")}}else{$("submissionPanel").hidden=false;$("revealedMessages").hidden=true;restoreDraft(id);updateLivePreview();}}catch(e){$("arrivalTitle").textContent="Mailbox not found";$("arrivalCopy").textContent=e.message;$("submissionPanel").hidden=true;$("tapHint").textContent=""}}
async function route(){const path=location.pathname.replace(/\/+$/,"")||"/";const creatorDialog=$("creatorDialog");if(path!=="/create"&&creatorDialog?.open)creatorDialog.close();if(path==="/mailbox"||path.startsWith("/mailbox/")){const id=path.split("/")[2]||new URLSearchParams(location.search).get("mailbox");if(id&&/^[A-Za-z0-9_-]{32}$/.test(id)){await loadMailbox(id)}else{showOnly("home");toast("That mailbox link is not valid.")}return}if(path.startsWith("/letter/")){const id=path.split("/")[2];if(id&&/^[A-Za-z0-9_-]{32}$/.test(id)){await openLetter(id)}else{showOnly("home");toast("That mailbox page is not valid.")}return}if(path.startsWith("/my-mailbox/")){const token=path.split("/")[2];if(token&&/^[A-Za-z0-9_-]{40,50}$/.test(token)){try{const d=await api("/owner/"+token);set(OWNER_KEY,d.id);set(OWNER_TOKEN_KEY,token);await openOwner(d.id)}catch(e){showOnly("my-mailbox");$("ownerError").textContent=e.message}}else navigate("/",true);return}if(path==="/dashboard"||path==="/my-mailbox"){const id=get(OWNER_KEY);if(id){if(path==="/dashboard")navigate("/my-mailbox",true);await openOwner(id);return}navigate("/",true);toast("Create a mailbox on this browser first.");return}if(path==="/create"){showOnly("home");$("shareResult").hidden=true;$("formError").textContent="";if(!$("creatorDialog").open)$("creatorDialog").showModal();return}if(path==="/how"){showOnly("how");window.scrollTo({top:0,behavior:"instant"});return}showOnly("home")}
$("mailboxForm").addEventListener("submit",e=>{e.preventDefault();createMailbox()});
function draftKey(id){return "mm-draft:"+id}
function saveDraft(){if(!mailboxId)return;const draft={sender:$("messageSender").value,message:$("messageText").value,style:document.querySelector('input[name="letterStyle"]:checked')?.value||"classic"};try{localStorage.setItem(draftKey(mailboxId),JSON.stringify(draft));$("draftNote").textContent="Draft saved on this device."}catch{$("draftNote").textContent="Draft could not be saved on this device."}}
function restoreDraft(id){try{const d=JSON.parse(localStorage.getItem(draftKey(id))||"null");if(!d)return;$("messageSender").value=d.sender||"";$("messageText").value=d.message||"";const radio=document.querySelector('input[name="letterStyle"][value="'+(d.style||"classic")+'"]');if(radio)radio.checked=true;$("messageCount").textContent=$("messageText").value.length+" / 420";}catch{}}
function updateLivePreview(){const msg=$("messageText")?.value.trim(),sender=$("messageSender")?.value.trim(),style=document.querySelector('input[name="letterStyle"]:checked')?.value||"classic";const paper=$("previewPaper");if(!paper)return;paper.className="preview-paper letter-"+style;$("previewSender").textContent=sender||"Your name";$("previewMessage").textContent=msg||"Your New Year wish will appear here…";$("previewStyleName").textContent=style.charAt(0).toUpperCase()+style.slice(1);}
$("messageForm").addEventListener("submit",async e=>{e.preventDefault();$("messageError").textContent="";const b=$("submitMessage");b.disabled=true;try{const d=await api("/mailboxes/"+mailboxId+"/messages",{method:"POST",body:JSON.stringify({senderName:$("messageSender").value.trim(),message:$("messageText").value.trim(),letterStyle:document.querySelector('input[name="letterStyle"]:checked')?.value||"classic"})});if(Number.isFinite(d.messageCount))count(d.messageCount);$("messageForm").reset();try{localStorage.removeItem(draftKey(mailboxId))}catch{}$("messageCount").textContent="0 / 420";$("messageForm").hidden=true;$("sealedNote").hidden=true;$("messageSuccess").hidden=false;toast("Your letter has been sent!")}catch(err){$("messageError").textContent=err.message}finally{b.disabled=false}});

$("closeCelebration")?.addEventListener("click",()=>{$("revealCelebration").hidden=true;document.body.classList.remove("new-year-reveal")});$("messageText").addEventListener("input",()=>{$("messageCount").textContent=$("messageText").value.length+" / 420";saveDraft();updateLivePreview()});$("messageSender").addEventListener("input",()=>{saveDraft();updateLivePreview()});document.querySelectorAll('input[name="letterStyle"]').forEach(x=>x.addEventListener("change",()=>{saveDraft();updateLivePreview()}));
async function copy(id){try{await navigator.clipboard.writeText($(id).value);toast("Link copied!")}catch{$(id).select();toast("Select and copy your link.")}}
$("copyLink").addEventListener("click",()=>copy("shareUrl"));$("copyOwnerLink").addEventListener("click",()=>copy("shareOwnerUrl"));
$("ownerRefresh").addEventListener("click",()=>openOwner(mailboxId));
$("ownerMailScene").addEventListener("click",e=>{if(e.target.closest(".falling-mail"))openFallingLetter(0)});
const mailboxView=$("ownerMailScene"),threeHost=$("ownerThreeScene");
let mailbox3d=null;
async function initMailbox3D(){
 if(!mailboxView||!threeHost||mailbox3d)return;
 try{
  let THREE;
  try{THREE=await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js")}
  catch(primaryImportError){
   try{THREE=await import("https://unpkg.com/three@0.170.0/build/three.module.js")}
   catch(backupImportError){throw new Error("The 3D engine could not load from either CDN: "+(backupImportError?.message||primaryImportError?.message||"network error"))}
  }
  class RoundedBoxGeometry extends THREE.BoxGeometry{constructor(width,height,depth){super(width,height,depth,4,4,4)}}
  const scene=new THREE.Scene();scene.background=null;
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,2.7,8.6);camera.lookAt(0,1.75,0);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden","true");threeHost.replaceChildren(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xdceaff,0x59432f,2.0);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffdfb0,3.2);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=7;key.shadow.camera.bottom=-2;key.shadow.bias=-.0004;scene.add(key);
  const rim=new THREE.DirectionalLight(0x8fb9ff,1.8);rim.position.set(4,3,-4);scene.add(rim);
  const wood=new THREE.MeshStandardMaterial({color:0x96633f,roughness:.78});
  const red=new THREE.MeshStandardMaterial({color:0xc94e50,roughness:.38,metalness:.12});
  const roofMat=new THREE.MeshStandardMaterial({color:0xf18b78,roughness:.35,metalness:.1});
  const dark=new THREE.MeshStandardMaterial({color:0x43232c,roughness:.5});
  const gold=new THREE.MeshStandardMaterial({color:0xe8b65f,roughness:.45,metalness:.2});
  const snow=new THREE.MeshStandardMaterial({color:0xe5edf0,roughness:.92});
  const chaletWood=new THREE.MeshStandardMaterial({color:0x80502f,roughness:.78});
  const chaletWoodLight=new THREE.MeshStandardMaterial({color:0xa66b3d,roughness:.72});
  const chaletWoodDark=new THREE.MeshStandardMaterial({color:0x593925,roughness:.86});
  const chaletTrim=new THREE.MeshStandardMaterial({color:0xd6a65f,roughness:.48,metalness:.16});
  const chaletRoofMat=new THREE.MeshStandardMaterial({color:0x493b39,roughness:.86});
  const snowRoof=new THREE.MeshStandardMaterial({color:0xf1f5f4,roughness:.95});
  const redFlag=new THREE.MeshStandardMaterial({color:0xb94e43,roughness:.45});
  const chaletParts=new THREE.Group();chaletParts.name="Alpine chalet mailbox — complete 360 model";scene.add(chaletParts);
  const addPart=(geometry,material,position,rotation)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(...position);if(rotation)mesh.rotation.set(...rotation);mesh.castShadow=true;mesh.receiveShadow=true;chaletParts.add(mesh);return mesh};

  // The post and saddle bracket physically carry the mailbox above the snowy island.
  addPart(new RoundedBoxGeometry(.22,2.72,.22,4,.045),wood,[0,1.34,0]);
  addPart(new RoundedBoxGeometry(.48,.16,.38,4,.035),chaletTrim,[0,2.56,0]);
  for(const side of [-1,1]){
   const brace=addPart(new RoundedBoxGeometry(.68,.105,.14,4,.025),wood,[side*.28,2.72,0]);
   brace.rotation.z=side*.48;
  }
  addPart(new RoundedBoxGeometry(.3,.12,.3,4,.025),chaletWoodLight,[0,2.48,0]);

  // Solid wooden mailbox shell, with separate front, back and side cladding.
  const body=addPart(new RoundedBoxGeometry(2.02,1.26,1.08,8,.12),chaletWood,[0,3.03,0]);
  addPart(new THREE.BoxGeometry(1.82,1.08,.035),chaletWoodLight,[0,3.04,.557]);
  addPart(new THREE.BoxGeometry(1.82,1.08,.035),chaletWoodLight,[0,3.04,-.557],[0,Math.PI,0]);
  for(const side of [-1,1]){
   addPart(new THREE.BoxGeometry(.035,1.06,.94),chaletWoodDark,[side*1.025,3.04,0]);
   for(const y of [2.62,2.9,3.18,3.46])addPart(new THREE.BoxGeometry(.045,.035,.99),chaletWoodLight,[side*1.047,y,0]);
   addPart(new RoundedBoxGeometry(.07,1.08,.075,4,.018),chaletTrim,[side*.94,3.04,.59]);
   addPart(new RoundedBoxGeometry(.07,1.08,.075,4,.018),chaletTrim,[side*.94,3.04,-.59]);
  }

  // Gable triangles are modelled on both ends, not just painted onto the front.
  const gableShape=new THREE.Shape();gableShape.moveTo(-.98,0);gableShape.lineTo(.98,0);gableShape.lineTo(0,.78);gableShape.closePath();
  const gableGeo=new THREE.ShapeGeometry(gableShape);
  const frontGable=addPart(gableGeo,chaletWood,[0,3.62,.565]);frontGable.material.side=THREE.DoubleSide;
  const rearGable=addPart(gableGeo,chaletWood,[0,3.62,-.565],[0,Math.PI,0]);rearGable.material.side=THREE.DoubleSide;
  for(const z of [.61,-.61]){
   const faceSign=z>0?1:-1;
   for(const side of [-1,1]){
    const postBeam=addPart(new RoundedBoxGeometry(.075,.72,.075,4,.02),chaletTrim,[side*.78,3.99,z]);
    postBeam.rotation.z=side*.72;
    addPart(new RoundedBoxGeometry(.075,.075,.075,4,.02),chaletTrim,[side*.49,3.68,z]);
   }
   addPart(new RoundedBoxGeometry(1.82,.055,.055,4,.015),chaletTrim,[0,3.67,z]);
  }

  // Two roof slopes have real thickness, underside faces, snow caps and overhangs.
  for(const side of [-1,1]){
   const angle=side===-1?.595:-.595;
   const slopeRotation=side===-1?.595:-.595;
   const roof=addPart(new RoundedBoxGeometry(1.48,.18,1.52,4,.035),chaletRoofMat,[side*.55,4.08,-.02],[0,0,slopeRotation*side*-1]);
   const snowCap=addPart(new RoundedBoxGeometry(1.53,.10,1.56,4,.035),snowRoof,[side*.55,4.19,-.02],[0,0,slopeRotation*side*-1]);
   addPart(new RoundedBoxGeometry(1.53,.10,.08,4,.02),chaletTrim,[side*.55,3.66,.76],[0,0,slopeRotation*side*-1]);
   addPart(new RoundedBoxGeometry(1.53,.10,.08,4,.02),chaletTrim,[side*.55,3.66,-.76],[0,0,slopeRotation*side*-1]);
  }
  addPart(new RoundedBoxGeometry(.16,.18,1.58,4,.035),chaletTrim,[0,4.47,-.02]);
  addPart(new RoundedBoxGeometry(.22,.16,1.62,4,.04),snowRoof,[0,4.56,-.02]);

  // Front mail slot, brass surround, access flap, flag and raised 2027 plaque.
  const slot=addPart(new RoundedBoxGeometry(.86,.13,.045,6,.06),dark,[0,3.27,.625]);
  addPart(new RoundedBoxGeometry(.98,.22,.035,6,.06),chaletTrim,[0,3.27,.60]);
  const doorPivot=new THREE.Group();doorPivot.position.set(0,3.19,.65);chaletParts.add(doorPivot);
  const mailboxDoor=new THREE.Mesh(new RoundedBoxGeometry(.92,.18,.045,6,.035),chaletWoodLight);mailboxDoor.position.set(0,-.09,.015);mailboxDoor.castShadow=true;mailboxDoor.receiveShadow=true;doorPivot.add(mailboxDoor);let doorTarget=0,doorAngle=0;
  addPart(new RoundedBoxGeometry(.07,.58,.07,4,.025),chaletTrim,[1.02,3.47,.05]);
  addPart(new RoundedBoxGeometry(.38,.2,.07,4,.045),redFlag,[1.18,3.73,.05]);
  const labelCanvas=document.createElement("canvas");labelCanvas.width=512;labelCanvas.height=160;
  const ctx=labelCanvas.getContext("2d");ctx.fillStyle="#ffe0ad";ctx.font="bold 88px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("2027",256,82);
  const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
  addPart(new RoundedBoxGeometry(1.18,.42,.07,6,.06),chaletTrim,[0,2.91,.61]);
  const label=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.29),new THREE.MeshBasicMaterial({map:labelTexture,transparent:true,depthWrite:false}));label.position.set(0,2.91,.655);chaletParts.add(label);

  // A proper rear service hatch, hinges, latch and matching rear 2027 medallion.
  addPart(new RoundedBoxGeometry(.92,.66,.055,6,.035),chaletWoodDark,[0,3.03,-.615],[0,Math.PI,0]);
  addPart(new RoundedBoxGeometry(.82,.56,.035,6,.025),chaletWoodLight,[0,3.03,-.65],[0,Math.PI,0]);
  for(const x of [-.39,.39]){
   addPart(new RoundedBoxGeometry(.055,.19,.07,4,.012),chaletTrim,[x,3.28,-.68]);
   for(const y of [3.22,3.34])addPart(new THREE.SphereGeometry(.018,8,8),gold,[x,y,-.721]);
  }
  addPart(new RoundedBoxGeometry(.16,.1,.055,4,.018),chaletTrim,[0,2.92,-.69]);
  addPart(new THREE.SphereGeometry(.055,12,10),chaletTrim,[0,3.03,-.72]);
  const rearLabel=new THREE.Mesh(new THREE.PlaneGeometry(.72,.2),new THREE.MeshBasicMaterial({map:labelTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide}));rearLabel.position.set(0,3.03,-.724);rearLabel.rotation.y=Math.PI;chaletParts.add(rearLabel);

  const treeMat=new THREE.MeshStandardMaterial({color:0x183b39,roughness:1});
  const trunkMat=new THREE.MeshStandardMaterial({color:0x68452f,roughness:1});
  // A quieter winter garden: two framing pines leave the mailbox and falling letters unobstructed.
  for(const [x,z,s] of [[-2.55,-1.18,.92],[2.55,-1.18,.92]]){
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.55,7),trunkMat);trunk.position.set(x,.28,z);scene.add(trunk);
   for(let k=0;k<3;k++){const tier=new THREE.Mesh(new THREE.ConeGeometry((.62-k*.12)*s,.95,9),treeMat);tier.position.set(x,.75+k*.48,z);scene.add(tier)}
   const topper=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),gold);topper.position.set(x,2.15*s,z);scene.add(topper);
  }
  const lanternMat=new THREE.MeshStandardMaterial({color:0xffd18a,emissive:0xffa83d,emissiveIntensity:1.8});
  for(const x of [-2.05,2.05]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.12,12,12),lanternMat);lamp.position.set(x,.42,.55);scene.add(lamp);const glow=new THREE.PointLight(0xffc477,5,2.8);glow.position.copy(lamp.position);scene.add(glow)}
  const iceSide=new THREE.MeshStandardMaterial({color:0x8daec4,roughness:.52,metalness:.08});
  const snowBase=new THREE.Mesh(new THREE.CylinderGeometry(3.25,3.25,.36,72),[snow,iceSide,iceSide]);snowBase.position.y=-.16;snowBase.receiveShadow=true;scene.add(snowBase);
  const baseRim=new THREE.Mesh(new THREE.TorusGeometry(3.22,.045,8,96),new THREE.MeshStandardMaterial({color:0xd7e8ef,roughness:.5,metalness:.12}));baseRim.rotation.x=Math.PI/2;baseRim.position.y=-.27;scene.add(baseRim);
  const snowMound=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),snow);snowMound.scale.set(3.15,.22,1.75);snowMound.position.set(0,.02,0);snowMound.receiveShadow=true;scene.add(snowMound);
  // Low snow banks soften the edge of the garden without hiding the circular platform.
  for(const [x,z,r] of [[-2.15,.75,.34],[2.12,.72,.3],[-1.65,-1.75,.28],[1.7,-1.7,.3]]){
   const bank=new THREE.Mesh(new THREE.SphereGeometry(r,16,10),snow);bank.scale.y=.48;bank.position.set(x,.08,z);bank.receiveShadow=true;scene.add(bank);
  }
  const stars=new THREE.Group();for(let i=0;i<38;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.008,8,8),new THREE.MeshBasicMaterial({color:i%4===0?0xffd995:0xc9d9ed}));dot.position.set((Math.random()-.5)*7,1.2+Math.random()*4,(Math.random()-.5)*2.8-1.2);stars.add(dot)}scene.add(stars);
  const group=new THREE.Group();group.add(body,frontPanel,gable,slot,flagStem,flag,label);scene.add(group);
  scene.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true}});
  const resize=()=>{const w=Math.max(1,threeHost.clientWidth),h=Math.max(1,threeHost.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  resize();const observer=new ResizeObserver(resize);observer.observe(threeHost);
  let yaw=0,pitch=0,distance=8.6,drag=null,frame=0,rafSnow=0;const activePointers=new Map();let pinchStart=0,pinchDistance=distance;const snowCount=window.matchMedia("(max-width:600px)").matches?85:150;const snowPositions=new Float32Array(snowCount*3),snowSpeeds=new Float32Array(snowCount);for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*8;snowPositions[i*3+1]=Math.random()*6;snowPositions[i*3+2]=(Math.random()-.5)*5;snowSpeeds[i]=.006+Math.random()*.012;}const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute("position",new THREE.BufferAttribute(snowPositions,3));const snowPoints=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xeaf4ff,size:.045,transparent:true,opacity:.82,sizeAttenuation:true}));scene.add(snowPoints);
  const applyView=()=>{if(threeHost.classList.contains("three-fallback")){mailboxView.style.setProperty("--view-rotate-y",(yaw*42)+"deg");mailboxView.style.setProperty("--view-rotate-x",(pitch*48)+"deg");mailboxView.style.setProperty("--view-scale",(8.6/distance).toFixed(3))}else{camera.position.set(Math.sin(yaw)*distance,2.7+pitch*5,Math.cos(yaw)*distance);camera.lookAt(0,1.75,0)}};
  const pointerDown=e=>{activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===2){const pts=[...activePointers.values()];pinchStart=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);pinchDistance=distance;drag=null;return}if(e.target.closest(".falling-mail"))return;drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};mailboxView.setPointerCapture(e.pointerId);mailboxView.classList.add("is-dragging")};
  const pointerMove=e=>{if(activePointers.has(e.pointerId))activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size>=2){const pts=[...activePointers.values()],d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(pinchStart>0){distance=Math.max(6.4,Math.min(12,pinchDistance+(pinchStart-d)*.018));applyView()}return}if(!drag||drag.id!==e.pointerId)return;yaw=drag.yaw+(e.clientX-drag.x)*.012;pitch=Math.max(-.32,Math.min(.32,drag.pitch-(e.clientY-drag.y)*.006));applyView()};
  const pointerEnd=e=>{activePointers.delete(e.pointerId);if(activePointers.size<2)pinchStart=0;if(drag&&drag.id===e.pointerId){drag=null;mailboxView.classList.remove("is-dragging")}};
  const wheel=e=>{e.preventDefault();distance=Math.max(6.4,Math.min(12,distance+e.deltaY*.008));applyView()};
  mailboxView.addEventListener("wheel",wheel,{passive:false});
  const keyControl=e=>{if(e.key==="+"||e.key==="=")distance=Math.max(6.4,distance-.5);else if(e.key==="-")distance=Math.min(12,distance+.5);else return;applyView()};
  mailboxView.addEventListener("keydown",keyControl);mailboxView.tabIndex=0;threeHost.tabIndex=0;threeHost.setAttribute("role","img");threeHost.setAttribute("aria-label","Interactive 3D Alpine chalet mailbox. Drag to rotate, use the mouse wheel or plus and minus keys to zoom.");

  mailboxView.addEventListener("pointerdown",pointerDown);mailboxView.addEventListener("pointermove",pointerMove);mailboxView.addEventListener("pointerup",pointerEnd);mailboxView.addEventListener("pointercancel",pointerEnd);
  mailboxView.dataset.fallbackControls="three-ready";

  let previousFrame=performance.now();const animate=()=>{frame=requestAnimationFrame(animate);flag.rotation.z=Math.sin(Date.now()*.0018)*.08;doorAngle+=(doorTarget-doorAngle)*.055;doorPivot.rotation.x=doorAngle;const now=performance.now(),dt=Math.min(.04,(now-previousFrame)/1000);previousFrame=now;for(const g of envelopeMeshes){const d=g.userData;if(!d.started){if(now<d.spawnAt)continue;d.started=true;g.visible=true}if(!d.landed){d.velocityY-=9.2*dt;g.position.y+=d.velocityY*dt;g.position.x+=d.velocityX*dt;g.position.z+=d.velocityZ*dt;g.rotation.x+=d.angularVelocityX*dt;g.rotation.z+=d.angularVelocity*dt;d.velocityX*=Math.pow(.985,dt*60);d.velocityZ*=Math.pow(.985,dt*60);d.angularVelocityX*=Math.pow(.992,dt*60);d.angularVelocity*=Math.pow(.985,dt*60);if(g.position.y<=d.landY){g.position.y=d.landY;if(Math.abs(d.velocityY)>.48&&d.bounces<2){d.velocityY=Math.abs(d.velocityY)*.28;d.velocityX*=.52;d.velocityZ*=.52;d.angularVelocityX*=.45;d.angularVelocity*=.42;d.bounces++}else{d.velocityY=0;d.landed=true;d.velocityX=0;d.velocityZ=0;d.angularVelocityX=0;d.angularVelocity=0;g.rotation.x=-Math.PI/2;g.rotation.y=0;g.rotation.z=0}}}}const p=snowGeo.attributes.position.array;for(let i=0;i<snowCount;i++){p[i*3+1]-=snowSpeeds[i];p[i*3]+=.002*Math.sin(Date.now()*.0007+i);if(p[i*3+1]<.05){p[i*3+1]=5.8;p[i*3]=(Math.random()-.5)*8}}snowGeo.attributes.position.needsUpdate=true;if(revealActive){let active=0;for(const p of sparkles){if(p.life<=0){p.mesh.visible=false;continue}active++;p.mesh.position.addScaledVector(p.v,dt);p.v.y-=2.2*dt;p.life-=dt*.72;p.mesh.scale.setScalar(Math.max(.05,p.life))}if(!active)revealActive=false}renderer.render(scene,camera)};animate();
  const envelopeGroup=new THREE.Group();scene.add(envelopeGroup);
  const envelopePaper=new THREE.MeshStandardMaterial({color:0xf5e5c9,roughness:.82});
  const envelopeFlap=new THREE.MeshStandardMaterial({color:0xd8b98e,roughness:.8});
  const sealMat=new THREE.MeshStandardMaterial({color:0xb84e50,roughness:.42,metalness:.08});
  const envelopeMeshes=[];const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const sparkleGroup=new THREE.Group();scene.add(sparkleGroup);const sparkleMat=new THREE.MeshStandardMaterial({color:0xf4cf91,emissive:0xd99b38,emissiveIntensity:1.4});const sparkles=[];for(let i=0;i<42;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.025,8,6),sparkleMat);m.visible=false;sparkleGroup.add(m);sparkles.push({mesh:m,v:new THREE.Vector3((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*1.5),life:0})}let revealActive=false;
  const pageSize=24;let totalLetters=0,letterPage=0,letterPageControl=null;
  const setLetters=(n,page=0)=>{
   totalLetters=Math.max(0,Math.floor(Number(n)||0));
   letterPage=Math.max(0,Math.min(Math.floor(page),Math.max(0,Math.ceil(totalLetters/pageSize)-1)));
   for(const oldEnvelope of envelopeMeshes){oldEnvelope.traverse(part=>{if(part.geometry)part.geometry.dispose()})}envelopeGroup.clear();envelopeMeshes.length=0;
   const first=letterPage*pageSize,count=Math.min(pageSize,totalLetters-first),startTime=performance.now()+180;
   for(let local=0;local<count;local++){
    const index=first+local,g=new THREE.Group();
    const body=new THREE.Mesh(new RoundedBoxGeometry(.62,.42,.075,5,.025),envelopePaper);body.castShadow=true;body.receiveShadow=true;g.add(body);
    const flap=new THREE.Mesh(new THREE.ConeGeometry(.34,.25,3),envelopeFlap);flap.rotation.z=Math.PI;flap.rotation.x=Math.PI/2;flap.position.set(0,.03,.055);g.add(flap);
    const seal=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),sealMat);seal.position.set(0,-.015,.105);g.add(seal);
    const angle=.7+(local%6)*.34,radius=1.35+Math.floor(local/6)*.25;
    const landX=Math.cos(angle)*radius,landZ=Math.sin(angle)*radius;
    const moundTerm=Math.max(0,1-(landX*landX)/(3.15*3.15)-(landZ*landZ)/(1.75*1.75));
    const groundY=.02+.22*Math.sqrt(moundTerm),landY=groundY+.043;
    const startX=landX*.12,startZ=-.18;
    g.position.set(startX,5.25+(local%3)*.08,startZ);
    g.rotation.set(0,(local%3-.8)*.06,(local%5-2)*.045);
    g.visible=false;
    g.userData={letterIndex:index,spawnAt:startTime+local*380,started:false,velocityY:0,velocityX:(landX-startX)*.92,velocityZ:(landZ-startZ)*.92,angularVelocityX:-1.35+(local%3)*.08,angularVelocity:(local%5-2)*.5,landed:false,bounces:0,landY,landX,landZ};
    envelopeGroup.add(g);envelopeMeshes.push(g);
   }
   if(letterPageControl){letterPageControl.querySelector(".envelope-page-label").textContent=totalLetters?("Envelopes "+(first+1)+"–"+(first+count)+" of "+totalLetters):"No letters yet";letterPageControl.querySelector(".envelope-page-prev").disabled=letterPage===0;letterPageControl.querySelector(".envelope-page-next").disabled=letterPage>=Math.ceil(totalLetters/pageSize)-1;letterPageControl.hidden=totalLetters===0;const list=letterPageControl.querySelector(".envelope-access-list");list.replaceChildren();for(let k=0;k<count;k++){const b=document.createElement("button");b.type="button";b.className="envelope-access-button";b.textContent="Letter "+(first+k+1);b.setAttribute("aria-label","Open letter "+(first+k+1));b.disabled=!ownerReleased;b.addEventListener("click",()=>openFallingLetter(first+k));list.append(b)}}
  };
  const pickEnvelope=e=>{
   if(!ownerReleased||!envelopeMeshes.length)return;
   const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
   raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(envelopeMeshes,true)[0];
   if(hit){let obj=hit.object;while(obj.parent&&obj.userData.letterIndex===undefined)obj=obj.parent;const idx=obj.userData.letterIndex;if(Number.isInteger(idx))openFallingLetter(idx)}
  };
  renderer.domElement.addEventListener("click",pickEnvelope);

  letterPageControl=document.createElement("div");letterPageControl.className="envelope-page-control";letterPageControl.innerHTML='<div class="envelope-page-nav"><button type="button" class="button button-quiet envelope-page-prev">← Earlier</button><span class="envelope-page-label" aria-live="polite"></span><button type="button" class="button button-quiet envelope-page-next">Later →</button></div><div class="envelope-access-list" role="group" aria-label="Open a letter from this page"></div>';mailboxView.insertAdjacentElement("afterend",letterPageControl);
  letterPageControl.querySelector(".envelope-page-prev").addEventListener("click",()=>setLetters(totalLetters,letterPage-1));
  letterPageControl.querySelector(".envelope-page-next").addEventListener("click",()=>setLetters(totalLetters,letterPage+1));
  mailbox3d={renderer,scene,camera,observer,frame,resize,setLetters,reveal:()=>{doorTarget=-Math.PI/1.9;revealActive=true;sparkles.forEach(p=>{p.mesh.visible=true;p.mesh.position.set((Math.random()-.5)*1.6,3.1+Math.random()*.7,.7);p.v.set((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*1.5);p.life=1})},reset:()=>{yaw=0;pitch=0;distance=8.6;mailboxView.style.removeProperty("--view-rotate-x");mailboxView.style.removeProperty("--view-rotate-y");mailboxView.style.removeProperty("--view-scale");applyView()}};
  setLetters(Number($("ownerMessageTotal")?.textContent||0));
 }catch(error){
  console.error("3D mailbox could not initialize:",error);
  threeHost.dataset.initError=String(error?.message||error);
  threeHost.classList.add("three-fallback");
  mailboxView.dataset.sceneFallback="true";
  // Keep the chalet fallback touch-rotatable even when WebGL or its CDN is unavailable.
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
$("rotateOwnerLink").addEventListener("click",async()=>{const b=$("rotateOwnerLink");b.disabled=true;try{const r=await api("/mailboxes/"+encodeURIComponent(mailboxId)+"/owner-link",{method:"POST",body:JSON.stringify({ownerToken:get(OWNER_TOKEN_KEY)})});if(!r.ownerToken)throw Error("The service did not return a new owner link.");if(!set(OWNER_TOKEN_KEY,r.ownerToken))throw Error("Browser storage is unavailable. Save the new private link immediately.");$("rotatedOwnerLink").value=ownerUrl(r.ownerToken);$("rotateOwnerResult").hidden=false;toast("Private owner link replaced. The previous link is invalid.")}catch(e){$("ownerError").textContent=e.message}finally{b.disabled=false}});
$("copyRotatedOwnerLink").addEventListener("click",()=>copy("rotatedOwnerLink"));
$("ownerRevealButton").addEventListener("click",()=>navigate("/mailbox/"+mailboxId+"?view=public"));
$("closeOwner").addEventListener("click",()=>{const panel=$("ownerScreen");if(panel)panel.hidden=true;document.body.classList.remove("owner-mode");});$("closeCreator").addEventListener("click",()=>{const dialog=$("creatorDialog");if(dialog?.open)dialog.close();navigate(pendingMailboxId?"/letter/"+pendingMailboxId:"/")});
$("cancelCreator").addEventListener("click",()=>{const dialog=$("creatorDialog");if(dialog?.open)dialog.close();navigate("/")});
$("creatorDialog").addEventListener("close",()=>{if(location.pathname==="/create"){history.replaceState({},"","/");saveLastSession(0);route()}});

document.querySelectorAll('a[href="#how"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate("/how")}));
document.querySelectorAll(".brand,.recipient-brand").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate("/")}));
$("openLetterMailbox").addEventListener("click",async()=>{if(!mailboxId){$("letterCountdown").textContent="Mailbox ID is missing. Please reopen your private owner link.";return}await openOwner(mailboxId)});function revealedShareText(){
 const wishes=ownerMessages.map(m=>(m.sender_name||"A friend")+": "+(m.message||"")).join("\n\n");
 return "My Midnight Mail New Year wishes ✨\n\n"+wishes+"\n\nHappy New Year 2027! 💛";
}
$("shareWishesWhatsApp").addEventListener("click",()=>{if(!ownerReleased){toast("Your letters are still sealed.");return}window.open("https://wa.me/?text="+encodeURIComponent(revealedShareText()),"_blank","noopener,noreferrer")});
$("shareWishesInstagram").addEventListener("click",async()=>{
 if(!ownerReleased){toast("Your letters are still sealed.");return}
 try{
  const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext("2d");const grad=ctx.createLinearGradient(0,0,1080,1920);grad.addColorStop(0,"#304967");grad.addColorStop(1,"#0b1422");ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920);
  ctx.fillStyle="#f4cf91";ctx.textAlign="center";ctx.font="bold 48px Georgia";ctx.fillText("✦ MIDNIGHT MAIL ✦",540,220);
  ctx.fillStyle="#fff0d6";ctx.font="bold 78px Georgia";ctx.fillText("My New Year",540,390);ctx.fillText("wishes for 2027",540,485);
  let y=650;ctx.textAlign="left";ctx.font="34px Georgia";
  for(const m of ownerMessages){const lines=ctx.measureText(m.message||"").width;ctx.fillStyle="#f4cf91";ctx.fillText((m.sender_name||"A friend").slice(0,34),100,y);y+=54;ctx.fillStyle="#fff4df";const words=(m.message||"").split(/\s+/);let line="";for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>880){ctx.fillText(line,100,y);y+=46;line=word}else line=test;if(y>1580)break}if(line&&y<1600){ctx.fillText(line,100,y);y+=46}y+=32;if(y>1650)break}
  ctx.textAlign="center";ctx.fillStyle="#f4cf91";ctx.font="34px Georgia";ctx.fillText("Wishing you a beautiful 2027 ✨",540,1780);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("Could not create the story image.");
  const file=new File([blob],"midnight-mail-2027.png",{type:"image/png"});
  if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"My New Year wishes"});}
  else{const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="midnight-mail-2027-story.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast("Story image saved. Upload it to Instagram Stories.");}
 }catch(e){if(e.name!=="AbortError")toast("Could not open sharing. Try again.");}
});
window.addEventListener("scroll",scheduleSessionSave,{passive:true});
window.addEventListener("pagehide",()=>saveLastSession());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveLastSession()});
window.addEventListener("popstate",()=>{saveLastSession();route()});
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
