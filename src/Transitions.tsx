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
        <b>TARDY SYSTEM</b>正在啟動不可靠系統……
      </div>
      <div className="clockIn">
        <Tardy mood="running" />
        拖拖已上班。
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
  return (
    <article className="handoff" data-beat={beat}>
      <section key={beat}>
        {beat === 0 ? (
          <>
            <Seal g={g} />
            <h2>正在傳送您的申請……</h2>
            <div className="transfer">99%</div>
          </>
        ) : beat === 1 ? (
          <>
            <strong>ERROR 503</strong>
            <b>SERVER OVERLOAD</b>
            <p>伺服器拒絕思考。</p>
          </>
        ) : (
          <>
            <b>啟動備援驗證方案。</b>
            <h2>神明連線中……</h2>
            <small>LEVEL 05　請證明您的誠意。</small>
          </>
        )}
      </section>
      <button onClick={skip}>跳過演出</button>
    </article>
  );
}
