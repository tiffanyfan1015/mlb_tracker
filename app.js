const API_BASE = "https://statsapi.mlb.com/api/v1";

const DEFAULT_HITTING_COLUMNS = [
  "date",
  "matchup",
  "venue",
  "result",
  "ab",
  "h",
  "r",
  "rbi",
  "bb",
  "so",
  "hr",
  "avg",
  "ops",
  "summary",
];

const DEFAULT_PITCHING_COLUMNS = [
  "date",
  "matchup",
  "venue",
  "result",
  "ip",
  "h",
  "er",
  "bb",
  "so",
  "era",
  "whip",
  "pitches",
  "summary",
];

const state = {
  language: "zh-Hant",
  teams: [],
  roster: [],
  selectedTeamId: "",
  selectedPlayer: null,
  playerDetailCache: new Map(),
  rosterCache: new Map(),
  searchResultsPlayers: [],
  lastRendered: null,
  rangeMode: "recent",
  splitMode: "auto",
  trendMetric: {
    hitting: "ops",
    pitching: "era",
  },
  visibleColumns: {
    hitting: [...DEFAULT_HITTING_COLUMNS],
    pitching: [...DEFAULT_PITCHING_COLUMNS],
  },
  queryState: null,
};

const translations = {
  "zh-Hant": {
    eyebrow: "MLB Player Form Tracker",
    title: "MLB Tracker",
    pageTitle: "MLB Player Form Tracker",
    subtitle:
      "可先選球隊再選球員，也可直接輸入球員名字。支援最近幾場或指定日期起算，並可切換打者 / 投手視角。",
    languageLabel: "語言",
    styleLabel: "版型",
    navPlayer: "球員近況",
    navToday: "今日比賽",
    navRecent: "球隊近況",
    controlsTitle: "查詢條件",
    controlsHint: "可先用球隊載入 roster，也可以直接搜尋球員名字。",
    teamLabel: "球隊",
    teamLoading: "載入球隊中...",
    playerSelectLabel: "球隊 roster 球員",
    selectTeamFirst: "請先選球隊",
    playerSearchLabel: "直接搜尋球員",
    searchButton: "搜尋",
    startDateLabel: "起始日期",
    gameCountLabel: "最近幾場",
    actionLabel: "開始查詢",
    loadButton: "載入比賽",
    summaryTitle: "球員摘要",
    summaryHint: "依目前查詢條件重新計算。",
    emptyTitle: "還沒有載入比賽資料",
    emptyBody: "先選球員，再載入最近幾場或指定日期起算的逐場數據。",
    trendTitle: "近期趨勢",
    tableTitle: "逐場明細",
    loadingTeams: "載入球隊中...",
    loadingRoster: "載入 roster 中...",
    loadingGames: "載入逐場數據中...",
    loadingSearch: "搜尋球員中...",
    noGames: "這個條件下沒有找到比賽資料。",
    noSearchResults: "找不到符合的球員。",
    selectPlayerPrompt: "請先選擇球員。",
    searchPrompt: "請輸入球員名字。",
    rosterLoaded: "已載入球隊 roster。",
    playerLoaded: "已選擇球員。",
    gamesLoaded: "已更新逐場數據。",
    directSearchResults: "搜尋結果",
    choosePlayer: "選擇球員",
    roleHitter: "打者",
    rolePitcher: "投手",
    roleTwoWay: "二刀流",
    roleAuto: "自動",
    sampleLabel: "樣本",
    fromLabel: "從",
    toLabel: "到",
    gamesLabel: "場",
    gameColumn: "比賽",
    dateColumn: "日期",
    venueColumn: "主客",
    resultColumn: "結果",
    summaryGames: "比賽",
    summaryHits: "安打",
    summaryRuns: "得分",
    summaryRbi: "打點",
    summaryAvg: "打擊率",
    summaryOps: "OPS",
    summaryHr: "全壘打",
    summarySb: "盜壘",
    summaryIp: "局數",
    summaryEra: "ERA",
    summaryWhip: "WHIP",
    summarySo: "三振",
    summaryBb: "保送",
    summaryEr: "責失",
    chartHitterMetric: "OPS",
    chartPitcherMetric: "Game Score",
    chartGamesSuffix: "逐場",
    home: "主場",
    away: "客場",
    win: "勝",
    loss: "敗",
    unknown: "未知",
    allTeamsOption: "選擇球隊",
    seasonStart: "球季開季",
    summaryColumn: "摘要",
    settingsTitle: "進階設定",
    rangeModeLabel: "查詢模式",
    rangeModeRecent: "最近幾場",
    rangeModeSince: "從日期開始",
    splitModeLabel: "資料視角",
    splitModeAuto: "自動判斷",
    splitModeHitting: "打者數據",
    splitModePitching: "投手數據",
    trendMetricLabel: "趨勢指標",
    trendMetricHittingOps: "OPS",
    trendMetricHittingAvg: "AVG",
    trendMetricHittingObp: "OBP",
    trendMetricHittingSlg: "SLG",
    trendMetricHittingHitsRbi: "H+RBI",
    trendMetricPitchingEra: "ERA-by-game",
    trendMetricPitchingWhip: "WHIP-by-game",
    trendMetricPitchingIpSo: "IP+SO",
    hittingColumnsTitle: "打者欄位",
    pitchingColumnsTitle: "投手欄位",
    urlSynced: "已同步分享連結。",
    readyToLoad: "已選到球員，按下「載入比賽」即可更新數據。",
  },
  en: {
    eyebrow: "MLB Player Form Tracker",
    title: "MLB Tracker",
    pageTitle: "MLB Player Form Tracker",
    subtitle:
      "Search by team or player name, switch between recent games or since-date mode, and view hitter or pitcher logs.",
    languageLabel: "Language",
    styleLabel: "Style",
    navPlayer: "Player Form",
    navToday: "Today's Game",
    navRecent: "Team Form",
    controlsTitle: "Search Controls",
    controlsHint: "Load a roster from a team, or search directly if you know the player.",
    teamLabel: "Team",
    teamLoading: "Loading teams...",
    playerSelectLabel: "Player from roster",
    selectTeamFirst: "Select a team first",
    playerSearchLabel: "Direct player search",
    searchButton: "Search",
    startDateLabel: "Start date",
    gameCountLabel: "Recent games",
    actionLabel: "Run query",
    loadButton: "Load games",
    summaryTitle: "Player Summary",
    summaryHint: "Recalculated from the active query.",
    emptyTitle: "No games loaded yet",
    emptyBody: "Pick a player, then load recent games or logs since a chosen date.",
    trendTitle: "Recent trend",
    tableTitle: "Game log",
    loadingTeams: "Loading teams...",
    loadingRoster: "Loading roster...",
    loadingGames: "Loading game logs...",
    loadingSearch: "Searching players...",
    noGames: "No games matched the current filters.",
    noSearchResults: "No matching players found.",
    selectPlayerPrompt: "Select a player first.",
    searchPrompt: "Enter a player name first.",
    rosterLoaded: "Roster loaded.",
    playerLoaded: "Player selected.",
    gamesLoaded: "Game logs updated.",
    directSearchResults: "Search results",
    choosePlayer: "Choose player",
    roleHitter: "Hitter",
    rolePitcher: "Pitcher",
    roleTwoWay: "Two-way",
    roleAuto: "Auto",
    sampleLabel: "Sample",
    fromLabel: "From",
    toLabel: "to",
    gamesLabel: "games",
    gameColumn: "Game",
    dateColumn: "Date",
    venueColumn: "Venue",
    resultColumn: "Result",
    summaryGames: "Games",
    summaryHits: "Hits",
    summaryRuns: "Runs",
    summaryRbi: "RBI",
    summaryAvg: "AVG",
    summaryOps: "OPS",
    summaryHr: "HR",
    summarySb: "SB",
    summaryIp: "IP",
    summaryEra: "ERA",
    summaryWhip: "WHIP",
    summarySo: "SO",
    summaryBb: "BB",
    summaryEr: "ER",
    chartHitterMetric: "OPS",
    chartPitcherMetric: "Game Score",
    chartGamesSuffix: "per game",
    home: "Home",
    away: "Away",
    win: "W",
    loss: "L",
    unknown: "Unknown",
    allTeamsOption: "Select team",
    seasonStart: "season start",
    summaryColumn: "Summary",
    settingsTitle: "Advanced Settings",
    rangeModeLabel: "Query mode",
    rangeModeRecent: "Recent games",
    rangeModeSince: "Since date",
    splitModeLabel: "Data view",
    splitModeAuto: "Auto",
    splitModeHitting: "Hitting",
    splitModePitching: "Pitching",
    trendMetricLabel: "Trend metric",
    trendMetricHittingOps: "OPS",
    trendMetricHittingAvg: "AVG",
    trendMetricHittingObp: "OBP",
    trendMetricHittingSlg: "SLG",
    trendMetricHittingHitsRbi: "H+RBI",
    trendMetricPitchingEra: "ERA-by-game",
    trendMetricPitchingWhip: "WHIP-by-game",
    trendMetricPitchingIpSo: "IP+SO",
    hittingColumnsTitle: "Hitting columns",
    pitchingColumnsTitle: "Pitching columns",
    urlSynced: "Shareable URL updated.",
    readyToLoad: "Player selected. Press Load games to fetch logs.",
  },
};

const el = {
  languageSelect: document.querySelector("#languageSelect"),
  teamSelect: document.querySelector("#teamSelect"),
  playerSelect: document.querySelector("#playerSelect"),
  playerSearchInput: document.querySelector("#playerSearchInput"),
  playerSearchButton: document.querySelector("#playerSearchButton"),
  startDateInput: document.querySelector("#startDateInput"),
  gameCountSelect: document.querySelector("#gameCountSelect"),
  loadButton: document.querySelector("#loadButton"),
  statusMessage: document.querySelector("#statusMessage"),
  searchResults: document.querySelector("#searchResults"),
  emptyState: document.querySelector("#emptyState"),
  resultsSection: document.querySelector("#resultsSection"),
  playerMeta: document.querySelector("#playerMeta"),
  playerName: document.querySelector("#playerName"),
  playerContext: document.querySelector("#playerContext"),
  playerRoleChip: document.querySelector("#playerRoleChip"),
  sampleChip: document.querySelector("#sampleChip"),
  playerHeadshot: document.querySelector("#playerHeadshot"),
  teamLogo: document.querySelector("#teamLogo"),
  teamSelectLogo: document.querySelector("#teamSelectLogo"),
  summaryCards: document.querySelector("#summaryCards"),
  trendCaption: document.querySelector("#trendCaption"),
  trendCanvas: document.querySelector("#trendCanvas"),
  statsTableHead: document.querySelector("#statsTableHead"),
  statsTableBody: document.querySelector("#statsTableBody"),
  teamDropdown: null,
  playerDropdown: null,
  settingsMount: null,
  rangeModeSegment: null,
  splitModeSegment: null,
  trendMetricSegment: null,
  hittingColumnsWrap: null,
  pitchingColumnsWrap: null,
};

function t(key) {
  return translations[state.language][key] ?? key;
}

function setStatus(message, isError = false) {
  el.statusMessage.textContent = message;
  el.statusMessage.style.color = isError ? "#a12814" : "";
}

function injectSharedStyles() {
  if (document.querySelector("#app-shared-styles")) return;
  const style = document.createElement("style");
  style.id = "app-shared-styles";
  style.textContent = `
    [hidden] { display: none !important; }
    .app-settings { margin-top: 12px; }
    .app-settings__head strong { display:block; }
    .segmented {
      display:inline-grid;
      grid-auto-flow:column;
      gap:0;
      border:1px solid currentColor;
      background:#fff;
    }
    .segmented button {
      min-height:40px;
      border:0;
      border-right:1px solid currentColor;
      border-radius:0;
      background:transparent;
      color:inherit;
      padding:0 12px;
      font:inherit;
      font-weight:600;
    }
    .segmented button:last-child { border-right:0; }
    .segmented button.is-active { background:#111; color:#fff; }
    .segmented--wrap {
      display:flex;
      flex-wrap:wrap;
    }
    .segmented--wrap button {
      border-right:1px solid currentColor;
      border-bottom:1px solid currentColor;
    }
    .segmented--wrap button:last-child { border-right:1px solid currentColor; }
    .app-settings__field--full {
      grid-column:1 / -1;
    }
    .custom-select {
      position:relative;
      min-width:0;
      width:100%;
    }
    .select-with-logo > .custom-select {
      grid-column:2;
      grid-row:1;
    }
    .custom-select__button {
      width:100%;
      min-height:42px;
      display:grid;
      grid-template-columns:auto 1fr auto;
      gap:8px;
      align-items:center;
      border:1px solid #111;
      background:#fff;
      color:#111;
      padding:8px 10px;
      border-radius:0;
      text-align:left;
      font:inherit;
    }
    .custom-select__button[disabled] { opacity:.5; cursor:not-allowed; }
    .custom-select__media {
      width:22px;
      height:22px;
      object-fit:contain;
      background:#fff;
    }
    .custom-select__menu {
      position:absolute;
      top:calc(100% + 4px);
      left:0;
      right:0;
      max-height:280px;
      overflow:auto;
      border:1px solid #111;
      background:#fff;
      z-index:30;
      box-shadow:none;
    }
    .custom-select__option {
      width:100%;
      display:grid;
      grid-template-columns:auto 1fr;
      gap:8px;
      align-items:center;
      padding:9px 10px;
      border:0;
      border-bottom:1px solid rgba(0,0,0,.08);
      background:#fff;
      color:#111;
      text-align:left;
      font:inherit;
      border-radius:0;
    }
    .custom-select__option:last-child { border-bottom:0; }
    .custom-select__option.is-selected { background:rgba(0,0,0,.05); }
    .custom-select__caret { font-size:12px; }
    .column-controls { margin-top:12px; }
    .column-controls details { margin-top:10px; }
    .column-checklist {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px;
      margin-top:10px;
    }
    .column-option {
      display:grid;
      grid-template-columns:16px 1fr;
      gap:8px;
      align-items:center;
    }
    .search-result__head {
      display:grid;
      grid-template-columns:44px 1fr;
      gap:10px;
      align-items:start;
    }
    .search-result__media {
      width:44px;
      height:44px;
      object-fit:cover;
      border:1px solid rgba(0,0,0,.2);
      background:#fff;
    }
    .search-result__teamline {
      display:flex;
      align-items:center;
      gap:8px;
    }
    .search-result__team-logo {
      width:18px;
      height:18px;
      object-fit:contain;
      flex:0 0 auto;
    }
    .search-result__media--logo {
      object-fit:contain;
      background:transparent;
      height:20px;
      width:20px;
      border:0;
      margin-top:6px;
    }
    @media (max-width: 720px) {
      .column-checklist { grid-template-columns:1fr; }
      .segmented { grid-auto-flow:row; }
      .segmented button { border-right:0; border-bottom:1px solid currentColor; }
      .segmented button:last-child { border-bottom:0; }
      .segmented--wrap {
        display:grid;
        grid-template-columns:1fr;
      }
      .segmented--wrap button {
        border-right:0;
      }
    }
  `;
  document.head.appendChild(style);
}

async function fetchJson(path, params = {}) {
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

function normalizeName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function setDefaultStartDate() {
  const today = new Date();
  const earlier = new Date(today);
  earlier.setDate(today.getDate() - 30);
  el.startDateInput.value = earlier.toISOString().slice(0, 10);
}

function getSeasonFromDate(startDate) {
  return startDate ? startDate.slice(0, 4) : String(new Date().getFullYear());
}

function parseMetricNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function convertInningsToOuts(innings) {
  const [whole, fraction = "0"] = String(innings || "0").split(".");
  return Number(whole) * 3 + Number(fraction);
}

function outsToInningsFloat(outs) {
  return outs / 3;
}

function formatOutsToInnings(outs) {
  const whole = Math.floor(outs / 3);
  const remainder = outs % 3;
  return `${whole}.${remainder}`;
}

function getTrendMetricOptions(split) {
  if (split === "pitching") {
    return [
      { key: "era", label: t("trendMetricPitchingEra") },
      { key: "whip", label: t("trendMetricPitchingWhip") },
      { key: "ipso", label: t("trendMetricPitchingIpSo") },
    ];
  }
  return [
    { key: "ops", label: t("trendMetricHittingOps") },
    { key: "avg", label: t("trendMetricHittingAvg") },
    { key: "obp", label: t("trendMetricHittingObp") },
    { key: "slg", label: t("trendMetricHittingSlg") },
    { key: "hitsRbi", label: t("trendMetricHittingHitsRbi") },
  ];
}

function ensureValidTrendMetric(split) {
  const options = getTrendMetricOptions(split);
  const active = state.trendMetric[split];
  if (!options.some((option) => option.key === active)) {
    state.trendMetric[split] = options[0].key;
  }
}

function buildColumnDefinitions() {
  return {
    hitting: [
      { key: "date", label: t("dateColumn"), render: (game) => game.date },
      { key: "matchup", label: t("gameColumn"), render: (game) => `${game.team.name} vs ${game.opponent.name}` },
      { key: "venue", label: t("venueColumn"), render: formatVenue },
      { key: "result", label: t("resultColumn"), render: formatResult },
      { key: "ab", label: "AB", render: (game) => game.stat?.atBats ?? 0 },
      { key: "h", label: "H", render: (game) => game.stat?.hits ?? 0 },
      { key: "r", label: "R", render: (game) => game.stat?.runs ?? 0 },
      { key: "rbi", label: "RBI", render: (game) => game.stat?.rbi ?? 0 },
      { key: "bb", label: "BB", render: (game) => game.stat?.baseOnBalls ?? 0 },
      { key: "so", label: "SO", render: (game) => game.stat?.strikeOuts ?? 0 },
      { key: "hr", label: "HR", render: (game) => game.stat?.homeRuns ?? 0 },
      { key: "avg", label: "AVG", render: (game) => game.stat?.avg ?? ".000" },
      { key: "ops", label: "OPS", render: (game) => game.stat?.ops ?? ".000" },
      { key: "summary", label: t("summaryColumn"), render: (game) => game.stat?.summary ?? "-" },
    ],
    pitching: [
      { key: "date", label: t("dateColumn"), render: (game) => game.date },
      { key: "matchup", label: t("gameColumn"), render: (game) => `${game.team.name} vs ${game.opponent.name}` },
      { key: "venue", label: t("venueColumn"), render: formatVenue },
      { key: "result", label: t("resultColumn"), render: formatResult },
      { key: "ip", label: "IP", render: (game) => game.stat?.inningsPitched ?? "0.0" },
      { key: "h", label: "H", render: (game) => game.stat?.hits ?? 0 },
      { key: "er", label: "ER", render: (game) => game.stat?.earnedRuns ?? 0 },
      { key: "bb", label: "BB", render: (game) => game.stat?.baseOnBalls ?? 0 },
      { key: "so", label: "SO", render: (game) => game.stat?.strikeOuts ?? 0 },
      { key: "era", label: "ERA", render: (game) => game.stat?.era ?? "0.00" },
      { key: "whip", label: "WHIP", render: (game) => game.stat?.whip ?? "0.00" },
      { key: "pitches", label: "P", render: (game) => game.stat?.numberOfPitches ?? 0 },
      { key: "summary", label: t("summaryColumn"), render: (game) => game.stat?.summary ?? "-" },
    ],
  };
}

function buildHitterSummary(games) {
  const total = games.reduce(
    (acc, game) => {
      const stat = game.stat || {};
      acc.games += 1;
      acc.hits += stat.hits || 0;
      acc.runs += stat.runs || 0;
      acc.rbi += stat.rbi || 0;
      acc.hr += stat.homeRuns || 0;
      acc.sb += stat.stolenBases || 0;
      acc.ab += stat.atBats || 0;
      acc.tb += stat.totalBases || 0;
      acc.bb += stat.baseOnBalls || 0;
      acc.hbp += stat.hitByPitch || 0;
      acc.sf += stat.sacFlies || 0;
      return acc;
    },
    { games: 0, hits: 0, runs: 0, rbi: 0, hr: 0, sb: 0, ab: 0, tb: 0, bb: 0, hbp: 0, sf: 0 }
  );

  const avg = total.ab ? (total.hits / total.ab).toFixed(3).replace(/^0/, "") : ".000";
  const obpDenominator = total.ab + total.bb + total.hbp + total.sf;
  const obp = obpDenominator
    ? ((total.hits + total.bb + total.hbp) / obpDenominator).toFixed(3).replace(/^0/, "")
    : ".000";
  const slg = total.ab ? (total.tb / total.ab).toFixed(3).replace(/^0/, "") : ".000";
  const ops = (parseMetricNumber(obp) + parseMetricNumber(slg)).toFixed(3).replace(/^0/, "");

  return [
    { label: t("summaryGames"), value: total.games },
    { label: t("summaryHits"), value: total.hits },
    { label: t("summaryRuns"), value: total.runs },
    { label: t("summaryRbi"), value: total.rbi },
    { label: t("summaryHr"), value: total.hr },
    { label: t("summarySb"), value: total.sb },
    { label: t("summaryAvg"), value: avg },
    { label: t("summaryOps"), value: ops },
  ];
}

function buildPitcherSummary(games) {
  const total = games.reduce(
    (acc, game) => {
      const stat = game.stat || {};
      acc.games += 1;
      acc.outs += stat.outs || convertInningsToOuts(stat.inningsPitched);
      acc.er += stat.earnedRuns || 0;
      acc.hits += stat.hits || 0;
      acc.bb += stat.baseOnBalls || 0;
      acc.so += stat.strikeOuts || 0;
      return acc;
    },
    { games: 0, outs: 0, er: 0, hits: 0, bb: 0, so: 0 }
  );

  const innings = total.outs / 3;
  const era = innings ? ((total.er * 9) / innings).toFixed(2) : "0.00";
  const whip = innings ? ((total.hits + total.bb) / innings).toFixed(2) : "0.00";

  return [
    { label: t("summaryGames"), value: total.games },
    { label: t("summaryIp"), value: formatOutsToInnings(total.outs) },
    { label: t("summaryEr"), value: total.er },
    { label: t("summarySo"), value: total.so },
    { label: t("summaryBb"), value: total.bb },
    { label: t("summaryEra"), value: era },
    { label: t("summaryWhip"), value: whip },
    { label: t("summaryHits"), value: total.hits },
  ];
}

function buildTrendData(games, split) {
  const labels = games.map((game) => game.date.slice(5));
  if (split === "pitching") {
    const metric = state.trendMetric.pitching;
    return {
      labels,
      title: getTrendMetricOptions("pitching").find((option) => option.key === metric)?.label || t("trendMetricPitchingEra"),
      values: games.map((game) => {
        const stat = game.stat || {};
        const outs = stat.outs || convertInningsToOuts(stat.inningsPitched);
        const innings = outsToInningsFloat(outs);
        if (metric === "whip") {
          if (!innings) return (stat.hits || 0) + (stat.baseOnBalls || 0);
          return ((stat.hits || 0) + (stat.baseOnBalls || 0)) / innings;
        }
        if (metric === "ipso") {
          return innings + (stat.strikeOuts || 0);
        }
        return innings ? ((stat.earnedRuns || 0) * 9) / innings : 0;
      }),
    };
  }
  const metric = state.trendMetric.hitting;
  return {
    labels,
    title: getTrendMetricOptions("hitting").find((option) => option.key === metric)?.label || t("trendMetricHittingOps"),
    values: games.map((game) => {
      const stat = game.stat || {};
      if (metric === "avg") return parseMetricNumber(stat.avg);
      if (metric === "obp") return parseMetricNumber(stat.obp);
      if (metric === "slg") return parseMetricNumber(stat.slg);
      if (metric === "hitsRbi") return (stat.hits || 0) + (stat.rbi || 0);
      return parseMetricNumber(stat.ops);
    }),
  };
}

function formatVenue(game) {
  return game.isHome ? t("home") : t("away");
}

function formatResult(game) {
  return game.isWin ? t("win") : t("loss");
}

function inferRole(player) {
  const abbreviation = player.primaryPosition?.abbreviation || "";
  if (abbreviation === "TWP") {
    return "twoWay";
  }
  const pitcherCodes = new Set(["P", "SP", "RP", "CP"]);
  if (pitcherCodes.has(abbreviation) || player.primaryPosition?.type === "Pitcher") {
    return "pitcher";
  }
  return "hitter";
}

function resolvedSplitForPlayer(player) {
  const role = inferRole(player);
  if (role === "pitcher") {
    return "pitching";
  }
  if (role === "hitter") {
    return "hitting";
  }
  if (state.splitMode === "pitching") {
    return "pitching";
  }
  if (state.splitMode === "hitting") {
    return "hitting";
  }
  return "hitting";
}

function drawTrendChart(trend) {
  const canvas = el.trendCanvas;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  if (!trend.values.length) {
    return;
  }

  const padding = { top: 20, right: 20, bottom: 28, left: 36 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...trend.values);
  const minValue = Math.min(...trend.values);
  const range = maxValue - minValue || 1;

  ctx.strokeStyle = "rgba(17, 17, 17, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.lineTo(width - padding.right, height - padding.bottom);
  ctx.stroke();

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  trend.values.forEach((value, index) => {
    const x =
      padding.left +
      (trend.values.length === 1 ? plotWidth / 2 : (plotWidth * index) / (trend.values.length - 1));
    const y = padding.top + ((maxValue - value) / range) * plotHeight;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  trend.values.forEach((value, index) => {
    const x =
      padding.left +
      (trend.values.length === 1 ? plotWidth / 2 : (plotWidth * index) / (trend.values.length - 1));
    const y = padding.top + ((maxValue - value) / range) * plotHeight;
    ctx.fillStyle = "#c53b2c";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#666666";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(trend.labels[index], x, height - 9);
  });
}

function hideEmptyState() {
  el.emptyState.hidden = true;
}

function clearRenderedData() {
  el.summaryCards.innerHTML = "";
  el.statsTableHead.innerHTML = "";
  el.statsTableBody.innerHTML = "";
  el.trendCaption.textContent = "";
  if (el.playerHeadshot) {
    el.playerHeadshot.hidden = true;
    el.playerHeadshot.removeAttribute("src");
  }
  if (el.teamLogo) {
    el.teamLogo.hidden = true;
    el.teamLogo.removeAttribute("src");
  }
  const ctx = el.trendCanvas.getContext("2d");
  ctx.clearRect(0, 0, el.trendCanvas.width, el.trendCanvas.height);
}

function showEmptyState() {
  clearRenderedData();
  el.emptyState.hidden = false;
  el.resultsSection.hidden = true;
}

function renderSummaryCards(cards) {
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

function renderTable(columns, games) {
  el.statsTableHead.innerHTML = `<tr>${columns.map((column) => `<th>${column.label}</th>`).join("")}</tr>`;
  el.statsTableBody.innerHTML = games
    .map(
      (game) =>
        `<tr>${columns.map((column) => `<td>${column.render(game)}</td>`).join("")}</tr>`
    )
    .join("");
}

function formatRole(role) {
  if (role === "pitching") {
    return t("rolePitcher");
  }
  if (role === "twoWay") {
    return t("roleTwoWay");
  }
  return t("roleHitter");
}

function teamLogoUrl(teamId) {
  return teamId ? `https://www.mlbstatic.com/team-logos/${teamId}.svg` : "";
}

function playerHeadshotUrl(playerId) {
  return playerId
    ? `https://img.mlbstatic.com/mlb-photos/image/upload/w_360,q_auto:best/v1/people/${playerId}/headshot/67/current`
    : "";
}

function updateTeamSelectLogo() {
  if (!el.teamSelectLogo) return;
  if (!state.selectedTeamId) {
    el.teamSelectLogo.hidden = true;
    el.teamSelectLogo.removeAttribute("src");
    return;
  }
  el.teamSelectLogo.src = teamLogoUrl(state.selectedTeamId);
  el.teamSelectLogo.alt = "";
  el.teamSelectLogo.hidden = false;
}

function renderPlayerVisuals(player) {
  if (el.playerHeadshot) {
    el.playerHeadshot.src = playerHeadshotUrl(player.id);
    el.playerHeadshot.alt = player.fullName;
    el.playerHeadshot.hidden = false;
  }
  if (el.teamLogo && player.currentTeam?.id) {
    el.teamLogo.src = teamLogoUrl(player.currentTeam.id);
    el.teamLogo.alt = player.currentTeam.name || "";
    el.teamLogo.hidden = false;
  }
}

function updateUrl() {
  const params = new URLSearchParams();
  params.set("lang", state.language);
  if (state.selectedTeamId) params.set("teamId", state.selectedTeamId);
  if (state.selectedPlayer?.id) params.set("playerId", String(state.selectedPlayer.id));
  if (state.rangeMode) params.set("rangeMode", state.rangeMode);
  if (state.rangeMode === "since" && el.startDateInput.value) {
    params.set("startDate", el.startDateInput.value);
  }
  if (state.rangeMode === "recent") params.set("games", el.gameCountSelect.value);
  if (state.splitMode !== "auto") params.set("split", state.splitMode);
  if (state.trendMetric.hitting !== "ops") params.set("hTrend", state.trendMetric.hitting);
  if (state.trendMetric.pitching !== "era") params.set("pTrend", state.trendMetric.pitching);
  params.set("hCols", state.visibleColumns.hitting.join(","));
  params.set("pCols", state.visibleColumns.pitching.join(","));
  history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  window.dispatchEvent(new Event("codex:url-updated"));
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get("lang");
  if (lang && translations[lang]) state.language = lang;
  const teamId = params.get("teamId");
  if (teamId) state.selectedTeamId = teamId;
  const playerId = params.get("playerId");
  const rangeMode = params.get("rangeMode");
  if (rangeMode === "since" || rangeMode === "recent") state.rangeMode = rangeMode;
  const startDate = params.get("startDate");
  const games = params.get("games");
  const split = params.get("split");
  if (split === "hitting" || split === "pitching") state.splitMode = split;
  const hTrend = params.get("hTrend");
  const pTrend = params.get("pTrend");
  if (hTrend) state.trendMetric.hitting = hTrend;
  if (pTrend) state.trendMetric.pitching = pTrend;
  const hCols = params.get("hCols");
  const pCols = params.get("pCols");
  if (hCols) state.visibleColumns.hitting = hCols.split(",").filter(Boolean);
  if (pCols) state.visibleColumns.pitching = pCols.split(",").filter(Boolean);
  state.queryState = { playerId, startDate, games };
}

function updateRangeModeUI() {
  const sinceMode = state.rangeMode === "since";
  el.startDateInput.disabled = !sinceMode;
  el.gameCountSelect.disabled = sinceMode;
  if (!sinceMode && !el.gameCountSelect.value) {
    el.gameCountSelect.value = "5";
  }
}

function buildSettingsUI() {
  const mount = document.createElement("section");
  mount.className = "app-settings";
  mount.innerHTML = `
    <div class="app-settings__head">
      <strong data-settings-title></strong>
    </div>
    <div class="app-settings__grid">
      <label class="app-settings__field">
        <span data-range-mode-label></span>
        <div id="rangeModeSegment" class="segmented">
          <button type="button" data-range-mode="recent"></button>
          <button type="button" data-range-mode="since"></button>
        </div>
      </label>
      <label class="app-settings__field">
        <span data-split-mode-label></span>
        <div id="splitModeSegment" class="segmented">
          <button type="button" data-split-mode="auto"></button>
          <button type="button" data-split-mode="hitting"></button>
          <button type="button" data-split-mode="pitching"></button>
        </div>
      </label>
      <label class="app-settings__field app-settings__field--full">
        <span data-trend-metric-label></span>
        <div id="trendMetricSegment" class="segmented segmented--wrap"></div>
      </label>
    </div>
    <div class="column-controls">
      <details open>
        <summary data-hitting-columns-title></summary>
        <div id="hittingColumnsWrap" class="column-checklist"></div>
      </details>
      <details>
        <summary data-pitching-columns-title></summary>
        <div id="pitchingColumnsWrap" class="column-checklist"></div>
      </details>
    </div>
  `;
  el.statusMessage.parentNode.insertBefore(mount, el.statusMessage.nextSibling);
  el.settingsMount = mount;
  el.rangeModeSegment = mount.querySelector("#rangeModeSegment");
  el.splitModeSegment = mount.querySelector("#splitModeSegment");
  el.trendMetricSegment = mount.querySelector("#trendMetricSegment");
  el.hittingColumnsWrap = mount.querySelector("#hittingColumnsWrap");
  el.pitchingColumnsWrap = mount.querySelector("#pitchingColumnsWrap");
}

function renderSettingsUI() {
  if (!el.settingsMount) buildSettingsUI();

  el.settingsMount.querySelector("[data-settings-title]").textContent = t("settingsTitle");
  el.settingsMount.querySelector("[data-range-mode-label]").textContent = t("rangeModeLabel");
  el.settingsMount.querySelector("[data-split-mode-label]").textContent = t("splitModeLabel");
  el.settingsMount.querySelector("[data-trend-metric-label]").textContent = t("trendMetricLabel");
  el.settingsMount.querySelector("[data-hitting-columns-title]").textContent = t("hittingColumnsTitle");
  el.settingsMount.querySelector("[data-pitching-columns-title]").textContent = t("pitchingColumnsTitle");

  const rangeButtons = el.rangeModeSegment.querySelectorAll("button");
  rangeButtons[0].textContent = t("rangeModeRecent");
  rangeButtons[1].textContent = t("rangeModeSince");
  rangeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.rangeMode === state.rangeMode);
  });

  const splitButtons = el.splitModeSegment.querySelectorAll("button");
  splitButtons[0].textContent = t("splitModeAuto");
  splitButtons[1].textContent = t("splitModeHitting");
  splitButtons[2].textContent = t("splitModePitching");
  const canSwitchSplit = inferRole(state.selectedPlayer || {}) === "twoWay";
  splitButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.splitMode === state.splitMode);
    button.disabled = !canSwitchSplit && button.dataset.splitMode !== "auto";
  });

  const activeSplit = resolvedSplitForPlayer(state.selectedPlayer || {});
  ensureValidTrendMetric(activeSplit);
  const trendOptions = getTrendMetricOptions(activeSplit);
  el.trendMetricSegment.innerHTML = trendOptions
    .map(
      (option) =>
        `<button type="button" data-trend-split="${activeSplit}" data-trend-metric="${option.key}" class="${state.trendMetric[activeSplit] === option.key ? "is-active" : ""}">${option.label}</button>`
    )
    .join("");

  renderColumnChecklist("hitting");
  renderColumnChecklist("pitching");
  updateRangeModeUI();
}

function renderColumnChecklist(split) {
  const defs = buildColumnDefinitions()[split];
  const wrap = split === "hitting" ? el.hittingColumnsWrap : el.pitchingColumnsWrap;
  const selected = state.visibleColumns[split];
  wrap.innerHTML = defs
    .map(
      (column) => `
        <label class="column-option">
          <input type="checkbox" data-column-split="${split}" value="${column.key}" ${selected.includes(column.key) ? "checked" : ""} />
          <span>${column.label}</span>
        </label>
      `
    )
    .join("");
}

function renderTeamOptions() {
  const current = state.selectedTeamId;
  const options = [
    `<option value="">${t("allTeamsOption")}</option>`,
    ...state.teams.map(
      (team) =>
        `<option value="${team.id}" ${String(team.id) === String(current) ? "selected" : ""}>${team.name}</option>`
    ),
  ];
  el.teamSelect.innerHTML = options.join("");
  updateTeamSelectLogo();
  syncCustomSelects();
}

function renderRosterOptions() {
  if (!state.selectedTeamId) {
    el.playerSelect.disabled = true;
    el.playerSelect.innerHTML = `<option value="">${t("selectTeamFirst")}</option>`;
    updateTeamSelectLogo();
    syncCustomSelects();
    return;
  }

  el.playerSelect.disabled = false;
  const options = [`<option value="">${t("choosePlayer")}</option>`];
  for (const player of state.roster) {
    const selected =
      state.selectedPlayer && Number(state.selectedPlayer.id) === Number(player.id)
        ? "selected"
        : "";
    options.push(
      `<option value="${player.id}" ${selected}>${player.name} ${player.position ? `(${player.position})` : ""}</option>`
    );
  }
  el.playerSelect.innerHTML = options.join("");
  updateTeamSelectLogo();
  syncCustomSelects();
}

function renderSearchResults(players) {
  el.searchResults.hidden = false;
  const heading = `<p class="player-meta">${t("directSearchResults")}</p>`;
  const cards = players
    .map((player) => {
      const team = player.currentTeam?.name || t("unknown");
      const teamId = player.currentTeam?.id;
      const position = player.primaryPosition?.abbreviation || t("unknown");
      return `
        <article class="search-result">
          <div class="search-result__head">
            <img class="search-result__media" src="${playerHeadshotUrl(player.id)}" alt="${player.fullName}" />
            <div>
              <h4>${player.fullName}</h4>
              <p class="search-result__teamline">
                ${teamId ? `<img class="search-result__team-logo" src="${teamLogoUrl(teamId)}" alt="" />` : ""}
                <span>${team}</span>
              </p>
              <p>${position}</p>
            </div>
          </div>
          <button type="button" data-player-id="${player.id}">${t("choosePlayer")}</button>
        </article>
      `;
    })
    .join("");
  el.searchResults.innerHTML = heading + cards;
}

function ensureCustomSelect(selectEl, kind) {
  const existing = selectEl.parentNode.querySelector(".custom-select");
  if (existing) {
    return existing;
  }

  const root = document.createElement("div");
  root.className = "custom-select";
  root.innerHTML = `
    <button type="button" class="custom-select__button" aria-expanded="false">
      <img class="custom-select__media" alt="" hidden />
      <span class="custom-select__label"></span>
      <span class="custom-select__caret">▾</span>
    </button>
    <div class="custom-select__menu" hidden></div>
  `;
  selectEl.style.display = "none";
  selectEl.parentNode.appendChild(root);

  const button = root.querySelector(".custom-select__button");
  const menu = root.querySelector(".custom-select__menu");
  const media = root.querySelector(".custom-select__media");
  const label = root.querySelector(".custom-select__label");

  root.__render = () => {
    const options = [...selectEl.options];
    const selectedOption = options.find((option) => option.value === selectEl.value) || options[0];
    label.textContent = selectedOption?.textContent || "";
    const mediaUrl =
      kind === "team" && selectedOption?.value
        ? teamLogoUrl(selectedOption.value)
        : kind === "player" && selectedOption?.value
          ? playerHeadshotUrl(selectedOption.value)
          : "";
    if (mediaUrl) {
      media.src = mediaUrl;
      media.hidden = false;
    } else {
      media.hidden = true;
      media.removeAttribute("src");
    }
    button.disabled = selectEl.disabled;
    menu.innerHTML = options
      .map((option) => {
        const imgUrl =
          kind === "team" && option.value
            ? teamLogoUrl(option.value)
            : kind === "player" && option.value
              ? playerHeadshotUrl(option.value)
              : "";
        return `
          <button type="button" class="custom-select__option ${option.value === selectEl.value ? "is-selected" : ""}" data-value="${option.value}">
            ${imgUrl ? `<img class="custom-select__media" src="${imgUrl}" alt="" />` : `<span></span>`}
            <span>${option.textContent}</span>
          </button>
        `;
      })
      .join("");
  };

  button.addEventListener("click", () => {
    if (button.disabled) return;
    const open = menu.hidden;
    document.querySelectorAll(".custom-select__menu").forEach((node) => {
      node.hidden = true;
      node.parentNode.querySelector(".custom-select__button")?.setAttribute("aria-expanded", "false");
    });
    menu.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
  });

  menu.addEventListener("click", (event) => {
    const option = event.target.closest(".custom-select__option[data-value]");
    if (!option) return;
    selectEl.value = option.dataset.value;
    selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
  });

  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) {
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }
  });

  return root;
}

function syncCustomSelects() {
  el.teamDropdown = ensureCustomSelect(el.teamSelect, "team");
  el.playerDropdown = ensureCustomSelect(el.playerSelect, "player");
  el.teamDropdown.__render();
  el.playerDropdown.__render();
}

function applyTranslations() {
  document.documentElement.lang = state.language;
  document.title = t("pageTitle");
  el.languageSelect.value = state.language;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  el.playerSearchInput.placeholder =
    state.language === "zh-Hant" ? "例如：Shohei Ohtani" : "Example: Shohei Ohtani";
  renderTeamOptions();
  renderRosterOptions();
  updateTeamSelectLogo();
  syncCustomSelects();
  renderSettingsUI();
  if (state.searchResultsPlayers.length) renderSearchResults(state.searchResultsPlayers);
  if (state.lastRendered) {
    renderResults(
      state.lastRendered.player,
      state.lastRendered.games,
      state.lastRendered.split,
      state.lastRendered.startDate
    );
  }
}

async function loadTeams() {
  setStatus(t("loadingTeams"));
  const data = await fetchJson("/teams", { sportId: 1 });
  state.teams = data.teams.slice().sort((a, b) => a.name.localeCompare(b.name, "en"));
  renderTeamOptions();
  setStatus("");
}

async function loadRoster(teamId) {
  if (!teamId) {
    state.roster = [];
    renderRosterOptions();
    return;
  }
  setStatus(t("loadingRoster"));
  if (state.rosterCache.has(teamId)) {
    state.roster = state.rosterCache.get(teamId);
    renderRosterOptions();
    setStatus(t("rosterLoaded"));
    return;
  }
  const data = await fetchJson(`/teams/${teamId}/roster`, { rosterType: "active" });
  const roster = data.roster
    .map((entry) => ({
      id: entry.person.id,
      name: entry.person.fullName,
      position: entry.position?.abbreviation || "",
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
  state.rosterCache.set(teamId, roster);
  state.roster = roster;
  renderRosterOptions();
  setStatus(t("rosterLoaded"));
}

async function getPlayerDetails(playerId) {
  if (state.playerDetailCache.has(playerId)) {
    return state.playerDetailCache.get(playerId);
  }
  const data = await fetchJson(`/people/${playerId}`, { hydrate: "currentTeam" });
  const player = data.people?.[0];
  if (!player) {
    throw new Error("Player not found");
  }
  state.playerDetailCache.set(playerId, player);
  return player;
}

async function selectPlayerById(playerId) {
  const player = await getPlayerDetails(playerId);
  const currentTeamId = player.currentTeam?.id ? String(player.currentTeam.id) : "";
  if (currentTeamId && currentTeamId !== state.selectedTeamId) {
    state.selectedTeamId = currentTeamId;
    await loadRoster(currentTeamId);
  }
  state.selectedPlayer = player;
  if (inferRole(player) !== "twoWay") {
    state.splitMode = "auto";
  }
  hideEmptyState();
  el.resultsSection.hidden = true;
  clearRenderedData();
  renderRosterOptions();
  renderSettingsUI();
  updateUrl();
  setStatus(t("readyToLoad"));
}

async function searchPlayersByName() {
  const query = el.playerSearchInput.value.trim();
  if (!query) {
    setStatus(t("searchPrompt"), true);
    return;
  }
  setStatus(t("loadingSearch"));
  el.searchResults.hidden = false;
  el.searchResults.innerHTML = "";

  const data = await fetchJson("/people/search", { names: query });
  const rawResults = data.people ?? [];
  const normalizedQuery = normalizeName(query);
  const ranked = rawResults
    .filter((player) => player.isPlayer)
    .sort((a, b) => {
      const aExact = normalizeName(a.fullName) === normalizedQuery ? 1 : 0;
      const bExact = normalizeName(b.fullName) === normalizedQuery ? 1 : 0;
      return bExact - aExact || a.fullName.localeCompare(b.fullName, "en");
    })
    .slice(0, 8);

  if (!ranked.length) {
    state.searchResultsPlayers = [];
    el.searchResults.innerHTML = `<p>${t("noSearchResults")}</p>`;
    setStatus(t("noSearchResults"), true);
    return;
  }

  const withDetails = await Promise.all(
    ranked.map(async (player) => {
      try {
        return await getPlayerDetails(player.id);
      } catch {
        return player;
      }
    })
  );
  state.searchResultsPlayers = withDetails;
  renderSearchResults(withDetails);
  setStatus("");
}

async function fetchGameLogs(player, split) {
  const startDate = state.rangeMode === "since" ? el.startDateInput.value : "";
  const season = getSeasonFromDate(startDate);
  const data = await fetchJson(`/people/${player.id}/stats`, {
    stats: "gameLog",
    group: split,
    season,
  });
  let games = data.stats?.[0]?.splits?.slice() ?? [];
  if (startDate) {
    games = games.filter((game) => game.date >= startDate);
  }
  games.sort((a, b) => a.date.localeCompare(b.date));
  if (state.rangeMode === "recent") {
    games = games.slice(-Number(el.gameCountSelect.value));
  }
  return games;
}

function activeColumnsForSplit(split) {
  const definitions = buildColumnDefinitions()[split];
  const selected = state.visibleColumns[split];
  return definitions.filter((column) => selected.includes(column.key));
}

function renderResults(player, games, split, startDate) {
  state.lastRendered = { player, games, split, startDate };
  hideEmptyState();
  el.resultsSection.hidden = false;

  const teamName = player.currentTeam?.name || t("unknown");
  const position = player.primaryPosition?.abbreviation || t("unknown");
  el.playerMeta.textContent = `${teamName} • ${position}`;
  el.playerName.textContent = player.fullName;
  const contextPrefix =
    state.rangeMode === "since"
      ? `${t("fromLabel")} ${startDate}`
      : `${t("sampleLabel")} ${games.length} ${t("gamesLabel")}`;
  el.playerContext.textContent = `${contextPrefix} • ${games[0]?.date || "-"} ${t("toLabel")} ${games.at(-1)?.date || "-"}`;
  el.playerRoleChip.textContent = formatRole(split);
  el.sampleChip.textContent = `${games.length} ${t("gamesLabel")}`;
  renderPlayerVisuals(player);

  const summaryCards = split === "pitching" ? buildPitcherSummary(games) : buildHitterSummary(games);
  renderSummaryCards(summaryCards);

  const trend = buildTrendData(games, split);
  el.trendCaption.textContent = trend.title;
  drawTrendChart(trend);

  renderTable(activeColumnsForSplit(split), games);
  updateUrl();
}

async function loadPlayerGames() {
  if (!state.selectedPlayer) {
    setStatus(t("selectPlayerPrompt"), true);
    return;
  }

  setStatus(t("loadingGames"));
  const split = resolvedSplitForPlayer(state.selectedPlayer);
  const startDate = state.rangeMode === "since" ? el.startDateInput.value : "";
  const games = await fetchGameLogs(state.selectedPlayer, split);

  if (!games.length) {
    state.lastRendered = null;
    showEmptyState();
    setStatus(t("noGames"), true);
    updateUrl();
    return;
  }

  renderResults(state.selectedPlayer, games, split, startDate);
  setStatus(t("gamesLoaded"));
}

function handleSearchResultClick(event) {
  const button = event.target.closest("button[data-player-id]");
  if (!button) return;
  const playerId = Number(button.dataset.playerId);
  selectPlayerById(playerId).catch((error) => setStatus(error.message, true));
}

function handleColumnToggle(event) {
  const input = event.target.closest("input[type='checkbox'][data-column-split]");
  if (!input) return;
  const split = input.dataset.columnSplit;
  const current = new Set(state.visibleColumns[split]);
  if (input.checked) {
    current.add(input.value);
  } else if (current.size > 1) {
    current.delete(input.value);
  } else {
    input.checked = true;
    return;
  }
  state.visibleColumns[split] = [...current];
  updateUrl();
  if (state.lastRendered && state.lastRendered.split === split) {
    renderResults(
      state.lastRendered.player,
      state.lastRendered.games,
      state.lastRendered.split,
      state.lastRendered.startDate
    );
  }
}

function rerenderTrendIfNeeded() {
  if (!state.lastRendered) return;
  const trend = buildTrendData(state.lastRendered.games, state.lastRendered.split);
  el.trendCaption.textContent = trend.title;
  drawTrendChart(trend);
  updateUrl();
}

function bindEvents() {
  el.languageSelect.addEventListener("change", () => {
    state.language = el.languageSelect.value;
    applyTranslations();
    updateUrl();
  });

  el.teamSelect.addEventListener("change", async () => {
    state.selectedTeamId = el.teamSelect.value;
    state.selectedPlayer = null;
    state.lastRendered = null;
    el.playerSelect.value = "";
    el.searchResults.hidden = true;
    showEmptyState();
    await loadRoster(state.selectedTeamId);
    updateUrl();
  });

  el.playerSelect.addEventListener("change", async () => {
    const playerId = Number(el.playerSelect.value);
    if (!playerId) {
      state.selectedPlayer = null;
      state.lastRendered = null;
      showEmptyState();
      updateUrl();
      return;
    }
    await selectPlayerById(playerId);
  });

  el.playerSearchButton.addEventListener("click", () => {
    searchPlayersByName().catch((error) => setStatus(error.message, true));
  });

  el.playerSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchPlayersByName().catch((error) => setStatus(error.message, true));
    }
  });

  el.loadButton.addEventListener("click", () => {
    loadPlayerGames().catch((error) => setStatus(error.message, true));
  });

  el.searchResults.addEventListener("click", handleSearchResultClick);

  el.rangeModeSegment.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-range-mode]");
    if (!button) return;
    state.rangeMode = button.dataset.rangeMode;
    updateRangeModeUI();
    renderSettingsUI();
    updateUrl();
  });

  el.splitModeSegment.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-split-mode]");
    if (!button || button.disabled) return;
    state.splitMode = button.dataset.splitMode;
    renderSettingsUI();
    updateUrl();
  });

  el.trendMetricSegment.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-trend-metric][data-trend-split]");
    if (!button) return;
    const split = button.dataset.trendSplit;
    const metric = button.dataset.trendMetric;
    state.trendMetric[split] = metric;
    renderSettingsUI();
    rerenderTrendIfNeeded();
  });

  el.startDateInput.addEventListener("change", () => {
    if (el.startDateInput.value) {
      state.rangeMode = "since";
      updateRangeModeUI();
    }
    updateUrl();
  });

  el.gameCountSelect.addEventListener("change", updateUrl);
  el.settingsMount.addEventListener("change", handleColumnToggle);

  window.addEventListener("resize", () => {
    if (state.lastRendered) {
      drawTrendChart(buildTrendData(state.lastRendered.games, state.lastRendered.split));
    }
  });
}

async function applyQueryState() {
  if (state.queryState?.startDate) {
    el.startDateInput.value = state.queryState.startDate;
  } else {
    setDefaultStartDate();
  }
  if (state.queryState?.games) {
    el.gameCountSelect.value = state.queryState.games;
  }
  updateRangeModeUI();

  if (state.selectedTeamId) {
    await loadRoster(state.selectedTeamId);
  }

  if (state.queryState?.playerId) {
    await selectPlayerById(Number(state.queryState.playerId));
    await loadPlayerGames();
  } else {
    showEmptyState();
  }
}

async function init() {
  injectSharedStyles();
  readUrlState();
  buildSettingsUI();
  applyTranslations();
  await loadTeams();
  await applyQueryState();
  bindEvents();
  renderSettingsUI();
  updateUrl();
}

init().catch((error) => {
  setStatus(error.message, true);
});
