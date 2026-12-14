import { scenarios, scenarioIds, type ScenarioId } from "./scenarios";
import "./style.css";
import { Divine } from "./Divine";
import { Lobby, links, Tardy } from "./Home";
import { events, stage } from "./game";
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
  levels,
  normal,
  type History,
  type Settings,
} from "./game";
import { sound } from "./audio";
import { Home, Logo, notice } from "./Home";
import { ResultView, Records } from "./Result";
import { Seats, Pump, Terms, Runner, prompts, tips } from "./levels";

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
  const [history, update] = useState(() => read<History>("scores", {}));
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
    if (n === "近期受難活動") {
      open("");
      requestAnimationFrame(() =>
        document.getElementById("events")?.scrollIntoView(),
      );
    } else open(n);
  }
  const [pending, setPending] = useState(0);
  function selectScenario(mode: number) {
    setPending(mode);
    open("選擇挑戰情境");
  }
  const scene = g.scene;
  const titles =
    g.mode === 1
      ? ["選擇" + scene.target, normal[1], scene.termsTitle, scene.confirm]
      : g.scenarioId === "concert"
        ? levels
        : [
            "歹勢，名額跑了",
            scene.verify,
            "條款落落長",
            "母湯按這顆",
            levels[4],
          ];
  const instructions = [
    "請選擇您的" + scene.target + "。",
    g.mode === 1 ? prompts[1] : scene.verify + "・請證明您不是機器人。",
    "請閱讀並同意" + scene.termsTitle + "。",
    "最後一步！請" + scene.submit + "。",
    prompts[4],
  ];
  function settings(s: Partial<Settings>) {
    const next = { ...opts, ...s };
    sound.configure(next);
    setOpts(next);
    if (!save("options", next)) warn(true);
  }
  function start(i: number, event = g.event, id: ScenarioId = g.scenarioId) {
    sound.stop();
    sound.unlock();
    g.start(i, opts.assist, performance.now(), id);
    g.event = event;
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  function exit() {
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
    open("");
  }
  function finish() {
    sound.stop();
    sound.finish(g.won);
    if (g.won) voice("win");
    const h = record(history, g.result());
    update(h);
    if (!save("scores", h)) warn(true);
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
            ? "∞"
            : left.toFixed(1).padStart(4, "0");
          timer.current.style.color =
            left < 15 ? "#ff5349" : left <= 30 ? "#f5de43" : "white";
        }
        if (left <= 5 && prev !== Math.ceil(left)) {
          prev = Math.ceil(left);
          sound.tone(800);
        }
        if (meter.current) {
          const value = g.mode === 1 ? 0 : g.chaos;
          if (meter.current.dataset.value !== String(value)) {
            meter.current.dataset.value = String(value);
            meter.current.textContent =
              "系統崩潰指數　" + value + "%　／　" + stage(value);
            meter.current.style.setProperty("--n", value + "%");
          }
        }
        sound.beat(left, g.mode === 1 ? 0 : g.chaos);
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
  }, [g.phase, g.paused, g.mode, history]);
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
              一位難求　0{g.level + 1} ／ {g.name}
            </small>
          </div>
          <strong ref={timer}>
            {g.practice ? "∞" : ((60000 - g.elapsed) / 1000).toFixed(1)}
          </strong>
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
        <Home start={selectScenario} open={open} reduce={opts.reduce} />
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
          style={{ "--tint": scene.color } as React.CSSProperties}
        >
          {playing ? (
            <>
              <div className="dept">
                {g.scenarioId === "concert" ? events[g.event][0] : scene.place}
                　／　
                {
                  [
                    "座位管理部",
                    "宗教事務部",
                    "法務部",
                    "使用者體驗部",
                    "宗教事務部",
                  ][g.step]
                }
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
                <Tardy mood={g.step === 2 && g.mode !== 1 ? "panic" : "idle"} />
                {g.mode === 1
                  ? [
                      "選擇彩色的可用名額。",
                      "按下驗證按鈕。",
                      "勾選同意即可繼續。",
                      "按下確認按鈕完成挑戰。",
                    ][g.level]
                  : g.step === 1
                    ? tips[1].replace("香火值", scene.energy)
                    : tips[g.step]}
              </div>
              <div className="chaos" ref={meter} />
              <div className="progress">
                {g.route.map((_, i) => (
                  <b key={i} className={i <= g.level ? "yellow" : ""}>
                    {i < g.level ? "✓ " : ""}0{i + 1}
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
                </>
              ) : (
                <>
                  <h2>
                    ✓{" "}
                    {
                      [
                        g.mode === 1
                          ? "已選中「" + g.seat + "」"
                          : g.scenarioId === "course"
                            ? "好啦！事不過三，四次有課！"
                            : "好啦！事不過三，四次有票！",
                        g.mode === 1
                          ? "驗證完成"
                          : scene.energy + "已滿，伺服器有救了。",
                        "已同意虛構條款",
                        "",
                        "聖筊！神明已讀，准你繼續挑戰。",
                      ][g.route[g.level - 1]]
                    }
                  </h2>
                  {g.route[g.level - 1] === 0 && g.mode !== 1 && (
                    <b className="wonSeat">
                      恭喜選中 {g.seat} {scene.target}！
                    </b>
                  )}
                  {g.route[g.level - 1] === 4 && (
                    <p>
                      一平一凸　指定 {g.targetPower}% ／ 出手 {g.lastPower}% ／{" "}
                      {g.casts} 次　
                      {g.earned.includes("exact") &&
                        "誠意十足 · 誠意剛剛好，神明都被你感動了。"}
                    </p>
                  )}
                  <p>下一關 ／ {titles[g.step]}</p>
                </>
              )}
            </section>
          )}
        </main>
      )}
      {menu && (
        <Modal close={close}>
          <h2>{menu.startsWith("活動 ") ? "近期受難活動" : menu}</h2>
          {menu === "選擇挑戰情境" && (
            <div className="scenarios">
              {scenarioIds.map((id) => {
                const s = scenarios[id];
                return (
                  <button
                    key={id}
                    style={{ background: s.color }}
                    onClick={() =>
                      start(
                        pending,
                        id === "concert" && pending === 3 ? 3 : 0,
                        id,
                      )
                    }
                  >
                    <b>{s.title}</b>
                    <small>{s.description}</small>
                    <strong>{s.action} →</strong>
                  </button>
                );
              })}
            </div>
          )}
          <Lobby key={menu} menu={menu} start={start} open={nav} />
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
                輔助可減少逃跑與發電次數，獨立計分。條款仍須手動搬運。減少動態會停用靠近逃跑及裝飾動畫，仍保留必要物理移動。
              </p>
            </>
          )}
          {menu === "遊戲說明" && (
            <>
              <p>
                《一位難求》按「開始挑戰」選擇演唱會、大學選課或高鐵返鄉，60
                秒內依序通過四關。過場不扣時，Esc 可暫停。也能用 Tab
                選取、空白鍵或 Enter 操作按鈕。條款可拖曳，或用空白鍵抓取、↑
                移動、空白鍵放開。擲筊可向上拖或調整滑桿。
              </p>
              {tips.map((s, i) => (
                <p key={i}>
                  <b>
                    {i === 4 ? "特別場" : "0" + (i + 1)}　{levels[i]}
                  </b>
                  <br />
                  {s}
                </p>
              ))}
              <p>
                特別場以擲筊、座位、香火、送出為序。求神拜佛可單練擲筊。正常售票沒有干擾。無限輪迴不限時，成績分開保存。
              </p>
              <p>
                不是你手速太慢，是系統有病。拖延售票，讓等待成為一種藝術。我們不是不賣票，只是不想賣給你。
              </p>
              <p>{notice}</p>
            </>
          )}
          {menu === "個人受難紀錄" && (
            <>
              {Object.keys(history).length ||
              read<string[]>("badges", [])?.length ? (
                <>
                  <Records h={history} />
                  <button
                    onClick={() => {
                      if (confirm("清除所有模式的本機戰績、收藏與回饋？")) {
                        update({});
                        if (!save("scores", {})) warn(true);
                        save("badges", []);
                        save("feedback", null);
                      }
                    }}
                  >
                    清除本機紀錄
                  </button>
                </>
              ) : (
                <p>尚無紀錄，來搶個位子吧！</p>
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
