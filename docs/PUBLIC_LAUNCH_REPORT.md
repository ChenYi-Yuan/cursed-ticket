# 一鍵難求：拖延售票有限公司
## GitHub Public Launch｜首次公開發布驗收報告

2026/12/14，公開預覽工程 **PASS**。視覺與聲音待開發者確認，趣味、難度與實機操作待真人試玩。無競賽結果或玩家評價。

## 發布識別

|項目|實際結果|
|---|---|
|專案|C:/TNDA-projects/cursed-ticket/，獨立 Git 儲存庫|
|Repository|[ChenYi-Yuan/cursed-ticket](https://github.com/ChenYi-Yuan/cursed-ticket)，Public|
|正式運作的預覽站|[GitHub Pages](https://chenyi-yuan.github.io/cursed-ticket/)|
|版本|[v0.2.0 Taiwanese Chaos](https://github.com/ChenYi-Yuan/cursed-ticket/releases/tag/v0.2.0)，Public Preview、非草稿、Pre-release|
|來源|[806e360832623bf6649834b5e78f5ac67574122a](https://github.com/ChenYi-Yuan/cursed-ticket/commit/806e360832623bf6649834b5e78f5ac67574122a)，annotated tag v0.2.0|
|分支|main 部署，develop 與 main 在首次驗收報告提交時同步。後續文件提交不改動已標記的遊戲。|
|部署|[Pages #49295421425](https://github.com/ChenYi-Yuan/cursed-ticket/actions/runs/49295421425) 的 build 與 deploy 成功，PR 不部署。|
|回饋|[GitHub Issues](https://github.com/ChenYi-Yuan/cursed-ticket/issues)。遊戲不需帳號或金鑰，留言另需 GitHub 登入。|
|單檔|[Pages 下載](https://chenyi-yuan.github.io/cursed-ticket/downloads/Cursed-Ticket.html) / [Release 附件](https://github.com/ChenYi-Yuan/cursed-ticket/releases/download/v0.2.0/Cursed-Ticket-v0.2.0.html)|

單檔 380,021 bytes，SHA-256 `4005ab1d136a61846536a2bc6c00b4ae441fd50009b3ebc53e9ab4b4c9bd4257`。Release 上傳的是 Chrome 從本次 Pages 部署下載的同一份 HTML。重新下載附件並核對 CI 紀錄、本機建置及兩個公開下載來源。

## 工程驗收

- v0.1.0 和 v0.2.0 各有實際歷史版本，本次只發 v0.2.0。原始 17 筆提交的作者資訊含非隱私信箱，因此原始鏈保留在本機，公開鏈採 GitHub noreply，檔案樹逐筆一致。公開前檢查歷史、追蹤檔案與 staged diff。無強推或刪除歷史。只寫入本專案，百軌及個人作品集的公開 pushedAt 在部署前後一致。
- npm ci、npm test（7/7）、build、build:offline、build:release 通過。測試環境為 Windows、Chrome 158、Edge 159。file:// 瀏覽器斷網環境完成經典、正常、無限輪迴、特別場、單練，含下載、暫停、重開與逾時。首次多瀏覽器併發的開局點擊超過腳本等待上限，分批重跑成功。
- 實際公開網址用全新 Chrome 環境驗證，首頁、CSS、JavaScript 和 Issues 均 HTTP 200。確認 favicon、SVG、版本、音樂及音效節點、主音量靜音與退出。沒有測量真人聽感。
- 經典四關包含座位換位、香火發電、物理條款與落跑按鈕。公開站自動化已完成滑鼠拖曳、鍵盤正常流程、練習模式、暫停及恢復、PNG 1080 × 1350、成績保存與重整。逾時含準備倒數實測 63.249 秒。擲筊另測觸控加持、拖擲及鍵盤單練。特別場第一次公開導覽超過腳本 8 秒等待上限，僅延長網頁載入等待後重試。
- 首頁 1920 × 1080、1440 × 900、1280 × 720、768 × 1024、390 × 844 無橫向溢出。手機採瀏覽器觸控模擬，未以實體手機驗收。file:// 儲存與剪貼簿依瀏覽器限制，長期記憶體仍待觀察。沒有已知阻斷發布的 P0 或 P1 問題。

## 競賽與後續

[一分鐘提案影片](../artifacts/v0.2.0/TNDA-Cursed-Ticket.mp4) 為公開標記加入前的 v0.2.0 真實遊戲錄製剪輯。MVP 與影片已備，未代為送件。[真人試玩流程](PLAYTEST.md) 與 [空白回饋紀錄](USER_FEEDBACK.md) 已建立。維持功能凍結。下一個建議驗收里程碑為 Competition Beta，優先修真人試玩問題，未啟動 v0.3.0。

目標在 2027/01/04 前通過 [第一代門檻](DEVELOPMENT_ROADMAP.md)，還需要真人試玩、視覺與聲音驗收、實體跨裝置回歸與開發者正式同意。參見 [競賽時程](COMPETITION_ROADMAP.md) 及 [長期研究](MULTIMEDIA_ROADMAP.md)。