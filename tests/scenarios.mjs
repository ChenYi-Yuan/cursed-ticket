import { verifyCode } from "./code.mjs";
import { verifyDivine } from "./divine.mjs";
import { readTerms } from "./terms.mjs";
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "artifacts/v1.1.0/";
const online = process.argv.includes("--online");
const unlimited = process.argv.includes("--unlimited");
const browser = await chromium.launch({
  channel: unlimited ? "msedge" : "chrome",
});
try {
  async function run(id, i) {
    const touch = unlimited ? i === 2 : i === 1,
      channel = unlimited ? "Edge" : "Chrome";
    const p = await browser.newPage({
      hasTouch: true,
      offline: !online,
      viewport: touch
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
    });
    p.setDefaultTimeout(14000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("request", (r) => {
      if (!online && /^http/.test(r.url())) errors.push(r.url());
    });
    await p.addInitScript(() => {
      localStorage.setItem("ct01options", JSON.stringify({ music: true }));
      const original = CanvasRenderingContext2D.prototype.fillText;
      window.printed = [];
      CanvasRenderingContext2D.prototype.fillText = function (...args) {
        if (this.canvas.width === 1080) window.printed.push(args[0]);
        return original.apply(this, args);
      };
    });
    await p.goto(
      online
        ? "https://chenyi-yuan.github.io/cursed-ticket/"
        : new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
    );
    const btn = (name) => p.getByRole("button", { name }),
      wait = (n) => p.waitForTimeout(n),
      use = (l) => (touch ? l.tap() : l.click());
    const shot = async (n) =>
      online
        ? undefined
        : p.screenshot({ path: dir + n + ".png", fullPage: true });
    assert.match(await p.locator("footer").innerText(), /v1\.1\.0/);
    await use(btn("開始挑戰"));
    await use(p.locator(".picker button").nth(i));
    if (unlimited) await use(btn(/無限模式/));
    await use(
      btn(unlimited ? "開始無限挑戰" : ["開始搶票", "開始搶課", "開始搶位"][i]),
    );
    await p.locator(".selection").waitFor();
    const story = async (step) =>
      assert.equal(
        await p.locator(".broadcast [role=status]").innerText(),
        [
          [
            "售票已開放。",
            "請完成防黃牛真人驗證。",
            "請確認購票服務條款。",
            "請確認購票申請。",
            "售票伺服器壅塞中。",
          ],
          [
            "本學期加退選已開始。",
            "請完成學生真人驗證。",
            "請確認修課相關規定。",
            "請確認加選申請。",
            "教務系統回應異常。",
          ],
          [
            "連假訂位正式開放。",
            "請完成旅客真人驗證。",
            "請確認旅客乘車須知。",
            "請確認訂位申請。",
            "訂位伺服器連線壅塞。",
          ],
        ][i][step],
      );
    await story(0);
    if (unlimited) {
      await p.waitForFunction(
        () =>
          document.querySelector(".hud strong")?.textContent.includes("∞ 6"),
        undefined,
        { timeout: 70000 },
      );
      await p.waitForFunction(
        () =>
          parseFloat(
            document.querySelector(".hud strong")?.textContent.slice(1),
          ) >= 60.1,
        undefined,
        { timeout: 70000 },
      );
      assert.equal(await p.locator(".selection").count(), 1);
    }
    const target = p.locator(
      '[data-target="' + ["A03", "CS001", "1A"][i] + '"]',
    );
    const capture = async (n) => {
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (!unlimited) await shot(n);
    };
    const code = ["A03", "CS001", "1A"][i];
    const assertCabin = async () => {
      await wait(180);
      const result = await p.locator(".cabin").evaluate((el) => {
        const root = document.documentElement,
          seats = [...el.querySelectorAll("button")],
          hud = document.querySelector(".hud").getBoundingClientRect(),
          box = el.getBoundingClientRect();
        return {
          n: seats.length,
          rows: el.querySelectorAll(".aisle").length,
          overflow: [
            root.scrollHeight - innerHeight,
            root.scrollWidth - innerWidth,
            el.scrollHeight - el.clientHeight,
            el.scrollWidth - el.clientWidth,
          ],
          visible: seats.every((s) => {
            const r = s.getBoundingClientRect();
            return (
              r.height >= 40 &&
              r.width >= 36 &&
              r.top >= box.top &&
              r.top >= hud.bottom &&
              r.bottom <= Math.min(innerHeight, box.bottom) &&
              r.left >= box.left &&
              r.right <= box.right
            );
          }),
        };
      });
      console.log(channel, p.viewportSize(), result);
      assert.equal(result.n, result.rows * 5);
      assert.ok(result.rows > 0 && result.rows <= 13 && result.visible);
      assert.deepEqual(result.overflow, [0, 0, 0, 0]);
      return result.rows;
    };

    if (id === "rail") {
      await assertCabin();
      if (!unlimited) {
        const pinned = await p
          .locator(".cabin .yellow")
          .last()
          .getAttribute("data-target");
        await use(p.locator('[data-target="' + pinned + '"]'));
        for (const [width, height] of [
          [1920, 1080],
          [1280, 720],
          [768, 1024],
          [390, 844],
          [320, 568],
          [844, 390],
          [568, 320],
          [1440, 900],
        ]) {
          await p.setViewportSize({ width, height });
          await assertCabin();
          assert.ok(
            await p.locator('[data-target="' + pinned + '"]').isVisible(),
          );
        }
      } else await shot("rail-mobile");
    }
    if (i === 1) {
      assert.equal(await p.locator("tbody tr").count(), 8);
      await p.locator("[data-target=CS002]").click({ force: true });
      assert.match(await p.locator(".bulletin").innerText(), /額滿/);
    }
    await capture(
      ["04-concert-seat", "05-course-table", "06-rail-carriage"][i],
    );
    for (let k = 0; k < 4; k++) {
      if (k === 2 && !touch) await target.press("Enter");
      else await use(target);
      if (k < 3) {
        assert.equal(
          await p.locator(".broadcast").getAttribute("data-tone"),
          "good",
        );
        assert.equal(await target.getAttribute("data-wear"), String(k + 1));
        if (i === 0 && k === 1 && !unlimited) {
          await wait(960);
          await capture("04-fatigue");
        }
        assert.ok(await target.isVisible());
        assert.match(await target.getAttribute("aria-label"), new RegExp(code));
      }
    }
    const pump = btn("按住驗證");
    await pump.waitFor();
    await story(1);
    assert.ok(
      (await p.locator(".play").innerText()).includes(
        ["真人驗證", "學生真人驗證", "旅客真人驗證"][i],
      ),
    );
    if (i === 0 && !unlimited) {
      await pump.focus();
      await p.keyboard.down("Space");
      await wait(1600);
      await shot("07-human-verification");
      await p.locator(".codeCheck").waitFor();
      await p.keyboard.up("Space");
    } else {
      for (let j = 0; j < 22 && (await pump.count()); j++) await use(pump);
    }
    await verifyCode(p, touch, !unlimited && i < 2 ? capture : undefined);
    await p.locator(".reader").waitFor();
    await story(2);
    await readTerms(p, {
      touch,
      scene: id,
      shot: async (state) => {
        if (!unlimited && state === "expanded") await shot("08-fake-care");
        if (!unlimited && i === 1 && state === "checked")
          await shot("08-terms-confirmation");
      },
    });
    const runner = btn(["確認購票", "確認加選", "確認訂位"][i]);
    await runner.waitFor();
    if (i === 0)
      assert.match(
        await p.locator(".broadcast [role=status]").innerText(),
        /叉叉/,
      );
    else await story(3);
    // Activate skip on the first rendered beat, independent of client polling latency.
    if (i === 1)
      await p.evaluate(() => {
        const watcher = new MutationObserver(() => {
          const skip = document.querySelector(".handoff button");
          if (skip) {
            watcher.disconnect();
            window.skipped = skip.innerText;
            skip.click();
          }
          if (document.querySelector(".ritual")) watcher.disconnect();
        });
        watcher.observe(document.querySelector("main"), {
          childList: true,
          subtree: true,
        });
      });

    await p.evaluate(() => {
      window.beats = [];
      const obs = new MutationObserver(() => {
        const panel = document.querySelector(".handoff");
        if (panel && !window.beats.some((row) => row[0] === panel.dataset.beat))
          window.beats.push([panel.dataset.beat, panel.textContent]);
        if (document.querySelector(".ritual")) obs.disconnect();
      });
      obs.observe(document.querySelector("main"), {
        childList: true,
        subtree: true,
      });
    });
    if (i === 0) await capture("09-runaway-button");
    for (let k = 0; k < 10 && (await runner.count()); k++) {
      const a = await p.locator(".arena").boundingBox(),
        r = await runner.boundingBox();
      assert.ok(
        r.x >= a.x &&
          r.y >= a.y &&
          r.x + r.width <= a.x + a.width &&
          r.y + r.height <= a.y + a.height,
      );
      await use(runner);
      if (await runner.count()) await wait(430);
    }

    await p.locator(".cancelSlip").waitFor();
    assert.match(await p.locator(".cancelSlip h3").innerText(), /取消/);
    if (i === 0) await capture("09-cancel-slip");
    if (i !== 2) {
      await use(btn(i === 0 ? "放棄購票" : "放棄加選"));
      await p.locator('.cancelSlip [data-retry="true"]').waitFor();
      assert.equal(await p.locator(".handoff").count(), 0);
      if (i === 1) await capture("09-cancel-retry-mobile");
    }
    await use(btn("取消取消"));
    if (!unlimited && i === 0 && !online) {
      {
        await p.waitForSelector('.handoff[data-beat="0"]', { polling: "raf" });
        await p
          .locator(".transfer")
          .dispatchEvent("pointerdown", { button: 0 });
        await wait(150);
        await shot("09-server-progress-99");
      }
      await p.waitForFunction(
        () => document.querySelector(".handoff")?.dataset.beat === "1",
      );
      if (!unlimited && i === 0 && !online) await shot("10-server-error-503");
    }
    assert.equal(await p.locator(".result").count(), 0);
    await p.locator(".ritual").waitFor();
    await story(4);
    assert.ok(await p.locator(".templeFrame").isVisible());
    const beats = await p.evaluate(() => window.beats);
    if (i === 1)
      assert.equal(await p.evaluate(() => window.skipped), "跳過演出");
    else assert.match(beats[0][1], /99%/);
    if (i !== 1) {
      assert.deepEqual(
        beats.map((b) => b[0]),
        ["0", "1", "2"],
      );
      assert.match(beats[1][1], /ERROR 503/);
      assert.match(beats[2][1], /神明連線中/);
    }
    await verifyDivine(p, {
      touch,
      seal: i === 0,
      shot: async (n) => {
        if (i === 0) await capture(n);
      },
    });
    await p.getByText(/APPLICATION ACCEPTED/).waitFor();
    await wait(820);
    const result = await p.locator(".result").innerText();
    assert.ok(result.includes(["購票", "加選", "訂位"][i] + "申請送出成功。"));
    const [rec, texts] = await p.evaluate(() => [
      Object.values(JSON.parse(localStorage.ct01scores))[0],
      window.printed,
    ]);
    const r = rec.last;
    assert.equal(await p.locator(".result").getAttribute("data-mark"), "first");
    assert.match(await p.locator(".personal").innerText(), /首次通關/);
    assert.match(await p.locator(".printer .slot").innerText(), /ISSUED/);
    assert.equal(r.codeFailures, 1);
    if (!unlimited && i === 0 && !online) assert.equal(r.pendingTaps, 1);
    assert.equal(r.greenMs !== null, i !== 2);
    assert.equal(r.faultAt !== null, i !== 1);
    assert.equal(r.penalty, r.penalties.length * 3000);
    assert.ok(texts.some((t) => String(t).includes("血壓圖")));
    assert.equal(r.penalty, unlimited ? 0 : [6000, 3000, 0][i]);
    assert.equal(r.elapsed, r.activeTime + r.penalty);
    const title = (await p.locator(".grade").innerText()).slice(1).trim();
    assert.ok(texts.includes(title));
    assert.equal(r.version, "1.1.0");
    assert.ok(texts.some((t) => String(t).includes("v1.1.0")));
    assert.match(await p.locator(".result .broadcast").innerText(), /成功/);
    assert.equal(r.completedLevels, 5);
    assert.equal(r.seat, code);
    assert.equal(r.scenarioId, id);
    assert.equal(r.modeId, unlimited ? "unlimited" : "timed");
    assert.equal(
      r.tricks,
      (i === 2 && !unlimited ? 10 : 9) + Number(r.stalledAt !== null),
    );
    assert.equal(rec.attempts, 1);
    assert.equal(r.levelDuration.length, 5);
    assert.ok(unlimited ? r.elapsed > 60000 : r.elapsed < 60000);
    assert.ok(texts.includes(["搶票", "選課", "返鄉"][i] + "受難證明書"));
    assert.ok(texts.includes("5 / 5"));
    assert.ok(texts.some((t) => String(t).includes("展演紀念")));
    assert.equal(
      texts.includes("誠意認證"),
      r.earned.includes("stamp") || r.earned.includes("exact"),
    );
    const grade = (await p.locator(".grade").innerText())[0];
    assert.ok(
      (unlimited ? "∞" : "ㄅㄆㄇㄈ").includes(grade) && texts.includes(grade),
    );
    if (i === 0)
      await shot(unlimited ? "14-unlimited-result" : "12-success-ranking");
    const download = p.waitForEvent("download");
    await btn("下載 PNG 證書").click();
    const file = await download;
    const bytes = readFileSync(await file.path());
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1350);
    if (!online && !unlimited && i === 0)
      await file.saveAs(dir + "13-sincerity-certificate.png");
    console.log(id, r.modeId, grade, r.elapsed, r.times, r.earned);
    await p.locator(".result .primary").click();
    assert.equal(await p.locator(".play").getAttribute("data-scene"), id);
    assert.equal(
      (await p.locator(".clock strong").innerText()).includes("∞"),
      unlimited,
    );
    await btn("退出").click();
    assert.deepEqual(errors, []);
    await p.close();
  }
  const cases = ["concert", "course", "rail"];
  if (unlimited) await Promise.all(cases.map(run));
  else for (const [i, id] of cases.entries()) await run(id, i);
} finally {
  await browser.close();
}
