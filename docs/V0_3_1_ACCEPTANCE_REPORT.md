# 一位難求｜v0.3.1 本機工程驗收

2026-12-15 · MOD-033、MOD-034 工程測試通過。體驗待真人確認。

| 項目 | 本次實測 |
| --- | --- |
| npm test | 17/17 通過。含五碼混合、排除易混淆字、大小寫與固定亂數換碼。 |
| tests/play.mjs | Chrome 斷網首頁、五力概覽、防劇透、入口、收藏、回饋、下載。 |
| tests/scenarios.mjs | Chrome 限時三篇、Edge --unlimited 三篇均從 file:// 斷網完成。無限模式等超過 60 秒繼續。核對每篇五段播報、同編號選取、蓄力後錯碼一次、換碼、暫停保留輸入與題目、文字版、小寫、觸控或 Enter、閱讀、追按鈕與末關。核對五關時間、注音或 ∞、1080 × 1350 PNG。 |
| tests/timeout.mjs | Chrome 三篇真實倒數至逾時，核對 20 秒及 10 秒播報、ㄦ、登出、下載、重試、退出。 |
| tests/lifecycle.mjs | Chrome 本機預覽及 Edge 離線，含減少動態、儲存遭拒及反覆重開。退出後監測到各 1 個 AudioContext、0 播放節點、0 待執行動畫幀。 |
| npm run build:release | 依序完成 build、build:offline。dist-offline/Cursed-Ticket.html 與 dist/downloads/Cursed-Ticket.html 各 422,233 bytes，SHA-256 一致。 |

上述瀏覽器腳本分別執行。初輪後僅將輸入框從 25 px 調至 44 px 並更新測試，重建後以 Chrome 限時三篇複測。手機使用 390 × 844 觸控模擬。車廂另測橫向與短視窗。沒有實機軟鍵盤、讀屏器或真人計時結果。8–12 秒僅是第二關設計目標，程式直接讀取驗證碼執行測試，不能代表辨識與打字時間。

[首頁](../artifacts/v0.3.1/01-home-desktop.png) · [驗證碼](../artifacts/v0.3.1/17-code-desktop.png) · [手機錯碼](../artifacts/v0.3.1/20-error-mobile.png) · [完整截圖及證書](../artifacts/v0.3.1/)
