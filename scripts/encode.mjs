import "./score.mjs";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { once } from "node:events";
const ff =
  "test-results/video-tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe";
const { frames, cuts, audioStart } = JSON.parse(
  readFileSync("test-results/film/meta.json"),
);
const samples = [],
  filters = [];
let j = 0;
for (let i = 0; i < cuts.length - 1; i++) {
  const [t, secs] = cuts[i],
    next = cuts[i + 1][0];
  for (let k = 0; k < secs * 24; k++) {
    const time = t + ((next - t) * (k + 0.5)) / (secs * 24);
    while (j + 1 < frames.length && frames[j + 1].t <= time) j++;
    samples.push(frames[j].path);
  }
  let ratio = (next - t) / 1000 / secs,
    tempo = "";
  while (ratio < 0.5) {
    tempo += "atempo=0.5,";
    ratio *= 2;
  }
  while (ratio > 2) {
    tempo += "atempo=2,";
    ratio /= 2;
  }
  filters.push(
    "[1:a]atrim=start=" +
      (t - audioStart) / 1000 +
      ":end=" +
      (next - audioStart) / 1000 +
      ",asetpts=PTS-STARTPTS," +
      tempo +
      "atempo=" +
      ratio +
      ",apad,atrim=duration=" +
      secs +
      "[a" +
      i +
      "]",
  );
}
const n = filters.length;
filters.push(
  Array.from({ length: n }, (_, i) => "[a" + i + "]").join("") +
    "concat=n=" +
    n +
    ":v=0:a=1,volume=1.6[game];[game][2:a]amix=inputs=2:duration=longest,volume=2,alimiter=limit=0.86:level=false,afade=t=in:d=0.05,afade=t=out:st=59:d=1[audio]",
);
const run = spawn(
  ff,
  [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    "24",
    "-vcodec",
    "mjpeg",
    "-i",
    "pipe:0",
    "-i",
    "test-results/film/audio.webm",
    "-f",
    "f32le",
    "-ar",
    "48000",
    "-ac",
    "1",
    "-i",
    "test-results/film/score.f32",
    "-filter_complex",
    filters.join(";"),
    "-map",
    "0:v",
    "-map",
    "[audio]",
    "-c:v",
    "libx264",
    "-threads",
    "3",
    "-preset",
    "veryfast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-t",
    "60",
    "-movflags",
    "+faststart",
    "artifacts/v0.2.1/TNDA-Cursed-Ticket.mp4",
  ],
  { stdio: ["pipe", "inherit", "inherit"], windowsHide: true },
);
const done = once(run, "exit");
for (const path of samples)
  if (!run.stdin.write(readFileSync(path))) await once(run.stdin, "drain");
run.stdin.end();
console.log("video frames", samples.length, await done);
