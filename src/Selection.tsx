import {
  useState,
  useRef,
  useLayoutEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import { sound, voice } from "./audio";
import { targets, courseRows, train, reorder, type Target } from "./scenarios";
import type { Props } from "./levels";
type ViewProps = {
  slots: Target[];
  tracked: string;
  msg: string;
  button: (
    index: number,
    body: ReactNode,
    label: string,
    style?: CSSProperties,
  ) => ReactNode;
};
export function Seats({ g, act, reduce }: Props) {
  const [slots, set] = useState(() => targets[g.scenarioId]);
  const [msg, say] = useState(g.scene.guide);
  const press = useRef<{ id: string; x: number; y: number; p: number } | null>(
    null,
  );
  const from = useRef<DOMRect | null>(null);
  const tracked = useRef("");
  const follow = useRef<string>("");
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!follow.current) return;
    const el = root.current?.querySelector<HTMLButtonElement>(
      '[data-target="' + follow.current + '"]',
    );
    if (!el) return;
    el.focus({ preventScroll: true });
    const box = el.closest(".scrollTargets");
    if (box) {
      const b = box.getBoundingClientRect(),
        r = el.getBoundingClientRect();
      if (r.bottom > b.bottom - 6) box.scrollTop += r.bottom - b.bottom + 8;
      if (r.top < b.top + 6) box.scrollTop -= b.top + 8 - r.top;
    }
    if (from.current && !reduce) {
      const r = el.getBoundingClientRect(),
        dx = from.current.left - r.left,
        dy = from.current.top - r.top;
      el.style.setProperty("--dx", dx + "px");
      el.style.setProperty("--dy", dy + "px");
      el.classList.remove("pursuit");
      void el.offsetWidth;
      el.classList.add("pursuit");
    }
    from.current = null;
    follow.current = "";
  }, [slots]);
  function choose(i: number, id: string) {
    if (!slots[i].available) {
      act(false, false, g.scene.denied[0]);
      say(g.scene.denied[0]);
      return;
    }
    const n = g.chooseSeat(id);
    if (!n) return;
    if (g.seat) {
      act(true, true);
      return;
    }
    from.current =
      root.current
        ?.querySelector('[data-target="' + id + '"]')
        ?.getBoundingClientRect() ?? null;
    tracked.current = id;
    follow.current = id;
    set(reorder(g.scenarioId, slots, i, n));
    say(g.scene.denied[n]);
    voice("seat");
    sound.tone(750, 160, 0.18);
    act(true, false, "認對了！繼續追 " + id + "。");
  }
  const button: ViewProps["button"] = (i, body, label, style) => {
    const { id, available: free } = slots[i],
      tired = g.seatAttemptCounts[id] === 3;
    return (
      <button
        key={id}
        data-target={id}
        data-wear={g.seatAttemptCounts[id] || 0}
        aria-label={
          label +
          (["", "，邊框裂了", "，開始冒汗", "，累了"][
            g.seatAttemptCounts[id]
          ] ?? "")
        }
        className={
          free ? "yellow" + (tired && !reduce ? " tiredSeat" : "") : ""
        }
        aria-disabled={!free}
        tabIndex={free ? 0 : -1}
        style={style}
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
        {body}
        {!!g.seatAttemptCounts[id] && (
          <svg className="wear" aria-hidden="true" viewBox="0 0 22 22">
            <path
              d="M2 0L8 6L5 9L12 14"
              stroke="#171717"
              strokeWidth="2.4"
              fill="none"
            />
            {g.seatAttemptCounts[id] >= 2 && (
              <path
                d="M15 2 Q4 15 15 17 Q26 15 15 2Z"
                stroke="#151515"
                strokeWidth="1.7"
                fill="#65deff"
              />
            )}
          </svg>
        )}
      </button>
    );
  };
  const View = {
    concert: ConcertSeatView,
    course: CourseTableView,
    rail: RailCarriageView,
  }[g.scenarioId];
  return (
    <div ref={root} className="selection">
      <View tracked={tracked.current} slots={slots} msg={msg} button={button} />
    </div>
  );
}
function ConcertSeatView({ slots, button, msg }: ViewProps) {
  return (
    <>
      <div className="stage" aria-live="polite">
        {msg}
      </div>
      <div className="seats">
        {slots.map(({ id, available }, i) =>
          button(
            i,
            <>
              <b>▰ {id}</b>
              {available ? "空位" : "已售出"}
            </>,
            id + (available ? " 空位" : " 已售出"),
            { gridColumn: (i % 4) + 1, gridRow: (i >> 2) + 1 },
          ),
        )}
      </div>
    </>
  );
}
function CourseTableView({ slots, button, msg }: ViewProps) {
  return (
    <div className="registrar">
      <div className="portal">
        <b>學生專區　/　網路加退選</b>
        <span>第 1 學期　｜　虛構課表</span>
      </div>
      <div className="bulletin" role="status">
        {msg}
      </div>
      <div className="scrollTargets">
        <table aria-label="拖延大學課程加選清單">
          <thead>
            <tr>
              {[
                "課程代碼",
                "課程名稱",
                "授課教師",
                "學分",
                "上課時間",
                "選課人數",
                "剩餘名額",
                "加選",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots.map(({ id, name, available }, i) => {
              const c = courseRows.find((row) => row.id === id)!;
              return (
                <tr key={id}>
                  <th scope="row">{id}</th>
                  <td>{name}</td>
                  <td>{c.teacher}</td>
                  <td>{c.credit}</td>
                  <td>{c.time}</td>
                  <td>
                    {c.enrolled} / {c.total}
                  </td>
                  <td className={available ? "room" : "full"}>
                    {available
                      ? "剩 " + (c.total - c.enrolled) + " 名"
                      : "額滿"}
                  </td>
                  <td>
                    {button(
                      i,
                      available ? "＋ 加選" : "額滿",
                      id + " " + name + (available ? " 加選" : " 額滿"),
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function Icon({ type }: { type: "bag" | "door" | "wc" | "train" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === "train" ? (
        <>
          <rect x="6" y="3" width="20" height="22" rx="6" />
          <path d="M7 15h18M13 7h6M11 20h1m8 0h1M11 25l-4 4m14-4 4 4" />
        </>
      ) : type === "bag" ? (
        <path d="M6 10h20v16H6zM12 10V5h8v5M10 14v8m12-8v8M10 27v1m12-1v1" />
      ) : type === "door" ? (
        <path d="M18 8V4H5v24h13v-4M12 16h16m-6-6 6 6-6 6" />
      ) : (
        <>
          <circle cx="9" cy="6" r="2" />
          <circle cx="23" cy="6" r="2" />
          <path d="M5 19v-8h8v8M9 12v15M23 11l-5 10h10zM23 21v6" />
        </>
      )}
    </svg>
  );
}
function RailCarriageView({ slots, button, msg, tracked }: ViewProps) {
  const cabin = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(1);
  useLayoutEffect(() => {
    const el = cabin.current!;
    function measure() {
      const css = getComputedStyle(el),
        gap = parseFloat(css.rowGap),
        min = parseFloat(css.getPropertyValue("--seatHeight"));
      const h =
        el.clientHeight -
        parseFloat(css.paddingTop) -
        parseFloat(css.paddingBottom);
      setRows(Math.min(13, Math.max(1, Math.floor((h + gap) / (min + gap)))));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  // Keep the last pursued row in view. Indices still refer to the full carriage.
  const focusRow = Math.floor(slots.findIndex((s) => s.id === tracked) / 5);
  const first = Math.max(0, focusRow + 1 - rows);

  return (
    <div className="railLayout">
      <aside className="railInfo">
        <div className="railBar">
          <Icon type="train" />
          {train.number} 號列車 <span>第 {train.car} 車</span>
        </div>
        <div className="route">
          {train.from} <span>→</span> {train.to}
        </div>
        <div className="legend">
          <i />
          可選 <i />
          已訂 <span>↑ 行進方向</span>
        </div>
        <div className="railMsg" role="status">
          {msg}
        </div>
        <small>拖延高速鐵道 ・ 虛構車次</small>
      </aside>
      <div className="carriage">
        <div className="facility">
          <span>
            <Icon type="door" />
            出入口
          </span>
          <span>
            <Icon type="bag" />
            行李區
          </span>
          <span>
            <Icon type="wc" />
            廁所
          </span>
        </div>
        <div
          className="cabin"
          ref={cabin}
          style={{ gridTemplateRows: "repeat(" + rows + ", minmax(0,1fr))" }}
          role="group"
          aria-label="第 06 車座位圖，中間為走道"
        >
          {Array.from({ length: rows }, (_, row) => (
            <span
              className="aisle"
              key={row}
              style={{ gridColumn: 4, gridRow: row + 1 }}
            >
              {first + row + 1}
            </span>
          ))}
          {slots
            .slice(first * 5, (first + rows) * 5)
            .map(({ id, available }, i) =>
              button(first * 5 + i, id, id + (available ? " 空位" : " 已訂"), {
                gridColumn: [1, 2, 3, 5, 6][i % 5],
                gridRow: Math.floor(i / 5) + 1,
              }),
            )}
        </div>
      </div>
    </div>
  );
}
