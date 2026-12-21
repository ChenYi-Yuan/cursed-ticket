import { tracks, beatLength, pitch, voices, type Cue } from "./score";
import { clamp, defaults, type Settings } from "./game";
export const gain = (s: Settings) => (s.mute ? 0 : clamp(s.volume, 100) / 100);
export class Sound {
  track = -1;
  lastVoice = -1;
  channels = new Map<OscillatorNode, "sfx" | "music" | "character">();
  ctx?: AudioContext;
  bus?: GainNode;
  opts = defaults;
  next = 0;
  step = 0;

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
    for (const [node, channel] of this.channels)
      if (s.mute || !s[channel]) this.cancel(node);
    if (s.mute || !s.music) this.resetScore();
    if (this.bus) this.bus.gain.value = gain(s);
  }
  private cancel(n: OscillatorNode) {
    n.stop();
    n.disconnect();
    this.channels.delete(n);
  }
  resetScore() {
    this.next = this.step = 0;
    this.track = -1;
    for (const [n, group] of this.channels)
      if (group === "music") this.cancel(n);
  }
  stop() {
    for (const n of this.channels.keys()) this.cancel(n);
    this.resetScore();
    this.lastVoice = -1;
  }
  tone(
    f: number,
    to = f,
    d = 0.11,
    offset = 0,
    bgm = false,
    wave: OscillatorType = bgm ? "square" : "triangle",
    level = bgm ? 0.04 : 0.17,
    character = false,
  ) {
    const c = this.ctx;
    if (
      this.channels.size >= 26 ||
      !c ||
      !this.bus ||
      !(character
        ? this.opts.character
        : bgm
          ? this.opts.music
          : this.opts.sfx) ||
      this.opts.mute
    )
      return;
    const t = c.currentTime + offset,
      n = c.createOscillator(),
      a = c.createGain(),
      filter = c.createBiquadFilter();
    n.type = wave;
    filter.frequency.value = 1250;
    n.frequency.setValueAtTime(f, t);
    n.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(level, t + 0.008);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(filter).connect(a).connect(this.bus);
    this.channels.set(n, character ? "character" : bgm ? "music" : "sfx");
    n.onended = () => {
      this.channels.delete(n);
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
  chatter(cue: Cue) {
    const c = this.ctx;
    if (
      !c ||
      !this.opts.character ||
      this.opts.mute ||
      c.currentTime - this.lastVoice < 0.72
    )
      return;
    this.lastVoice = c.currentTime;
    voices[cue].forEach((f, i) => {
      this.tone(
        f * 0.89,
        f * (i % 2 ? 0.93 : 1.16),
        0.09,
        i * 0.078,
        false,
        "square",
        0.042,
        true,
      );
      this.tone(
        f * 1.97,
        f * 2.06,
        0.067,
        i * 0.078,
        false,
        "sine",
        0.051,
        true,
      );
    });
  }
  buffer() {
    for (let i = 0; i < 3; i++)
      this.tone(465, 407, 0.074, i * 0.105, false, "square", 0.064);
    this.tone(370, 82, 0.49, 0.325);
    this.chatter("wait");
  }
  // Schedule against the audio clock. Never replay missed beats after a slow frame.
  beat(left: number, chaos: number, level: number) {
    const c = this.ctx;
    if (!c || !this.opts.music || this.opts.mute) return;
    if (this.track !== level) {
      this.resetScore();
      this.track = level;
    }
    const now = c.currentTime;
    if (this.next > now + 0.06) return;
    if (this.next < now) this.next = now;
    const i = this.step++ % 16,
      offset = this.next - now;
    this.playBeat(level, i, left, offset);
    this.next += beatLength(level, left, chaos);
  }
  playBeat(level: number, i: number, left: number, offset: number) {
    const lift = left < 15 ? 1 : 0;
    const song = tracks[level],
      note = song.notes[i],
      bass = song.bass[Math.floor(i / 4)];
    if (note >= 0) {
      const f = pitch(note + lift);
      this.tone(
        f,
        f,
        level === 2 ? 0.45 : level === 4 ? 0.32 : 0.14,
        offset,
        true,
        song.wave,
        song.wave === "square" ? 0.032 : 0.065,
      );
      if (level === 2 || level === 4)
        this.tone(f * 2.01, f * 2, 0.16, offset, true, "sine", 0.026);
    }
    if (i % 4 === 0)
      this.tone(
        pitch(bass + lift) / 2,
        pitch(bass + lift) / 2,
        0.32,
        offset,
        true,
        "triangle",
        0.085,
      );
    if (level === 4 && i % 2 === 0)
      this.tone(i % 4 ? 700 : 530, 260, 0.08, offset, true, "sine", 0.1);
    else if (level !== 2 && i % 2 === 0)
      this.tone(142, 49, 0.1, offset, true, "sine", 0.09);
    if ((level === 1 && i % 4 === 3) || (left <= 10 && i % 2 === 1))
      this.tone(812, 322, 0.05, offset, true, "square", 0.022);
  }
  clearLevel(level: number) {
    this.resetScore();
    this.stamp();
    const phrases = [
      [7, 12, 16],
      [12, 16, 19],
      [9, 14, 21],
      [14, 19, 24],
    ];
    phrases[level].forEach((n, i) =>
      this.tone(
        pitch(n),
        pitch(n),
        0.17,
        0.06 + i * 0.075,
        false,
        "triangle",
        0.125,
      ),
    );
  }
  finish(win: boolean, record = false) {
    this.stop();
    this.chatter(win ? "win" : "fail");
    if (!win) {
      this.tear();
      [392, 330, 277, 196].forEach((f, i) =>
        this.tone(f, f * 0.91, 0.24, 0.14 + i * 0.135, false, "triangle", 0.12),
      );
      this.tone(180, 52, 0.35, 0.71);
      return;
    }
    // Feed rollers, stamp and final chord, synced with the prize ticket.
    for (let i = 0; i < 4; i++)
      this.tone(195, 116, 0.055, i * 0.095, false, "triangle", 0.075);
    this.tone(210, 55, 0.105, 0.47);
    const phrase = record
      ? [7, 12, 16, 19, 21, 24, 28, 31]
      : [7, 12, 16, 19, 24];
    phrase.forEach((n, i) =>
      this.tone(
        pitch(n),
        pitch(n),
        0.26,
        0.12 + i * 0.105,
        false,
        "triangle",
        0.123,
      ),
    );
    for (const n of [0, 7, 16, 24])
      this.tone(
        pitch(n),
        pitch(n),
        0.68,
        0.12 + phrase.length * 0.105,
        false,
        "sine",
        0.074,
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
  sound.chatter(key);
  window.dispatchEvent(
    new CustomEvent("tardy-voice", { detail: { key, line: lines[key] } }),
  );
}
