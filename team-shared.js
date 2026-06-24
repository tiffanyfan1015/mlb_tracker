export const API_BASE = "https://statsapi.mlb.com/api/v1";

export function teamLogoUrl(teamId) {
  return teamId ? `https://www.mlbstatic.com/team-logos/${teamId}.svg` : "";
}

export async function fetchJson(path, params = {}) {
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

export function formatDateLabel(date, language) {
  return new Intl.DateTimeFormat(language === "zh-Hant" ? "zh-TW" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "short",
  }).format(new Date(`${date}T12:00:00`));
}

export function todayLocalIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseInningsToOuts(innings) {
  const [whole, fraction = "0"] = String(innings || "0").split(".");
  return Number(whole) * 3 + Number(fraction);
}

export function outsToInningsDisplay(outs) {
  return `${Math.floor(outs / 3)}.${outs % 3}`;
}

export function computeTeamOps(batting = {}) {
  const hits = Number(batting.hits || 0);
  const atBats = Number(batting.atBats || 0);
  const walks = Number(batting.baseOnBalls || 0);
  const hbp = Number(batting.hitByPitch || 0);
  const sacFlies = Number(batting.sacFlies || 0);
  const totalBases = Number(batting.totalBases || 0);
  const obpDenominator = atBats + walks + hbp + sacFlies;
  const obp = obpDenominator ? (hits + walks + hbp) / obpDenominator : 0;
  const slg = atBats ? totalBases / atBats : 0;
  return obp + slg;
}

export function computeTeamEra(pitching = {}) {
  const outs = parseInningsToOuts(pitching.inningsPitched || "0.0");
  return outs ? (Number(pitching.earnedRuns || 0) * 27) / outs : 0;
}

export function computeTeamWhip(pitching = {}) {
  const outs = parseInningsToOuts(pitching.inningsPitched || "0.0");
  return outs ? (Number(pitching.hits || 0) + Number(pitching.baseOnBalls || 0)) / (outs / 3) : 0;
}

export function formatMetric(value, digits = 3) {
  return Number.isFinite(value) ? value.toFixed(digits) : "0.000";
}

export function getGameStatus(game) {
  return game?.status?.detailedState || game?.status?.abstractGameState || "";
}

export function getGameClock(game, language) {
  if (!game?.gameDate) return "";
  return new Intl.DateTimeFormat(language === "zh-Hant" ? "zh-TW" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(game.gameDate));
}

export function sortBatters(players = []) {
  return players
    .filter((player) => player.stats?.batting)
    .sort((a, b) => {
      const aOrder = Number(a.battingOrder || 9999);
      const bOrder = Number(b.battingOrder || 9999);
      return aOrder - bOrder || a.person.fullName.localeCompare(b.person.fullName, "en");
    });
}

export function sortPitchers(players = []) {
  return players
    .filter((player) => player.stats?.pitching)
    .sort((a, b) => {
      const aOuts = parseInningsToOuts(a.stats?.pitching?.inningsPitched || "0.0");
      const bOuts = parseInningsToOuts(b.stats?.pitching?.inningsPitched || "0.0");
      return bOuts - aOuts || a.person.fullName.localeCompare(b.person.fullName, "en");
    });
}

export function injectTeamPageStyles() {
  if (document.querySelector("#team-page-shared-styles")) return;
  const style = document.createElement("style");
  style.id = "team-page-shared-styles";
  style.textContent = `
    [hidden] { display:none !important; }
    .dual-selects {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:10px;
    }
    .scoreboard-strip {
      display:grid;
      grid-template-columns:1fr auto 1fr;
      gap:12px;
      align-items:center;
      margin-bottom:16px;
    }
    .scoreboard-team {
      display:flex;
      align-items:center;
      gap:10px;
    }
    .scoreboard-team--away { justify-content:flex-end; }
    .scoreboard-team img {
      width:34px;
      height:34px;
      object-fit:contain;
      flex:0 0 auto;
    }
    .scoreboard-team strong {
      font-size:clamp(1.6rem,3vw,2.4rem);
      line-height:1;
    }
    .scoreboard-center {
      text-align:center;
    }
    .summary-cards.summary-cards--tight {
      grid-template-columns:repeat(auto-fit,minmax(140px,1fr));
    }
    .split-panels {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:12px;
    }
    .panel-card {
      border:1px solid rgba(0,0,0,.18);
      padding:12px;
      background:rgba(255,255,255,.7);
    }
    .panel-card h4 {
      margin:0 0 10px;
      font-size:1rem;
    }
    .table-note {
      margin:0 0 8px;
      color:#666;
      font-size:13px;
    }
    .segmented-lite {
      display:flex;
      flex-wrap:wrap;
      gap:8px;
      margin-bottom:12px;
    }
    .segmented-lite button {
      min-height:36px;
      border:1px solid currentColor;
      background:transparent;
      color:inherit;
      padding:0 10px;
      font:inherit;
    }
    .segmented-lite button.is-active {
      background:#111;
      color:#fff;
    }
    .next-game-card {
      border:1px dashed currentColor;
      padding:14px;
      margin-top:14px;
    }
    @media (max-width: 900px) {
      .dual-selects,
      .split-panels,
      .scoreboard-strip {
        grid-template-columns:1fr;
      }
      .scoreboard-team,
      .scoreboard-team--away {
        justify-content:flex-start;
      }
      .scoreboard-center {
        text-align:left;
      }
    }
  `;
  document.head.appendChild(style);
}
