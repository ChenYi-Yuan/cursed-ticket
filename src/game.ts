export const modes = ["母湯售票", "正常售票", "無限輪迴"];
export const levels = [
  "歹勢，這位有人坐",
  "手速不夠，信仰來湊",
  "條款落落長",
  "母湯按這顆",
];
export const normal = ["選擇座位", "會員驗證", "服務條款", "確認訂單"];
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
export class Game {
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
    return modes[this.mode] + (this.assist ? "・輔助" : "");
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
  start(mode: number, assist: boolean, t: number) {
    Object.assign(this, new Game(), {
      mode,
      assist: assist && mode !== 1,
      last: t,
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
    if (this.mode !== 2 && this.elapsed >= 60000) {
      this.phase = "TIMEOUT";
      this.elapsed = 60000;
    }
  }
  pause(t: number) {
    this.tick(t);
    if (!this.done) this.paused = true;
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
      this.times.push(this.elapsed - this.since);
      this.since = this.elapsed;
      this.phase = this.level === 4 ? "SUCCESS" : "LEVEL_COMPLETE";
      this.wait = 850;
    }
  }
  result() {
    return {
      name: this.name,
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
  if (r.mode !== 0)
    return [r.won ? "OK" : "END", r.mode === 1 ? "正常售票" : "不限時練習"];
  if (!r.won) return ["F", "拖延售票受害者"];
  const [, g, title] = grades.find(([max]) => r.elapsed <= max)!;
  return [g, title];
}
export function joke(r: Result) {
  return !r.won
    ? "網站下班了，你明天再來。"
    : r.mode === 1
      ? "原來按鈕真的可以乖乖待著。"
      : r.invalid > 3
        ? "你點得越認真，系統越心虛。"
        : r.elapsed < 20000
          ? "系統還沒反應過來，你就買完了。"
          : "你的耐心已超越系統的良心。";
}
export type History = Record<
  string,
  { best?: number; count: number; last: Result }
>;
export function record(h: History, r: Result): History {
  const old = h[r.name];
  return {
    ...h,
    [r.name]: {
      last: r,
      best: r.won ? Math.min(old?.best ?? Infinity, r.elapsed) : old?.best,
      count: (old?.count ?? 0) + Number(r.won),
    },
  };
}
