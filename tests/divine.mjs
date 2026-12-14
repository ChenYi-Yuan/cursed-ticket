import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const live = process.env.CT_PAGES === "1";
const url = live
  ? "https://chenyi-yuan.github.io/cursed-ticket/"
  : new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href;
await Promise.all(
  (live ? ["chrome"] : ["chrome", "msedge"]).map(async (channel) => {
    const b = await chromium.launch({ channel });
    try {
      const p = await b.newPage({
          offline: !live,
          hasTouch: true,
          viewport: { width: 390, height: 844 },
        }),
        sel = (s) => p.locator(s),
        btn = (name) => p.getByRole("button", { name }),
        wait = (n) => p.waitForTimeout(n);
      const errors = [];
      p.on("pageerror", (e) => {
        errors.push(e);
        console.error(e);
      });
      p.setDefaultTimeout(8000);
      const response = await p.goto(url);
      if (live) {
        assert.equal(response.status(), 200);
        await p
          .getByText(/Public Preview/)
          .first()
          .waitFor();
      }
      await btn("有拜有票特別場").tap();
      await sel(".ritual").waitFor();
      for (const [width, height] of [
        [844, 390],
        [1920, 1080],
        [1440, 900],
        [1280, 720],
        [768, 1024],
        [390, 844],
      ]) {
        await p.setViewportSize({ width, height });
        await wait(80);
        const r = await sel(".ritual").boundingBox(),
          hud = await sel(".hud").boundingBox();
        assert.ok(
          r.width > 200 &&
            r.y >= hud.y + hud.height &&
            r.x >= 0 &&
            r.x + r.width <= width,
        );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      await btn(/^擲筊$/).tap();
      await p.getByText(/笑筊・/).waitFor();
      await btn(/^擲筊$/).tap();
      await btn(/神明加持/).waitFor();
      await btn(/神明加持/).tap();
      await sel(".seats").waitFor();
      const seat = sel(".seats .yellow")
        .filter({ hasText: /▰\s*2\D/ })
        .first();
      for (let i = 0; i < 3; i++) await seat.tap();
      const pump = btn("發電添香火");
      await pump.waitFor();
      for (let i = 0; i < 15 && (await pump.count()); i++) {
        await pump.tap();
        await wait(70);
      }
      const submit = btn("送出訂單");
      await submit.waitFor();
      for (let i = 0; i < 7 && (await submit.count()); i++) {
        await submit.tap();
        await wait(420);
      }
      await sel(".result").waitFor();
      console.log(channel, "TW", await sel(".stats").innerText());
      assert.ok(await p.getByText(/特別場・加持.*搶票成功/).count());
      await btn("返回首頁").tap();
      await p.setViewportSize({ width: 1440, height: 900 });
      await btn(/有拜有票音樂祭/).click();
      await sel("dialog .menu .yellow").click();
      await sel(".ritual").waitFor();
      if (channel === "chrome")
        await p.screenshot({
          path: "artifacts/v0.2.0/09-divine-verification.png",
        });
      const r = await sel(".ritual").boundingBox();
      await p.mouse.move(r.x + r.width / 2, r.y + r.height * 0.8);
      await p.mouse.down();
      await p.mouse.move(r.x + r.width * 0.7, r.y + r.height * 0.3, {
        steps: 8,
      });
      await p.mouse.up();
      await sel(".seats").waitFor();
      await btn("退出").click();
      await btn("求神拜佛").click();
      await btn("單練擲筊").click();
      await p.getByLabel("擲筊力度").press("End");
      await p.getByLabel("擲筊力度").press("Home");
      for (let i = 0; i < 5; i++)
        await p.getByLabel("擲筊力度").press("PageUp");
      await btn(/^擲筊$/).press("Enter");
      await sel(".result").waitFor();
      assert.ok(await p.getByText(/擲筊練習.*搶票成功/).count());
      assert.deepEqual(errors, []);
      console.log(channel, "DIVINE PASS");
    } finally {
      await b.close();
    }
  }),
);
