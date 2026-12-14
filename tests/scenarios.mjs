import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { recycleTerms } from "./terms.mjs";
const base = "artifacts/v0.2.1/";
for (const channel of ["chrome", "msedge"]) {
  const browser = await chromium.launch({ channel });
  try {
    const p = await browser.newPage({ hasTouch: true, offline: true });
    const failures = [];
    p.on("pageerror", (e) => failures.push(e));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) failures.push(r.url());
    });
    await p.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.fillText;
      window.printed = [];
      CanvasRenderingContext2D.prototype.fillText = function (...args) {
        if (this.canvas.width === 1080) window.printed.push(args[0]);
        return original.apply(this, args);
      };
    });
    await p.goto(
      new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
    );
    const btn = (name) => p.getByRole("button", { name }),
      wait = (n) => p.waitForTimeout(n);
    for (const [
      id,
      label,
      code,
      place,
      verify,
      pump,
      terms,
      submit,
      cert,
      num,
    ] of [
      [
        "course",
        "開始搶課",
        "CS103",
        "拖延大學選課系統",
        "學分驗證",
        "發電補學分",
        "修課規定",
        "確認加選",
        "選課受難證明書",
        14,
      ],
      [
        "rail",
        "開始搶位",
        "A03",
        "拖延高速鐵道",
        "返鄉驗證",
        "發電催列車",
        "乘車須知",
        "確認訂位",
        "返鄉受難證明書",
        16,
      ],
    ]) {
      const touch = (channel === "chrome") === (id === "course");
      await p.setViewportSize(
        touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      const use = async (l) => (touch ? l.tap() : l.click());
      await use(btn("開始挑戰"));
      await use(btn(label));
      await p.locator(".seats").waitFor();
      assert.ok((await p.locator(".dept").innerText()).includes(place));
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (channel === "chrome")
        await p.screenshot({
          path: base + num + "-" + id + "-scenario.png",
          fullPage: true,
        });
      for (let i = 0; i < 4; i++)
        await use(p.locator("[data-target=" + code + "]"));
      await btn(pump).waitFor();
      assert.ok((await p.locator(".play").innerText()).includes(verify));
      for (let i = 0; i < 16 && (await btn(pump).count()); i++) {
        await use(btn(pump));
        await wait(70);
      }
      const check = p.getByRole("checkbox");
      await check.waitFor();
      assert.ok((await p.locator(".play").innerText()).includes(terms));
      await use(check);
      await recycleTerms(p, { touch });
      await wait(400);
      await use(check);
      await btn(submit).waitFor();
      for (let i = 0; i < 8 && (await btn(submit).count()); i++) {
        await use(btn(submit));
        await wait(440);
      }
      await p.locator(".result").waitFor();
      const data = await p.evaluate(() => ({
        texts: window.printed,
        records: Object.values(JSON.parse(localStorage.ct01scores)),
      }));
      const r = data.records.find((rec) => rec.last.scenarioId === id).last;
      assert.equal(r.seat, code);
      assert.ok(r.won);
      assert.equal(r.tricks, 8);
      assert.ok(
        data.texts.includes(cert) &&
          data.texts.some((t) => t.includes("一位難求") && t.includes("0.2.1")),
      );
      assert.ok(!data.texts.includes("誠意認證"));
      assert.equal(await p.locator("canvas").getAttribute("aria-label"), cert);
      const pending = p.waitForEvent("download");
      await use(btn("下載 PNG"));
      const file = await pending;
      if (channel === "chrome")
        await file.saveAs(base + (num + 1) + "-" + id + "-certificate.png");
      console.log(channel, id, touch ? "touch" : "mouse", r.elapsed, r.tricks);
      await use(btn("返回首頁"));
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
}
