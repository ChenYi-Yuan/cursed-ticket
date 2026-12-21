import { useState, useEffect } from "react";
import { Tardy } from "./Home";
import { motion, serverBeat } from "./motion";
import type { Game } from "./game";

export function Boot() {
  const [show, set] = useState(() => {
    try {
      return !sessionStorage.getItem("ct-boot");
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem("ct-boot", "1");
    } catch {}
    const end = () => set(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") end();
    };
    const t = setTimeout(end, motion.intro);
    window.addEventListener("keydown", key);
    window.addEventListener("click", end, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", end, true);
    };
  }, [show]);
  return show ? (
    <aside className="boot" aria-label="拖延售票開機程序">
      <div className="terminal">
        <b>TARDY SYSTEM</b>歡迎光臨拖延售票……
      </div>
      <div className="clockIn">
        <Tardy mood="running" />
        拖拖就位，換你上場！
      </div>
      <div className="brandSlip">
        <small>CURSED TICKET</small>
        <strong>一位難求</strong>拖延售票有限公司
        <b className="inkSeal">
          品質保證
          <br />
          極差
        </b>
      </div>
      <button onClick={() => set(false)}>跳過動畫　Esc</button>
    </aside>
  ) : null;
}
export function Tear() {
  const [visible, set] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => set(false), motion.tear);
    return () => clearTimeout(id);
  }, []);
  return visible ? <span className="tear" aria-hidden="true" /> : null;
}
export function Seal({ g }: { g: Game }) {
  return (
    <span className="inkSeal">
      {g.level === 2 && <small>HUMAN VERIFIED</small>}
      {g.scene.stamps[g.level - 1]}
    </span>
  );
}
export function Handoff({ g, skip }: { g: Game; skip: () => void }) {
  const beat = serverBeat(g.wait);
  useEffect(() => {
    if (beat === 1) g.faultAt ??= g.elapsed;
  }, [beat, g]);
  return (
    <article className="handoff" data-beat={beat}>
      <section
        key={beat}
        onPointerDown={(e) => {
          if (e.button === 0 && beat === 0) g.tapWait();
        }}
      >
        {beat === 0 ? (
          <>
            <Seal g={g} />
            <h2>申請送出，請別離席……</h2>
            <div className="transfer">99%</div>
          </>
        ) : beat === 1 ? (
          <>
            <strong>ERROR 503</strong>
            <b>SERVER OVERLOAD</b>
            <p>伺服器說它需要冷靜。</p>
          </>
        ) : (
          <>
            <b>只好請神明接手。</b>
            <h2>神明連線中……</h2>
            <small>第五關　輪到你表現誠意了。</small>
          </>
        )}
      </section>
      <button onClick={skip}>跳過演出</button>
    </article>
  );
}

export function TempleFrame() {
  return (
    <div className="templeFrame" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg
          key={i}
          viewBox="0 0 130 320"
          fill="#bf241b"
          stroke="#541811"
          strokeWidth="4"
        >
          <path d="M65 0v65M38 60h54v18H38zM38 202h54v18H38z" fill="#ffcf62" />
          <path d="M65 69C-7 69-7 212 65 212S137 69 65 69Z" />
          <path
            d="M65 69C21 69 21 212 65 212S109 69 65 69ZM65 69v143"
            fill="#ec4229"
            stroke="#912419"
          />
          <path
            d="M22 89Q65 108 108 89M22 192Q65 173 108 192M65 220v23"
            fill="none"
            stroke="#ffcb61"
          />
          <path d="M65 103l36 37-36 38-36-38Z" fill="#ffe38c" />
          <text
            x="65"
            y="153"
            textAnchor="middle"
            stroke="none"
            fill="#99160c"
            fontSize="36"
            fontWeight="900"
          >
            {i ? "安" : "平"}
          </text>
          <circle cx="65" cy="238" r="10" fill="#ffd865" />
          <path d="M59 249h12l10 55H49Z" />
          <path d="M65 251v51" stroke="#ffbd35" />
        </svg>
      ))}
      <i />
      <i />
    </div>
  );
}
