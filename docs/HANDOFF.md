# 專案交接 — `go-19x19`

## 目標與使用情境
- 輕量純 JS 19×19 圍棋 Web App（MIT 授權），全裝置支援（手機 `390×844` 與桌機 `1280×800`），內建手機 19 路浮動 5×5 放大準星＋二段確認防誤觸、中國／日本雙規則、0–9 讓子、即時形勢判斷、6 級校準 AI、名局打譜／死活題庫、擺殘局、SGF 存讀譜與線上 P2P 4 碼開房＋最多 8 人觀戰。

## 本輪版本與狀態（2026-12-26 `v003` REVIEW.md Top 3 與關鍵 Bug 修繕）
- 版本：`v002` → **`v003`**（`offline.html` 已同步重建）。
- 正式網址：`https://peterkuo.github.io/go-19x19/`
- 規範基準：對齊 `webapp-kit` 最新規範（含 R098 Top Layer Toast、R099 破壞性操作防誤觸、R100 手機首屏與 44px 熱區）。

## 本次完成項目（`v003`）
1. **修復 19×19 SVG 邊線棋子壓座標**：將 `renderBoard()` 與 `index.html` 的 `VIEW` 由 `600` 調整為 `624`（`PAD = 42, STEP = 30`），座標移至 `x = 16`、`y = 20`，徹底拉開第 1 路棋子（`r = 13.8`）與左側 `10–19`／頂部 `A–T` 座標字間距。
2. **修復手機 5×5 放大準星與確認列邊界 Bug**：
   - 觸控確認啟用時為 `#boardWrap` 加上 `.touch-lock`（`touch-action: none`），補齊 `#boardSvg` `pointercancel` 清理，杜絕邊緣滑動斷觸與幽靈放大鏡。
   - `renderLoupe` 在手指靠近頂部（`clientY - rect.top < 155`）自動翻轉顯示於手指下方（`.is-below`），且對已佔點／禁著點以 `--danger` 紅框警示（`.is-illegal`）。
   - 待確認落點於底部第 1–4 路（`r >= 15`）時，`#touchConfirmBar` 自動翻轉至棋盤頂緣（`.is-top`）避免遮擋落點；切換 `Pass / Redo / Swap / Eval / Territory` 與進入擺盤時一併 `clearTouchPending()`。
3. **首屏 80/20 瘦身、44px 熱區與 R099 防誤觸**：
   - `#language` 由頂欄收進 `#helpDialog` `.prefs-box`（18 語系補齊 `languageLabel`），手機 `390px` 頂欄維持單行不換行。
   - `.mini-pill, .mini-sel, .pill-btn, .small-btn` 統一拉高至 `min-height: var(--tap-min)`（`44px`）。
   - 移除 `#modesDialog` 中與頂欄重複的 `#notationModeBtn`；`#setupClearBtn` 與 `#resignMenuBtn` 皆改為二次點擊確認（3.5s 自動復位，18 語系補齊 `setupClearConfirm` / `resignConfirm`）。
   - 手機端（`< 860px`）以 CSS `order` 將 `#moveLog` 移至 `#playBar` 之後，讓棋盤與操作列優先對齊單手拇指區。
4. **改善 `Evaluate` 同步卡頓與分享圖戰報資訊條**：
   - `refreshEval()` 改為非同步排程（`evalSeq` 防競態、先畫落子再於 `#statusMeta` 顯示 18 語系 `evalComputing` 並回填勝率徽章），調整計算預算為 `120 / 260 / 480ms`。
   - `exportBoardPng` 升級為 `920×980`，底部新增 `60px` 暖紙資訊條（App 標題、規則、貼目、手數／提子或勝負結果）。
   - 修正 `README.md` 純 JS AI 定位說明與 `locales.js` `zh-TW` `studyDesc`「9 路」筆誤為「19 路」。

## 前一輪版本紀錄（2026-12-25 `v002` R2 規範升級與打磨）
- 版本：`v001` → **`v002`**（已將 `v001` commit `eb3b63f` 封存至 `history/v001.html` 並更新 `history/index.json`）。
- 正式網址：`https://peterkuo.github.io/go-19x19/`
- 規範基準：對齊 `webapp-kit` `d6540e5`（四層知識庫、防禦性前端、Design Tokens、WCAG AA、R053 分享、GitHub Actions CI）。

## 本次完成項目
1. **四層 `docs/KNOWLEDGE.md` 重整**：依最新範本建立四層結構（願景／憲法／真人原話、技術真相與取捨、核心決策與踩坑、收件區），保留所有既有憲法原則與技術事實。
2. **防禦性前端底線**：
   - `localStorage` 統一收斂至 `go-19x19.prefs.v1` JSON（`schemaVersion: 1`），自動遷移舊鍵、全 `try/catch` 包裝，損毀 JSON 安全降級不白屏。
   - 新增全域 `window.error` / `unhandledrejection` 逃生橫幅（`#errorEscape`），提供 18 語系「重設設定／重新載入」自救按鈕（採 `location.replace` 以符合離線檢查）。
   - 確認零外部執行期 CDN 依賴（Zero CDN Drift）。
3. **系列一致性與 UI 專業打磨**：
   - 補齊 `--line`、`--tap-min: 44px`、全控制項 `:focus-visible`、`@media (prefers-reduced-motion: reduce)`、按鍵微觸感回饋與棋盤細微內外光影。
   - `--muted` 由 `#6e6a61` 調深為 `#5a564e` 以確保所有表面達 WCAG AA 對比；頂欄按鍵、關閉鈕、分段鈕與觸控確認列均 ≥ 44×44px，手機 `390×844` 0px 水平溢位。
   - Toast 改為平滑淡入淡出、`1800ms` 自動收起且零版面抖動；補齊 `?` 開說明、`Esc` 取消觸控確認／關彈窗（搭配既有 `Ctrl/⌘+S` 下載離線檔）。
   - 補齊 Open Graph（`og:type`、`og:title`、`og:description`）與 18 語系可及性標籤（`aria-label` / `title`）。
4. **R053 分享按鈕強化**：頂欄 `#quickShareBtn` 開啟 `#shareDialog`，新增 `#shareAppBtn` 優先呼叫 `navigator.share`、不支援時複製乾淨正式網址（不含 `?room=` / `?pos=`）並顯示 1.8s Toast；PNG 匯出亦支援系統 Share Sheet 降級下載。
5. **Bug 修復**：
   - 修正 `app.js` 共 7 處 `E.createState(...)` 漏傳 `ruleset` 的問題（重整、擺殘局開打、退回打譜、分享網址與觀戰同步），並於 `buildShareUrl()` 補齊 `r=jp`。
   - 修正 `tools/history.mjs` 與 `tools/directory-names.mjs` 殘留之 `go-9x9` 字串。
   - 修正 `exportBoardPng` 缺少 `img.onerror` 回收 ObjectURL 與提示的問題。
6. **GitHub Actions CI 與煙霧腳本**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（並由 `tools/preview.mjs` 匯出 `isAllowedPreviewFile`）。

## 本機預覽、測試、建置及發布指令
- 封存舊版：`node tools/history.mjs <40-char-commit>`
- 編下一版＋離線打包：`node tools/prepare-preview.mjs`
- 規範驗證：`node --test tools/verify.mjs`（11/11 PASS）
- 6 道驗收：`node tools/audit-go.mjs && node tools/audit-mutation.mjs`
- 分級校準：`node tools/calibrate-levels.mjs 12`（`L6vL5` 既有 100.0% WARN）
- 煙霧測試：`node tools/smoke.mjs`（需 Playwright；CI 執行）
- 預覽：`node tools/preview.mjs 4193`

## 已測項目與結果（`v003`）
- `node tools/prepare-preview.mjs`：`Preview v003`（`version.js` 編版＋`offline.html` 重建完成）
- `node --test tools/verify.mjs`：**11/11 PASS**（含 18 語系完整度與離線安全檢查）
- `node tools/audit-go.mjs`：**Gates 1, 2, 3, 5 PASS**（200 games / 13,870 moves / 0 diffs）
- `node tools/audit-mutation.mjs`：**Gate 4 12/12 KILLED**
- `node ../webapp-kit/tools/stability-lint.mjs go-19x19`：**PASS（0 error, 0 warn）**
- `node ../webapp-kit/tools/stability-smoke.mjs go-19x19`：**PASS（5/5 gates）**

## 已知限制與下一步
- `L6 vs L5` 100.0% 超出 `calibrate-levels.mjs` `65%–95%` 區間，CI 中暫以 `continue-on-error: true` 保留報告；待後續決定是否微調 L5/L6。
- 公開清單 `webApps` 由協調者統一批次同步，本輪未修改。
- 實機待測項目：iOS Safari / Android Chrome 實機觸控放大準星手感與加入主畫面獨立視窗。
