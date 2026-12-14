import { Tardy } from "./Home";
import { voice } from "./audio";
import { useState, useRef, useEffect, type PointerEvent } from "react";
import M from "matter-js";
import { Game, energy, clamp } from "./game";
import { sound } from "./audio";
export type Props = {
  g: Game;
  paused: boolean;
  reduce: boolean;
  act: (ok: boolean, pass?: boolean) => void;
};
export const prompts = [
  "請選擇您的座位。",
  "請證明您不是機器人。",
  "請閱讀並同意服務條款。",
  "最後一步！請送出訂單。",
  "神明的心意，請自行揣摩。",
];
export const tips = [
  "請點選黃色空位，座位溜走就換個位置試試。",
  "連按或長按集滿香火值，也可以按住空白鍵。",
  "先勾選，將掉落的條款逐一拖到上方回收區，再勾選。鍵盤用空白鍵抓放、↑ 搬運。",
  "追著按鈕點，跑累了它就會停下來。",
  "有拜有保庇，有擲沒保證。",
];
export function Seats({ g, act, reduce }: Props) {
  const [slots, set] = useState(() => Array.from({ length: 16 }, (_, i) => i));
  const [msg, say] = useState("舞台　／　請認明座號");
  const press = useRef<{ id: number; x: number; y: number; p: number } | null>(
    null,
  );
  const available = [1, 4, 6, 9, 11, 14];
  function choose(i: number, id: number) {
    if (!available.includes(id)) {
      act(false);
      say("這個位置已被占用，請選黃色空位。");
      return;
    }
    const n = g.chooseSeat();
    if (!n) return;
    if (g.mode === 1 || n === 4) {
      g.seat = [
        "柱子後方 VIP 區",
        "看得到螢幕看不到人區",
        "只聞其聲不見其人區",
        "舞台背面第一排",
        "神明保留席",
        "柱子後方 VIP 區",
      ][available.indexOf(id)];
      act(true, true);
      return;
    }
    const next = [...slots];
    const j =
      n === 2
        ? slots.findIndex((v) => v !== id && available.includes(v))
        : i + (i % 4 === 3 ? -1 : 1);
    next[i] = slots[j];
    next[j] = id;
    set(next);
    say(
      ["", "歹勢，這位有人坐。", "這張票跟你無緣啦！", "母湯啦！我真的累矣。"][
        n
      ],
    );
    voice("seat");
    sound.tone(750, 160, 0.18);
    act(true);
  }
  return (
    <>
      <div className="stage" aria-live="polite">
        {msg}
      </div>
      <div className="seats">
        {slots.map((id, i) => {
          const free = available.includes(id);
          return (
            <button
              key={id}
              className={
                free
                  ? "yellow" +
                    (!reduce && g.seatAttemptCount === 3 ? " tiredSeat" : "")
                  : ""
              }
              aria-disabled={!free}
              tabIndex={free ? 0 : -1}
              style={{ gridColumn: (i % 4) + 1, gridRow: (i >> 2) + 1 }}
              onPointerDown={(e) => {
                if (e.isPrimary && e.button === 0) {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  press.current = {
                    id,
                    p: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                  };
                }
              }}
              onPointerMove={(e) => {
                const a = press.current;
                if (
                  a &&
                  a.p === e.pointerId &&
                  Math.hypot(a.x - e.clientX, a.y - e.clientY) > 10
                )
                  press.current = null;
              }}

              onPointerCancel={() => (press.current = null)}
              onKeyDown={(e) => {
                if (e.repeat) e.preventDefault();
              }}
              onClick={(e) => {
                const a = press.current;
                press.current = null;
                if (
                  e.detail &&
                  (!a ||
                    a.id !== id ||
                    Math.hypot(a.x - e.clientX, a.y - e.clientY) > 10)
                )
                  return;
                choose(i, id);
              }}
            >
              {free ? (
                <>
                  <b>▰ {id + 1}</b> {g.seatAttemptCount === 3 ? "累了" : "空位"}
                </>
              ) : g.mode === 1 ? (
                "已售出"
              ) : (
                ["已售出", "保留席", "不想賣", "售罄"][id % 4]
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
export function Pump({ g, paused, reduce, act }: Props) {
  const [v, set] = useState(0),
    value = useRef(0),
    held = useRef(false),
    last = useRef(0),
    canvas = useRef<HTMLCanvasElement>(null);
  function push() {
    if (g.paused || g.phase !== "PLAYING") return;
    last.current = g.elapsed;
    value.current = energy(value.current, 0, g.assist ? 27 : 12);
    set(value.current);
    sound.tone(135, 52, 0.13);
    sound.tone(220 + value.current * 5, 500 + value.current * 5, 0.12, 0.04);
    act(true, value.current >= 100);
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
        value.current = energy(value.current, dt);
        if (held.current && t - last.current >= 275) push();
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
  if (g.mode === 1)
    return (
      <button className="primary" onClick={() => act(true, true)}>
        ✓ 我不是機器人
      </button>
    );
  return (
    <>
      <b>
        {v < 1
          ? "伺服器沒電，請發電累積香火值！"
          : v < 50
            ? "神明正在讀取您的請求。"
            : "神明已讀，系統未回。"}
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
            <g stroke="#171717" strokeWidth="4" fill="#d9a441">
              <path d="M81 56L69 10m21 46V4m10 52 10-46" stroke="#b52a25" />
              <path d="M37 55Q-7 23 33 93H57L65 111H79V94H104V111H118L125 93H147Q187 23 143 55Z" />
              <path d="M27 48H153V62H27Z" />
              <path
                fill="#b52a25"
                d="M35 62H145Q140 107 90 101Q38 107 35 62Z"
              />
              <circle cx="90" cy="79" r="19" fill="#f3e6c3" />
              <path
                d="M90 79v-14"
                transform={"rotate(" + (v * 2 - 100) + " 90 79)"}
              />
            </g>
          </svg>
        </div>
      </div>
      <div className="meter">
        <div style={{ width: v + "%" }} />
        <b>香火值　{Math.floor(v)}%</b>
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
        ⚡ 發電添香火
      </button>
    </>
  );
}
const terms = [
  "本公司不保證售票。",
  "系統故障屬於正常現象。",
  "本公司保留拖延一切的權利。",
  "您同意本公司可能不同意。",
];
const termIds = terms.map((_, i) => i);
const recycleHeight = 75;
function termStart(i: number, revision: number) {
  const side = (i + revision) % 2 ? 1 : -1;
  return {
    x: 160 + side * (12 + (revision % 3) * 6),
    y: 100 + i * 46,
    angle: side * 0.018,
  };
}
export function Terms({ g, paused, act, reduce }: Props) {
  const [revision, reload] = useState(0);
  const burst = useRef<HTMLDivElement>(null);
  const [fallen, fall] = useState(false),
    [ids, setIds] = useState(termIds);
  const field = useRef<HTMLDivElement>(null),
    world = useRef<M.Engine | null>(null),
    blocks = useRef<M.Body[]>([]),
    drag = useRef<{
      id: number;
      x: number;
      y: number;
      p: number;
      startY: number;
    } | null>(null);
  useEffect(() => {
    if (!fallen) return;
    const e = M.Engine.create();
    world.current = e;
    const wall = (x: number, y: number, w: number, h: number) =>
      M.Bodies.rectangle(x, y, w, h, { isStatic: true });
    blocks.current = termIds.map((i) => {
      const { x, y, angle } = termStart(i, revision);
      return M.Bodies.rectangle(x, y, 244, 43, {
        friction: 0.65,
        restitution: 0.22,
        angle,
      });
    });
    M.Composite.add(e.world, [
      wall(160, 340, 420, 80),
      wall(160, -40, 420, 80),
      wall(-40, 150, 80, 300),
      wall(360, 150, 80, 300),
      ...blocks.current,
    ]);
    let noise = 0;
    M.Events.on(e, "collisionStart", (event) => {
      if (g.elapsed - noise > 110) {
        sound.tone(126, 60, 0.09);
        noise = g.elapsed;
        const pos = event.pairs[0]?.collision.supports[0];
        if (burst.current && pos) {
          burst.current.style.left = pos.x + "px";
          burst.current.style.top = pos.y + "px";
          burst.current.animate(
            [
              { transform: "scale(.4)", opacity: 1 },
              { transform: "scale(1.6)", opacity: 0 },
            ],
            330,
          );
        }
      }
    });
    return () => {
      drag.current = null;
      blocks.current = [];
      M.Events.off(e, "collisionStart");
      M.Composite.clear(e.world, false);
      M.Engine.clear(e);
      world.current = null;
    };
  }, [fallen, revision]);
  useEffect(() => {
    drag.current = null;
    if (!fallen || paused || !ids.length) return;
    let raf = 0,
      t = performance.now(),
      acc = 0;
    function loop(now: number) {
      acc += Math.min(80, now - t);
      t = now;
      while (acc >= 1000 / 60) {
        M.Engine.update(world.current!, 1000 / 60);
        acc -= 1000 / 60;
      }
      ids.forEach((i) => {
        const body = blocks.current[i],
          d = drag.current;
        if (d?.id === i) {
          M.Body.setPosition(body, { x: d.x, y: d.y });
          M.Body.setVelocity(body, { x: 0, y: 0 });
          M.Body.setAngle(body, 0);
        }
        const { x, y } = body.position;
        if (!(x >= 0 && x <= 320 && y >= 0 && y <= 300)) {
          M.Body.setPosition(body, termStart(i, revision));
          M.Body.setAngularVelocity(body, 0);
          M.Body.setAngle(body, 0);
          M.Body.setVelocity(body, { x: 0, y: 0 });
        }
        const el = field.current?.querySelector<HTMLElement>(
          '[data-id="' + i + '"]',
        );
        if (el)
          el.style.transform =
            "translate(" +
            (body.position.x - 122) +
            "px," +
            (body.position.y - 21.5) +
            "px) rotate(" +
            body.angle +
            "rad)";
      });
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fallen, paused, ids, revision]);
  function point(e: PointerEvent) {
    const rect = field.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * 320) / rect.width,
      y: ((e.clientY - rect.top) * 300) / rect.height,
    };
  }
  function move(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.p !== e.pointerId) return;
    const { x, y } = point(e);
    d.x = 122 + clamp(x - 122, 76);
    d.y = 22 + clamp(y - 22, 256);
  }
  function cancelDrag(e: PointerEvent) {
    if (drag.current?.p === e.pointerId) drag.current = null;
  }
  function transport(i: number, key: string) {
    if (paused || !world.current) return;
    const d = drag.current;
    if (key === " " || key === "Enter") {
      if (!d) {
        const { x, y } = blocks.current[i].position;
        drag.current = { id: i, x, y, p: -1, startY: y };
      } else if (d.p === -1 && d.id === i) {
        release(d.x, d.y);
      }
    } else if (d?.p === -1 && d.id === i) {
      if (key === "Escape") drag.current = null;
      else d.y = 22 + clamp(d.y - 22 + (key === "ArrowUp" ? -32 : 32), 256);
    }
  }
  function drop(e: PointerEvent) {
    if (drag.current?.p !== e.pointerId) return;
    const { x, y } = point(e);
    release(x, y);
  }
  function release(x: number, y: number) {
    const d = drag.current;
    if (!d || paused) return;
    drag.current = null;
    // Check the actual release, not the position clamped for rendering.
    if (x < 0 || x > 320 || y < 0 || y >= recycleHeight || d.startY - y < 24) {
      act(false);
      return;
    }
    M.Composite.remove(world.current!.world, blocks.current[d.id]);
    setIds((current) => current.filter((id) => id !== d.id));
    sound.tone(390, 680);
    act(true);
  }
  const check = (
    <button
      role="checkbox"
      aria-checked="false"
      className="yellow check"
      disabled={fallen && ids.length > 0}
      onClick={() => {
        if (g.mode === 1 || (fallen && !ids.length)) act(true, true);
        else if (!fallen) {
          act(false);
          g.tricks++;
          fall(true);
          sound.tone(540, 100, 0.33);
        } else act(false);
      }}
    >
      ☐ 我同意
    </button>
  );
  return !fallen ? (
    <>
      <div className="paper">
        {terms.map((s, i) => (
          <p key={i}>
            第{"一二三四"[i]}條　{s}
          </p>
        ))}
      </div>
      {check}
    </>
  ) : (
    <>
      <div className="field" key={revision} ref={field}>
        <b>↑ 法務部廢紙回收區 ↑</b>
        {!reduce && (
          <div className="burst" ref={burst}>
            ✦ ⋆ ✦
          </div>
        )}
        {check}
        {ids.map((i) => (
          <div
            key={i}
            data-id={i}
            className="block"
            tabIndex={0}
            role="group"
            aria-label={terms[i] + "，空白鍵抓取，向上鍵搬運，空白鍵放開"}
            onBlur={() => {
              if (drag.current?.p === -1) drag.current = null;
            }}
            onKeyDown={(e) => {
              if ([" ", "Enter", "ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                if (!e.repeat || e.key.startsWith("Arrow")) transport(i, e.key);
              }
            }}
            style={{
              transform:
                "translate(" +
                (termStart(i, revision).x - 122) +
                "px," +
                (termStart(i, revision).y - 21.5) +
                "px)",
            }}
            onPointerDown={(e) => {
              if (drag.current || e.button !== 0 || !world.current) return;
              sound.tone(260, 490, 0.12);
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                id: i,
                x: 160,
                y: 160,
                p: e.pointerId,
                startY: point(e).y,
              };
              move(e);
            }}
            onPointerMove={move}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            onPointerUp={drop}
          >
            {i + 1} / {terms[i]}
          </div>
        ))}
      </div>
      {ids.length ? (
        <div className="clear">
          <button
            onClick={() => {
              drag.current = null;
              reload((n) => n + 1);
              setIds(termIds);
              sound.wood();
            }}
          >
            重整障礙
          </button>
          <b role="status">還有 {ids.length} 塊條款</b>
        </div>
      ) : (
        <b>障礙已清空，請勾選同意。</b>
      )}
    </>
  );
}
export function Runner({ g, paused, act, reduce }: Props) {
  const area = useRef<HTMLDivElement>(null),
    btn = useRef<HTMLButtonElement>(null),
    [runs, set] = useState(0);
  const max = g.mode === 1 ? 0 : g.assist ? 1 : 4;
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, start: -1000 });
  function dodge(x: number, y: number) {
    if (runs >= max) return false;
    const p = pos.current;
    if (g.elapsed - p.start < 330) return true;
    const d = Math.hypot(x, y) || 1,
      f = 1 - runs * 0.16;
    p.ax = ((4600 * x) / d) * f;
    p.ay = ((4600 * y) / d) * f;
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
    if (paused || !max) return;
    let frame = 0,
      t = performance.now();
    function loop(now: number) {
      const p = pos.current,
        dt = Math.min(0.04, (now - t) / 1000);
      t = now;
      const lim = (v: number, m: number) => clamp(v + m, m * 2) - m;
      const a = g.elapsed - p.start < 130 && !reduce ? 1 : 0;
      const speed = (v: number, b: number) =>
        lim((v + b * a * dt) * Math.exp(-dt * (a ? 2 : 12)), 430);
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
  }, [paused, reduce]);
  return (
    <>
      {max > 0 && (
        <b aria-live="polite">
          {runs === max
            ? "好啦，我累矣。"
            : [
                "母湯按我啦！",
                "你是咧急啥？",
                "我今天不想上班。",
                "再按我就離職。",
              ][runs]}
        </b>
      )}
      <div
        ref={area}
        className="arena"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !max || reduce) return;
          const r = btn.current!.getBoundingClientRect(),
            x = r.left + r.width / 2 - e.clientX,
            y = r.top + r.height / 2 - e.clientY;
          if (Math.hypot(x, y) < 113) dodge(x, y);
        }}
      >
        <button
          ref={btn}
          className={"primary " + (max ? "feet" : "")}
          onClick={() => {
            const p = pos.current;
            if (dodge(p.x >= 0 ? -1 : 1, p.y >= 0 ? -1 : 1)) act(false);
            else act(true, true);
          }}
        >
          {max > 0 && <Tardy mood={runs === max ? "tired" : "running"} />}
          送出訂單
        </button>
      </div>
    </>
  );
}
