import { chromium } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    offline: true,
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await p.goto(
    new URL("../dist-offline/Cursed-Ticket.html", import.meta.url).href,
  );
  await p.locator(".front").waitFor();
  await p.addStyleTag({
    content:
      "header nav,header button,footer,.overview,.intro button{display:none!important}.front{width:90%;padding:10px 0}.app{height:630px;min-height:0}.intro small{font-size:19px;display:block;margin-top:18px}.intro p{font-weight:900}.front .intro h1{font-size:65px}header{padding:0 5%}header:after{content:'CURSED TICKET    /    60 SEC';font:900 21px monospace}",
  });
  await p.screenshot({ path: "public/tardy.png" });
} finally {
  await b.close();
}
