import {
  fetchJson,
  teamLogoUrl,
  formatDateLabel,
  todayLocalIso,
  addDays,
  getGameStatus,
  getGameClock,
  sortBatters,
  sortPitchers,
  injectTeamPageStyles,
} from "./team-shared.js";

const state = {
  language: "zh-Hant",
  teams: [],
  selectedTeamId: "",
};

const translations = {
  "zh-Hant": {
    eyebrow: "MLB Team Today Performance",
    title: "MLB Tracker",
    pageTitle: "MLB Team Today Performance",
    subtitle: "選一支球隊，查看今天這場比賽的比分、每局內容、雙方打者與投手逐項紀錄。",
    languageLabel: "語言",
    styleLabel: "版型",
    navPlayer: "球員近況",
    navToday: "今日比賽",
    navRecent: "球隊近況",
    controlsTitle: "查詢條件",
    controlsHint: "如果今天沒有比賽，會顯示今天沒比賽，並補上下一場資訊。",
    teamLabel: "球隊",
    teamLoading: "載入球隊中...",
    loadButton: "載入今日比賽",
    loadingTeams: "載入球隊中...",
    loadingGame: "載入今日比賽中...",
    selectTeamPrompt: "請先選擇球隊。",
    noGameToday: "這支球隊今天沒有比賽。",
    nextGameTitle: "下一場比賽",
    nextGameEmpty: "目前找不到下一場賽程。",
    gameSummaryTitle: "比賽摘要",
    linescoreTitle: "逐局比分",
    battingTitle: "打者逐項紀錄",
    pitchingTitle: "投手逐項紀錄",
    teamTotals: "團隊摘要",
    venueLabel: "球場",
    statusLabel: "狀態",
    scheduledLabel: "開賽",
    away: "客隊",
    home: "主隊",
    inningsLabel: "局",
    runsLabel: "R",
    hitsLabel: "H",
    errorsLabel: "E",
    playerCol: "球員",
    posCol: "守位",
    abCol: "AB",
    rCol: "R",
    hCol: "H",
    rbiCol: "RBI",
    bbCol: "BB",
    soCol: "SO",
    avgCol: "AVG",
    ipCol: "IP",
    erCol: "ER",
    eraCol: "ERA",
    notePregame: "比賽尚未開打，目前沒有逐項數據。",
  },
  en: {
    eyebrow: "MLB Team Today Performance",
    title: "MLB Tracker",
    pageTitle: "MLB Team Today Performance",
    subtitle: "Pick a team to inspect today's game: score, inning line, and player-by-player batting and pitching logs for both clubs.",
    languageLabel: "Language",
    styleLabel: "Style",
    navPlayer: "Player Form",
    navToday: "Today's Game",
    navRecent: "Team Form",
    controlsTitle: "Controls",
    controlsHint: "If the team is off today, the page will show no game today and the next scheduled game.",
    teamLabel: "Team",
    teamLoading: "Loading teams...",
    loadButton: "Load today's game",
    loadingTeams: "Loading teams...",
    loadingGame: "Loading today's game...",
    selectTeamPrompt: "Select a team first.",
    noGameToday: "This team has no game today.",
    nextGameTitle: "Next game",
    nextGameEmpty: "No upcoming game found.",
    gameSummaryTitle: "Game summary",
    linescoreTitle: "Linescore",
    battingTitle: "Batting lines",
    pitchingTitle: "Pitching lines",
    teamTotals: "Team overview",
    venueLabel: "Venue",
    statusLabel: "Status",
    scheduledLabel: "First pitch",
    away: "Away",
    home: "Home",
    inningsLabel: "Inning",
    runsLabel: "R",
    hitsLabel: "H",
    errorsLabel: "E",
    playerCol: "Player",
    posCol: "Pos",
    abCol: "AB",
    rCol: "R",
    hCol: "H",
    rbiCol: "RBI",
    bbCol: "BB",
    soCol: "SO",
    avgCol: "AVG",
    ipCol: "IP",
    erCol: "ER",
    eraCol: "ERA",
    notePregame: "The game has not started yet, so player stat lines are not available.",
  },
};

const el = {
  languageSelect: document.querySelector("#languageSelect"),
  teamSelect: document.querySelector("#teamSelect"),
  loadButton: document.querySelector("#loadButton"),
  statusMessage: document.querySelector("#statusMessage"),
  emptyState: document.querySelector("#emptyState"),
  resultsSection: document.querySelector("#resultsSection"),
  nextGameCard: document.querySelector("#nextGameCard"),
  nextGameText: document.querySelector("#nextGameText"),
  gameTitle: document.querySelector("#gameTitle"),
  gameMeta: document.querySelector("#gameMeta"),
  awayBlock: document.querySelector("#awayBlock"),
  homeBlock: document.querySelector("#homeBlock"),
  centerBlock: document.querySelector("#centerBlock"),
  summaryCards: document.querySelector("#summaryCards"),
  linescoreHead: document.querySelector("#linescoreHead"),
  linescoreBody: document.querySelector("#linescoreBody"),
  awayBattingBody: document.querySelector("#awayBattingBody"),
  homeBattingBody: document.querySelector("#homeBattingBody"),
  awayPitchingBody: document.querySelector("#awayPitchingBody"),
  homePitchingBody: document.querySelector("#homePitchingBody"),
  battingNote: document.querySelector("#battingNote"),
  pitchingNote: document.querySelector("#pitchingNote"),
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
  history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  window.dispatchEvent(new Event("codex:url-updated"));
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get("lang");
  const teamId = params.get("teamId");
  if (lang && translations[lang]) state.language = lang;
  if (teamId) state.selectedTeamId = teamId;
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

function clearTables() {
  el.linescoreHead.innerHTML = "";
  el.linescoreBody.innerHTML = "";
  el.awayBattingBody.innerHTML = "";
  el.homeBattingBody.innerHTML = "";
  el.awayPitchingBody.innerHTML = "";
  el.homePitchingBody.innerHTML = "";
}

function showEmpty(message) {
  clearTables();
  el.resultsSection.hidden = true;
  el.emptyState.hidden = false;
  el.nextGameCard.hidden = false;
  el.nextGameText.textContent = message || "";
}

function hideEmpty() {
  el.emptyState.hidden = true;
  el.resultsSection.hidden = false;
}

async function findNextGame(teamId, startDate) {
  const data = await fetchJson("/schedule", {
    sportId: 1,
    teamId,
    startDate,
    endDate: addDays(startDate, 14),
  });
  const games = (data.dates || []).flatMap((date) => date.games || []);
  return games.find((game) => game.status?.codedGameState !== "F" && game.status?.codedGameState !== "O") || games[0] || null;
}

function renderNextGame(game) {
  if (!game) {
    el.nextGameText.textContent = t("nextGameEmpty");
    return;
  }
  const away = game.teams.away.team.name;
  const home = game.teams.home.team.name;
  el.nextGameText.textContent = `${formatDateLabel(game.gameDate.slice(0, 10), state.language)} • ${away} @ ${home} • ${getGameClock(game, state.language)}`;
}

function renderScoreboard(game) {
  const away = game.teams.away;
  const home = game.teams.home;
  el.gameTitle.textContent = `${away.team.name} @ ${home.team.name}`;
  el.gameMeta.textContent = `${t("statusLabel")} · ${getGameStatus(game)}`;
  el.awayBlock.innerHTML = `
    <img src="${teamLogoUrl(away.team.id)}" alt="" />
    <div>
      <div>${away.team.name}</div>
      <strong>${away.score ?? 0}</strong>
    </div>
  `;
  el.homeBlock.innerHTML = `
    <img src="${teamLogoUrl(home.team.id)}" alt="" />
    <div>
      <div>${home.team.name}</div>
      <strong>${home.score ?? 0}</strong>
    </div>
  `;
  const venue = game.venue?.name || "-";
  const clock = getGameClock(game, state.language);
  el.centerBlock.innerHTML = `
    <div>${getGameStatus(game)}</div>
    <small>${clock}</small>
    <small>${venue}</small>
  `;
}

function renderSummaryCards(game) {
  const cards = [
    { label: t("scheduledLabel"), value: getGameClock(game, state.language) || "-" },
    { label: t("venueLabel"), value: game.venue?.name || "-" },
    { label: t("statusLabel"), value: getGameStatus(game) || "-" },
    { label: t("teamTotals"), value: `${game.teams.away.score ?? 0}-${game.teams.home.score ?? 0}` },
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

function renderLinescore(game) {
  const innings = game.linescore?.innings || [];
  el.linescoreHead.innerHTML = `<tr><th>${t("inningsLabel")}</th>${innings
    .map((inning) => `<th>${inning.num}</th>`)
    .join("")}<th>${t("runsLabel")}</th><th>${t("hitsLabel")}</th><th>${t("errorsLabel")}</th></tr>`;
  const away = game.linescore?.teams?.away || {};
  const home = game.linescore?.teams?.home || {};
  el.linescoreBody.innerHTML = `
    <tr>
      <td>${t("away")}</td>
      ${innings.map((inning) => `<td>${inning.away?.runs ?? "-"}</td>`).join("")}
      <td>${away.runs ?? 0}</td>
      <td>${away.hits ?? 0}</td>
      <td>${away.errors ?? 0}</td>
    </tr>
    <tr>
      <td>${t("home")}</td>
      ${innings.map((inning) => `<td>${inning.home?.runs ?? "-"}</td>`).join("")}
      <td>${home.runs ?? 0}</td>
      <td>${home.hits ?? 0}</td>
      <td>${home.errors ?? 0}</td>
    </tr>
  `;
}

function renderBattingRows(players, teamName) {
  return [
    `<tr><td colspan="9"><strong>${teamName}</strong></td></tr>`,
    ...sortBatters(players)
    .map((player) => {
      const stat = player.stats.batting || {};
      return `
        <tr>
          <td>${player.person.fullName}</td>
          <td>${player.position?.abbreviation || "-"}</td>
          <td>${stat.atBats ?? 0}</td>
          <td>${stat.runs ?? 0}</td>
          <td>${stat.hits ?? 0}</td>
          <td>${stat.rbi ?? 0}</td>
          <td>${stat.baseOnBalls ?? 0}</td>
          <td>${stat.strikeOuts ?? 0}</td>
          <td>${stat.avg ?? ".000"}</td>
        </tr>
      `;
    })
  ].join("");
}

function renderPitchingRows(players, teamName) {
  return [
    `<tr><td colspan="7"><strong>${teamName}</strong></td></tr>`,
    ...sortPitchers(players)
    .map((player) => {
      const stat = player.stats.pitching || {};
      return `
        <tr>
          <td>${player.person.fullName}</td>
          <td>${stat.inningsPitched ?? "0.0"}</td>
          <td>${stat.hits ?? 0}</td>
          <td>${stat.earnedRuns ?? 0}</td>
          <td>${stat.baseOnBalls ?? 0}</td>
          <td>${stat.strikeOuts ?? 0}</td>
          <td>${stat.era ?? "0.00"}</td>
        </tr>
      `;
    })
  ].join("");
}

function renderBoxscore(boxscore, gameStarted) {
  const awayPlayers = Object.values(boxscore.teams.away.players || {});
  const homePlayers = Object.values(boxscore.teams.home.players || {});
  el.battingNote.textContent = gameStarted ? "" : t("notePregame");
  el.pitchingNote.textContent = gameStarted ? "" : t("notePregame");
  el.awayBattingBody.innerHTML = renderBattingRows(awayPlayers, boxscore.teams.away.team.name);
  el.homeBattingBody.innerHTML = renderBattingRows(homePlayers, boxscore.teams.home.team.name);
  el.awayPitchingBody.innerHTML = renderPitchingRows(awayPlayers, boxscore.teams.away.team.name);
  el.homePitchingBody.innerHTML = renderPitchingRows(homePlayers, boxscore.teams.home.team.name);
}

async function loadTodayGame() {
  if (!state.selectedTeamId) {
    setStatus(t("selectTeamPrompt"), true);
    return;
  }
  setStatus(t("loadingGame"));
  el.nextGameCard.hidden = true;
  const today = todayLocalIso();
  const schedule = await fetchJson("/schedule", {
    sportId: 1,
    teamId: state.selectedTeamId,
    date: today,
    hydrate: "linescore,venue",
  });
  const game = schedule.dates?.[0]?.games?.[0];

  if (!game) {
    showEmpty(t("noGameToday"));
    const nextGame = await findNextGame(state.selectedTeamId, today);
    renderNextGame(nextGame);
    setStatus(t("noGameToday"));
    updateUrl();
    return;
  }

  const boxscore = await fetchJson(`/game/${game.gamePk}/boxscore`);
  hideEmpty();
  el.nextGameCard.hidden = true;
  renderScoreboard(game);
  renderSummaryCards(game);
  renderLinescore(game);
  renderBoxscore(boxscore, game.status?.codedGameState !== "S" && game.status?.codedGameState !== "P");
  setStatus("");
  updateUrl();
}

function bindEvents() {
  el.languageSelect.addEventListener("change", () => {
    state.language = el.languageSelect.value;
    applyTranslations();
    renderTeamOptions();
    updateUrl();
  });

  el.teamSelect.addEventListener("change", () => {
    state.selectedTeamId = el.teamSelect.value;
    updateUrl();
  });

  el.loadButton.addEventListener("click", () => {
    loadTodayGame().catch((error) => setStatus(error.message, true));
  });
}

async function init() {
  injectTeamPageStyles();
  readUrlState();
  applyTranslations();
  await loadTeams();
  if (state.selectedTeamId) {
    await loadTodayGame();
  } else {
    showEmpty(t("controlsHint"));
  }
  bindEvents();
}

init().catch((error) => setStatus(error.message, true));
