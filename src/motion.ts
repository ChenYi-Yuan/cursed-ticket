export const motion = {
  fast: 130,
  normal: 210,
  tear: 360,
  stamp: 280,
  ceremony: 780,
  intro: 1760,
  server: 1200,
  receipt: 850,
  travel: 12,
  scale: 1.45,
  tilt: -7,
  sparks: 7,
};
export const serverBeat = (remaining: number) =>
  remaining > 800 ? 0 : remaining > 400 ? 1 : 2;
export const tokens = Object.fromEntries(
  Object.entries(motion).map(([key, n]) => [
    "--motion-" + key,
    n + ({ travel: "px", scale: "", tilt: "deg", sparks: "" }[key] ?? "ms"),
  ]),
);
