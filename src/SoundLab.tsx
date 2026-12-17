import { useEffect, useState } from "react";
import { sound } from "./audio";
import { tracks } from "./score";
import type { Settings } from "./game";

export function SoundLab({ opts }: { opts: Settings }) {
  const [track, set] = useState(-1);
  useEffect(() => {
    if (track < 0) return;
    if (opts.mute || !opts.music) {
      set(-1);
      return;
    }
    let id = 0;
    function loop() {
      sound.beat(Infinity, 0, track);
      id = requestAnimationFrame(loop);
    }
    loop();
    return () => {
      cancelAnimationFrame(id);
      sound.resetScore();
    };
  }, [track, opts.mute, opts.music]);
  return (
    <details
      className="soundLab"
      onToggle={(e) => {
        if (!e.currentTarget.open) set(-1);
      }}
    >
      <summary>拖拖點唱機　／　五關試聽</summary>
      <p>
        {opts.mute
          ? "請先取消靜音。"
          : !opts.music
            ? "開啟背景音樂即可試聽。"
            : "再按一次停止。遊戲中會隨關卡自動換曲。"}
      </p>
      {tracks.map((song, i) => (
        <button
          key={i}
          disabled={!opts.music || opts.mute}
          aria-pressed={track === i}
          onClick={() => {
            sound.unlock();
            set(track === i ? -1 : i);
          }}
        >
          {track === i ? "■" : "▶"}　{song.name}
        </button>
      ))}
    </details>
  );
}
