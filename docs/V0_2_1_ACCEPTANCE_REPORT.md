# 一位難求：拖延售票有限公司
## v0.2.1 User Experience Refinement · 2026/12/15

**工程判定 PASS**。三篇皆可玩。詳見[十二項修改](V0_2_1_MODIFICATION_LOG.md)及[實際回饋](USER_FEEDBACK.md)。Participant 001 尚未複測，品牌及受眾調整由開發者決定。

### 實際遊玩測試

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
