import assert from "node:assert/strict";
export async function verifyCode(p, touch = false, shot = async () => {}) {
  const input = p.getByLabel("輸入驗證碼");
  const read = async () =>
    (await p.locator(".codeArt svg").getAttribute("aria-label"))
      .slice(4)
      .replaceAll(" ", "");
  const use = (name) =>
    touch
      ? p.getByRole("button", { name }).tap()
      : p.getByRole("button", { name }).click();
  await input.waitFor();
  assert.ok((await input.boundingBox()).height >= 44);
  assert.ok(
    await p
      .locator(".codeEntry")
      .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
  );
  assert.match(await p.locator("#codeHint").innerText(), /蓄力完成/);
  const initial = await read();
  assert.match(initial, /^(?=.*[A-Z])(?=.*[2-9])[A-HJ-NP-Z2-9]{5}$/);
  assert.equal(await p.locator(".reader,.pump").count(), 0);
  await shot(touch ? "18-code-mobile" : "17-code-desktop");
  await input.fill("00000");
  if (touch) await use("確認驗證碼");
  else await input.press("Enter");
  assert.equal(await input.inputValue(), "");
  assert.equal(await p.locator(".broadcast").getAttribute("data-tone"), "bad");
  assert.match(await p.locator("#codeHint").innerText(), /驗證碼錯誤/);
  const retry = await read();
  assert.notEqual(retry, initial);
  assert.match(await p.locator(".broadcast").innerText(), /印表機/);
  await shot(touch ? "20-error-mobile" : "19-error-desktop");
  await use(/換一組/);
  const value = await read();
  assert.notEqual(value, retry);
  await input.fill(value.slice(0, 2));
  await use("暫停");
  await use("繼續遊戲");
  assert.equal(await read(), value);
  assert.equal(await input.inputValue(), value.slice(0, 2));
  await use("文字版");
  assert.equal(
    (await p.locator(".codeArt").innerText()).replaceAll(" ", ""),
    value,
  );
  await input.fill(value.toLowerCase());
  assert.equal(
    await p.locator("#codeHint").getAttribute("data-state"),
    "typing",
  );
  if (touch) await use("確認驗證碼");
  else await input.press("Enter");
  await p.getByText(/恭喜您暫時被認定為人類/).waitFor();
}
