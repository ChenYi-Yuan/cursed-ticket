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
  beat(left: number) {
    const c = this.ctx;
    if (!c || c.currentTime < this.next) return;
    const i = this.step++ % 16;
    const note = [0, 7, 12, 3, 10, 7, 3, 7, 0, 5, 12, 15, 10, 5, 3, -2][i];
    this.tone(147 * 2 ** (note / 12), 147 * 2 ** (note / 12), 0.112, 0, true);
    if (i % 2 === 0) this.tone(112, 45, 0.09, 0, true);
    this.next = c.currentTime + (left < 15 ? 0.145 : 0.207);
  }
  finish(win: boolean) {
    (win ? [392, 494, 587, 784] : [330, 247, 156, 110]).forEach((f, i) =>
      this.tone(f, win ? f : f * 0.8, 0.33, i * 0.082),
    );
  }
}
export const sound = new Sound();
