import M from "matter-js";
import { clamp, difficulty } from "./game";
export function faces(power: number, target: number) {
  return power < target - difficulty.tolerance
    ? "笑筊"
    : power > target + difficulty.tolerance
      ? "陰筊"
      : "聖筊";
}
export function guidance(p: number, t: number, n: number) {
  const near = Math.abs(p - t) <= 10 ? "神明似乎感受到你的誠意。" : "";
  const streak =
    n === 5
      ? "誠意可嘉，但神明還在考慮。"
      : n === 8
        ? "光有誠意是不夠的，神明已讀，尚未回覆。"
        : near;
  return (
    (p < t
      ? "笑筊・誠意不足，再用心一點。"
      : "陰筊・誠意太重，神明有點困擾。") + streak
  );
}
export function table(
  power: number,
  target: number,
  x = 160,
  dir = 0,
  angle = 0,
) {
  const engine = M.Engine.create(),
    wall = (x: number, y: number, w: number, h: number) =>
      M.Bodies.rectangle(x, y, w, h, { isStatic: true });
  engine.gravity.y = 1.45;
  const cups = [-1, 1].map((s) => {
    const b = M.Bodies.rectangle(
      96 + clamp(x - 96, 128) + s * 45,
      151,
      62,
      27,
      {
        chamfer: { radius: 10 },
        friction: 0.68,
        restitution: 0.25 + power * 0.0016,
        frictionAir: 0.024,
        angle: s * angle,
      },
    );
    M.Body.setVelocity(b, { x: dir * 2 + s * 0.8, y: -5 - power * 0.095 });
    M.Body.setAngularVelocity(b, s * (0.09 + power * 0.002) + dir * 0.025);
    return b;
  });
  M.Composite.add(engine.world, [
    ...cups,
    wall(160, 240, 420, 80),
    wall(160, -40, 420, 80),
    wall(-40, 100, 80, 250),
    wall(360, 100, 80, 250),
  ]);
  let quiet = 0,
    steps = 0,
    done = false;
  return {
    cups,
    engine,
    step() {
      if (done) return;
      M.Engine.update(engine, 1000 / 60);
      steps++;
      quiet = cups.every(
        (b) =>
          b.position.y > 125 &&
          b.speed < 0.18 &&
          Math.abs(b.angularVelocity) < 0.014,
      )
        ? quiet + 1
        : 0;
      if ((steps >= 48 && quiet >= 5) || steps >= 70) {
        done = true;
        cups.forEach((b, i) => {
          M.Body.setVelocity(b, { x: 0, y: 0 });
          M.Body.setAngularVelocity(b, 0);
          M.Body.setAngle(b, i ? 0.12 : -0.12);
          M.Body.setPosition(b, { x: i ? 210 : 110, y: 177 });
        });
        return faces(power, target);
      }
    },
    dispose() {
      M.Events.off(engine, "collisionStart");
      M.Composite.clear(engine.world, false);
      M.Engine.clear(engine);
    },
  };
}
