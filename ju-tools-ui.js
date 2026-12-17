(() => {
  "use strict";

  const button = document.createElement("button");
  button.className = "tool-quiet-button";
  button.type = "button";
  button.dataset.quietToggle = "";
  button.setAttribute("aria-label", "マナーモードを切り替え");
  document.body.append(button);

  function applyQuietMode(enabled) {
    document.body.classList.toggle("quiet-mode", enabled);
    document.querySelectorAll("[data-quiet-toggle]").forEach((button) => {
      button.textContent = enabled ? "🔕" : "🔔";
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-label", enabled ? "マナーモード中。通知音を抑え、バイブ・画面点滅を使います" : "マナーモードを有効にする");
      button.title = enabled ? "通知音を抑え、バイブ・画面点滅を使います" : "マナーモードを有効にする";
    });
  }

  let quietMode = localStorage.getItem("ju-tools-quiet-mode") === "true";
  applyQuietMode(quietMode);
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-quiet-toggle]")) return;
    quietMode = !quietMode;
    localStorage.setItem("ju-tools-quiet-mode", String(quietMode));
    applyQuietMode(quietMode);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === "ju-tools-quiet-mode") {
      quietMode = event.newValue === "true";
      applyQuietMode(quietMode);
    }
  });

  window.juToolsNotify = async (title, body) => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const quiet = localStorage.getItem("ju-tools-quiet-mode") === "true";
    const options = { body, silent: quiet, tag: `ju-tools-${title}` };
    const registration = quiet && navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (registration && registration.active) await registration.showNotification(title, { ...options, vibrate: [160, 80, 160] });
    else new Notification(title, options);
    if (quiet) {
      if (navigator.vibrate) navigator.vibrate([160, 80, 160]);
      const flash = document.createElement("div");
      flash.className = "ju-quiet-flash";
      flash.setAttribute("aria-hidden", "true");
      document.body.append(flash);
      window.setTimeout(() => flash.remove(), 600);
    }
  };
})();
