import { useEffect, useRef, useState, type PointerEvent } from "react";
import M from "matter-js";
import { sound } from "./audio";
import { clamp } from "./game";
import { table } from "./cups";
import type { Props } from "./levels";
export function Divine({ g, paused, reduce, act }: Props) {
  const [power, set] = useState(30),
    [shot, fire] = useState<ReturnType<typeof table> | null>(null),
    [msg, say] = useState("往上拉或調力度，瞄準 40–70%。");
  const area = useRef<HTMLDivElement>(null),
    origin = useRef<{ x: number; y: number; id: number } | null>(null);
  const [flat, flip] = useState([true, false]);
  const ready = g.casts >= 2 || g.assist;
  function launch(p: number, x = 160, dir = 0, angle = 0, guided = false) {
    if (shot || paused) return;
    if (guided) g.blessed = true;
    set(p);
    g.casts++;
    sound.wood();
    say("驗證中，請等筊杯停穩…");
    const world = table(p, x, dir, angle);
    let last = -100;
    M.Events.on(world.engine, "collisionStart", () => {
      if (g.elapsed - last > 110) {
        sound.wood();
        last = g.elapsed;
      }
    });
    fire(world);
  }
  useEffect(() => () => shot?.dispose(), [shot]);
  useEffect(() => {
    origin.current = null;
    if (!shot || paused) return;
    let id = 0,
      last = performance.now(),
      acc = 0;
    function run(t: number) {
      acc += Math.min(100, t - last);
      last = t;
      let result: string | undefined;
      while (acc >= 1000 / 60 && !result) {
        result = shot!.step();
        acc -= 1000 / 60;
      }
      shot!.cups.forEach((b, i) => {
        const el = area.current!.querySelectorAll<SVGSVGElement>(".cup")[i];
        el.style.left = b.position.x / 3.2 + "%";
        el.style.top = b.position.y / 2 + "%";
        el.style.transform =
          "translate(-50%,-50%) rotate(" +
          (reduce ? 0 : b.angle) +
          "rad) scaleY(" +
          (reduce || result ? 1 : 0.38 + 0.62 * Math.abs(Math.cos(b.angle))) +
          ")";
      });
      if (!result) {
        id = requestAnimationFrame(run);
        return;
      }
      fire(null);
      flip([result !== "陰筊", result === "笑筊"]);
      if (result === "聖筊") {
        act(true, true);
      } else {
        say(
          result === "重擲"
            ? "尚未停穩，請重擲。"
            : result === "笑筊"
              ? "笑筊・兩平面，請加點力。"
              : "陰筊・兩凸面，請輕一點。",
        );
        act(false);
      }
    }
    id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }, [shot, paused, reduce]);
  function drag(e: PointerEvent) {
    const a = origin.current;
    if (!a || a.id !== e.pointerId) return;
    const r = area.current!.getBoundingClientRect();
    const p = Math.round(clamp(((a.y - e.clientY) * 115) / r.height, 100));
    set(p);
    return {
      p,
      x: ((a.x - r.left) * 320) / r.width,
      dir: clamp(((e.clientX - a.x) * 4) / r.width + 1, 2) - 1,
    };
  }
  return (
    <div className="divine">
      <div
        className="ritual"
        ref={area}
        onPointerDown={(e) => {
          if (shot || origin.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerMove={drag}
        onPointerCancel={() => (origin.current = null)}
        onPointerUp={(e) => {
          const d = drag(e);
          if (!d) return;
          origin.current = null;
          if (d.p > 2) launch(d.p, d.x, d.dir, d.dir * 0.75);
        }}
      >
        <small>虛構驗證桌　／　已擲 {g.casts} 次　0 / 1</small>
        {flat.map((f, i) => (
          <svg
            key={i}
            className="cup"
            style={{ left: i ? "68%" : "32%" }}
            viewBox="0 0 70 36"
            aria-label={f ? "平面" : "凸面"}
          >
            <path
              d="M2 6Q35 17 68 6Q49 56 2 6Z"
              stroke="#32150e"
              strokeWidth="4"
              fill={f ? "#ff6650" : "#ae1e1b"}
            />
            <path
              d={f ? "M14 14Q35 21 54 14" : "M10 12Q32 39 57 15"}
              stroke="#ffbe74"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        ))}
      </div>
      <b role="status">{msg}</b>
      <label>
        力度 {power}%
        <input
          aria-label="擲筊力度"
          type="range"
          min="0"
          max="100"
          value={power}
          disabled={!!shot}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <div className="actions">
        <button
          disabled={!!shot}
          className="yellow"
          onClick={() => launch(power)}
        >
          擲筊
        </button>
        {ready && (
          <button disabled={!!shot} onClick={() => launch(55, 160, 0, 0, true)}>
            神明加持・輔助模式
          </button>
        )}
      </div>
      {ready && <small>加持固定以 55% 出手，另計紀錄。</small>}
    </div>
  );
}
