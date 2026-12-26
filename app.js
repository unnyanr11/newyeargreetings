// Midnight Mail frontend. Card content is sent only to the backend, never put in the share URL.
const API_BASE = "/api";
const RELEASE_AT = "2027-01-01T00:00:00+05:30"; // 1 January 2027, midnight India Standard Time.
const DEVELOPER_SOCIALS = {
  instagram: "",
  facebook: "",
  whatsapp: ""
};

const $ = (id) => document.getElementById(id);
const dialog = $("creatorDialog");
const form = $("cardForm");
const themeNames = ["midnight", "rose", "classic", "emerald"];
const defaults = {
  recipient: "Someone wonderful",
  sender: "Someone",
  message: "May the year ahead bring you joy, laughter and beautiful new beginnings."
};
let toastTimer;
let developerPopupShown = false;
let countdownTimer = null;
let currentCardId = null;

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function safeText(value, fallback, max) {
  return String(value || "").trim().slice(0, max) || fallback;
}
function selectedTheme() {
  return form.querySelector('input[name="theme"]:checked')?.value || "midnight";
}
function openCreator(theme) {
  if (theme && themeNames.includes(theme)) {
    const radio = form.querySelector('input[name="theme"][value="' + theme + '"]');
    if (radio) radio.checked = true;
  }
  $("shareResult").hidden = true;
  $("formError").textContent = "";
  updatePreview();
  dialog.showModal();
}
function closeCreator() { dialog.close(); }
function updatePreview() {
  const to = safeText($("recipient").value, defaults.recipient, 48);
  const from = safeText($("sender").value, defaults.sender, 48);
  const message = safeText($("message").value, defaults.message, 420);
  $("previewTo").textContent = "For " + to;
  $("previewFrom").textContent = "With love, " + from;
  $("previewMessage").textContent = message;
  $("greetingPreview").className = "greeting-preview theme-preview-" + selectedTheme();
  $("characterCount").textContent = $("message").value.length + " / 420";
}
function shareUrlFor(id) {
  // Only the opaque server-generated ID is placed in the URL.
  return new URL("?card=" + encodeURIComponent(id), window.location.origin + window.location.pathname).toString();
}
function setRecipientMode() {
  document.body.classList.add("recipient-mode");
  $("recipientScreen").hidden = false;
  document.querySelector(".site-header").hidden = true;
  document.querySelector("main").hidden = true;
  document.querySelector(".site-footer").hidden = true;
}
function showLockedState(releaseAt) {
  const release = releaseAt || RELEASE_AT;
  $("arrivalTitle").textContent = "Your New Year letter is waiting.";
  $("arrivalCopy").textContent = "This message is sealed until midnight on 1 January 2027 (India time). Come back then to open it.";
  $("openLetter").disabled = true;
  $("openLetter").classList.add("sealed");
  $("tapHint").textContent = "Sealed until 1 January 2027 · 00:00 IST";
  $("openedCard").hidden = true;
  $("makeYourOwn").hidden = true;
  startCountdown(release);
}
function startCountdown(releaseAt) {
  clearInterval(countdownTimer);
  const update = () => {
    const remaining = new Date(releaseAt).getTime() - Date.now();
    if (remaining <= 0) {
      clearInterval(countdownTimer);
      $("tapHint").textContent = "Midnight has arrived. Your letter is ready to open.";
      $("arrivalCopy").textContent = "Your New Year message has been released. Open your envelope!";
      $("openLetter").disabled = false;
      $("openLetter").classList.remove("sealed");
      return;
    }
    const total = Math.floor(remaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    $("tapHint").textContent = "Your letter opens in " + days + "d " + hours + "h " + minutes + "m " + seconds + "s · IST";
  };
  update();
  countdownTimer = setInterval(update, 1000);
}
function renderReceivedCard(card) {
  const theme = themeNames.includes(card.theme) ? card.theme : "midnight";
  $("openedCard").className = "opened-card theme-preview-" + theme;
  $("receivedTo").textContent = "For " + safeText(card.recipient, defaults.recipient, 48);
  $("receivedFrom").textContent = "With love, " + safeText(card.sender, defaults.sender, 48);
  $("receivedMessage").textContent = safeText(card.message, defaults.message, 420);
  $("openedCard").hidden = false;
}
async function fetchCard(id) {
  const response = await fetch(API_BASE + "/cards/" + encodeURIComponent(id), {
    method: "GET",
    headers: { "Accept": "application/json" },
    cache: "no-store"
  });
  if (response.status === 423) {
    let data = {};
    try { data = await response.json(); } catch {}
    showLockedState(data.releaseAt || RELEASE_AT);
    return null;
  }
  if (response.status === 404) throw new Error("We couldn't find this letter. Check the link and try again.");
  if (!response.ok) throw new Error("The letter service is unavailable right now. Please try again later.");
  const data = await response.json();
  if (!data || data.released !== true || !data.card) {
    showLockedState(data?.releaseAt || RELEASE_AT);
    return null;
  }
  return data.card;
}
async function openRecipientLetter() {
  if (!currentCardId || $("openLetter").disabled) return;
  $("openLetter").disabled = true;
  $("tapHint").textContent = "Checking whether your letter has been released…";
  try {
    const card = await fetchCard(currentCardId);
    if (!card) return;
    $("openLetter").classList.add("opened");
    $("tapHint").textContent = "Your New Year message is here.";
    renderReceivedCard(card);
    $("arrivalTitle").textContent = "A New Year wish, just for you.";
    $("arrivalCopy").textContent = "A little message from someone who thought of you.";
    $("makeYourOwn").hidden = false;
    if (!sessionStorage.getItem("midnightMailDeveloperPromptShown")) {
      setTimeout(showDeveloperDialog, 1700);
      sessionStorage.setItem("midnightMailDeveloperPromptShown", "1");
    }
  } catch (error) {
    $("openLetter").disabled = false;
    $("tapHint").textContent = error.message;
  }
}
async function showRecipientExperience(id) {
  currentCardId = id;
  setRecipientMode();
  $("arrivalTitle").textContent = "A letter has arrived for you.";
  $("arrivalCopy").textContent = "Your New Year greeting is safely sealed. It will be revealed at midnight on 1 January.";
  $("openLetter").addEventListener("click", openRecipientLetter);
  $("makeYourOwn").addEventListener("click", () => {
    clearInterval(countdownTimer);
    $("recipientScreen").hidden = true;
    document.body.classList.remove("recipient-mode");
    document.querySelector(".site-header").hidden = false;
    document.querySelector("main").hidden = false;
    document.querySelector(".site-footer").hidden = false;
    history.replaceState({}, "", window.location.pathname);
    openCreator();
  });
  // Ask the server for state. It must withhold card fields until release.
  try {
    const card = await fetchCard(id);
    if (card) {
      $("arrivalCopy").textContent = "Your letter is ready. Tap the envelope when you're ready to open it.";
      $("openLetter").disabled = false;
      $("tapHint").textContent = "Tap the envelope to open your letter.";
      $("openLetter").dataset.released = "true";
    }
  } catch (error) {
    $("arrivalCopy").textContent = error.message;
    $("tapHint").textContent = "Please try refreshing this page.";
  }
}
function configureDeveloperLinks() {
  const container = $("developerLinks");
  container.replaceChildren();
  const entries = [["instagram", "Instagram", "◎"], ["facebook", "Facebook", "f"], ["whatsapp", "WhatsApp", "☏"]];
  for (const [key, label, icon] of entries) {
    const url = DEVELOPER_SOCIALS[key];
    if (!url) continue;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:") continue;
      const link = document.createElement("a");
      link.href = parsed.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = icon + "  Connect on " + label;
      container.append(link);
    } catch {}
  }
  if (!container.children.length) {
    const note = document.createElement("p");
    note.textContent = "The developer's social links will appear here soon.";
    container.append(note);
  }
}
function showDeveloperDialog() {
  if (developerPopupShown) return;
  developerPopupShown = true;
  configureDeveloperLinks();
  $("developerDialog").showModal();
}
function closeDeveloperDialog() {
  if ($("developerDialog").open) $("developerDialog").close();
}
function buildWhatsAppUrl(url) {
  return "https://wa.me/?text=" + encodeURIComponent("I made you a New Year card! Open it here: " + url);
}
async function copyShareLink() {
  const input = $("shareUrl");
  try {
    await navigator.clipboard.writeText(input.value);
    notify("Private card link copied!");
  } catch {
    input.focus();
    input.select();
    notify(document.execCommand("copy") ? "Card link copied!" : "Select and copy your card link.");
  }
}
async function createCardOnServer() {
  const payload = {
    recipient: safeText($("recipient").value, defaults.recipient, 48),
    sender: safeText($("sender").value, defaults.sender, 48),
    message: safeText($("message").value, defaults.message, 420),
    theme: selectedTheme(),
    releaseAt: RELEASE_AT
  };
  const response = await fetch(API_BASE + "/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error("Card saving is not connected yet. The backend API needs to be deployed first.");
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "We couldn't save your card. Please try again.");
  }
  const data = await response.json();
  if (!data.id || typeof data.id !== "string") throw new Error("The card service returned an invalid card link.");
  return data.id;
}

document.querySelectorAll("[data-open-creator]").forEach(button => button.addEventListener("click", () => openCreator()));
document.querySelectorAll("[data-theme]").forEach(button => button.addEventListener("click", () => openCreator(button.dataset.theme)));
$("closeCreator").addEventListener("click", closeCreator);
$("cancelCreator").addEventListener("click", closeCreator);
dialog.addEventListener("click", event => { if (event.target === dialog) closeCreator(); });
["recipient", "sender", "message"].forEach(id => $(id).addEventListener("input", updatePreview));
form.querySelectorAll('input[name="theme"]').forEach(input => input.addEventListener("change", updatePreview));
form.addEventListener("submit", async event => {
  event.preventDefault();
  $("formError").textContent = "";
  const message = $("message").value.trim();
  if (!message || message.length > 420) {
    $("formError").textContent = "Please enter a message of up to 420 characters.";
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Saving your sealed letter…";
  try {
    const id = await createCardOnServer();
    const url = shareUrlFor(id);
    $("shareUrl").value = url;
    $("whatsappShare").href = buildWhatsAppUrl(url);
    $("shareResult").hidden = false;
    $("shareResult").scrollIntoView({behavior:"smooth", block:"nearest"});
  } catch (error) {
    $("formError").textContent = error.message;
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Create my card <span aria-hidden="true">→</span>';
  }
});
$("copyLink").addEventListener("click", copyShareLink);
$("editCard").addEventListener("click", () => {
  $("shareResult").hidden = true;
  $("recipient").focus();
});
$("meetDeveloper").addEventListener("click", showDeveloperDialog);
$("closeDeveloper").addEventListener("click", closeDeveloperDialog);
$("laterDeveloper").addEventListener("click", closeDeveloperDialog);
$("developerDialog").addEventListener("click", event => {
  if (event.target === $("developerDialog")) closeDeveloperDialog();
});

const incomingParams = new URLSearchParams(window.location.search);
const incomingId = incomingParams.get("card");
if (incomingId) {
  if (/^[A-Za-z0-9_-]{12,100}$/.test(incomingId)) {
    showRecipientExperience(incomingId);
  } else {
    notify("This greeting link doesn't look valid. You can create a new card instead.");
  }
}
updatePreview();
