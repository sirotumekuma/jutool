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
    timetable: "ju-time-schedule",
    countSchedules: "ju-count-schedules",
    countMode: "ju-count-mode",
    attendance: "ju-attendance-records",
    testRecords: "ju-calc-tests",
    board: "ju-board-text"
  };
  const tools = [
    { id: "time", name: "ju!time", description: "曜日ごとの授業予定表を登録・管理。" },
    { id: "attendance", name: "ju!attendance", description: "出席を記録し、出席率と残り欠席回数を確認。" },
    { id: "calc", name: "ju!calc", description: "電卓、テスト分析、レポート作成を支援。" },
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

  function localDateValue(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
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

  function consumeSharedData(expectedType) {
    const prefix = "#ju-share=";
    if (!window.location.hash.startsWith(prefix)) return null;
    try {
      const payload = JSON.parse(decodeURIComponent(window.location.hash.slice(prefix.length)));
      if (!payload || payload.format !== "ju-tools-share" || payload.version !== 1 || payload.type !== expectedType) {
        throw new TypeError("共有リンクの形式が正しくありません。");
      }
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      return window.confirm("共有されたデータをこの端末に追加しますか？") ? payload.data : null;
    } catch (error) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      throw error;
    }
  }

  function createShareUrl(type, data) {
    const url = new URL(window.location.href);
    url.hash = `ju-share=${encodeURIComponent(JSON.stringify({ format: "ju-tools-share", version: 1, type, data }))}`;
    if (url.href.length > 6000) throw new RangeError("共有リンクが長すぎます。共有するデータを減らしてください。");
    return url.href;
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

  function renderTime() {
    let entries = readArray(keys.timetable);
    const sharedSchedule = consumeSharedData("schedule");
    if (sharedSchedule !== null) {
      if (!Array.isArray(sharedSchedule) || sharedSchedule.length > 100) throw new TypeError("共有された時間割の形式が正しくありません。");
      const incoming = sharedSchedule.map((entry) => ({
        id: newId(),
        day: Number(entry.day),
        subject: String(entry.subject || "").slice(0, 60),
        start: String(entry.start || ""),
        end: String(entry.end || ""),
        room: String(entry.room || "").slice(0, 60),
        items: String(entry.items || "").slice(0, 240)
      }));
      if (incoming.some((entry) => !Number.isInteger(entry.day) || entry.day < 0 || entry.day > 6
        || !entry.subject || !/^\d{2}:\d{2}$/.test(entry.start) || !/^\d{2}:\d{2}$/.test(entry.end) || entry.end <= entry.start)) {
        throw new TypeError("共有された時間割に不正な授業があります。");
      }
      const combined = [...entries, ...incoming];
      const hasConflict = combined.some((entry, index) => combined.slice(index + 1).some((other) =>
        entry.day === other.day && entry.start < other.end && entry.end > other.start));
      if (hasConflict) throw new TypeError("共有された時間割に既存の授業と重複する時間があります。既存データは変更されていません。");
      entries = combined;
      writeValue(keys.timetable, entries);
    }
    if (entries.some((entry) => !entry || typeof entry.id !== "string" || !Number.isInteger(entry.day) || entry.day < 0 || entry.day > 6
      || typeof entry.subject !== "string" || !/^\d{2}:\d{2}$/.test(entry.start || "") || !/^\d{2}:\d{2}$/.test(entry.end || ""))) {
      throw new TypeError("授業予定表の保存形式が正しくありません。");
    }

    setPage("ju!time", "曜日ごとの授業を登録し、時間割を見やすく管理します。", `
      <section class="ju-app-panel">
        <h2>授業を登録</h2>
        <form id="time-form" class="ju-form">
          <div class="ju-form-grid">
            <label>曜日<select id="time-day" class="ju-app-select">
              <option value="1">月曜日</option><option value="2">火曜日</option><option value="3">水曜日</option>
              <option value="4">木曜日</option><option value="5">金曜日</option><option value="6">土曜日</option><option value="0">日曜日</option>
            </select></label>
            <label>授業名<input id="time-subject" class="ju-app-input" type="text" maxlength="60" required placeholder="例：数学"></label>
            <label>ju!countの校時から選択<select id="time-count-period" class="ju-app-select">
              <option value="">校時表を選択して時刻を入力</option>
            </select></label>
            <label>開始時刻<input id="time-start" class="ju-app-input" type="time" list="time-start-options" required></label>
            <label>終了時刻<input id="time-end" class="ju-app-input" type="time" list="time-end-options" required></label>
            <datalist id="time-start-options"></datalist>
            <datalist id="time-end-options"></datalist>
            <label>教室・場所（任意）<input id="time-room" class="ju-app-input" type="text" maxlength="60" placeholder="例：3年1組"></label>
            <label>持ち物（任意）<input id="time-items" class="ju-app-input" type="text" maxlength="240" placeholder="例：教科書、ノート"></label>
          </div>
          <div class="ju-actions">
            <button id="time-submit" class="ju-button ju-button--primary" type="submit">授業を追加</button>
            <button id="time-cancel-edit" class="ju-button" type="button" hidden>編集をキャンセル</button>
          </div>
        </form>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
        <div class="ju-actions"><button id="time-share" class="ju-button" type="button">時間割の共有リンクを作成</button></div>
        <p class="ju-app-footer-note">予定表はこのブラウザー内に保存されます。</p>
      </section>
      <section id="time-live" class="ju-app-panel ju-time-live" aria-live="polite"></section>
      <div id="time-week-grid" class="ju-time-grid" aria-live="polite"></div>`);

    const form = root.querySelector("#time-form");
    const dayInput = root.querySelector("#time-day");
    const subjectInput = root.querySelector("#time-subject");
    const startInput = root.querySelector("#time-start");
    const endInput = root.querySelector("#time-end");
    const countPeriodInput = root.querySelector("#time-count-period");
    const startOptions = root.querySelector("#time-start-options");
    const endOptions = root.querySelector("#time-end-options");
    const roomInput = root.querySelector("#time-room");
    const itemsInput = root.querySelector("#time-items");
    const submitButton = root.querySelector("#time-submit");
    const cancelButton = root.querySelector("#time-cancel-edit");
    const weekGrid = root.querySelector("#time-week-grid");
    const weekdayNames = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
    let editingId = "";
    dayInput.value = String(new Date().getDay());

    function readCountSchedules() {
      const raw = localStorage.getItem(keys.countSchedules);
      if (!raw) {
        return {
          normal: [
            { name: "朝活動・学活", start: "08:15", end: "08:25" },
            { name: "1時間目", start: "08:40", end: "09:30" },
            { name: "2時間目", start: "09:40", end: "10:30" },
            { name: "3時間目", start: "10:40", end: "11:30" },
            { name: "4時間目", start: "11:40", end: "12:30" },
            { name: "給食準備・給食", start: "12:30", end: "13:05" },
            { name: "清掃", start: "13:10", end: "13:25" },
            { name: "昼休み", start: "13:25", end: "13:40", isBreak: true },
            { name: "5時間目", start: "13:45", end: "14:35" },
            { name: "6時間目", start: "14:45", end: "15:35" },
            { name: "学活", start: "15:40", end: "15:50" }
          ],
          short: [
            { name: "朝活動・学活", start: "08:15", end: "08:25" },
            { name: "1時間目", start: "08:40", end: "09:25" },
            { name: "2時間目", start: "09:35", end: "10:20" },
            { name: "3時間目", start: "10:30", end: "11:15" },
            { name: "4時間目", start: "11:25", end: "12:10" },
            { name: "給食準備・給食", start: "12:10", end: "12:45" },
            { name: "清掃", start: "12:50", end: "13:05" },
            { name: "昼休み", start: "13:05", end: "13:20", isBreak: true },
            { name: "5時間目", start: "13:25", end: "14:10" },
            { name: "6時間目", start: "14:20", end: "15:05" },
            { name: "学活", start: "15:10", end: "15:20" }
          ],
          test: [
            { name: "学活", start: "08:15", end: "08:25" },
            { name: "1時間目（テスト）", start: "08:30", end: "09:20" },
            { name: "2時間目（テスト）", start: "09:35", end: "10:25" },
            { name: "3時間目（テスト）", start: "10:40", end: "11:30" },
            { name: "4時間目（テスト）", start: "11:45", end: "12:35" },
            { name: "給食準備・給食", start: "12:35", end: "13:10" },
            { name: "清掃", start: "13:15", end: "13:30" },
            { name: "昼休み", start: "13:30", end: "13:40", isBreak: true },
            { name: "5時間目", start: "13:45", end: "14:35" },
            { name: "6時間目", start: "14:45", end: "15:35" },
            { name: "学活", start: "15:40", end: "15:50" }
          ]
        };
      }
      try {
        const schedules = JSON.parse(raw);
        if (!schedules || typeof schedules !== "object") return null;
        return schedules;
      } catch (error) {
        console.warn("ju!countの校時表を読み込めませんでした。", error);
        return null;
      }
    }

    function renderCountPeriodOptions() {
      const schedules = readCountSchedules();
      const labels = { normal: "通常校時", short: "短縮校時", test: "テスト校時" };
      const starts = new Set();
      const ends = new Set();
      countPeriodInput.innerHTML = '<option value="">校時表を選択して時刻を入力</option>';

      if (!schedules) {
        countPeriodInput.disabled = true;
        countPeriodInput.closest("label").append(document.createTextNode("（ju!countで校時表を設定してください）"));
        startOptions.innerHTML = "";
        endOptions.innerHTML = "";
        return;
      }

      countPeriodInput.disabled = false;
      ["normal", "short", "test"].forEach((mode) => {
        if (!Array.isArray(schedules[mode]) || schedules[mode].length === 0) return;
        const group = document.createElement("optgroup");
        group.label = labels[mode];
        schedules[mode].forEach((period, index) => {
          if (!period || !period.start || !period.end) return;
          starts.add(period.start);
          ends.add(period.end);
          const option = document.createElement("option");
          option.value = `${mode}:${index}`;
          option.textContent = `${period.name}（${period.start}–${period.end}）`;
          group.append(option);
        });
        if (group.children.length) countPeriodInput.append(group);
      });
      startOptions.innerHTML = Array.from(starts).sort().map((time) =>
        `<option value="${escapeHtml(time)}"></option>`).join("");
      endOptions.innerHTML = Array.from(ends).sort().map((time) =>
        `<option value="${escapeHtml(time)}"></option>`).join("");
    }

    countPeriodInput.addEventListener("change", () => {
      const schedules = readCountSchedules();
      if (!countPeriodInput.value || !schedules) return;
      const separator = countPeriodInput.value.indexOf(":");
      const mode = countPeriodInput.value.slice(0, separator);
      const index = Number(countPeriodInput.value.slice(separator + 1));
      const period = schedules[mode]?.[index];
      if (!period) return;
      startInput.value = period.start;
      endInput.value = period.end;
      subjectInput.value = subjectInput.value || (period.isBreak ? "" : period.name === "無題" ? "" : period.name);
      showStatus("ju!countの校時を時刻に反映しました。");
    });

    renderCountPeriodOptions();

    function renderWeek() {
      const today = new Date().getDay();
      weekGrid.innerHTML = weekdayNames.map((name, day) => {
        const lessons = entries.filter((entry) => entry.day === day).sort((a, b) => a.start.localeCompare(b.start));
        const lessonList = lessons.length
          ? `<ol class="ju-time-list">${lessons.map((entry) => `
            <li class="ju-time-slot">
              <time>${escapeHtml(entry.start)}–${escapeHtml(entry.end)}</time>
              <div class="ju-time-slot__copy"><strong>${escapeHtml(entry.subject)}</strong>${entry.room ? `<small>教室: ${escapeHtml(entry.room)}</small>` : ""}${entry.items ? `<small>持ち物: ${escapeHtml(entry.items)}</small>` : ""}</div>
              <div class="ju-time-slot__actions">
                <button class="ju-button" type="button" data-time-action="edit" data-entry-id="${escapeHtml(entry.id)}">編集</button>
                <button class="ju-button ju-button--danger" type="button" data-time-action="delete" data-entry-id="${escapeHtml(entry.id)}">削除</button>
              </div>
            </li>`).join("")}</ol>`
          : '<p class="ju-empty">授業はまだ登録されていません。</p>';
        return `<section class="ju-app-panel ju-time-day${day === today ? " is-today" : ""}"><div class="ju-time-day__heading"><h2>${name}</h2><span>${lessons.length}件</span></div>${lessonList}</section>`;
      }).join("");
      renderLiveLesson();
    }

    function renderLiveLesson() {
      const now = new Date();
      const dayLessons = entries.filter((entry) => entry.day === now.getDay()).sort((a, b) => a.start.localeCompare(b.start));
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const current = dayLessons.find((entry) => {
        const [startHour, startMinute] = entry.start.split(":").map(Number);
        const [endHour, endMinute] = entry.end.split(":").map(Number);
        return currentMinutes >= startHour * 60 + startMinute && currentMinutes < endHour * 60 + endMinute;
      });
      const next = dayLessons.find((entry) => Number(entry.start.slice(0, 2)) * 60 + Number(entry.start.slice(3)) > currentMinutes);
      const live = root.querySelector("#time-live");
      if (current) {
        const [endHour, endMinute] = current.end.split(":").map(Number);
        const remaining = Math.max(0, (endHour * 60 + endMinute) * 60 - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()));
        live.innerHTML = `<p class="ju-app-kicker">NOW / 授業中</p><h2>${escapeHtml(current.subject)}</h2><p>${escapeHtml(current.start)}–${escapeHtml(current.end)}${current.room ? ` · ${escapeHtml(current.room)}` : ""}</p><strong class="ju-time-remaining">終了まで ${Math.floor(remaining / 60)}分${remaining % 60}秒</strong>${current.items ? `<p>持ち物: ${escapeHtml(current.items)}</p>` : ""}`;
      } else if (next) {
        const [startHour, startMinute] = next.start.split(":").map(Number);
        const seconds = Math.max(0, startHour * 3600 + startMinute * 60 - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()));
        live.innerHTML = `<p class="ju-app-kicker">NEXT / 次の授業</p><h2>${escapeHtml(next.subject)}</h2><p>${escapeHtml(next.start)}開始${next.room ? ` · ${escapeHtml(next.room)}` : ""}</p><strong class="ju-time-remaining">開始まで ${Math.floor(seconds / 60)}分${seconds % 60}秒</strong>${next.items ? `<p>持ち物: ${escapeHtml(next.items)}</p>` : ""}`;
      } else {
        live.innerHTML = `<p class="ju-app-kicker">TODAY / 今日の授業</p><h2>${dayLessons.length ? "今日の授業は終了しました" : "今日の授業はありません"}</h2><p>ju!timeの時間割に基づいて表示しています。</p>`;
      }
    }

    function resetForm() {
      form.reset();
      dayInput.value = String(new Date().getDay());
      editingId = "";
      submitButton.textContent = "授業を追加";
      cancelButton.hidden = true;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        const lesson = {
          day: Number(dayInput.value),
          subject: subjectInput.value.trim(),
          start: startInput.value,
          end: endInput.value,
          room: roomInput.value.trim(),
          items: itemsInput.value.trim()
        };
        if (!lesson.subject || !lesson.start || !lesson.end || lesson.end <= lesson.start) {
          showStatus("授業名と時刻を確認してください。終了時刻は開始時刻より後にしてください。", true);
          return;
        }
        const conflict = entries.some((entry) => entry.id !== editingId && entry.day === lesson.day
          && lesson.start < entry.end && lesson.end > entry.start);
        if (conflict) {
          showStatus("同じ曜日の授業時間が重なっています。", true);
          return;
        }
        if (editingId) {
          const index = entries.findIndex((entry) => entry.id === editingId);
          if (index < 0) throw new Error("編集する授業が見つかりません。");
          entries[index] = { ...entries[index], ...lesson };
          showStatus("授業を更新しました。");
        } else {
          entries.push({ id: newId(), ...lesson });
          showStatus("授業を登録しました。");
        }
        writeValue(keys.timetable, entries);
        resetForm();
        renderWeek();
      });
    });

    cancelButton.addEventListener("click", resetForm);
    weekGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-time-action]");
      if (!button) return;
      safely(() => {
        const entry = entries.find((item) => item.id === button.dataset.entryId);
        if (!entry) throw new Error("授業が見つかりません。");
        if (button.dataset.timeAction === "delete") {
          entries = entries.filter((item) => item.id !== entry.id);
          writeValue(keys.timetable, entries);
          showStatus("授業を削除しました。");
          renderWeek();
          return;
        }
        editingId = entry.id;
        dayInput.value = String(entry.day);
        subjectInput.value = entry.subject;
        startInput.value = entry.start;
        endInput.value = entry.end;
        roomInput.value = entry.room || "";
        itemsInput.value = entry.items || "";
        submitButton.textContent = "変更を保存";
        cancelButton.hidden = false;
        subjectInput.focus();
      });
    });

    window.addEventListener("storage", (event) => {
      if (event.key !== keys.timetable && event.key !== keys.countSchedules && event.key !== keys.countMode) return;
      safely(() => {
        if (event.key === keys.timetable) entries = readArray(keys.timetable);
        if (event.key === keys.countSchedules || event.key === keys.countMode) renderCountPeriodOptions();
        renderWeek();
      });
    });
    root.querySelector("#time-share").addEventListener("click", async () => {
      try {
        const link = createShareUrl("schedule", entries.map(({ day, subject, start, end, room, items }) => ({ day, subject, start, end, room, items })));
        if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(link);
        else window.prompt("共有リンクをコピーしてください。", link);
        showStatus("時間割の共有リンクを作成しました。受け取った人がリンクを開くと、時間割を自分の端末に追加できます。");
      } catch (error) {
        reportError(error);
      }
    });
    renderWeek();
    window.setInterval(renderLiveLesson, 1000);
  }

  function renderAttendance() {
    let records = readArray(keys.attendance);
    const today = localDateValue();
    setPage("ju!attendance", "出席をワンタップで記録し、出席率と残り欠席回数を確認します。", `
      <section class="ju-app-panel">
        <h2>科目を登録</h2>
        <form id="attendance-form" class="ju-form">
          <div class="ju-form-grid">
            <label>科目名<input id="attendance-subject" type="text" maxlength="60" required placeholder="例：英語"></label>
            <label>全授業回数<input id="attendance-total" type="number" min="1" max="300" value="30" required></label>
            <label>必要出席率（%）<input id="attendance-required" type="number" min="1" max="100" value="80" required></label>
          </div>
          <button class="ju-button ju-button--primary" type="submit">科目を追加</button>
        </form>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
        <p class="ju-app-footer-note">必要出席率は学校・科目の規則に合わせて設定してください。記録は端末内に保存されます。</p>
      </section>
      <div id="attendance-list" class="ju-attendance-list"></div>`);

    const list = root.querySelector("#attendance-list");
    function renderList() {
      list.innerHTML = records.length ? records.map((record) => {
        const history = Array.isArray(record.history) ? record.history : [];
        const attended = history.filter((entry) => entry.status === "present").length;
        const absent = history.filter((entry) => entry.status === "absent").length;
        const total = Number(record.totalClasses);
        const required = Number(record.requiredRate);
        const rate = attended + absent ? Math.round(attended / (attended + absent) * 100) : 0;
        const allowedAbsences = Math.max(0, total - Math.ceil(total * required / 100));
        const remaining = Math.max(0, allowedAbsences - absent);
        const todayRecord = history.find((entry) => entry.date === today);
        return `<article class="ju-app-panel ju-attendance-card" data-attendance-id="${escapeHtml(record.id)}">
          <div class="ju-time-day__heading"><h2>${escapeHtml(record.subject)}</h2><button class="ju-button ju-button--danger" data-attendance-action="delete" type="button">科目を削除</button></div>
          <p>出席率 <strong>${rate}%</strong> · 出席 ${attended}回 / 欠席 ${absent}回 · あと <strong>${remaining}回</strong> 休めます</p>
          <p class="ju-app-note">全${escapeHtml(total)}回 · 必要出席率 ${escapeHtml(required)}% · 許容欠席 ${allowedAbsences}回 · 今日 ${todayRecord ? todayRecord.status === "present" ? "出席済み" : "欠席で記録済み" : "未記録"}</p>
          <div class="ju-actions"><button class="ju-button ju-button--primary" data-attendance-action="present" type="button" ${todayRecord ? "disabled" : ""}>今日の出席を記録</button><button class="ju-button" data-attendance-action="absent" type="button" ${todayRecord ? "disabled" : ""}>今日の欠席を記録</button></div>
        </article>`;
      }).join("") : '<section class="ju-app-panel"><p class="ju-empty">科目を登録すると、出席率と残り欠席回数を確認できます。</p></section>';
    }

    root.querySelector("#attendance-form").addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        const subject = root.querySelector("#attendance-subject").value.trim();
        const totalClasses = Number(root.querySelector("#attendance-total").value);
        const requiredRate = Number(root.querySelector("#attendance-required").value);
        if (!subject || !Number.isInteger(totalClasses) || totalClasses < 1 || totalClasses > 300
          || !Number.isFinite(requiredRate) || requiredRate < 1 || requiredRate > 100) {
          throw new TypeError("科目名・授業回数・必要出席率を確認してください。");
        }
        records.push({ id: newId(), subject, totalClasses, requiredRate, history: [] });
        writeValue(keys.attendance, records);
        event.currentTarget.reset();
        root.querySelector("#attendance-total").value = "30";
        root.querySelector("#attendance-required").value = "80";
        showStatus("科目を追加しました。");
        renderList();
      });
    });

    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-attendance-action]");
      if (!button) return;
      safely(() => {
        const card = button.closest("[data-attendance-id]");
        const record = records.find((item) => item.id === card.dataset.attendanceId);
        if (!record) return;
        if (button.dataset.attendanceAction === "delete") {
          if (!window.confirm(`${record.subject}の記録を削除しますか？`)) return;
          records = records.filter((item) => item.id !== record.id);
        } else {
          if (!Array.isArray(record.history)) record.history = [];
          if (record.history.some((entry) => entry.date === today)) {
            showStatus("今日はすでに記録されています。", true);
            return;
          }
          if (record.history.length >= Number(record.totalClasses)) {
            showStatus("設定した全授業回数分の記録が済んでいます。", true);
            return;
          }
          record.history.push({ date: today, status: button.dataset.attendanceAction });
        }
        writeValue(keys.attendance, records);
        renderList();
      });
    });
    renderList();
  }

  function renderCalc() {
    let records = readArray(keys.testRecords);
    if (records.some((record) => !record || typeof record.id !== "string" || typeof record.subject !== "string"
      || !Number.isFinite(record.score) || !Number.isFinite(record.maxScore) || record.maxScore <= 0
      || record.score < 0 || record.score > record.maxScore || !/^\d{4}-\d{2}-\d{2}$/.test(record.date || ""))) {
      throw new TypeError("テスト記録の保存形式が正しくありません。");
    }

    setPage("ju!calc", "計算、テストの振り返り、レポート作成をまとめて支援します。", `
      <section class="ju-app-panel">
        <h2>電卓</h2>
        <output id="calc-display" class="ju-calc-display" aria-live="polite">0</output>
        <div id="calc-keypad" class="ju-calc-keypad" aria-label="電卓">
          <button type="button" class="ju-button" data-calc-key="C">C</button>
          <button type="button" class="ju-button" data-calc-key="(">(</button>
          <button type="button" class="ju-button" data-calc-key=")">)</button>
          <button type="button" class="ju-button" data-calc-key="DEL" aria-label="一文字削除">⌫</button>
          <button type="button" class="ju-button" data-calc-key="7">7</button>
          <button type="button" class="ju-button" data-calc-key="8">8</button>
          <button type="button" class="ju-button" data-calc-key="9">9</button>
          <button type="button" class="ju-button" data-calc-key="÷">÷</button>
          <button type="button" class="ju-button" data-calc-key="4">4</button>
          <button type="button" class="ju-button" data-calc-key="5">5</button>
          <button type="button" class="ju-button" data-calc-key="6">6</button>
          <button type="button" class="ju-button" data-calc-key="×">×</button>
          <button type="button" class="ju-button" data-calc-key="1">1</button>
          <button type="button" class="ju-button" data-calc-key="2">2</button>
          <button type="button" class="ju-button" data-calc-key="3">3</button>
          <button type="button" class="ju-button" data-calc-key="-">−</button>
          <button type="button" class="ju-button" data-calc-key="0">0</button>
          <button type="button" class="ju-button" data-calc-key=".">.</button>
          <button type="button" class="ju-button" data-calc-key="%">%</button>
          <button type="button" class="ju-button" data-calc-key="+">+</button>
          <button type="button" class="ju-button ju-button--primary ju-calc-equals" data-calc-key="=">=</button>
        </div>
        <p id="ju-app-status" class="ju-app-status" role="status"></p>
      </section>
      <section class="ju-app-panel">
        <h2>テストの記録</h2>
        <form id="test-form" class="ju-form">
          <div class="ju-form-grid">
            <label>教科・テスト名<input id="test-subject" class="ju-app-input" type="text" maxlength="80" required placeholder="例：数学 中間テスト"></label>
            <label>実施日<input id="test-date" class="ju-app-input" type="date" required></label>
            <label>得点<input id="test-score" class="ju-app-input" type="number" min="0" step="any" required></label>
            <label>満点<input id="test-max-score" class="ju-app-input" type="number" min="0.01" step="any" value="100" required></label>
          </div>
          <div class="ju-actions"><button class="ju-button ju-button--primary" type="submit">テストを記録</button></div>
        </form>
        <ul id="test-record-list" class="ju-list"></ul>
      </section>
      <section class="ju-app-panel">
        <h2>テストの分析</h2>
        <div id="test-analysis" class="ju-test-analysis"></div>
      </section>
      <section class="ju-app-panel">
        <h2>割り勘計算</h2>
        <div class="ju-form-grid">
          <label class="ju-form">合計金額（円）<input id="split-amount" class="ju-app-input" type="number" min="0" step="1" value="0"></label>
          <label class="ju-form">人数<input id="split-people" class="ju-app-input" type="number" min="1" max="1000" step="1" value="1"></label>
          <label class="ju-form">チップ・追加料金（%）<input id="split-tip" class="ju-app-input" type="number" min="0" max="100" step="0.1" value="0"></label>
        </div>
        <div class="ju-actions"><button id="split-calculate" class="ju-button ju-button--primary" type="button">計算する</button></div>
        <div id="split-result" class="ju-split-result" aria-live="polite"></div>
      </section>
      <section class="ju-app-panel">
        <h2>レポート文字数・原稿用紙表示</h2>
        <label class="ju-form">レポート本文<textarea id="report-text" class="ju-app-input ju-report-text" maxlength="10000" placeholder="ここにレポート本文を入力"></textarea></label>
        <div class="ju-report-stats">
          <div><span>文字数</span><strong id="report-count">0</strong></div>
          <div><span>空白を除く</span><strong id="report-compact-count">0</strong></div>
          <div><span>行数</span><strong id="report-line-count">0</strong></div>
          <div><span>原稿用紙（400字）</span><strong id="report-page-count">0枚</strong></div>
        </div>
        <div class="ju-report-reading">
          <label class="ju-form">読み上げ速度
            <select id="report-reading-rate" class="ju-app-select">
              <option value="300">ゆっくり（300字/分）</option>
              <option value="400" selected>標準（400字/分）</option>
              <option value="500">速め（500字/分）</option>
            </select>
          </label>
          <p>読み上げ目安: <strong id="report-reading-time">0分</strong></p>
        </div>
        <div class="ju-manuscript-heading">
          <h3>原稿用紙プレビュー</h3>
          <div class="ju-manuscript-pages">
            <button id="manuscript-prev" class="ju-button" type="button" aria-label="前のページ">前へ</button>
            <output id="manuscript-page-number">0 / 0</output>
            <button id="manuscript-next" class="ju-button" type="button" aria-label="次のページ">次へ</button>
          </div>
        </div>
        <div id="manuscript-sheet" class="ju-manuscript-sheet" aria-label="原稿用紙プレビュー"></div>
      </section>`);

    const display = root.querySelector("#calc-display");
    const keypad = root.querySelector("#calc-keypad");
    let expression = "";
    let justCalculated = false;

    function showExpression() {
      display.textContent = expression || "0";
    }

    function evaluateExpression(source) {
      const normalized = source.replace(/×/g, "*").replace(/÷/g, "/");
      const tokens = normalized.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/%]/g) || [];
      if (!tokens.length || tokens.join("") !== normalized) throw new Error("計算式を確認してください。");
      let position = 0;
      function parsePrimary() {
        const token = tokens[position];
        if (token === "+" || token === "-") {
          position += 1;
          const value = parsePrimary();
          return token === "-" ? -value : value;
        }
        if (token === "(") {
          position += 1;
          const value = parseSum();
          if (tokens[position] !== ")") throw new Error("括弧の対応を確認してください。");
          position += 1;
          return value;
        }
        if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) throw new Error("計算式を確認してください。");
        position += 1;
        return Number(token);
      }
      function parseProduct() {
        let value = parsePrimary();
        while (["*", "/", "%"].includes(tokens[position])) {
          const operator = tokens[position];
          position += 1;
          const right = parsePrimary();
          if ((operator === "/" || operator === "%") && right === 0) throw new Error("0では割れません。");
          value = operator === "*" ? value * right : operator === "/" ? value / right : value % right;
        }
        return value;
      }
      function parseSum() {
        let value = parseProduct();
        while (tokens[position] === "+" || tokens[position] === "-") {
          const operator = tokens[position];
          position += 1;
          const right = parseProduct();
          value = operator === "+" ? value + right : value - right;
        }
        return value;
      }
      const result = parseSum();
      if (position !== tokens.length || !Number.isFinite(result)) throw new Error("計算式を確認してください。");
      const rounded = Number(result.toPrecision(12));
      return String(Object.is(rounded, -0) ? 0 : rounded);
    }

    keypad.addEventListener("click", (event) => {
      const button = event.target.closest("[data-calc-key]");
      if (!button) return;
      const key = button.dataset.calcKey;
      if (key === "C") {
        expression = "";
        justCalculated = false;
        showStatus("");
      } else if (key === "DEL") {
        if (justCalculated) expression = "";
        else expression = expression.slice(0, -1);
        justCalculated = false;
      } else if (key === "=") {
        try {
          expression = evaluateExpression(expression);
          justCalculated = true;
          showStatus("");
        } catch (error) {
          showStatus(error.message, true);
        }
      } else {
        if (justCalculated && /^[0-9.]$/.test(key)) expression = "";
        justCalculated = false;
        const last = expression.slice(-1);
        const isOperator = (value) => ["+", "-", "×", "÷", "%"].includes(value);
        if (/^[0-9]$/.test(key)) {
          expression += last === ")" ? `×${key}` : key;
        } else if (key === ".") {
          const number = expression.split(/[+\-×÷()%]/).pop();
          if (!number.includes(".")) expression += number ? "." : "0.";
        } else if (isOperator(key)) {
          if (!expression && key !== "-") return;
          if (isOperator(last)) {
            if (key === "-" && last !== "-") expression += key;
            else expression = expression.slice(0, -1) + key;
          } else if (last !== "(" && last !== ".") {
            expression += key;
          }
        } else if (key === "(") {
          expression += /[\d)]$/.test(last) ? "×(" : "(";
        } else if (key === ")" && (expression.match(/\(/g) || []).length > (expression.match(/\)/g) || []).length
          && /[\d)]$/.test(last)) {
          expression += ")";
        }
      }
      showExpression();
    });

    const testForm = root.querySelector("#test-form");
    const testSubject = root.querySelector("#test-subject");
    const testDate = root.querySelector("#test-date");
    const testScore = root.querySelector("#test-score");
    const testMaxScore = root.querySelector("#test-max-score");
    const testList = root.querySelector("#test-record-list");
    const analysis = root.querySelector("#test-analysis");
    testDate.value = localDateValue();

    function renderTestRecords() {
      const sorted = records.slice().sort((a, b) => b.date.localeCompare(a.date) || a.subject.localeCompare(b.subject));
      testList.innerHTML = sorted.length ? sorted.map((record) => {
        const percentage = (record.score / record.maxScore) * 100;
        return `<li class="ju-list-item">
          <div class="ju-list-item__copy"><strong>${escapeHtml(record.subject)}</strong><small>${escapeHtml(record.date)} · ${record.score}/${record.maxScore}点（${percentage.toFixed(1)}%）</small></div>
          <div class="ju-list-item__actions"><button class="ju-button ju-button--danger" type="button" data-test-delete="${escapeHtml(record.id)}">削除</button></div>
        </li>`;
      }).join("") : '<li class="ju-empty">テスト記録はまだありません。</li>';

      if (!records.length) {
        analysis.innerHTML = '<p class="ju-empty">テストを記録すると、平均や教科ごとの結果を確認できます。</p>';
        return;
      }
      const percentages = records.map((record) => (record.score / record.maxScore) * 100);
      const average = percentages.reduce((total, value) => total + value, 0) / percentages.length;
      const best = Math.max(...percentages);
      const bySubject = new Map();
      records.forEach((record) => {
        const value = (record.score / record.maxScore) * 100;
        const current = bySubject.get(record.subject) || { total: 0, count: 0 };
        current.total += value;
        current.count += 1;
        bySubject.set(record.subject, current);
      });
      analysis.innerHTML = `
        <div class="ju-report-stats ju-test-summary">
          <div><span>記録件数</span><strong>${records.length}件</strong></div>
          <div><span>平均得点率</span><strong>${average.toFixed(1)}%</strong></div>
          <div><span>最高得点率</span><strong>${best.toFixed(1)}%</strong></div>
        </div>
        <h3>教科別平均</h3>
        <ul class="ju-test-subjects">${Array.from(bySubject.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([subject, result]) => {
          const score = result.total / result.count;
          return `<li><div><strong>${escapeHtml(subject)}</strong><span>${score.toFixed(1)}% · ${result.count}件</span></div><div class="ju-test-bar"><span style="width:${Math.max(0, Math.min(100, score))}%"></span></div></li>`;
        }).join("")}</ul>`;
    }

    testForm.addEventListener("submit", (event) => {
      event.preventDefault();
      safely(() => {
        const score = Number(testScore.value);
        const maxScore = Number(testMaxScore.value);
        if (!Number.isFinite(score) || !Number.isFinite(maxScore) || score < 0 || maxScore <= 0 || score > maxScore) {
          showStatus("得点は0以上、満点以下で入力してください。", true);
          return;
        }
        records.push({
          id: newId(),
          subject: testSubject.value.trim(),
          date: testDate.value,
          score,
          maxScore
        });
        writeValue(keys.testRecords, records);
        testForm.reset();
        testDate.value = localDateValue();
        testMaxScore.value = "100";
        showStatus("テストを記録しました。");
        renderTestRecords();
      });
    });
    testList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-test-delete]");
      if (!button) return;
      safely(() => {
        records = records.filter((record) => record.id !== button.dataset.testDelete);
        writeValue(keys.testRecords, records);
        showStatus("テスト記録を削除しました。");
        renderTestRecords();
      });
    });

    const splitAmount = root.querySelector("#split-amount");
    const splitPeople = root.querySelector("#split-people");
    const splitTip = root.querySelector("#split-tip");
    const splitResult = root.querySelector("#split-result");
    root.querySelector("#split-calculate").addEventListener("click", () => {
      const amount = Number(splitAmount.value);
      const people = Number(splitPeople.value);
      const tip = Number(splitTip.value);
      if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isInteger(people) || people < 1 || people > 1000
        || !Number.isFinite(tip) || tip < 0 || tip > 100) {
        showStatus("金額・人数・追加料金を確認してください。", true);
        return;
      }
      const total = Math.round(amount * (1 + tip / 100));
      const share = Math.floor(total / people);
      const remainder = total % people;
      splitResult.innerHTML = `
        <div><span>追加料金込みの合計</span><strong>${total.toLocaleString("ja-JP")}円</strong></div>
        <div><span>一人あたり</span><strong>${share.toLocaleString("ja-JP")}円${remainder ? "〜" : ""}</strong></div>
        <p>${remainder ? `${remainder}人は${(share + 1).toLocaleString("ja-JP")}円、残り${people - remainder}人は${share.toLocaleString("ja-JP")}円です。` : "全員同じ金額です。"}</p>`;
      showStatus("");
    });

    const reportText = root.querySelector("#report-text");
    const readingRate = root.querySelector("#report-reading-rate");
    const manuscriptSheet = root.querySelector("#manuscript-sheet");
    let manuscriptPage = 0;
    let reportFrame = 0;
    function getManuscriptCells() {
      const characters = Array.from(reportText.value.replace(/\r\n?/g, "\n"));
      const cells = [];
      let lineLength = 0;
      characters.forEach((character) => {
        if (character === "\n") {
          const remainder = cells.length % 20;
          const padding = lineLength === 0 ? 20 : (20 - remainder) % 20;
          for (let index = 0; index < padding; index += 1) cells.push("");
          lineLength = 0;
        } else {
          cells.push(character);
          lineLength += 1;
        }
      });
      return cells;
    }
    function renderManuscript(cells) {
      const pageCount = Math.ceil(cells.length / 400);
      manuscriptPage = Math.max(0, Math.min(manuscriptPage, Math.max(0, pageCount - 1)));
      root.querySelector("#report-page-count").textContent = `${pageCount}枚`;
      root.querySelector("#manuscript-page-number").textContent = `${pageCount ? manuscriptPage + 1 : 0} / ${pageCount}`;
      root.querySelector("#manuscript-prev").disabled = manuscriptPage <= 0;
      root.querySelector("#manuscript-next").disabled = manuscriptPage >= pageCount - 1;
      const visibleCells = cells.slice(manuscriptPage * 400, (manuscriptPage + 1) * 400);
      while (visibleCells.length < 400) visibleCells.push("");
      manuscriptSheet.innerHTML = visibleCells.map((character) => `<span aria-hidden="true">${character ? escapeHtml(character) : "&nbsp;"}</span>`).join("");
    }
    function renderReport() {
      const text = reportText.value;
      const characters = Array.from(text);
      const compactCount = Array.from(text.replace(/\s/g, "")).length;
      const lineCount = text ? text.replace(/\r\n?/g, "\n").split("\n").length : 0;
      root.querySelector("#report-count").textContent = String(characters.length);
      root.querySelector("#report-compact-count").textContent = String(compactCount);
      root.querySelector("#report-line-count").textContent = String(lineCount);
      const rate = Number(readingRate.value);
      const seconds = rate > 0 ? Math.ceil(compactCount * 60 / rate) : 0;
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      root.querySelector("#report-reading-time").textContent = minutes ? `${minutes}分${remainingSeconds ? `${remainingSeconds}秒` : ""}` : `${remainingSeconds}秒`;
      renderManuscript(getManuscriptCells());
    }
    function scheduleReportRender() {
      if (reportFrame) window.cancelAnimationFrame(reportFrame);
      reportFrame = window.requestAnimationFrame(() => {
        reportFrame = 0;
        renderReport();
      });
    }
    reportText.addEventListener("input", scheduleReportRender);
    readingRate.addEventListener("change", renderReport);
    root.querySelector("#manuscript-prev").addEventListener("click", () => {
      manuscriptPage = Math.max(0, manuscriptPage - 1);
      renderReport();
    });
    root.querySelector("#manuscript-next").addEventListener("click", () => {
      manuscriptPage += 1;
      renderReport();
    });
    window.addEventListener("storage", (event) => {
      if (event.key !== keys.testRecords) return;
      safely(() => {
        records = readArray(keys.testRecords);
        renderTestRecords();
      });
    });
    renderTestRecords();
    renderReport();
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
      <section class="ju-app-panel ju-study-panel">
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
        <p class="ju-app-footer-note">学習時間が終わると、次のフェーズに切り替わります。タスクを選ぶと完了セッションに関連付けられます。通知はブラウザーが動作している間に届きます。</p>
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
          const message = finishedPhase === "focus" ? "集中時間が終わりました。休憩しましょう。" : "休憩が終わりました。次の学習を始めましょう。";
          const notification = typeof window.juToolsNotify === "function"
            ? window.juToolsNotify("ju!study", message)
            : Promise.resolve(new Notification("ju!study", { body: message, silent: localStorage.getItem("ju-tools-quiet-mode") === "true" }));
          notification.catch(reportError);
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
            <button id="mirror-dim" class="ju-button" type="button" aria-pressed="false">黒背景を全画面表示</button>
            <button id="mirror-fullscreen" class="ju-button" type="button">全画面モード</button>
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
      if (enabled && document.fullscreenElement !== panel) {
        panel.requestFullscreen().catch(reportError);
      } else if (!enabled && document.fullscreenElement === panel) {
        document.exitFullscreen().catch(reportError);
      }
    });
    root.querySelector("#mirror-fullscreen").addEventListener("click", async () => {
      try {
        if (document.fullscreenElement === panel) await document.exitFullscreen();
        else await panel.requestFullscreen();
      } catch (error) {
        reportError(error);
      }
    });
    document.addEventListener("fullscreenchange", () => {
      const enabled = document.fullscreenElement === panel;
      panel.classList.toggle("ju-mirror-view--dim", enabled);
      document.body.classList.toggle("ju-mirror-dark-screen", enabled);
      root.querySelector("#mirror-dim").setAttribute("aria-pressed", String(enabled));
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
        const qr = window.qrcode(0, "H");
        qr.addData(value);
        qr.make();
        svg = qr.createSvgTag(7, 4);
        const svgSize = Number(/viewBox="0 0 ([\d.]+) [\d.]+"/.exec(svg)[1]);
        const badgeSize = Math.min(48, svgSize * 0.16);
        const badgeX = (svgSize - badgeSize) / 2;
        const badgeY = (svgSize - badgeSize) / 2;
        svg = svg.replace("</svg>", `<rect x="${badgeX}" y="${badgeY}" width="${badgeSize}" height="${badgeSize}" rx="${badgeSize * 0.2}" fill="white"/><text x="${svgSize / 2}" y="${svgSize / 2 + badgeSize * 0.23}" fill="#111" font-family="Arial,sans-serif" font-size="${badgeSize * 0.42}" font-weight="800" text-anchor="middle">ju!</text></svg>`);
        const output = root.querySelector("#qr-output");
        output.innerHTML = svg;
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
    time: renderTime,
    attendance: renderAttendance,
    calc: renderCalc,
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
