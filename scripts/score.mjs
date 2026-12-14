// Original 120 BPM underscore for the competition edit, floated mono PCM at 48 kHz.
import { writeFileSync } from "node:fs";
const rate = 48000;
const pcm = new Float32Array(rate * 60);
function hit(t, d, f, end, amp, timbre = 0) {
  let a = 0;
  for (let i = 0; i < d * rate; i++) {
    const u = i / rate;
    a += ((2 * Math.PI) / rate) * (end + (f - end) * Math.exp(-u * 37));
    const y =
      Math.sin(a) +
      timbre * (0.34 * Math.sin(2.007 * a) + 0.2 * Math.sin(3.01 * a));
    pcm[Math.floor(t * rate) + i] +=
      y * amp * Math.min(1, u * 160) * Math.exp((-5 * u) / d);
  }
}
const hz = (n) => 146.832 * 2 ** (n / 12);
const notes = [
  [12, 16, 19, 21, 19, 16, 14, 9],
  [12, 14, 16, 19, 21, 24, 21, 19],
  [21, 19, 16, 14, 12, 9, 7, 9],
  [14, 16, 19, 14, 12, 7, 9, 12],
];
for (let bar = 0; bar < 29; bar++) {
  const t = bar * 2,
    base = [0, -5, -3, -7][bar % 4];
  for (let i = 0; i < 8; i++) {
    const at = t + i * 0.25;
    if (i === 0 || i === 4 || (bar > 8 && i === 3))
      hit(at, 0.33, 167, 46, 0.16);
    if (i === 2 || i === 6) {
      hit(at, 0.12, 810, 400, 0.074, 1);
      hit(at + 0.026, 0.1, 482, 270, 0.052);
    }
    if (i % 2 === 0)
      hit(
        at,
        0.49,
        hz(base - 12 + (i === 4 ? 7 : 0)),
        hz(base - 12 + (i === 4 ? 7 : 0)),
        0.114,
        0.73,
      );
    if (
      i === 0 ||
      i === 3 ||
      i === 6 ||
      (bar % 4 === 3 && i % 2 === 0) ||
      (bar >= 22 && i === 5)
    ) {
      const f = hz(notes[bar % 4][i] + (bar < 3 || bar > 24 ? 12 : 0));
      hit(at, 0.46, f, f, 0.066, 1);
    }
    if (i === 7 && bar % 2) hit(at, 0.09, 2500, 1600, 0.016, 1);
  }
}
for (const [i, n] of [0, 7, 12, 16, 19, 24].entries())
  hit(58 + i * 0.095, 1.25, hz(n), hz(n), 0.095, 1);
writeFileSync("test-results/film/score.f32", Buffer.from(pcm.buffer));
