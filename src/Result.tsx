import { scenarios, type ScenarioId } from "./scenarios";
import { Broadcast, notice } from "./Home";
import {
  historyKey,
  milestone,
  read,
  registry,
  sincere,
  type Badge,
  events,
  route,
  save,
} from "./game";
import {
  allocation,
  stamped,
  victim,
  portrait,
  roles,
  type Rank,
} from "./roles";
import { paint } from "./certificate";
import { useRef, useEffect, useState } from "react";
import { type Result, type History, sec, rating, joke, modeName } from "./game";
const theory = [
  ["Affordance｜操作可能性", "條文區可以捲動，核取方塊可以勾選。"],
  ["Signifier｜操作線索", "條文旁的方框提示你，這裡還有一項確認。"],
  [
    "Fitts’s Law｜費茲定律",
    "目標的大小與距離影響指向時間。目標還會移位，無法視為標準費茲定律實驗。",
  ],
  [
    "Hick–Hyman Law｜選擇反應",
    "選項越多，判斷通常越慢。可選狀態又讓你多讀一遍。",
  ],
  ["Mental Model｜心智模型", "按鈕理應等你來點，長腳逃跑打破了這個預期。"],
  [
    "Cognitive Load｜認知負荷",
    "讀條文、找確認項目、盯倒數，三件事同時爭奪注意力。",
  ],
  ["Friction Design｜操作摩擦", "按壓後還要輸入英數，從動作切換到辨識與打字。"],
  ["Feedback｜回饋", "能量條和升調音效告訴你，剛才那一下確實有用。"],
];
export function Records({
  h,
  find,
}: {
  h: History;
  find?: (id: Badge) => void;
}) {
  const entries = Object.entries(h).filter(
    ([, v]) =>
      v?.last && Number.isFinite(v.last.elapsed) && Array.isArray(v.last.times),
  );
  const first = entries
    .map(([, v]) => v.firstFailure)
    .filter(
      (r): r is Result =>
        !!r && r.result === "timeout" && !!scenarios[r.scenarioId],
    )
    .sort((a, b) => a.at.localeCompare(b.at))[0];
  if (!entries.length) return <p>尚無紀錄，來搶個位子吧！</p>;
  return (
    <>
      {first && (
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) find?.("regret");
          }}
        >
          <summary>首次逾時紀錄・本機</summary>
          {scenarios[first.scenarioId].title}　
          {new Date(first.at).toLocaleString("zh-TW")}　{first.times.length}
          /5　ㄦ
        </details>
      )}
      {entries.map(([key, v]) => {
        const a = v.last,
          old = !a.modeId;
        const legacy =
          a.mode === 1 || a.mode === 2 || a.mode === 4
            ? a.won
              ? "OK"
              : "END"
            : !a.won
              ? "F"
              : a.elapsed <= 20000
                ? "SSS"
                : a.elapsed <= 35000
                  ? "SS"
                  : a.elapsed <= 45000
                    ? "S"
                    : "A";
        const best = v.best !== undefined ? sec(v.best) : "—";
        return (
          <p key={key}>
            <b>
              {a.modeId && !a.rulesetId?.startsWith("five-4") ? "舊規則・" : ""}
              {old
                ? "舊規則・" + key
                : scenarios[a.scenarioId]?.title + " ／ " + a.name}
              　{a.modeId === "unlimited" ? "無限最佳" : "最佳"} {best}{" "}
              {a.modeId === "timed" && v.best !== undefined
                ? rating({
                    ...a,
                    won: true,
                    result: "success",
                    completedLevels: 5,
                    elapsed: v.best,
                  })[0]
                : ""}
            </b>
            <br />
            上次{a.result === "exit" ? "主動退出" : a.won ? "成功" : "逾時"}・
            {sec(a.elapsed)}　{a.times.length}/
            {old ? (a.mode === 4 ? 1 : 4) : 5} 關　{old ? legacy : rating(a)[0]}
            <br />
            通關 {v.count} 次　有效 {a.valid} ／ 無效 {a.invalid} ／ 刁難{" "}
            {a.tricks} {v.exits ? "・退出 " + v.exits + " 次" : ""}
          </p>
        );
      })}
    </>
  );
}
export function ResultView({
  previous,
  r,
  h,
  retry,
  home,
}: {
  previous?: number;
  r: Result;
  h: History;
  retry: () => void;
  home: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [status, set] = useState("");
  const [preview, showPreview] = useState("");
  const scene = scenarios[r.scenarioId];
  const mark = milestone(r, previous);
  const [grade, title] = rating(r),
    text =
      "我在《一位難求》互動展演挑戰了" +
      scene.title +
      "・" +
      r.name +
      "｜" +
      sec(r.elapsed) +
      "，" +
      grade +
      " " +
      title +
      "・" +
      allocation(grade as Rank, r.scenarioId) +
      (stamped(r.mistakes) ? "・" + victim : "") +
      "　" +
      (r.won ? scene.share : scene.fail) +
      " 完成 " +
      r.times.length +
      "/5 關。下一位，換你上場！";
  const rows = [
    [r.won ? "通關時間" : "挑戰時間", sec(r.elapsed)],
    ["完成關卡", r.times.length + " / " + route.length],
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
  const icon = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = icon.current!.getContext("2d")!;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 200, 160);
    portrait(c, grade as Rank);
  }, [grade]);
  const [feedback, respond] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("已複製戰績");
    } catch {
      set(text);
    }
  }
  return (
    <main className="result panel" data-grade={grade} data-mark={mark}>
      <div>
        <span className="tag">
          一位難求 ・ {r.name} ／{" "}
          {r.won ? "申請已送達" : "工作階段終止・已強制登出"}
        </span>
        <div className="receipt">
          {r.won ? (
            <>
              <b>CONNECTION RESTORED</b>
              <div className="transfer">APPLICATION ACCEPTED　100%</div>
            </>
          ) : (
            <b>SESSION EXPIRED　工作階段已終止。</b>
          )}
        </div>
        <h2>{r.won ? scene.success : scene.fail}</h2>
        {r.won && (
          <div className="celebration">
            ✦　聖筊！　✦　
            {r.remainingTime !== null
              ? "剩餘 " + sec(r.remainingTime)
              : "五關完成"}
          </div>
        )}
        <div className="persona">
          <canvas ref={icon} width={400} height={320} aria-hidden="true" />
          <div>
            <strong className="grade">
              {grade}　{title}
            </strong>
            <b className="seatPrize">
              {allocation(grade as Rank, r.scenarioId)}
            </b>
            <p>
              {r.scenarioId === "concert" ? roles[grade as Rank][1] : joke(r)}
            </p>
          </div>
        </div>
        <p>
          實玩 {sec(r.activeTime)}　＋ 罰時 {r.penalty / 1000} 秒　＝{" "}
          {sec(r.elapsed)}　／　踩雷 {r.mistakes} 次
        </p>
        <aside className="profile">
          <b>拖拖側寫・遊戲紀錄</b>
          <p>
            {r.greenMs !== null
              ? "撤件單跳出才 " +
                (r.greenMs / 1000).toFixed(3) +
                " 秒，你就把名額交給大綠鍵了！"
              : r.slipShown && r.completedLevels >= 4
                ? "大綠鍵對你眨了半天眼，你連一下都沒賞它。"
                : "本次搶位尚未通過撤件專櫃。"}
          </p>
          <small>
            卡頓期間 {r.stalledAt === null ? "未觸發" : r.networkTaps + " 下"}
            　／　99% 等待期間{" "}
            {r.completedLevels < 4 ? "未進入" : r.pendingTaps + " 下"}
          </small>
        </aside>
        {stamped(r.mistakes) && <strong className="victim">{victim}</strong>}
        <Broadcast mood={r.won ? "celebrate" : "fail"}>
          {r.won ? "成功！" : "逾時強制登出。"}
          {r.scenarioId === "concert"
            ? joke(r)
            : "拖延售票已為您配發專屬座位。"}
        </Broadcast>
        <b>
          {scene.title} ·{" "}
          {r.scenarioId === "concert" ? events[r.event][0] : scene.place}
        </b>
        {sincere(r) && (
          <div>
            <b className="certified">誠意認證</b>{" "}
            {r.earned
              .filter((k) => k !== "limit")
              .map((k) => registry[k][0])
              .join("、")}
          </div>
        )}
        {r.earned.includes("limit") && <b>✦ 極限通關</b>}
        {r.earned.includes("exact") && (
          <p>Perfect Sincerity · 誠意剛剛好，神明都被你感動了。</p>
        )}
        <p>
          系統崩潰指數 {r.chaos}%　{r.seat}
        </p>
        <div className="stats">
          {rows.map(([k, v]) => (
            <div key={k}>
              {k}
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p className="personal">
          {mark === "first" ? (
            <b>★ 本機首次通關</b>
          ) : mark === "best" && previous !== undefined ? (
            <b>
              ★ 刷新本機最佳　快了{" "}
              {previous - r.elapsed < 10
                ? "不到 0.01 秒"
                : sec(previous - r.elapsed)}
            </b>
          ) : null}
          本機最佳　
          {h[historyKey(r.mode, r.name, r.scenarioId)]?.best !== undefined
            ? sec(h[historyKey(r.mode, r.name, r.scenarioId)].best!)
            : "—"}
        </p>
        <div className="actions">
          <button className="primary" onClick={retry}>
            {scene.retry}
          </button>
          <button onClick={home}>返回首頁・換人玩</button>
        </div>
      </div>
      <div>
        <div className="printer">
          <div className="slot">
            <i />
            {r.won ? "核發完成" : "逾時退件"}　/　{r.won ? "ISSUED" : "VOID"}
          </div>
          {r.won && r.mode === 0 && (
            <div className="ribbons" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 47) % 96) + "%",
                    animationDelay: 180 + (i % 5) * 60 + "ms",
                    animationDuration: 650 + ((i * 71) % 410) + "ms",
                  }}
                />
              ))}
            </div>
          )}
          <canvas
            ref={canvas}
            width="1080"
            height="1350"
            aria-label={scene.certificate}
          />
        </div>
        <div className="actions">
          <button
            className="yellow"
            onClick={() => {
              const a = document.createElement("a");
              a.download = "Cursed-Ticket.png";
              a.href = canvas.current!.toDataURL();
              showPreview(a.href);
              a.click();
            }}
          >
            下載 PNG 證書
          </button>
          <button onClick={copy}>複製戰績</button>
        </div>
        <small role="status">{status}</small>
        {preview && (
          <div className="pngPreview">
            <p role="status">
              沒有自動下載？請長按下圖儲存，或在系統瀏覽器開啟。
            </p>
            <img src={preview} alt={scene.certificate + "・可長按儲存的 PNG"} />
            <button onClick={() => showPreview("")}>收起圖片</button>
          </div>
        )}
      </div>
      <div className="wide">
        <p>
          拍下你的受難證明書，再按「返回首頁」換下一位！　
          <small>虛構遊戲戰績。耐心值評級不是心理測驗。</small>
        </p>
        <details>
          <summary>各關用時與本機紀錄</summary>
          {r.levelDuration.map((t, i) => (
            <b key={i}>
              第 {i + 1} 關 {sec(t)}　
            </b>
          ))}
          <Records h={h} />
        </details>
        <details>
          <summary>作品導覽｜為什麼這麼難按？</summary>
          <h2>當熟悉的介面開始搗蛋</h2>
          <b>Human Laboratory</b>
          <p>
            平常按一下就能完成的事，這裡得追著按鈕跑。
            剛才哪一刻讓你覺得煩，哪一刻又讓你想再試一次？
          </p>
          <div className="lab">
            {[0, 1].map((m) => {
              const v = h[historyKey(m, undefined, r.scenarioId)],
                a = v?.last;
              return (
                <article key={m}>
                  <b>
                    {modeName(m, r.scenarioId)}　
                    {!a ? "尚無紀錄" : a.won ? sec(a.elapsed) : "未完成"}
                  </b>
                  {a && (
                    <div>
                      完成率{" "}
                      {v.attempts
                        ? Math.round((100 * (v.wins ?? 0)) / v.attempts) + "%"
                        : "尚無資料"}
                      　操作 {a.valid + a.invalid} 次（無效 {a.invalid}）　刁難{" "}
                      {a.tricks} 次<br />
                      {a.travel
                        ? "滑鼠 " +
                          Math.round(a.travel.mouse) +
                          " px ／ 觸控 " +
                          Math.round(a.travel.touch) +
                          " px"
                        : "未記錄距離"}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <p>
            這台裝置可能有多人輪流玩。這裡比較兩種模式最近一次未開輔助的結果。畫面上的移動距離用
            CSS 像素估算，與手部實際移動距離不同。這些紀錄僅供回顧。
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
          <p>這件作品把人機互動設計變成遊戲。評級只為博君一笑。</p>
        </details>
        <details>
          <summary>觀展感想・自由填寫，僅存於本機</summary>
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
                  ? "謝謝你！感想已存在這台裝置。"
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
            <button>儲存感想</button> <span role="status">{feedback}</span>
          </form>
        </details>
        <small>{notice}</small>
      </div>
    </main>
  );
}
