(function () {
  const THEMES = {
    sunday: {
      label: "Sunday Sports",
      base: "/sunday-sports-section/",
    },
    swiss: {
      label: "Swiss Dugout",
      base: "/swiss-dugout-board/",
    },
    poster: {
      label: "Bold Poster",
      base: "/bold-sports-poster/",
    },
  };

  const PAGE_PATHS = {
    player: "index.html",
    today: "team-today.html",
    recent: "team-recent.html",
  };

  function injectSharedSiteStyles() {
    if (document.querySelector("#site-shared-styles")) return;
    const style = document.createElement("style");
    style.id = "site-shared-styles";
    style.textContent = `
      .header-tools {
        display:flex;
        flex-wrap:wrap;
        gap:12px;
        align-items:flex-end;
        justify-content:flex-end;
      }
      .page-nav {
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        margin:0;
      }
      .page-nav a {
        color:inherit;
        text-decoration:none;
        min-height:40px;
        display:inline-flex;
        align-items:center;
        padding:0 12px;
        border:1px solid currentColor;
        background:#fff;
        font-weight:700;
      }
      .page-nav a.is-active {
        background:#111;
        color:#fff;
      }
      .page-nav--primary a {
        min-height:42px;
      }
      .page-selectors {
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        justify-content:flex-end;
      }
      .page-selectors label {
        min-width:132px;
      }
      @media (max-width: 720px) {
        .header-tools {
          width:100%;
          justify-content:flex-start;
        }
        .page-selectors {
          justify-content:flex-start;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function buildThemeUrl(themeKey, pageKey, search) {
    const theme = THEMES[themeKey];
    const pagePath = PAGE_PATHS[pageKey] || PAGE_PATHS.player;
    const suffix = pagePath === "index.html" ? "" : pagePath;
    return `${theme.base}${suffix}${search || ""}`;
  }

  function refreshPageLinks(themeKey, pageKey) {
    const search = window.location.search || "";
    document.querySelectorAll("[data-page-link]").forEach((link) => {
      const targetPage = link.dataset.pageLink;
      link.classList.toggle("is-active", targetPage === pageKey);
      link.setAttribute("href", buildThemeUrl(themeKey, targetPage, search));
    });
  }

  function initThemeAndPageNav() {
    injectSharedSiteStyles();

    const body = document.body;
    const themeKey = body.dataset.themeKey;
    const pageKey = body.dataset.pageKey;
    const themeSelect = document.querySelector("#themeSelect");
    if (themeSelect) {
      themeSelect.value = themeKey || "sunday";
      themeSelect.addEventListener("change", () => {
        const nextTheme = themeSelect.value;
        window.location.href = buildThemeUrl(nextTheme, pageKey, window.location.search || "");
      });
    }

    refreshPageLinks(themeKey, pageKey);
    window.addEventListener("popstate", () => refreshPageLinks(themeKey, pageKey));
    window.addEventListener("codex:url-updated", () => refreshPageLinks(themeKey, pageKey));
  }

  window.addEventListener("DOMContentLoaded", initThemeAndPageNav);
})();
