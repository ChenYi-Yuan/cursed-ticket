import { createServer } from "vite";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const site = await createServer({
  server: { host: "127.0.0.1", port: 0, open: false },
});
await site.listen();
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 720 } });
  await p.goto("http://127.0.0.1:" + site.httpServer.address().port + "/");
  const distinct = await p.evaluate(async () => {
    const { roles, portrait } = await import("/src/roles.ts");
    const { grades } = await import("/src/game.ts");
    document.body.replaceChildren();
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 720;
    document.body.append(c);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff8e7";
    ctx.fillRect(0, 0, 1080, 720);
    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, 1080, 76);
    ctx.fillStyle = "#f5de43";
    ctx.font = "900 32px Arial";
    ctx.fillText("一位難求　／　拖拖的搶位圖鑑", 32, 50);
    ctx.textAlign = "right";
    ctx.font = "bold 20px monospace";
    ctx.fillText("CURSED TICKET   ✦   ROLE GUIDE", 1048, 47);
    const unique = new Set();
    Object.entries(roles).forEach(([key, [name, quote, seat]], i) => {
      const x = 180 + (i % 3) * 360,
        y = 98 + Math.floor(i / 3) * 306;
      ctx.save();
      ctx.translate(x - 100, y + 30);
      portrait(ctx, key);
      ctx.restore();
      unique.add(ctx.getImageData(x - 100, y + 30, 200, 160).data.join());
      ctx.textAlign = "center";
      ctx.fillStyle = "#b52a25";
      ctx.font = "900 18px Arial";
      ctx.fillText(
        i === 5
          ? "無限模式"
          : i === 4
            ? "限時挑戰逾時"
            : (i === 0 ? "" : "≥ " + grades[i - 1][0] / 1000 + " 秒，") +
              (i === 3 ? "未滿 60 秒" : "未滿 " + grades[i][0] / 1000 + " 秒"),
        x,
        y + 20,
      );
      ctx.fillStyle = "#f5de43";
      ctx.fillRect(x - 118, y + 218, 236, 15);
      ctx.fillStyle = "#171717";
      ctx.font = "900 21px Arial";
      ctx.fillText(key + "　" + name, x, y + 229, 328);
      ctx.font = "bold 18px Arial";
      ctx.fillText(seat, x, y + 261, 318);
    });
    return unique.size;
  });
  assert.equal(distinct, 6);
  await p
    .locator("canvas")
    .screenshot({ path: "artifacts/v1.1.0/role-sheet.png" });
} finally {
  await browser.close();
  await site.close();
}
