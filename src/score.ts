// Each phrase spans two bars of eighth notes. Offsets are semitones above D3.
export const tracks = [
  {
    name: "眼力・搶位進行曲",
    bpm: 132,
    wave: "square",
    notes: [12, 16, 19, -1, 21, 19, 16, 14, 9, 12, -1, 14, 16, 19, 14, -1],
    bass: [0, 7, 9, 7],
  },
  {
    name: "手力・驗證機房",
    bpm: 148,
    wave: "triangle",
    notes: [7, -1, 7, 12, 7, -1, 15, 12, 5, -1, 5, 10, 5, 12, 10, -1],
    bass: [0, 0, 5, 7],
  },
  {
    name: "耐心・請稍候",
    bpm: 96,
    wave: "sine",
    notes: [16, -1, 19, 23, -1, 21, 19, -1, 14, -1, 17, 21, -1, 19, 17, -1],
    bass: [0, 9, 2, 7],
  },
  {
    name: "反應・追趕公文",
    bpm: 174,
    wave: "square",
    notes: [12, 7, 15, 7, 17, 7, 19, 7, 20, 8, 19, 8, 17, 10, 15, 10],
    bass: [0, 5, 8, 10],
  },
  {
    name: "誠意・廟埕連線",
    bpm: 108,
    wave: "triangle",
    notes: [12, -1, 19, 21, 24, -1, 21, 19, 16, -1, 14, 16, 19, -1, 12, -1],
    bass: [0, 7, 9, 0],
  },
] as const;
export const pitch = (note: number) => 146.832 * 2 ** (note / 12);
export function beatLength(level: number, left: number, chaos: number) {
  const rush = left < 15 ? (left <= 10 ? 1.15 : 1.12) : 1;
  const speed = (1 + Math.max(0, Math.min(100, chaos)) * 0.0007) * rush;
  return 30 / (tracks[level].bpm * speed);
}
export const voices = {
  seat: [480, 660, 395],
  run: [494, 659, 740, 392],
  rush: [690, 740, 884],
  wait: [368, 330, 247],
  win: [523, 659, 784, 1046],
  fail: [370, 294, 175],
  error: [440, 415, 294],
  start: [392, 587, 784],
};
export type Cue = keyof typeof voices;
