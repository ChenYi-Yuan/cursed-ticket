import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { verifyDivine } from "./divine.mjs";
const browser = await chromium.launch({ channel: "chrome" });
const sizes = [
  [320, 568],
  [568, 320],
  [844, 390],
  [1024, 768],
  [820, 1180],
  [768, 1024],
  [390, 844],
];
const errors = [];
try {
  const p = await browser.newPage({
    offline: true,
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  const tap = (n) => p.getByRole("button", { name: n, exact: true }).tap();
  const check = async (stage, selector) => {
    await p.locator(selector).first().waitFor();
    for (const [width, height] of stage === "code"
      ? [[390, 430], ...sizes]
      : sizes) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const problems = await p.evaluate((selector) => {
        const bad = [];
        if (!document.querySelector(selector)) bad.push("missing stage");
        const doc = document.documentElement;
        if (doc.scrollWidth > innerWidth + 1 || innerWidth > screen.width + 1)
          bad.push(["overflow", innerWidth, doc.scrollWidth]);
        const clock = document.querySelector(".clock")?.getBoundingClientRect();
        const nav = document.querySelector(".hud nav")?.getBoundingClientRect();
        if (
          clock &&
          (clock.right > nav.left ||
            nav.right > innerWidth + 1 ||
            clock.top < 0)
        )
          bad.push("hud");
        for (const el of document.querySelectorAll(selector)) {
          const b = el.getBoundingClientRect();
          if (
            b.left < -1 ||
            b.right > innerWidth + 1 ||
            b.top < -1 ||
            b.bottom > innerHeight + 1 ||
            b.width === 0 ||
            b.height === 0
          )
            bad.push([
              el.className || el.tagName,
              ...[b.left, b.top, b.right, b.bottom].map(Math.round),
            ]);
        }
        return bad;
      }, selector);
      if (problems.length) errors.push([stage, width, problems.slice(0, 3)]);
      if (
        (stage === "home" && [768, 844].includes(width)) ||
        (stage === "seat" && width === 568) ||
        (stage === "code" && width === 820) ||
        (stage === "cups" && width === 844)
      )
        await p.screenshot({
          path: "artifacts/v1.1.0/device-" + stage + "-" + width + ".png",
        });
    }
    console.log(stage, JSON.stringify(errors.filter((a) => a[0] === stage)));
  };
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await check("home", ".front .primary");
  await tap("開始挑戰");
  await check("picker", ".picker button,.launch,.launchMusic,.back");
  await p.getByRole("button", { name: /無限模式/ }).tap();
  await p.locator(".launch").tap();
  await p.locator(".seats").waitFor();
  await check("seat", ".seats button,.hud nav button");
  for (let i = 0; i < 4; i++) await p.locator('[data-target="A03"]').tap();
  await check("pump", ".board .primary,.meter");
  for (let i = 0; i < 18 && (await p.locator(".pump").count()); i++)
    await tap("按住驗證");
  await check("code", ".codeEntry input,.codeEntry button,.codeArt");
  await p.evaluate(() => {
    Object.defineProperty(visualViewport, "height", {
      configurable: true,
      value: 365,
    });
    visualViewport.dispatchEvent(new Event("resize"));
  });
  await p.waitForTimeout(250);
  assert.ok(
    await p
      .locator(".codeArt,.codeEntry input,.codeEntry button")
      .evaluateAll((nodes) =>
        nodes.every((el) => {
          const b = el.getBoundingClientRect();
          return (
            b.top >= visualViewport.offsetTop &&
            b.bottom <= visualViewport.offsetTop + visualViewport.height + 1
          );
        }),
      ),
  );
  await p.evaluate(() => {
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event("resize"));
  });
  const code = (await p.locator(".codeArt svg").getAttribute("aria-label"))
    .slice(4)
    .replaceAll(" ", "");
  await p.locator(".codeEntry input").fill(code);
  await tap("確認驗證碼");
  await check("terms", ".reader,.agreement button");
  await p.locator(".reader input").check();
  await tap("同意並繼續");
  assert.match(await p.locator(".readingStatus").innerText(), /黃牛/);
  await p.locator(".agreement input").uncheck();
  await tap("同意並繼續");
  for (let i = 0; i < 3; i++) await tap("關閉貼心提醒");
  await check("care", ".fakeCare button");
  await tap("不用謝謝，我就愛受虐");
  await check("runner", ".arena button");
  for (let i = 0; i < 10 && (await p.locator(".arena button").count()); i++) {
    await p.locator(".arena button").tap();
    await p.waitForTimeout(430);
  }
  await check("slip", ".cancelSlip button");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.screenshot({ path: "artifacts/v1.1.0/09-cancel-slip.png" });
  await tap("放棄購票");
  await check("retry", ".cancelSlip button");
  await p.screenshot({ path: "artifacts/v1.1.0/09-cancel-retry-mobile.png" });
  for (let n = 0; n < 6; n++) await tap("放棄購票");
  await tap("取消取消");
  await check("cups", ".ritual,.divine input,.divine .actions button");
  await p.screenshot({ path: "artifacts/v1.1.0/11-temple-mobile.png" });
  await verifyDivine(p, { touch: true });
  await p.locator(".result").waitFor();
  assert.match(await p.locator(".victim").innerText(), /極品盤子/);
  await p.waitForTimeout(950);
  await p
    .locator(".printer canvas")
    .screenshot({ path: "artifacts/v1.1.0/victim-ticket.png" });
  assert.equal(await p.locator("a[download]").count(), 0);
  assert.ok(await p.getByRole("button", { name: /PNG/ }).isVisible());
  await p.evaluate(() => {
    HTMLAnchorElement.prototype.click = () => {};
  });
  await tap("下載 PNG 證書");
  const image = p.locator(".pngPreview img");
  await image.evaluate((el) => el.decode());
  assert.deepEqual(
    await image.evaluate((el) => [el.naturalWidth, el.naturalHeight]),
    [1080, 1350],
  );
  await image.scrollIntoViewIfNeeded();
  await p.screenshot({ path: "artifacts/v1.1.0/png-preview.png" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
