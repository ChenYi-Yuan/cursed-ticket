import { useRef, useEffect, useState } from "react";
import { type Result, type History, sec, rating, joke, modes } from "./game";
const theory = [
  [
    "Affordance｜操作可能性",
    "條款方塊能拖走，核取方塊能勾選，兩者提供不同的操作。",
  ],
  ["Signifier｜操作線索", "回收區的箭頭和指令讓你看出可以往哪拖。"],
  [
    "Fitts’s Law｜費茲定律",
    "目標的大小與距離影響指向時間。座位還會逃跑，無法視為標準費茲定律實驗。",
  ],
  [
    "Hick–Hyman Law｜選擇反應",
    "選項越多，判斷通常越慢。座位狀態又讓你多讀一遍。",
  ],
  ["Mental Model｜心智模型", "按鈕理應等你來點，長腳逃跑打破了這個預期。"],
  [
    "Cognitive Load｜認知負荷",
    "讀條文、清障礙、盯倒數，三件事同時爭奪注意力。",
  ],
  ["Friction Design｜操作摩擦", "驗證本可一次完成，手動發電刻意增加成本。"],
  ["Feedback｜回饋", "電量條和升調音效告訴你，剛才那一下確實有用。"],
];
export function Records({ h }: { h: History }) {
  const a = h[modes[0]]?.best,
    b = h[modes[1]]?.best;
  return (
    <>
      {Object.entries(h).map(([name, v]) => (
        <p key={name}>
          <b>
            {name}　最佳 {v.best !== undefined ? sec(v.best) : "—"} ／ 通關{" "}
            {v.count} 次
          </b>
          <br />
          上次{v.last.won ? "成功" : "逾時"}・{sec(v.last.elapsed)}・
          {v.last.times.length}/4 關・有效 {v.last.valid} ／ 無效{" "}
          {v.last.invalid}
        </p>
      ))}
      {a !== undefined && b !== undefined && (
        <p>
          個人最佳差距 {sec(Math.abs(a - b))}（{a > b ? "正常" : "母湯"}
          模式較快）
          <br />
          僅供個人回顧，並非科學實驗。
        </p>
      )}
    </>
  );
}
export function ResultView({
  r,
  h,
  retry,
  home,
}: {
  r: Result;
  h: History;
  retry: () => void;
  home: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [status, set] = useState("");
  const [grade, title] = rating(r),
    text =
      "《一鍵難求》" +
      r.name +
      "｜" +
      sec(r.elapsed) +
      "，" +
      (r.won
        ? "終於搶到一張不存在的票。你有辦法比我快嗎？"
        : "只完成 " + r.times.length + " 關，換你試試！");
  const rows = [
    [r.won ? "通關時間" : "挑戰時間", sec(r.elapsed)],
    ["完成關卡", r.times.length + " / 4"],
    ["點擊次數", r.clicks],
    ["系統刁難", r.tricks],
    ["有效操作", r.valid],
    ["無效操作", r.invalid],
  ];
  useEffect(() => {
    const c = canvas.current!.getContext("2d")!;
    c.fillStyle = "#171717";
    c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = "#f5de43";
    c.fillRect(45, 45, 990, 1260);
    function label(
      s: string,
      x: number,
      y: number,
      size: number,
      color = "#171717",
      max = 900,
    ) {
      c.fillStyle = color;
      c.font = "900 " + size + "px Arial, sans-serif";
      c.fillText(s, x, y, max);
    }
    label("搶票受難證明書   /   拖延售票有限公司", 95, 139, 44);
    label("一鍵難求", 87, 289, 130);
    label("CURSED TICKET   /   " + r.name, 95, 345, 32);
    c.save();
    c.translate(800, 284);
    c.rotate(-0.15);
    c.strokeStyle = "#d32b20";
    c.lineWidth = 13;
    c.strokeRect(-130, -99, 282, 146);
    label(grade, -109, 10, 102, "#d32b20", 239);
    label("受難認證", -78, 92, 41, "#d32b20");
    c.restore();
    label(
      (r.won ? "搶票成功" : "挑戰逾時") + "   /   " + title,
      95,
      426,
      48,
      undefined,
      570,
    );
    c.fillRect(95, 462, 890, 8);
    rows.forEach(([k, v], i) => {
      const x = 98 + (i % 2) * 470,
        y = 537 + Math.floor(i / 2) * 142;
      label(String(k), x, y, 34);
      label(String(v), x, y + 67, 61);
    });
    label(joke(r), 95, 976, 43);
    c.lineWidth = 6;
    c.setLineDash([22, 13]);
    c.strokeStyle = "black";
    c.beginPath();
    c.moveTo(45, 1036);
    c.lineTo(1035, 1036);
    c.stroke();
    for (let i = 0; i < 100; i++)
      c.fillRect(95 + 9 * i, 1092, 1 + ((i * 7) % 8), 89);
    label(
      "v0.1.0  /  預定網址（尚未上線） chenyi-yuan.github.io/cursed-ticket/",
      95,
      1254,
      28,
    );
  }, [r]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("已複製挑戰文案");
    } catch {
      set(text);
    }
  }
  return (
    <main className="result panel">
      <div>
        <span className="tag">
          {r.name} ／ {r.won ? "搶票成功" : "時間耗盡"}
        </span>
        <h2>{r.won ? "恭喜！你搶到了一張寂寞。" : "歹勢，下輩子再來。"}</h2>
        <strong className="grade">
          {grade}　{title}
        </strong>
        <p>{joke(r)}</p>
        <div className="stats">
          {rows.map(([k, v]) => (
            <div key={k}>
              {k}
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p>
          個人最佳　{h[r.name]?.best !== undefined ? sec(h[r.name].best!) : "—"}
        </p>
        <div className="actions">
          <button className="primary" onClick={retry}>
            我就不信邪。
          </button>
          <button onClick={home}>返回首頁</button>
        </div>
      </div>
      <div>
        <canvas
          ref={canvas}
          width="1080"
          height="1350"
          aria-label="搶票受難證明書"
        />
        <div className="actions">
          <button
            className="yellow"
            onClick={() => {
              const a = document.createElement("a");
              a.download = "Cursed-Ticket.png";
              a.href = canvas.current!.toDataURL();
              a.click();
            }}
          >
            下載 PNG
          </button>
          <button onClick={copy}>複製挑戰文案</button>
        </div>
        <small role="status">{status}</small>
      </div>
      <div className="wide">
        <p>拖延售票，祝您搶票失敗。</p>
        <details>
          <summary>各關用時與個人比較</summary>
          {r.times.map((t, i) => (
            <b key={i}>
              第 {i + 1} 關 {sec(t)}　
            </b>
          ))}
          <Records h={h} />
        </details>
        <details>
          <summary>為什麼這個網站這麼難用？</summary>
          <div className="theory">
            {theory.map(([key, t]) => (
              <article key={key}>
                <b>{key}</b>
                <br />
                {t}
              </article>
            ))}
          </div>
          <p>HCI 原則的遊戲化展示。耐心評級僅供娛樂，無心理測驗意義。</p>
        </details>
      </div>
    </main>
  );
}
