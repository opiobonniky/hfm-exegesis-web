import { signupMessages } from "./signup-messages.js";

const form = document.querySelector("#launch-updates");
const emailInput = document.querySelector("#launch-email");
const status = document.querySelector("#form-status");
const submit = form.querySelector("button[type=submit]");
const toast = document.querySelector("#signup-toast");
const errorMessage = toast.querySelector('[role="alert"]');
const successMessage = toast.querySelector('[role="status"]');

function showToast(variant, message) {
  status.textContent = "";
  toast.dataset.variant = variant;
  toast.hidden = false;
  (variant === "error" ? errorMessage : successMessage).textContent = message;
}

function hideToast() {
  errorMessage.textContent = "";
  successMessage.textContent = "";
  toast.hidden = true;
}

toast.querySelector("button").addEventListener("click", () => {
  hideToast();
  emailInput.focus();
});

const tagManager = document.querySelector('meta[name="launch-gtm-id"]')?.content;
const analyticsChoice = document.querySelector("#analytics-choice");
const analyticsSettings = document.querySelector("#analytics-settings");
const consentKey = "exegesis-launch-analytics";
let consent = null;

function loadAnalytics() {
  if (document.getElementById("launch-gtm")) return;
  window.dataLayer ??= [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = "launch-gtm";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${tagManager}`;
  document.head.append(script);
}

if (/^GTM-[A-Z0-9]+$/.test(tagManager ?? "")) {
  try { consent = localStorage.getItem(consentKey); } catch { /* Use session choice only. */ }
  analyticsChoice.hidden = consent === "allow" || consent === "deny";
  analyticsSettings.hidden = !analyticsChoice.hidden;
  if (consent === "allow") loadAnalytics();
  analyticsSettings.addEventListener("click", () => {
    analyticsChoice.hidden = false;
    analyticsSettings.hidden = true;
    analyticsChoice.querySelector("button").focus();
  });
  analyticsChoice.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const previous = consent;
      consent = button.dataset.analytics;
      try { localStorage.setItem(consentKey, consent); } catch { /* Use session choice only. */ }
      if (previous === "allow" && consent === "deny") {
        location.reload();
        return;
      }
      analyticsChoice.hidden = true;
      analyticsSettings.hidden = false;
      analyticsSettings.focus();
      if (consent === "allow") loadAnalytics();
    });
  });
}

document.querySelector(".closing a").addEventListener("click", () => {
  requestAnimationFrame(() => emailInput.focus({ preventScroll: true }));
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  hideToast();
  submit.disabled = true;
  status.textContent = "Signing you up…";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: emailInput.value.trim() }),
      signal: AbortSignal.timeout(12000),
    });
    const { result } = await response.json();
    const validResult = response.ok
      ? ["subscribed", "pending", "received"].includes(result)
      : ["invalid", "limited", "retry"].includes(result);
    if (!response.ok || !validResult) {
      showToast("error", validResult ? signupMessages[result] : signupMessages.retry);
      return;
    }
    if (result === "subscribed") {
      showToast("success", signupMessages.subscribed);
      if (consent === "allow") window.dataLayer.push({ event: "generate_lead" });
    } else {
      status.textContent = signupMessages[result];
    }
    form.reset();
  } catch {
    showToast("error", signupMessages.retry);
  } finally {
    submit.disabled = false;
  }
});
