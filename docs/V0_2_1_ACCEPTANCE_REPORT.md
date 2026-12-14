# 一位難求：拖延售票有限公司
## v0.2.1 User Experience Refinement · 2026/12/15

**工程判定 PASS**。三篇皆可玩。詳見[修改紀錄](V0_2_1_MODIFICATION_LOG.md)及[實際回饋](USER_FEEDBACK.md)。Participant 001 尚未複測，品牌及受眾調整由開發者決定。

### MOD-021 / MOD-022　工程驗收通過

- npm test 通過 15/15。Chrome、Edge 皆通過 play、scenarios、lifecycle、divine 和 timeout。使用 file:// 斷網測試遊戲，生命週期測試使用本機預覽。末次窄螢幕 CSS 調整後重跑 scenarios 及 timeout。未測公開站。
- Chrome 開啟觸控模擬後，以同一個 9D 座號測試縮放。1920×1080、1440×900、1280×720、768×1024、390×844、320×568、844×390、568×320 分別顯示 12、9、8、11、7、6、5、4 排。車廂及頁面兩軸溢出量皆為零，座格完整可見，第四次選中。排數依裝置實際高度與指標類型而異。
- 三篇確認文案、漏勾、保留勾選、暫停恢復、滾輪、觸控滑動、鍵盤 PageDown、Tab、Space 及雙勾選通關皆有測試。正常模式只有底部同意。Chrome、Edge 逾時測試含倒數各約 63.45、63.37 秒。
- build:release 依序完成 build、build:offline。HTML 由 404,480 變為 406,342 bytes，離線及下載檔 SHA-256 均為 7CC1A06A3325363498DB098AD654D97D7522C1CCC70B9AD7BDF0EF9569C9F27D。
- [20 張重點實際截圖](../artifacts/v0.2.1/mod21-22/index.html)。手機為瀏覽器模擬，實機與真人難度未驗收。以下歷史測試保留當時規則。

### MOD-013 至 MOD-016 · 三篇精修驗收

本次以 aefe987 為起點。見[逐關原圖](../artifacts/v0.2.1/immersion/index.html)及[滑鼠版 13 排車廂](../artifacts/v0.2.1/immersion/rail-mouse.png)。以文字規格設計，未取得參考圖片。

|標準挑戰，離線自動化秒數|Chrome|Edge|
|---|---:|---:|
|演唱會|18.32|17.61|
|選課|22.20 模擬觸控|12.69 滑鼠及鍵盤|
|高鐵|12.83 滑鼠及鍵盤|14.79 模擬觸控|

- npm test 通過 13/13。Chrome 和 Edge 使用 file:// 斷網驗證三篇、正常售票、無限輪迴、擲筊與逾時。在 390×844 模擬觸控，選課及高鐵桌面 1440×900。滑鼠版車廂捲動高度及可視高度皆為 451 px。
- 測試中曾出現觸控清空障礙後勾選無回應。加寬同意鈕，在已清空、主觸控於按鈕內放開時確認，沿用狀態機阻擋重複通關。修正後重跑 play、scenarios 及 lifecycle 均通過。鍵盤搬運、重整、靜音、退出及重新開始正常。擲筊與逾時腳本於此修正前通過。
- 共用引擎以 scenarioId 和固定目標 ID 分離狀態。選課及返鄉除擲筊單練外在規則識別碼加上 -layout2。舊紀錄保留，無需清空本機資料。
- npm run build:release 已依序執行 build、build:offline。離線 HTML 由 391,677 增至 404,480 bytes。兩份 SHA-256 皆為 65F3B0445F0AA29E9465072C228C19B7CA536F10CBCDA162BA9D158800783C62。
- 手機為瀏覽器模擬，未完成實機、真人難度、視覺與聽感驗收。未更新公開網站。

### MOD-001 至 MOD-012 歷史測試（精修前）

Windows Playwright，Chrome 158.0.8127.108 與 Edge 159.0.4402.55。下列為 file:// 斷網自動化操作的遊戲秒數，含測試動作與等待，不能用於推估真人表現。

|場次|Chrome|Edge|
|---|---:|---:|
|一票難求・演唱會（換座、暫停與重整）|17.52|16.86|
|一課難求・選課|19.82 觸控|12.75 滑鼠|
|一位難求・返鄉|21.96 滑鼠|16.89 觸控|
|正常售票|1.20|1.15|
|無限輪迴|21.91|18.22|
|有拜有票特別場，刻意連敗後靠提示完成|37.38|38.48|

- npm test 12/12 通過。play、scenarios、divine、timeout、lifecycle 各在兩瀏覽器通過，共十組。另以 Chrome 執行 competition.mjs 驗證退出、試玩表及既有影片中繼資料。錄製與編碼腳本通過語法檢查，未重錄或送件。未跑指向公開站的新版 public.mjs。
- 首屏 1920×1080、1440×900、1280×720、768×1024、390×844 均無水平溢出，品牌、主標、開始挑戰可見。使用模擬觸控，未用實體手機。另測選課特別場觸控滑桿及拖筊杯，確認 Web Audio 啟動，音色與音量待試聽。
- 真實逾時含倒數約 63.19、63.04 秒。Vite preview 停用儲存、輔助鍵盤通關後重開及退出，各留一個 AudioContext、零播放、零待執行動畫。有限次抽查不代表長期記憶體保證。
- 每局實際達成才加印。擲筊單練精準測試在測試瀏覽器固定亂數，未用於成果證書。[截圖與真實匯出](../artifacts/v0.2.1/) 中 01 來自改版前 c661044 的首頁，12、15、17 為遊戲直接匯出。prior 資料夾保留先前本機版本的舊編號檔。
- 三篇以 scenarioId 分流，模式、輔助及規則版本分開。新選位規則升至 classic-3、practice-3、taiwan-3。保留舊鍵，不臆測缺少情境的舊戰績。演唱會正常售票及擲筊單練沿用原索引。file:// 紀錄由瀏覽器及檔案位置決定。
- npm run build:release 依序完成 npm run build 與 npm run build:offline。dist/index.html 1,440 bytes、JS 366,522 bytes、CSS 23,776 bytes。單檔從 386,417 增至 391,677 bytes。dist-offline/Cursed-Ticket.html 及 dist/downloads/Cursed-Ticket.html 的 SHA-256 均為 D64D57E3996ABBFFFBA2B60E52F39264F5BEFA69EC368D212D31B50AC75A8FBF。
- 公開站唯讀確認為 v0.2.0。未推送、打標或部署。視覺、真人難度、聲音及首頁理解度仍待驗收。
