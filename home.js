const HOME_TRANSLATIONS = {
  "zh-Hant": {
    title: "MLB Tracker",
    eyebrow: "MLB Tracker",
    subtitle: "先選你要看的頁面，再切換語言或版型。資料與功能一致，差別只在版式與視覺呈現。",
    language: "語言",
    style: "版型",
    player: "球員近況",
    today: "今日比賽",
    recent: "球隊近況",
  },
  en: {
    title: "MLB Tracker",
    eyebrow: "MLB Tracker",
    subtitle: "Choose the page you want first, then switch language or style. Data and features stay the same; only the presentation changes.",
    language: "Language",
    style: "Style",
    player: "Player Form",
    today: "Today's Game",
    recent: "Team Form",
  },
};

const HOME_THEMES = {
  sunday: "/sunday-sports-section/",
  swiss: "/swiss-dugout-board/",
  poster: "/bold-sports-poster/",
};

const homeEls = {
  languageSelect: document.querySelector("#homeLanguageSelect"),
  themeSelect: document.querySelector("#homeThemeSelect"),
  eyebrow: document.querySelector("#homeEyebrow"),
  title: document.querySelector("#homeTitle"),
  subtitle: document.querySelector("#homeSubtitle"),
  languageLabel: document.querySelector("#homeLanguageLabel"),
  styleLabel: document.querySelector("#homeStyleLabel"),
  playerLink: document.querySelector("#homePlayerLink"),
  todayLink: document.querySelector("#homeTodayLink"),
  recentLink: document.querySelector("#homeRecentLink"),
};

const homeState = {
  lang: "zh-Hant",
  theme: "sunday",
};

function homeT(key) {
  return HOME_TRANSLATIONS[homeState.lang][key] ?? key;
}

function updateHomeLinks() {
  const params = new URLSearchParams();
  params.set("lang", homeState.lang);
  const query = `?${params.toString()}`;
  const base = HOME_THEMES[homeState.theme];
  homeEls.playerLink.href = `${base}${query}`;
  homeEls.todayLink.href = `${base}team-today.html${query}`;
  homeEls.recentLink.href = `${base}team-recent.html${query}`;
}

function renderHome() {
  document.documentElement.lang = homeState.lang;
  document.title = homeT("title");
  homeEls.languageSelect.value = homeState.lang;
  homeEls.themeSelect.value = homeState.theme;
  homeEls.eyebrow.textContent = homeT("eyebrow");
  homeEls.title.textContent = homeT("title");
  homeEls.subtitle.textContent = homeT("subtitle");
  homeEls.languageLabel.textContent = homeT("language");
  homeEls.styleLabel.textContent = homeT("style");
  homeEls.playerLink.textContent = homeT("player");
  homeEls.todayLink.textContent = homeT("today");
  homeEls.recentLink.textContent = homeT("recent");
  updateHomeLinks();
}

function readHomeState() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get("lang");
  const theme = params.get("theme");
  if (lang && HOME_TRANSLATIONS[lang]) homeState.lang = lang;
  if (theme && HOME_THEMES[theme]) homeState.theme = theme;
}

homeEls.languageSelect.addEventListener("change", () => {
  homeState.lang = homeEls.languageSelect.value;
  renderHome();
});

homeEls.themeSelect.addEventListener("change", () => {
  homeState.theme = homeEls.themeSelect.value;
  renderHome();
});

readHomeState();
renderHome();
