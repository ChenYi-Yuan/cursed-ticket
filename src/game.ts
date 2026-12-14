import { scenarios, targets, type ScenarioId } from "./scenarios";
export const modes = [
  "母湯售票",
  "正常售票",
  "無限輪迴",
  "有拜有票特別場",
  "擲筊練習",
];
export function modeName(mode: number, scene: ScenarioId) {
  const s = scenarios[scene];
  return mode === 3 ? s.levels[4] + "特別場" : (s.mode[mode] ?? modes[mode]);
}
function rule(mode: number, scene: ScenarioId) {
  if (scene === "rail" && mode !== 4) return rules[mode] + "-cabin3";
  return rules[mode] + (scene !== "concert" && mode !== 4 ? "-layout2" : "");
}
export const grades = [
  [20000, "SSS", "拖延系統馴獸師"],
  [35000, "SS", "搶票界傳奇"],
  [45000, "S", "耐心超人"],
  [60000, "A", "人類最後希望"],
] as const;
export const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
export const energy = (e: number, dt: number, add = 0) =>
  clamp(Math.max(0, e - dt * 0.004) + add, 100);
export const sec = (ms: number) => (ms / 1000).toFixed(2) + " 秒";
export const defaults = {
  mute: false,
  music: false,
  sfx: true,
  volume: 35,
  reduce: false,
  assist: false,
};
export type Settings = typeof defaults;
export function read<T>(k: string, d: T): T {
  try {
    return JSON.parse(localStorage.getItem("ct01" + k) ?? "null") ?? d;
  } catch {
    return d;
  }
}
export function save(k: string, v: unknown) {
  try {
    localStorage.setItem("ct01" + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
export const routes = [
  [0, 1, 2, 3],
  [0, 1, 2, 3],
  [0, 1, 2, 3],
  [4, 0, 1, 3],
  [4],
];
export const rules = [
  "classic-4",
  "normal-1",
  "practice-4",
  "taiwan-3",
  "divine-practice-2",
];
export const chaos = (ms: number, progress: number, tricks: number) =>
  Math.round(clamp(ms / 1500 + progress * 36 + tricks * 5, 100));
export const stages = ["一切正常", "略微母湯", "開始起肖", "系統往生"];
export const stage = (n: number) =>
  stages[Math.min(3, Math.floor(clamp(n, 100) / 25))];
export const events = [
  ["404 NOT FOUND 世界巡迴演唱會", "找得到人，找不到票。", "今日依然不開賣。"],
  ["伺服器告別演唱會", "讓我們一起送走伺服器。", "系統往生中。"],
  ["系統維護音樂祭", "開演日期將另行通知。", "延期至下輩子。"],
  ["有拜有票音樂祭", "三分靠手速，七分靠神明。", "神明審核中。"],
];
export function drawPower(random = Math.random) {
  return 15 + Math.floor(random() * 71);
}
export const badges = { stamp: "心誠則靈", exact: "誠意十足" };
export type Badge = keyof typeof badges;
export function historyKey(
  mode: number,
  name: string | undefined = undefined,
  scene: ScenarioId = "concert",
) {
  name ??= modeName(mode, scene);
  if (scene === "concert" && (mode === 1 || mode === 4))
    return mode === 1 ? name : name + " ／ " + rules[mode];
  return scenarios[scene].title + " ／ " + name + " ／ " + rule(mode, scene);
}
// Zero-based clause index, from the third through the fourth from last.
export function drawClause(count: number, random = Math.random) {
  return 2 + Math.floor(random() * (count - 5));
}
export class Game {
  ackIndex = -1;
  phase:
    | "HOME"
    | "COUNTDOWN"
    | "PLAYING"
    | "LEVEL_COMPLETE"
    | "SUCCESS"
    | "TIMEOUT" = "HOME";
  paused = false;
  times: number[] = [];
  mode = 0;
  event = 0;
  seat = "";
  casts = 0;
  scenarioId: ScenarioId = "concert";
  get scene() {
    return scenarios[this.scenarioId];
  }
  seatAttemptCounts: Record<string, number> = {};
  lastPower = 0;
  targetPower = 0;
  stampClicks = 0;
  earned: Badge[] = [];
  unlock(b: Badge) {
    if (this.earned.includes(b)) return;
    this.earned.push(b);
    const old = read<Badge[]>("badges", []);
    if (Array.isArray(old) && !old.includes(b)) save("badges", [...old, b]);
  }
  chooseSeat(id: string) {
    if (this.step !== 0 || this.phase !== "PLAYING" || this.paused || this.seat)
      return 0;
    if (!targets[this.scenarioId].some((t) => t.id === id && t.available))
      return 0;
    const count = (this.seatAttemptCounts[id] ?? 0) + 1;
    this.seatAttemptCounts[id] = count;
    if (this.mode === 1 || count === 4) this.seat = id;
    else this.tricks++;
    return count;
  }
  travel = { mouse: 0, touch: 0 };
  prev = new Map<number, [number, number]>();
  track(id: number, kind: string, x: number, y: number) {
    if (
      this.paused ||
      this.phase !== "PLAYING" ||
      (kind !== "mouse" && kind !== "touch")
    )
      return;
    const old = this.prev.get(id);
    if (old) this.travel[kind] += Math.hypot(old[0] - x, old[1] - y);
    this.prev.set(id, [x, y]);
  }
  get route() {
    return routes[this.mode];
  }
  get step() {
    return this.route[this.level];
  }
  get practice() {
    return this.mode === 2 || this.mode === 4;
  }
  get chaos() {
    return chaos(
      this.practice ? 0 : this.elapsed,
      this.level / this.route.length,
      this.tricks,
    );
  }

  assist = false;
  elapsed = 0;
  last = 0;
  since = 0;
  wait = 3000;
  valid = 0;
  invalid = 0;
  tricks = 0;
  clicks = 0;
  get name() {
    return modeName(this.mode, this.scenarioId) + (this.assist ? "・輔助" : "");
  }
  get level() {
    return this.times.length;
  }
  get won() {
    return this.phase === "SUCCESS";
  }
  get done() {
    return this.won || this.phase === "TIMEOUT";
  }
  start(
    mode: number,
    assist: boolean,
    t: number,
    scenarioId: ScenarioId = "concert",
  ) {
    Object.assign(this, new Game(), {
      mode,
      scenarioId,
      assist: assist && mode !== 1,
      last: t,
      ackIndex:
        mode === 0 || mode === 2
          ? drawClause(scenarios[scenarioId].terms.length)
          : -1,
      targetPower: routes[mode][0] === 4 ? drawPower() : 0,
      phase: "COUNTDOWN",
    });
  }
  tick(t: number) {
    if (this.paused || this.done || this.phase === "HOME") return;
    let dt = Math.max(0, t - this.last);
    this.last = t;
    if (this.phase !== "PLAYING") {
      this.wait -= dt;
      if (this.wait > 0) return;
      dt = -this.wait;
      this.phase = "PLAYING";
    }
    this.elapsed += dt;
    if (!this.practice && this.elapsed >= 60000) {
      this.phase = "TIMEOUT";
      this.elapsed = 60000;
    }
  }
  pause(t: number) {
    this.tick(t);
    if (!this.done) this.paused = true;
    this.prev.clear();
  }
  resume(t: number) {
    this.last = t;
    this.paused = false;
  }
  action(t: number, ok: boolean, pass = false, pointer = false) {
    this.tick(t);
    if (this.paused || this.phase !== "PLAYING") return;
    if (pointer) this.clicks++;
    if (!ok) {
      this.invalid++;
      return;
    }
    this.valid++;
    if (pass) {
      this.prev.clear();
      this.times.push(this.elapsed - this.since);
      this.since = this.elapsed;
      this.phase =
        this.level === this.route.length ? "SUCCESS" : "LEVEL_COMPLETE";
      this.wait = 850;
    }
  }
  result() {
    return {
      name: this.name,
      version: "0.2.1",
      rulesetId:
        rule(this.mode, this.scenarioId) + (this.assist ? "-assist" : ""),
      event: this.event,
      scenarioId: this.scenarioId,
      seat: this.seat,
      casts: this.casts,
      earned: [...this.earned],
      travel: { ...this.travel },
      chaos: this.chaos,
      mode: this.mode,
      elapsed: this.elapsed,
      won: this.won,
      times: [...this.times],
      valid: this.valid,
      invalid: this.invalid,
      tricks: this.tricks,
      clicks: this.clicks,
    };
  }
}
export type Result = ReturnType<Game["result"]>;
export function rating(r: Result) {
  if (r.mode !== 0 && r.mode !== 3)
    return [
      r.won ? "OK" : "END",
      r.mode === 1 ? scenarios[r.scenarioId].mode[1] : "不限時練習",
    ];
  if (!r.won) return ["F", "拖延售票受害者"];
  const [, g, title] = grades.find(([max]) => r.elapsed <= max)!;
  return [g, g === "SS" ? scenarios[r.scenarioId].rank : title];
}
export function joke(r: Result) {
  return !r.won
    ? "網站下班了，你明天再來。"
    : r.mode === 1
      ? "原來按鈕真的可以乖乖待著。"
      : r.invalid > 3
        ? "你點得越認真，系統越心虛。"
        : r.elapsed < 20000
          ? "系統還沒反應過來，你就搶到了。"
          : "你的耐心已超越系統的良心。";
}
export type History = Record<
  string,
  {
    best?: number;
    count: number;
    last: Result;
    attempts?: number;
    wins?: number;
  }
>;
export function record(h: History, r: Result): History {
  const key = historyKey(r.mode, r.name, r.scenarioId),
    old = h[key];
  return {
    ...h,
    [key]: {
      last: r,
      attempts: (old?.attempts ?? 0) + 1,
      wins: (old?.wins ?? 0) + Number(r.won),
      best: r.won ? Math.min(old?.best ?? Infinity, r.elapsed) : old?.best,
      count: (old?.count ?? 0) + Number(r.won),
    },
  };
}
