# 一位難求：拖延售票有限公司

**Cursed Ticket · Cursed UI Challenge · v0.2.1 User Experience Refinement（本機）**

有拜有保庇，有按沒保證。

臺灣人的搶位日常。演唱會搶票、大學選課、高鐵返鄉三篇均可遊玩。目標是趕在系統關門前搶到有限名額。

第一關分別操作演唱會舞台前的座位圖、拖延大學加選課表、404 號列車的 3＋2 座位圖。請看準同一個座號或課號，移動之後仍然算同一個目標。手機可在課表或車廂內上下捲動。[逐關瀏覽器截圖](artifacts/v0.2.1/immersion/index.html)

國立高雄科技大學不分系大三、主修資訊工程系、TNDA 互動設計學程。ChenYi-Yuan 獨立製作，參加 TNDA 期末提案賽創意互動賽道。

本作品為獨立製作的虛構互動遊戲，旨在探討人機互動、反向介面設計及操作摩擦。與任何真實售票平台、學校選課系統或交通訂位服務均無關聯。不提供實際交易或付款。

[首次發布驗收](docs/PUBLIC_LAUNCH_REPORT.md) · [競賽時程](docs/COMPETITION_ROADMAP.md) · [回報問題](https://github.com/ChenYi-Yuan/cursed-ticket/issues)

遊戲免登入。回報問題時請勿提供私人資訊。結算回饋預設只留在本機。

## 初選交付

[提案影片](artifacts/v0.2.0/TNDA-Cursed-Ticket.mp4) · [真人試玩流程](docs/PLAYTEST.md) · [匿名試玩表](docs/PLAYTEST.html) · [初選功能凍結](docs/FEATURE_FREEZE.md)

## 立即遊玩

[桌面首頁](artifacts/v0.2.1/02-home-after-desktop.png) · [手機首頁](artifacts/v0.2.1/03-home-after-mobile.png) · [本機修改與驗收](docs/V0_2_1_MODIFICATION_LOG.md)

新版首頁以「給你 60 秒，搶一個根本不存在的位子。」說明任務，按「開始挑戰」後選擇情境並倒數。本機開啟 dist-offline/Cursed-Ticket.html。下列公開連結與提案影片仍為上一版。

**[線上玩 v0.2.0](https://chenyi-yuan.github.io/cursed-ticket/)** · [單檔下載](https://chenyi-yuan.github.io/cursed-ticket/downloads/Cursed-Ticket.html) · [預覽版說明與附件](https://github.com/ChenYi-Yuan/cursed-ticket/releases/tag/v0.2.0)

下載 [GitHub Releases](https://github.com/ChenYi-Yuan/cursed-ticket/releases) 中預覽版本的單檔 HTML，用瀏覽器開啟。原始碼儲存庫不追蹤建置產物，從原始碼開始時請先依下方方式建置。

- **開始挑戰** 進入母湯售票。選擇「開始搶票」、「開始搶課」或「開始搶位」。60 秒內追蹤同一編號、長按發電、勾選並清空條款、抓住送出按鈕。
- **有拜有票特別場** 依序擲筊、追名額、發電驗證、抓拖拖。60 秒獨立成績。選「求神拜佛」可單練擲筊。
- **正常售票** 用靜止目標完成同樣四件事。兩種限時模式都成功後，到個人受難紀錄看最佳時間差。
- **無限輪迴** 沒有時限，獨立保存練習紀錄。
- 按 Esc 或右上角暫停。Tab 選擇、Enter 或空白鍵操作。母湯售票與無限輪迴的條款關可用滑鼠或觸控將四塊條款拖到上方回收區。鍵盤以 Tab 選條款，空白鍵抓取、↑ 搬運，再按空白鍵放開。卡住時可重整障礙。設定可開背景音樂、調音量、減少動態或開啟下一局輔助。
- 成功或逾時後都能下載各篇專屬的 1080 × 1350 受難證明書，展開 HCI 反思。戰績、偏好只保留在瀏覽器。

## 本機開發

使用 Node 22 與 npm。Windows PowerShell 若限制執行 ps1，可用 npm.cmd。

```sh
npm ci
npm run dev
npm test
npm run build
npm run build:offline
npm run build:release
npm run test:e2e
```

build 產出 dist/ 靜態站。build:offline 產出 dist-offline/Cursed-Ticket.html 並複製到 dist/downloads/。重新建置網站會清空 dist，故交付前使用 build:release 依序執行兩者。端到端測試需已安裝 Chrome 和 Edge，會更新 artifacts/v0.2.1/，逾時案例會真的等 63 秒。

React + TypeScript 管理介面及有限狀態機。Vite 封裝資源，Matter.js 處理條款與筊杯，Canvas 2D 繪製粒子和證明書，Web Audio 合成原創聲音。產品執行不需網路。GitHub Actions 對 PR 執行測試與建置，main 的產品變更才部署至 Pages。使用 CT_PAGES=1 可切換 play、divine、timeout 測試到公開頁面。

## 設計與限制

把操作摩擦變成可學習、能避開的遊戲規則。個人的兩次操作無法證實 HCI 定律。file:// 儲存與剪貼簿權限依瀏覽器而異，移動檔案後紀錄可能不共用。尚待真人難度、視覺、聽感與實機無障礙試玩。

[設計概念](docs/DESIGN_CONCEPT.md) · [玩法](docs/GAME_DESIGN.md) · [技術](docs/TECHNICAL_ARCHITECTURE.md) · [HCI](docs/HCI_ANALYSIS.md) · [本機驗收](docs/V0_2_1_ACCEPTANCE_REPORT.md) · [競賽影片與分鏡](docs/COMPETITION_PITCH.md) · [規劃](docs/DEVELOPMENT_ROADMAP.md)
