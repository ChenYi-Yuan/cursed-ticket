import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    ["concert", "course", "rail"].map(async (id, i) => {
      const p = await browser.newPage({
        offline: true,
        viewport: { width: 1440, height: 900 },
      });
      p.setDefaultTimeout(14000);
      const btn = (name) => p.getByRole("button", { name });
      await p.goto(
        new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
      );
      await btn("開始挑戰").click();
      await p.locator(".picker button").nth(i).click();
      const t = Date.now();
      await p.locator(".launch").click();
      await p.locator(".selection").waitFor();
      const seen = [];
      await p.evaluate(() => {
        window.stages = new Set();
        window.lines = [];
        const el = document.querySelector("main");
        window.stages.add(el.dataset.tier);
        new MutationObserver(() => {
          window.stages.add(el.dataset.tier);
          window.lines.push(el.querySelector(".broadcast")?.textContent);
        }).observe(el, { attributes: true });
      });
      await p.locator(".result").waitFor({ timeout: 75000 });
      assert.match(
        await p.locator(".result .broadcast").innerText(),
        /逾時強制登出/,
      );
      const messages = await p.evaluate(() => window.lines.join(" "));
      assert.match(messages, /20 秒/);
      assert.match(messages, /10 秒/);
      console.log("timeout", id, Date.now() - t);
      assert.deepEqual(await p.evaluate(() => [...window.stages]), [
        "0",
        "1",
        "2",
        "3",
      ]);
      assert.match(
        await p.locator(".result").innerText(),
        /工作階段終止・已強制登出/,
      );
      assert.equal(
        await p
          .locator(".receipt")
          .innerText()
          .then((t) => t.includes("SESSION EXPIRED")),
        true,
      );
      assert.match(await p.locator(".grade").innerText(), /ㄦ/);
      assert.match(await p.locator(".stats").innerText(), /0 \/ 5/);
      assert.ok(
        (await p.locator(".result").innerText()).includes(
          ["門票已釋出", "加選資格已失效", "訂位已取消"][i],
        ),
      );
      if (i === 0)
        await p.screenshot({
          path: "artifacts/v1.0.0/13-timeout-result.png",
          fullPage: true,
        });
      const file = p.waitForEvent("download");
      await btn("下載 PNG 證書").click();
      assert.ok((await file).suggestedFilename().endsWith(".png"));
      await p.locator(".result .primary").click();
      assert.equal(await p.locator(".play").getAttribute("data-scene"), id);
      await btn("退出").click();
      await btn("本機受難紀錄").click();
      await p.getByText(/首次逾時紀錄/).click();
      await p
        .getByRole("dialog", { name: "不堪回首" })
        .getByRole("button")
        .click();
      await p.waitForFunction(
        () => JSON.parse(localStorage.ct01collection).regret,
      );
      const record = await p.evaluate(
        () => Object.values(JSON.parse(localStorage.ct01scores))[0],
      );
      assert.equal(record.last.result, "exit");
      assert.equal(record.firstFailure.result, "timeout");
      assert.equal(record.exits, 1);
      assert.equal(record.attempts, 1);
      console.log(id, "retry, exit and regret PASS");
    }),
  );
} finally {
  await browser.close();
}
