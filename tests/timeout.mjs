import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const url = new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href;
await Promise.all(
  ["chrome", "msedge"].map(async (channel) => {
    const browser = await chromium.launch({ channel });
    try {
      const p = await browser.newPage({
        offline: true,
        viewport: { width: 1280, height: 720 },
      });
      p.on("pageerror", console.error);
      await p.goto(url);
      await p.getByText("開始受苦", { exact: false }).click({ timeout: 5000 });
      const t = Date.now();
      await p.getByText("歹勢，下輩子再來。").waitFor({ timeout: 78000 });
      console.log(channel, Date.now() - t);
      assert.ok(Date.now() - t >= 62900);
      if (channel === "chrome")
        await p.screenshot({
          path: "artifacts/v0.1.0/09-timeout-result.png",
          fullPage: true,
        });
    } finally {
      await browser.close();
    }
  }),
);
