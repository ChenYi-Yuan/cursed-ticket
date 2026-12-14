import M from "matter-js";
import { clamp } from "./game";
export function faces(power: number) {
  return power < 40 ? "笑筊" : power > 70 ? "陰筊" : "聖筊";
}
export function table(power: number, x = 160, dir = 0, angle = 0) {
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
        restitution: 0.42,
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
      if (quiet >= 12) {
        done = true;
        return faces(power);
      }
      if (steps >= 240) {
        done = true;
        return "重擲";
      }
    },
    dispose() {
      M.Events.off(engine, "collisionStart");
      M.Composite.clear(engine.world, false);
      M.Engine.clear(engine);
    },
  };
}
