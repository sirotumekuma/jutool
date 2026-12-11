(() => {
  "use strict";

  const root = document.querySelector("#ju-app");
  if (!root) return;

  const keys = {
    countTasks: "ju-count-tasks",
    todoTasks: "ju-todo-items",
    completedHomework: "ju-hw-completed",
    cards: "ju-card-items",
    study: "ju-study-state",
    studySessions: "ju-study-sessions",
    board: "ju-board-text"
  };
  const tools = [
    { id: "study", name: "ju!study", description: "ポモドーロタイマーで集中と休憩を管理。" },
    { id: "card", name: "ju!card", description: "自分で作るフラッシュカードで復習。" },
    { id: "board", name: "ju!board", description: "文字を大きく表示して読み上げ。" },
    { id: "mirror", name: "ju!mirror", description: "カメラで自分を確認。映像は端末内だけで表示。" },
    { id: "qr", name: "ju!qr", description: "文字やURLからQRコードを端末内で作成。" },
    { id: "reminder", name: "ju!reminder", description: "予定・TODO・宿題を一つの一覧で管理。" }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  function newId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function readArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) throw new TypeError(`${key} の保存形式が正しくありません。`);
    return value;
  }

  function writeValue(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function showStatus(message, isError = false) {
    const status = root.querySelector("#ju-app-status");
    if (!status) return;
    status.textContent = message;
    status.dataset.error = String(isError);
  }

  function reportError(error) {
    console.error("ju!toolsの処理に失敗しました。", error);
    showStatus(`処理に失敗しました: ${error.message || error}`, true);
  }

  function safely(action) {
    try {
      action();
    } catch (error) {
      reportError(error);
    }
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function appHeader(name, description) {
    return `
      <a class="ju-app-back" href="index.html">← ju!tools</a>
      <header class="ju-app-heading">
        <div>
          <p class="ju-app-kicker">JU!TOOLS / SCHOOL LIFE</p>
          <h1>${escapeHtml(name)}</h1>
          <p>${escapeHtml(description)}</p>
        </div>
      </header>`;
  }

  function setPage(name, description, content) {
    document.title = `${name} - ju!tools`;
    root.innerHTML = `${appHeader(name, description)}${content}`;
  }

  function renderDashboard() {
    document.title = "ju!tools - 学校生活ツール";
    root.innerHTML = `
      <header class="ju-app-heading">
        <div>
          <p class="ju-app-kicker">JU!TOOLS / SCHOOL LIFE</p>
          <h1>ju!toolsのアプリ</h1>
          <p>使いたいツールを選んでください。データは原則この端末のブラウザーに保存されます。</p>
        </div>
      </header>
      <section class="ju-app-grid" aria-label="ju!toolsのアプリ">
        ${tools.map((tool) => `
          <a class="ju-app-link" href="${tool.id === "reminder" ? "ju-reminder.html" : `ju-tools.html?app=${tool.id}`}">
            <div><strong>${tool.name}</strong><small>${escapeHtml(tool.description)}</small></div>
            <span>ツールを開く ↗</span>
          </a>`).join("")}
      </section>`;
  }

  function renderStudy() {
    let studyState;
    let studyStateError = false;
    try {
      studyState = JSON.parse(localStorage.getItem(keys.study) || "null");
    } catch (error) {
      console.warn("学習タイマーの状態を読み込めませんでした。", error);
      studyStateError = true;
      studyState = null;
    }
    if (!studyState || !["focus", "break"].includes(studyState.phase)) {
      studyState = { phase: "focus", remaining: 25 * 60, running: false, endAt: 0, taskRef: "" };
    }
    studyState.remaining = Number.isFinite(studyState.remaining) ? Math.max(0, studyState.remaining) : 25 * 60;
    studyState.running = Boolean(studyState.running);
    studyState.endAt = Number(studyState.endAt) || 0;
    studyState.taskRef = typeof studyState.taskRef === "string" ? studyState.taskRef : "";

    let preferences = { focusMinutes: 25, breakMinutes: 5 };
    try {
      const saved = JSON.parse(localStorage.getItem("ju-study-preferences") || "null");
      if (saved && Number.isFinite(saved.focusMinutes) && Number.isFinite(saved.breakMinutes)) {
        preferences = {
          focusMinutes: Math.max(1, Math.min(180, saved.focusMinutes)),
          breakMinutes: Math.max(1, Math.min(60, saved.breakMinutes))
        };
      }
    } catch (error) {
      console.warn("学習タイマーの設定を読み込めませんでした。", error);
    }

    let taskChoices = [];
    let taskLoadError = false;
    try {
      const todos = readArray(keys.todoTasks).filter((task) => !task.done);
      const homework = readArray(keys.countTasks);
      taskChoices = [
        ...todos.map((task) => ({ value: `todo:${task.id}`, label: task.title })),
        ...homework.map((task) => ({ value: `hw:${task.id}`, label: task.name }))
      ].filter((task) => task.value && task.label);
    } catch (error) {
      console.warn("学習タイマーの関連タスクを読み込めませんでした。", error);
      taskLoadError = true;
    }

    setPage("ju!study", "ポモドーロタイマーで集中と休憩を切り替え、学習時間を記録します。", `
      <section class="ju-app-panel">
        <p id="study-mode" class="ju-timer-mode"></p>
        <div id="study-time" class="ju-timer" role="timer" aria-live="off">25:00</div>
        <div class="ju-form-grid">
          <label class="ju-form">集中時間（分）<input id="study-focus-minutes" type="number" min="1" max="180" value="${preferences.focusMinutes}"></label>
          <label class="ju-form">休憩時間（分）<input id="study-break-minutes" type="number" min="1" max="60" value="${preferences.breakMinutes}"></label>
        </div>
        <label class="ju-form ju-study-task">関連タスク
          <select id="study-task" class="ju-app-select">
            <option value="">タスクなし</option>
            ${taskChoices.map((task) => `<option value="${escapeHtml(task.value)}">${escapeHtml(task.label)}</option>`).join("")}
          </select>
        </label>
        <div class="ju-study-controls">
          <button id="study-start" class="ju-button ju-button--primary" type="button">開始</button>
          <button id="study-pause" class="ju-button" type="button">一時停止</button>
          <button id="study-reset" class="ju-button" type="button">リセット</button>
          <button id="study-skip" class="ju-button" type="button">休憩へ</button>
        </div>
        <div class="ju-actions">
          <button id="study-notification" class="ju-button" type="button">通知を有効化</button>
        </div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
        <p class="ju-app-footer-note">学習時間が終わると、次のフェーズに切り替わります。タスクを選ぶと完了セッションに関連付けられます。</p>
      </section>
      <section class="ju-app-panel">
        <h2>今日の完了セッション</h2>
        <p id="study-session-count" class="ju-app-note"></p>
        <ul id="study-session-list" class="ju-list"></ul>
      </section>`);

    const focusInput = root.querySelector("#study-focus-minutes");
    const breakInput = root.querySelector("#study-break-minutes");
    const taskSelect = root.querySelector("#study-task");
    if (taskChoices.some((task) => task.value === studyState.taskRef)) taskSelect.value = studyState.taskRef;
    let timerInterval;

    function phaseLength(phase) {
      const minutes = phase === "focus" ? Number(focusInput.value) : Number(breakInput.value);
      return Math.max(1, Math.min(phase === "focus" ? 180 : 60, minutes || (phase === "focus" ? 25 : 5))) * 60;
    }

    function saveStudyState() {
      studyState.taskRef = taskSelect.value;
      writeValue(keys.study, studyState);
      writeValue("ju-study-preferences", {
        focusMinutes: Number(focusInput.value),
        breakMinutes: Number(breakInput.value)
      });
    }

    function updateSessionCount() {
      const today = new Date();
      const sessions = readArray(keys.studySessions);
      const todaySessions = sessions.filter((session) => {
        const completedAt = new Date(session.completedAt);
        return Number.isFinite(completedAt.getTime())
          && completedAt.getFullYear() === today.getFullYear()
          && completedAt.getMonth() === today.getMonth()
          && completedAt.getDate() === today.getDate();
      });
      root.querySelector("#study-session-count").textContent = `${todaySessions.length} セッション`;
      root.querySelector("#study-session-list").innerHTML = todaySessions.length
        ? todaySessions.slice(-5).reverse().map((session) => `
          <li class="ju-list-item">
            <div class="ju-list-item__copy"><strong>${escapeHtml(session.taskLabel || "タスクなし")}</strong><small>${escapeHtml(new Date(session.completedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</small></div>
          </li>`).join("")
        : '<li class="ju-empty">今日はまだ完了セッションがありません。</li>';
    }

    function displayTimer() {
      const secondsLeft = studyState.running
        ? Math.max(0, Math.ceil((studyState.endAt - Date.now()) / 1000))
        : studyState.remaining;
      studyState.remaining = secondsLeft;
      const minutes = Math.floor(secondsLeft / 60);
      const seconds = secondsLeft % 60;
      root.querySelector("#study-time").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      root.querySelector("#study-mode").textContent = studyState.phase === "focus" ? "集中" : "休憩";
      root.querySelector("#study-skip").textContent = studyState.phase === "focus" ? "休憩へ" : "集中へ";
    }

    function notifyPhaseFinished(finishedPhase) {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification("ju!study", { body: finishedPhase === "focus" ? "集中時間が終わりました。休憩しましょう。" : "休憩が終わりました。次の学習を始めましょう。" });
        } catch (error) {
          reportError(error);
        }
      }
    }

    function finishPhase() {
      const finishedPhase = studyState.phase;
      if (finishedPhase === "focus") {
        const selected = taskChoices.find((task) => task.value === taskSelect.value);
        const sessions = readArray(keys.studySessions);
        sessions.push({
          id: newId(),
          completedAt: new Date().toISOString(),
          taskRef: taskSelect.value,
          taskLabel: selected ? selected.label : ""
        });
        writeValue(keys.studySessions, sessions);
        updateSessionCount();
      }
      studyState.phase = finishedPhase === "focus" ? "break" : "focus";
      studyState.remaining = phaseLength(studyState.phase);
      studyState.running = false;
      studyState.endAt = 0;
      saveStudyState();
      displayTimer();
      notifyPhaseFinished(finishedPhase);
      showStatus(finishedPhase === "focus" ? "集中時間が終わりました。休憩に切り替えます。" : "休憩が終わりました。次の集中を始めましょう。");
    }

    function tick() {
      if (!studyState.running) return;
      if (studyState.endAt <= Date.now()) {
        finishPhase();
        return;
      }
      displayTimer();
    }

    root.querySelector("#study-start").addEventListener("click", () => safely(() => {
      if (!studyState.running) {
        if (studyState.remaining <= 0) studyState.remaining = phaseLength(studyState.phase);
        studyState.endAt = Date.now() + studyState.remaining * 1000;
        studyState.running = true;
        saveStudyState();
        displayTimer();
      }
    }));
    root.querySelector("#study-pause").addEventListener("click", () => safely(() => {
      if (!studyState.running) return;
      studyState.remaining = Math.max(0, Math.ceil((studyState.endAt - Date.now()) / 1000));
      studyState.running = false;
      studyState.endAt = 0;
      saveStudyState();
      displayTimer();
    }));
    root.querySelector("#study-reset").addEventListener("click", () => safely(() => {
      studyState.phase = "focus";
      studyState.remaining = phaseLength("focus");
      studyState.running = false;
      studyState.endAt = 0;
      saveStudyState();
      displayTimer();
      showStatus("");
    }));
    root.querySelector("#study-skip").addEventListener("click", () => safely(() => {
      studyState.phase = studyState.phase === "focus" ? "break" : "focus";
      studyState.remaining = phaseLength(studyState.phase);
      studyState.running = false;
      studyState.endAt = 0;
      saveStudyState();
      displayTimer();
    }));
    [focusInput, breakInput].forEach((input) => input.addEventListener("change", () => safely(() => {
      const maximum = input === focusInput ? 180 : 60;
      input.value = String(Math.max(1, Math.min(maximum, Number(input.value) || 1)));
      if (!studyState.running) {
        studyState.remaining = phaseLength(studyState.phase);
        displayTimer();
      }
      saveStudyState();
    })));
    taskSelect.addEventListener("change", () => safely(saveStudyState));
    root.querySelector("#study-notification").addEventListener("click", async () => {
      if (typeof Notification === "undefined") {
        showStatus("このブラウザーは通知に対応していません。", true);
        return;
      }
      try {
        const permission = await Notification.requestPermission();
        showStatus(permission === "granted" ? "通知を有効にしました。" : "通知が許可されていません。ブラウザー設定を確認してください。", permission !== "granted");
      } catch (error) {
        reportError(error);
      }
    });

    updateSessionCount();
    displayTimer();
    if (studyStateError) showStatus("保存されたタイマーを読み込めません。リセットして再開してください。", true);
    else if (taskLoadError) showStatus("関連タスクを読み込めませんでした。", true);
    safely(tick);
    timerInterval = window.setInterval(() => safely(tick), 250);
    window.addEventListener("pagehide", () => window.clearInterval(timerInterval), { once: true });
  }

  function renderCards() {
    let cards = readArray(keys.cards);
    let currentCardId = "";
    let flipped = false;
    setPage("ju!card", "自分で作ったフラッシュカードで、覚えたい内容をくり返し復習できます。", `
      <section class="ju-app-panel">
        <h2>復習する</h2>
        <p id="card-counter" class="ju-card-counter"></p>
        <div id="card-face" class="ju-card-face" aria-live="polite"></div>
        <div class="ju-actions">
          <button id="card-flip" class="ju-button ju-button--primary" type="button">答えを見る</button>
          <button id="card-again" class="ju-button" type="button" hidden>もう一度</button>
          <button id="card-known" class="ju-button" type="button" hidden>覚えた</button>
        </div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>
      <section class="ju-app-panel">
        <h2>カードを追加</h2>
        <form id="card-form" class="ju-form">
          <label>問題<textarea id="card-front" maxlength="1000" required></textarea></label>
          <label>答え<textarea id="card-back" maxlength="1000" required></textarea></label>
          <button class="ju-button ju-button--primary" type="submit">カードを保存</button>
        </form>
      </section>
      <section class="ju-app-panel">
        <h2>保存済みカード</h2>
        <div class="ju-actions"><button id="card-export" class="ju-button" type="button">カードをJSONで保存</button></div>
        <ul id="card-list" class="ju-list"></ul>
      </section>`);

    const dueCards = () => cards.filter((card) => !card.dueAt || card.dueAt <= Date.now());
    function renderReview() {
      const due = dueCards();
      if (!due.some((card) => card.id === currentCardId)) currentCardId = due.length ? due[0].id : "";
      const card = due.find((item) => item.id === currentCardId);
      const face = root.querySelector("#card-face");
      root.querySelector("#card-counter").textContent = `${due.length} 枚`;
      if (!card) {
        face.textContent = "今日復習するカードはありません。カードを追加して学習を始めましょう。";
        face.classList.remove("is-answer");
        root.querySelector("#card-flip").hidden = true;
        root.querySelector("#card-again").hidden = true;
        root.querySelector("#card-known").hidden = true;
        return;
      }
      face.textContent = flipped ? card.back : card.front;
      face.classList.toggle("is-answer", flipped);
      root.querySelector("#card-flip").hidden = flipped;
      root.querySelector("#card-again").hidden = !flipped;
      root.querySelector("#card-known").hidden = !flipped;
    }
    function renderCardList() {
      const list = root.querySelector("#card-list");
      list.innerHTML = cards.length ? cards.map((card) => `
        <li class="ju-list-item">
          <div class="ju-list-item__copy"><strong>${escapeHtml(card.front)}</strong><small>${escapeHtml(card.back)}</small></div>
          <div class="ju-list-item__actions"><button class="ju-button ju-button--danger" type="button" data-delete-card="${escapeHtml(card.id)}">削除</button></div>
        </li>`).join("") : '<li class="ju-empty">保存されたカードはありません。</li>';
    }
    function saveCards() {
      writeValue(keys.cards, cards);
      renderCardList();
      renderReview();
    }
    root.querySelector("#card-form").addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        const front = root.querySelector("#card-front").value.trim();
        const back = root.querySelector("#card-back").value.trim();
        if (!front || !back) return;
        cards.push({ id: newId(), front, back, dueAt: 0, intervalDays: 1, reviews: 0 });
        saveCards();
        event.currentTarget.reset();
        showStatus("カードを保存しました。");
      });
    });
    root.querySelector("#card-flip").addEventListener("click", () => {
      flipped = true;
      renderReview();
    });
    root.querySelector("#card-again").addEventListener("click", () => safely(() => {
      const card = cards.find((item) => item.id === currentCardId);
      if (!card) return;
      card.dueAt = Date.now() + 10 * 60 * 1000;
      currentCardId = "";
      flipped = false;
      saveCards();
    }));
    root.querySelector("#card-known").addEventListener("click", () => safely(() => {
      const card = cards.find((item) => item.id === currentCardId);
      if (!card) return;
      card.reviews = (Number(card.reviews) || 0) + 1;
      card.intervalDays = Math.min(365, Math.max(1, (Number(card.intervalDays) || 1) * 2));
      card.dueAt = Date.now() + card.intervalDays * 24 * 60 * 60 * 1000;
      currentCardId = "";
      flipped = false;
      saveCards();
    }));
    root.querySelector("#card-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-delete-card]");
      if (!button) return;
      safely(() => {
        cards = cards.filter((card) => card.id !== button.dataset.deleteCard);
        saveCards();
      });
    });
    root.querySelector("#card-export").addEventListener("click", () => safely(() => {
      downloadFile("ju-card-backup.json", JSON.stringify(cards, null, 2), "application/json");
    }));
    renderCardList();
    renderReview();
  }

  function renderBoard() {
    let savedText = "";
    let savedTextError = false;
    try {
      savedText = localStorage.getItem(keys.board) || "";
    } catch (error) {
      console.warn("拡大表示の文章を読み込めませんでした。", error);
      savedTextError = true;
    }
    setPage("ju!board", "文字を大きく表示し、全画面表示や読み上げにも使えます。", `
      <section class="ju-app-panel">
        <label class="ju-form">表示する文字<textarea id="board-text" maxlength="5000" rows="5" placeholder="ここに表示したい文字を入力">${escapeHtml(savedText)}</textarea></label>
        <div class="ju-form-grid" style="margin-top:16px">
          <label class="ju-form">文字サイズ <output id="board-size-label">64px</output><input id="board-size" type="range" min="24" max="160" value="64"></label>
          <label class="ju-form">背景
            <select id="board-theme" class="ju-app-select">
              <option value="night">暗い</option><option value="paper">明るい</option><option value="amber">黄色</option>
            </select>
          </label>
        </div>
        <div class="ju-actions">
          <button id="board-fullscreen" class="ju-button ju-button--primary" type="button">全画面表示</button>
          <button id="board-speak" class="ju-button" type="button">読み上げ</button>
          <button id="board-copy" class="ju-button" type="button">コピー</button>
        </div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>
      <section id="board-preview" class="ju-board-preview" data-theme="night"></section>`);

    const input = root.querySelector("#board-text");
    const preview = root.querySelector("#board-preview");
    const size = root.querySelector("#board-size");
    const theme = root.querySelector("#board-theme");
    function updatePreview() {
      preview.textContent = input.value || "文字を入力すると、ここに大きく表示されます。";
      preview.style.fontSize = `${size.value}px`;
      preview.dataset.theme = theme.value;
      root.querySelector("#board-size-label").textContent = `${size.value}px`;
    }
    input.addEventListener("input", () => safely(() => {
      localStorage.setItem(keys.board, input.value);
      updatePreview();
    }));
    size.addEventListener("input", updatePreview);
    theme.addEventListener("change", updatePreview);
    root.querySelector("#board-fullscreen").addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await preview.requestFullscreen();
      } catch (error) {
        reportError(error);
      }
    });
    root.querySelector("#board-speak").addEventListener("click", () => {
      if (!("speechSynthesis" in window)) {
        showStatus("このブラウザーは読み上げに対応していません。", true);
        return;
      }
      if (!input.value.trim()) {
        showStatus("読み上げる文字を入力してください。", true);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(input.value);
      utterance.lang = document.documentElement.lang === "en" ? "en-US" : document.documentElement.lang === "zh" ? "zh-CN" : "ja-JP";
      window.speechSynthesis.speak(utterance);
      showStatus("");
    });
    root.querySelector("#board-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(input.value);
        showStatus("文字をコピーしました。");
      } catch (error) {
        reportError(error);
      }
    });
    updatePreview();
    if (savedTextError) showStatus("保存された文章を読み込めませんでした。", true);
  }

  function renderMirror() {
    setPage("ju!mirror", "インカメラなどの映像を端末内で確認します。映像や音声は保存・送信しません。", `
      <section id="mirror-view" class="ju-app-panel ju-mirror-view">
        <p class="ju-app-note">カメラは「起動」を押したときだけ使います。ブラウザーからカメラ利用の許可を求められます。</p>
        <div class="ju-mirror-frame"><video id="mirror-video" class="ju-mirror-video" autoplay muted playsinline aria-label="カメラのプレビュー"></video></div>
        <div class="ju-mirror-controls">
          <div class="ju-actions">
            <button id="mirror-start" class="ju-button ju-button--primary" type="button">カメラを起動</button>
            <button id="mirror-stop" class="ju-button" type="button" disabled>カメラを停止</button>
            <button id="mirror-dim" class="ju-button" type="button" aria-pressed="false">暗所チェック表示</button>
          </div>
          <div class="ju-form-grid" style="margin-top:16px">
            <label class="ju-form ju-inline-label"><input id="mirror-flip" type="checkbox" checked> 左右反転</label>
            <label class="ju-form">明るさ <output id="mirror-brightness-label">100%</output><input id="mirror-brightness" type="range" min="50" max="180" value="100"></label>
          </div>
        </div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>`);

    const video = root.querySelector("#mirror-video");
    const panel = root.querySelector("#mirror-view");
    const stopButton = root.querySelector("#mirror-stop");
    let stream = null;
    function stopCamera() {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      stream = null;
      video.srcObject = null;
      stopButton.disabled = true;
      showStatus("");
    }
    root.querySelector("#mirror-start").addEventListener("click", async () => {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
        showStatus("この環境ではカメラを利用できません。HTTPSまたはlocalhostで開いてください。", true);
        return;
      }
      try {
        stopCamera();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "user" } }, audio: false });
        video.srcObject = stream;
        stopButton.disabled = false;
        showStatus("カメラ映像はこの端末だけに表示されています。");
      } catch (error) {
        reportError(error);
      }
    });
    stopButton.addEventListener("click", stopCamera);
    root.querySelector("#mirror-flip").addEventListener("change", (event) => {
      video.style.transform = event.currentTarget.checked ? "scaleX(-1)" : "";
    });
    root.querySelector("#mirror-brightness").addEventListener("input", (event) => {
      const value = event.currentTarget.value;
      video.style.filter = `brightness(${value}%)`;
      root.querySelector("#mirror-brightness-label").textContent = `${value}%`;
    });
    root.querySelector("#mirror-dim").addEventListener("click", (event) => {
      const enabled = panel.classList.toggle("ju-mirror-view--dim");
      event.currentTarget.setAttribute("aria-pressed", String(enabled));
      document.body.classList.toggle("ju-mirror-dark-screen", enabled);
    });
    window.addEventListener("pagehide", () => {
      stopCamera();
      document.body.classList.remove("ju-mirror-dark-screen");
    }, { once: true });
  }

  function renderQr() {
    setPage("ju!qr", "文章やURLからQRコードを作成します。生成は端末内で行い、入力内容を外部へ送信しません。", `
      <section class="ju-app-panel">
        <form id="qr-form" class="ju-form">
          <label>QRにしたい内容<textarea id="qr-content" maxlength="2000" rows="4" required placeholder="URLや文字を入力"></textarea></label>
          <button class="ju-button ju-button--primary" type="submit">QRを作成</button>
        </form>
        <div id="qr-output" class="ju-qr-output" aria-label="作成したQRコード"></div>
        <div class="ju-actions"><button id="qr-download" class="ju-button" type="button" disabled>QRを保存（SVG）</button></div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
        <p class="ju-app-footer-note">入力内容とQRコードは外部サービスへ送られません。印刷・共有前に、読み取り可能か確認してください。</p>
      </section>`);

    let svg = "";
    const downloadButton = root.querySelector("#qr-download");
    root.querySelector("#qr-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const value = root.querySelector("#qr-content").value.trim();
      if (!value) {
        showStatus("QRにしたい内容を入力してください。", true);
        return;
      }
      if (typeof window.qrcode !== "function") {
        showStatus("QR生成ライブラリを読み込めませんでした。ページを再読み込みしてください。", true);
        return;
      }
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(value);
        qr.make();
        svg = qr.createSvgTag(7, 4);
        root.querySelector("#qr-output").innerHTML = svg;
        downloadButton.disabled = false;
        showStatus("QRコードを作成しました。");
      } catch (error) {
        console.error("QRコードを作成できませんでした。", error);
        root.querySelector("#qr-output").replaceChildren();
        downloadButton.disabled = true;
        showStatus("QRコードを作成できません。文字数を減らして再試行してください。", true);
      }
    });
    downloadButton.addEventListener("click", () => safely(() => {
      if (!svg) return;
      downloadFile("ju-qr.svg", svg, "image/svg+xml;charset=utf-8");
      showStatus("QRファイルを保存しました。");
    }));
  }

  function renderTodo() {
    let tasks = readArray(keys.todoTasks);
    setPage("ju!todo", "やることを整理し、提出日があるタスクはju!HWへ登録できます。", `
      <section class="ju-app-panel">
        <h2>タスクを追加</h2>
        <form id="todo-form" class="ju-form">
          <label>タスク名<input id="todo-title" type="text" maxlength="120" required></label>
          <div class="ju-form-grid">
            <label>期限（任意）<input id="todo-date" type="date"></label>
            <label>メモ（任意）<input id="todo-note" type="text" maxlength="300"></label>
          </div>
          <button class="ju-button ju-button--primary" type="submit">追加</button>
        </form>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>
      <section class="ju-app-panel">
        <h2>タスク一覧</h2>
        <ul id="todo-list" class="ju-list"></ul>
        <p class="ju-app-footer-note">提出日を設定して「ju!HWへ登録」を選ぶと、ju!countとju!reminderにも課題・予定として反映されます。</p>
      </section>`);

    function renderList() {
      const list = root.querySelector("#todo-list");
      const sorted = [...tasks].sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)) || String(a.dueDate || "9999").localeCompare(String(b.dueDate || "9999")));
      list.innerHTML = sorted.length ? sorted.map((task) => `
        <li class="ju-list-item">
          <div class="ju-list-item__copy">
            <strong>${escapeHtml(task.title)}${task.done ? " — 完了" : ""}</strong>
            <small>${task.dueDate ? `期限: ${escapeHtml(task.dueDate)}` : "期限なし"}${task.note ? ` · ${escapeHtml(task.note)}` : ""}</small>
          </div>
          <div class="ju-list-item__actions">
            ${!task.done ? `<button class="ju-button" type="button" data-todo-action="toggle" data-todo-id="${escapeHtml(task.id)}">完了</button>` : ""}
            ${!task.done && task.dueDate && !task.homeworkTaskId ? `<button class="ju-button" type="button" data-todo-action="homework" data-todo-id="${escapeHtml(task.id)}">ju!HWへ登録</button>` : ""}
            ${task.homeworkTaskId ? '<span class="ju-app-note">ju!HWに登録済み</span>' : ""}
            <button class="ju-button ju-button--danger" type="button" data-todo-action="delete" data-todo-id="${escapeHtml(task.id)}">削除</button>
          </div>
        </li>`).join("") : '<li class="ju-empty">タスクはありません。上のフォームから追加できます。</li>';
    }

    root.querySelector("#todo-form").addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        tasks.push({
          id: newId(),
          title: root.querySelector("#todo-title").value.trim(),
          dueDate: root.querySelector("#todo-date").value,
          note: root.querySelector("#todo-note").value.trim(),
          done: false,
          createdAt: new Date().toISOString()
        });
        writeValue(keys.todoTasks, tasks);
        renderList();
        event.currentTarget.reset();
        showStatus("タスクを追加しました。");
      });
    });
    root.querySelector("#todo-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-todo-action]");
      if (!button) return;
      safely(() => {
        const task = tasks.find((item) => item.id === button.dataset.todoId);
        if (!task) return;
        if (button.dataset.todoAction === "toggle") {
          task.done = true;
        } else if (button.dataset.todoAction === "homework") {
          if (!task.dueDate) {
            showStatus("ju!HWへ登録するには期限を設定してください。", true);
            return;
          }
          const homework = readArray(keys.countTasks);
          const existing = homework.find((item) => item.sourceTodoId === task.id);
          if (existing) {
            task.homeworkTaskId = existing.id;
          } else {
            const homeworkTask = { id: newId(), name: task.title, date: task.dueDate, details: task.note || "", sourceTodoId: task.id };
            homework.push(homeworkTask);
            writeValue(keys.countTasks, homework);
            task.homeworkTaskId = homeworkTask.id;
          }
          writeValue(keys.todoTasks, tasks);
          showStatus("ju!HWに登録しました。ju!countとju!reminderにも反映されます。");
        } else if (button.dataset.todoAction === "delete") {
          tasks = tasks.filter((item) => item.id !== task.id);
        }
        writeValue(keys.todoTasks, tasks);
        renderList();
      });
    });
    renderList();
  }

  function renderHomework() {
    let tasks = readArray(keys.countTasks);
    let completed = readArray(keys.completedHomework);
    setPage("ju!HW", "提出物を管理します。ju!countの課題とju!reminderの予定表に同期し、カレンダー用ICSも出力できます。", `
      <section class="ju-app-panel">
        <h2>課題を追加</h2>
        <form id="hw-form" class="ju-form">
          <label>課題名<input id="hw-name" type="text" maxlength="100" required></label>
          <div class="ju-form-grid">
            <label>提出日<input id="hw-date" type="date" required></label>
            <label>詳細（任意）<input id="hw-details" type="text" maxlength="500"></label>
          </div>
          <button class="ju-button ju-button--primary" type="submit">課題を追加</button>
        </form>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>
      <section class="ju-app-panel">
        <div class="ju-app-heading">
          <div><h2>未完了の課題</h2><p>ju!count・ju!reminderと共有されます。</p></div>
          <button id="hw-export-ics" class="ju-button" type="button">カレンダー用ICSを出力</button>
        </div>
        <ul id="hw-list" class="ju-list"></ul>
        <p class="ju-app-footer-note">ICSファイルはGoogle カレンダー、Appleカレンダー、Outlookなどに読み込めます。データは外部へ自動送信しません。</p>
      </section>
      <section class="ju-app-panel">
        <h2>完了した課題</h2>
        <ul id="hw-completed-list" class="ju-list"></ul>
      </section>`);

    function renderList() {
      const list = root.querySelector("#hw-list");
      list.innerHTML = tasks.length ? tasks.map((task) => `
        <li class="ju-list-item">
          <div class="ju-list-item__copy">
            <strong>${escapeHtml(task.name || "無題")}</strong>
            <small>提出日: ${escapeHtml(task.date || "未設定")}${task.details ? ` · ${escapeHtml(task.details)}` : ""}</small>
          </div>
          <div class="ju-list-item__actions">
            <button class="ju-button ju-button--primary" type="button" data-hw-action="complete" data-hw-id="${escapeHtml(task.id)}">完了にする</button>
            <button class="ju-button ju-button--danger" type="button" data-hw-action="delete" data-hw-id="${escapeHtml(task.id)}">削除</button>
          </div>
        </li>`).join("") : '<li class="ju-empty">課題はありません。上のフォームから追加できます。</li>';
      const completedList = root.querySelector("#hw-completed-list");
      completedList.innerHTML = completed.length ? completed.slice().reverse().map((task) => `
        <li class="ju-list-item"><div class="ju-list-item__copy"><strong>${escapeHtml(task.name || "無題")}</strong><small>完了: ${escapeHtml((task.completedAt || "").slice(0, 10))}</small></div></li>`).join("") : '<li class="ju-empty">完了した課題はありません。</li>';
    }

    root.querySelector("#hw-form").addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        tasks.push({
          id: newId(),
          name: root.querySelector("#hw-name").value.trim(),
          date: root.querySelector("#hw-date").value,
          details: root.querySelector("#hw-details").value.trim()
        });
        writeValue(keys.countTasks, tasks);
        renderList();
        event.currentTarget.reset();
        showStatus("課題を保存しました。ju!countとju!reminderにも反映されます。");
      });
    });
    root.querySelector("#hw-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-hw-action]");
      if (!button) return;
      safely(() => {
        const task = tasks.find((item) => item.id === button.dataset.hwId);
        if (!task) return;
        tasks = tasks.filter((item) => item.id !== task.id);
        if (button.dataset.hwAction === "complete") {
          completed.push({ ...task, completedAt: new Date().toISOString() });
          if (task.sourceTodoId) {
            const todos = readArray(keys.todoTasks);
            const todo = todos.find((item) => item.id === task.sourceTodoId);
            if (todo) {
              todo.done = true;
              writeValue(keys.todoTasks, todos);
            }
          }
          writeValue(keys.completedHomework, completed);
          showStatus("課題を完了にしました。");
        } else {
          if (task.sourceTodoId) {
            const todos = readArray(keys.todoTasks);
            const todo = todos.find((item) => item.id === task.sourceTodoId);
            if (todo) {
              todo.homeworkTaskId = "";
              writeValue(keys.todoTasks, todos);
            }
          }
          showStatus("課題を削除しました。");
        }
        writeValue(keys.countTasks, tasks);
        renderList();
      });
    });
    root.querySelector("#hw-export-ics").addEventListener("click", () => safely(() => {
      const eligible = tasks.filter((task) => /^\d{4}-\d{2}-\d{2}$/.test(task.date || ""));
      if (!eligible.length) {
        showStatus("提出日が設定された課題がありません。", true);
        return;
      }
      const escapeIcs = (value) => String(value || "")
        .replace(/\\/g, "\\\\")
        .replace(/\r?\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
      const foldIcsLine = (line) => {
        const segments = [];
        let current = "";
        let bytes = 0;
        for (const character of line) {
          const point = character.codePointAt(0);
          const size = point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4;
          if (bytes + size > 75) {
            segments.push(current);
            current = ` ${character}`;
            bytes = size + 1;
          } else {
            current += character;
            bytes += size;
          }
        }
        segments.push(current);
        return segments.join("\r\n");
      };
      const events = eligible.map((task) => {
        const start = task.date.replace(/-/g, "");
        const [year, month, day] = task.date.split("-").map(Number);
        const nextDay = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10).replace(/-/g, "");
        return [
          "BEGIN:VEVENT",
          `UID:${escapeIcs(task.id)}@ju-tools`,
          `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
          `DTSTART;VALUE=DATE:${start}`,
          `DTEND;VALUE=DATE:${nextDay}`,
          `SUMMARY:${escapeIcs(task.name)}`,
          task.details ? `DESCRIPTION:${escapeIcs(task.details)}` : "",
          "END:VEVENT"
        ].filter(Boolean).join("\r\n");
      });
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ju!tools//ju!HW//JA", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"]
        .join("\r\n")
        .split("\r\n")
        .map(foldIcsLine)
        .join("\r\n");
      downloadFile("ju-homework.ics", ics, "text/calendar;charset=utf-8");
      showStatus("ICSファイルを出力しました。");
    }));

    window.addEventListener("storage", (event) => {
      if (event.key !== keys.countTasks) return;
      safely(() => {
        tasks = readArray(keys.countTasks);
        renderList();
      });
    });
    renderList();
  }

  const app = new URLSearchParams(window.location.search).get("app");
  if (app === "reminder" || app === "todo" || app === "hw") {
    window.location.replace("ju-reminder.html");
    return;
  }
  const renderers = {
    study: renderStudy,
    card: renderCards,
    board: renderBoard,
    mirror: renderMirror,
    qr: renderQr,
    todo: renderTodo,
    hw: renderHomework
  };
  if (!app) {
    renderDashboard();
  } else if (renderers[app]) {
    try {
      renderers[app]();
    } catch (error) {
      console.error("ju!toolsを表示できませんでした。", error);
      root.innerHTML = `${appHeader("ju!tools", "保存データを読み込めませんでした。")}<section class="ju-app-panel"><p class="ju-app-status" data-error="true">データを読み込めませんでした: ${escapeHtml(error.message || error)}</p></section>`;
    }
  } else {
    renderDashboard();
  }
})();
