import {
  powers,
  descriptions,
  scenarios,
  scenarioIds,
  type ScenarioId,
} from "./scenarios";
import "./style.css";
import { Divine } from "./Divine";
import { Lobby, clearPosters, links, Tardy } from "./Home";
import {
  events,
  pressure,
  stages,
  collect,
  collected,
  registry,
  ids,
  type Badge,
  modes,
} from "./game";
import { voice } from "./audio";
import "./chaos.css";
import { useRef, useState, useEffect, useReducer, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Game,
  read,
  save,
  record,
  defaults,
  type History,
  type Settings,
} from "./game";
import { sound } from "./audio";
import { Home, Logo, notice } from "./Home";
import { ResultView, Records } from "./Result";
import "./selection.css";
import "./five.css";
import { Seats } from "./Selection";
import { Pump, Terms, Runner } from "./levels";

function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current!.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {children}
    </dialog>
  );
}
const g = new Game();
function App() {
  const [, draw] = useReducer((n) => n + 1, 0);
  const [opts, setOpts] = useState<Settings>(() => ({
    ...defaults,
    reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
    ...read("options", {}),
  }));
  const [history, update] = useState(() => {
    const h = read<History>("scores", {});
    return h && typeof h === "object" && !Array.isArray(h) ? h : {};
  });
  const [toast, notify] = useState("");
  const [tab, selectTab] = useState(false);
  function find(key: Badge) {
    if (!collect(key)) return;
    sound.unlock();
    sound.tone(523, 659);
    sound.tone(784, 880, 0.16, 0.12);
    notify(registry[key][0]);
  }
  const message = toast && (
    <div className="found" role="status">
      ✦ 解鎖　{toast} ✦
    </div>
  );
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => notify(""), 2100);
    return () => clearTimeout(id);
  }, [toast]);
  const [chosen, choose] = useState<ScenarioId>("concert");
  const [pending, setPending] = useState(0);
  const [alert, setAlert] = useState(0);
  const [menu, open] = useState(""),
    [volatile, warn] = useState(false);
  const timer = useRef<HTMLElement>(null),
    count = useRef<HTMLDivElement>(null);
  const home = g.phase === "HOME",
    active = !home && !g.done;
  const playing = g.phase === "PLAYING";
  const Level = [Seats, Pump, Terms, Runner, Divine][g.step];
  const meter = useRef<HTMLDivElement>(null);
  function nav(n: string) {
    selectTab(false);
    open(n);
  }
  function selectScenario() {
    choose("concert");
    setPending(0);
    open("選擇挑戰");
  }
  const scene = g.scene;
  const titles = [
    scene.levels[0],
    scene.verify,
    scene.levels[2],
    scene.levels[3],
    "伺服器最後驗證",
  ];
  const instructions = [
    scene.first,
    "請證明您不是機器人。此為虛構遊戲驗證。",
    "請閱讀並同意" + scene.termsTitle + "。",
    "請" + scene.submit + "。",
    "神明的心意，請自行揣摩。",
  ];
  const tips = [
    scene.hint,
    "按住驗證按鈕或空白鍵，也可以連按。",
    "請仔細閱讀條款，完成必要確認後送出。",
    scene.runnerTip,
    scene.prayer,
  ];
  function settings(s: Partial<Settings>) {
    const next = { ...opts, ...s };
    sound.configure(next);
    setOpts(next);
    if (!save("options", next)) warn(true);
  }
  function start(i: number, event = g.event, id: ScenarioId = g.scenarioId) {
    if (active && !g.done) abandon();
    setAlert(0);
    notify("");
    sound.stop();
    sound.unlock();
    g.start(i, opts.assist, performance.now(), id);
    g.event = event;
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  function abandon() {
    if (!g.paused) g.tick(performance.now());
    if (!g.done && !g.sealed) g.exited = true;
    else if (g.sealed && !g.done) {
      g.paused = false;
      if (g.lastPower === g.targetPower) g.unlock("exact");
      g.action(performance.now(), true, true);
    }
    persist();
  }
  function persist() {
    if (g.published) return;
    g.published = true;
    const h = record(history, g.result());
    update(h);
    if (!save("scores", h)) warn(true);
  }
  function exit() {
    if (active) abandon();
    sound.stop();
    Object.assign(g, new Game());
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  function pause(name = "暫停") {
    if (active && !g.paused) {
      g.pause(performance.now());
      if (g.done) {
        finish();
        return;
      }
      sound.stop();
      draw();
    }
    open(name);
  }
  function close() {
    if (g.paused && menu !== "暫停") {
      open("暫停");
      return;
    }
    if (g.paused) {
      g.resume(performance.now());
      sound.unlock();
      draw();
    }
    if (["已讀客服", "求神拜佛", "歷史受難活動", "企業部門"].includes(menu)) {
      open("關於拖延");
      return;
    }
    open("");
  }
  function finish() {
    if (g.published) return;
    sound.stop();
    sound.finish(g.won);
    if (g.won) voice("win");
    persist();
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  function act(ok: boolean, pass = false) {
    if (g.paused || g.phase !== "PLAYING") return;
    g.action(performance.now(), ok, pass);
    if (g.done) finish();
    else if (pass) {
      sound.tone(440, 660);
      sound.tone(880, 880, 0.16, 0.09);
      draw();
    } else if (!ok) sound.tone(140, 95);
  }
  useEffect(() => {
    sound.configure(opts);
  }, [opts]);
  useEffect(() => {
    if (!active || g.paused) return;
    let id = 0,
      prev = 0;
    function frame(t: number) {
      const before = g.phase;
      g.tick(Math.max(g.last, t));
      if (g.done) {
        finish();
        return;
      }
      if (before !== g.phase) {
        draw();
        return;
      }
      if (g.phase === "COUNTDOWN") {
        const n = Math.ceil(g.wait / 1000);
        if (n !== prev) {
          sound.tone(420, 420);
          prev = n;
          if (count.current) count.current.textContent = String(n);
        }
      } else {
        const left = g.practice ? Infinity : (60000 - g.elapsed) / 1000;
        if (timer.current) {
          timer.current.textContent = g.practice
            ? "∞ " + (g.elapsed / 1000).toFixed(1) + "s"
            : left.toFixed(1).padStart(4, "0");
          timer.current.style.color =
            left <= 10
              ? "#ff7060"
              : left <= 20
                ? "#ffb462"
                : left <= 40
                  ? "#f5de43"
                  : "white";
        }
        const tier = g.practice ? 0 : pressure(g.elapsed);
        if (tier !== alert) {
          setAlert(tier);
          sound.tone(360 + tier * 80, 240, 0.15);
        }
        if (left <= 5 && prev !== Math.ceil(left)) {
          prev = Math.ceil(left);
          sound.tone(800);
        }
        if (meter.current) {
          const value = g.chaos;
          if (meter.current.dataset.value !== value + "-" + tier) {
            meter.current.dataset.value = value + "-" + tier;
            meter.current.textContent =
              "系統崩潰指數　" +
              value +
              "%　／　" +
              (g.practice ? "不限時" : stages[tier]);
            meter.current.style.setProperty("--n", value + "%");
          }
        }
        sound.beat(left, g.chaos);
      }
      id = requestAnimationFrame(frame);
    }
    const hide = () => {
      if (document.hidden && !g.paused) pause();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !g.paused) {
        e.preventDefault();
        pause();
      }
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("keydown", key);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("keydown", key);
    };
  }, [g.phase, g.paused, g.mode, history, alert]);
  const gear = (
    <button aria-label="音量與設定" onClick={() => pause("音量與設定")}>
      ⚙<span> 設定</span>
    </button>
  );
  const mute = (
    <button
      aria-label={opts.mute ? "取消靜音" : "全域靜音"}
      onClick={() => settings({ mute: !opts.mute })}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <path fill="currentColor" d="M2 9H6L12 4V20L6 15H2Z" />
        <path
          d={
            opts.mute
              ? "M16 8L23 16M16 16L23 8"
              : "M16 7Q21 12 16 17M19 4Q27 12 19 20"
          }
        />
      </svg>
    </button>
  );
  return (
    <div className={opts.reduce ? "app reduced" : "app"}>
      {!active ? (
        <header>
          <Logo />
          {home && (
            <>
              <nav className="desk">
                {links.map((n) => (
                  <button key={n} onClick={() => nav(n)}>
                    {n}
                  </button>
                ))}
              </nav>
              <button
                className="mobile"
                aria-label="選單"
                onClick={() => open("選單")}
              >
                ☰
              </button>
            </>
          )}
          {mute}
          {gear}
        </header>
      ) : (
        <header className="hud">
          <div>
            <Logo />
            <small>
              0{g.level + 1} {powers[g.level]} ／ {g.name}
            </small>
          </div>
          <div className="clock">
            <span>{g.practice ? "有效遊玩時間" : "名額保留期限"}</span>
            <strong ref={timer}>
              {g.practice
                ? "∞ " + (g.elapsed / 1000).toFixed(1) + "s"
                : ((60000 - g.elapsed) / 1000).toFixed(1)}
            </strong>
          </div>
          <nav>
            <button onClick={() => pause()} aria-label="暫停">
              Ⅱ
            </button>
            {mute}
            <button aria-label="退出" onClick={exit}>
              ✕
            </button>
          </nav>
        </header>
      )}
      {volatile && <small>瀏覽器無法寫入，紀錄僅保留在本次遊戲。</small>}
      {home ? (
        <Home start={selectScenario} open={nav} find={find} />
      ) : g.done ? (
        <ResultView
          r={g.result()}
          h={history}
          home={exit}
          retry={() => start(g.mode)}
        />
      ) : (
        <main
          className="play"
          data-scene={g.scenarioId}
          data-tier={alert}
          data-reading={playing && g.step === 2 ? "yes" : undefined}
          data-pick={playing && g.step === 0 ? g.scenarioId : undefined}
          style={{ "--tint": scene.color } as React.CSSProperties}
        >
          {playing ? (
            <>
              <div className="dept">
                {g.scenarioId === "concert" ? events[g.event][0] : scene.place}
                　／　
                {scene.departments[g.step]}
              </div>
              <h2>{titles[g.step]}</h2>
              <b>{instructions[g.step]}</b>
              <section
                className="board panel"
                onPointerDownCapture={(e) => {
                  g.clicks++;
                  g.track(e.pointerId, e.pointerType, e.clientX, e.clientY);
                }}
                onPointerMoveCapture={(e) =>
                  g.track(e.pointerId, e.pointerType, e.clientX, e.clientY)
                }
                onPointerUpCapture={(e) => {
                  if (e.pointerType === "touch") g.prev.delete(e.pointerId);
                }}
                onPointerCancel={(e) => g.prev.delete(e.pointerId)}
                onPointerLeave={(e) => g.prev.delete(e.pointerId)}
                onClick={(e) => {
                  if (e.target === e.currentTarget) act(false);
                }}
              >
                <Level
                  key={g.level}
                  g={g}
                  paused={g.paused}
                  reduce={opts.reduce}
                  act={act}
                />
              </section>
              <div className="tip">
                <Tardy
                  mood={
                    alert >= 3
                      ? "panic"
                      : alert >= 2
                        ? "tired"
                        : alert
                          ? "running"
                          : "idle"
                  }
                />
                {tips[g.step]}
              </div>
              <div className="chaos" ref={meter} />
              <div className="progress">
                {g.route.map((_, i) => (
                  <b key={i} className={i <= g.level ? "yellow" : ""}>
                    {i < g.level ? "✓ " : ""}0{i + 1} {powers[i]}
                  </b>
                ))}
              </div>
            </>
          ) : (
            <section className="splash">
              <span className="tag">
                {scene.title} ・ {g.name}
              </span>
              {g.phase === "COUNTDOWN" ? (
                <>
                  <div ref={count}>{Math.ceil(g.wait / 1000)}</div>
                  <h2>準備受苦！</h2>
                  <p>{scene.notice}</p>
                  {!g.practice && (
                    <b>
                      SESSION TIMEOUT ・ 逾時將釋出保留名額，並由系統強制登出。
                    </b>
                  )}
                </>
              ) : (
                <>
                  {g.level === 4 ? (
                    <>
                      <h2>正在傳送您的申請……</h2>
                      <p>伺服器要求最後一項驗證。</p>
                      <b>請證明您的誠意。</b>
                    </>
                  ) : (
                    <>
                      <h2>
                        ✓{" "}
                        {
                          [scene.won, "真人驗證通過。", scene.readSuccess][
                            g.level - 1
                          ]
                        }
                      </h2>
                      {g.level === 1 && (
                        <b className="wonSeat">
                          已鎖定 {g.seat} {scene.target}！
                        </b>
                      )}
                      <p>下一關 ／ {powers[g.step]}</p>
                    </>
                  )}
                </>
              )}
            </section>
          )}
        </main>
      )}
      {!menu && message}
      {menu && (
        <Modal key={menu} close={close}>
          {message}
          <h2>{menu}</h2>
          {menu === "選擇挑戰" && (
            <>
              <div className="picker">
                {scenarioIds.map((id) => (
                  <button
                    key={id}
                    aria-pressed={chosen === id}
                    onClick={() => choose(id)}
                    style={
                      { "--tone": scenarios[id].color } as React.CSSProperties
                    }
                  >
                    {scenarios[id].title}
                  </button>
                ))}
              </div>
              <div className="switches">
                {modes.map((n, i) => (
                  <button
                    key={n}
                    aria-pressed={i === pending}
                    onClick={() => setPending(i)}
                  >
                    {n}　{i ? "∞" : "60 秒"}
                  </button>
                ))}
              </div>
              <p>
                {pending
                  ? "不限時間，同樣五關。獨立保存，不列入限時評級。"
                  : "名額保留期限 60 秒。逾時將釋出保留名額，並由系統強制登出。"}
              </p>
              <button
                className="primary launch"
                onClick={() => start(pending, 0, chosen)}
              >
                {pending ? "開始無限挑戰" : scenarios[chosen].action} →
              </button>
            </>
          )}
          <Lobby menu={menu} open={nav} find={find} />
          {menu === "暫停" && (
            <div className="menu">
              <button className="yellow" onClick={close}>
                繼續遊戲
              </button>
              <button onClick={() => open("音量與設定")}>音量與設定</button>
              <button onClick={() => open("遊戲說明")}>遊戲說明</button>
              <button onClick={() => start(g.mode)}>重新開始</button>
              <button onClick={exit}>退出遊戲</button>
            </div>
          )}
          {menu === "音量與設定" && (
            <>
              <label>
                音量 {opts.volume}%
                <input
                  type="range"
                  value={opts.volume}
                  onChange={(e) => {
                    sound.unlock();
                    settings({ volume: +e.target.value });
                    sound.tone(440);
                  }}
                />
              </label>
              {(["mute", "sfx", "music", "reduce", "assist"] as const).map(
                (k, i) => (
                  <label key={k}>
                    {
                      [
                        "全域靜音",
                        "互動音效",
                        "背景音樂",
                        "減少動態效果",
                        "輔助操作（下一局生效）",
                      ][i]
                    }
                    <input
                      type="checkbox"
                      checked={opts[k]}
                      onChange={() => {
                        sound.unlock();
                        settings({ [k]: !opts[k] });
                        sound.tone(550);
                      }}
                    />
                  </label>
                ),
              )}
              <p>
                輔助可減少按鈕逃跑與驗證按壓次數，獨立計分。條款仍須閱讀確認。減少動態會停用靠近逃跑及裝飾動畫，仍保留必要物理移動。
              </p>
              <button className="quality" onClick={() => find("engineer")}>
                系統品質　／　虛構・不穩定
              </button>
            </>
          )}
          {menu === "遊戲說明" && (
            <>
              <p>
                搶票模式限時 60
                秒。過場與暫停不扣時，逾時釋出名額並強制登出。無限模式五關相同，另計時間。Esc
                暫停，Tab 切換，空白鍵勾選，方向鍵捲動。
              </p>
              {powers.map((n, i) => (
                <p key={n}>
                  <b>
                    第{"一二三四五"[i]}關考{n}。
                  </b>
                  <br />
                  {descriptions[i]}
                </p>
              ))}
              <p>
                自訂注音評級依有效時間計算。ㄅ ≤20 秒、ㄆ ≤30 秒、ㄇ ≤45 秒、ㄈ
                未滿 60 秒、ㄦ 逾時。無限模式通關為 ∞。
              </p>
              <p>{notice}</p>
              <label>
                本人確認居然真的讀完了。
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (e.target.checked) find("reader");
                  }}
                />
              </label>
            </>
          )}
          {menu === "個人受難紀錄" && (
            <>
              <div className="switches">
                <button aria-pressed={!tab} onClick={() => selectTab(false)}>
                  戰績
                </button>
                <button aria-pressed={tab} onClick={() => selectTab(true)}>
                  秘密檔案
                </button>
              </div>
              {tab ? (
                <>
                  <h3>
                    拖延售票・秘密檔案　
                    {ids.filter((k) => k in collected).length} / {ids.length}
                  </h3>
                  <div className="archive">
                    {ids.map((k, i) => (
                      <article key={k}>
                        {k in collected ? (
                          <>
                            <b>✦ {registry[k][0]}</b>
                            <p>{registry[k][1]}</p>
                            <small>
                              {collected[k]
                                ? new Date(collected[k]!).toLocaleDateString(
                                    "zh-TW",
                                  )
                                : "舊版未記錄日期"}
                            </small>
                          </>
                        ) : (
                          <>
                            <b>🔒 ???　#{i + 1}</b>
                            <p>{registry[k][2]}</p>
                          </>
                        )}
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Records h={history} find={find} />
                  <button
                    onClick={() => {
                      if (confirm("清除所有模式的本機戰績、收藏與回饋？")) {
                        update({});
                        if (!save("scores", {})) warn(true);
                        clearPosters();
                        for (const id of ids) delete collected[id];
                        save("badges", []);
                        save("collection", {});
                        save("feedback", null);
                      }
                    }}
                  >
                    清除本機紀錄
                  </button>
                </>
              )}
            </>
          )}
          {menu !== "暫停" && (
            <button className="yellow back" onClick={close}>
              返回
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
