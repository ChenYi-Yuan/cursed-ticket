# 一位難求：拖延售票有限公司
## v0.2.1 User Experience Refinement · MOD-001 至 MOD-016、MOD-021 至 MOD-022

基準為 c661044。前八項初稿已在本機，這次保留可用部分，依最終需求改變入口與目標追蹤。版本未曾發布，沿用 0.2.1。下表檔名位於 src/，測試位於 tests/。詳見[工程驗收](V0_2_1_ACCEPTANCE_REPORT.md)。

|項目|修改前 → 整合結果|主要實作及驗證|判定與限制|
|---|---|---|---|
|001 條款|前稿已移除捷徑。保留四塊及重整，換成情境條文與回收提示|levels.tsx、scenarios.ts、terms.mjs、lifecycle.mjs。點按、區外放開、連續重整、滑鼠／觸控／鍵盤逐塊搬運|PASS。未窮舉所有碰撞堆疊|
|002 力度|前稿已抽整數 15–85 且容許 ±5。更新台詞，特別場成功後顯示指定值、出手值與次數|game.ts、Divine.tsx、main.tsx。game.test.ts 窮舉 71 個目標，divine.mjs 驗證出手鎖定、暫停及方向推理|PASS。2.5D 物理只呈現動畫，單練直接結算|
|003 彩蛋|沿用誠意印章、鐘聲、兩項成就和當局認證，改為心急則無位|Divine.tsx、Result.tsx、certificate.ts、divine.mjs。三、五點按，五、八連敗，精準與下一局驗證|PASS。無儲存時限當局，聽感待驗|
|004 首頁|限時搶票改為限時搶位，品牌置於導覽|Home.tsx、chaos.css、play.mjs。測量五種首屏|PASS。美感待驗|
|005 情境|單一演唱會改為搶票、搶課、搶位，擴大虛構聲明|Home.tsx、scenarios.ts、play.mjs。核對主標和聲明|PASS。理解速度待複測|
|006 入口|直接搶票改為開始挑戰後點選一篇即倒數|main.tsx、Home.tsx、play.mjs、timeout.mjs、public.mjs、scripts/film.mjs。實際進入計時流程|PASS。新增一次情境選擇，未測新版公開部署|
|007 精簡|保留前稿公告下移，三篇放在一個選擇視窗|Home.tsx、chaos.css、play.mjs。檢查客服、公告、其他模式與紀錄|PASS。認知負荷待測|
|008 固定編號|全場累計改成 seatAttemptCounts，資料、React key、畫面與成功訊息使用同一編號。正常一次成功|game.ts、levels.tsx、main.tsx、game.test.ts、play.mjs。A01 至 A04 各一次不通過。交錯 A03、B02 最後為 4、2，A03 過關|PASS。實體手機追蹤難度待驗|
|009 更名|由按鍵轉為爭奪名額，改名一位難求。保留英文、無文字圖示與歷史版本|index.html、package.json、Home.tsx、main.tsx、Result.tsx、certificate.ts、README 與設計文件。核對標題、OG、分享及證書|PASS。package-lock.json 已為 0.2.1，無需更動依賴或鎖檔|
|010 受眾|演唱會族群擴及大學生、返鄉與旅遊乘客|scenarios.ts、docs/DESIGN_CONCEPT.md、docs/USER_FEEDBACK.md。核對三個虛構場景|PASS。設計決策不代表三群使用者均已試玩|
|011 跨情境首頁|原本僅演唱會，增加黃、藍、橙三個入口及情境笑點|Home.tsx、main.tsx、chaos.css、play.mjs、scenarios.mjs。檢查手機與桌面入口|PASS。手機為模擬|
|012 共用情境|原本單篇，現以情境設定切換目標、場景、驗證、條文、按鈕、結算、分享及 PNG|scenarios.ts、game.ts、levels.tsx、main.tsx、Result.tsx、certificate.ts、scenarios.mjs。三篇斷網通關並下載|PASS。共用四關，無新增專屬物理關卡|
|013 拖延大學|共用座位格改成八欄八門課。第一次整列重排，第二次交換，第三次疲勞，第四次同代碼加選成功。額滿不計。手機保留課號、課名、餘額及加選|Selection.tsx、selection.css、scenarios.ts、game.test.ts、scenarios.mjs。檢查身分、欄位、額滿與鍵盤操作|PASS。觸控使用瀏覽器模擬|
|014 拖延高速鐵道|共用座位格改成 404 號第 06 車。13 排各有 ABC、走道、DE，僅在同排座格換位。行李、出入口及廁所不參與交換|Selection.tsx、selection.css、scenarios.ts、game.test.ts、scenarios.mjs。核對 65 座、走道、捲動和 HUD|PASS。觸控及短視窗可捲動|
|015 情境文案|從共用提示改成依篇章切換部門、操作、刁難、條文、送出、結算、分享與證書。選課及返鄉以 layout2 區隔原紀錄，演唱會沿用|scenarios.ts、game.ts、main.tsx、levels.tsx、Result.tsx、certificate.ts。逐關截圖及 Canvas 文字檢查|PASS。情境共感待真人驗證|
|016 誠意彩蛋|共用印章第五次點擊依序對應售票系統、教務處或連假無空位。共用精準命中與當局認證，不影響秒數與評級|Divine.tsx、scenarios.ts、divine.mjs、scenarios.mjs。三篇觸發與收藏、當局分離回歸|PASS。精準命中及證書加印流程以演唱會驗證|

MOD-013 至 MOD-016 以本機 aefe987 為基準。未收到可直接檢視的參考圖，依指定欄位及車廂規格繪製。可開啟[逐關畫面索引](../artifacts/v0.2.1/immersion/index.html)檢查原圖。

## MOD-021、MOD-022 · 2026/12/15

以本機 9990fbe 為基準，以下變更取代 MOD-014 的捲動車廂和 MOD-001 的物理搬運。保留三篇情境、同一目標第四次成功與誠意彩蛋。[實際截圖索引](../artifacts/v0.2.1/mod21-22/index.html)

- MOD-021　車廂改為單頁。依 HUD 和操作區外的剩餘空間顯示完整排數。縮放時優先保留最後操作的合法座號所在排，其他編號仍保有原次數。設施和走道不參與交換。主要變更在 Selection.tsx 與 selection.css。
- MOD-022　經典及無限輪迴各篇 14 條，開局一次抽出第 3 至 11 條其中一處。閱讀區可獨立捲動，外側保留固定同意與送出。任一漏勾都不過關，已勾項目不變，不跳轉，也不扣除額外時間。正常模式維持單一同意。移除舊關卡物理程式，擲筊沿用 Matter.js。主要變更在 game.ts、levels.tsx、scenarios.ts 與 main.tsx。
- 戰績改用 classic-4、practice-4，選課保留 -layout2，含車廂的返鄉場次使用 -cabin3。一般演唱會及選課正常模式與所有擲筊單練沿用舊鍵。保留歷史資料。
- 本次只修改錄製腳本及分鏡，未重錄影片。首玩閱讀目標 10 至 15 秒，等待真人試玩。
