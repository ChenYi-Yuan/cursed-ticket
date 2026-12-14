# 一鍵難求：拖延售票有限公司

## v0.2.1 User Experience Refinement
## 八項修改驗收報告

2026/12/15 · 本機工程驗收。基準為 main 的 e757a70 與接續中的條款修改。未更新公開網站、標籤或 Release。

| 項目 | 修改前 | 本機實作 | 主要檔案 | 驗證方式 | 工程結果與限制 |
|---|---|---|---|---|---|
| MOD-001 | 按鈕或輔助可直接清除 | 只保留重整，四塊逐一搬至法務部廢紙回收區。重整釋放事件與世界，保留局內計時和統計 | src/levels.tsx、src/main.tsx、tests/terms.mjs、tests/lifecycle.mjs | 點按、區外放開、回收一塊、連續重整、確認舊節點脫離，滑鼠、觸控與鍵盤各搬完再勾選 | PASS。鍵盤用 Tab 選取，空白鍵抓放、↑ 搬運。未實測讀屏器或所有可能堆疊 |
| MOD-002 | 固定 40–70%，顯示提示色與加持 | 開局抽整數 15–85，差距 ≤5 百分點即聖筊。失敗提示高低與接近，出手鎖定，暫停凍結。力度控制速度、旋轉與回彈 | src/game.ts、src/cups.ts、src/Divine.tsx、src/chaos.css、tests/game.test.ts、tests/divine.mjs | 窮舉目標兩端 ±5 與 ±6、重擲、暫停、由方向提示逼近，固定步進僅結算一次 | PASS。2.5D 顯示，物理不決定成敗。真人推理時間待測 |
| MOD-003 | 桌面為緣字，無彩蛋 | 誠意印章第三、五次回應，鐘聲及金色星點。精準命中、連敗五及八次回饋。歷史收藏與當局成就分離，當局印一枚章 | src/Divine.tsx、src/cups.ts、src/game.ts、src/main.tsx、src/Result.tsx、src/certificate.ts、src/chaos.css、tests/divine.mjs | 觸控印章、連敗、下載證書、精準及邊界單練、重開後確認無歷史加印 | PASS。正式截圖使用未指定目標的真實遊戲。單練另以測試瀏覽器固定亂數驗證精準與邊界，無產品後門。拒絕儲存時僅當局有效 |
| MOD-004 | 名稱為大標，時限在說明內 | 任務為 h1，秒數紅字、票券黃底，品牌識別保留 | src/Home.tsx、src/chaos.css、tests/play.mjs | 五種尺寸檢查首屏邊界及前後截圖 | PASS。視覺偏好待確認 |
| MOD-005 | 名稱未說明類型 | 加入最難用的搶票遊戲、座位和條款簡介、票根座號與限時、虛構聲明 | src/Home.tsx、tests/play.mjs | 核對標題、票券與聲明 | PASS。辨識速度待複測 |
| MOD-006 | 首頁按鈕為開始受苦 | 開始搶票直接倒數，更新無障礙名稱、說明、錄製腳本及測試選擇器 | src/Home.tsx、src/main.tsx、scripts/film.mjs、tests/play.mjs、tests/lifecycle.mjs、tests/timeout.mjs、tests/competition.mjs、tests/public.mjs、README.md | 點入經典場，驗證暫停、通關及逾時 | PASS。未重錄舊影片、未對公開站跑新規則 |
| MOD-007 | 公告先於任務，多個主按鈕並列 | 主要入口獨立，其他玩法、單則公告與活動下移。保留客服、個人紀錄、暫停輪替與減少動態 | src/Home.tsx、src/chaos.css、tests/play.mjs | 各模式、客服、公告及紀錄操作 | PASS。資訊負荷待複測 |
| MOD-008 | 依座號計次，滑鼠靠近可觸發 | 全場共用 seatAttemptCount，前三次位移、交換、疲勞，第四次成功。正常售票一次 | src/game.ts、src/levels.tsx、src/main.tsx、src/chaos.css、tests/game.test.ts、tests/play.mjs | 更換空位、售罄、拖移、hover、暫停、重開與特別場。核對三次刁難及成功過場 | PASS。觸控為模擬，真人節奏待驗 |

## 戰績與發行

package.json 和 package-lock.json 同步至 0.2.1。新版 classic-2、practice-2、taiwan-2、divine-practice-2 使用新索引，保留舊資料。normal-1 保持原索引。成就不改評級、目標或時間。擲筊練習仍不限時。開局倒數與過場不扣 60 秒。

## 實測


- npm test 通過 10/10。tests/play.mjs、tests/divine.mjs、tests/timeout.mjs、tests/lifecycle.mjs 分別執行，Chrome 與 Edge 共八組通過。另執行 tests/competition.mjs，Chrome 通過試玩表、退出與既有 60 秒影片中繼資料檢查。未測新版公開部署。
- Windows Playwright 使用 Chrome 158.0.8127.108、Edge 159.0.4402.55。首頁 1920×1080、1440×900、1280×720、768×1024、390×844 未水平溢出，主標、品牌與主要按鈕均在首屏。手機為觸控模擬。另用離線頁面抽驗兩瀏覽器的觸控滑桿、拖擲筊杯、AudioContext running 和振盪器啟動，未做聽感驗收。
- 斷網 file:// 實測經典四關含重整，Chrome 20.83 秒、Edge 18.36 秒。正常鍵盤 1.01、1.76 秒，無限輪迴觸控 37.97、30.24 秒。特別場刻意連敗八次再測過高及方向逼近，46.59、45.73 秒。等待逾時含三秒倒數 63.345、63.216 秒。時間來自自動化，受執行負載影響，不能推論真人難度。
- 驗證期間修正觸控離開事件在 click 前取消座位輸入的問題。連續重整後，生命週期測試於退出時兩瀏覽器各一個音訊環境、零播放、零待執行動畫。此抽查不保證不存在所有長期洩漏。
- npm run build:release 依序執行 npm run build、npm run build:offline，皆成功。dist/index.html 1,135 bytes、CSS 22,885 bytes、JS 362,458 bytes。修改首頁及擲筊前的工作版單檔為 380,523 bytes，已含先前條款修改。新版 dist-offline/Cursed-Ticket.html 及 dist/downloads/Cursed-Ticket.html 各 386,417 bytes。SHA-256 為 4D11F50CED7AC29F2C0514E2B92A4AFB8D347EF4537BD7794DEAE5459CB6A185。
- [實機瀏覽器畫面與匯出圖](../artifacts/v0.2.1/) 的 01 是改首頁前保存的 Chrome 截圖，11 是遊戲實際下載的 1080×1350 PNG。另有無章的 certificate.png。無合成戰績。
- [回饋 #001](USER_FEEDBACK.md) 來自一位匿名參與者。工程 PASS。視覺待開發者驗收，難度與理解度待真人複測。建議觀察能否自行找到入口、理解回收放開與擲筊方向，再決定是否調整提示。
