import assert from "node:assert/strict";
export async function verifyDivine(
  p,
  { touch = false, seal = false, shot = async () => {}, exact = false } = {},
) {
  const slider = p.locator(".ritual + b + label input"),
    cast = p.getByRole("button", { name: "擲筊", exact: true });
  const use = (l) => (touch ? l.tap() : l.click());
  await cast.waitFor();
  await shot("11-sincerity-verification");
  assert.doesNotMatch(
    await p.locator(".play").innerText(),
    /正確力度|40–70|指定力度/,
  );
  assert.doesNotMatch(
    await slider.evaluate((el) => getComputedStyle(el).backgroundImage),
    /gradient/,
  );
  if (seal) {
    for (let i = 1; i <= 5; i++) {
      await use(p.locator(".seal"));
      if (i === 3) await p.getByText(/神明感受到你的誠意了/).waitFor();
    }
    const pop = p.getByRole("dialog", { name: "心誠則靈", exact: true });
    await pop.waitFor();
    const clock = await p.locator(".clock strong").innerText();
    await p.waitForTimeout(500);
    assert.equal(await p.locator(".clock strong").innerText(), clock);
    await shot("14-secret-achievement");
    await use(pop.getByRole("button", { name: "收下並繼續遊戲" }));
    await pop.waitFor({ state: "detached" });
  }
  async function collectAwards() {
    while (await p.locator("dialog.achievement").count())
      await use(p.locator("dialog.achievement button"));
  }
  if (exact) {
    await slider.fill("50");
    await cast.press("Enter");
    await p.locator(".result").waitFor();
    await p.getByRole("dialog", { name: "誠意十足" }).waitFor();
    await collectAwards();
    assert.match(await p.locator(".result").innerText(), /誠意十足/);
    return;
  }
  if (seal) {
    await slider.press("Home");
    await use(cast);
    assert.equal(await slider.isDisabled(), true);
    assert.equal(await cast.isDisabled(), true);
    await p.getByRole("button", { name: "暫停" }).click();
    await p.getByRole("button", { name: "繼續遊戲" }).click();
    await p.getByText(/笑筊・誠意不足/).waitFor();
    await slider.press("End");
    await use(cast);
    await p.getByText(/陰筊・誠意太重/).waitFor();
  }
  let lo = 15,
    hi = 85;
  for (let i = 0; i < 6; i++) {
    const power = Math.floor((lo + hi) / 2);
    await slider.fill(String(power));
    await use(cast);
    await p.waitForFunction(
      () =>
        document.querySelector(".result") ||
        document.querySelector(".divine input:enabled"),
    );
    if (await p.locator(".result").count()) return collectAwards();
    const msg = await p.locator(".divine>b").innerText();
    if (msg.includes("不足")) lo = power + 6;
    else {
      assert.match(msg, /太重/);
      hi = power - 6;
    }
  }
  assert.fail("力度搜尋失敗");
}
