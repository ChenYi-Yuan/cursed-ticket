import { clamp, defaults, type Settings } from "./game";
export const gain = (s: Settings) => (s.mute ? 0 : clamp(s.volume, 100) / 100);
class Sound {
  ctx?: AudioContext;
  bus?: GainNode;
  opts = defaults;
  next = 0;
  step = 0;
  nodes = new Set<OscillatorNode>();
  unlock() {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.bus = this.ctx.createGain();
        this.bus.connect(this.ctx.destination);
        this.configure(this.opts);
      }
      void this.ctx.resume().catch(() => {});
    } catch {}
  }
  configure(s: Settings) {
    this.opts = s;
    if (this.bus) this.bus.gain.value = gain(s);
  }
  stop() {
    for (const n of this.nodes) n.stop();
    this.nodes.clear();
    this.next = this.step = 0;
  }
  tone(f: number, to = f, d = 0.11, offset = 0, bgm = false) {
    const c = this.ctx;
    if (
      this.nodes.size >= 16 ||
      !c ||
      !this.bus ||
      !(bgm ? this.opts.music : this.opts.sfx) ||
      this.opts.mute
    )
      return;
    const t = c.currentTime + offset,
      n = c.createOscillator(),
      a = c.createGain(),
      filter = c.createBiquadFilter();
    n.type = bgm ? "square" : "triangle";
    filter.frequency.value = 1250;
    n.frequency.setValueAtTime(f, t);
    n.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(bgm ? 0.045 : 0.26, t + 0.008);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(filter).connect(a).connect(this.bus);
    this.nodes.add(n);
    n.onended = () => {
      this.nodes.delete(n);
      n.disconnect();
      a.disconnect();
      filter.disconnect();
    };
    n.start(t);
    n.stop(t + d + 0.01);
  }
  tear() {
    this.tone(740, 180, 0.05);
    this.tone(900, 320, 0.07, 0.05);
  }
  stamp() {
    this.tone(205, 60, 0.1);
    this.tone(420, 120, 0.045, 0.03);
  }
  fault() {
    this.tone(312, 230, 0.11);
    this.tone(232, 165, 0.13, 0.12);
  }
  bell() {
    this.tone(659, 658, 0.48);
    this.tone(988, 986, 0.44, 0.05);
  }
  wood() {
    this.tone(580, 210, 0.078);
    this.tone(265, 110, 0.11, 0.022);
  }
  beat(left: number, chaos = 0) {
    const c = this.ctx;
    if (!c || c.currentTime < this.next) return;
    const i = this.step++ % 16;
    const note = [0, 7, 9, 12, 14, 12, 7, 4, 2, 4, 7, 9, 16, 14, 9, 7][i];
    this.tone(147 * 2 ** (note / 12), 147 * 2 ** (note / 12), 0.112, 0, true);
    if (i === 3 || i === 11 || (chaos >= 75 && i % 4 === 1))
      this.tone(460, 195, 0.068, 0, true);
    if (i === 0) this.tone(880, 872, 0.31, 0, true);
    if (i % 2 === 0) this.tone(112, 45, 0.09, 0, true);
    this.next = c.currentTime + (left < 15 ? 0.145 : 0.226 - chaos * 0.00065);
  }
  finish(win: boolean) {
    (win ? [392, 494, 587, 784] : [330, 247, 156, 110]).forEach((f, i) =>
      this.tone(f, win ? f : f * 0.8, 0.33, i * 0.082),
    );
  }
}
export const sound = new Sound();

export const lines = {
  seat: "歹勢啦！",
  run: "毋通閣按矣！",
  rush: "你是咧急啥？",
  wait: "神明嘛需要休息啦！",
  win: "恭喜喔，搶著一張寂寞！",
};
export function voice(key: keyof typeof lines) {
  window.dispatchEvent(
    new CustomEvent("tardy-voice", { detail: { key, line: lines[key] } }),
  );
}
