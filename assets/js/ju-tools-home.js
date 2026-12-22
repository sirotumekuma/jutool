(() => {
  "use strict";

  const lessonOutput = document.querySelector("#home-next-lesson");
  if (!lessonOutput) return;

  const lessonDetail = document.querySelector("#home-next-lesson-detail");
  const taskList = document.querySelector("#home-today-tasks");
  const pinnedMemos = document.querySelector("#home-pinned-memos");
  const status = document.querySelector("#home-dashboard-status");
  const countdownOutput = document.querySelector("#home-custom-countdown");
  const countdownForm = document.querySelector("#home-countdown-form");
  const countdownLabel = document.querySelector("#home-countdown-label");
  const countdownDate = document.querySelector("#home-countdown-date");
  const countdownKey = "ju-home-countdown";
  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];

  function readArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) throw new TypeError(`${key} のデータ形式が正しくありません。`);
    return value;
  }

  function localDateValue(date) {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function countdownText(target, now) {
    const seconds = Math.max(0, Math.floor((target - now) / 1000));
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds % 86400 / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    const remainder = seconds % 60;
    return `${days}日 ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function renderLesson(now) {
    const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    const lessons = readArray("ju-time-schedule").filter((lesson) =>
      Number.isInteger(lesson.day) && lesson.day >= 0 && lesson.day <= 6
      && timePattern.test(lesson.start) && timePattern.test(lesson.end));
    const todayLessons = lessons.filter((lesson) => lesson.day === now.getDay())
      .sort((a, b) => String(a.start).localeCompare(String(b.start)));
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    const current = todayLessons.find((lesson) => {
      const start = String(lesson.start || "").split(":").map(Number);
      const end = String(lesson.end || "").split(":").map(Number);
      return minutesNow >= start[0] * 60 + start[1] && minutesNow < end[0] * 60 + end[1];
    });
    const nextToday = todayLessons.find((lesson) => {
      const start = String(lesson.start || "").split(":").map(Number);
      return start[0] * 60 + start[1] > minutesNow;
    });
    let next = current || nextToday;
    let daysUntilNext = 0;
    if (!next) {
      const upcoming = lessons.map((lesson) => {
        const [hour, minute] = lesson.start.split(":").map(Number);
        let daysUntil = (lesson.day - now.getDay() + 7) % 7;
        if (daysUntil === 0 && hour * 60 + minute <= minutesNow) daysUntil = 7;
        return { lesson, daysUntil, startMinutes: hour * 60 + minute };
      }).sort((a, b) => a.daysUntil - b.daysUntil || a.startMinutes - b.startMinutes)[0];
      if (upcoming) {
        next = upcoming.lesson;
        daysUntilNext = upcoming.daysUntil;
      } else {
        lessonOutput.textContent = "時間割を登録してください";
        lessonDetail.textContent = "ju!timeで時間割を追加できます。";
        return;
      }
    }

    const targetTime = current ? next.end : next.start;
    const [hour, minute] = targetTime.split(":").map(Number);
    const target = new Date(now);
    target.setDate(target.getDate() + daysUntilNext);
    target.setHours(hour, minute, 0, 0);
    lessonOutput.textContent = countdownText(target, now);
    const weekday = daysUntilNext > 0 ? ` · ${dayNames[target.getDay()]}曜日` : "";
    lessonDetail.textContent = `${current ? "授業中・終了まで" : `${next.subject}まで`} · ${targetTime}${weekday}${next.room ? ` · ${next.room}` : ""}${next.items ? ` · 持ち物: ${next.items}` : ""}`;
  }

  function renderTasks(now) {
    const date = localDateValue(now);
    const tasks = [];
    readArray("ju-todo-items").filter((task) => !task.done && task.dueDate === date)
      .forEach((task) => tasks.push({ title: task.title, time: "", type: "TODO" }));
    readArray("ju-count-tasks").filter((task) => task.date === date)
      .forEach((task) => tasks.push({ title: task.name, time: "", type: "宿題" }));
    readArray("ju-reminder-events").filter((event) => event.date === date)
      .forEach((event) => tasks.push({ title: event.name || event.title, time: event.time || "", type: event.kind === "todo" ? "TODO" : "予定" }));
    const unique = [...new Map(tasks.filter((task) => task.title).map((task) =>
      [`${task.title}-${task.time}`, task])).values()].sort((a, b) => a.time.localeCompare(b.time));
    taskList.replaceChildren();
    if (!unique.length) {
      const empty = document.createElement("li");
      empty.textContent = "今日のタスクはありません。";
      taskList.append(empty);
      return;
    }
    unique.slice(0, 5).forEach((task) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = `${task.type} · ${task.title}`;
      item.append(label);
      if (task.time) {
        const time = document.createElement("time");
        time.textContent = task.time;
        item.append(time);
      }
      taskList.append(item);
    });
  }

  function renderPinnedMemos() {
    const memos = readArray("ju-countool-memos").filter((memo) => memo.pinned);
    pinnedMemos.replaceChildren();
    if (!memos.length) {
      const empty = document.createElement("p");
      empty.textContent = "メモのピン留めで、ここに表示できます。";
      pinnedMemos.append(empty);
      return;
    }
    memos.slice(0, 3).forEach((memo) => {
      const link = document.createElement("a");
      const title = document.createElement("strong");
      const body = document.createElement("small");
      title.textContent = memo.title || "新しいメモ";
      body.textContent = String(memo.body || "").slice(0, 80);
      link.href = "memo.html";
      link.append(title, body);
      pinnedMemos.append(link);
    });
  }

  function renderCustomCountdown(now) {
    const raw = localStorage.getItem(countdownKey);
    if (!raw) {
      countdownOutput.textContent = "目標日を設定してください";
      return;
    }
    const countdown = JSON.parse(raw);
    const target = new Date(countdown.target);
    if (!countdown || typeof countdown.label !== "string" || !Number.isFinite(target.getTime())) {
      throw new TypeError("カウントダウンの保存データが正しくありません。設定し直してください。");
    }
    countdownOutput.textContent = target <= now ? `${countdown.label} · 到達しました` : `${countdown.label} · ${countdownText(target, now)}`;
    countdownLabel.value = countdown.label;
    const localInputValue = new Date(target.getTime() - target.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    countdownDate.value = localInputValue;
  }

  function render() {
    const now = new Date();
    try {
      renderLesson(now);
      renderTasks(now);
      renderPinnedMemos();
      renderCustomCountdown(now);
      status.textContent = "";
      status.dataset.error = "false";
    } catch (error) {
      console.error("ダッシュボードを更新できませんでした。", error);
      status.textContent = `保存データを読み込めませんでした: ${error.message || error}`;
      status.dataset.error = "true";
    }
  }

  countdownForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const target = new Date(countdownDate.value);
    if (!countdownLabel.value.trim() || !Number.isFinite(target.getTime())) {
      status.textContent = "名前と有効な目標日時を入力してください。";
      status.dataset.error = "true";
      return;
    }
    try {
      localStorage.setItem(countdownKey, JSON.stringify({ label: countdownLabel.value.trim(), target: target.toISOString() }));
      status.textContent = "カウントダウンを保存しました。";
      status.dataset.error = "false";
      render();
    } catch (error) {
      console.error("カウントダウンを保存できませんでした。", error);
      status.textContent = `保存に失敗しました: ${error.message || error}`;
      status.dataset.error = "true";
    }
  });
  document.querySelector("#home-countdown-clear").addEventListener("click", () => {
    localStorage.removeItem(countdownKey);
    countdownForm.reset();
    render();
  });
  window.addEventListener("storage", (event) => {
    if (!event.key || ["ju-time-schedule", "ju-todo-items", "ju-count-tasks", "ju-reminder-events", "ju-countool-memos", countdownKey].includes(event.key)) render();
  });
  window.setInterval(render, 1000);
  render();
})();
