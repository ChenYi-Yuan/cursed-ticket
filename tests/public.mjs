import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const url = "https://chenyi-yuan.github.io/cursed-ticket/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ acceptDownloads: true });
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
  assert.match(await p.locator("footer").innerText(), /v0.3.1.*Five Powers Update/);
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
  await file.saveAs("test-results/Cursed-Ticket-v0.3.1.html");
  const data = readFileSync(await file.path());
  console.log(
    "download",
    data.length,
    createHash("sha256").update(data).digest("hex"),
  );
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
  const issues = await p.goto(issue);
  console.log("issues", issues.status(), p.url());
  assert.equal(issues.status(), 200);
} finally {
  await browser.close();
}
