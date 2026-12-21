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
          path: "artifacts/v1.0.0/device-" + stage + "-" + width + ".png",
        });
    }
    console.log(stage, JSON.stringify(errors.filter((a) => a[0] === stage)));
  };
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await check("home", ".front .primary");
  await tap("開始挑戰");
  await check("picker", ".picker button,.launch,.back");
  await p.getByRole("button", { name: /無限模式/ }).tap();
  await p.locator(".launch").tap();
  await p.locator(".seats").waitFor();
  await check("seat", ".seats button,.hud nav button");
  for (let i = 0; i < 4; i++) await p.locator('[data-target="A03"]').tap();
  await check("pump", ".board .primary,.meter");
  for (let i = 0; i < 18 && (await p.locator(".pump").count()); i++)
    await tap("按住驗證");
  await check("code", ".codeEntry input,.codeEntry button,.codeArt");
  const code = (await p.locator(".codeArt svg").getAttribute("aria-label"))
    .slice(4)
    .replaceAll(" ", "");
  await p.locator(".codeEntry input").fill(code);
  await tap("確認驗證碼");
  await check("terms", ".reader,.agreement button");
  await p.locator(".reader input").check();
  await p.locator(".agreement input").check();
  await tap("同意並繼續");
  await check("runner", ".arena button");
  for (let i = 0; i < 10 && (await p.locator(".arena button").count()); i++) {
    await p.locator(".arena button").tap();
    await p.waitForTimeout(430);
  }
  await check("slip", ".cancelSlip button");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.screenshot({ path: "artifacts/v1.0.0/09-cancel-slip.png" });
  await tap("確定取消");
  await check("retry", ".cancelSlip button");
  await p.screenshot({ path: "artifacts/v1.0.0/09-cancel-retry-mobile.png" });
  await tap("取消取消");
  await check("cups", ".ritual,.divine input,.divine .actions button");
  await verifyDivine(p, { touch: true });
  await p.locator(".result").waitFor();
  assert.equal(await p.locator("a[download]").count(), 0);
  assert.ok(await p.getByRole("button", { name: /PNG/ }).isVisible());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
