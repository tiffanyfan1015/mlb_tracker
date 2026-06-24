# MLB Player Form Tracker

小型靜態網站，部屬在 mlb.tiffanyfan.com，用 MLB Stats API 查詢 MLB 球員近況，支援：

- 先選球隊再選球員
- 直接輸入球員名字搜尋
- 查最近幾場，或指定日期起算
- 打者 / 投手 / 二刀流視角
- 趨勢指標切換
- 中英文切換
- 3 種不同版型
- 3 類頁面：球員近況 / 球隊今日比賽 / 球隊近期表現

## 專案結構

- `index.html`
  根目錄 landing page，上線後會先看到這裡，可進入 3 個版型。
- `styles.css`
  landing page 的樣式。
- `app.js`
  球員近況頁共用資料邏輯、MLB Stats API 串接、搜尋、逐場數據、URL query params、圖表與自訂 dropdown。
- `site.js`
  共用頁面 / 版型切換邏輯。
- `team-shared.js`
  球隊頁共用 API helper、統計計算與共用樣式。
- `team-today.js`
  球隊今日比賽頁邏輯。
- `team-recent.js`
  球隊近期表現頁邏輯。
- `favicon.svg`
  網站 favicon。
- `sunday-sports-section/`
  報紙 / editorial 方向版型，包含 3 類頁面。
- `swiss-dugout-board/`
  模組化資訊設計方向版型，包含 3 類頁面。
- `bold-sports-poster/`
  海報 / sports publication 方向版型，包含 3 類頁面。

## 本機執行

從這個資料夾啟動 server：

```bash
python3 -m http.server 4173
```

然後打開：

```text
http://localhost:4173
```

## 功能摘要

- 右上角 style selector，可在 3 個版型間切換
- 頁面導覽：`Player / Today / Recent`
- Team roster 載入
- Player name direct search
- 最近幾場 / 指定日期起算
- 打者 / 投手欄位自訂顯示
- 二刀流 hitting / pitching 切換
- 趨勢圖指標切換
- URL query params，可直接分享查詢條件
- 球員頭像
- 球隊 logo
- 球隊今日比賽：比分、逐局、雙方打者與投手逐項紀錄
- 球隊近期表現：近期比分、團隊摘要、趨勢圖、逐場摘要

## 資料來源

前端直接呼叫 MLB Stats API：

- Teams: `/teams?sportId=1`
- Active roster: `/teams/{teamId}/roster?rosterType=active`
- Player search: `/people/search?names=...`
- Player detail: `/people/{playerId}?hydrate=currentTeam`
- Hitting game log: `/people/{playerId}/stats?stats=gameLog&group=hitting&season=YYYY`
- Pitching game log: `/people/{playerId}/stats?stats=gameLog&group=pitching&season=YYYY`

球隊 logo 與球員頭像使用 MLB 官方靜態資源。

## 趨勢圖目前怎麼算

打者可切換：

- `OPS`
- `AVG`
- `OBP`
- `SLG`
- `H+RBI`

投手可切換：

- `ERA-by-game`
- `WHIP-by-game`
- `IP+SO`

## Cloudflare Pages 部署

這個專案現在已經是適合直接上 Cloudflare Pages 的結構。

### 1. 先把 repo 推上 GitHub

Cloudflare Pages 最方便的方式是 Git integration。接好之後：

- push 到 `main` 會更新正式站
- push 到其他 branch 會產生 preview deployment

### 2. 在 Cloudflare 建立 Pages 專案

到：

- `Workers & Pages`
- `Create application`
- `Pages`
- `Connect to Git`

然後選你的 GitHub repo。

### 3. 這個專案建議的 Build 設定

因為這是靜態網站，不需要 build step：

- `Build command`: 留空
- `Build output directory`: `.`
- `Root directory`: repo root
- `Production branch`: `main`

根目錄首頁會是 landing page，使用者可以從首頁進入 3 個版型。

### 4. 自動部署

Git integration 接上後，Cloudflare Pages 會在每次 push 時自動 build / deploy。

- `main`：正式環境
- 其他 branch：preview 環境
- GitHub PR：也可以對應 preview URL

如果未來你不想每次 push 都自動部署，也可以在 Pages 設定裡關掉 production / preview 的自動部署。

## Custom Domain

最建議的是用子網域，例如：

- `mlb.yourdomain.com`
- `baseball.yourdomain.com`

### 設定方式

1. 進入你的 Pages project
2. 打開 `Custom domains`
3. 按 `Set up a domain`
4. 輸入你要的 domain，例如 `mlb.yourdomain.com`
5. 依 Cloudflare 指示完成 DNS 設定

### 如果你的 domain 已經在 Cloudflare

Cloudflare 通常會幫你自動建立需要的 DNS 記錄。

### 如果你的 domain 不在 Cloudflare

你可以用子網域 CNAME 到：

- `<your-project>.pages.dev`

例如：

- `mlb.example.com` -> `your-project.pages.dev`

但還是要先在 Pages 的 `Custom domains` 裡把這個 domain 加進去，不要只手動加 DNS。

### Apex domain

如果你要直接用：

- `example.com`

那個網域本身必須是 Cloudflare zone，並且 nameserver 指到 Cloudflare。

### 路徑型網址

如果你想要的是：

- `example.com/mlb`

這不是 Pages 最直接的用法。通常要另外配 Worker、反向代理，或把它整合進主站 routing。  
所以目前建議先用子網域。

## 官方文件

- Cloudflare Pages Git integration:
  https://developers.cloudflare.com/pages/get-started/git-integration/
- Cloudflare Pages preview deployments:
  https://developers.cloudflare.com/pages/configuration/preview-deployments/
- Cloudflare Pages branch deployment controls:
  https://developers.cloudflare.com/pages/configuration/branch-build-controls/
- Cloudflare Pages custom domains:
  https://developers.cloudflare.com/pages/configuration/custom-domains/
