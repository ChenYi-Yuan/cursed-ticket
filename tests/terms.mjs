import assert from "node:assert/strict";
export async function readTerms(
  page,
  {
    keyboard = false,
    touch = false,
    normal = false,
    scene = "concert",
    shot,
  } = {},
) {
  const reader = page.getByRole("region", { name: /閱讀區/ }),
    final = page.getByRole("checkbox", { name: /我不反對/ }),
    ack = reader.getByRole("checkbox"),
    submit = page.getByRole("button", { name: "同意並繼續" });
  const use = (l) =>
    keyboard ? l.press("Space") : touch ? l.tap() : l.click();
  await reader.waitFor();
  const layout = () =>
    page.evaluate(() => {
      const root = document.documentElement,
        r = document.querySelector(".reader");
      return [
        root.scrollHeight <= innerHeight,
        root.scrollWidth <= innerWidth,
        r.clientHeight > 50,
        r.scrollHeight > r.clientHeight,
        document.querySelector(".agreement").getBoundingClientRect().bottom <=
          innerHeight,
      ];
    });
  assert.deepEqual(await layout(), [true, true, true, true, true]);
  assert.equal(await reader.locator(".clause").count(), 14);
  assert.equal(await ack.count(), normal ? 0 : 1);
  if (normal) {
    await use(final);
    return;
  }
  const [name, success] = {
    concert: ["本人確認有可能搶不到票。", "居然真的有人看條款。"],
    course: ["本人確認有可能延畢。", "同學，你比教授還認真。"],
    rail: ["本人確認有可能回不了家。", "恭喜通過閱讀測驗。"],
  }[scene];
  assert.equal(await reader.getByRole("checkbox", { name }).count(), 1);
  const position = () =>
    reader.evaluate((el) => [
      el.scrollTop,
      [...el.children].findIndex((c) => c.querySelector("input")),
    ]);
  const before = await position();
  assert.ok(await final.isChecked());
  assert.ok(before[1] >= 2 && before[1] <= 10);
  if (keyboard) {
    await reader.focus();
    await page.keyboard.press("PageDown");
    await page.waitForFunction(
      () => document.querySelector(".reader").scrollTop > 0,
    );
    await page.keyboard.press("Tab");
    assert.ok(await ack.evaluate((el) => el === document.activeElement));
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    assert.ok(await final.evaluate((el) => el === document.activeElement));
    await use(submit);
    assert.ok(await ack.isChecked());
    await use(final);
  } else {
    await use(final);
    await use(submit);
    await page
      .getByText("您尚有必要確認事項未完成，請重新檢查條款內容。")
      .waitFor();
    assert.ok(!(await final.isChecked()));
    assert.deepEqual(await position(), before);
    if (shot) await shot("error");
    await page.getByRole("button", { name: "暫停" }).click();
    await page.getByRole("button", { name: "繼續遊戲" }).click();
    assert.deepEqual(await position(), before);
    assert.ok(!(await final.isChecked()));
    if (touch) {
      const c = await page.context().newCDPSession(page);
      try {
        const box = await reader.boundingBox(),
          x = box.x + box.width * 0.65,
          y = box.y + box.height * 0.8;
        const send = (type, touchPoints) =>
          c.send("Input.dispatchTouchEvent", { type, touchPoints });
        await send("touchStart", [{ x, y }]);
        for (let i = 1; i <= 6; i++)
          await send("touchMove", [{ x, y: y - i * 10 }]);
        await send("touchEnd", []);
      } finally {
        await c.detach();
      }
    } else {
      await reader.hover();
      await page.mouse.wheel(0, 160);
    }
    await page.waitForFunction(
      () => document.querySelector(".reader").scrollTop > 0,
    );
    await page.waitForTimeout(400);
    await ack.scrollIntoViewIfNeeded();
    await use(ack);
    assert.ok(await ack.isChecked());
    if (shot) await shot("checked");
  }
  await use(submit);
  const thanks = page.getByRole("button", { name: /不用謝謝/ });
  await thanks.waitFor();
  if (scene === "concert") {
    await use(page.getByRole("button", { name: "關閉貼心提醒" }));
    await page.locator('.fakeCare[data-big="true"]').waitFor();
    if (shot) await shot("expanded");
  }
  await use(thanks);
  await page.getByText(success, { exact: false }).waitFor({ timeout: 6500 });
}
