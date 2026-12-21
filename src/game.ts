import { version as gameVersion } from "../package.json";
import { roles } from "./roles";
import { motion } from "./motion";
import { scenarios, targets, type ScenarioId } from "./scenarios";
export const modes = ["搶票模式", "無限模式"];
export const modeIds = ["timed", "unlimited"] as const;
export const route = [0, 1, 2, 3, 4] as const;
export const difficulty = {
  pulse: 9,
  held: 330,
  assistPulse: 15,
  decay: 0.004,
  escapes: 5,
  acceleration: 5250,
  velocity: 495,
  catchDistance: 125,
  interval: 320,
  tolerance: 5,
};
export function modeName(mode: number, _scene: ScenarioId) {
  return modes[mode];
}
export const grades = [
  [15000, "ㄅ", roles["ㄅ"][0]],
  [25000, "ㄆ", roles["ㄆ"][0]],
  [40000, "ㄇ", roles["ㄇ"][0]],
  [60000, "ㄈ", roles["ㄈ"][0]],
] as const;
export function pressure(ms: number) {
  return ms >= 60000
    ? 4
    : ms >= 50000
      ? 3
      : ms >= 40000
        ? 2
        : ms >= 20000
          ? 1
          : 0;
}
export const stages = [
  "系統正常",
  "系統壅塞",
  "名額即將釋出",
  "即將強制登出",
  "工作階段終止",
];
export const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
export const energy = (e: number, dt: number, add = 0) =>
  clamp(Math.max(0, e - dt * difficulty.decay) + add, 100);
export const sec = (ms: number) => (ms / 1000).toFixed(2) + " 秒";
export const defaults = {
  haptic: false,
  mute: false,
  music: false,
  character: true,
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
export const chaos = (ms: number, progress: number, tricks: number) =>
  Math.round(clamp(ms / 1500 + progress * 36 + tricks * 5, 100));
export const events = [
  ["404 NOT FOUND 世界巡迴演唱會", "找得到人，找不到票。", "今日依然不開賣。"],
  ["伺服器告別演唱會", "讓我們一起送走伺服器。", "系統往生中。"],
  ["系統維護音樂祭", "開演日期將另行通知。", "延期至下輩子。"],
  ["有拜有票音樂祭", "三分靠手速，七分靠神明。", "神明審核中。"],
];
export function drawPower(random = Math.random) {
  return 15 + Math.floor(random() * 71);
}
export const registry = {
  friend: ["拖拖的朋友", "牠決定下班後也不回你。", "有人在票上加班。"],
  quality: [
    "品質保證極差",
    "品管部蓋章認證，穩定失常。",
    "票面上的保證可信嗎？",
  ],
  reader: ["居然真的有人看", "說明書第一次有了讀者。", "故事的最後一行。"],
  service: ["已讀不回專家", "問題已轉交給不存在的部門。", "客服也需要陪伴。"],
  shrine: ["香客報到", "祈福收據僅供心安。", "求個好兆頭。"],
  archive: ["考古學家", "連延期的場次都沒錯過。", "舊海報還在倉庫。"],
  regret: ["不堪回首", "重看失敗，也需要勇氣。", "第一次總是特別難忘。"],
  author: ["誠意的秘密", "創作者把名字藏在辦公室裡。", "誰在拖延？"],
  engineer: [
    "系統工程師",
    "你被錄取了，上班日另行通知。",
    "設定裡有沒有品質保證？",
  ],
  version: ["你也是工程師？", "版本沒變，手指倒是熱了。", "頁尾的數字。"],
  stamp: ["心誠則靈", "神明已讀，伺服器未讀。", "最後的誠意。"],
  exact: ["誠意十足", "誠意剛剛好，神明都被你感動了。", "不多也不少。"],
  limit: ["極限通關", "最後一秒，還來得及。", "與截止時間擦身而過。"],
} as const;
export type Badge = keyof typeof registry;
export const ids = Object.keys(registry) as Badge[];
type Collection = Partial<Record<Badge, string | null>>;
export function loadCollection() {
  const saved = read<Collection>("collection", {}),
    old = read<unknown>("badges", []);
  const out: Collection = {};
  for (const k of ids) {
    const date = saved?.[k];
    if (typeof date === "string" && Number.isFinite(Date.parse(date)))
      out[k] = date;
    else if (Array.isArray(old) && old.includes(k)) out[k] = null;
  }
  return out;
}
export const collected = loadCollection();
export function collect(k: Badge) {
  if (k in collected) return false;
  collected[k] = new Date().toISOString();
  save("collection", collected);
  return true;
}
export function sincere(r: { earned: Badge[] }) {
  return r.earned.some((k) => k === "stamp" || k === "exact");
}
export function historyKey(
  mode: number,
  name?: string,
  scene: ScenarioId = "concert",
) {
  return [
    scene,
    modeIds[mode],
    "five-4" + (name?.endsWith("・輔助") ? "-assist" : ""),
  ].join("/");
}
// Zero-based clause index, from the third through the fourth from last.
export function drawClause(count: number, random = Math.random) {
  return 2 + Math.floor(random() * (count - 5));
}
export const networkDelay = 3000;
export function drawNetworkStep(roll = Math.random()) {
  const step = Math.floor(roll * 5);
  return step < 3 ? step : -1;
}
export class Game {
  get reconnecting() {
    return this.phase === "RECONNECTING";
  }
  networkStep = -1;
  stalledAt: number | null = null;
  ackIndex = -1;
  phase:
    | "HOME"
    | "RECONNECTING"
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
  discoveries: Badge[] = [];
  unlock(b: Badge) {
    if (this.earned.includes(b)) return;
    this.earned.push(b);
    if (collect(b)) this.discoveries.push(b);
  }
  chooseSeat(id: string) {
    if (this.step !== 0 || this.phase !== "PLAYING" || this.paused || this.seat)
      return 0;
    if (!targets[this.scenarioId].some((t) => t.id === id && t.available))
      return 0;
    const count = (this.seatAttemptCounts[id] ?? 0) + 1;
    this.seatAttemptCounts[id] = count;
    if (count === 4) this.seat = id;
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
    return route;
  }
  get step() {
    return this.route[this.level];
  }
  get practice() {
    return this.mode === 1;
  }
  get chaos() {
    return clamp(
      chaos(
        this.practice ? 0 : this.elapsed,
        this.level / this.route.length,
        this.tricks,
      ) + this.stress,
      100,
    );
  }

  assist = false;
  elapsed = 0;
  last = 0;
  since = 0;
  wait = 3000;
  valid = 0;
  codeFailures = 0;
  enlargedHelp = false;
  networkTaps = 0;
  pendingTaps = 0;
  slipAt: number | null = null;
  greenMs: number | null = null;
  faultAt: number | null = null;
  penalties: number[] = [];
  // Measure reaction latency on the active clock, excluding pauses and penalties.
  markSlip(now: number, green = false) {
    if (this.phase !== "PLAYING" || this.step !== 3 || this.paused) return;
    const at = this.activeTime + Math.max(0, now - this.last);
    if (!green) this.slipAt ??= at;
    else if (this.slipAt !== null)
      this.greenMs ??= Math.max(0, Math.round(at - this.slipAt));
  }
  tapWait() {
    if (this.paused) return;
    if (this.reconnecting) this.networkTaps++;
    else if (
      this.phase === "LEVEL_COMPLETE" &&
      this.level === 4 &&
      this.wait > 800
    )
      this.pendingTaps++;
  }
  invalid = 0;
  stress = 0;
  mistakes = 0;
  penalty = 0;
  get activeTime() {
    return this.elapsed - this.penalty;
  }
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
    networkStep = drawNetworkStep(),
  ) {
    Object.assign(this, new Game(), {
      mode,
      scenarioId,
      networkStep,
      assist,
      last: t,
      ackIndex: drawClause(scenarios[scenarioId].terms.length),
      targetPower: drawPower(),
      phase: "COUNTDOWN",
    });
  }
  sealed = false;
  published = false;
  exited = false;
  // Lock the submission time at release, before Matter.js animates the result.
  cast(power: number, t: number) {
    this.tick(t);
    if (
      this.phase !== "PLAYING" ||
      this.step !== 4 ||
      this.paused ||
      this.sealed
    )
      return false;
    this.casts++;
    this.lastPower = power;
    this.sealed = Math.abs(power - this.targetPower) <= difficulty.tolerance;
    return true;
  }
  tick(t: number) {
    if (this.sealed) return;
    if (this.paused || this.done || this.phase === "HOME") return;
    let dt = Math.max(0, t - this.last);
    this.last = t;
    if (this.phase === "RECONNECTING") {
      this.wait -= dt;
      if (this.wait > 0) return;
      dt = -this.wait;
      this.completeLevel();
    }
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
  skipReceipt(t: number) {
    if (this.phase !== "LEVEL_COMPLETE" || this.paused) return;
    this.tick(t);
    if (this.phase === "LEVEL_COMPLETE") {
      this.wait = 0;
      this.tick(t);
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
  action(
    t: number,
    ok: boolean,
    pass = false,
    pointer = false,
    kind?: "trap" | "neutral" | "chase",
  ) {
    this.tick(t);
    if (this.paused || this.phase !== "PLAYING") return;
    if (pointer) this.clicks++;
    if (!ok) {
      this.invalid++;
      if (kind !== "chase") this.stress = clamp(this.stress + 7, 30);
      if (this.step !== 4 && kind !== "chase" && kind !== "neutral")
        this.mistakes++;
      if (kind === "trap" && !this.practice) {
        this.penalties.push(this.elapsed);
        this.penalty += 3000;
        this.elapsed += 3000;
        if (this.elapsed >= 60000) this.phase = "TIMEOUT";
      }
      return;
    }
    this.valid++;
    this.stress = clamp(this.stress - 4, 30);
    if (pass) {
      if (this.step === 4 && !this.sealed) return;
      this.prev.clear();
      if (
        this.step === this.networkStep &&
        this.step < 3 &&
        this.stalledAt === null &&
        (this.practice || this.elapsed < 50000)
      ) {
        this.stalledAt = this.step;
        this.tricks++;
        this.phase = "RECONNECTING";
        this.wait = networkDelay;
        return;
      }
      this.completeLevel();
    }
  }
  private completeLevel() {
    this.times.push(this.elapsed - this.since);
    this.since = this.elapsed;
    this.phase =
      this.level === this.route.length ? "SUCCESS" : "LEVEL_COMPLETE";
    this.wait = this.level === 4 ? motion.server : motion.receipt;
    if (this.won && !this.practice && this.elapsed >= 59000)
      this.unlock("limit");
  }
  result() {
    return {
      name: this.name,
      at: new Date().toISOString(),
      version: gameVersion,
      networkTaps: this.networkTaps,
      pendingTaps: this.pendingTaps,
      greenMs: this.greenMs,
      slipShown: this.slipAt !== null,
      penalties: [...this.penalties],
      faultAt: this.faultAt,
      stalledAt: this.stalledAt,
      rulesetId: "five-4" + (this.assist ? "-assist" : ""),
      modeId: modeIds[this.mode],
      levelDuration: this.won
        ? [...this.times]
        : [...this.times, this.elapsed - this.since],
      totalDuration: this.elapsed,
      attemptCount: this.valid + this.invalid,
      interferenceCount: this.tricks,
      completedLevels: this.level,
      failureLevel: this.phase === "TIMEOUT" ? this.level + 1 : null,
      remainingTime: this.practice ? null : Math.max(0, 60000 - this.elapsed),
      mistakes: this.mistakes,
      penalty: this.penalty,
      activeTime: this.activeTime,
      result: this.exited ? "exit" : this.won ? "success" : "timeout",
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
      codeFailures: this.codeFailures,
      tricks: this.tricks,
      clicks: this.clicks,
    };
  }
}
export type Result = ReturnType<Game["result"]>;
export function rating(r: Result) {
  if (r.result === "exit") return ["—", "主動退出"];
  if (!r.won || r.completedLevels !== 5 || (!r.mode && r.elapsed >= 60000))
    return ["ㄦ", roles["ㄦ"][0]];
  if (r.mode === 1) return ["∞", roles["∞"][0]];
  if (r.rulesetId && !r.rulesetId.startsWith("five-4")) {
    const old =
      r.elapsed <= 20000
        ? "ㄅ"
        : r.elapsed <= 30000
          ? "ㄆ"
          : r.elapsed <= 45000
            ? "ㄇ"
            : "ㄈ";
    return [old, "舊規則"];
  }
  const [, symbol, title] = grades.find(([max]) => r.elapsed < max)!;
  return [symbol, title];
}
export function joke(r: Result) {
  const [symbol] = rating(r);
  return symbol === "∞"
    ? "不趕時間，終於等到你。"
    : scenarios[r.scenarioId].reviews["ㄅㄆㄇㄈㄦ".indexOf(symbol)];
}
export type History = Record<
  string,
  {
    best?: number;
    count: number;
    last: Result;
    attempts?: number;
    wins?: number;
    exits?: number;
    runs?: Result[];
    firstFailure?: Result;
  }
>;
export function milestone(r: Result, previous?: number) {
  if (!r.won) return "timeout";
  if (previous === undefined) return "first";
  return r.elapsed < previous ? "best" : "clear";
}
export function record(h: History, r: Result): History {
  const key = historyKey(r.mode, r.name, r.scenarioId),
    old = h[key];
  return {
    ...h,
    [key]: {
      last: r,
      runs: [...(Array.isArray(old?.runs) ? old.runs : []), r].slice(-50),
      exits: (old?.exits ?? 0) + Number(r.result === "exit"),
      firstFailure:
        old?.firstFailure ?? (r.result === "timeout" ? r : undefined),
      attempts: (old?.attempts ?? 0) + Number(r.result !== "exit"),
      wins: (old?.wins ?? 0) + Number(r.won),
      best: r.won ? Math.min(old?.best ?? Infinity, r.elapsed) : old?.best,
      count: (old?.count ?? 0) + Number(r.won),
    },
  };
}
