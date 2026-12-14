# 一位難求：拖延售票有限公司｜技術架構

## 狀態與時間

src/game.ts 的 Game 是同步有限狀態機。HOME → COUNTDOWN → PLAYING → LEVEL_COMPLETE → PLAYING，路線最後一關通過到 SUCCESS，限時耗盡到 TIMEOUT。兩個終態共用 ResultView。paused 是與階段正交的旗標，避免繼續時丟失倒數或過場狀態。

src/main.tsx 以 performance.now() 和 requestAnimationFrame 的單調時間戳推進，跨過過場邊界時只把多出的毫秒計入操作。出手先更新有效毫秒，已達 60 秒即逾時。成功出手鎖定時間，物理落地後才結算。published 防止重複寫入。visibilitychange 進入背景時暫停，手動恢復重設時間基準。時鐘直接更新文字，階段變動才重繪主要介面。重開建立全新數據，卸載舊關卡。

## 互動、圖學、物理

- src/Home.tsx 的原創 SVG 用 path、pattern、旋轉、條碼與星形極座標生成票面。CSS 負責小幅擺動、色偏及減少動態選項。
- src/Selection.tsx 座位以 click 統一計數，排除拖移與按鍵連發。先鄰格位移，再交換空位，第三次位移後疲勞。按鈕對游標距離設閾值，正規化方向後計算加速度，用時間差、指數阻尼與速度上限積分，依容器和按鈕尺寸夾住位置。觸控可直接點按。
- 真人驗證進度按有效毫秒衰減，Canvas 使用極座標繪製短命火花。沒有累積粒子陣列。蓄滿即卸載 Charge 並停止更新。CodeCheck 保留當前碼，verification.ts 先抽一字母、一個數字及三個混合字元，再洗牌。只存 codeFailures，不保存題目或輸入。
- Broadcast 沿用 Tardy，由 App 選取 scenarios.ts 的 story。一般事件保留 2 秒，20 秒與 10 秒門檻各優先播報 3 秒，以有效時間計。過場及結算依狀態切換。
- 車廂使用 ResizeObserver 及視窗變動事件量測扣掉 HUD、設施、資訊列後的座位區，以座格最小高度加間距計算可見排數，最多 13 排。依最後操作的合法座號保留其所在排，交換索引始終指向完整車廂。卸載時移除監聽。
- Game.start 為兩種模式抽取 ackIndex。src/levels.tsx 的 Terms 用兩個獨立狀態及原生核取方塊。錯誤訊息位於固定區，保留勾選、焦點與捲動位置。Matter.js 繼續用於擲筊。
- src/Result.tsx 在 1080 × 1350 Canvas 繪製認證印章、票券、條碼與本局數據。PNG 在本機匯出，剪貼簿失敗時顯示可手選文字。沒有 QR Code 或上傳。

## 音訊與持久化

src/audio.ts 在玩家操作後建立單一 AudioContext。方波播放 16 步原創音序，三角波以頻率滑動塑造滑行、碰撞與腳步音。每個聲音經低通及 Gain 包絡，主匯流排控制靜音。以 AudioContext 時間排程短音，低於 15 秒提高節奏。結束斷線回收，暫停及重開停止所有已排程振盪器。無法啟動時可無聲進行。

ct01options 與 ct01scores 分別儲存設定及分模式成績。新規則依 scenarioId、modeId、five-2 與輔助後綴保存最近 50 局、首次逾時、累計、退出及最佳時間。拒絕儲存時使用當次 React 狀態。離線版以 vite-plugin-singlefile 將樣式和程式內嵌，腳本複製同一份檔案至下載目錄。

## 驗證入口

tests/game.test.ts 測同步狀態。tests/play.mjs 以實裝瀏覽器及 file:// 斷網操作，保存截圖。tests/timeout.mjs 等真實時間。tests/lifecycle.mjs 在本機 Vite preview 注入測試計數器及儲存例外，抽查資源與操作。測試程式不打包至產品。

## v0.2.0 增量

- Game.route 描述步驟，level 是已完成數，step 是當前關卡代號。src/scenarios.ts 以 concert、course、rail 共用流程。timed 與 unlimited 都走 0 至 4。舊鍵保留，ct01collection 記錄解鎖日期，ct01badges 以舊收藏讀取。結算只讀當局 earned。
- Home.tsx 以資料表供應客服、四場虛構活動和公告。拖拖為原創 SVG，證書另用 Canvas 重繪。首頁不啟動音樂。
- cups.ts 只管理物理世界，Divine.tsx 只在出手與落地切換階段，中間由固定時間步進直接更新 SVG。完整條件見 PHYSICS_ENGINE.md。
- Tardy Frequencies 在 audio.ts 中用五聲音階動機、電子鐘與木質短音變奏。音量由共用匯流排控制，最多 16 個活動振盪器。台語僅派送 tardy-voice 事件，沒有錄音。
- certificate.ts 用結算資料填入 1080 × 1350 證書，事件稱號取自已完成關卡或同模式結算次數。未嵌入未發布網址。
- tests/divine.mjs 由 scenarios 與 lifecycle 呼叫，驗證第五關隱藏力度與彩蛋、鍵盤。node tests/competition.mjs 另驗證試玩表、重複退出與 MP4 長寬時間。scripts/film.mjs 只在錄製用瀏覽器疊加指標、字幕和音訊分流。scripts/score.mjs 為原創影片配樂，與遊戲套件分離。
## 公開預覽管線

Vite 使用 ./ 相對資源路徑，支援 /cursed-ticket/。部署工作流以 Node 22、npm ci、單測及正式建置比對兩份 HTML，僅 main 可上傳與部署 Pages。PR 僅具 contents: read，部署作業另有 pages: write 和 id-token: write。離線檔不依賴 GitHub，僅在玩家主動開啟 Issues 時連外。
