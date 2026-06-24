import {
  fetchJson,
  teamLogoUrl,
  todayLocalIso,
  addDays,
  computeTeamOps,
  computeTeamEra,
  formatMetric,
  getGameStatus,
  getGameClock,
  injectTeamPageStyles,
} from "./team-shared.js";

const state = {
  language: "zh-Hant",
  teams: [],
  selectedTeamId: "",
  rangeMode: "recent",
  trendMetric: "runsScored",
  lastGames: [],
};

const translations = {
  "zh-Hant": {
    eyebrow: "MLB Team Recent Performance",
    title: "MLB Tracker",
    pageTitle: "MLB Team Recent Performance",
    subtitle: "看某支球隊最近幾場的比分、團隊打擊與投球摘要，也可切換趨勢圖指標。",
    languageLabel: "語言",
    styleLabel: "版型",
    navPlayer: "球員近況",
    navToday: "今日比賽",
    navRecent: "球隊近況",
    controlsTitle: "查詢條件",
    controlsHint: "可看最近幾場，或改用指定日期起算。",
    teamLabel: "球隊",
    teamLoading: "載入球隊中...",
    startDateLabel: "起始日期",
    recentGamesLabel: "最近幾場",
    loadButton: "載入近期表現",
    rangeRecent: "最近幾場",
    rangeSince: "從日期開始",
    loadingTeams: "載入球隊中...",
    loadingGames: "載入近期比賽中...",
    selectTeamPrompt: "請先選擇球隊。",
    noGames: "這個條件下沒有找到近期比賽。",
    summaryTitle: "團隊摘要",
    trendTitle: "近期趨勢",
    tableTitle: "逐場摘要",
    gamesLabel: "場",
    winsLabel: "勝",
    lossesLabel: "敗",
    runsScoredLabel: "得分",
    runsAllowedLabel: "失分",
    opsLabel: "OPS",
    eraLabel: "ERA",
    away: "客",
    home: "主",
    dateCol: "日期",
    opponentCol: "對手",
    venueCol: "主客",
    resultCol: "結果",
    scoreCol: "比分",
    hitsCol: "H",
    errorsCol: "E",
    trendRunsScored: "得分",
    trendRunsAllowed: "失分",
    trendRunDiff: "得失分差",
    trendOps: "OPS",
    trendEra: "ERA",
  },
  en: {
    eyebrow: "MLB Team Recent Performance",
    title: "MLB Tracker",
    pageTitle: "MLB Team Recent Performance",
    subtitle: "Review a team's recent scores, team batting and pitching summaries, and switch the trend chart metric.",
    languageLabel: "Language",
    styleLabel: "Style",
    navPlayer: "Player Form",
    navToday: "Today's Game",
    navRecent: "Team Form",
    controlsTitle: "Controls",
    controlsHint: "Use recent game count or switch to a since-date window.",
    teamLabel: "Team",
    teamLoading: "Loading teams...",
    startDateLabel: "Start date",
    recentGamesLabel: "Recent games",
    loadButton: "Load recent form",
    rangeRecent: "Recent games",
    rangeSince: "Since date",
    loadingTeams: "Loading teams...",
    loadingGames: "Loading recent games...",
    selectTeamPrompt: "Select a team first.",
    noGames: "No recent games matched the current filters.",
    summaryTitle: "Team summary",
    trendTitle: "Recent trend",
    tableTitle: "Game summaries",
    gamesLabel: "Games",
    winsLabel: "Wins",
    lossesLabel: "Losses",
    runsScoredLabel: "Runs scored",
    runsAllowedLabel: "Runs allowed",
    opsLabel: "OPS",
    eraLabel: "ERA",
    away: "Away",
    home: "Home",
    dateCol: "Date",
    opponentCol: "Opponent",
    venueCol: "Venue",
    resultCol: "Result",
    scoreCol: "Score",
    hitsCol: "H",
    errorsCol: "E",
    trendRunsScored: "Runs scored",
    trendRunsAllowed: "Runs allowed",
    trendRunDiff: "Run diff",
    trendOps: "OPS",
    trendEra: "ERA",
  },
};

const el = {
  languageSelect: document.querySelector("#languageSelect"),
  teamSelect: document.querySelector("#teamSelect"),
  startDateInput: document.querySelector("#startDateInput"),
  recentGamesSelect: document.querySelector("#recentGamesSelect"),
  loadButton: document.querySelector("#loadButton"),
  statusMessage: document.querySelector("#statusMessage"),
  emptyState: document.querySelector("#emptyState"),
  resultsSection: document.querySelector("#resultsSection"),
  summaryCards: document.querySelector("#summaryCards"),
  trendButtons: document.querySelector("#trendButtons"),
  trendCaption: document.querySelector("#trendCaption"),
  trendCanvas: document.querySelector("#trendCanvas"),
  tableHead: document.querySelector("#statsTableHead"),
  tableBody: document.querySelector("#statsTableBody"),
};

function t(key) {
  return translations[state.language][key] ?? key;
}

function setStatus(message, isError = false) {
  el.statusMessage.textContent = message;
  el.statusMessage.style.color = isError ? "#a12814" : "";
}

function updateUrl() {
  const params = new URLSearchParams();
  params.set("lang", state.language);
  if (state.selectedTeamId) params.set("teamId", state.selectedTeamId);
  params.set("rangeMode", state.rangeMode);
  if (state.rangeMode === "since" && el.startDateInput.value) params.set("startDate", el.startDateInput.value);
  if (state.rangeMode === "recent") params.set("games", el.recentGamesSelect.value);
  if (state.trendMetric !== "runsScored") params.set("trend", state.trendMetric);
  history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  window.dispatchEvent(new Event("codex:url-updated"));
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get("lang");
  const teamId = params.get("teamId");
  const rangeMode = params.get("rangeMode");
  const startDate = params.get("startDate");
  const games = params.get("games");
  const trend = params.get("trend");
  if (lang && translations[lang]) state.language = lang;
  if (teamId) state.selectedTeamId = teamId;
  if (rangeMode === "recent" || rangeMode === "since") state.rangeMode = rangeMode;
  if (startDate) el.startDateInput.value = startDate;
  if (games) el.recentGamesSelect.value = games;
  if (trend) state.trendMetric = trend;
}

function applyTranslations() {
  document.documentElement.lang = state.language;
  document.title = t("pageTitle");
  el.languageSelect.value = state.language;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
}

function renderTeamOptions() {
  el.teamSelect.innerHTML = [
    `<option value="">${t("teamLabel")}</option>`,
    ...state.teams.map(
      (team) => `<option value="${team.id}" ${String(team.id) === String(state.selectedTeamId) ? "selected" : ""}>${team.name}</option>`
    ),
  ].join("");
}

async function loadTeams() {
  setStatus(t("loadingTeams"));
  const data = await fetchJson("/teams", { sportId: 1 });
  state.teams = data.teams.slice().sort((a, b) => a.name.localeCompare(b.name, "en"));
  renderTeamOptions();
  setStatus("");
}

function setDefaultStartDate() {
  if (el.startDateInput.value) return;
  el.startDateInput.value = addDays(todayLocalIso(), -30);
}

function isFinished(game) {
  return ["F", "O"].includes(game.status?.codedGameState);
}

async function fetchRecentSchedule() {
  const today = todayLocalIso();
  if (state.rangeMode === "since") {
    return fetchJson("/schedule", {
      sportId: 1,
      teamId: state.selectedTeamId,
      startDate: el.startDateInput.value,
      endDate: today,
      hydrate: "linescore",
    });
  }
  return fetchJson("/schedule", {
    sportId: 1,
    teamId: state.selectedTeamId,
    startDate: addDays(today, -45),
    endDate: today,
    hydrate: "linescore",
  });
}

function computeGameSnapshot(game, boxscore) {
  const isAway = String(game.teams.away.team.id) === String(state.selectedTeamId);
  const teamSide = isAway ? boxscore.teams.away : boxscore.teams.home;
  const oppSide = isAway ? boxscore.teams.home : boxscore.teams.away;
  const teamRuns = isAway ? game.teams.away.score : game.teams.home.score;
  const oppRuns = isAway ? game.teams.home.score : game.teams.away.score;
  return {
    gamePk: game.gamePk,
    date: game.gameDate.slice(0, 10),
    opponent: oppSide.team.name,
    venue: isAway ? t("away") : t("home"),
    result: teamRuns > oppRuns ? "W" : "L",
    score: `${teamRuns}-${oppRuns}`,
    runsScored: teamRuns,
    runsAllowed: oppRuns,
    runDiff: teamRuns - oppRuns,
    hits: Number(teamSide.teamStats?.batting?.hits || 0),
    errors: Number((isAway ? game.linescore?.teams?.away : game.linescore?.teams?.home)?.errors || 0),
    ops: computeTeamOps(teamSide.teamStats?.batting),
    era: computeTeamEra(teamSide.teamStats?.pitching),
  };
}

function renderSummaryCards(games) {
  const wins = games.filter((game) => game.result === "W").length;
  const losses = games.length - wins;
  const runsScored = games.reduce((sum, game) => sum + game.runsScored, 0);
  const runsAllowed = games.reduce((sum, game) => sum + game.runsAllowed, 0);
  const ops = games.reduce((sum, game) => sum + game.ops, 0) / games.length;
  const era = games.reduce((sum, game) => sum + game.era, 0) / games.length;
  const cards = [
    { label: t("gamesLabel"), value: games.length },
    { label: t("winsLabel"), value: wins },
    { label: t("lossesLabel"), value: losses },
    { label: t("runsScoredLabel"), value: runsScored },
    { label: t("runsAllowedLabel"), value: runsAllowed },
    { label: t("opsLabel"), value: formatMetric(ops) },
    { label: t("eraLabel"), value: formatMetric(era, 2) },
  ];
  el.summaryCards.innerHTML = cards
    .map(
      (card) => `
        <article class="summary-card">
          <label>${card.label}</label>
          <strong>${card.value}</strong>
        </article>
      `
    )
    .join("");
}

function trendOptions() {
  return [
    { key: "runsScored", label: t("trendRunsScored") },
    { key: "runsAllowed", label: t("trendRunsAllowed") },
    { key: "runDiff", label: t("trendRunDiff") },
    { key: "ops", label: t("trendOps") },
    { key: "era", label: t("trendEra") },
  ];
}

function renderTrendButtons() {
  el.trendButtons.innerHTML = trendOptions()
    .map(
      (option) =>
        `<button type="button" data-trend="${option.key}" class="${state.trendMetric === option.key ? "is-active" : ""}">${option.label}</button>`
    )
    .join("");
}

function drawTrendChart(games) {
  const labels = games.map((game) => game.date.slice(5));
  const values = games.map((game) => game[state.trendMetric]);
  const title = trendOptions().find((option) => option.key === state.trendMetric)?.label || "";
  el.trendCaption.textContent = title;
  const canvas = el.trendCanvas;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  if (!values.length) return;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padding = { top: 20, right: 20, bottom: 28, left: 36 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  ctx.strokeStyle = "rgba(17,17,17,.18)";
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.lineTo(width - padding.right, height - padding.bottom);
  ctx.stroke();
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  values.forEach((value, index) => {
    const x = padding.left + (values.length === 1 ? plotWidth / 2 : (plotWidth * index) / (values.length - 1));
    const y = padding.top + ((max - value) / range) * plotHeight;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  values.forEach((value, index) => {
    const x = padding.left + (values.length === 1 ? plotWidth / 2 : (plotWidth * index) / (values.length - 1));
    const y = padding.top + ((max - value) / range) * plotHeight;
    ctx.fillStyle = "#c53b2c";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#666";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(labels[index], x, height - 9);
  });
}

function renderTable(games) {
  el.tableHead.innerHTML = `<tr>
    <th>${t("dateCol")}</th>
    <th>${t("opponentCol")}</th>
    <th>${t("venueCol")}</th>
    <th>${t("resultCol")}</th>
    <th>${t("scoreCol")}</th>
    <th>${t("hitsCol")}</th>
    <th>${t("errorsCol")}</th>
    <th>${t("opsLabel")}</th>
    <th>${t("eraLabel")}</th>
  </tr>`;
  el.tableBody.innerHTML = games
    .map(
      (game) => `
        <tr>
          <td>${game.date}</td>
          <td>${game.opponent}</td>
          <td>${game.venue}</td>
          <td>${game.result}</td>
          <td>${game.score}</td>
          <td>${game.hits}</td>
          <td>${game.errors}</td>
          <td>${formatMetric(game.ops)}</td>
          <td>${formatMetric(game.era, 2)}</td>
        </tr>
      `
    )
    .join("");
}

function renderResults(games) {
  state.lastGames = games;
  el.emptyState.hidden = true;
  el.resultsSection.hidden = false;
  renderSummaryCards(games);
  renderTrendButtons();
  drawTrendChart(games);
  renderTable(games);
}

async function loadRecentGames() {
  if (!state.selectedTeamId) {
    setStatus(t("selectTeamPrompt"), true);
    return;
  }
  setStatus(t("loadingGames"));
  const schedule = await fetchRecentSchedule();
  let games = (schedule.dates || []).flatMap((date) => date.games || []).filter(isFinished);
  games.sort((a, b) => a.gameDate.localeCompare(b.gameDate));
  if (state.rangeMode === "recent") {
    games = games.slice(-Number(el.recentGamesSelect.value));
  }
  if (!games.length) {
    el.resultsSection.hidden = true;
    el.emptyState.hidden = false;
    setStatus(t("noGames"), true);
    updateUrl();
    return;
  }
  const snapshots = await Promise.all(
    games.map(async (game) => {
      const boxscore = await fetchJson(`/game/${game.gamePk}/boxscore`);
      return computeGameSnapshot(game, boxscore);
    })
  );
  renderResults(snapshots);
  setStatus("");
  updateUrl();
}

function bindEvents() {
  el.languageSelect.addEventListener("change", () => {
    state.language = el.languageSelect.value;
    applyTranslations();
    renderTeamOptions();
    if (state.lastGames.length) renderResults(state.lastGames);
    updateUrl();
  });
  el.teamSelect.addEventListener("change", () => {
    state.selectedTeamId = el.teamSelect.value;
    updateUrl();
  });
  el.startDateInput.addEventListener("change", () => {
    if (el.startDateInput.value) state.rangeMode = "since";
    updateUrl();
  });
  el.recentGamesSelect.addEventListener("change", () => {
    state.rangeMode = "recent";
    updateUrl();
  });
  el.loadButton.addEventListener("click", () => {
    loadRecentGames().catch((error) => setStatus(error.message, true));
  });
  el.trendButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-trend]");
    if (!button) return;
    state.trendMetric = button.dataset.trend;
    renderTrendButtons();
    if (state.lastGames.length) drawTrendChart(state.lastGames);
    updateUrl();
  });
  window.addEventListener("resize", () => {
    if (state.lastGames.length) drawTrendChart(state.lastGames);
  });
}

async function init() {
  injectTeamPageStyles();
  setDefaultStartDate();
  readUrlState();
  applyTranslations();
  await loadTeams();
  bindEvents();
  if (state.selectedTeamId) {
    await loadRecentGames();
  }
}

init().catch((error) => setStatus(error.message, true));
