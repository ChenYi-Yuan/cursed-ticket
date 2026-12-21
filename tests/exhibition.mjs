import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(9000);
  await p.clock.install({ time: new Date(2026, 11, 22) });
  await p.clock.pauseAt(new Date(2026, 11, 22, 0, 0, 2));
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  const text = await p.title();
  const btn = (name) => p.getByRole("button", { name, exact: true });
  await btn("開始挑戰").tap();
  const music = p.locator(".launchMusic");
  assert.equal(await music.getAttribute("aria-pressed"), "false");
  await music.tap();
  assert.equal(await music.getAttribute("aria-pressed"), "true");
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.ct01options).music),
    true,
  );
  await p.clock.runFor(500);
  await p.screenshot({ path: "artifacts/v1.1.0/music-launch.png" });
  await p.locator(".launch").tap();
  await p.clock.runFor(3200);
  const hide = (hidden) =>
    p.evaluate((hidden) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: hidden,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await hide(true);
  await p.clock.runFor(50);
  const before = await p.locator(".clock strong").innerText();
  assert.match(await p.title(), /滑別頁/);
  await hide(false);
  assert.equal(await p.title(), text);
  await p.clock.fastForward(1800);
  assert.equal(await p.locator(".clock strong").innerText(), before);
  await btn("繼續遊戲").tap();
  await p.clock.runFor(100);
  assert.ok(
    Math.abs(
      Number(before) - Number(await p.locator(".clock strong").innerText()),
    ) < 0.4,
  );
  assert.match(await p.locator(".broadcast").innerText(), /攻略/);
  await p.clock.fastForward(45100);
  await p.clock.runFor(100);
  assert.equal(await p.locator(".hud.sprint").count(), 1);
  await p.screenshot({ path: "artifacts/v1.1.0/sprint.png" });
  assert.deepEqual(errors, []);
  console.log("Launch music, simulated page visibility, clock and sprint PASS");
} finally {
  await browser.close();
}
