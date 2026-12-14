import assert from "node:assert/strict";

// Drive the same captured pointer path as a player, including on touch screens.
export async function recycleTerms(
  page,
  { keyboard = false, touch = false, reset = false } = {},
) {
  const blocks = page.locator(".field .block");
  const check = page.getByRole("checkbox");
  const refresh = page.getByRole("button", { name: "重整障礙" });
  await refresh.waitFor();
  const session = touch ? await page.context().newCDPSession(page) : null;
  async function drag(targetY) {
    const field = await page.locator(".field").boundingBox();
    const top = await blocks.first().boundingBox();
    const x = top.x + top.width / 2,
      y = top.y + top.height / 2;
    const end = field.y + targetY * field.height;
    if (session) {
      const send = (type, points) =>
        session.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await send("touchStart", [{ x, y }]);
      for (let i = 1; i <= 8; i++)
        await send("touchMove", [{ x, y: y + ((end - y) * i) / 8 }]);
      await send("touchEnd", []);
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, end, { steps: 10 });
      await page.mouse.up();
    }
  }
  async function expectRemaining(n) {
    await page.waitForFunction(
      (n) => document.querySelectorAll(".field .block").length === n,
      n,
    );
    assert.equal(await check.isDisabled(), n > 0);
    const controls = page.locator(".board").getByRole("button");
    assert.deepEqual(await controls.allTextContents(), n ? ["重整障礙"] : []);
  }
  try {
    await expectRemaining(4);
    if (reset) {
      await page.waitForTimeout(600);
      const box = await blocks.first().boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
      await expectRemaining(4);
      await drag(0.36);
      await expectRemaining(4);
      await drag(0.12);
      await expectRemaining(3);
      for (let i = 0; i < 2; i++) {
        const time = async () =>
          Number(await page.locator(".hud strong").innerText());
        const before = await time();
        const previous = await blocks.first().elementHandle();
        if (touch) await refresh.tap();
        else await refresh.click();
        await expectRemaining(4);
        assert.equal(await previous.evaluate((el) => el.isConnected), false);
        await previous.dispose();
        if (Number.isFinite(before)) assert.ok((await time()) <= before);
      }
    }
    await page.waitForTimeout(650);
    for (let n = 4; n > 0; n--) {
      if (keyboard) {
        const block = blocks.first();
        await block.press("Space");
        for (let i = 0; i < 9; i++) await block.press("ArrowUp");
        await block.press("Space");
      } else await drag(0.12);
      await expectRemaining(n - 1);
    }
  } finally {
    await session?.detach();
  }
}
