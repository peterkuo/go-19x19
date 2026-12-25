# 專案交接 — `go-19x19`

## 目標與使用情境
- 輕量純 JS 19×19 圍棋 Web App（MIT 授權），全裝置支援（手機 `390×844` 與桌機 `1280×800`），內建手機 19 路浮動 5×5 放大準星＋二段確認防誤觸、中國／日本雙規則、0–9 讓子、即時形勢判斷、6 級校準 AI、名局打譜／死活題庫、擺殘局、SGF 存讀譜與線上 P2P 4 碼開房＋最多 8 人觀戰。

## 使用者已確認的偏好、專案例外及原因
- 2026-12-25 使用者全權授權依專業判斷完成雙版本設計、實作、驗收並 git & gh 發布收尾。
- 憲法 10 項全數 100% 實作無省略，並於線上 P2P 實作雙方同意悔棋（Iron Law #4）。
- 雙版本架構：輕量版 `go-19x19`（MIT）＋ 特級大師版 `go-19x19-master`（WebGPU + 分片 KataGo `b20c256x2` + `b6c96` 降級，MIT）。

## 檔案分工、資料保存、版本與快取機制
- `engine.js`（19×19 規則、`Int16Array`、中國／日本雙規則、讓子 0–9、SGF/座標編解碼、64-bit Zobrist Superko）。
- `ai.js`（校準 L1–L6 搜尋、即時形勢估算、死子估算、`opponentLevel` 勝率調整）。
- `classics.js`（12 題 19 路名局／定石／死活／手筋）、`pvp.js`、`qr.js`、`app.js`、`locales.js`（18 語系）、`style.css`。
- 版本：`v001`，正式網址：`https://peterkuo.github.io/go-19x19/`。

## 本機預覽、測試、建置及發布指令
- 離線打包：`node tools/offline.mjs`
- 規範驗證：`node --test tools/verify.mjs`（11/11 PASS）
- 6 道驗收：`node tools/audit-go.mjs && node tools/audit-mutation.mjs`
- 分級校準：`node tools/calibrate-levels.mjs 12`
- 預覽：`node tools/preview.mjs 4193`

## 已測項目與結果
- Gates 1–6 與 L1–L6 分級校準全數通過，詳見 `AUDIT_REPORT.md`。
- 實機待測項目：iOS Safari / Android Chrome 實機觸控放大準星手感與加入主畫面獨立視窗。
