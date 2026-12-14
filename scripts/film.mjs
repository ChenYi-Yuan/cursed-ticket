// Film only the local release. Overlays are captions and pointer emphasis.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
const dir = "test-results/film/";
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 720 },
    offline: true,
  });
  p.setDefaultTimeout(10000);
  const btn = (name) => p.getByRole("button", { name }),
    loc = (s) => p.locator(s),
    wait = (n) => p.waitForTimeout(n);
  await p.addInitScript(() => {
    const Real = AudioContext;
    window.AudioContext = class extends Real {
      createGain() {
        const n = super.createGain();
        if (!window.rec) {
          const dst = this.createMediaStreamDestination();
          n.connect(dst);
          const rec = (window.rec = new MediaRecorder(dst.stream, {
            mimeType: "audio/webm;codecs=opus",
          }));
          window.saveAudio = new Promise(
            (resolve) =>
              (rec.ondataavailable = async (e) => {
                const f = new FileReader();
                f.onload = () => resolve(f.result);
                f.readAsDataURL(e.data);
              }),
          );
          rec.start();
          window.audioStart = Date.now();
        }
        return n;
      }
    };
  });
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await btn("音量與設定").click();
  await p.getByLabel("背景音樂").check();
  await btn("返回").click();
  await p.evaluate(() => {
    const cur = document.createElement("div");
    cur.id = "cursor";
    cur.style.cssText =
      "position:fixed;z-index:200;left:-50px;top:-50px;width:25px;height:25px;border:3px solid #171717;border-radius:50%;background:#ff5349aa;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 0 3px white";
    document.body.append(cur);
    addEventListener("pointermove", (e) => {
      cur.style.left = e.clientX + "px";
      cur.style.top = e.clientY + "px";
    });
    addEventListener("pointerdown", () =>
      cur.animate(
        [{ scale: "1.9", background: "#f5de43" }, { scale: "1" }],
        320,
      ),
    );
    const text = document.createElement("aside");
    text.id = "caption";
    document.body.append(text);
    text.style.cssText =
      'pointer-events:none;position:fixed;left:18px;bottom:44px;width:235px;border:3px solid #171717;padding:15px;color:#fff8e7;background:#171717;font:900 24px/1.5 "Microsoft JhengHei";box-shadow:6px 6px #b52a25;z-index:150';
  });
  const c = await p.context().newCDPSession(p);
  let frames = [],
    cuts = [];
  c.on("Page.screencastFrame", ({ data, sessionId }) => {
    c.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    const t = Date.now();
    if (t - (frames.at(-1)?.t || 0) < 35) return;
    const path = dir + frames.length + ".jpg";
    writeFileSync(path, Buffer.from(data, "base64"));
    frames.push({ path, t });
  });
  await c.send("Page.startScreencast", {
    format: "jpeg",
    quality: 89,
    maxWidth: 1280,
    maxHeight: 720,
    everyNthFrame: 1,
  });
  async function cap(seconds, k, line, wide = false) {
    if (seconds) cuts.push([Date.now(), seconds]);
    await p.evaluate(
      ({ k, line, wide }) => {
        const el = document.getElementById("caption");
        el.style.bottom = wide ? "17px" : "55px";
        el.style.width = wide ? "fit-content" : "232px";
        el.style.fontSize = wide ? "22px" : "25px";
        el.style.padding = wide ? "8px 16px" : "16px";
        el.innerHTML =
          '<span style="font:bold 16px Arial;color:#f5de43">' +
          k +
          "</span>" +
          (wide ? "　" : "<br/>") +
          line;
        el.animate(
          [
            { transform: "translateY(12px)", opacity: 0.3 },
            { transform: "none", opacity: 1 },
          ],
          260,
        );
      },
      { k, line, wide },
    );
  }
  const audioStart = await p.evaluate(() => window.audioStart);
  await cap(
    6,
    "TNDA  /  創意互動",
    "搶票、搶課、搶位，真的是你手速太慢嗎？",
    true,
  );
  await wait(3000);
  await cap(5, "搶票模式", "60 秒，搶一個根本不存在的位子！", true);
  await btn("開始挑戰").click();
  await btn("開始搶票").click();
  await loc(".seats").waitFor();
  await cap(7, "01  /  歹勢，這位有人坐", "看準 A03。<br>欸，怎麼跑了？");
  const seat = loc(".seats .yellow")
    .filter({ hasText: /▰\s*A03/ })
    .first();
  for (let i = 0; i < 4 && (await seat.count()); i++) {
    await wait(780);
    await seat.click();
  }
  await btn("按住驗證").waitFor();
  await cap(7, "02  /  真人驗證", "驗證機需要體溫。<br>按住證明你是真人！");
  await wait(600);
  await btn("按住驗證").click();
  await wait(480);
  await btn("按住驗證").hover();
  await p.mouse.down();
  await loc(".codeCheck").waitFor();
  await p.mouse.up();
  await loc(".codeEntry input").fill(await loc(".codeArt svg").textContent());
  await loc(".codeEntry input").press("Enter");
  await loc(".reader").waitFor();
  await cap(9, "03  /  條款落落長", "你真的有讀完嗎？<br>條文裡還有一格！");
  await loc(".agreement input").click();
  await btn("同意並繼續").click();
  await wait(1200);
  await loc(".reader input").scrollIntoViewIfNeeded();
  await wait(650);
  await loc(".reader input").click();
  await wait(750);
  await btn("同意並繼續").click();
  const submit = btn("確認購票");
  await submit.waitFor();
  await cap(8, "04  /  母湯按這顆", "只差送出。<br>拖拖你麥走！");
  for (let i = 0; i < 7 && (await submit.count()); i++) {
    await wait(740);
    await submit.click();
  }
  await loc(".ritual").waitFor();
  await cap(9, "05  /  最後的誠意", "買張票，<br>還要證明有緣？");
  await wait(450);
  await p.getByLabel("擲筊力度").press("Home");
  await btn(/^擲筊$/).click();
  await p.getByText(/笑筊・/).waitFor();
  await wait(650);
  const r = await loc(".ritual").boundingBox();
  await cap(0, "拖曳控制力度", "一平一凸，<br>通過神明驗證。");
  await p.mouse.move(r.x + 165, r.y + r.height * 0.84);
  await p.mouse.down();
  await p.mouse.move(r.x + 190, r.y + r.height * 0.34, { steps: 29 });
  await wait(300);
  await p.mouse.up();
  let lo = 15,
    hi = 85;
  for (let n = 0; n < 5; n++) {
    await p.waitForFunction(() =>
      document.querySelector(".result,.divine input:enabled"),
    );
    if (await loc(".result").count()) break;
    const slider = p.getByLabel("擲筊力度"),
      last = Number(await slider.inputValue());
    if ((await loc(".divine").innerText()).includes("不足")) lo = last + 6;
    else hi = last - 6;
    await slider.fill(String(Math.floor((lo + hi) / 2)));
    await btn(/^擲筊$/).click();
  }
  await loc(".result").waitFor();
  await wait(600);

  await cap(5, "實際通關  /  自動操作錄製", "別人曬票，我曬受難證明。", true);
  await p.mouse.move(110, 130);
  await wait(2500);
  await cap(
    4,
    "一位難求  /  拖延售票有限公司",
    "有拜有保庇，有按沒保證。換你來試！",
    true,
  );
  await p.evaluate(() => {
    const card = document.querySelector("canvas");
    card.style.cssText =
      "position:fixed;z-index:120;width:486px;height:608px;max-width:none;top:17px;left:397px;box-shadow:0 0 0 1600px #171717df";
    document.getElementById("cursor").hidden = true;
  });
  await wait(2750);
  cuts.push([Date.now(), 0]);
  await c.send("Page.stopScreencast");
  await p.evaluate(() => window.rec.stop());
  const data = await p.evaluate(() => window.saveAudio);
  writeFileSync(dir + "audio.webm", Buffer.from(data.split(",")[1], "base64"));
  writeFileSync(
    dir + "meta.json",
    JSON.stringify({ cuts, frames, audioStart }),
  );
  console.log("capture", frames.length, cuts);
} finally {
  await b.close();
}
