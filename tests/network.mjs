import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      offline: true,
      hasTouch: mobile,
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(8000);
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date(2026, 0, 1) });
    await p.clock.pauseAt(new Date(2026, 0, 1, 0, 0, 2));
    await p.addInitScript(() => {
      Math.random = () => 0.1;
    });
    await p.goto(
      new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
    );
    const press = (l) => (mobile ? l.tap() : l.click());
    const button = (name) => p.getByRole("button", { name, exact: true });
    const stall = p.locator(".networkFog");
    const time = () => p.locator(".clock strong").textContent();
    await press(button("開始挑戰"));
    if (mobile) await press(p.locator(".picker button").nth(1));
    await press(p.locator(".launch"));
    await p.clock.runFor(3100);
    const target = p.locator(
      mobile ? '[data-target="CS001"]' : '[data-target="A03"]',
    );
    for (let i = 0; i < 4; i++) await press(target);
    await stall.waitFor();
    assert.ok(await p.locator("main").evaluate((el) => el.inert));
    assert.ok((await stall.innerText()).includes(mobile ? "教務處" : "門票"));
    if (mobile)
      for (let i = 0; i < 3; i++) await press(p.locator(".networkCard"));
    const frozen = await time();
    await p.clock.runFor(600);
    await p.screenshot({
      path:
        "artifacts/v1.1.0/network-" + (mobile ? "mobile" : "desktop") + ".png",
    });
    await press(button("全域靜音"));
    await press(button("取消靜音"));
    await press(button("暫停"));
    await p.clock.fastForward(5000);
    await press(button("繼續遊戲"));
    await p.clock.runFor(2300);
    assert.equal(await time(), frozen);
    assert.equal(await stall.count(), 1);
    await p.clock.runFor(160);
    assert.equal(await stall.count(), 0);
    await p
      .getByText(mobile ? /你點了 3 下/ : "恭喜！網際網路發明成功。")
      .waitFor();
    await p.clock.runFor(900);
    await button("按住驗證").waitFor();
    assert.deepEqual(errs, []);
    console.log(
      "3s freeze, pause, mute, resume and stage 2 PASS",
      mobile,
      frozen,
    );
    await p.close();
  }
} finally {
  await browser.close();
}
