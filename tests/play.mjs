import { recycleTerms } from "./terms.mjs";
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const live = process.env.CT_PAGES === "1";
const url = live
  ? "https://chenyi-yuan.github.io/cursed-ticket/"
  : new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href;
async function verify(channel) {
  const browser = await chromium.launch({ channel });
  try {
    const p = await browser.newPage({ offline: !live, hasTouch: true });
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    p.on("request", (r) => {
      if (r.url().startsWith("http") && (!live || !r.url().startsWith(url)))
        errors.push(r.url());
    });
    const sel = (s) => p.locator(s),
      btn = (name) => p.getByRole("button", { name }),
      wait = (n) => p.waitForTimeout(n);
    const dir = "artifacts/v0.2.1/";
    const snap = async (n) => {
      if (channel === "chrome")
        await p.screenshot({ path: dir + n + ".png", fullPage: true });
    };
    const resize = (width, height) => p.setViewportSize({ width, height });
    const response = await p.goto(url);
    if (live) {
      assert.equal(response.status(), 200);
      await p
        .getByText(/Public Preview/)
        .first()
        .waitFor();
    }
    assert.equal(await p.title(), "一位難求：拖延售票有限公司｜Cursed Ticket");
    await btn("開始挑戰").waitFor();
    for (const [w, h] of [
      [1920, 1080],
      [1280, 720],
      [768, 1024],
      [390, 844],
      [1440, 900],
    ]) {
      await resize(w, h);
      await wait(160);
      console.log(
        channel,
        w,
        await p.evaluate(() => [
          document.documentElement.scrollWidth,
          document.body.scrollHeight,
        ]),
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.match(
        await sel("h1").innerText(),
        /給你 60 秒，\s*搶一個根本\s*不存在的位子。/,
      );
      for (const target of [
        sel(".logo"),
        sel(".identity"),
        sel("h1"),
        btn("開始挑戰"),
      ]) {
        const r = await target.boundingBox();
        assert.ok(
          r.y >= 0 && r.y + r.height <= h && r.x >= 0 && r.x + r.width <= w,
        );
      }
      if (w === 1440) await snap("02-home-after-desktop");
      if (w === 390) await snap("03-home-after-mobile");
    }
    if (channel === "chrome") {
      await sel("#events").screenshot({
        path: dir + "03-fictional-events.png",
      });
      await sel(".bill").screenshot({ path: dir + "04-tardy-mascot.png" });
    }
    await btn("暫停公告").click();
    await btn("繼續公告").click();
    await btn("已讀客服").click();
    await btn("可以改善系統嗎").click();
    await snap("11-customer-service");
    await btn("返回").click();
    assert.ok(await p.getByText(/本作品為獨立製作/).count());
    await btn("音量與設定").click();
    await p.getByLabel("背景音樂").check();
    await btn("返回").click();
    await btn("全域靜音").click();
    await btn("取消靜音").click();
    for (const mode of ["開始挑戰", "正常售票", "無限輪迴"]) {
      const practice = mode === "無限輪迴",
        normal = mode === "正常售票";
      const doIt = async (l) =>
        practice ? l.tap() : normal ? l.press("Enter") : l.click();
      if (practice) {
        await resize(390, 844);
        await btn("音量與設定").tap();
        await p.getByLabel("減少動態效果").check();
        await btn("返回").tap();
      }
      await doIt(btn(mode));
      if (!normal && !practice) await snap("04-scenario-selection");
      await doIt(btn("開始搶票"));
      if (!normal && !practice) await snap("18-countdown");
      await sel(".seats").waitFor();
      if (!normal && !practice) {
        await btn(/^暫停$/).click();
        const time = await sel(".hud strong").innerText();
        await wait(550);
        assert.equal(time, await sel(".hud strong").innerText());
        await btn("繼續遊戲").click();
      }
      await snap(
        normal
          ? "13-normal-mode-regression"
          : practice
            ? "16-mobile-gameplay"
            : "05-runaway-seats",
      );
      if (!normal && !practice) {
        await sel(".seats .yellow").first().hover();
        await sel(".seats [aria-disabled=true]").first().click({ force: true });
        const pos = await sel(".seats .yellow").first().boundingBox();
        await p.mouse.move(pos.x + 5, pos.y + 8);
        await p.mouse.down();
        await p.mouse.move(pos.x + 28, pos.y + 8);
        await p.mouse.up();
      }
      for (let i = 0; i < (normal ? 1 : 4); i++) {
        const seat = sel(".seats .yellow").filter({ hasText: "A03" }).first();
        const r = await seat.boundingBox(),
          b = await sel(".board").boundingBox();
        assert.ok(
          r.x >= b.x &&
            r.y >= b.y &&
            r.x + r.width <= b.x + b.width &&
            r.y + r.height <= b.y + b.height,
        );
        if (!normal && i === 1) {
          for (const id of ["A01", "A02", "A04", "B02"]) {
            await doIt(sel('[data-target="' + id + '"]'));
            assert.equal(await sel(".stage").innerText(), "歹勢，這位有人坐。");
          }
        }
        if (!normal && i === 3) await doIt(sel("[data-target=B02]"));
        const before = await seat.getAttribute("style");
        await doIt(seat);
        if (!normal && i < 3)
          assert.notEqual(await seat.getAttribute("style"), before);
        if (!normal && i === 3)
          await p.getByText(/恭喜選中 A03 座位/).waitFor();
        if (!normal && i < 3) {
          assert.equal(
            await sel(".stage").innerText(),
            [
              "歹勢，這位有人坐。",
              "你怎麼又找到我？",
              "母湯啦！你也太執著了吧！",
            ][i],
          );
          if (!practice && i === 1) {
            await btn(/^暫停$/).click();
            await btn("繼續遊戲").click();
          }
        }
        if (!normal && !practice && i !== 1)
          await snap(
            [
              "05-seat-first-attempt",
              "",
              "06-seat-third-attempt",
              "07-seat-fourth-success",
            ][i],
          );
        await wait(120);
      }
      if (normal) await doIt(btn("我不是機器人"));
      else {
        const pump = btn("發電添香火");
        await pump.waitFor();
        if (practice) {
          for (let i = 0; i < 13 && (await pump.count()); i++) {
            await pump.tap();
            await wait(65);
          }
        } else {
          await pump.focus();
          await p.keyboard.down("Space");
          await wait(720);
          await snap("06-incense-verification");
          await wait(2650);
          await p.keyboard.up("Space");
        }
      }
      const check = p.getByRole("checkbox");
      await doIt(check);
      if (!normal) {
        await sel(".field").waitFor();
        await wait(700);
        if (!practice) {
          await snap("08-terms-without-shortcut");
          const fps = await p.evaluate(
            () =>
              new Promise((resolve) => {
                let first,
                  frames = 0;
                function loop(t) {
                  if (!first) first = t;
                  else frames++;
                  if (t - first < 1600) requestAnimationFrame(loop);
                  else
                    resolve([
                      (frames * 1000) / (t - first),
                      (t - first) / frames,
                      document.querySelectorAll(".block").length,
                    ]);
                }
                requestAnimationFrame(loop);
              }),
          );
          console.log(channel, browser.version(), "FPS,ms,blocks", fps);
        }
        await recycleTerms(p, { touch: practice, reset: true });
        if (practice) await wait(400);
        await doIt(check);
      }
      const submit = btn("送出訂單");
      await submit.waitFor();
      if (!normal && !practice) {
        await snap("08-runaway-button");
        if (channel === "chrome")
          await sel(".chaos").screenshot({ path: dir + "10-chaos-index.png" });
      }
      for (let i = 0; i < 8 && (await submit.count()); i++) {
        const b = await sel(".arena").boundingBox(),
          r = await submit.boundingBox();
        assert.ok(
          r.x >= b.x &&
            r.y >= b.y &&
            r.x + r.width <= b.x + b.width &&
            r.y + r.height <= b.y + b.height,
        );
        await doIt(submit);
        await wait(460);
      }
      await p.getByText("恭喜！你搶到了一張寂寞。").waitFor();
      console.log(channel, mode, await sel(".stats").innerText());
      if (!normal && !practice) {
        await snap("12-success-result");
        assert.equal(await sel(".certified").count(), 0);
        const download = p.waitForEvent("download");
        await btn("下載 PNG").click();
        const file = await download;
        const bytes = readFileSync(await file.path());
        assert.equal(bytes.readUInt32BE(16), 1080);
        assert.equal(bytes.readUInt32BE(20), 1350);
        if (channel === "chrome") {
          await file.saveAs(dir + "certificate.png");
          await sel(".result canvas").screenshot({
            path: dir + "14-suffering-certificate.png",
          });
        }
        await p.getByText("為什麼這個網站這麼難用？").click();
        await snap("15-hci-lab");
        await p.getByText(/自願回饋/).click();
        await sel("select").first().selectOption("4");
        await btn("保存回饋").click();
        assert.ok(
          await p.evaluate(() =>
            localStorage.getItem("ct01feedback").includes("4"),
          ),
        );
      }
      await btn("返回首頁").click();
    }
    await p.reload();
    await btn("選單").click();
    await btn("個人受難紀錄").click();
    assert.equal(await sel("dialog p").count(), 4);
    await btn("返回").click();
    await btn("開始挑戰").tap();
    await btn("開始搶票").tap();
    await btn("暫停").click();
    await btn("重新開始").click();
    await btn("退出").click();
    await btn("開始挑戰").waitFor();
    assert.deepEqual(errors, []);
    console.log(channel, "PASS");
  } finally {
    await browser.close();
  }
}
await Promise.all((live ? ["chrome"] : ["chrome", "msedge"]).map(verify));
