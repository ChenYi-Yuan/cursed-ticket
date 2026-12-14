import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const live = process.env.CT_PAGES === "1";
const url = live
  ? "https://chenyi-yuan.github.io/cursed-ticket/"
  : new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href;
await Promise.all(
  (live ? ["chrome"] : ["chrome", "msedge"]).map(async (channel) => {
    const browser = await chromium.launch({ channel });
    try {
      const p = await browser.newPage({
        offline: !live,
        viewport: { width: 1280, height: 720 },
      });
      p.on("pageerror", console.error);
      const response = await p.goto(url);
      if (live) {
        assert.equal(response.status(), 200);
        await p
          .getByText(/Public Preview/)
          .first()
          .waitFor();
      }
      await p.getByText("開始挑戰", { exact: false }).click({ timeout: 5000 });
      await p.getByRole("button", { name: "開始搶票" }).click();
      const t = Date.now();
      await p.getByText("歹勢，下輩子再來。").waitFor({ timeout: 78000 });
      console.log(channel, Date.now() - t);
      assert.ok(Date.now() - t >= 62900);
      if (channel === "chrome")
        await p.screenshot({
          path: "artifacts/v0.2.1/13-timeout-result.png",
          fullPage: true,
        });
    } finally {
      await browser.close();
    }
  }),
);
