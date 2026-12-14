# 一位難求｜v0.4.0 Visual & Motion Polish

延續 v0.3.1。保留 三情境、雙模式、五關及 five-2 戰績。動態時間均為設定值，實際繪製時間會受裝置負載影響。

| 項目 | 演出與時間 | 主要檔案 |
| --- | --- | --- |
| MOD-035 | 工作階段首訪靜音開機 1,760 ms。終端機、拖拖、品牌票券、揭幕。Esc、跳過、Tab 或操作首頁可結束。停用 sessionStorage 時重新整理可能重播。 | src/Transitions.tsx、Home.tsx、motion.css |
| MOD-036 | 撕票 360 ms、印章 280 ms、錯位訊號 360 ms。過場以狀態機計時，前三段最多 850 ms。 | src/main.tsx、motion.ts、game.ts、scenarios.ts |
| MOD-037 | 舞台、課表、車廂及追號位移約 210 ms。掃描線 780 ms、驗證碼錯誤框 360 ms、文件滑入 210 ms、確認鈕彈入 280 ms、碰撞火花 360 ms。 | src/Selection.tsx、levels.tsx、CodeCheck.tsx、Divine.tsx、motion.css |
| MOD-038 | 申請 99%、ERROR 503、備援各 400 ms。第四關結束仍未通關。進入第五關後仍用原始出手事件判定。 | src/Transitions.tsx、game.ts、main.tsx、audio.ts |
| MOD-039 | 成功恢復至 100%，展開證書 780 ms。逾時顯示斷線 360 ms。無限模式保留 ∞，不套限時慶祝粒子。靜態 PNG 沿用 Canvas 繪製。 | src/Result.tsx、motion.css |
| MOD-040 | CTA 130 ms、選取打孔 210 ms、播報 160 ms、客服 210 ms、已開檔案翻牌 360 ms。沿用原有彩蛋，不改評級。 | src/Home.tsx、main.tsx、motion.css |
| MOD-041 | 共用時間與位移參數，轉場卸載清除計時器。減少動態略過開機、移除非必要動畫，保留操作文字與物理判定。 | src/motion.ts、Transitions.tsx、motion.css、main.tsx |

## 公開預覽

使用既有 Pages 工作流程及相對資源路徑。index.html 加入 canonical、作者、分享圖、主題色。scripts/social.mjs 由本機離線首頁及原創拖拖產生 public/tardy.png。無外部字型、音檔或執行時服務。

[工程驗收](V0_4_0_ACCEPTANCE_REPORT.md) · [截圖](../artifacts/v0.4.0/)
