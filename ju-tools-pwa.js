(() => {
  "use strict";

  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./ju-tools-sw.js")
      .catch((error) => console.error("オフライン機能を有効にできませんでした。", error));
  }, { once: true });
})();
