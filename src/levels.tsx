import { CodeCheck } from "./CodeCheck";
import { Tardy } from "./Home";
import { voice } from "./audio";
import { useState, useRef, useEffect } from "react";

import { Game, energy, clamp, difficulty } from "./game";
import { sound } from "./audio";
export type Props = {
  g: Game;
  paused: boolean;
  reduce: boolean;
  clearFeedback?: () => void;
  act: (
    ok: boolean,
    pass?: boolean,
    comment?: string,
    kind?: "chase" | "neutral" | "trap",
  ) => void;
};
export function Pump(props: Props) {
  const [charged, setCharged] = useState(false);
  return charged ? (
    <CodeCheck {...props} />
  ) : (
    <Charge {...props} complete={() => setCharged(true)} />
  );
}
function Charge({
  g,
  paused,
  reduce,
  act,
  complete,
}: Props & { complete: () => void }) {
  const [v, set] = useState(0),
    value = useRef(0),
    held = useRef(false),
    last = useRef(0),
    canvas = useRef<HTMLCanvasElement>(null);
  function push() {
    if (value.current >= 100 || g.paused || g.phase !== "PLAYING") return;
    last.current = g.elapsed;
    value.current = energy(
      value.current,
      0,
      g.assist ? difficulty.assistPulse : difficulty.pulse,
    );
    set(value.current);
    sound.tone(135, 52, 0.13);
    sound.tone(220 + value.current * 5, 500 + value.current * 5, 0.12, 0.04);
    act(
      true,
      false,
      value.current >= 100
        ? "手力合格！機器人先去旁邊休息。"
        : "撐住！地心引力正在偷你的" + g.scene.unit + "。",
    );
    if (value.current >= 100) complete();
  }
  useEffect(() => {
    if (paused) {
      held.current = false;
      return;
    }
    let frame = 0,
      t = g.elapsed;
    const loop = () => {
      const dt = g.elapsed - t;
      t = g.elapsed;
      if (dt > 0) {
        value.current = energy(value.current, held.current ? dt : dt * 4);
        if (held.current && t - last.current >= difficulty.held) push();
        const ctx = canvas.current?.getContext("2d");
        if (ctx && !reduce) {
          ctx.clearRect(0, 0, 300, 116);
          const a = (t - last.current) / 380;
          if (a < 1 && value.current > 0) {
            ctx.fillStyle = "#d9a441";
            for (let i = 0; i < 12; i++)
              ctx.fillRect(
                150 + Math.cos(i * 0.524) * (52 + a * 80),
                62 + Math.sin(i * 0.524) * a * 60,
                7 * (1 - a),
                7 * (1 - a),
              );
          }
        }
        set((prev) =>
          Math.floor(prev) === Math.floor(value.current) ? prev : value.current,
        );
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [paused, reduce]);
  return (
    <>
      <b className="taskLine">
        <span>01 / 02</span>按住或連點，充到 2 {g.scene.unit}
      </b>
      <div className="pump">
        <canvas ref={canvas} width="300" height="116" />
        <div
          style={{
            transform:
              !reduce && g.elapsed - last.current < 150 && v
                ? "translateY(16px)"
                : "none",
          }}
        >
          <svg viewBox="0 0 180 118" width="176" height="116">
            <g stroke="#171717" strokeWidth="4">
              <rect
                x="34"
                y="7"
                width="112"
                height="102"
                rx="15"
                fill="#171717"
              />
              <rect
                x="35"
                y="3"
                width="110"
                height="98"
                rx="14"
                fill={g.scene.color}
              />
              <g fill="none" strokeLinecap="round">
                <path d="M60 48a30 30 0 0 1 60 0M61 59l-3 12M119 58l-6 23M65 80q7-15 6-32a19 19 0 0 1 38 0q0 12-8 37M77 85q5-14 5-37a8 8 0 0 1 16 0q0 21-9 39M90 49l-2 18" />
              </g>
              <path
                d={"M24 " + (83 - v * 0.6) + "h132"}
                stroke="#b7251e"
                strokeWidth="5"
              />
            </g>
          </svg>
        </div>
      </div>
      <div className="meter" data-hot={v > 70} data-active={v > 0}>
        <div style={{ width: v + "%" }} />
        <b>
          重力選量　{(Math.floor(v / 5) / 10).toFixed(1)} / 2 {g.scene.unit}
        </b>
      </div>
      <button
        className="primary"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          held.current = true;
          push();
        }}
        onPointerUp={() => (held.current = false)}
        onPointerCancel={() => (held.current = false)}
        onLostPointerCapture={() => (held.current = false)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat) {
              held.current = true;
              push();
            }
          }
        }}
        onKeyUp={() => (held.current = false)}
        onBlur={() => (held.current = false)}
        onClick={(e) => {
          if (!e.detail && !held.current) push();
        }}
      >
        {g.scene.pump}
      </button>
    </>
  );
}
export function Terms({ g, act }: Props) {
  const { scene } = g;
  const [ack, setAck] = useState(false);
  const [waiver, setWaiver] = useState(true);
  const [notice, setNotice] = useState<null | number>(null);
  const [expanded, expand] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (notice !== null) close.current?.focus({ preventScroll: true });
  }, [notice]);
  const [error, setError] = useState("");

  function submit() {
    if (waiver) {
      setError(scene.donated);
      act(false, false, "你同意讓出名額了！", "trap");
    } else if (!ack) {
      setError("您尚有必要確認事項未完成，請重新檢查條款內容。");
      act(false, false, "漏了一項，回條文找找看。");
    } else {
      setNotice(Math.floor(g.activeTime / 1000));
      act(true, false, "條款通過！客服堅持要關心你。");
    }
  }
  if (notice !== null)
    return (
      <section
        className="fakeCare"
        data-big={expanded}
        aria-labelledby="careTitle"
      >
        <div>
          <b>拖延客服・貼心提醒</b>
          <button
            ref={close}
            aria-label="關閉貼心提醒"
            aria-describedby="careTitle"
            onClick={() => {
              g.enlargedHelp = true;
              expand(true);
              act(false, false, "這個叉叉只會放大提醒，請讀右下角。", "trap");
            }}
          >
            ×
          </button>
        </div>
        <h3 id="careTitle">
          您已經浪費了 {notice} 秒。
          <br />
          要繼續浪費時間嗎？
        </h3>
        {expanded && <b role="status">✕ 怕你看不清楚，幫你放大了！</b>}
        <button className="thanks" onClick={() => act(true, true)}>
          不用謝謝，我就愛受虐
        </button>
      </section>
    );
  return (
    <>
      <div className="readerHead">
        <b>{scene.termsTitle}</b>
        <span>展演虛構條款 ・ 共 {scene.terms.length} 條</span>
      </div>
      <div
        className="reader"
        tabIndex={0}
        role="region"
        aria-label={scene.termsTitle + "閱讀區"}
      >
        {scene.terms.map((text, i) => (
          <div className="clause" key={i}>
            <b>第 {i + 1} 條</b>
            <div>
              {text}
              {i === g.ackIndex && (
                <label>
                  <input
                    type="checkbox"
                    checked={ack}
                    onChange={(e) => {
                      setAck(e.target.checked);
                      setError("");
                      act(
                        true,
                        false,
                        e.target.checked ? "已勾選。" : "已取消勾選。",
                        e.target.checked ? undefined : "neutral",
                      );
                    }}
                  />
                  {scene.acknowledgment}
                </label>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="agreement">
        <label>
          <input
            type="checkbox"
            checked={waiver}
            onChange={(e) => {
              setWaiver(e.target.checked);
              setError("");
              act(
                true,
                false,
                e.target.checked ? "已選擇讓出名額。" : "守住名額了！",
                e.target.checked ? "neutral" : undefined,
              );
            }}
          />
          {scene.waiver}
        </label>
        {
          <button className="yellow" onClick={submit}>
            同意並繼續
          </button>
        }
      </div>
      {
        <div className="readingStatus" role="status">
          {error ? (
            <span>✕ {error}</span>
          ) : ack && !waiver ? (
            <span className="ready">✓ 確認完成，請按「同意並繼續」。</span>
          ) : null}
        </div>
      }
    </>
  );
}
export function Runner({ g, paused, act, reduce }: Props) {
  const area = useRef<HTMLDivElement>(null),
    btn = useRef<HTMLButtonElement>(null),
    [runs, set] = useState(0),
    [slip, showSlip] = useState<"chase" | "ask" | "retry">("chase");
  const reviewing = slip !== "chase";
  const question = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (reviewing) {
      g.markSlip(performance.now());
      question.current?.focus({ preventScroll: true });
    }
  }, [reviewing]);
  const max = g.assist ? 2 : difficulty.escapes;
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, start: -1000 });
  function dodge(x: number, y: number) {
    if (runs >= max) return false;
    const p = pos.current;
    if (g.elapsed - p.start < difficulty.interval) return true;
    const d = Math.hypot(x, y) || 1,
      f = 1 - runs * 0.16;
    const side = runs % 2 ? 1 : -1;
    p.ax = ((difficulty.acceleration * (x - 0.65 * side * y)) / d) * f;
    p.ay = ((difficulty.acceleration * (y + 0.65 * side * x)) / d) * f;
    p.start = g.elapsed;
    if (reduce) {
      p.x = p.x >= 0 ? -55 : 55;
      p.y = p.y >= 0 ? -66 : 66;
    }
    set(runs + 1);
    voice(runs ? "rush" : "run");
    g.tricks++;
    sound.tone(210, 70);
    sound.tone(180, 55, 0.1, 0.12);
    return true;
  }
  useEffect(() => {
    if (paused || reviewing || !max) return;
    let frame = 0,
      t = performance.now();
    function loop(now: number) {
      if (!area.current || !btn.current) return;
      const p = pos.current,
        dt = Math.min(0.04, (now - t) / 1000);
      t = now;
      const lim = (v: number, m: number) => clamp(v + m, m * 2) - m;
      const a = g.elapsed - p.start < 130 && !reduce ? 1 : 0;
      const speed = (v: number, b: number) =>
        lim(
          (v + b * a * dt) * Math.exp(-dt * (a ? 2 : 12)),
          difficulty.velocity,
        );
      p.vx = speed(p.vx, p.ax);
      p.vy = speed(p.vy, p.ay);
      const w = Math.max(
          0,
          (area.current!.clientWidth - btn.current!.offsetWidth) / 2 - 7,
        ),
        h = area.current!.clientHeight / 2 - 67;
      p.x = lim(p.x + p.vx * dt, w);
      p.y = lim(p.y + p.vy * dt, h);
      btn.current!.style.transform = "translate(" + p.x + "px," + p.y + "px)";
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [paused, reduce, reviewing]);
  if (reviewing) {
    const action = g.scene.submit.slice(2);
    return (
      <section className="cancelSlip" aria-labelledby="cancelQuestion">
        <header>
          拖延售票・撤件專櫃 <span>單號 04-404</span>
        </header>
        <h3 id="cancelQuestion" ref={question} tabIndex={-1}>
          確定要取消{action}申請嗎？
        </h3>
        <p aria-live="polite" data-retry={slip === "retry"}>
          {slip === "retry"
            ? "✕ 差點放棄名額！按「取消取消」才會送出。"
            : "本公司貼心提供一鍵放棄服務。"}
        </p>
        <div>
          <button
            className="primary"
            onClick={() => {
              g.markSlip(performance.now(), true);
              showSlip("retry");
              act(false, false, g.scene.cancelJoke, "trap");
            }}
          >
            {g.scene.giveUp}
          </button>
          <button onClick={() => act(true, true)}>取消取消</button>
        </div>
      </section>
    );
  }
  return (
    <>
      {max > 0 && (
        <b aria-live="polite">{g.scene.runner[runs === max ? 4 : runs % 4]}</b>
      )}
      <div
        ref={area}
        className="arena"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !max || reduce) return;
          const r = btn.current!.getBoundingClientRect(),
            x = r.left + r.width / 2 - e.clientX,
            y = r.top + r.height / 2 - e.clientY;
          if (Math.hypot(x, y) < difficulty.catchDistance) dodge(x, y);
        }}
      >
        <button
          ref={btn}
          className={"primary " + (max ? "feet" : "")}
          onClick={() => {
            const p = pos.current;
            if (dodge(p.x >= 0 ? -1 : 1, runs % 2 ? 1 : -1))
              act(
                false,
                false,
                runs + 1 >= max
                  ? "按鈕累了，快按下去！"
                  : "按鈕溜了，追上去再按！",
                "chase",
              );
            else {
              showSlip("ask");
              g.tricks++;
              act(true, false, "抓到了！小心看清楚再蓋章。");
            }
          }}
        >
          {max > 0 && <Tardy mood={runs === max ? "tired" : "running"} />}
          {g.scene.submit}
        </button>
      </div>
    </>
  );
}
