import { version as gameVersion } from "../package.json";
import { useState } from "react";
import { events, read, save, type Badge } from "./game";
export const notice =
  "《一位難求》是一件互動作品。搶票、選課、訂位，哪一步最讓你著急？這裡的公司、學校和車次皆為虛構，與真實平台無關。體驗免登入，不收費，也不會真的下單。";
export function Logo() {
  return (
    <div className="logo">
      <svg width="43" height="38" viewBox="0 0 48 42">
        <g transform="rotate(-14 24 21)" stroke="black" strokeWidth="3">
          <path fill="#f5de43" d="M4 7H44V16Q36 21 44 26V35H4V26Q12 21 4 16Z" />
          <path d="M31 8V34" strokeDasharray="4 3" />
          <path
            d="M14 16l4 4m0-4-4 4m8-4 4 4m0-4-4 4M15 24q5 5 10 0"
            fill="none"
          />
        </g>
      </svg>
      <div>
        一位難求<small>拖延售票有限公司</small>
      </div>
    </div>
  );
}

type Mood = "idle" | "running" | "panic" | "tired" | "celebrate" | "fail";
export function Tardy({ mood = "idle" }: { mood?: Mood }) {
  const down = mood === "tired" || mood === "fail";
  return (
    <svg
      viewBox="0 0 280 225"
      className={"tardy " + mood}
      aria-label={"拖拖 Tardy " + mood}
      role="img"
    >
      <g
        stroke="#171717"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="7"
        fill="#fff9e6"
      >
        <g className="stride">
          <path
            d="M105 123Q107 204 48 168M158 133L192 189"
            fill="none"
            strokeWidth="15"
          />
          <path
            fill="#ff5349"
            d="M68 155L55 191L21 181Q-3 164 21 129Q37 107 47 147ZM165 175L188 211L252 185Q244 136 202 158L193 166Z"
          />
          <path
            d="M10 167L56 184L53 194L12 180ZM181 204L251 174L254 187L187 216ZM45 143l-8 9m19-4-9 10m162 4 7 10m-18-5 6 9"
            strokeWidth="5"
          />
        </g>
        <path
          d={
            mood === "celebrate"
              ? "M69 94L22 42M191 98L254 25"
              : "M77 82Q11 47 19 109M203 91Q258 126 258 64"
          }
          fill="none"
          strokeWidth="13"
        />
        <g transform={mood === "celebrate" ? "translate(0 -62)" : ""}>
          <path d="M9 103L36 104Q51 111 38 124Q34 151 8 136Q-3 130 9 103ZM239 73L270 70Q279 42 258 40Q242 33 238 51Q222 57 239 73Z" />
          <path
            d="M9 112l23 2m205-53 31-2M29 127l5-12m206-65 9 6"
            strokeWidth="4"
          />
        </g>
        <g
          transform={
            down ? "translate(0 17) rotate(6 142 80)" : "rotate(-9 142 80)"
          }
        >
          <path
            d="M46 23H228V66Q201 79 228 91V139H46V92Q71 80 46 69Z"
            fill="#f5de43"
          />
          <path d="M180 26V138" strokeDasharray="6 10" strokeWidth="4" />
          <path
            d="M192 40h22m-22 8h22m-22 9h22m-22 42h22m-22 7h22"
            strokeWidth="4"
          />
          {mood === "panic" ? (
            <>
              <circle cx="93" cy="71" r="14" />
              <circle cx="143" cy="71" r="14" />
              <circle cx="118" cy="110" r="10" fill="black" />
            </>
          ) : mood === "celebrate" ? (
            <path
              fill="none"
              d="M77 77q14-31 28 0m20 0q14-31 28 0M92 96q23 44 49 0"
            />
          ) : mood === "fail" ? (
            <path d="M80 58l24 24m0-24L80 82m50-24 24 24m0-24-24 24M96 112l37-8" />
          ) : (
            <>
              <path
                className="blink"
                d="M76 65q14 47 31 0ZM127 65q14 47 31 0Z"
              />
              <path
                d="M72 65h39m12 0h39m-69 1v12m46-12v12M99 108q14-8 33-1"
                fill="none"
              />
            </>
          )}
          <g transform="translate(148 119) rotate(-12)" stroke="#b52a25">
            <rect
              width="67"
              height="26"
              rx="2"
              fill="#fff1cb"
              strokeWidth="4"
            />
            <text
              x="4"
              y="19"
              strokeWidth=".6"
              fill="#b52a25"
              fontWeight="1000"
              fontSize="17"
            >
              ERROR
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}
const announcements = [
  "為提供更差的服務品質，我們持續努力。",
  "本公司已將問題回報給問題本身。",
  "伺服器正在進行沒有預計完成時間的維護。",
  "本日名額有限，排隊的耐心請自備。",
];

export const links = ["遊戲說明", "本機受難紀錄", "關於拖延"];
type Find = (key: Badge) => void;
export function Broadcast({
  mood = "idle",
  children,
}: {
  mood?: Mood;
  children?: React.ReactNode;
}) {
  return (
    <aside
      className={"broadcast" + (children ? "" : " overview")}
      aria-label="拖拖播報室"
    >
      <span className="station">
        <span aria-hidden="true">
          <Tardy mood={mood} />
        </span>
        <b>
          拖拖播報室<small>Tardy Broadcast</small>
        </b>
      </span>
      {children ? (
        <span role="status" aria-atomic="true">
          <span key={typeof children === "string" ? children : mood}>
            {children}
          </span>
        </span>
      ) : (
        <ol>
          {[
            "眼力・看準名額",
            "手力・證明是人",
            "耐心・細讀條款",
            "反應・送出申請",
            "誠意・戰勝伺服器",
          ].map((label, i) => (
            <li key={label}>
              <small>0{i + 1}</small>
              {label}
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
export function Home({
  start,
  open,
  find,
}: {
  start: () => void;
  open: (name: string) => void;
  find: Find;
}) {
  const [t, pet] = useState(0),
    [v, tap] = useState(0),
    [stamp, cert] = useState(false);
  return (
    <>
      <section className="front">
        <div className="intro">
          <div className="identity">
            <b>CURSED TICKET</b> 互動展演・臺灣人的搶位日常
          </div>
          <h1>
            給你 <em>60 秒</em>，<br />
            搶一個根本
            <br />
            <mark>不存在的位子</mark>。
          </h1>
          <p>搶票、搶課、返鄉，三選一</p>
          <button
            className="primary"
            aria-label="開始挑戰"
            onClick={() => start()}
          >
            開始挑戰　→
          </button>
          <small>有拜有保庇，有按沒保證。</small>
        </div>
        <div className="bill">
          <div className="sun" />
          <span className="flash">✦</span>
          <span className="flash other">✦</span>
          <div className="pass">
            <div className="band">TARDY TICKET　 ★　展演限定　/　LIVE</div>
            <div className="tour">
              404
              <br />
              <strong>NOT FOUND</strong>
              <br />
              <small>世界巡迴演唱會</small>
            </div>
            <button
              className="stamp"
              aria-label="品質認證章"
              onClick={() => {
                cert(!stamp);
                find("quality");
              }}
            >
              品質極差
              <br />
              遊戲認證
            </button>
            <div className="stub">
              座位 A-04　｜　限時 60 秒 <i />
            </div>
          </div>
          <button
            className="pal"
            aria-label="拖拖"
            onClick={() => {
              pet((t % 4) + 1);
              cert(false);
              if (t === 3) find("friend");
            }}
          >
            <Tardy
              mood={
                (["running", "idle", "panic", "tired", "celebrate"] as const)[t]
              }
            />
          </button>
          {(stamp || t > 0) && (
            <b className="bubble" role="status">
              {stamp
                ? "品質極差認證・虛構品管部核發"
                : [
                    "",
                    "歹勢，今天不賣票。",
                    "別戳了，系統在看！",
                    "我也在排隊啦。",
                    "好啦，換你當我朋友。",
                  ][t]}
            </b>
          )}
          <div className="charm">保庇</div>
        </div>
      </section>

      <Broadcast />
      <footer>
        <span>互動展演・虛構情境，無實際交易</span>
        <button onClick={() => open("虛構聲明")}>完整聲明</button>
        <button onClick={() => open("遊戲回饋")}>意見回饋</button>
        <a
          href={
            location.protocol === "file:"
              ? location.href
              : "./downloads/Cursed-Ticket.html"
          }
          download="Cursed-Ticket.html"
          onClick={(e) => {
            if (location.protocol !== "file:") return;
            e.preventDefault();
            // Export the bundled assets only. Exclude mounted UI, game state and local records.
            const tags = [
              "meta",
              "title",
              "link[rel=icon]",
              "style",
              "script[type=module]:not([src])",
            ];
            const head = Array.from(
              document.head.querySelectorAll(tags.join(",")),
            )
              .map((n) => n.outerHTML)
              .join("\n");
            const html =
              '<!doctype html><html lang="zh-Hant-TW"><head>' +
              head +
              '</head><body style="margin:0"><div id="root"></div></body></html>';
            const a = document.createElement("a");
            a.download = "Cursed-Ticket.html";
            a.href = URL.createObjectURL(
              new Blob([html], { type: "text/html;charset=utf-8" }),
            );
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1500);
          }}
        >
          下載離線版 ↓
        </a>
        <button
          className="version"
          onClick={() => {
            tap(v + 1);
            if (v === 3) find("version");
          }}
        >
          v{gameVersion} · Cursed Ticket · 展演版
        </button>
      </footer>
    </>
  );
}
const service = [
  ["為什麼我搶不到票？", "經查詢，您的問題確實存在。謝謝您的反映。"],
  ["請問什麼時候會修好？", "我們已將您的問題轉交給尚未成立的技術部門。"],
  ["我要找真人客服。", "真人客服正在進行真人驗證，請您稍候。"],
  ["我還是想繼續反映。", "您的誠意已收到。至於問題，我們再研究研究。"],
];
const archive = read<unknown>("posters", []);
const seen = new Set<number>(
  Array.isArray(archive)
    ? archive.filter((i) => Number.isInteger(i) && i >= 0 && i < 4)
    : [],
);
export function clearPosters() {
  seen.clear();
  save("posters", []);
}
export function Lobby({
  menu,
  open,
  find,
}: {
  menu: string;
  open: (s: string) => void;
  find: Find;
}) {
  const [q, ask] = useState(0),
    [view, show] = useState(-1);
  if (menu === "虛構聲明") return <p>{notice}</p>;
  if (menu === "遊戲回饋")
    return (
      <>
        <b>本公司歡迎您的抱怨，但不保證會改善。</b>
        <p>
          哪一關讓你忍不住笑了？哪一刻最想放棄？歡迎把你的感受說給現場的夥伴聽。
        </p>
        <p>
          結束後可選填感想，只存在這台裝置。想公開留言，請用自己的裝置登入
          GitHub，請勿留下個人資料。
        </p>
        <a
          href="https://github.com/ChenYi-Yuan/cursed-ticket/issues"
          target="_blank"
          rel="noopener noreferrer"
        >
          開啟 GitHub Issues ↗
        </a>
      </>
    );
  if (menu === "選單")
    return (
      <div className="menu">
        {links.map((n) => (
          <button key={n} onClick={() => open(n)}>
            {n}
          </button>
        ))}
      </div>
    );

  if (menu === "已讀客服")
    return (
      <div className="menu chat">
        <small>拖延售票・虛構客服　／　對話不會送出</small>
        <p>您好，很高興為您製造問題。請問今天遇到了什麼困難？</p>
        {q > 0 && (
          <>
            <b>{service[q - 1][0]}</b>
            <div key={q} className="reply" role="status">
              <Tardy mood={q === 4 ? "celebrate" : "tired"} />
              已讀　{service[q - 1][1]}
            </div>
          </>
        )}
        {q < 4 ? (
          <button
            className="yellow"
            onClick={() => {
              ask(q + 1);
              if (q === 3) find("service");
            }}
          >
            {service[q][0]}
          </button>
        ) : (
          <b>客服已離線。</b>
        )}
      </div>
    );
  if (menu === "關於拖延")
    return (
      <>
        <b>TARDY TICKET　／　拖延售票有限公司</b>
        <p>拖延售票，讓等待成為一種藝術。</p>
        <div className="menu">
          {["已讀客服", "求神拜佛", "歷史受難活動", "企業部門"].map((n) => (
            <button key={n} onClick={() => open(n)}>
              {n}　↗
            </button>
          ))}
        </div>
        <details>
          <summary>企業公告</summary>
          {announcements.map((a) => (
            <p key={a}>{a}</p>
          ))}
        </details>
        <p>不是你手速太慢，是系統有病。</p>
        <small>
          互動設計與製作・ChenYi-Yuan　／　
          <button
            className="ink"
            onClick={() => {
              show(1);
              find("author");
            }}
          >
            誠意
          </button>{" "}
          出品
        </small>
        {view === 1 && <p>你找到創作者藏在這裡的署名了。謝謝你停下來看！</p>}
        <p>
          <small>{notice}</small>
        </p>
      </>
    );
  if (menu === "企業部門")
    return (
      <>
        {" "}
        {[
          "客服部｜專門已讀不回",
          "資訊部｜負責維持系統不穩定",
          "研發部｜研究如何讓按鈕更難按",
          "財務部｜專門計算不存在的票款",
          "公關部｜為永遠不會改善的問題道歉",
          "宗教事務部｜負責搶票祈福與誠意審核",
          "使用者體驗部｜專門降低使用者體驗",
        ].map((s) => (
          <p key={s}>{s}</p>
        ))}
        <small>{notice}</small>
      </>
    );
  if (menu === "求神拜佛")
    return (
      <div className="prayer">
        <Tardy mood={q ? "celebrate" : "idle"} />
        <h3>心誠則靈，心急則無位。</h3>
        <button className="yellow" onClick={() => ask(q + 1)}>
          雙手合十・祈福
        </button>
        {q > 0 && (
          <p>
            願你有位，伺服器有空。　
            <button className="ink" onClick={() => find("shrine")}>
              誠意
            </button>
          </p>
        )}
      </div>
    );
  if (menu === "歷史受難活動")
    return (
      <>
        <b>虛構歷史活動　／　均已結束</b>
        <p role="status">
          {view < 0
            ? "點開海報查看場次紀錄。"
            : events[view].slice(1).join("　")}
        </p>
        <div className="shows historyCards">
          {events.map(([name], i) => (
            <button
              key={name}
              aria-pressed={seen.has(i)}
              onClick={() => {
                show(i);
                seen.add(i);
                save("posters", [...seen]);
                if (seen.size === 4) find("archive");
              }}
            >
              <div className={"poster p" + i}>
                <span>{["404", "R.I.P.", "99%", "保庇"][i]}</span>
                <small>0{i + 1} ／ LIVE</small>
              </div>
              <b>{name}</b>
            </button>
          ))}
        </div>
      </>
    );
  return null;
}
