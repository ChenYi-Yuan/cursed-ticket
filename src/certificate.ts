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
    joke(r),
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
  text(title, 95, 982, 37, 540, red);
  text(quote, 95, 1041, 35, 560);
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
  for (let i = 0; i < 113; i++) box(91 + 8 * i, 1126, 1 + ((i * 5) % 7), 70);
  if (sincere(r)) {
    c.strokeStyle = red;
    c.lineWidth = 5;
    c.strokeRect(784, 1209, 198, 60);
    text("誠意認證", 801, 1254, 41, 164, red);
  }
  text("互動展演紀念　／　遊戲戰績，無法兌換票券。", 95, 1254, 31, 660);
}
