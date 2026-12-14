import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Game,
  drawPower,
  drawClause,
  historyKey,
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
  assert.equal(h[historyKey(g.mode, g.name)].best, 4000);
  assert.equal(h[historyKey(g.mode, g.name)].count, 2);
  g.start(1, true, 20000);
  assert.equal(h[historyKey(g.mode, g.name)], undefined);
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
      const world = table(p, 55, 160 + dir * 150, dir, 0.75 * dir);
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
      assert.deepEqual(results, [faces(p, 55)]);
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
  g.assist = true;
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
  assert.equal(h[historyKey(0)].wins, 0);
  assert.equal(h[historyKey(0)].attempts, 1);
  assert.equal(h[historyKey(0)].best, undefined);
  assert.equal(historyKey(1), "正常售票");
});

import { guidance } from "../src/cups";
test("隱藏力度整數、提示、含邊界與同局固定", () => {
  for (let i = 0; i < 71; i++) {
    const t = drawPower(() => (i + 0.5) / 71);
    assert.equal(t, i + 15);
    for (const offset of [-5, 0, 5]) assert.equal(faces(t + offset, t), "聖筊");
    assert.equal(faces(t - 6, t), "笑筊");
    assert.equal(faces(t + 6, t), "陰筊");
    assert.match(guidance(t - 6, t, 1), /不足.*感受到/);
    assert.match(guidance(t + 6, t, 1), /太重.*感受到/);
  }
  const g = new Game();
  g.start(3, false, 0);
  g.tick(3000);
  const target = g.targetPower;
  g.pause(3200);
  g.resume(8600);
  g.action(9000, false);
  assert.equal(g.targetPower, target);
});
test("四次選位，暫停、刁難、重置與正常模式", () => {
  const g = new Game();
  for (const m of [0, 2, 3]) {
    g.start(m, true, 0);
    g.tick(3000);
    if (m === 3) {
      g.action(3100, true, true);
      g.tick(4000);
    }
    assert.equal(g.chooseSeat("A03"), 1);
    g.pause(4100);
    assert.equal(g.chooseSeat("A03"), 0);
    g.resume(5000);
    assert.deepEqual(
      [g.chooseSeat("A03"), g.chooseSeat("A03"), g.chooseSeat("A03"), g.tricks],
      [2, 3, 4, 3],
    );
  }
  g.start(1, true, 0);
  g.tick(3000);
  assert.equal(g.chooseSeat("A03"), 1);
  assert.equal(g.tricks, 0);
});
test("誠意僅限當局，無儲存時評級、時間及目標不變", () => {
  const g = new Game();
  g.start(3, false, 0);
  g.tick(3000);
  const t = g.targetPower;
  g.action(3500, true, true);
  const r = g.result();
  g.unlock("exact");
  g.unlock("stamp");
  g.unlock("stamp");
  assert.deepEqual(g.result().earned, ["exact", "stamp"]);
  assert.deepEqual(r.earned, []);
  assert.deepEqual(rating(r), rating(g.result()));
  assert.equal(g.elapsed, r.elapsed);
  assert.equal(g.targetPower, t);
  g.start(4, false, 5000);
  assert.deepEqual(g.earned, []);
});

import { scenarioIds, targets, scenarios } from "../src/scenarios";
test("不同編號不合計，交錯追蹤，重開清空", () => {
  const g = new Game();
  g.start(0, false, 0);
  g.tick(3000);
  for (const id of ["A01", "A02", "A03", "A04"])
    assert.equal(g.chooseSeat(id), 1);
  assert.equal(g.seat, "");
  g.start(0, false, 0);
  g.tick(3000);
  assert.equal(g.chooseSeat("D04"), 0);
  assert.deepEqual(
    ["A03", "B02", "A03", "A03", "B02", "A03"].map((id) => g.chooseSeat(id)),
    [1, 1, 2, 3, 2, 4],
  );
  assert.deepEqual(g.seatAttemptCounts, { A03: 4, B02: 2 });
  assert.equal(g.seat, "A03");
  assert.equal(g.tricks, 5);
  assert.equal(g.chooseSeat("A03"), 0);
});
test("三情境目標、證書與戰績分離，保留正常舊紀錄", () => {
  const g = new Game();
  const old = { last: g.result(), count: 1, best: 8765 };
  let h: ReturnType<typeof record> = {
    正常售票: old,
    "母湯售票 ／ classic-2": old,
  };
  for (const scene of scenarioIds) {
    g.start(0, false, 0, scene);
    g.tick(3000);
    const list = targets[scene];
    assert.equal(
      new Set(list.map((t) => t.id)).size,
      { concert: 16, course: 8, rail: 65 }[scene],
    );
    for (let i = 1; i <= 4; i++) assert.equal(g.chooseSeat(list[0].id), i);
    assert.equal(g.result().scenarioId, scene);
    h = record(h, g.result());
  }
  assert.equal(Object.keys(h).length, 5);
  assert.equal(h[historyKey(1)].best, 8765);
  assert.equal(h["母湯售票 ／ classic-2"], old);
  assert.equal(
    new Set(scenarioIds.map((id) => scenarios[id].certificate)).size,
    3,
  );
});

import { reorder } from "../src/scenarios";
test("課表與車廂交換維持身分及獨立次數，走道不提供位置", () => {
  for (const id of ["course", "rail"] as const) {
    const orig = targets[id],
      g = new Game();
    g.start(0, false, 0, id);
    g.tick(3000);
    const [a, b] = orig.filter((x) => x.available);
    assert.equal(g.chooseSeat(orig.find((x) => !x.available)!.id), 0);
    let rows = orig;
    for (const t of [a, b, a, a, b, a]) {
      const i = rows.indexOf(t),
        n = g.chooseSeat(t.id);
      if (n === 4) break;
      assert.equal(g.seat, "");
      rows = reorder(id, rows, i, n);
      assert.notEqual(i, rows.indexOf(t));
      assert.equal(new Set(rows).size, orig.length);
      if (id === "rail")
        assert.equal(Math.floor(i / 5), Math.floor(rows.indexOf(t) / 5));
    }
    assert.equal(g.seat, a.id);
    assert.equal(g.tricks, 5);
    g.start(1, false, 0, id);
    g.tick(3000);
    g.chooseSeat(b.id);
    assert.equal(g.seat, b.id);
  }
  assert.deepEqual(
    targets.rail.map((t) => t.id),
    Array.from({ length: 13 }, (_, r) =>
      [..."ABCDE"].map((c) => r + 1 + c),
    ).flat(),
  );
});

test("每局固定一項必要確認，僅在第三條至倒數第四條之間", () => {
  for (const id of scenarioIds) {
    const n = scenarios[id].terms.length;
    assert.ok(n >= 12 && n <= 18);
    assert.equal(
      drawClause(n, () => 0),
      2,
    );
    assert.equal(
      drawClause(n, () => 0.999999),
      n - 4,
    );
    const g = new Game();
    for (const mode of [0, 1, 2, 3, 4]) {
      g.start(mode, false, 0, id);
      const pos = g.ackIndex;
      if (mode === 0 || mode === 2) assert.ok(pos >= 2 && pos <= n - 4);
      else assert.equal(pos, -1);
      g.tick(3100);
      g.pause(3400);
      g.resume(6800);
      g.tick(7000);
      assert.equal(g.ackIndex, pos);
    }
  }
});
test("閱讀與單頁車廂規則隔離舊紀錄，其他正常及擲筊單練不變", () => {
  const g = new Game();
  for (const [mode, id, expected] of [
    [0, "concert", "classic-4"],
    [2, "course", "practice-4-layout2"],
    [3, "rail", "taiwan-3-cabin3"],
    [1, "rail", "normal-1-cabin3"],
    [1, "concert", "normal-1"],
    [1, "course", "normal-1-layout2"],
    [4, "rail", "divine-practice-2"],
  ] as const) {
    g.start(mode, false, 0, id);
    assert.equal(g.result().rulesetId, expected);
    if (mode !== 1 && mode !== 4)
      assert.ok(historyKey(mode, undefined, id).endsWith(expected));
  }
});
