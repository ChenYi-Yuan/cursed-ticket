import { scenarios, type ScenarioId } from "./scenarios";
import { Tardy, notice } from "./Home";
import {
  historyKey,
  read,
  badges,
  type Badge,
  events,
  routes,
  save,
} from "./game";
import { paint } from "./certificate";
import { useRef, useEffect, useState } from "react";
import { type Result, type History, sec, rating, joke, modes } from "./game";
const theory = [
  [
    "Affordance｜操作可能性",
    "條款方塊能拖走，核取方塊能勾選，兩者提供不同的操作。",
  ],
  ["Signifier｜操作線索", "回收區的箭頭和指令讓你看出可以往哪拖。"],
  [
    "Fitts’s Law｜費茲定律",
    "目標的大小與距離影響指向時間。座位還會逃跑，無法視為標準費茲定律實驗。",
  ],
  [
    "Hick–Hyman Law｜選擇反應",
    "選項越多，判斷通常越慢。座位狀態又讓你多讀一遍。",
  ],
  ["Mental Model｜心智模型", "按鈕理應等你來點，長腳逃跑打破了這個預期。"],
  [
    "Cognitive Load｜認知負荷",
    "讀條文、清障礙、盯倒數，三件事同時爭奪注意力。",
  ],
  ["Friction Design｜操作摩擦", "驗證本可一次完成，手動發電刻意增加成本。"],
  ["Feedback｜回饋", "香火值和升調音效告訴你，剛才那一下確實有用。"],
];
export function Records({
  h,
  scene = "concert",
}: {
  h: History;
  scene?: ScenarioId;
}) {
  const unlocked = read<Badge[]>("badges", []);
  const a = h[historyKey(0, undefined, scene)]?.best,
    b = h[historyKey(1, undefined, scene)]?.best;
  return (
    <>
      {Array.isArray(unlocked) && unlocked.length > 0 && (
        <b>歷史收藏　{unlocked.map((k) => badges[k]).join("、")}</b>
      )}
      {Object.entries(h).map(([name, v]) => (
        <p key={name}>
          <b>
            {name}
            {v.last.mode !== 1 && v.last.mode !== 4 && !v.last.scenarioId
              ? "（舊規則）"
              : ""}
            　最佳 {v.best !== undefined ? sec(v.best) : "—"} ／ 通關 {v.count}{" "}
            次
          </b>
          <br />
          上次{v.last.won ? "成功" : "逾時"}・{sec(v.last.elapsed)}・
          {v.last.times.length}/{routes[v.last.mode].length} 關・有效{" "}
          {v.last.valid} ／ 無效 {v.last.invalid} ／ 刁難 {v.last.tricks}
          <br />
          {v.attempts ? (
            <>
              新版完成率 {v.wins}/{v.attempts}（
              {Math.round((100 * (v.wins ?? 0)) / v.attempts)}%）
            </>
          ) : (
            "舊版無完成率"
          )}
          {v.last.travel && (
            <>
              　滑鼠 {Math.round(v.last.travel.mouse)} px　觸控{" "}
              {Math.round(v.last.travel.touch)} px
            </>
          )}
        </p>
      ))}
      {a !== undefined && b !== undefined && (
        <p>
          {scenarios[scene].title} 個人最佳差距 {sec(Math.abs(a - b))}（
          {a > b ? "正常" : "母湯"}
          模式較快）
          <br />
          僅供個人回顧，並非科學實驗。
        </p>
      )}
    </>
  );
}
export function ResultView({
  r,
  h,
  retry,
  home,
}: {
  r: Result;
  h: History;
  retry: () => void;
  home: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [status, set] = useState("");
  const scene = scenarios[r.scenarioId];
  const [grade, title] = rating(r),
    text =
      "《一位難求》" +
      scene.title +
      "・" +
      r.name +
      "｜" +
      sec(r.elapsed) +
      "，" +
      (r.won
        ? r.mode === 4
          ? "成功擲出聖筊！"
          : scene.share + "你有辦法比我快嗎？"
        : scene.fail + "只完成 " + r.times.length + " 關，換你試試！");
  const rows = [
    [r.won ? "通關時間" : "挑戰時間", sec(r.elapsed)],
    ["完成關卡", r.times.length + " / " + routes[r.mode].length],
    ["點擊次數", r.clicks],
    ["系統刁難", r.tricks],
    ["有效操作", r.valid],
    ["無效操作", r.invalid],
  ];
  useEffect(() => {
    paint(
      canvas.current!,
      r,
      rows,
      h[historyKey(r.mode, r.name, r.scenarioId)]?.attempts ?? 1,
    );
  }, [r, h]);
  const [feedback, respond] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("已複製挑戰文案");
    } catch {
      set(text);
    }
  }
  return (
    <main className="result panel">
      <div>
        <span className="tag">
          一位難求 ・ {r.name} ／{" "}
          {r.won
            ? r.scenarioId === "concert"
              ? "搶票成功"
              : "挑戰成功"
            : "時間耗盡"}
        </span>
        <h2>
          {r.mode === 4
            ? "神明已同意，但伺服器仍在考慮。"
            : r.won
              ? scene.success
              : r.scenarioId === "concert"
                ? "歹勢，下輩子再來。"
                : scene.fail}
        </h2>
        <strong className="grade">
          {grade}　{title}
        </strong>
        <p>
          <Tardy mood={r.won ? "celebrate" : "fail"} /> {joke(r)}
        </p>
        <b>
          {scene.title} ·{" "}
          {r.scenarioId === "concert" ? events[r.event][0] : scene.place}
        </b>
        {r.earned.length > 0 && (
          <div>
            <b className="certified">誠意認證</b>{" "}
            {r.earned.map((k) => badges[k]).join("、")}
          </div>
        )}
        {r.earned.includes("exact") && (
          <p>Perfect Sincerity · 誠意剛剛好，神明都被你感動了。</p>
        )}
        <p>
          系統崩潰指數 {r.mode === 1 ? 0 : r.chaos}%　{r.seat}
        </p>
        <div className="stats">
          {rows.map(([k, v]) => (
            <div key={k}>
              {k}
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p>
          個人最佳　
          {h[historyKey(r.mode, r.name, r.scenarioId)]?.best !== undefined
            ? sec(h[historyKey(r.mode, r.name, r.scenarioId)].best!)
            : "—"}
        </p>
        <div className="actions">
          <button className="primary" onClick={retry}>
            我就不信邪。
          </button>
          <button onClick={home}>返回首頁</button>
        </div>
      </div>
      <div>
        <canvas
          ref={canvas}
          width="1080"
          height="1350"
          aria-label={scene.certificate}
        />
        <div className="actions">
          <button
            className="yellow"
            onClick={() => {
              const a = document.createElement("a");
              a.download = "Cursed-Ticket.png";
              a.href = canvas.current!.toDataURL();
              a.click();
            }}
          >
            下載 PNG
          </button>
          <button onClick={copy}>複製挑戰文案</button>
        </div>
        <small role="status">{status}</small>
      </div>
      <div className="wide">
        <p>
          拖延售票，祝您搶位失敗。　
          <small>虛構遊戲戰績。耐心值評級不是心理測驗。</small>
        </p>
        <details>
          <summary>各關用時與個人比較</summary>
          {r.times.map((t, i) => (
            <b key={i}>
              第 {i + 1} 關 {sec(t)}　
            </b>
          ))}
          <Records h={h} scene={r.scenarioId} />
        </details>
        <details>
          <summary>為什麼這個網站這麼難用？</summary>
          <h2>拖延售票・人類實驗室</h2>
          <b>Human Laboratory</b>
          <p>
            我們刻意讓 UI
            變得難用，透過遊戲觀察操作摩擦。擲筊把無關的驗證加進搶位流程，力度提示讓你在不確定中找回控制感。
          </p>
          <div className="lab">
            {[0, 1].map((m) => {
              const v = h[historyKey(m, undefined, r.scenarioId)],
                a = v?.last;
              return (
                <article key={m}>
                  <b>
                    {modes[m]}　
                    {!a ? "尚無紀錄" : a.won ? sec(a.elapsed) : "未完成"}
                  </b>
                  {a && (
                    <div>
                      完成率{" "}
                      {v.attempts
                        ? Math.round((100 * (v.wins ?? 0)) / v.attempts) + "%"
                        : "舊版無資料"}
                      　操作 {a.valid + a.invalid} 次（無效 {a.invalid}）　刁難{" "}
                      {a.tricks} 次<br />
                      {a.travel
                        ? "滑鼠 " +
                          Math.round(a.travel.mouse) +
                          " px ／ 觸控 " +
                          Math.round(a.travel.touch) +
                          " px"
                        : "舊版無距離資料"}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <p>
            僅比較兩種非輔助模式的最近結算。完成率從本版起算。面板內指標移動以
            CSS
            像素估計，並非手部距離。移動目標不是標準費茲定律實驗。個人紀錄無法代表嚴謹研究結果。
          </p>
          <div className="theory">
            {theory.map(([key, t]) => (
              <article key={key}>
                <b>{key}</b>
                <br />
                {t}
              </article>
            ))}
          </div>
          <p>HCI 原則的遊戲化展示。耐心評級僅供娛樂，無心理測驗意義。</p>
        </details>
        <details>
          <summary>自願回饋・只在這台裝置保存</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const answers = Object.fromEntries(
                new FormData(e.currentTarget).entries(),
              );
              respond(
                save("feedback", {
                  scenario: r.scenarioId,
                  mode: r.rulesetId,
                  answers,
                })
                  ? "已保存本機最新回饋"
                  : "瀏覽器未允許保存",
              );
            }}
          >
            {[
              "你覺得有多難用？",
              "你覺得有多好笑？",
              "你覺得有多挫折？",
              "你願意再挑戰一次嗎？",
            ].map((s, i) => (
              <label key={s}>
                {s}
                <select name={s}>
                  <option value="">略過</option>
                  {(i === 3
                    ? ["願意", "不確定", "不願意"]
                    : [1, 2, 3, 4, 5]
                  ).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            <button>保存回饋</button> <span role="status">{feedback}</span>
          </form>
        </details>
        <small>{notice}</small>
      </div>
    </main>
  );
}
