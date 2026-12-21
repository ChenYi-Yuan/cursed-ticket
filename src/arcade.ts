import { sound } from "./audio";
import type { Settings } from "./game";

// Single feedback layer. Replacing the current cue bounds animation and DOM cost.
export function arcade(
  layer: HTMLElement | null,
  point: { x: number; y: number } | null,
  outcome: "good" | "bad" | "trap",
  label: string,
  opts: Settings,
) {
  if (!layer) return;
  const success = outcome === "good";
  const spot = document.activeElement?.getBoundingClientRect();
  const x = point?.x ?? (spot ? spot.x + spot.width / 2 : innerWidth / 2);
  const y = point?.y ?? (spot ? spot.y : innerHeight / 2);
  const tag = document.createElement("b");
  tag.textContent = label;
  tag.style.left = Math.max(86, Math.min(innerWidth - 86, x)) + "px";
  tag.style.top = Math.min(innerHeight - 50, Math.max(98, y - 58)) + "px";
  layer.dataset.expires = String(performance.now() + 900);
  layer.replaceChildren(tag);
  layer.dataset.kind = outcome;
  const board = document.querySelector<HTMLElement>(".play .board");
  const clock = document.querySelector<HTMLElement>(".clock strong");
  const glow = success ? "#21c770" : "#ff4338";
  const animate = (
    el: HTMLElement | null,
    frames: Keyframe[],
    duration: number,
  ) => {
    if (!el?.animate) return;
    el.getAnimations()
      .filter((a) => a.id === "arcade")
      .forEach((a) => a.cancel());
    el.animate(frames, { duration, easing: "ease-out", id: "arcade" });
  };
  animate(
    board,
    [
      { outline: "4px solid " + glow, boxShadow: "0 0 20px " + glow },
      { translate: success || opts.reduce ? "none" : "-5px 0" },
      { translate: success || opts.reduce ? "none" : "4px 0" },
      { translate: "none", outline: "0 solid transparent" },
    ],
    410,
  );
  if (outcome === "trap")
    animate(
      clock,
      [{ color: "#ff5349", scale: opts.reduce ? "1" : "1.15" }, { scale: "1" }],
      800,
    );
  if (success) {
    sound.tone(660, 660, 0.075, 0, false, "sine", 0.075);
    sound.tone(990, 990, 0.12, 0.07, false, "sine", 0.065);
  } else {
    sound.tone(195, 115, 0.11);
    sound.tone(135, 65, 0.19, 0.12);
    if (opts.haptic && !opts.reduce) navigator.vibrate?.(35);
  }
}
