import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const url = new URL("../dist-offline/Cursed-Ticket.html", import.meta.url);
const source = readFileSync(url, "utf8");
assert.ok(!source.includes(String.fromCodePoint(31080, 19981, 21040, 65281)));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ offline: true });
  p.setDefaultTimeout(7000);
  await p.goto(new URL("../docs/PLAYTEST.html", import.meta.url).href);
  assert.equal(await p.locator("section").count(), 16);
  await p.locator("input").first().check();
  await p.getByText("清空本張").click();
  assert.equal(await p.locator(":checked").count(), 0);
  await p.goto(url.href);
  const btn = (name) => p.getByRole("button", { name });
  const c = await p.context().newCDPSession(p);
  const heap = [];
  for (let i = 0; i < 4; i++) {
    await btn("有拜有票特別場").click();
    await btn("開始搶票").click();
    await p.locator(".ritual").waitFor();
    await btn(/^擲筊$/).click();
    await btn("暫停").click();
    await btn("繼續遊戲").click();
    await btn("退出").click();
    await btn("開始挑戰").waitFor();
    await p.waitForTimeout(400);
    await c.send("HeapProfiler.collectGarbage");
    heap.push((await c.send("Runtime.getHeapUsage")).usedSize);
  }
  console.log("heap bytes", heap);
  await p.goto(
    new URL("../artifacts/v0.2.0/TNDA-Cursed-Ticket.mp4", import.meta.url).href,
  );
  await p.waitForFunction(
    () => document.querySelector("video")?.readyState >= 1,
  );
  const info = await p
    .locator("video")
    .evaluate((v) => [v.videoWidth, v.videoHeight, v.duration]);
  console.log("video", info);
  assert.equal(info[0], 1280);
  assert.ok(Math.abs(info[2] - 60) < 0.1);
} finally {
  await browser.close();
}
