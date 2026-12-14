# 一位難求：拖延售票有限公司
## v0.2.1 User Experience Refinement · 十二項修改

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
