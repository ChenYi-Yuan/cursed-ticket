import { arcade } from "./arcade";
import { Boot, Tear, Seal, Handoff, TempleFrame } from "./Transitions";
import { tokens, serverBeat } from "./motion";
import {
  powers,
  descriptions,
  scenarios,
  scenarioIds,
  type ScenarioId,
} from "./scenarios";
import "./style.css";
import { Divine } from "./Divine";
import { Lobby, clearPosters, links, Broadcast } from "./Home";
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
import { historyKey, milestone } from "./game";
import { voice } from "./audio";
import { SoundLab } from "./SoundLab";
import "./encore.css";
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
import "./motion.css";
import "./network.css";
import "./broadcast.css";
import "./devices.css";
import "./feedback.css";
import "./polish.css";
import { Achievement } from "./Achievement";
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
  const [tears, tear] = useReducer((n) => n + 1, 0);
  const [, draw] = useReducer((n) => n + 1, 0);
  const [opts, setOpts] = useState<Settings>(() => ({
    ...defaults,
    ...read("options", {}),
    reduce:
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      read("options", defaults).reduce,
  }));
  const [history, update] = useState(() => {
    const h = read<History>("scores", {});
    return h && typeof h === "object" && !Array.isArray(h) ? h : {};
  });
  const prior = useRef<number | undefined>(undefined);
  const [awards, setAwards] = useState<Badge[]>([]);
  const [tab, selectTab] = useState(false);
  const resumeAfter = useRef(false);
  function find(key: Badge) {
    if (!collect(key)) return;
    sound.unlock();
    sound.tone(523, 659);
    sound.tone(784, 880, 0.16, 0.12);
    setAwards((list) => [...list, key]);
  }
  function presentDiscoveries() {
    const batch = g.discoveries.splice(0);
    if (batch.length) setAwards((list) => [...list, ...batch]);
  }
  function onDiscovery() {
    if (!g.done && !g.paused) {
      g.pause(performance.now());
      if (g.done) {
        finish();
        return;
      }
      resumeAfter.current = true;
      sound.stop();
    }
    presentDiscoveries();
  }
  function dismissAward() {
    setAwards((list) => list.slice(1));
    if (awards.length === 1 && resumeAfter.current) {
      resumeAfter.current = false;
      if (document.hidden) open("暫停");
      else {
        g.resume(performance.now());
        sound.unlock();
      }
    }
  }
  const [chosen, choose] = useState<ScenarioId>("concert");
  const [pending, setPending] = useState(0);
  const [alert, setAlert] = useState(0);
  const [menu, open] = useState(""),
    [volatile, warn] = useState(false);
  const timer = useRef<HTMLElement>(null),
    count = useRef<HTMLDivElement>(null);
  const home = g.phase === "HOME",
    active = !home && !g.done;
  const stalled = g.phase === "RECONNECTING";
  const playing = g.phase === "PLAYING" || stalled;
  const Level = [Seats, Pump, Terms, Runner, Divine][g.step];
  const meter = useRef<HTMLDivElement>(null);
  function nav(n: string) {
    selectTab(false);
    open(n);
  }
  function selectScenario() {
    sound.unlock();
    sound.tear();
    choose("concert");
    setPending(0);
    open("這一場，你想搶什麼？");
  }
  const scene = g.scene;
  const titles = [
    scene.levels[0],
    scene.verify,
    scene.levels[2],
    scene.levels[3],
    "最後一關，拿出誠意！",
  ];
  const instructions = [
    scene.first,
    "",
    "捲動閱讀「" + scene.termsTitle + "」，完成確認。",
    "抓住「" + scene.submit + "」，保住名額。",
    "看神明的回應，調整下一擲的力度。",
  ];
  const [dispatch, report] = useState<{
    text: string;
    tone: "good" | "bad" | "chase" | "neutral";
    until: number;
    step: number;
  } | null>(null);
  const live = dispatch?.step === g.step ? dispatch : null;
  const urgent =
    !g.practice &&
    ((alert === 2 && g.elapsed < 43000) || (alert === 3 && g.elapsed < 53000));
  const blurb = urgent
    ? alert === 3
      ? "最後 10 秒！即將強制登出。"
      : "剩下 20 秒！名額即將釋出。"
    : (live?.text ??
      (g.step === 3 && g.enlargedHelp
        ? "剛剛連叉叉都按不好，按鈕會跑你確定？"
        : scene.story[g.step]));
  function settings(s: Partial<Settings>) {
    const next = { ...opts, ...s };
    sound.configure(next);
    setOpts(next);
    if (!save("options", next)) warn(true);
  }
  function start(i: number, event = g.event, id: ScenarioId = g.scenarioId) {
    if (active && !g.done) abandon();
    report(null);
    setAlert(0);
    sound.stop();
    sound.unlock();
    tear();
    sound.tear();
    g.start(i, opts.assist, performance.now(), id);
    g.event = event;
    sound.chatter("start");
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
    presentDiscoveries();
    const h = record(history, g.result());
    update(h);
    if (!save("scores", h)) warn(true);
  }
  function exit() {
    if (active) abandon();
    sound.stop();
    tear();
    sound.tear();
    Object.assign(g, new Game());
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!active) return;
    const original = document.title;
    let caught = false;
    const visibility = () => {
      if (document.hidden && !g.paused && !g.done) {
        caught = true;
        document.title = "喂！位子要被搶光了還滑別頁？";
        pause();
      } else if (!document.hidden && caught) {
        caught = false;
        document.title = original;
        report({
          text: "去查攻略了嗎？沒用喔！",
          tone: "neutral",
          step: g.step,
          until: g.elapsed + 2400,
        });
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.title = original;
    };
  }, [active]);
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
    prior.current = history[historyKey(g.mode, g.name, g.scenarioId)]?.best;
    sound.finish(g.won, milestone(g.result(), prior.current) === "best");
    if (g.won) voice("win");
    persist();
    open("");
    draw();
    window.scrollTo(0, 0);
  }
  function skip() {
    if (g.paused || g.phase !== "LEVEL_COMPLETE") return;
    sound.stop();
    g.skipReceipt(performance.now());
    if (g.step === 1) sound.tone(310, 920, 0.2);
    draw();
  }
  const fx = useRef<HTMLDivElement>(null);
  const point = useRef<{ x: number; y: number } | null>(null);
  function act(
    ok: boolean,
    pass = false,
    comment?: string,
    kind?: "chase" | "neutral" | "trap",
  ) {
    if (g.paused || g.phase !== "PLAYING") return;
    const step = g.step;
    const before = g.valid + g.invalid;
    g.action(performance.now(), ok, pass, false, kind);
    if (
      g.valid + g.invalid !== before &&
      kind !== "chase" &&
      kind !== "neutral"
    ) {
      const penalty = kind === "trap" && !g.practice;
      arcade(
        fx.current,
        point.current,
        penalty ? "trap" : ok ? "good" : "bad",
        penalty
          ? "✕ 罰時 +3 秒"
          : !ok
            ? step === 4
              ? "✕ 再試一次"
              : "✕ 被耍 +1"
            : pass
              ? "✓ 過關 +1"
              : step === 0
                ? "✓ 追蹤 +1"
                : step === 1
                  ? "✓ 充氣 +1"
                  : "✓ 沒上當！",
        opts,
      );
    }
    if (g.done) finish();
    else if (g.reconnecting) {
      sound.stop();
      sound.buffer();
      draw();
    } else if (pass) {
      sound.clearLevel(g.level - 1);
      draw();
    } else {
      const tone = kind === "trap" ? "bad" : (kind ?? (ok ? "good" : "bad"));

      if (tone === "bad" && comment) sound.chatter("error");
      const text =
        comment ??
        [
          "請點可選名額。",
          "請操作驗證區。",
          "請確認條款再送出。",
          scene.runnerTip,
          "請調整力度再擲筊。",
        ][g.step];
      report({
        text: kind === "trap" && !g.practice ? "罰時 +3 秒！" + text : text,
        tone,
        until: g.elapsed + 2100,
        step: g.step,
      });
    }
  }
  useEffect(() => {
    sound.configure(opts);
  }, [opts]);
  useEffect(() => {
    if (!active || g.paused) return;
    let id = 0,
      prev = 0;
    function frame(t: number) {
      const cue = fx.current;
      if (cue?.firstChild && t >= Number(cue.dataset.expires))
        cue.replaceChildren();
      const before = g.phase,
        beat = serverBeat(g.wait);
      g.tick(Math.max(g.last, t));
      if (g.done) {
        finish();
        return;
      }
      if (dispatch && (dispatch.step !== g.step || g.elapsed >= dispatch.until))
        report(null);
      if (urgent && (alert === 2 ? g.elapsed >= 43000 : g.elapsed >= 53000))
        draw();
      if (
        before === "LEVEL_COMPLETE" &&
        g.phase === before &&
        g.level === 4 &&
        beat !== serverBeat(g.wait)
      ) {
        if (serverBeat(g.wait) === 1) sound.fault();
        else sound.bell();
        draw();
      }
      if (before !== g.phase) {
        if (g.phase === "PLAYING") cue?.replaceChildren();
        if (before === "RECONNECTING") {
          sound.stamp();
          sound.tone(494, 740, 0.16);
          sound.tone(988, 988, 0.12, 0.12);
        }
        if (before === "LEVEL_COMPLETE" && g.step === 1)
          sound.tone(310, 920, 0.2);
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
          timer.current.closest(".hud")?.classList.toggle("sprint", left < 15);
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
          if (tier === 3) sound.chatter("rush");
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
        if (g.phase === "PLAYING" && !g.sealed)
          sound.beat(left, g.chaos, g.step);
      }
      id = requestAnimationFrame(frame);
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !g.paused) {
        e.preventDefault();
        pause();
      }
    };
    window.addEventListener("keydown", key);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", key);
    };
  }, [g.phase, g.paused, g.mode, history, alert, dispatch, urgent]);
  const gear = (
    <button aria-label="音量與設定" onClick={() => pause("音量與設定")}>
      ⚙<span> 設定</span>
    </button>
  );
  const mute = (
    <button
      aria-pressed={opts.mute}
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
    <div
      style={tokens as React.CSSProperties}
      data-paused={g.paused}
      data-temple={
        active && g.step === 4 && (playing || serverBeat(g.wait) === 2)
          ? "yes"
          : undefined
      }
      className={opts.reduce ? "app reduced" : "app"}
    >
      {home && !opts.reduce && !tears && <Boot />}
      {tears > 0 && <Tear key={tears} />}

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
        <header
          className="hud"
          style={{
            backgroundImage: "linear-gradient(#65dc92,#65dc92)",
            backgroundPosition: "bottom left",
            backgroundRepeat: "no-repeat",
            backgroundSize: g.level * 20 + "% 4px",
          }}
        >
          <div>
            <Logo />
            <small>
              0{g.level + 1} {powers[g.level]} ／ {g.name}
            </small>
          </div>
          <div className="clock">
            <span>
              {g.practice
                ? "已玩時間"
                : g.penalty
                  ? "已罰 +" + g.penalty / 1000 + " 秒"
                  : "名額保留期限"}
            </span>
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
          previous={prior.current}
          r={g.result()}
          h={history}
          home={exit}
          retry={() => start(g.mode)}
        />
      ) : (
        <>
          <div
            className="arcade"
            aria-hidden="true"
            ref={fx}
            hidden={g.paused || stalled}
          />
          {g.step === 4 && (playing || serverBeat(g.wait) === 2) && (
            <TempleFrame />
          )}
          <main
            inert={stalled}
            aria-busy={stalled}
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
                  {g.scenarioId === "concert"
                    ? events[g.event][0]
                    : scene.place}
                  　／　
                  {scene.departments[g.step]}
                </div>
                <h2>{titles[g.step]}</h2>
                {instructions[g.step] && (
                  <b className="instruction">{instructions[g.step]}</b>
                )}
                <section
                  className="board panel"
                  onKeyDownCapture={() => {
                    point.current = null;
                  }}
                  onPointerDownCapture={(e) => {
                    point.current = { x: e.clientX, y: e.clientY };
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
                    paused={g.paused || stalled}
                    reduce={opts.reduce}
                    onDiscovery={onDiscovery}
                    clearFeedback={() => report(null)}
                    act={act}
                  />
                </section>
                <Broadcast
                  tone={urgent ? "urgent" : live?.tone}
                  mood={
                    urgent
                      ? "panic"
                      : live?.tone === "good"
                        ? "celebrate"
                        : live
                          ? "tired"
                          : alert
                            ? "running"
                            : "idle"
                  }
                >
                  {blurb}
                </Broadcast>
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
                    <h2>輪到你了！</h2>
                    <p>{scene.notice}</p>
                    {!g.practice && (
                      <b>限時 60 秒 ・ 時間一到，名額就讓給下一位。</b>
                    )}
                  </>
                ) : (
                  <>
                    {g.level === 4 ? (
                      <Handoff g={g} skip={skip} />
                    ) : (
                      <>
                        <Seal g={g} />
                        <h2 className="passed">
                          ✓{" "}
                          {
                            [
                              scene.won,
                              "恭喜您暫時被認定為人類。",
                              scene.readSuccess,
                            ][g.level - 1]
                          }
                        </h2>
                        {g.level === 1 && (
                          <b className="wonSeat">
                            已鎖定 {g.seat} {scene.target}！
                          </b>
                        )}
                        <Broadcast mood="celebrate">
                          {g.stalledAt === g.level - 1
                            ? g.networkTaps
                              ? "轉圈三秒你點了 " +
                                g.networkTaps +
                                " 下，網速不會變快喔！"
                              : "恭喜！網際網路發明成功。"
                            : "過關！下一關 ／ " + powers[g.step]}
                        </Broadcast>
                        <button onClick={skip}>跳過演出</button>
                      </>
                    )}
                  </>
                )}
              </section>
            )}
          </main>
          {stalled && (
            <div
              onPointerDown={(e) => {
                if (e.button === 0) g.tapWait();
              }}
              className="networkFog"
              role="status"
              aria-live="polite"
            >
              <div className="networkCard">
                <div className="networkStrip">
                  <span>拖拖播報室</span>
                  <span>NETWORK　/　03 s</span>
                </div>
                <div className="networkDial" aria-hidden="true">
                  <i />
                  <b>!</b>
                </div>
                <h2>網路是走路來的。</h2>
                <p>{scene.delayLine}</p>
                <small>模擬連線中・挑戰計時已暫停</small>
              </div>
            </div>
          )}
        </>
      )}
      {menu && (
        <Modal key={menu} close={close}>
          <h2>{menu}</h2>
          {menu === "這一場，你想搶什麼？" && (
            <>
              {!opts.reduce && <Tear />}
              <div className="picker">
                {scenarioIds.map((id) => (
                  <button
                    key={id}
                    aria-pressed={chosen === id}
                    onClick={() => {
                      if (id !== chosen) sound.tear();
                      choose(id);
                    }}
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
                    onClick={() => {
                      if (i !== pending) sound.tear();
                      setPending(i);
                    }}
                  >
                    {n}　{i ? "∞" : "60 秒"}
                  </button>
                ))}
              </div>
              <p>
                {pending
                  ? "想慢慢玩？五關不限時，成績分開記。"
                  : "選一個情境，在 60 秒內闖過五關。"}
              </p>
              <button
                type="button"
                className="launchMusic"
                aria-pressed={opts.music && !opts.mute}
                onClick={() => {
                  const enable = !opts.music || opts.mute;
                  sound.unlock();
                  settings(
                    enable ? { music: true, mute: false } : { music: false },
                  );
                  if (enable) sound.playBeat(0, 0, 60, 0);
                }}
              >
                {opts.music && !opts.mute
                  ? "♫ 五關原創配樂已開啟"
                  : "♫ 開啟五關原創配樂，體感加倍"}
                {opts.mute && <small>同時解除靜音</small>}
              </button>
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
              {(
                [
                  "mute",
                  "sfx",
                  "music",
                  "character",
                  "reduce",
                  "assist",
                  "haptic",
                ] as const
              ).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "全域靜音",
                      "互動音效",
                      "背景音樂",
                      "拖拖電子音",
                      "減少動態效果",
                      "輔助操作（下一局生效）",
                      "答錯短震動（支援的手機）",
                    ][i]
                  }
                  <input
                    type="checkbox"
                    checked={opts[k]}
                    onChange={() => {
                      sound.unlock();
                      settings({ [k]: !opts[k] });
                      if (k === "character") sound.chatter("seat");
                      else if (k === "music" && !opts.music)
                        sound.playBeat(0, 0, 60, 0);
                      else sound.tone(550);
                    }}
                  />
                </label>
              ))}
              <p>
                開啟輔助，驗證少按幾次，按鈕也少跑幾回，成績另計。減少動態可關閉裝飾動畫和靠近時的逃跑效果。
              </p>
              <SoundLab opts={opts} />
              <button className="quality" onClick={() => find("engineer")}>
                系統品質　／　虛構・不穩定
              </button>
            </>
          )}
          {menu === "遊戲說明" && (
            <>
              <p>
                一人一局，先選演唱會、選課或返鄉。限時挑戰有 60
                秒，想慢慢玩就選無限模式。遇到網路卡頓，等 3
                秒就會恢復。卡頓、過場和暫停都不扣時。可點按、觸控，或用 Esc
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
                限時模式踩中陷阱每次加 3 秒，總耗時達 60 秒就逾時。未滿 15 秒為
                ㄅ，15 至未滿 25 秒為 ㄆ，25 至未滿 40 秒為 ㄇ，40 至未滿 60
                秒為 ㄈ，逾時為 ㄦ。無限模式不罰時，通關為 ∞。
              </p>
              <p>{notice}</p>
              <label>
                我居然真的讀完了，換我上場！
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (e.target.checked) find("reader");
                  }}
                />
              </label>
            </>
          )}
          {menu === "本機受難紀錄" && (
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
                      <article key={k} data-open={k in collected}>
                        {k in collected ? (
                          <>
                            <b>✦ {registry[k][0]}</b>
                            <p>{registry[k][1]}</p>
                            <small>
                              {collected[k]
                                ? new Date(collected[k]!).toLocaleDateString(
                                    "zh-TW",
                                  )
                                : "未記錄日期"}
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
                      if (
                        confirm(
                          "確定清除這台裝置上所有人的戰績、收藏與回饋？清除後無法復原。",
                        )
                      ) {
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
      {awards.length > 0 && (
        <Achievement
          key={awards[0]}
          badge={awards[0]}
          next={awards.length > 1}
          description={
            awards[0] === "stamp" ? g.scene.egg : registry[awards[0]][1]
          }
          resume={resumeAfter.current}
          dismiss={dismissAward}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
