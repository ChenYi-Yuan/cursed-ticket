import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { recycleTerms } from "./terms.mjs";
const base = "artifacts/v0.2.1/";
for (const channel of ["chrome", "msedge"]) {
  const browser = await chromium.launch({ channel });
  try {
    const p = await browser.newPage({ hasTouch: true, offline: true });
    const failures = [];
    p.on("pageerror", (e) => failures.push(e));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) failures.push(r.url());
    });
    await p.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.fillText;
      window.printed = [];
      CanvasRenderingContext2D.prototype.fillText = function (...args) {
        if (this.canvas.width === 1080) window.printed.push(args[0]);
        return original.apply(this, args);
      };
    });
    await p.goto(
      new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
    );
    const btn = (name) => p.getByRole("button", { name }),
      wait = (n) => p.waitForTimeout(n);
    for (const [
      id,
      label,
      code,
      place,
      verify,
      pump,
      terms,
      submit,
      cert,
      num,
    ] of [
      [
        "course",
        "開始搶課",
        "CS001",
        "拖延大學學生選課系統",
        "學分驗證",
        "發電補學分",
        "修課規定",
        "確認加選",
        "選課受難證明書",
        14,
      ],
      [
        "rail",
        "開始搶位",
        "1A",
        "拖延高速鐵道",
        "返鄉驗證",
        "發電催列車",
        "乘車須知",
        "確認訂位",
        "返鄉受難證明書",
        16,
      ],
    ]) {
      const touch = (channel === "chrome") === (id === "course");
      await p.setViewportSize(
        touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      const use = async (l) => (touch ? l.tap() : l.click());
      await use(btn("開始挑戰"));
      await use(btn(label));
      const target = p.locator('[data-target="' + code + '"]');
      await target.waitFor();
      const capture = async (level) => {
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
        );
        assert.doesNotMatch(
          await p.locator(".play").innerText(),
          id === "course"
            ? /購票|演唱會|車廂|乘車須知|舞台/
            : /演唱會|加選|學分|舞台|購票/,
        );
        await p.screenshot({
          path:
            base +
            "immersion/" +
            id +
            "-" +
            (touch ? "mobile" : "desktop") +
            "-" +
            level +
            ".png",
          fullPage: true,
        });
      };
      await capture(1);
      if (id === "course") {
        assert.equal(await p.locator("tbody tr").count(), 8);
        assert.equal(await p.locator("thead th").count(), 8);
        await p.locator("[data-target=CS002]").click({ force: true });
        assert.match(await p.locator(".bulletin").innerText(), /額滿/);
      } else {
        assert.equal(await p.locator(".cabin button").count(), 65);
        assert.equal(await p.locator(".aisle").count(), 13);
        await p.locator('[data-target="13E"]').scrollIntoViewIfNeeded();
        assert.ok((await p.locator(".hud").boundingBox()).y >= 0);
        await target.scrollIntoViewIfNeeded();
      }
      assert.ok((await p.locator(".dept").innerText()).includes(place));
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (channel === "chrome")
        await p.screenshot({
          path: base + num + "-" + id + "-scenario.png",
          fullPage: true,
        });
      for (let i = 0; i < 4; i++) {
        if (!touch && i === 2) await target.press("Enter");
        else await use(target);
        if (i < 3) {
          assert.ok(await target.isVisible());
          if (id === "course")
            assert.match(
              await target.getAttribute("aria-label"),
              /CS001 系統崩潰概論/,
            );
          else
            assert.ok(
              await p
                .locator(".cabin button")
                .evaluateAll((els) =>
                  els.every((el) => el.style.gridColumn !== "4"),
                ),
            );
        }
      }
      await btn(pump).waitFor();
      await capture(2);
      assert.ok((await p.locator(".play").innerText()).includes(verify));
      for (let i = 0; i < 16 && (await btn(pump).count()); i++) {
        await use(btn(pump));
        await wait(70);
      }
      const check = p.getByRole("checkbox");
      await check.waitFor();
      assert.ok((await p.locator(".play").innerText()).includes(terms));
      await use(check);
      await p.locator(".field").waitFor();
      await wait(600);
      await capture(3);
      await recycleTerms(p, { touch });
      await wait(400);
      await use(check);
      await btn(submit)
        .waitFor({ timeout: 8000 })
        .catch(async (e) => {
          console.log(await p.locator("body").innerText(), failures);
          await p.screenshot({ path: "test-results/agreement.png" });
          throw e;
        });
      await capture(4);
      for (let i = 0; i < 8 && (await btn(submit).count()); i++) {
        await use(btn(submit));
        await wait(440);
      }
      await p.locator(".result").waitFor();
      await p
        .getByText(id === "course" ? "恭喜加選成功！" : "恭喜返鄉有望！")
        .waitFor();
      await p.screenshot({
        path:
          base +
          "immersion/" +
          id +
          "-" +
          (touch ? "mobile" : "desktop") +
          "-result.png",
        fullPage: true,
      });
      const data = await p.evaluate(() => ({
        texts: window.printed,
        records: Object.values(JSON.parse(localStorage.ct01scores)),
      }));
      const r = data.records.find((rec) => rec.last.scenarioId === id).last;
      assert.equal(r.seat, code);
      assert.ok(r.won);
      assert.equal(r.tricks, 8);
      assert.ok(
        data.texts.includes(cert) &&
          data.texts.some((t) => t.includes("一位難求") && t.includes("0.2.1")),
      );
      assert.ok(!data.texts.includes("誠意認證"));
      assert.equal(await p.locator("canvas").getAttribute("aria-label"), cert);
      const pending = p.waitForEvent("download");
      await use(btn("下載 PNG"));
      const file = await pending;
      if (channel === "chrome")
        await file.saveAs(base + (num + 1) + "-" + id + "-certificate.png");
      console.log(channel, id, touch ? "touch" : "mouse", r.elapsed, r.tricks);
      await use(btn("返回首頁"));
    }
    for (const [name, phrase] of [
      ["開始搶課", "但教務處沒有。"],
      ["開始搶位", "但連假沒有空位。"],
    ]) {
      await btn("有拜有票特別場").click();
      await btn(name).click();
      const seal = p.locator(".seal");
      for (let i = 0; i < 5; i++) await seal.press("Enter");
      await p.getByText("神明看見了你的誠意，" + phrase).waitFor();
      await p.screenshot({
        path:
          base +
          "immersion/" +
          (name === "開始搶課" ? "course" : "rail") +
          "-" +
          channel +
          "-divine.png",
        fullPage: true,
      });
      await btn("退出").click();
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
}
