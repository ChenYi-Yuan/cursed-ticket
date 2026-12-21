import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const url = new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const snap = (name) =>
    p.screenshot({ path: "artifacts/v1.1.0/" + name + ".png" });
  p.setDefaultTimeout(5000);
  await p.clock.install({ time: new Date(2026, 0, 1) });
  await p.clock.pauseAt(new Date(2026, 0, 1, 0, 0, 2));
  await p.goto(url);
  await p.locator(".boot").waitFor();
  for (const [ms, name] of [
    [270, "01-opening-system"],
    [800, "02-opening-tardy"],
    [1290, "03-opening-brand-stamp"],
  ]) {
    await p.evaluate(
      (t) =>
        document
          .querySelector(".boot")
          .getAnimations({ subtree: true })
          .forEach((a) => {
            a.pause();
            a.currentTime = t;
          }),
      ms,
    );
    await snap(name);
  }
  await p.clock.fastForward(1800);
  assert.equal(await p.locator(".boot").count(), 0);
  await p.reload();
  await p.locator("footer").waitFor();
  assert.equal(await p.locator(".boot").count(), 0);
  for (const method of ["escape", "button", "start"]) {
    await p.evaluate(() => sessionStorage.clear());
    await p.reload();
    await p.locator(".boot").waitFor();
    if (method === "escape") await p.keyboard.press("Escape");
    else
      await p
        .getByRole("button", {
          name: method === "button" ? /跳過動畫/ : "開始挑戰",
        })
        .click();
    assert.equal(await p.locator(".boot").count(), 0);
  }
  await p.evaluate(() =>
    document
      .querySelector(".tear")
      .getAnimations({ subtree: true })
      .forEach((a) => {
        a.pause();
        a.currentTime = 135;
      }),
  );
  await snap("06-ticket-transition");
  await p.evaluate(() => document.getAnimations().forEach((a) => a.cancel()));
  await p.locator(".launch").click();
  await p.clock.runFor(3100);
  assert.equal(await p.locator(".seats").count(), 1);
  assert.ok(parseFloat(await p.locator(".clock strong").textContent()) > 59);
  await p.getByRole("button", { name: "退出" }).click();
  await p.evaluate(() => sessionStorage.clear());
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.reload();
  await p.locator(".reduced").waitFor();
  assert.equal(await p.locator(".boot").count(), 0);
  await snap("15-reduced-motion");
  assert.deepEqual(errors, []);
  const q = await browser.newPage({ offline: true });
  await q.addInitScript(() => {
    window.framesMs = [];
    window.longTasks = [];
    new PerformanceObserver((e) =>
      window.longTasks.push(...e.getEntries().map((a) => a.duration)),
    ).observe({ type: "longtask" });
    let prev;
    function measure(t) {
      if (prev) window.framesMs.push(t - prev);
      prev = t;
      if (window.framesMs.length < 120) requestAnimationFrame(measure);
    }
    requestAnimationFrame(measure);
  });
  await q.goto(url);
  await q.locator(".boot").waitFor();
  await q.locator(".boot").waitFor({ state: "detached" });
  await q.waitForFunction(() => window.framesMs.length === 120);
  console.log(
    "Chrome boot sample",
    await q.evaluate(() => {
      const avg = window.framesMs.reduce((a, b) => a + b) / 120;
      return {
        avg,
        fps: 1000 / avg,
        over25: window.framesMs.filter((n) => n > 25).length,
        long: window.longTasks,
      };
    }),
  );
  for (let i = 0; i < 10; i++) {
    await q.getByRole("button", { name: "音量與設定" }).click();
    await q.getByRole("button", { name: "返回" }).click();
  }
  assert.equal(await q.locator("dialog").count(), 0);
  console.log("motion PASS");
} finally {
  await browser.close();
}
