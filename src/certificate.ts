import { scenarios } from "./scenarios";
import { type Result, rating, joke, events } from "./game";
export function certificateText(r: Result, attempts: number) {
  const title =
    attempts >= 5
      ? "本公司資深受害者"
      : r.casts && r.times.length
        ? scenarios[r.scenarioId].badge
        : r.won && r.mode !== 1
          ? "職業按鈕捕手"
          : r.mode === 0 && r.times.length >= 3
            ? "條文鑑識員"
            : r.mode === 0 && r.times.length >= 2
              ? scenarios[r.scenarioId].energy + "專業工程師"
              : "拖延售票・遊戲認證";
  const line =
    r.mode === 4
      ? "經虛構神明驗證，具備合格信仰值。"
      : r.won
        ? "茲證明該名玩家，在拖延售票有限公司的百般刁難之下，仍" +
          scenarios[r.scenarioId].share
        : "茲證明該名玩家，已完整體驗本公司的優質拖延服務。";
  return [
    title,
    line,
    r.won && r.elapsed > 57000 && r.mode !== 2 && r.mode !== 4
      ? "人類最後希望。"
      : joke(r),
  ];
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
    [title, line, quote] = certificateText(r, attempts);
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
    c.font = "900 " + size + "px Arial,sans-serif";
    c.fillStyle = color;
    c.fillText(s, x, y, max);
  }
  box(0, 0, 1080, 1350);
  box(28, 28, 1024, 1294, yellow);
  box(56, 56, 968, 1238);
  box(63, 63, 954, 1224, paper);
  box(63, 63, 954, 210, yellow);
  text("一位難求　／　CURSED TICKET　　v" + r.version, 96, 118, 36);
  text(scene.certificate, 90, 211, 86);
  text("Cursed Ticket · Certificate of Suffering", 98, 254, 31);
  c.save();
  c.translate(888, 170);
  c.rotate(-0.18);
  box(-90, -56, 180, 112);
  box(-82, -48, 164, 96, yellow);
  for (const i of [-1, 1]) {
    box(i * 35 - 19, -19, 38, 9);
    box(i * 35 - 7, -14, 14, 14);
    box(i * 48, 55, 10, 24);
    box(i * 48, 72, 24, 10);
    box(i * 96 - 13, -2, 26, 9);
  }
  box(-15, 19, 36, 7);
  text("ERROR", 27, 41, 18, 50, red);
  c.restore();
  text("拖延售票有限公司　／　" + r.name, 95, 341, 39);
  text(
    scene.title +
      " ／ " +
      (r.scenarioId === "concert" ? events[r.event][0] : scene.place),
    95,
    399,
    38,
  );
  box(95, 427, 890, 5);
  text(line.slice(0, 22), 95, 490, 36);
  text(line.slice(22), 95, 536, 36);
  rows.forEach(([k, v], i) => {
    const x = 95 + (i % 3) * 301,
      y = 612 + Math.floor(i / 3) * 130;
    text(String(k), x, y, 30);
    text(String(v), x, y + 62, 55, 280);
  });
  box(95, 847, 890, 5);
  text(name, 94, 924, 53, 555);
  text(title, 95, 982, 37, 540, red);
  text(quote, 95, 1041, 35, 560);
  c.save();
  c.translate(809, 954);
  c.rotate(-0.13);
  c.strokeStyle = red;
  c.lineWidth = 10;
  c.strokeRect(-144, -78, 299, 164);
  text(grade, -102, 25, 110, 221, red);
  text("受難資格審核通過", -119, 66, 26, 254, red);
  c.restore();
  c.fillStyle = ink;
  for (let i = 0; i < 36; i++) c.fillRect(65 + i * 27, 1089, 15, 5);
  for (let i = 0; i < 113; i++) box(91 + 8 * i, 1126, 1 + ((i * 5) % 7), 70);
  if (r.earned.length) {
    c.strokeStyle = red;
    c.lineWidth = 5;
    c.strokeRect(784, 1209, 198, 60);
    text("誠意認證", 801, 1254, 41, 164, red);
  }
  text("虛構遊戲戰績　／　耐心值評級不是心理測驗。", 95, 1254, 31, 660);
}
