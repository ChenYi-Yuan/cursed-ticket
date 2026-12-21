import { useEffect, useRef, useState, type PointerEvent } from "react";
import M from "matter-js";
import { sound } from "./audio";
import { clamp } from "./game";
import { guidance, table } from "./cups";
import type { Props } from "./levels";
export function Divine({
  g,
  paused,
  reduce,
  act,
  onDiscovery,
}: Props & { onDiscovery: () => void }) {
  const [power, set] = useState(30),
    [shot, fire] = useState<ReturnType<typeof table> | null>(null),
    [msg, say] = useState("拖動滑桿選力度，按「擲筊」求聖筊。");
  const area = useRef<HTMLDivElement>(null),
    origin = useRef<{ x: number; y: number; id: number } | null>(null);
  const [flat, flip] = useState([true, false]);
  const busy = useRef(false);
  const [secret, show] = useState("");
  useEffect(() => {
    if (!secret || paused) return;
    const timer = setTimeout(() => show(""), 2500);
    return () => clearTimeout(timer);
  }, [secret, paused]);
  function stamp() {
    if (paused || origin.current || busy.current) return;
    g.stampClicks++;
    if (g.stampClicks === 3) show("神明感受到你的誠意了。");
    if (g.stampClicks === 5) {
      g.unlock("stamp");
      if (g.discoveries.includes("stamp")) {
        show("");
        onDiscovery();
      } else show(g.scene.egg);
      sound.tone(587, 580, 0.7);
      sound.tone(886, 880, 0.58, 0.05);
    }
  }
  function launch(p: number, x = 160, dir = 0, angle = 0) {
    if (busy.current || paused || origin.current || g.phase !== "PLAYING")
      return;
    if (!g.cast(p, performance.now())) return;
    busy.current = true;
    set(p);

    sound.wood();
    say("筊杯還在跳，等它停穩……");
    const world = table(p, g.targetPower, x, dir, angle);
    let last = -Infinity;
    M.Events.on(world.engine, "collisionStart", () => {
      if (performance.now() - last > 140) {
        const surface = area.current;
        if (surface && !reduce) {
          surface.classList.remove("impact");
          void surface.offsetWidth;
          surface.classList.add("impact");
        }
        sound.wood();
        last = performance.now();
      }
    });
    fire(world);
  }
  const settled = useRef(0);
  useEffect(() => () => shot?.dispose(), [shot]);
  useEffect(() => {
    origin.current = null;
    if (!shot || paused) return;
    let id = 0,
      last = performance.now(),
      acc = 0;
    function run(t: number) {
      if (settled.current > 0) {
        settled.current -= Math.min(80, t - last);
        last = t;
        if (settled.current > 0) {
          id = requestAnimationFrame(run);
          return;
        }
        fire(null);
        act(true, true);
        return;
      }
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
      flip([result !== "陰筊", result === "笑筊"]);
      if (result === "聖筊") {
        if (power === g.targetPower) g.unlock("exact");
        area.current?.classList.add("connected");
        say("聖筊！系統連線恢復，申請已送達。");
        settled.current = 250;
        id = requestAnimationFrame(run);
      } else {
        fire(null);
        busy.current = false;
        say(guidance(power, g.targetPower, g.casts));
        act(
          false,
          false,
          power < g.targetPower
            ? "力道太輕，往右加力！"
            : "力道太重，往左減力！",
        );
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
          if (
            busy.current ||
            paused ||
            origin.current ||
            e.button !== 0 ||
            (e.target as Element).closest(".seal")
          )
            return;
          e.currentTarget.setPointerCapture(e.pointerId);
          origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerMove={drag}
        onPointerCancel={(e) => {
          if (origin.current?.id === e.pointerId) origin.current = null;
        }}
        onPointerUp={(e) => {
          const d = drag(e);
          if (!d) return;
          origin.current = null;
          if (d.p > 2) launch(d.p, d.x, d.dir, d.dir * 0.75);
        }}
      >
        <small>
          {g.scene.levels[4]}　／　已擲 {g.casts} 次
        </small>
        <button className="seal" aria-label="誠意" onClick={stamp}>
          誠<br />意
        </button>
        {secret && (
          <div role="status" className="blessing">
            {g.stampClicks >= 5 && (
              <>
                <b>心誠則靈</b> Sincerity Unlocks Miracles
                <br />
                {!reduce && <i>✦　✧　✦</i>}
              </>
            )}
            {secret}
          </div>
        )}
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
      <b
        role="status"
        data-outcome={
          msg.startsWith("聖筊")
            ? "good"
            : /^(陰筊|笑筊)/.test(msg)
              ? "bad"
              : undefined
        }
      >
        {msg}
      </b>
      <label>
        力度 {power}%
        <input
          aria-label={g.scene.levels[4] + "・擲筊力度"}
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
      </div>
      <small>心誠則靈，心急則無位。</small>
    </div>
  );
}
