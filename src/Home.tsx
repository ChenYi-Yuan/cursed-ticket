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
export function Ticket() {
  return (
    <div className="art">
      <svg
        viewBox="0 0 510 560"
        role="img"
        aria-label="一鍵難求CURSED TICKET • THE WORST TICKETING EXPERIENCE • 60 SECONDS CHALLENGE"
      >
        <defs>
          <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.25" />
          </pattern>
          <path
            id="stub"
            d="M65 24H445V420a19 19 0 0 0 0 38V535H65V458a19 19 0 0 0 0-38Z"
          />
          <path
            id="spark"
            d="M0 -32Q3 -4 25 0Q3 4 0 32Q-3 4 -25 0Q-3 -4 0 -32"
          />
        </defs>
        <g stroke="#121212" strokeWidth="5" strokeLinejoin="round">
          <use href="#stub" transform="translate(10 10)" />
          <use href="#stub" fill="#f5de43" />
          <path d="M85 77H425M85 383H425" strokeWidth="3" />
          <path d="M91 439H419" strokeDasharray="10 7" strokeWidth="3" />
          <path
            fill="url(#dots)"
            stroke="none"
            d="M66 185l200 70L66 374zm377 188L270 292l173-168z"
          />
          <g fill="none" strokeWidth="12" strokeLinecap="round">
            <path d="M193 229Q137 192 130 271M323 244Q404 257 385 197M243 289Q256 353 159 335M303 290Q320 303 349 344" />
          </g>
          <g fill="white">
            <path d="M114 253l37 4-3 14q19 22-1 28-8 18-22 12-23 1-24-18-11-19 13-29zM367 217l37-6-2-11q22-18 9-36-1-14-19-13-23-11-27 13-22 12 1 40z" />
            <path
              d="M115 266l32 5m-34 18q2-17 20-15l12 14m220-87 37-5m-32-28q28-3 22 17m-11-34-3 13m18-10-4 13"
              fill="none"
              strokeWidth="3"
            />
            <path
              d="M174 313l-4 41-47-12q-30-22-2-54 17-16 29 16zM330 315l28-14q41-26 54 17 4 14-3 16l-68 34-24-37z"
              fill="#ff5349"
            />
            <path d="M115 325l56 21-2 11-55-20zM332 360l79-39 3 12-76 38zM139 298l-13 12m22-5-12 11m223-10 9 12m-20-6 9 12" />
          </g>
          <path d="M171 200l38 9-1-33 34 24 15-38 16 33 40-33-5 43 40-13-16 37 33 2-27 24 26 21-40 3 11 31-43-14-12 32-24-26-29 27-3-31-44 16 17-33-42 3 28-31-31-16 35-8Z" />
          <path
            fill="white"
            d="M201 218l55 17q-48 48-55-17M265 235l51-30q0 70-51 30M210 265q46 12 106-20-36 91-106 20Z"
          />
          <path
            strokeWidth="3"
            d="M232 266l7 23m14-23 7 29m16-36 5 32m10-38 6 24"
          />
          <g strokeWidth="4">
            <use href="#spark" x="141" y="174" />
            <use href="#spark" x="392" y="271" />
            <path d="M41 193l-35-14m40-4-25-29m32 12-10-29M470 361l34 9m-38 9 26 23" />
          </g>
        </g>
        <g
          textAnchor="middle"
          fontFamily="Arial Black,Arial,sans-serif"
          fontWeight="1000"
        >
          <text
            x="255"
            y="63"
            fontSize="36"
            letterSpacing="-1"
            textLength="318"
            lengthAdjust="spacingAndGlyphs"
          >
            CURSED TICKET
          </text>
          <text
            x="242"
            y="159"
            fontSize="73"
            stroke="black"
            strokeWidth="4"
            letterSpacing="-2" strokeOpacity="0"
          >
            一鍵難求
          </text>
          <text
            x="255"
            y="412"
            fontSize="15"
            textLength="305"
            lengthAdjust="spacingAndGlyphs"
          >
            TARDY TICKET • 拖延售票有限公司
          </text>
          {Array.from({ length: 86 }, (_, i) => (
            <rect
              key={i}
              x={85 + i * 3.94}
              y="458"
              width={[1, 3, 1.6, 2, 3.5, 1, 2][i % 7]}
              height="42"
            />
          ))}
          <text x="255" y="521" fontSize="13" letterSpacing="4">
            CT - 0404 - 000060 - TW
          </text>
          <g transform="translate(455 96) rotate(12)">
            <path
              d="M0 -22Q-29 -48 0 -57Q29 -48 0 -22M0 85v26m-6-23-4 18m16-18 4 18"
              stroke="#171717"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M-30 -9L-17 -26H17L30 -9V91H-30Z"
              fill="#ff5349"
              stroke="black"
              strokeWidth="4"
            />
            <path
              d="M-22 -6L-12 -18H12L22 -6V83H-22Z"
              stroke="black"
              strokeWidth="2"
              fill="none"
            />
            <text y="21" fontSize="26">
              保
              <tspan x="0" dy="27">
                庇
              </tspan>
              <tspan x="0" dy="27">
                符
              </tspan>
            </text>
          </g>
          <g transform="translate(61 346) rotate(-20)">
            <path
              d={
                Array.from({ length: 36 }, (_, i) => {
                  const a = (i * Math.PI) / 18,
                    r = i % 2 ? 61 : 73;
                  return (
                    (i ? "L" : "M") + Math.cos(a) * r + " " + Math.sin(a) * r
                  );
                }).join("") + "Z"
              }
              stroke="black"
              strokeWidth="4"
              fill="#ff5349"
            />
            <text y="0" fontSize="53">
              60
            </text>
            <text y="17" fontSize="14">
              SECONDS
            </text>
            <text y="32" fontSize="12">
              CHALLENGE
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
export function Home({
  start,
  open,
}: {
  start: (i: number) => void;
  open: (s: string) => void;
}) {
  return (
    <>
      <section className="hero">
        <div className="copy">
          <span className="tag">⚠　CURSED UI CHALLENGE</span>
          <h1>一鍵難求</h1>
          <div className="english">CURSED TICKET</div>
          <h3>有拜有保庇，有按沒保證。</h3>
          <p>
            你有 <b>60 秒</b> 的時間，
            <br />
            搶到一張根本不存在的票。
          </p>
          <div className="actions">
            <button className="primary" onClick={() => start(0)}>
              開始受苦 <span>➜</span>
            </button>
            <button onClick={() => start(1)}>正常售票</button>
          </div>
          <div className="links">
            <button onClick={() => open("遊戲說明")}>ⓘ　遊戲說明</button>
            <button onClick={() => open("個人受難紀錄")}>
              ▤　個人受難紀錄
            </button>
            <button onClick={() => start(2)}>∞　無限輪迴（練習模式）</button>
          </div>
        </div>
        <Ticket />
      </section>
      <div className="strip">
        <b>⚠　遊戲公告</b>
        <span>本系統已通過零位使用者驗收。</span>
        <i /> <span>為提供更差的服務品質，我們持續努力。</span>
        <i />
      </div>
      <footer>
        <span>{notice}</span>
        <strong>DESIGNED TO ANNOY YOU.　v0.1.0</strong>
      </footer>
    </>
  );
}
