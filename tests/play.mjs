import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ offline: true, hasTouch: true });
  p.setDefaultTimeout(7500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  const path = "artifacts/v1.0.0/",
    shot = (n) => p.screenshot({ path: path + n + ".png", fullPage: true }),
    btn = (name) => p.getByRole("button", { name, exact: true }),
    click = (n) => btn(n).click(),
    back = () => click("返回");
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await p.locator(".boot").waitFor({ state: "hidden" });
  assert.equal(await p.title(), "一位難求：拖延售票有限公司｜Cursed Ticket");
  assert.equal(await p.locator(".overview li").count(), 5);
  assert.doesNotMatch(
    await p.locator(".overview").innerText(),
    /第四次|四次|隱藏|勾選|力度|擲筊/,
  );
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [390, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    assert.equal(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    const box = await btn("開始挑戰").boundingBox();
    assert.ok(box.y + box.height <= height);
    assert.match(
      (await p.locator("h1").textContent()).replace(/\s/g, ""),
      /給你60秒，搶一個根本不存在的位子。/,
    );
    assert.doesNotMatch(
      await p.locator("body").innerText(),
      /正常售票|母湯售票|無限輪迴|特別場|擲筊/,
    );
    if (width === 390) await shot("05-home-mobile");
    if (width === 1440) await shot("04-home-desktop");
  }
  await click("開始挑戰");
  assert.equal(await p.locator(".picker button").count(), 3);
  assert.equal(await p.locator(".switches button").count(), 2);
  await p.locator(".tear").waitFor({ state: "hidden" });
  await shot("scenario-mode-selection");
  await back();
  await click("本機受難紀錄");
  assert.equal(await p.getByText(/首次逾時/).count(), 0);
  await back();
  for (let i = 0; i < 4; i++) await btn("拖拖").tap();
  await click("品質認證章");
  await click("遊戲說明");
  assert.doesNotMatch(
    await p.locator("dialog").innerText(),
    /擲筊|第四次|隱藏勾選/,
  );
  await p.getByRole("checkbox").check();
  await back();
  await click("關於拖延");
  await click("已讀客服 ↗");
  for (let i = 0; i < 4; i++) await p.locator(".chat button").click();
  await shot("customer-service");
  await back();
  await click("求神拜佛 ↗");
  await click("雙手合十・祈福");
  await click("誠意");
  await back();
  await click("歷史受難活動 ↗");
  for (let i = 0; i < 4; i++)
    await p.locator(".historyCards button").nth(i).click();
  await back();
  await click("誠意");
  await back();
  await click("音量與設定");
  await p.locator(".quality").click();
  await back();
  for (let i = 0; i < 5; i++) await p.locator(".version").click();
  await click("意見回饋");
  assert.doesNotMatch(await p.locator("dialog").innerText(), /公開測試|預覽版/);
  assert.match(await p.locator("footer").innerText(), /展演版/);
  assert.match(
    await p.locator("dialog a").getAttribute("href"),
    /cursed-ticket\/issues/,
  );
  await back();
  const download = p.waitForEvent("download");
  await p.locator("footer a").click();
  const copy = await download;
  assert.equal(copy.suggestedFilename(), "Cursed-Ticket.html");
  await copy.saveAs("test-results/Cursed-Ticket.html");
  const check = await browser.newPage({ offline: true });
  await check.goto(pathToFileURL("test-results/Cursed-Ticket.html").href);
  await check.getByRole("button", { name: "開始挑戰" }).click();
  assert.equal(await check.locator(".picker button").count(), 3);
  await check.close();
  const keys = await p.evaluate(() =>
    Object.keys(JSON.parse(localStorage.ct01collection)),
  );
  assert.deepEqual(
    keys.sort(),
    [
      "friend",
      "quality",
      "reader",
      "service",
      "shrine",
      "archive",
      "author",
      "engineer",
      "version",
    ].sort(),
  );
  await p.reload();
  await click("本機受難紀錄");
  await click("秘密檔案");
  await p.waitForTimeout(300);
  assert.match(await p.locator("dialog").innerText(), /9 \/ 13/);
  await shot("secret-archive");
  await p.evaluate(() => {
    localStorage.ct01badges = JSON.stringify(["stamp", "stamp", "exact"]);
    localStorage.ct01scores = JSON.stringify({
      舊日場次: {
        count: 1,
        best: 18000,
        last: { mode: 0, won: true, times: [1, 2, 3, 4], elapsed: 18000 },
      },
    });
  });
  await p.reload();
  await click("本機受難紀錄");
  assert.match(await p.locator("dialog").innerText(), /SSS/);
  await click("秘密檔案");
  assert.match(await p.locator("dialog").innerText(), /11 \/ 13/);
  assert.deepEqual(errors, []);
  console.log("home, exploration, archive, legacy, feedback and download PASS");
} finally {
  await browser.close();
}
