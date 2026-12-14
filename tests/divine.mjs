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
      p.setDefaultTimeout(15000);
      const response = await p.goto(url);
      if (live) {
        assert.equal(response.status(), 200);
        await p
          .getByText(/Public Preview/)
          .first()
          .waitFor();
      }
      await btn("有拜有票特別場").tap();
      await btn("開始搶票").tap();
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
      const snap = async (n) => {
        if (channel === "chrome")
          await p.screenshot({
            path: "artifacts/v0.2.1/" + n + ".png",
            fullPage: true,
          });
      };
      const cast = btn(/^擲筊$/),
        slider = p.getByLabel("擲筊力度");
      assert.doesNotMatch(await sel(".play").innerText(), /40.70|加持/);
      assert.equal(
        await slider.evaluate(
          (el) =>
            getComputedStyle(el, "::-webkit-slider-runnable-track")
              .backgroundImage,
        ),
        "none",
      );
      await snap("09-hidden-power-slider");
      const seal = sel(".seal");
      for (let i = 1; i <= 5; i++) {
        await seal.tap();
        if (i === 3) await p.getByText("神明感受到你的誠意了。").waitFor();
      }
      await p.getByText("心誠則靈", { exact: true }).waitFor();
      await p.getByText("神明看見了你的誠意，但售票系統沒有。").waitFor();
      await snap("11-secret-achievement");
      assert.equal(
        await p.evaluate(() =>
          JSON.parse(localStorage.ct01badges).includes("stamp"),
        ),
        true,
      );
      await slider.press("Home");
      for (let i = 1; i <= 8; i++) {
        await cast.tap();
        assert.ok((await cast.isDisabled()) && (await slider.isDisabled()));
        if (i === 1) {
          await btn(/^暫停$/).click();
          await wait(1250);
          assert.ok(await cast.isDisabled());
          await btn("繼續遊戲").click();
        }
        await p.getByText(/笑筊・誠意不足/).waitFor();
        if (i === 5) await p.getByText(/誠意可嘉/).waitFor();
        if (i === 8) await p.getByText(/光有誠意/).waitFor();
      }
      await slider.press("End");
      await cast.tap();
      await p.getByText(/陰筊・誠意太重/).waitFor();
      let lo = 15,
        hi = 85;
      for (let i = 0; i < 5; i++) {
        const power = Math.floor((lo + hi) / 2);
        await slider.fill(String(power));
        await cast.tap();
        await p.waitForFunction(
          () =>
            document.querySelector(".splash") ||
            document.querySelector(".seats") ||
            document.querySelector(".divine input:enabled"),
        );
        if (!(await slider.count())) break;
        if ((await sel(".divine").innerText()).includes("不足")) lo = power + 6;
        else hi = power - 6;
      }
      await sel(".seats").waitFor();
      const seat = sel(".seats .yellow")
        .filter({ hasText: /▰\s*A03/ })
        .first();
      for (let i = 0; i < 4; i++) await seat.tap();
      const pump = btn("發電添香火");
      await pump.waitFor();
      for (let i = 0; i < 15 && (await pump.count()); i++) {
        await pump.tap();
        await wait(70);
      }
      const submit = btn("確認購票");
      await submit.waitFor();
      for (let i = 0; i < 7 && (await submit.count()); i++) {
        await submit.tap();
        await wait(420);
      }
      await sel(".result").waitFor();
      console.log(channel, "TW", await sel(".stats").innerText());
      assert.ok(await p.getByText(/特別場.*搶票成功/).count());
      assert.equal(await sel(".certified").count(), 1);
      const download = p.waitForEvent("download");
      await btn("下載 PNG").tap();
      const file = await download;
      if (channel === "chrome")
        await file.saveAs("artifacts/v0.2.1/12-sincerity-certificate.png");
      await btn("返回首頁").tap();
      await p.setViewportSize({ width: 1440, height: 900 });
      await btn(/有拜有票音樂祭/).click();
      await sel("dialog .menu .yellow").click();
      await sel(".ritual").waitFor();
      if (channel === "chrome")
        await p.screenshot({
          path: "artifacts/v0.2.1/10-sincerity-background.png",
        });
      const r = await sel(".ritual").boundingBox();
      await p.mouse.move(r.x + r.width / 2, r.y + r.height * 0.8);
      await p.mouse.down();
      await p.mouse.move(r.x + r.width * 0.7, r.y + r.height * 0.3, {
        steps: 8,
      });
      await p.mouse.up();
      await p.waitForFunction(
        () =>
          document.querySelector(".seats") ||
          document.querySelector(".splash") ||
          document
            .querySelector(".ritual small")
            ?.textContent.includes("已擲 1"),
      );
      assert.equal(await sel(".blessing").count(), 0);
      await btn("退出").click();
      // Reproducible boundary and exact-hit trials only, separate from captured runs.
      await p.evaluate(() => {
        Math.random = () => 0.5;
      });
      await btn("求神拜佛").click();
      await btn("單練擲筊").click();
      await p.getByLabel("擲筊力度").press("End");
      await p.getByLabel("擲筊力度").press("Home");
      for (let i = 0; i < 5; i++)
        await p.getByLabel("擲筊力度").press("PageUp");
      await btn(/^擲筊$/).press("Enter");
      await sel(".result").waitFor();
      assert.equal(await sel(".certified").count(), 1);
      await p.getByText(/Perfect Sincerity/).waitFor();
      assert.deepEqual(
        await p.evaluate(() => JSON.parse(localStorage.ct01badges)),
        ["stamp", "exact"],
      );
      await btn(/我就不信邪/).click();
      await slider.fill("45");
      await cast.click();
      await sel(".result").waitFor();
      assert.equal(await sel(".certified").count(), 0);
      assert.ok(await p.getByText(/擲筊練習.*擲筊成功/).count());
      assert.deepEqual(errors, []);
      console.log(channel, "DIVINE PASS");
    } finally {
      await b.close();
    }
  }),
);
