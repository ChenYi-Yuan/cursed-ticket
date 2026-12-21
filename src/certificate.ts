import {
  allocation,
  roles,
  stamped,
  victim,
  portrait,
  type Rank,
} from "./roles";
import { scenarios } from "./scenarios";
import { type Result, rating, joke, sincere, events } from "./game";
export function certificateText(r: Result, attempts: number) {
  const scene = scenarios[r.scenarioId];
  return [
    attempts >= 5 ? "資深受難者" : "拖延售票・五力檢定",
    r.won
      ? scene.success +
        (r.remainingTime === null
          ? "五力挑戰完成。"
          : "闖完五關，還剩 " + (r.remainingTime / 1000).toFixed(2) + " 秒。")
      : "工作階段終止・已強制登出。" + scene.fail,
    r.scenarioId === "concert" && r.result !== "exit"
      ? roles[rating(r)[0] as Rank][1]
      : joke(r),
  ];
}
// An event timeline, not a biometric reading. Use scored time so each penalty occupies its own interval.
export function drawTrace(c: CanvasRenderingContext2D, r: Result) {
  const span =
    r.mode === 1 ? Math.max(1, r.elapsed) : Math.max(60000, r.elapsed);
  const x = (ms: number) => 96 + Math.min(1, ms / span) * 680;
  c.save();
  c.strokeStyle = "#ac9460";
  c.lineWidth = 1.5;
  for (let i = 0; i <= 6; i++) {
    const at = 96 + (i * 680) / 6;
    c.beginPath();
    c.moveTo(at, 1140);
    c.lineTo(at, 1196);
    c.stroke();
  }
  c.strokeStyle = "#00633b";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(96, 1190);
  let t = 0;
  r.times.forEach((duration, i) => {
    t += duration;
    c.lineTo(x(t), 1190 - i * 8);
    c.lineTo(x(t), 1182 - i * 8);
  });
  c.lineTo(x(r.elapsed), 1190 - r.times.length * 8);
  c.stroke();
  c.strokeStyle = "#c51d19";
  for (const ms of r.penalties) {
    const a = x(ms);
    c.beginPath();
    c.moveTo(a, 1189);
    c.lineTo(a + 5, 1138);
    c.lineTo(a + 11, 1192);
    c.stroke();
  }
  if (r.faultAt !== null) {
    const a = x(r.faultAt);
    c.fillStyle = "#171717";
    c.fillRect(a - 2, 1136, 4, 59);
    c.font = "bold 22px monospace";
    c.textAlign = "center";
    c.fillText("503", Math.max(116, a - 25), 1155);
  }
  c.restore();
}
export function paint(
  el: HTMLCanvasElement,
  r: Result,
  rows: (string | number)[][],
  attempts: number,
) {
  const c = el.getContext("2d")!,
    ink = "#171717",
    red = "#b52a25",
    paper = "#f3e6c3",
    scene = scenarios[r.scenarioId],
    yellow = scene.color;
  const [grade, name] = rating(r),
    [, line, quote] = certificateText(r, attempts);
  const box = (x: number, y: number, w: number, h: number, color = ink) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    max = 875,
    color = ink,
  ) {
    c.font = "900 " + size + "px 'Microsoft JhengHei','PingFang TC',sans-serif";
    c.fillStyle = color;
    c.fillText(s, x, y, max);
  }
  box(0, 0, 1080, 1350);
  box(28, 28, 1024, 1294, yellow);
  box(56, 56, 968, 1238);
  box(63, 63, 954, 1224, paper);
  for (let i = 0; i < 8700; i++)
    box(65 + ((i * 317) % 949), 65 + ((i * 137) % 1218), 2, 1, "#9759131a");
  box(63, 63, 954, 210, yellow);
  text("一位難求　／　CURSED TICKET　　v" + r.version, 96, 118, 36);
  text(scene.certificate, 90, 211, 86);
  text("Cursed Ticket · Certificate of Suffering", 98, 254, 31);
  c.save();
  c.translate(782, 96);
  c.rotate(-0.08);
  c.scale(1.05, 1.05);
  portrait(c, grade as Rank);
  c.restore();
  text("拖延售票有限公司　／　展演紀念・" + r.name, 95, 341, 39);
  text(
    scene.title +
      " ／ " +
      (r.scenarioId === "concert" ? events[r.event][0] : scene.place),
    95,
    399,
    38,
  );
  box(95, 427, 890, 5);
  const split = line.indexOf("。") + 1;
  text(line.slice(0, split), 95, 490, 36);
  text(line.slice(split), 95, 536, 36);
  rows.forEach(([k, v], i) => {
    const x = 95 + (i % 3) * 301,
      y = 612 + Math.floor(i / 3) * 130;
    text(String(k), x, y, 30);
    text(String(v), x, y + 62, 55, 280);
  });
  box(95, 847, 890, 5);
  text(name, 94, 924, 53, 555);
  text(allocation(grade as Rank, r.scenarioId), 95, 979, 32, 560, red);
  const half = quote.length > 19 ? Math.ceil(quote.length / 2) : quote.length;
  text(quote.slice(0, half), 95, 1026, 28, 560);
  text(quote.slice(half), 95, 1063, 28, 560);
  text(
    (r.mode ? "本局" : "60 秒") +
      "血壓圖　綠線推進・紅峰罰時　／　罰時 " +
      r.penalty / 1000 +
      " 秒　踩雷 " +
      r.mistakes +
      " 次",
    95,
    1123,
    26,
    885,
  );
  drawTrace(c, r);
  c.save();
  c.translate(809, 954);
  c.rotate(-0.13);
  c.strokeStyle = red;
  c.lineWidth = 10;
  c.translate(0, 12);
  c.strokeRect(-111, -103, 222, 206);
  c.lineWidth = 3;
  c.strokeRect(-99, -91, 198, 182);
  c.textAlign = "center";
  text(grade, 0, 52, 146, 172, red);
  c.restore();
  c.fillStyle = ink;
  for (let i = 0; i < 36; i++) c.fillRect(65 + i * 27, 1089, 15, 5);
  for (let i = 0; i < 32; i++) box(796 + 6 * i, 1140, 1 + ((i * 3) % 5), 54);
  if (sincere(r)) {
    c.strokeStyle = red;
    c.lineWidth = 5;
    c.strokeRect(784, 1209, 198, 60);
    text("誠意認證", 801, 1254, 41, 164, red);
  }
  if (stamped(r.mistakes)) {
    c.strokeStyle = red;
    c.lineWidth = 5;
    c.strokeRect(94, 1209, 650, 60);
    text(victim, 106, 1251, 34, 620, red);
  } else text("互動展演紀念　／　遊戲戰績，無法兌換票券。", 95, 1254, 31, 660);
}
