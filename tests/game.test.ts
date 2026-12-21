import { matchesCode, newCode } from "../src/verification";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Game,
  drawNetworkStep,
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
  assert.equal(rating(g.result())[0], "ㄦ");
  g.start(1, true, 200000);
  g.tick(300000);
  assert.equal(g.elapsed, 97000);
  assert.equal(g.phase, "PLAYING");
});
test("五關、過場與重置", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.action(3500, false, false, true);
  g.tricks++;
  for (let i = 0; i < 4; i++) {
    g.action(4000 + i * 1850, true, true);
    assert.equal(g.level, i + 1);
    assert.equal(g.times[i], 1000);
  }
  assert.equal(g.phase, "LEVEL_COMPLETE");
  assert.ok(!g.won);
  g.tick(10750);
  assert.equal(g.step, 4);
  assert.ok(g.cast(g.targetPower, 10750));
  g.action(13500, true, true);
  assert.ok(g.won);
  assert.deepEqual([g.valid, g.invalid, g.tricks, g.clicks], [5, 1, 1, 1]);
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
  assert.ok(g.assist);
});
test("評級邊界不重疊", () => {
  const r = new Game().result();
  assert.deepEqual(
    [14999, 15000, 24999, 25000, 39999, 40000, 59999].map(
      (elapsed) => rating({ ...r, won: true, completedLevels: 5, elapsed })[0],
    ),
    ["ㄅ", "ㄆ", "ㄆ", "ㄇ", "ㄇ", "ㄈ", "ㄈ"],
  );
});
test("真人驗證與音量範圍、無儲存環境", () => {
  assert.equal(energy(95, 0, 12), 100);
  assert.equal(energy(2, 2000), 0);
  assert.equal(energy(90, 1000), energy(energy(90, 500), 500));
  assert.equal(gain({ ...defaults, volume: 200 }), 1);
  assert.equal(gain({ ...defaults, mute: true }), 0);
  assert.equal(save("test", 1), false);
  assert.equal(read("test", 2), 2);
});

import { table, faces } from "../src/cups";
import {
  chaos,
  pressure,
  events,
  collect,
  collected,
  loadCollection,
  sincere,
} from "../src/game";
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
test("壅塞四階與強制登出界線不改變關卡", () => {
  assert.deepEqual(
    [0, 19999, 20000, 40000, 50000, 60000].map(pressure),
    [0, 0, 1, 2, 3, 4],
  );
  assert.equal(chaos(99999, 1, 20), 100);
  assert.equal(chaos(-5, 0, -4), 0);
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.tick(3000);
  assert.deepEqual(g.route, [0, 1, 2, 3, 4]);
  g.track(1, "mouse", 4, 5);
  g.track(1, "mouse", 7, 9);
  g.track(2, "touch", 1, 2);
  g.track(2, "touch", 9, 2);
  assert.deepEqual(g.travel, { mouse: 5, touch: 8 });
  g.casts = 1;
  g.action(4100, true, true);
  assert.equal(certificateText(g.result(), 1)[0], "拖延售票・五力檢定");
  const a = g.result();
  g.assist = true;
  assert.notEqual(g.result().rulesetId, a.rulesetId);
  g.start(1, false, 0);
  g.tick(80000);
  assert.ok(!g.done);
  g.action(81000, true, true);
  assert.ok(!g.won);
  assert.equal(events.length, 4);
});
test("舊紀錄保留，新完成率不以舊次數推估", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.tick(66000);
  const r = g.result(),
    old = { best: 14000, count: 3, last: r };
  const h = record({ [r.name]: old }, r);
  assert.equal(h[r.name].best, 14000);
  assert.equal(h[historyKey(0)].wins, 0);
  assert.equal(h[historyKey(0)].attempts, 1);
  assert.equal(h[historyKey(0)].best, undefined);
  assert.equal(historyKey(1), "concert/unlimited/five-4");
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
  g.start(0, false, 0, "concert", -1);
  g.tick(3000);
  const target = g.targetPower;
  g.pause(3200);
  g.resume(8600);
  g.action(9000, false);
  assert.equal(g.targetPower, target);
});
test("四次選位，暫停、刁難、重置與無限模式", () => {
  const g = new Game();
  for (const m of [0, 1]) {
    g.start(m, true, 0);
    g.tick(3000);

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
  assert.equal(g.tricks, 1);
});
test("誠意僅限當局，無儲存時評級、時間及目標不變", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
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
  g.start(1, false, 5000);
  assert.deepEqual(g.earned, []);
});

import { scenarioIds, targets, scenarios } from "../src/scenarios";
test("不同編號不合計，交錯追蹤，重開清空", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.tick(3000);
  for (const id of ["A01", "A02", "A03", "A04"])
    assert.equal(g.chooseSeat(id), 1);
  assert.equal(g.seat, "");
  g.start(0, false, 0, "concert", -1);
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
  assert.equal(h["正常售票"].best, 8765);
  assert.ok(!h[historyKey(1)]);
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
    assert.equal(g.seat, "");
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
    for (const mode of [0, 1]) {
      g.start(mode, false, 0, id);
      const pos = g.ackIndex;
      assert.ok(pos >= 2 && pos <= n - 4);

      g.tick(3100);
      g.pause(3400);
      g.resume(6800);
      g.tick(7000);
      assert.equal(g.ackIndex, pos);
    }
  }
});

test("六組獨立鍵，最後一秒出手鎖定時間，成功逾時互斥", () => {
  const keys = new Set();
  for (const scene of scenarioIds)
    for (const m of [0, 1]) {
      keys.add(historyKey(m, undefined, scene));
      for (const when of [59999, 60000, 90000]) {
        const g = new Game();
        g.start(m, false, 0, scene, -1);
        for (const t of [3000, 3850, 4700, 5550]) g.action(t, true, true);
        assert.equal(g.level, 4);
        assert.equal(g.done, false);
        const ok = g.cast(g.targetPower + 5, 6750 + when);
        assert.equal(ok, m === 1 || when < 60000);
        assert.equal(g.cast(g.targetPower, 7000 + when), false);
        g.action(9900 + when, true, true);
        g.tick(999999);
        assert.equal(g.won, ok);
        assert.equal(g.level, ok ? 5 : 4);
        assert.equal(rating(g.result())[0], m ? "∞" : ok ? "ㄈ" : "ㄦ");
        assert.equal(g.result().remainingTime, m ? null : ok ? 1 : 0);
        assert.equal(g.earned.includes("limit"), !m && ok);
      }
    }
  assert.equal(keys.size, 6);
});
test("主動退出不計入失敗、舊收藏不補造日期、極限成就不蓋誠意章", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.exited = true;
  assert.equal(rating(g.result())[0], "—");
  const h = record({}, g.result());
  assert.equal(h[historyKey(0)].attempts, 0);
  assert.equal(h[historyKey(0)].firstFailure, undefined);
  assert.equal(sincere({ earned: ["limit"] }), false);
  assert.ok(sincere({ earned: ["exact"] }));
  const prev = Object.keys(collected).length;
  assert.ok(collect("friend"));
  assert.ok(!collect("friend"));
  assert.equal(Object.keys(collected).length, prev + 1);
  assert.deepEqual(loadCollection(), {});
});

test("五碼必有英數、排除混淆字、只接受正確英數且可換碼", () => {
  for (const rng of [Math.random, () => 0, () => 0.5, () => 0.99999]) {
    let previous = "";
    for (let i = 0; i < 300; i++) {
      const value = newCode(previous, rng);
      assert.notEqual(value, previous);
      assert.match(value, /^(?=.*[A-Z])(?=.*[2-9])[A-HJ-NP-Z2-9]{5}$/);
      assert.ok(matchesCode(value.toLowerCase(), value));
      assert.ok(!matchesCode(previous, value));
      previous = value;
    }
  }
  assert.ok(!matchesCode("ſ2345", "S2345"));
});

test("過場可跳過、暫停不偷跑且連點不影響操作時間", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  g.skipReceipt(1500);
  assert.equal(g.phase, "COUNTDOWN");
  for (let i = 0; i < 4; i++) {
    const t = 4000 + 2000 * i;
    g.action(t, true, true);
    g.pause(t + 100);
    g.skipReceipt(t + 600);
    assert.equal(g.phase, "LEVEL_COMPLETE");
    g.resume(t + 800);
    g.skipReceipt(t + 1000);
    g.skipReceipt(t + 1500);
    assert.equal(g.elapsed, (i + 1) * 1000);
    assert.equal(g.phase, "PLAYING");
  }
  assert.equal(g.step, 4);
  assert.ok(!g.done);
});

test("網路事件只抽一次，三個安全時點各佔兩成，其餘不觸發", () => {
  assert.deepEqual(
    [0, 0.19, 0.2, 0.39, 0.4, 0.59, 0.6, 0.99].map(drawNetworkStep),
    [0, 0, 1, 1, 2, 2, -1, -1],
  );
  for (const at of [0, 1, 2, -1]) {
    const g = new Game();
    g.start(0, false, 0, "rail", at);
    let t = 3000;
    for (let level = 0; level < 3; level++) {
      t += 1000;
      g.action(t, true, true);
      if (level === at) {
        assert.equal(g.phase, "RECONNECTING");
        g.action(t + 100, true, true);
        g.skipReceipt(t + 200);
        g.pause(t + 300);
        g.tick(t + 5000);
        assert.equal(g.wait, 2700);
        g.resume(t + 5300);
        t += 8000;
        g.tick(t - 1);
        assert.equal(g.phase, "RECONNECTING");
        g.tick(t);
      }
      assert.equal(g.phase, "LEVEL_COMPLETE");
      g.skipReceipt(t);
    }
    assert.deepEqual(g.times, [1000, 1000, 1000]);
    assert.equal(g.tricks, Number(at !== -1));
    assert.equal(g.valid, 3);
    assert.equal(g.elapsed, 3000);
    g.start(0, false, t, "course", -1);
    assert.equal(g.stalledAt, null);
    assert.equal(g.tricks, 0);
  }
});
test("最後十秒不觸發、無限模式可觸發，掉幀只扣超出的有效時間", () => {
  for (const m of [0, 1]) {
    const g = new Game();
    g.start(m, false, 0, "concert", 0);
    g.action(53000, true, true);
    assert.equal(g.reconnecting, !!m);
    g.tick(53000 + (m ? 3000 : 0) + 850 + 25);
    assert.equal(g.elapsed, 50025);
  }
});

import { milestone } from "../src/game";
import { tracks, beatLength } from "../src/score";
test("五關樂句與緊張節奏", () => {
  assert.equal(new Set(tracks.map((t) => t.notes.join())).size, 5);
  tracks.forEach((t, i) => {
    assert.equal(t.notes.length, 16);
    assert.equal(t.bass.length, 4);
    assert.ok(beatLength(i, 10, 100) < beatLength(i, 11, 100));
    assert.ok(beatLength(i, 11, 100) < beatLength(i, Infinity, 0));
  });
});
test("首次、刷新、平手、一般與退件", () => {
  const r = { ...new Game().result(), won: true, elapsed: 20500 };
  assert.equal(milestone(r), "first");
  assert.equal(milestone(r, 20501), "best");
  assert.equal(milestone(r, 20500), "clear");
  assert.equal(milestone(r, 20000), "clear");
  assert.equal(milestone({ ...r, won: false }), "timeout");
});
test("精準命中與極限通關依序通知，已收藏仍計入當局", () => {
  const g = new Game();
  const saved = { ...collected };
  try {
    delete collected.exact;
    delete collected.limit;
    for (let round = 0; round < 2; round++) {
      g.start(0, false, 0, "concert", -1);
      for (const t of [3000, 3850, 4700, 5550]) g.action(t, true, true);
      assert.ok(g.cast(g.targetPower, 6750 + 59500));
      g.unlock("exact");
      g.action(68000, true, true);
      assert.deepEqual(g.discoveries, round === 0 ? ["exact", "limit"] : []);
      assert.deepEqual(g.earned, ["exact", "limit"]);
      assert.equal(g.elapsed, 59500);
    }
  } finally {
    delete collected.exact;
    delete collected.limit;
    Object.assign(collected, saved);
  }
});
test("臺味角色沿用注音分界，無限、逾時各自獨立", () => {
  const r = { ...new Game().result(), won: true, completedLevels: 5, mode: 0 };
  assert.deepEqual(
    [14999, 15000, 24999, 25000, 39999, 40000, 59999, 60000].map(
      (elapsed) => rating({ ...r, elapsed })[1],
    ),
    [
      "機房綠乖乖本尊・人形外掛",
      "超商 ibon 霸主・網咖光纖戰神",
      "超商 ibon 霸主・網咖光纖戰神",
      "媽祖託夢幸運兒・柱子守護者",
      "媽祖託夢幸運兒・柱子守護者",
      "大巨蛋下水道特等席住戶",
      "大巨蛋下水道特等席住戶",
      "佛系免費仔・歸剛欸慢郎中",
    ],
  );
  assert.equal(rating({ ...r, mode: 1, elapsed: 84000 })[1], "泡茶里長伯");
});

import { stamped } from "../src/roles";
test("踩雷影響總耗時與評級，追逐、暫停、無限模式不罰時", () => {
  const g = new Game();
  g.start(0, false, 0);
  g.action(15000, false, false, false, "trap");
  assert.equal(g.activeTime, 12000);
  assert.equal(g.result().elapsed, 15000);
  assert.equal(
    rating({ ...g.result(), won: true, completedLevels: 5 })[0],
    "ㄆ",
  );
  g.action(15000, false, false, false, "chase");
  g.pause(15000);
  g.action(16000, false, false, false, "trap");
  assert.equal(g.penalty, 3000);
  assert.equal(g.mistakes, 1);
  g.resume(16000);
  g.action(59000, false, false, false, "trap");
  assert.equal(g.phase, "TIMEOUT");
  assert.equal(g.result().remainingTime, 0);
  assert.equal(g.result().elapsed, 61000);
  g.start(1, false, 0);
  for (let i = 0; i < 8; i++) g.action(3000, false, false, false, "trap");
  assert.equal(stamped(g.result().mistakes), false);
  g.action(3000, false, false, false, "trap");
  assert.equal(stamped(g.result().mistakes), true);
  assert.equal(g.penalty, 0);
  assert.equal(g.elapsed, 0);
});

test("音樂在最後十五秒分段加速，不重複疊加原本的尾段加速", () => {
  for (let i = 0; i < 5; i++) {
    const normal = beatLength(i, 15, 70);
    assert.equal(beatLength(i, Infinity, 70), normal);
    assert.ok(Math.abs(normal / beatLength(i, 14.99, 70) - 1.12) < 1e-8);
    assert.ok(Math.abs(normal / beatLength(i, 10, 70) - 1.15) < 1e-8);
  }
});
test("撤件延遲排除暫停及罰時，保留首次誤按，重新開始清空", () => {
  const g = new Game();
  g.start(0, false, 0, "concert", -1);
  for (const t of [3000, 3850, 4700]) g.action(t, true, true);
  g.tick(5550);
  g.markSlip(5560);
  g.pause(5600);
  g.resume(10600);
  g.markSlip(11380, true);
  g.action(11380, false, false, false, "trap");
  g.markSlip(12000, true);
  assert.equal(g.greenMs, 820);
  assert.deepEqual(g.result().penalties, [830]);
  g.action(12000, true, true);
  g.tapWait();
  g.tick(12450);
  g.tapWait();
  assert.equal(g.pendingTaps, 1);
  g.start(0, false, 20000);
  assert.equal(g.greenMs, null);
  assert.deepEqual(g.penalties, []);
  assert.equal(g.pendingTaps, 0);
});
