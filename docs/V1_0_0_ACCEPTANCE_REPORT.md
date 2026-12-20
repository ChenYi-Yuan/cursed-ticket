# 一位難求：拖延售票有限公司｜v1.0.0 展演版

展演版已獲授權更新 GitHub Pages。Chrome 限時、Edge 無限各完成三種情境，三情境逾時與重試通過。首頁、回饋視窗和離線下載通過，證書已核對展演紀念字樣。以下檔案大小、雜湊及當時的發布狀態僅適用於展演調整前的本機建置。

## 原始 v1.0.0 本機驗收

本機工程測試通過。沿用 v0.6.0 的玩法與 five-2 規則。套件版本統一提供首頁及新戰績使用，證書讀取當局版本。未清除既有紀錄。

## 建置與測試

- npm test 通過 22/22。npm run build:release 完成 TypeScript 檢查、靜態網站和離線單檔。npm run test:e2e 全部通過。
- Chrome 限時與 Edge 無限三情境全部離線通關。無限模式均超過 60 秒。三情境逾時退件、重試與退出通過。核對新戰績和證書的 v1.0.0 文字，下載 PNG 尺寸為 1080 × 1350。
- 配樂、靜音、網路卡頓、暫停、減少動態與舊資料測試通過。兩個瀏覽器分別重開十次並退出後，均有一個 AudioContext，無播放中的振盪器及待執行動畫幀。
- Chrome 開場 120 幀平均 21.05 ms，約 47.5 FPS。此為自動化環境開場樣本。高鐵座位區八種視窗尺寸未溢出，含手機直橫向模擬。
- Chrome 透過本機 HTTP 預覽網站核對頁尾版本，下載內容與 dist-offline/Cursed-Ticket.html 完全相同。檔案大小 445,090 bytes。SHA-256 為 3AE78664EBFD68F184A68007C62D08F2BC7A1E79CA78160424826F7A0B08425A。

[首頁](../artifacts/v1.0.0/04-home-desktop.png) · [手機模擬](../artifacts/v1.0.0/05-home-mobile.png) · [通關](../artifacts/v1.0.0/12-success-ranking.png) · [證書](../artifacts/v1.0.0/13-sincerity-certificate.png) · [逾時](../artifacts/v1.0.0/13-timeout-result.png)

## 尚待確認

真人難度、視覺、音量與實體手機驗收待完成。未推送、建立標籤、發布 Release 或更新 GitHub Pages。公開站驗收腳本已同步預期版本，尚未對公開站執行。