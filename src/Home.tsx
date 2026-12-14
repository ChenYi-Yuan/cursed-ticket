import { useState, useEffect } from "react";
import { events } from "./game";
export const notice =
  "本作品為獨立製作的虛構售票互動遊戲，旨在探討人機互動、反向介面設計及操作摩擦。與任何真實售票平台均無關聯，不提供實際購票及付款服務。";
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
        拖延售票有限公司<small>TARDY TICKET</small>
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
              <path d="M76 65q14 47 31 0ZM127 65q14 47 31 0Z" />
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
  "本系統已通過零位使用者驗收。",
];
export function Home({
  start,
  open,
  reduce,
}: {
  start: (i: number, event?: number) => void;
  open: (s: string) => void;
  reduce: boolean;
}) {
  const [idx, set] = useState(0),
    [hold, toggle] = useState(reduce);
  useEffect(() => {
    if (hold) return;
    const id = setInterval(
      () => set((i) => (i + 1) % announcements.length),
      6500,
    );
    return () => clearInterval(id);
  }, [hold]);
  return (
    <>
      <div className="news">
        <Tardy />
        <b>拖拖公告</b>
        <span>{announcements[idx]}</span>
        <button
          aria-label={hold ? "繼續公告" : "暫停公告"}
          onClick={() => toggle(!hold)}
        >
          {hold ? "▶" : "Ⅱ"}
        </button>
      </div>
      <section className="front">
        <div className="intro">
          <span className="tag">✦　CURSED UI CHALLENGE</span>
          <h1>一鍵難求</h1>
          <div className="english">CURSED TICKET</div>
          <button className="preview" onClick={() => open("遊戲回饋")}>
            v0.2.0 · Public Preview　虛構互動遊戲　／　回饋 ↗
          </button>
          <h3>有拜有保庇，有按沒保證。</h3>
          <p>
            你有 <b>60 秒</b>，搶到一張根本不存在的票。
          </p>
          <div className="actions">
            <button className="primary" onClick={() => start(0)}>
              開始受苦　➜
            </button>
            <button className="special" onClick={() => start(3, 3)}>
              有拜有票特別場
            </button>
          </div>
          <div className="modes">
            <b>母湯售票</b>
            <button onClick={() => start(1)}>正常售票</button>
            <button onClick={() => start(2)}>∞ 無限輪迴</button>
          </div>
        </div>
        <div className="bill">
          <div className="sun" />
          <span className="flash">✦</span>
          <span className="flash other">✦</span>
          <div className="pass">
            <div className="band">TARDY TICKET　 ★　虛構活動　/　LIVE</div>
            <div className="tour">
              404
              <br />
              <strong>NOT FOUND</strong>
              <br />
              <small>世界巡迴演唱會</small>
            </div>
            <div className="stamp">
              品質極差
              <br />
              遊戲認證
            </div>
            <div className="stub">
              票價　你的耐心　｜　永遠不開賣 <i />
            </div>
          </div>
          <Tardy mood="running" />
          <div className="charm">保庇</div>
        </div>
      </section>
      <section id="events">
        <div className="eventTitle">
          <h2>近期受難活動</h2>
          <b>虛構場次　/　點選查看玩法</b>
        </div>
        <div className="shows">
          {events.map(([name, line, status], i) => (
            <button key={i} onClick={() => open("活動 " + i)}>
              <div className={"poster p" + i}>
                <span>{["404", "R.I.P.", "99%", "聖筊"][i]}</span>
                <small>0{i + 1} ／ LIVE</small>
              </div>
              <b>{name}</b>
              <span>{line}</span>
              <em>{status} ↗</em>
            </button>
          ))}
        </div>
      </section>
      <footer>
        <span>{notice}</span>
        <button onClick={() => open("遊戲回饋")}>意見回饋</button>
        <button onClick={() => open("關於拖延售票")}>關於拖延售票</button>
        {location.protocol === "file:" ? (
          <b>單檔離線版</b>
        ) : (
          <a href="./downloads/Cursed-Ticket.html" download>
            下載離線版 ↓
          </a>
        )}
        <span>
          Design Against Usability.
          <br />
          v0.2.0　Public Preview · 臺灣式混亂
        </span>
      </footer>
    </>
  );
}
const service = [
  ["為什麼搶不到票？", "您的問題非常重要，因此我們決定先不處理。"],
  ["為什麼按鈕一直跑？", "拖拖在趕下班。請嘗試重新整理您的耐心。"],
  [
    "為什麼要先拜拜？",
    "特別場的虛構驗證。建議您先休息一下，神明可能也需要休息。",
  ],
  ["可以改善系統嗎？", "本公司正在努力研究如何避免改善使用者體驗。"],
];
export function Lobby({
  menu,
  start,
  open,
}: {
  menu: string;
  start: (i: number, event?: number) => void;
  open: (s: string) => void;
}) {
  const [q, ask] = useState(-1);
  if (menu === "遊戲回饋")
    return (
      <>
        <b>本公司歡迎您的抱怨，但不保證會改善。</b>
        <p>這是一款公開測試中的互動遊戲，歡迎提供實際遊玩心得與問題回報。</p>
        <p>
          結算後可選填本機回饋，資料只保留在你的裝置。若想讓開發者看到，請自行到
          GitHub Issues 留言。公開留言需登入 GitHub，請勿提供個人資料。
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
      <div className="menu">
        <b>拖延售票・已讀客服　／　虛構自動回覆</b>
        {service.map(([s], i) => (
          <button key={s} onClick={() => ask(i)}>
            {s}
          </button>
        ))}
        <div className="reply" role="status">
          <Tardy mood={q < 0 ? "idle" : "tired"} />
          {q < 0 ? "客服目前在線，但心不在。" : "已讀　" + service[q][1]}
        </div>
      </div>
    );
  if (menu === "關於拖延售票")
    return (
      <>
        <p>虛構企業 · 讓等待成為一種藝術。</p>
        <p>
          為提供更差的服務品質，我們持續努力。我們不是不賣票，只是不想賣給你。
        </p>
        {[
          "客服部｜專門已讀不回",
          "資訊部｜負責維持系統不穩定",
          "研發部｜研究如何讓按鈕更難按",
          "財務部｜專門計算不存在的票款",
          "公關部｜為永遠不會改善的問題道歉",
          "宗教事務部｜負責搶票祈福與香火值",
          "使用者體驗部｜專門降低使用者體驗",
        ].map((s) => (
          <p key={s}>{s}</p>
        ))}
        <small>{notice}</small>
      </>
    );
  if (menu === "求神拜佛")
    return (
      <div className="menu">
        <Tardy mood="celebrate" />
        <b>有拜有票特別場　／　60 秒</b>擲筊、選位、添香火、抓拖拖。將力度調到
        40–70% 擲出聖筊，兩次未過可選神明加持。這是遊戲規則。
        <button className="yellow" onClick={() => start(3, 3)}>
          挑戰特別場
        </button>
        <button onClick={() => start(4, 3)}>無限輪迴・單練擲筊</button>
      </div>
    );
  if (menu.startsWith("活動 ")) {
    const i = Number(menu.slice(3));
    return (
      <div className="menu">
        <b>虛構活動・{events[i][0]}</b>
        {events[i][1]}　{events[i][2]}
        <button className="yellow" onClick={() => start(i === 3 ? 3 : 0, i)}>
          {i === 3 ? "有拜有票特別場" : "經典母湯售票"}　60 秒
        </button>
        <button onClick={() => start(1, i)}>正常售票</button>
      </div>
    );
  }
  return null;
}
export const links = [
  "近期受難活動",
  "已讀客服",
  "求神拜佛",
  "個人受難紀錄",
  "遊戲說明",
];
