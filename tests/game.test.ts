import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Game,
  record,
  rating,
  defaults,
  save,
  read,
  energy,
} from "../src/game";
import { gain } from "../src/audio";
test("倒數、暫停、掉幀與逾時", () => {
  const g = new Game();
  g.start(0, false, 10);
  for (let i = 0; i < 3; i++) {
    g.tick(10 + i * 1000);
    assert.equal(g.wait, (3 - i) * 1000);
  }
  g.tick(3010);
  assert.equal(g.phase, "PLAYING");
  g.pause(4010);
  g.tick(99999);
  assert.equal(g.elapsed, 1000);
  g.resume(100000);
  g.tick(158999);
  assert.equal(g.elapsed, 59999);
  g.action(159000, true, true);
  assert.equal(g.phase, "TIMEOUT");
  assert.equal(g.valid, 0);
  assert.equal(rating(g.result())[0], "F");
  g.start(2, true, 200000);
  g.tick(300000);
  assert.equal(g.elapsed, 97000);
  assert.equal(g.phase, "PLAYING");
});
test("四關、過場與重置", () => {
  const g = new Game();
  g.start(0, false, 0);
  g.action(3500, false, false, true);
  g.tricks++;
  for (let i = 0; i < 4; i++) {
    g.action(4000 + i * 1850, true, true);
    assert.equal(g.level, i + 1);
    assert.equal(g.times[i], 1000);
  }
  assert.ok(g.won);
  assert.deepEqual([g.valid, g.invalid, g.tricks, g.clicks], [4, 1, 1, 1]);
  const r = g.result(),
    h = record(record({}, r), { ...r, elapsed: 5000 });
  assert.equal(h[g.name].best, 4000);
  assert.equal(h[g.name].count, 2);
  g.start(1, true, 20000);
  assert.equal(h[g.name], undefined);
  assert.equal(
    g.level + g.valid + g.invalid + g.tricks + g.clicks + g.elapsed,
    0,
  );
  assert.ok(!g.assist);
});
test("評級邊界不重疊", () => {
  const r = new Game().result();
  assert.deepEqual(
    [20000, 20001, 35000, 35001, 45000, 45001, 59999].map(
      (elapsed) => rating({ ...r, won: true, elapsed })[0],
    ),
    ["SSS", "SS", "SS", "S", "S", "A", "A"],
  );
});
test("香火值與音量範圍、無儲存環境", () => {
  assert.equal(energy(95, 0, 12), 100);
  assert.equal(energy(2, 2000), 0);
  assert.equal(energy(90, 1000), energy(energy(90, 500), 500));
  assert.equal(gain({ ...defaults, volume: 200 }), 1);
  assert.equal(gain({ ...defaults, mute: true }), 0);
  assert.equal(save("test", 1), false);
  assert.equal(read("test", 2), 2);
});

import { table, faces } from "../src/cups";
import { chaos, stage, events } from "../src/game";
import { certificateText } from "../src/certificate";
test("固定步進，筊杯停穩後只判定一次，邊界與釋放", () => {
  for (const p of [0, 30, 39, 40, 55, 70, 71, 100])
    for (const dir of [-1, 0, 1]) {
      const world = table(p, 160 + dir * 150, dir, 0.75 * dir);
      let results: string[] = [];
      for (let i = 0; i < 260; i++) {
        const result = world.step();
        for (const b of world.cups) {
          assert.ok(
            b.position.x >= 0 &&
              b.position.x <= 320 &&
              b.position.y >= 0 &&
              b.position.y <= 200,
          );
          if (result)
            assert.ok(b.speed < 0.18 && Math.abs(b.angularVelocity) < 0.014);
        }
        if (result) results.push(result);
      }
      assert.deepEqual(results, [faces(p)]);
      world.dispose();
      assert.equal(world.engine.world.bodies.length, 0);
    }
});
test("崩潰指數及分界不改變特殊場關卡順序", () => {
  assert.deepEqual([0, 25, 50, 75, 100].map(stage), [
    "一切正常",
    "略微母湯",
    "開始起肖",
    "系統往生",
    "系統往生",
  ]);
  assert.equal(chaos(99999, 1, 20), 100);
  assert.equal(chaos(-5, 0, -4), 0);
  const g = new Game();
  g.start(3, false, 0);
  g.tick(3000);
  assert.deepEqual(g.route, [4, 0, 1, 3]);
  g.track(1, "mouse", 4, 5);
  g.track(1, "mouse", 7, 9);
  g.track(2, "touch", 1, 2);
  g.track(2, "touch", 9, 2);
  assert.deepEqual(g.travel, { mouse: 5, touch: 8 });
  g.casts = 1;
  g.action(4100, true, true);
  assert.equal(certificateText(g.result(), 1)[0], "神明指定搶票員");
  const a = g.result();
  g.blessed = true;
  assert.notEqual(g.result().rulesetId, a.rulesetId);
  g.start(4, false, 0);
  g.tick(80000);
  assert.ok(!g.done);
  g.action(81000, true, true);
  assert.ok(g.won);
  assert.equal(events.length, 4);
});
test("舊紀錄保留，新完成率不以舊次數推估", () => {
  const g = new Game();
  g.start(0, false, 0);
  g.tick(66000);
  const r = g.result(),
    old = { best: 14000, count: 3, last: r };
  const h = record({ [r.name]: old }, r);
  assert.equal(h[r.name].best, 14000);
  assert.equal(h[r.name].wins, 0);
  assert.equal(h[r.name].attempts, 1);
});
