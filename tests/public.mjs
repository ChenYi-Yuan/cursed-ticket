import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const url = "https://chenyi-yuan.github.io/cursed-ticket/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ acceptDownloads: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const codes = new Map();
  p.on("response", (res) => codes.set(res.url(), res.status()));
  await p.addInitScript(() => {
    const Base = AudioContext;
    window.AudioContext = class extends Base {
      createGain() {
        const g = super.createGain();
        window.master ??= g;
        return g;
      }
      createOscillator() {
        window.oscs = (window.oscs || 0) + 1;
        return super.createOscillator();
      }
    };
  });
  const home = await p.goto(url);
  assert.equal(home.status(), 200);
  const btn = (name) => p.getByRole("button", { name });
  await btn("開始挑戰").waitFor();
  const assets = await p.evaluate(() => [
    document.querySelector("script[src]").src,
    document.querySelector("link[rel=stylesheet]").href,
  ]);
  for (const a of assets) {
    assert.ok(a.startsWith(url + "assets/"));
    assert.equal(codes.get(a), 200);
  }
  assert.ok(
    await p
      .locator("link[rel=icon]")
      .getAttribute("href")
      .then((s) => s.startsWith("data:image/svg+xml")),
  );
  assert.ok((await p.locator("svg.tardy").count()) > 0);
  assert.match(
    await p.locator("footer").innerText(),
    /v1\.0\.0.*Cursed Ticket.*展演版/,
  );
  await p.locator(".boot").waitFor({ state: "hidden" });
  assert.equal(
    await p.locator("link[rel=canonical]").getAttribute("href"),
    url,
  );
  const social = await p.request.get(
    await p.locator('[property="og:image"]').getAttribute("content"),
  );
  assert.equal(social.status(), 200);
  const png = await social.body();
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  for (const [width, height] of [
    [1920, 1080],
    [390, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.reload();
    await btn("開始挑戰").waitFor();
    assert.equal(await p.locator(".boot").count(), 0);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const rect = await btn("開始挑戰").boundingBox();
    assert.ok(rect.y + rect.height <= height);
    await btn("開始挑戰").click();
    await p.locator(".picker").waitFor();
    await p.keyboard.press("Escape");
  }
  console.log([...codes]);
  await btn("意見回饋").click();
  const issue = await p.locator("dialog a").getAttribute("href");
  assert.equal(issue, "https://github.com/ChenYi-Yuan/cursed-ticket/issues");
  await btn("返回").click();
  const target = p.getByRole("link", { name: /下載離線版/ });
  const pending = p.waitForEvent("download");
  await target.click();
  const file = await pending;
  assert.equal(file.url(), url + "downloads/Cursed-Ticket.html");
  await file.saveAs("test-results/Cursed-Ticket-v1.0.0.html");
  const data = readFileSync(await file.path());
  console.log(
    "download",
    data.length,
    createHash("sha256").update(data).digest("hex"),
  );
  assert.ok(data.toString().includes("1.0.0"));
  const saved = await browser.newPage({ offline: true });
  await saved.goto(
    new URL("../test-results/Cursed-Ticket-v1.0.0.html", import.meta.url).href,
  );
  await saved.locator("footer").waitFor();
  assert.match(await saved.locator("footer").innerText(), /v1\.0\.0/);
  await saved.close();
  await btn("音量與設定").click();
  await p.getByLabel("背景音樂").check();
  await btn("返回").click();
  await btn("開始挑戰").click();
  await btn("開始搶票").click();
  await p.locator(".seats").waitFor();
  await p.waitForFunction(() => window.oscs >= 6);
  await btn("全域靜音").click();
  assert.equal(await p.evaluate(() => window.master.gain.value), 0);
  await btn("退出").click();
  await btn("開始挑戰").waitFor();
  assert.deepEqual(errors, []);
  assert.ok([...codes.values()].every((status) => status < 400));
  console.log("Pages PASS");
} finally {
  await browser.close();
}
