import { chromium } from "@playwright/test";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
const dir = "artifacts/v0.6.0/";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
let server;
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.addInitScript(() => {
    window.notes = 0;
    window.AudioContext = class extends AudioContext {
      createGain() {
        const g = super.createGain();
        window.master ??= g;
        return g;
      }
      createOscillator() {
        window.notes++;
        return super.createOscillator();
      }
    };
  });
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await p.getByRole("button", { name: "音量與設定" }).first().click();
  const music = p.getByLabel("背景音樂"),
    lab = p.locator(".soundLab"),
    songs = lab.locator("button");
  assert.equal(await music.isChecked(), false);
  await lab.locator("summary").click();
  assert.equal(await songs.count(), 5);
  assert.ok(await songs.first().isDisabled());
  await music.check();
  await p.getByLabel("拖拖電子音").uncheck();
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.ct01options).character),
    false,
  );
  for (let i = 0; i < 5; i++) {
    const start = await p.evaluate(() => window.notes);
    await songs.nth(i).click();
    await p.waitForFunction((n) => window.notes > n, start);
    assert.equal(await songs.nth(i).getAttribute("aria-pressed"), "true");
  }
  await lab.screenshot({ path: dir + "jukebox.png" });
  await p.getByRole("checkbox", { name: "全域靜音" }).check();
  assert.equal(await p.evaluate(() => window.master.gain.value), 0);
  await p.waitForFunction(
    () => !document.querySelector('.soundLab [aria-pressed="true"]'),
  );
  const n = await p.evaluate(() => window.notes);
  await p.waitForTimeout(500);
  assert.equal(await p.evaluate(() => window.notes), n);
  assert.deepEqual(errors, []);
  console.log("Offline jukebox PASS");
  server = await createServer({
    server: { host: "127.0.0.1", port: 0, open: false },
  });
  await server.listen();
  const render = await browser.newPage();
  await render.goto(
    "http://127.0.0.1:" + server.httpServer.address().port + "/",
  );
  const rate = 24000;
  const segments = await render.evaluate(async (rate) => {
    const { Sound } = await import("/src/audio.ts");
    const { beatLength } = await import("/src/score.ts");
    const out = [];
    for (let level = 0; level < 9; level++) {
      const step = level < 5 ? beatLength(level, 60, 0) : 0;
      const ctx = new OfflineAudioContext(
        1,
        Math.ceil(rate * (step ? step * 16 + 0.35 : 1.95)),
        rate,
      );
      function instrument() {
        const s = new Sound();
        s.ctx = ctx;
        s.bus = ctx.createGain();
        s.bus.connect(ctx.destination);
        s.configure({ ...s.opts, music: true, volume: 65 });
        return s;
      }
      if (step) {
        // Queue four beats per instrument so offline scheduling respects the live polyphony limit.
        for (let j = 0; j < 16; j += 4) {
          const s = instrument();
          for (let i = j; i < j + 4; i++) s.playBeat(level, i, 60, i * step);
        }
      } else if (level === 5) instrument().buffer();
      else instrument().finish(level !== 8, level === 7);
      const samples = (await ctx.startRendering()).getChannelData(0);
      const pcm = new Int16Array(samples.length);
      let peak = 0;
      samples.forEach((v, i) => {
        peak = Math.max(peak, Math.abs(v));
        pcm[i] = v * 32767;
      });
      let data = "";
      const bytes = new Uint8Array(pcm.buffer);
      for (let j = 0; j < bytes.length; j += 8192)
        data += String.fromCharCode(...bytes.subarray(j, j + 8192));
      out.push({ peak, data: btoa(data) });
    }
    return out;
  }, rate);
  assert.equal(new Set(segments.map((x) => x.data)).size, 9);
  for (const s of segments) assert.ok(s.peak > 0.001 && s.peak < 1);
  const pcm = Buffer.concat(segments.map((s) => Buffer.from(s.data, "base64")));
  const h = Buffer.alloc(44);
  h.write("RIFF");
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  writeFileSync(dir + "Sound-Preview.wav", Buffer.concat([h, pcm]));
  console.log(
    "WAV seconds",
    pcm.length / 2 / rate,
    "peaks",
    segments.map((s) => s.peak.toFixed(4)),
  );
} finally {
  await server?.close();
  await browser.close();
}
