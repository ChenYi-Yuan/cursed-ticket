# 《一位難求：拖延售票有限公司》｜TNDA 期末提案賽

依開發者提供的賽程，2026/12/21 初選、12/28 公布決賽名單，2027/01/04 17:00–19:00 線上直播決賽。創意互動賽道以「夠好玩、夠爽，玩一玩就認識你」為方向。是否達成待真人試玩。

[一分鐘提案影片](../artifacts/v0.2.0/TNDA-Cursed-Ticket.mp4) 為更名前 v0.2.0 的本機 Chrome 自動錄製。分段變速剪接、加字幕和指標提示。主畫面來自可玩版本，單練與經典分開錄。證書數據來自影片裡的經典場次，片長不能用來推算遊戲計時。

以下為 v0.3.0 重錄腳本，尚未重錄。

|秒|展示重點|
|---|---|
|0–6|首頁。搶票、搶課、搶位，真的是你手速太慢嗎？|
|6–11|同一面板選情境及搶票模式。|
|11–18|眼力，認明同一編號。|
|18–25|手力，按住完成人機驗證。|
|25–34|耐心，漏勾後回頭搜尋。|
|34–42|反應，追上確認按鈕。|
|42–51|誠意，伺服器要求最後驗證。依方向回饋調整力度。|
|51–56|當局真實成績與注音評級與自動操作標示。|
|56–60|放大當局證明書、品牌與挑戰邀請。|

本機重錄先跑 npm run build:release，再執行 node scripts/film.mjs、node scripts/encode.mjs。製片工具另裝於 test-results/video-tools（npm install --prefix test-results/video-tools @ffmpeg-installer/win32-x64 --ignore-scripts）。FFmpeg 與中間畫格不進入網站或單一 HTML。新版輸出至 artifacts/v0.3.0/，不覆蓋 v0.2.0 歷史影片，操作時間與戰績可能改變。未送件。
展示入口為 [v0.2.0 預覽站](https://chenyi-yuan.github.io/cursed-ticket/)，網路不穩可改用 [單檔版](https://chenyi-yuan.github.io/cursed-ticket/downloads/Cursed-Ticket.html)。影片錄製早於 Public Preview 字樣及意見回饋入口。
