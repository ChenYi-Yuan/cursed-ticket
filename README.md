# 一位難求：拖延售票有限公司

**Cursed Ticket · Cursed UI Challenge · v1.1.0｜決賽展演候選版**

展演版提供演唱會、大學選課、高鐵返鄉三個情境。每人選一場闖五關，拍下受難證明書後，按「返回首頁・換人玩」交棒。最佳紀錄與收藏由同一瀏覽器的玩家共用。觀展感想留在本機，不會自動上傳。

在「音量與設定」開啟「背景音樂」，展開「拖拖點唱機」即可試聽五關配樂。再按同一首或收起點唱機即停止。音樂預設關閉，互動音效和拖拖電子音可分別調整。拖拖使用合成音，沒有真人配音。

[28.6 秒試聽](artifacts/v1.1.0/Sound-Preview.wav) · [出券畫面](artifacts/v1.1.0/12-success-ranking.png) · [工程驗收](docs/V1_1_0_ACCEPTANCE.md)

這次保留 five-4 的玩法與成績。追同一個編號時留意裂痕和汗滴。出發前可開啟五關配樂，限時最後 15 秒會加速。結算證書新增當局推進、罰時與 503 紀錄，圖片下載受阻時可試著長按預覽圖。

保留「網路是走路來的」隨機事件。前三關送出成功後，可能遇到三秒模擬卡頓。這段時間不扣秒，進度保留。事件期間可以暫停、靜音或退出。[桌面畫面](artifacts/v0.5.0/network-desktop.png) · [手機畫面](artifacts/v0.5.0/network-mobile.png)

有拜有保庇，有按沒保證。

臺灣人的搶位日常。演唱會搶票、大學選課、高鐵返鄉三篇均可遊玩。目標是趕在系統關門前搶到有限名額。

第一關分別操作演唱會舞台前的座位圖、拖延大學加選課表、404 號列車的 3＋2 座位圖。請看準同一個座號或課號，移動之後仍然算同一個目標。手機課表可捲動，車廂則依畫面高度顯示完整排數。縮放後仍能繼續追同一座號。[五力版截圖](artifacts/v0.4.0/)

國立高雄科技大學不分系大三、主修資訊工程系、TNDA 互動設計學程。ChenYi-Yuan 獨立製作，參加 TNDA 期末提案賽創意互動賽道。

本作品為獨立製作的虛構互動遊戲，旨在探討人機互動、反向介面設計及操作摩擦。與任何真實售票平台、學校選課系統或交通訂位服務均無關聯。不提供實際交易或付款。

[首次發布驗收](docs/PUBLIC_LAUNCH_REPORT.md) · [競賽時程](docs/COMPETITION_ROADMAP.md) · [回報問題](https://github.com/ChenYi-Yuan/cursed-ticket/issues)

遊戲免登入。回報問題時請勿提供私人資訊。結算回饋預設只留在本機。

## 初選交付

[提案影片](artifacts/v0.2.0/TNDA-Cursed-Ticket.mp4) · [真人試玩流程](docs/PLAYTEST.md) · [匿名試玩表](docs/PLAYTEST.html) · [初選功能凍結](docs/FEATURE_FREEZE.md)

## 立即遊玩

[桌面首頁](artifacts/v1.1.0/04-home-desktop.png) · [手機首頁](artifacts/v1.1.0/05-home-mobile.png) · [本機修改與驗收](docs/V1_1_0_ACCEPTANCE.md)

新版首頁以「給你 60 秒，搶一個根本不存在的位子。」說明任務，按「開始挑戰」後在同一面板選情境和模式，再按開始。本機開啟 dist-offline/Cursed-Ticket.html。提案影片為歷史版本。開機演出可按 Esc 跳過，關卡間可按「跳過演出」。

**[線上體驗展演版](https://chenyi-yuan.github.io/cursed-ticket/)** · [歷史版本 v0.2.0](https://github.com/ChenYi-Yuan/cursed-ticket/releases/tag/v0.2.0)

用手機、平板或電腦開啟網站即可開始。展演版保留 PNG 紀念證書，離線遊戲只供本機建置。

- **搶票模式** 在 60 秒內依序完成眼力、手力、耐心、反應及誠意。依有效時間分為 ㄅ、ㄆ、ㄇ、ㄈ，逾時強制登出為 ㄦ。主動退出不計失敗。
- **無限模式** 同樣五關，不限時間。通關顯示 ∞，另存成績。
- 手力先蓄力，再輸入五碼英數，按 Enter 或「確認驗證碼」。可切換文字版或換一組。拖拖播報室會跟著情境與剩餘時間更新。
- Esc 暫停，Tab 移動焦點，空白鍵勾選或按住驗證，方向鍵捲動條文與操作滑桿。按鈕可點、可觸控。音效、音樂、減少動態與輔助可調。
- 成功或逾時都可下載情境專屬的 1080 × 1350 受難證明書。到「關於拖延」探索公司，在「本機受難紀錄」查看秘密檔案。資料只留在裝置上。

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

build 產出 dist/ 靜態站。build:offline 產出 dist-offline/Cursed-Ticket.html，不放進公開網站。重新建置網站會清空 dist，故交付前使用 build:release 依序執行兩者。端到端測試需已安裝 Chrome 和 Edge，會更新 artifacts/v1.1.0/，逾時案例會真的等 63 秒。

React + TypeScript 管理介面及有限狀態機。Vite 封裝資源，Matter.js 模擬筊杯，Canvas 2D 繪製粒子和證明書，Web Audio 合成原創聲音。產品執行不需網路。GitHub Actions 對 PR 執行測試與建置，main 的產品變更才部署至 Pages。Pages 僅發布 dist/。

## 行動裝置

遊戲會依視窗尺寸切換排版，轉向時不需重新開局。平板直向採用上下排列，手機橫放時選單與擲筊控制左右並排。請用自己的裝置確認螢幕鍵盤與瀏覽器工具列的實際高度。

[平板直向](artifacts/v1.1.0/device-home-768.png) · [橫向選位](artifacts/v1.1.0/device-seat-568.png) · [橫向擲筊](artifacts/v1.1.0/device-cups-844.png)

## 設計與限制

把操作摩擦變成可學習、能避開的遊戲規則。個人的兩次操作無法證實 HCI 定律。file:// 儲存與剪貼簿權限依瀏覽器而異，移動檔案後紀錄可能不共用。尚待真人難度、視覺、聽感與實機無障礙試玩。

[設計概念](docs/DESIGN_CONCEPT.md) · [玩法](docs/GAME_DESIGN.md) · [技術](docs/TECHNICAL_ARCHITECTURE.md) · [HCI](docs/HCI_ANALYSIS.md) · [本機驗收](docs/V1_1_0_ACCEPTANCE.md) · [競賽影片與分鏡](docs/COMPETITION_PITCH.md) · [規劃](docs/DEVELOPMENT_ROADMAP.md)
