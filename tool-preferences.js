(() => {
  "use strict";

  const grid = document.querySelector(".tool-grid");
  if (!grid) return;

  const favoritesKey = "ju-tools-favorites";
  const pinnedKey = "ju-tools-pinned";
  const backupFormat = "ju-tools-backup";
  const status = document.createElement("p");
  status.className = "tool-preferences__status";
  status.setAttribute("role", "status");

  function readIds(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(value) || value.some((id) => typeof id !== "string")) {
        throw new TypeError(`${key} の保存形式が正しくありません。`);
      }
      return value;
    } catch (error) {
      console.error("ツール設定を読み込めませんでした。", error);
      status.textContent = `設定を読み込めませんでした: ${error.message || error}`;
      status.dataset.error = "true";
      return [];
    }
  }

  function toolId(link) {
    const app = new URL(link.href).searchParams.get("app");
    if (app) return app;
    const page = link.pathname.split("/").pop();
    return { "jucount.html": "count", "memo.html": "memo", "ju-reminder.html": "reminder" }[page] || page;
  }

  const wrappers = Array.from(grid.querySelectorAll(".tool-card")).map((link, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "tool-card-wrap";
    wrapper.dataset.toolId = toolId(link);
    wrapper.dataset.order = String(index);
    link.replaceWith(wrapper);
    wrapper.append(link);

    const actions = document.createElement("div");
    actions.className = "tool-card-tools";
    actions.innerHTML = `
      <button class="tool-card-tools__button" type="button" data-tool-action="favorite"></button>
      <button class="tool-card-tools__button" type="button" data-tool-action="pin"></button>`;
    wrapper.append(actions);
    actions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tool-action]");
      if (!button) return;
      const key = button.dataset.toolAction === "favorite" ? favoritesKey : pinnedKey;
      const ids = readIds(key);
      const id = wrapper.dataset.toolId;
      const updated = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
      localStorage.setItem(key, JSON.stringify(updated));
      render();
    });
    return wrapper;
  });

  const toolbar = document.createElement("section");
  toolbar.className = "tool-preferences";
  toolbar.setAttribute("aria-label", "ツール設定とデータ");
  toolbar.innerHTML = `
    <div class="tool-preferences__row">
      <div class="tool-preferences__filters" role="group" aria-label="ツールの絞り込み">
        <button class="tool-preferences__button is-active" type="button" data-filter="all" aria-pressed="true">すべて</button>
        <button class="tool-preferences__button" type="button" data-filter="favorites" aria-pressed="false">お気に入り</button>
        <button class="tool-preferences__button" type="button" data-filter="pinned" aria-pressed="false">ピン留め</button>
      </div>
      <div class="tool-preferences__backup">
        <button class="tool-preferences__button" type="button" data-export>データを書き出す</button>
        <label class="tool-preferences__button tool-preferences__file">データを読み込む
          <input type="file" accept="application/json,.json" data-import hidden>
        </label>
      </div>
    </div>
    <p class="tool-preferences__note">データはこのブラウザー内に保存されます。バックアップファイルは安全な場所に保管してください。</p>`;
  grid.before(toolbar);
  toolbar.append(status);

  let activeFilter = "all";

  function render() {
    const favorites = readIds(favoritesKey);
    const pinned = readIds(pinnedKey);
    wrappers
      .slice()
      .sort((a, b) => Number(pinned.includes(b.dataset.toolId)) - Number(pinned.includes(a.dataset.toolId)) || Number(a.dataset.order) - Number(b.dataset.order))
      .forEach((wrapper) => {
        const id = wrapper.dataset.toolId;
        const favorite = favorites.includes(id);
        const isPinned = pinned.includes(id);
        const favoriteButton = wrapper.querySelector('[data-tool-action="favorite"]');
        const pinButton = wrapper.querySelector('[data-tool-action="pin"]');
        favoriteButton.textContent = favorite ? "★ お気に入り済み" : "☆ お気に入り";
        favoriteButton.setAttribute("aria-pressed", String(favorite));
        pinButton.textContent = isPinned ? "📌 ピン留め済み" : "📌 ピン留め";
        pinButton.setAttribute("aria-pressed", String(isPinned));
        wrapper.hidden = activeFilter === "favorites" ? !favorite : activeFilter === "pinned" ? !isPinned : false;
        grid.append(wrapper);
      });
    toolbar.querySelectorAll("[data-filter]").forEach((button) => {
      const selected = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  toolbar.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-filter]");
    if (filterButton) {
      activeFilter = filterButton.dataset.filter;
      render();
    }
    if (event.target.closest("[data-export]")) exportBackup();
  });

  function exportBackup() {
    try {
      const data = {};
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith("ju-")) data[key] = localStorage.getItem(key);
      }
      const backup = { format: backupFormat, version: 1, exportedAt: new Date().toISOString(), data };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ju-tools-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = "バックアップを書き出しました。";
      status.dataset.error = "false";
    } catch (error) {
      console.error("バックアップを書き出せませんでした。", error);
      status.textContent = `書き出しに失敗しました: ${error.message || error}`;
      status.dataset.error = "true";
    }
  }

  function importBackup(text) {
    if (text.length > 20 * 1024 * 1024) throw new RangeError("バックアップファイルは20MB以下にしてください。");
    const backup = JSON.parse(text);
    if (!backup || backup.format !== backupFormat || backup.version !== 1 || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
      throw new TypeError("対応していないバックアップ形式です。");
    }
    const entries = Object.entries(backup.data);
    if (entries.length > 10000 || entries.some(([key, value]) => !/^ju-[a-z0-9-]+$/i.test(key) || typeof value !== "string")) {
      throw new TypeError("バックアップのデータ形式が正しくありません。");
    }
    const language = document.documentElement.lang;
    const confirmation = language === "en"
      ? "This will overwrite matching ju!tools data in this browser. Continue?"
      : language === "zh"
        ? "这将覆盖此浏览器中对应的 ju!tools 数据。是否继续？"
        : "このブラウザー内の対応するju!toolsデータを上書きします。続行しますか？";
    if (!window.confirm(confirmation)) return;

    const previous = new Map(entries.map(([key]) => [key, localStorage.getItem(key)]));
    try {
      entries.forEach(([key, value]) => localStorage.setItem(key, value));
    } catch (error) {
      previous.forEach((value, key) => {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      });
      throw error;
    }
    status.textContent = "バックアップを読み込みました。";
    status.dataset.error = "false";
    render();
  }

  toolbar.querySelector("[data-import]").addEventListener("change", (event) => {
    const fileInput = event.currentTarget;
    const [file] = fileInput.files;
    if (!file) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      try {
        importBackup(String(reader.result || ""));
      } catch (error) {
        console.error("バックアップを読み込めませんでした。", error);
        status.textContent = `読み込みに失敗しました: ${error.message || error}`;
        status.dataset.error = "true";
      } finally {
        fileInput.value = "";
      }
    });
    reader.addEventListener("error", () => {
      status.textContent = "バックアップファイルを読み込めませんでした。";
      status.dataset.error = "true";
    });
    reader.readAsText(file);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === favoritesKey || event.key === pinnedKey || event.key === null) render();
  });
  render();
})();
