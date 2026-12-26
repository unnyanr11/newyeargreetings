// Configure the developer's public social profiles here. These are the developer's links only.
const DEVELOPER_SOCIALS = {
  instagram: "", // e.g. https://www.instagram.com/username/
  facebook: "",  // e.g. https://www.facebook.com/username/
  whatsapp: ""   // e.g. https://wa.me/91XXXXXXXXXX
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

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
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
  $("makeYourOwn")?.focus();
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
function createShareUrl() {
  const params = new URLSearchParams({
    card: "1",
    to: safeText($("recipient").value, defaults.recipient, 48),
    from: safeText($("sender").value, defaults.sender, 48),
    message: safeText($("message").value, defaults.message, 420),
    theme: selectedTheme()
  });
  return new URL("?" + params.toString(), window.location.href).toString();
}
function validCardParams(params) {
  return params.get("card") === "1" &&
    themeNames.includes(params.get("theme") || "midnight") &&
    (params.get("message") || "").length <= 420 &&
    (params.get("to") || "").length <= 48 &&
    (params.get("from") || "").length <= 48;
}
function renderReceivedCard(params) {
  const theme = themeNames.includes(params.get("theme")) ? params.get("theme") : "midnight";
  $("openedCard").className = "opened-card theme-preview-" + theme;
  $("receivedTo").textContent = "For " + safeText(params.get("to"), defaults.recipient, 48);
  $("receivedFrom").textContent = "With love, " + safeText(params.get("from"), defaults.sender, 48);
  $("receivedMessage").textContent = safeText(params.get("message"), defaults.message, 420);
  $("openedCard").hidden = false;
}
function showRecipientExperience(params) {
  document.body.classList.add("recipient-mode");
  $("recipientScreen").hidden = false;
  document.querySelector(".site-header").hidden = true;
  document.querySelector("main").hidden = true;
  document.querySelector(".site-footer").hidden = true;
  $("openLetter").addEventListener("click", () => {
    $("openLetter").disabled = true;
    $("openLetter").classList.add("opened");
    $("tapHint").textContent = "Your New Year message is here";
    renderReceivedCard(params);
    $("arrivalTitle").textContent = "A New Year wish, just for you.";
    $("arrivalCopy").textContent = "A little message from someone who thought of you.";
    $("makeYourOwn").hidden = false;
    $("makeYourOwn").focus({preventScroll:true});
    if (!sessionStorage.getItem("midnightMailDeveloperPromptShown")) {
      setTimeout(showDeveloperDialog, 1700);
      sessionStorage.setItem("midnightMailDeveloperPromptShown", "1");
    }
  }, {once:true});
  $("makeYourOwn").addEventListener("click", () => {
    $("recipientScreen").hidden = true;
    document.body.classList.remove("recipient-mode");
    document.querySelector(".site-header").hidden = false;
    document.querySelector("main").hidden = false;
    document.querySelector(".site-footer").hidden = false;
    history.replaceState({}, "", window.location.pathname);
    openCreator();
  });
}
function configureDeveloperLinks() {
  const container = $("developerLinks");
  container.replaceChildren();
  const entries = [
    ["instagram", "Instagram", "◎"],
    ["facebook", "Facebook", "f"],
    ["whatsapp", "WhatsApp", "☏"]
  ];
  for (const [key, label, icon] of entries) {
    const url = DEVELOPER_SOCIALS[key];
    if (!url) continue;
    try {
      const parsed = new URL(url);
      const allowed = key === "whatsapp" ? ["https:"] : ["https:"];
      if (!allowed.includes(parsed.protocol)) continue;
      const link = document.createElement("a");
      link.href = parsed.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = icon + "  Connect on " + label;
      container.append(link);
    } catch { /* Ignore invalid profile URLs until configured correctly. */ }
  }
  if (!container.children.length) {
    const note = document.createElement("p");
    note.className = "socials-empty";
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
    notify("Card link copied!");
  } catch {
    input.focus();
    input.select();
    const copied = document.execCommand("copy");
    notify(copied ? "Card link copied!" : "Select and copy your card link.");
  }
}

document.querySelectorAll("[data-open-creator]").forEach(button => button.addEventListener("click", () => openCreator()));
document.querySelectorAll("[data-theme]").forEach(button => button.addEventListener("click", () => openCreator(button.dataset.theme)));
$("closeCreator").addEventListener("click", closeCreator);
$("cancelCreator").addEventListener("click", closeCreator);
dialog.addEventListener("click", event => { if (event.target === dialog) closeCreator(); });
["recipient", "sender", "message"].forEach(id => $(id).addEventListener("input", updatePreview));
form.querySelectorAll('input[name="theme"]').forEach(input => input.addEventListener("change", updatePreview));
form.addEventListener("submit", event => {
  event.preventDefault();
  $("formError").textContent = "";
  const message = $("message").value.trim();
  if (message.length > 420) {
    $("formError").textContent = "Please keep your message under 420 characters.";
    return;
  }
  const url = createShareUrl();
  $("shareUrl").value = url;
  $("whatsappShare").href = buildWhatsAppUrl(url);
  $("shareResult").hidden = false;
  $("shareResult").scrollIntoView({behavior:"smooth", block:"nearest"});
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
if (validCardParams(incomingParams)) {
  showRecipientExperience(incomingParams);
} else if (incomingParams.has("card")) {
  notify("This greeting link doesn't look valid. You can create a new card instead.");
}
updatePreview();
