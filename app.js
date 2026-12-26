// Midnight Mail — lightweight client. Private card data is never put in URLs.
const API_BASE = "https://lzbtieafktfgscrainjz.supabase.co/functions/v1/cards";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_4ntEuc6A1r7tcaAgAXkEDA_u-O4R2SE";
const DEVELOPER_SOCIALS = { instagram: "", facebook: "", whatsapp: "" };
const $ = id => document.getElementById(id);
const dialog = $("creatorDialog");
const form = $("cardForm");
const themes = new Set(["midnight", "rose", "classic", "emerald"]);
const defaults = { recipient: "Someone wonderful", sender: "Someone", message: "May the year ahead bring you joy, laughter and beautiful new beginnings." };
let toastTimer, countdownTimer, currentCardId, developerPopupShown = false;
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const API_HEADERS = { Accept: "application/json", "Content-Type": "application/json", apikey: SUPABASE_PUBLISHABLE_KEY };

function notify(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function safeText(value, fallback, max) { return String(value || "").trim().slice(0, max) || fallback; }
function selectedTheme() { return form.querySelector('input[name="theme"]:checked')?.value || "midnight"; }
function openCreator(theme) {
  if (theme && themes.has(theme)) form.querySelector('input[name="theme"][value="' + theme + '"]').checked = true;
  $("shareResult").hidden = true; $("formError").textContent = ""; updatePreview(); dialog.showModal();
}
function closeCreator() { dialog.close(); }
function updatePreview() {
  $("previewTo").textContent = "For " + safeText($("recipient").value, defaults.recipient, 48);
  $("previewFrom").textContent = "With love, " + safeText($("sender").value, defaults.sender, 48);
  $("previewMessage").textContent = safeText($("message").value, defaults.message, 420);
  $("greetingPreview").className = "greeting-preview theme-preview-" + selectedTheme();
  $("characterCount").textContent = $("message").value.length + " / 420";
}
function shareUrlFor(id) { return new URL("?card=" + encodeURIComponent(id), location.origin + location.pathname).toString(); }
function setRecipientMode() {
  document.body.classList.add("recipient-mode"); $("recipientScreen").hidden = false;
  document.querySelector(".site-header").hidden = true; $("main").hidden = true; document.querySelector(".site-footer").hidden = true;
}
function zoneLabel(zone) {
  try { return new Intl.DateTimeFormat(undefined, { timeZone: zone, timeZoneName: "short" }).formatToParts(new Date()).find(p => p.type === "timeZoneName")?.value || zone; }
  catch { return zone; }
}
function showLockedState(releaseAt, zone = timeZone) {
  $("arrivalTitle").textContent = "Your New Year letter is waiting.";
  $("arrivalCopy").textContent = "This message is sealed until midnight on 1 January 2027 in the sender's timezone.";
  $("openLetter").disabled = true; $("openLetter").classList.add("sealed");
  $("openedCard").hidden = true; $("makeYourOwn").hidden = true;
  startCountdown(releaseAt, zone);
}
function startCountdown(releaseAt, zone) {
  clearInterval(countdownTimer);
  const update = () => {
    const remaining = new Date(releaseAt).getTime() - Date.now();
    if (remaining <= 0) {
      clearInterval(countdownTimer);
      $("tapHint").textContent = "Midnight has arrived. Check your letter.";
      $("arrivalCopy").textContent = "Your letter may now be ready. Tap the envelope to verify.";
      $("openLetter").disabled = false; $("openLetter").classList.remove("sealed"); return;
    }
    const total = Math.floor(remaining / 1000), days = Math.floor(total / 86400);
    const hours = Math.floor(total % 86400 / 3600), minutes = Math.floor(total % 3600 / 60), seconds = total % 60;
    $("tapHint").textContent = "Opens in " + days + "d " + hours + "h " + minutes + "m " + seconds + "s · " + zoneLabel(zone);
  };
  update(); countdownTimer = setInterval(update, 1000);
}
function renderReceivedCard(card) {
  $("openedCard").className = "opened-card theme-preview-" + (themes.has(card.theme) ? card.theme : "midnight");
  $("receivedTo").textContent = "For " + safeText(card.recipient, defaults.recipient, 48);
  $("receivedFrom").textContent = "With love, " + safeText(card.sender, defaults.sender, 48);
  $("receivedMessage").textContent = safeText(card.message, defaults.message, 420);
  $("openedCard").hidden = false;
}
async function fetchCard(id) {
  const response = await fetch(API_BASE + "/cards/" + encodeURIComponent(id), { headers: { Accept: "application/json", apikey: SUPABASE_PUBLISHABLE_KEY }, cache: "no-store", credentials: "omit" });
  const data = await response.json().catch(() => ({}));
  if (response.status === 423) { showLockedState(data.releaseAt, data.timeZone || timeZone); return null; }
  if (response.status === 404) throw new Error("We couldn't find this letter. Check the link and try again.");
  if (!response.ok) throw new Error(data.message || "The letter service is unavailable. Please try again.");
  if (data.released !== true || !data.card) { showLockedState(data.releaseAt, data.timeZone || timeZone); return null; }
  return data.card;
}
async function openRecipientLetter() {
  if (!currentCardId || $("openLetter").disabled) return;
  $("openLetter").disabled = true; $("tapHint").textContent = "Checking your letter…";
  try {
    const card = await fetchCard(currentCardId);
    if (!card) return;
    $("openLetter").classList.add("opened"); $("tapHint").textContent = "Your New Year message is here.";
    renderReceivedCard(card); $("arrivalTitle").textContent = "A New Year wish, just for you.";
    $("arrivalCopy").textContent = "A little message from someone who thought of you."; $("makeYourOwn").hidden = false;
    if (!sessionStorage.getItem("midnightMailDeveloperPromptShown")) {
      setTimeout(showDeveloperDialog, 1500); sessionStorage.setItem("midnightMailDeveloperPromptShown", "1");
    }
  } catch (error) { $("openLetter").disabled = false; $("tapHint").textContent = error.message; }
}
async function showRecipientExperience(id) {
  currentCardId = id; setRecipientMode();
  $("openLetter").addEventListener("click", openRecipientLetter);
  $("makeYourOwn").addEventListener("click", () => {
    clearInterval(countdownTimer); $("recipientScreen").hidden = true; document.body.classList.remove("recipient-mode");
    document.querySelector(".site-header").hidden = false; $("main").hidden = false; document.querySelector(".site-footer").hidden = false;
    history.replaceState({}, "", location.pathname); openCreator();
  });
  try {
    const card = await fetchCard(id);
    if (card) { $("arrivalCopy").textContent = "Your letter is ready. Tap the envelope when you're ready."; $("openLetter").disabled = false; $("tapHint").textContent = "Tap the envelope to open your letter."; }
  } catch (error) { $("arrivalCopy").textContent = error.message; $("tapHint").textContent = "Please try refreshing this page."; }
}
function configureDeveloperLinks() {
  const container = $("developerLinks"); container.replaceChildren();
  for (const [key, label, icon] of [["instagram","Instagram","◎"],["facebook","Facebook","f"],["whatsapp","WhatsApp","☏"]]) {
    try {
      const url = new URL(DEVELOPER_SOCIALS[key]); if (url.protocol !== "https:") continue;
      const link = document.createElement("a"); link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer";
      link.textContent = icon + "  Connect on " + label; container.append(link);
    } catch {}
  }
  if (!container.children.length) { const note = document.createElement("p"); note.textContent = "The developer's social links will appear here soon."; container.append(note); }
}
function showDeveloperDialog() { if (developerPopupShown) return; developerPopupShown = true; configureDeveloperLinks(); $("developerDialog").showModal(); }
function closeDeveloperDialog() { if ($("developerDialog").open) $("developerDialog").close(); }
function buildWhatsAppUrl(url) { return "https://wa.me/?text=" + encodeURIComponent("I made you a New Year card! Open it here: " + url); }
async function copyShareLink() {
  try { await navigator.clipboard.writeText($("shareUrl").value); notify("Private card link copied!"); }
  catch { $("shareUrl").focus(); $("shareUrl").select(); notify(document.execCommand("copy") ? "Card link copied!" : "Select and copy your card link."); }
}
async function createCardOnServer() {
  const payload = {
    recipient: safeText($("recipient").value, defaults.recipient, 48),
    sender: safeText($("sender").value, defaults.sender, 48),
    message: $("message").value.trim().slice(0, 420),
    theme: selectedTheme(), timeZone
  };
  const response = await fetch(API_BASE + "/cards", {
    method: "POST", headers: API_HEADERS, body: JSON.stringify(payload), credentials: "omit", cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "We couldn't save your card. Please try again.");
  if (!data.id || !/^[A-Za-z0-9_-]{32}$/.test(data.id)) throw new Error("The card service returned an invalid card ID.");
  return data.id;
}
document.querySelectorAll("[data-open-creator]").forEach(button => button.addEventListener("click", () => openCreator()));
document.querySelectorAll("[data-theme]").forEach(button => button.addEventListener("click", () => openCreator(button.dataset.theme)));
$("closeCreator").addEventListener("click", closeCreator); $("cancelCreator").addEventListener("click", closeCreator);
dialog.addEventListener("click", event => { if (event.target === dialog) closeCreator(); });
["recipient","sender","message"].forEach(id => $(id).addEventListener("input", updatePreview));
form.querySelectorAll('input[name="theme"]').forEach(input => input.addEventListener("change", updatePreview));
form.addEventListener("submit", async event => {
  event.preventDefault(); $("formError").textContent = "";
  if (!$("message").value.trim()) { $("formError").textContent = "Please enter a message."; return; }
  const submit = form.querySelector('button[type="submit"]'); submit.disabled = true; submit.textContent = "Saving your sealed letter…";
  try {
    const id = await createCardOnServer(), url = shareUrlFor(id);
    $("shareUrl").value = url; $("whatsappShare").href = buildWhatsAppUrl(url);
    $("shareResult").hidden = false; $("shareResult").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  } catch (error) { $("formError").textContent = error.message; }
  finally { submit.disabled = false; submit.innerHTML = 'Save sealed card <span aria-hidden="true">→</span>'; }
});
$("copyLink").addEventListener("click", copyShareLink);
$("editCard").addEventListener("click", () => { $("shareResult").hidden = true; $("recipient").focus(); });
$("meetDeveloper").addEventListener("click", showDeveloperDialog);
$("closeDeveloper").addEventListener("click", closeDeveloperDialog); $("laterDeveloper").addEventListener("click", closeDeveloperDialog);
$("developerDialog").addEventListener("click", event => { if (event.target === $("developerDialog")) closeDeveloperDialog(); });
$("makeYourOwn").addEventListener("click", () => {});
const incomingId = new URLSearchParams(location.search).get("card");
if (incomingId) {
  if (/^[A-Za-z0-9_-]{32}$/.test(incomingId)) showRecipientExperience(incomingId);
  else notify("This greeting link doesn't look valid. You can create a new card instead.");
}
updatePreview();
