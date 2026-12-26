# 產品評審團審查意見：`go-19x19`

> 修繕進度：已於 v003 完成 Top 3 與關鍵 Bug 修繕
> 審閱日期：2026-12-26｜審閱模式：多觀點產品評審團（唯讀審閱，未修改任何程式碼）
> 綜合評分：**80 / 100**（🟡 75-89 堪用待打磨）｜美學 84 · 介面合理性 81 · 極簡 76 · 傳播 83 · 護城河 77
> 一句總評：無印氣質與離線P2P底氣一流，但SVG邊線壓座標、手機放大鏡缺防斷觸及主頁雙重評估／語言選單仍待精簡。

---

## 1. 一句總評與五維短評

> **一句總評**：體質紮實、無印氣質到位的輕量純 JS 圍棋工具，但 19×19 最關鍵的「邊線座標排版」與「手機放大鏡觸控邊界」仍有硬傷，且首屏把語言選單、雙重形勢估計與重複入口全攤開，略損極簡克制感。

| 維度 | 分數 | 一句短評 |
| --- | :---: | --- |
| 🎨 美學與視覺氣質 | **84** | 暖紙色票（`#f4f1e8`）與深苔綠強調色（`#38574a`）沉靜耐看、零 emoji，但 SVG `PAD=30` 太窄導致一路棋子直接壓到座標字。 |
| 🖐️ 互動與介面合理性 | **81** | 手機 5×5 浮動放大鏡＋二段確認切中 19 路痛點，可惜缺 `touch-action: none`／`pointercancel`、確認列會遮底線、950ms 評估會同步卡死主執行緒。 |
| ✂️ 80/20 極簡克制 | **76** | 棋類母版 10 項機能齊備，但 `#territoryBtn` 與 `#evalBtn` 功能打架、`#language` 常駐頂欄擠到換行、`#modesDialog` 塞了重複分享與認輸。 |
| 🚀 病毒傳播與分享 | **83** | R053 雙軌完整（純淨 App 分享、`920px` 棋盤圖、QR、含規則／貼目局面網址、SGF），缺帶戰果／殘局題幹的社交卡片包裝。 |
| 🛡️ 差異化護城河 | **77** | 「300KB 單檔離線＋免伺服器 4 碼 P2P＋8 人觀戰＋手機準星」組合罕見；但純 JS 棋力遠不到大師級，易被自家 `master` 版稀釋定位。 |

---

## 2. 七問直擊

### 賣點是什麼？
- **核心賣點**：**零安裝、可存成單檔離線帶著走（`Ctrl+S`）、且手機單手就能精準落子的全功能 19×19 圍棋盤**——內建免伺服器 4 碼 P2P 對戰（含 8 人觀戰）、6 級陪練 AI、名局／死活與 SGF 存讀譜。
- **誰最受益**：通勤族與社團／棋友（想在手機快速擺譜、對殺或臨時拉朋友掃 QR 開一盤），以及需要離線教學或極簡對弈環境的使用者。
- **重疊與風險直指**：一旦自家已有 WebGPU + KataGo 的 `go-19x19-master`，本案若還宣稱「6 級到 Master（大師）」就會與事實落差過大（純 JS 在 19 路 8ms 內僅能做到入門～級位陪練）。本案真正該搶的是**「0.1 秒即開、不吃電、不下載權重、手機手感最好」的隨身棋盤與輕量級位陪練**。

### 操作方式與介面配置合理、最佳化了嗎？
動線整體是順的（頂欄設定 → 狀態列 → 棋譜 → 棋盤 → 拇指區 `#playBar`），對 AI 悔棋可一鍵退兩手回到己方回合、`#moveLog` 保留 `.future` 未來手讓跳譜可逆，都很貼心。但以下 **6 處具體實作瑕疵**直接影響手感：
1. **SVG 邊線棋子壓到座標字（`app.js` `renderBoard`）**：`VIEW = 600`、`PAD = 30`、`STEP = 30`，而棋子半徑 `r = 13.8`（含描邊約 `14.5`）。這代表第 19 路棋子上緣在 `y = 15.5`，而頂部欄座標字基線在 `y = 17`；A 路棋子左緣在 `x = 15.5`，而左側 `10–19` 兩位數座標置中在 `x = 13`（字寬約 `12px`、右緣到 `x ≈ 19`），**棋子會實質壓住並遮擋 `10–19` 與頂部座標字**。
2. **手機 5×5 放大準星缺少防捲動與斷觸保護（`style.css` / `app.js`）**：`.board-wrap` 寫的是 `touch-action: manipulation` 而非在啟用觸控確認時切為 `none`，且 `#boardSvg` **完全沒有註冊 `pointercancel` 事件**。手機邊緣滑動或瀏覽器判定手勢接管時，`touchDragging` 會卡在 `true`、殘留幽靈放大鏡；另外當手指點在最上方第 18–19 路時，`renderLoupe` 把 `relY` 硬夾在 `134`（上方空間不夠仍往上長），準星圓盤會反過來被手指或頂緣切到，未能智慧翻轉到手指下方。
3. **觸控確認列遮擋底線且不清殘留（`index.html` / `style.css`）**：`#touchConfirmBar` 固定 `position: absolute; bottom: 10px` 蓋在棋盤第 1 路正上方，想下 `K1` 一帶低位棋時剛好擋住落點；且點擊 `#passBtn`、`#swapBtn`、`#evalBtn` 時不會順手清除 `pendingTouchIdx`。
4. **評估模式同步卡死 UI 執行緒（`app.js` `refreshEval`）**：開著 `◎ Evaluate`（`#evalBtn`）時，預設 `Deep`（`450ms`）與 `Maximum`（`950ms`）是在 `renderAll()` 內**同步阻塞主執行緒**。玩家每落一子、AI 每回一手，畫面都會硬生生凍結將近 1 秒才把棋子畫出來。
5. **殘局「清空棋盤」無防呆也無悔棋（`app.js` `#setupClearBtn`）**：在 `#setupBar` 底部 3 欄並排的按鈕中，`#setupClearBtn` 緊鄰 `Cancel` 與 `Start playing`，點下去直接 `state.board.fill(E.EMPTY); state.initialBoard.fill(E.EMPTY)`——沒有確認提示也沒留 Undo，排了兩分鐘的死活題只要手滑一下就全沒了。
6. **狀態列微按鈕未達 44px 熱區（`style.css`）**：`.mini-pill, .mini-sel`（包含 `#territoryBtn`、`#resumeAiBtn`、`#backToStudyBtn`、`#localAssistSelect`、`#pvpRulesBtn`）`min-height` 只有 `36px`，未達規範的 `--tap-min: 44px`。

### KISS 了嗎？最簡了嗎？
主畫面維持低彩度與單一板面焦點，沒亂加教學遮罩，這點很好；但在 **80/20 克制與去重** 上還有明顯瘦身空間：
- **頂欄 `#language` 擠壓手機空間**：在 `max-width: 440px` 時，`.topbar` 被 `#levelSelect`＋`#language`＋分享＋`?` 逼成兩行堆疊，加上 `.status-bar` 與 `#moveLog`，390px 手機還沒看到棋盤就先吃掉約 190px 高度。語言切換屬一次性低頻設定，該收進 `#helpDialog`（頂欄只留 `#levelSelect`、分享、`?`）。
- **兩個「形勢／勝率」功能並存**：狀態列有 `#territoryBtn`（`Score est.`，畫黑白勢力方塊＋目差），下方操作列又有 `#evalBtn`（`Evaluate`，畫前 5 選點勝率圈）＋ `#evalStrengthSelect`（`Fast / Deep / Maximum`）。對多數玩家來說，「我現在贏幾目、下一手走哪裡」應該是同一個「分析」開關，不必拆成上下兩處不同按鈕。
- **選單與對話框入口重複**：`#modesDialog` 裡同時塞了「模式切換（AI／雙人／打譜／擺盤）」、「存取 SGF（`#ioModeBtn`）」、「分享與棋譜（`#notationModeBtn`——實質只是轉按頂欄 `#quickShareBtn`）」與「認輸（`#resignMenuBtn`）」。`Copy SGF` 也在 `#ioDialog` 與 `#shareDialog` 兩邊重複出現。
- **工程師／術語簡寫微刺**：狀態列 `#capturesInfo` 顯示 `CN K7.5` / `JP K6.5` 偏技術縮寫；評估強度 `Fast / Deep / Maximum` 在 200ms–950ms 的純 JS 引擎上叫「極限（Maximum）」容易讓玩家誤以為會算出職業正解。

### 有達到預期的目標嗎？
**目標達成約 85%**。對照 `README.md` 與 `docs/HANDOFF.md`：
- **完全兌現且經過驗證**：中／日雙規則與 2–9 讓子、終局雙虛手點目、防誤觸 5×5 放大鏡、P2P 4 碼房＋最多 8 人觀戰＋雙方同意悔棋／輔助、SGF 雙向讀寫、QR 分享、單檔離線 `offline.html`、WCAG AA 與資料降級皆有紮實實作與測試佐證（`audit-go.mjs` 200 局 0 差異、變異測試 12/12 全殺）。
- **宣稱與體感落差**：
  1. `README` 寫「Beginner to Master」，但純 JS 引擎（`ai.js`）受限於瀏覽器單執行緒計算力，實戰為入門～級位水準，且 `calibrate-levels.mjs` 顯示 `L6 vs L5` 為 `100% (12/12)` 階梯斷層。
  2. 名局打譜（`classics.js`）的「耳赤之局」「李世乭 vs AlphaGo 第四局」其實都只收錄前 **16～18 手開局定石**，並非完整全盤名局；`Guess move` 也僅判定唯一正解手，對多種成立的布局／殺棋變化沒有分支容錯。

### 有更好的做法嗎？
1. **合併「評估 × 形勢判斷」，並改用非同步分片／Web Worker**：把狀態列的 `#territoryBtn` 收掉或與 `#evalBtn` 合流（開分析時同時顯示推薦著點圈＋目前領先目數／勢力點），並將 `AI.evaluateMoves` 移入可內聯 Blob Worker（支援 `offline.html` 單檔無外部依賴），徹底消滅選擇 `Deep / Maximum` 時的 0.5–1 秒畫面凍結。
2. **手機端把 `#moveLog` 收折或移到棋盤下方**：在 `< 860px` 螢幕讓棋盤緊貼狀態列，將 `#moveLog` 改放在 `#playBar` 下方（或預設單行緊湊條），讓整面 19×19 棋盤在手機首屏不用捲動就穩穩落在視覺中心、操作鍵完全貼合單手拇指區。
3. **分享卡片升級**：現在「分享棋盤圖」是直接把 `920×920` 棋盤 SVG 轉 PNG，沒有邊框標題、黑白貼目與目前領先／勝負結果。加上一條簡潔的底部資訊條（App 名稱＋規則貼目＋第 N 手／勝負結果），社交傳播識別度會瞬間拉開。

---

## 3. 六大評審犀利點評

- **🎨 美學與視覺總監**：整體暖紙木紋配色非常有氣質、完全沒有廉價感，但 `PAD = 30` 配上 `r = 13.8` 的棋子讓第一路棋子緊貼甚至蓋到左側 `10–19` 與頂部字母，這是標準的「遠看很優雅、實際下一盤在角邊就被打回原形」的排版破綻。
- **🖐️ 互動與介面合理性審查員**：19 路放大鏡配二段確認方向滿分，但 `#boardWrap` 沒在拖曳時鎖 `touch-action: none`、缺 `pointercancel`，確認列又死守在 `bottom: 10px` 擋住第 1 路——只要玩家下在邊角就馬上體驗打折；另 `#setupClearBtn` 一按無提示全清棋盤也很危險。
- **✂️ 80/20 減法極簡師**：把 `#language` 移進 `#helpDialog`、把「形勢估計」與「評估」二合一、把「分享與棋譜」從 `#modesDialog` 拿掉（頂欄已經有分享鍵了），主畫面立刻清爽 30%，手機頂欄也不用再折成兩行。
- **🚀 病毒傳播與分享顧問**：R053 做得很規矩，尤其 P2P 房間連結＋觀戰 QR 與純淨首頁分享都有顧到；但匯出 PNG 只有光禿禿的棋盤本身，少了一行「誰執黑 vs 誰／貼目／手數或勝負結果」的版權銘牌，轉發到 LINE 或 X 時路人看不出戰況亮點。
- **😈 魔鬼代言人**：使用者看到標題寫「Beginner to Master」又看到「Maximum 評估」，如果下到中盤發現純 JS 引擎其實只有級位水平、開個 Maximum 還會讓手機頓一秒，期待落差會非常明顯；與其硬撐 Master 標籤，不如誠實標註「輕量級位陪練」，重引擎留給 `master` 版。
- **🎯 領域／目標族群專家**：圍棋玩家最在乎三件事：打譜能不能看完整名局、死活題有沒有變化圖／手筋回饋、收官點目清不清楚。目前點目與 SGF 匯入匯出都及格，但名局僅前 18 手、猜棋只認單一著點，當「隨身棋盤與 SGF 閱讀器」很棒，當「練功房」深度還不夠。

> **⚡ 評審團觀點衝突處**：
> - **80/20 極簡師 vs 領域專家（母版陣營）**：極簡師主張拔掉狀態列 `#territoryBtn` 並將 `#language`、評估強度收進選單；領域專家則提醒 18 語系使用者常需要快速切換確認、棋友也常單獨開關「目數估計」而不想要 AI 提示選點。**折衷解**：`#language` 確定收進「？」（多語系 App 幾乎無人局中反覆切語系），而 `#territoryBtn` 可保留概念但移入分析選單或將 `#evalBtn` 拆成純靜態目數 vs 勝率建議，避免同時佔據兩處主版面。

---

## 4. 🏆 Top 3 最該改的高槓桿升級建議

1. **【投入小 × 爽度極高】放大 SVG `PAD` 留白並修復手機放大鏡 3 個邊界 Bug（`app.js` + `style.css`）**
   - **怎麼改**：
     1. `app.js` `renderBoard()` 將 `VIEW` 微調為 `624`（`PAD = 42`、`STEP = 30`），讓座標文字（`x=16`、`y=20`）與第 1 路棋子邊緣拉出 ≥ 10px 乾淨呼吸空間，徹底解決 `10–19` 壓字。
     2. `.board-wrap` 在 `touchConfirmOn && mode !== 'setup' && state.status === 'playing'` 時加上 `touch-action: none` class；補上 `pointercancel` 監聽呼叫 `clearTouchPending()`；`renderLoupe` 當 `clientY - rect.top < 155` 時自動將 `#boardLoupe` 翻轉顯示在手指**下方**，並在放大鏡中心圓預覽「非法點（打劫／禁著點）改以 `--danger` 紅框警示」。
     3. 當待確認落點在下方第 1–4 路（`r >= 15`）時，將 `#touchConfirmBar` 自動切換至棋盤頂緣（`top: 10px; bottom: auto`），永遠不遮住你要下的那顆子！
2. **【投入小 × 介面清爽】瘦身頂欄與選單：`#language` 收進「？」、清除重複入口、補齊 44px 與殘局清空防呆（`index.html` + `style.css` + `app.js`）**
   - **怎麼改**：
     1. 將 `#language` 移入 `#helpDialog` 頂部 `.prefs-box`（與 `#touchConfirmToggle` 放一起），讓手機 `390px` 頂欄維持單行不換行，把高度還給棋盤。
     2. `.mini-pill, .mini-sel` 統一拉高至 `min-height: var(--tap-min)`（`44px`）。
     3. `#modesDialog` 移除重複轉呼叫的 `#notationModeBtn`（頂欄已有 `#quickShareBtn`），`#resignMenuBtn` 移至 `#playBar` 次要位置或加二段確認；`#setupClearBtn` 改為「二次點擊確認（或點一下變 `確定清空？`）」防止誤毀殘局。
     4. 手機端（`< 860px`）把 `#moveLog` 的 CSS `order` 調到 `#playBar` 之後，讓 `#boardStage` 緊貼狀態列、操作鍵緊貼棋盤下方。
3. **【投入中 × 體感質變】把 `Maximum / Deep` 評估與 `exportBoardPng` 資訊條升級（`app.js`）**
   - **怎麼改**：
     1. 將 `evalStrengthSelect` 改為更誠實不阻塞的選項（或用 Blob Web Worker 非同步計算 `AI.evaluateMoves`），至少避免點擊後主畫面僵直 950ms，並在計算期間於 `#statusMeta` 顯示微弱進度狀態。
     2. `exportBoardPng` 畫布上方或下方多留 `64px` 暖紙資訊列，印上 `19×19 Go · 中國/日本規則 · 貼目 · 第 N 手 / 勝負結果`，讓每張分享出去的 PNG 都是自帶戰報的完整棋圖。

---

## 5. 💎 最值得保留、千萬別改壞的原亮點

- **單檔離線安全與極致品質紀律（`offline.html` + 5 道自動化閘門）**：無外部 CDN、安全降級的 `go-19x19.prefs.v1` + `#errorEscape` 逃生橫幅、200 局差分驗證＋12 項變異測試全殺，這套工程底氣是大多數純前端小遊戲望塵莫及的。
- **零伺服器 4 碼 P2P 對戰＋8 人觀戰＋雙方同意制**：不用註冊登入就能掃 QR 開房對弈、中途協商電腦輔助與悔棋、雙虛手後點擊死子並以 `scoreRev` 防止狀態競態，架構非常乾淨。
- **低彩度「無印式」視覺克制與等寬數字**：`#f4f1e8` / `#38574a` / `#e1bd7f` 搭配 `tabular-nums` 與零 emoji 介面，長時間盯著 19 路棋盤不刺眼、點擊不抖動。
- **桌機單擊直落 × 手機準星雙軌體驗**：把桌機的速度與手機的精準分開處理，而不強迫桌機跟著二段確認，是很成熟的人機互動判斷。

---

## 6. 📋 給開發窗口的討論起手式（精準改版指令）

> 請依序評估並排入 `go-19x19` 下一版（`v003`）修正清單（改動請同步確保不破壞 `go-19x19-master` 的 `sync-ui.mjs` 掛鉤點）：
> 1. **修復 19×19 棋盤 SVG 座標壓字**：將 `renderBoard()` 的 `VIEW` 由 `600` 調整為 `624`（`PAD = 42, STEP = 30`），拉開第 1 路棋子（`r=13.8`）與左側 `10–19`／頂部 `A–T` 座標字的間距；同步檢查 `svgPointToIdx` 與 `exportBoardPng` 比例縮放。
> 2. **打磨手機 5×5 放大準星（`#boardLoupe` / `#touchConfirmBar`）**：觸控確認啟用中對 `#boardWrap` 加上 `touch-action: none` 並補齊 `pointercancel` 清理；手指靠近頂部（`r <= 3`）時讓放大鏡改浮於指尖下方；待確認座標在底線（`r >= 15`）時將 `#touchConfirmBar` 自動翻轉到棋盤頂緣避免遮擋；切換 `Pass/Swap/Eval` 時順手 `clearTouchPending()`。
> 3. **首屏 80/20 減法與 44px 補齊**：將 `#language` 從 `.top-controls` 收進 `#helpDialog`（讓 `390px` 頂欄單行顯示）；`.mini-pill, .mini-sel` 統一升至 `min-height: var(--tap-min)`；移除 `#modesDialog` 中與頂欄重複的 `#notationModeBtn`；將 `#setupClearBtn` 改為二次點擊確認防誤刪；手機版（`< 860px`）用 CSS 將 `#moveLog` 移至 `#playBar` 之後讓棋盤優先對齊拇指熱區。
> 4. **改善 `Evaluate` 主執行緒阻塞與分享圖資訊銘牌**：評估計算（尤其中／高強度）改以安全非同步或減少阻塞感，並在 `exportBoardPng` 底部加印 `48–64px` 暖紙資訊條（規則、貼目、手數／勝負）；另請確認 `README` 文案是否將純 JS 引擎定位調整為「輕量入門～級位陪練」，與 `go-19x19-master` 清楚區分定位。
