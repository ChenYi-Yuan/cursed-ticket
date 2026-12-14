import { recycleTerms } from "./terms.mjs";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 0, open: false },
});
try {
  for (const channel of ["chrome", "msedge"]) {
    const browser = await chromium.launch({ channel });
    try {
      const p = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(8000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e));
      await p.addInitScript(() => {
        const a = (window.audit = {
          contexts: 0,
          playing: 0,
          frames: new Set(),
          bus: null,
          hidden: false,
        });
        const raf = requestAnimationFrame.bind(window),
          cancel = cancelAnimationFrame.bind(window);
        window.requestAnimationFrame = (fn) => {
          const id = raf((t) => {
            a.frames.delete(id);
            fn(t);
          });
          a.frames.add(id);
          return id;
        };
        window.cancelAnimationFrame = (id) => {
          a.frames.delete(id);
          cancel(id);
        };
        window.AudioContext = class extends AudioContext {
          constructor() {
            super();
            a.contexts++;
          }
          createGain() {
            const g = super.createGain();
            if (!a.bus) a.bus = g;
            return g;
          }
          createOscillator() {
            const n = super.createOscillator();
            a.playing++;
            n.addEventListener("ended", () => a.playing--);
            return n;
          }
        };
        Object.defineProperty(document, "hidden", { get: () => a.hidden });
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new Error("disabled for QA");
          },
        });
      });
      await p.goto(
        "http://127.0.0.1:" + server.httpServer.address().port + "/",
      );
      const btn = (name) => p.getByRole("button", { name });
      const click = async (name) => btn(name).click();
      const hide = (hidden) =>
        p.evaluate((v) => {
          window.audit.hidden = v;
          document.dispatchEvent(new Event("visibilitychange"));
        }, hidden);
      await click("音量與設定");
      assert.ok(await p.getByLabel("減少動態效果").isChecked());
      await p.getByLabel("背景音樂").check();
      await p.getByLabel(/輔助操作/).check();
      await click("返回");
      await click("開始挑戰");
      await click("開始搶票");
      await p.locator(".seats").waitFor();
      assert.equal(await p.evaluate(() => window.audit.contexts), 1);
      await click("全域靜音");
      assert.equal(await p.evaluate(() => window.audit.bus.gain.value), 0);
      await click("取消靜音");
      await hide(true);
      await btn("繼續遊戲").waitFor();
      await hide(false);
      await p.waitForTimeout(400);
      assert.equal(await p.evaluate(() => window.audit.playing), 0);
      await click("繼續遊戲");
      for (let i = 0; i < 4; i++)
        await p
          .locator(".seats .yellow")
          .filter({ hasText: /▰\s*A03/ })
          .first()
          .press("Enter");
      await btn("發電添香火").waitFor();
      for (let i = 0; i < 4; i++) await btn("發電添香火").press("Enter");
      await p.getByRole("checkbox").press("Enter");
      await recycleTerms(p, { reset: true, keyboard: true });
      await p.getByRole("checkbox").press("Enter");
      await btn("送出訂單").press("Enter");
      await p.waitForTimeout(400);
      await btn("送出訂單").press("Enter");
      await p.getByText("恭喜！你搶到了一張寂寞。").waitFor();
      await p.getByText(/瀏覽器無法寫入/).waitFor();
      await click("我就不信邪");
      for (let i = 0; i < 4; i++) {
        await click("暫停");
        await click("重新開始");
      }
      await click("退出");
      await p.waitForTimeout(600);
      const report = await p.evaluate(() => {
        const { contexts, playing, frames } = window.audit;
        return { contexts, playing, frames: frames.size };
      });
      console.log(channel, report, errors);
      assert.deepEqual(report, { contexts: 1, playing: 0, frames: 0 });
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
} finally {
  server.httpServer.close();
}
