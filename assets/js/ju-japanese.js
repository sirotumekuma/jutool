(() => {
  "use strict";

  const antonymKey = "ju-japanese-antonyms";
  const fallbackPairs = [
    ["大きい", "小さい"], ["明るい", "暗い"], ["長い", "短い"], ["高い", "低い"],
    ["速い", "遅い"], ["強い", "弱い"], ["暑い", "寒い"], ["熱い", "冷たい"],
    ["新しい", "古い"], ["良い", "悪い"], ["多い", "少ない"], ["上", "下"],
    ["右", "左"], ["前", "後ろ"], ["内", "外"], ["朝", "夜"],
    ["入る", "出る"], ["始まる", "終わる"], ["来る", "行く"], ["見える", "見えない"],
    ["近い", "遠い"], ["広い", "狭い"], ["重い", "軽い"], ["厚い", "薄い"],
    ["濃い", "薄い"], ["深い", "浅い"], ["苦しい", "楽"], ["簡単", "難しい"],
    ["静か", "うるさい"], ["安全", "危険"], ["有名", "無名"], ["好き", "嫌い"],
    ["得意", "苦手"], ["勝つ", "負ける"], ["元気", "病気"], ["笑う", "泣く"],
    ["買う", "売る"], ["開く", "閉じる"], ["立つ", "座る"], ["上げる", "下げる"]
  ];

  let builtInPairs = fallbackPairs;
  let antonymPairsLoaded = false;

  async function loadBuiltInPairs() {
    if (antonymPairsLoaded) return;
    antonymPairsLoaded = true;
    try {
      const response = await fetch("assets/data/ju-japanese-antonyms.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`対義語辞書を読み込めませんでした (${response.status})`);
      const data = await response.json();
      if (!Array.isArray(data) || data.some((pair) => !Array.isArray(pair) || pair.length !== 2
        || pair.some((word) => typeof word !== "string" || !word.trim()))) {
        throw new TypeError("対義語辞書の形式が正しくありません。");
      }
      builtInPairs = data.map((pair) => pair.map((word) => normalizeWord(word)));
      if (wordInput.value) showAntonym(wordInput.value);
    } catch (error) {
      console.warn(error.message || error);
    }
  }

  const wordInput = document.querySelector("#antonym-word");
  const form = document.querySelector("#antonym-form");
  const result = document.querySelector("#antonym-result");
  const randomButton = document.querySelector("#antonym-random");
  const customForm = document.querySelector("#antonym-custom-form");
  const customStatus = document.querySelector("#antonym-custom-status");
  const customA = document.querySelector("#antonym-custom-a");
  const customB = document.querySelector("#antonym-custom-b");
  const themeButton = document.querySelector("#japanese-theme");

  function readCustomPairs() {
    try {
      const value = JSON.parse(localStorage.getItem(antonymKey) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.warn("対義語ペアを読み込めませんでした。", error);
      return [];
    }
  }

  function allPairs() {
    const custom = readCustomPairs()
      .filter((pair) => Array.isArray(pair) && pair.length === 2)
      .map((pair) => pair.map((word) => String(word)));
    return [...builtInPairs, ...custom];
  }

  function normalizeWord(value) {
    return String(value).trim().replace(/\s+/g, "");
  }

  function findAntonym(word) {
    const normalized = normalizeWord(word);
    for (const pair of allPairs()) {
      if (pair[0] === normalized) return pair[1];
      if (pair[1] === normalized) return pair[0];
    }
    return null;
  }

  function showAntonym(word) {
    const normalized = normalizeWord(word);
    if (!normalized) {
      result.replaceChildren();
      const label = document.createElement("span");
      const value = document.createElement("strong");
      label.textContent = "対義語";
      value.textContent = "言葉を入力してください";
      result.append(label, value);
      return;
    }
    const antonym = findAntonym(normalized);
    result.replaceChildren();
    const label = document.createElement("span");
    const value = document.createElement("strong");
    label.textContent = antonym ? `${normalized} の対義語` : "結果";
    value.textContent = antonym || "登録されていません";
    result.append(label, value);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showAntonym(wordInput.value);
  });

  randomButton.addEventListener("click", () => {
    const pairs = allPairs();
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    wordInput.value = pair[0];
    showAntonym(pair[0]);
  });

  customForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const a = normalizeWord(customA.value);
    const b = normalizeWord(customB.value);
    if (!a || !b) {
      customStatus.textContent = "言葉Aと言葉Bを入力してください。";
      return;
    }
    if (a === b) {
      customStatus.textContent = "同じ言葉は登録できません。";
      return;
    }
    const pairs = readCustomPairs();
    const exists = pairs.some((pair) => Array.isArray(pair)
      && ((pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a)));
    if (exists) {
      customStatus.textContent = "この対義語ペアはすでに登録されています。";
      return;
    }
    pairs.push([a, b]);
    localStorage.setItem(antonymKey, JSON.stringify(pairs));
    customStatus.textContent = `「${a}」と「${b}」のペアを保存しました。`;
    customA.value = "";
    customB.value = "";
  });

  const applyTheme = (theme) => {
    document.body.classList.toggle("dark-mode", theme === "dark");
    document.body.classList.toggle("sepia-mode", theme === "sepia");
    localStorage.setItem("ju-tools-theme", theme);
  };
  const storedTheme = localStorage.getItem("ju-tools-theme") || "light";
  applyTheme(["light", "dark", "sepia"].includes(storedTheme) ? storedTheme : "light");
  themeButton.addEventListener("click", () => {
    const current = localStorage.getItem("ju-tools-theme") || "light";
    applyTheme(current === "light" ? "dark" : current === "dark" ? "sepia" : "light");
  });

  loadBuiltInPairs();
})();
