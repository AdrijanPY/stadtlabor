import { currentBlock } from "./contacts.js";
import { sample } from "./community.js";
import { contagious } from "./health.js";

// The location is a simulated block. The short walk on the sidewalk is visual.
export function residentMap(el, state, project, select) {
  const canvas = document.createElement("canvas");
  canvas.id = "residentMap";
  canvas.hidden = true;
  el.append(canvas);
  const ctx = canvas.getContext("2d");
  let people = [],
    points = [];
  function refresh(active) {
    canvas.hidden = !active;
    people = [];
    points = [];
    if (active)
      for (const h of state().people)
        for (const a of h.members) if (a.caseDay) people.push(a);
  }
  function draw(t) {
    if (canvas.hidden) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(innerWidth * ratio) ||
      canvas.height !== Math.round(innerHeight * ratio)
    ) {
      canvas.width = Math.round(innerWidth * ratio);
      canvas.height = Math.round(innerHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "rgba(9,23,40,.32)";
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    points.length = 0;
    const s = state(),
      v = s.profiles[s.active];
    const size = people.length > 2000 ? 3 : people.length > 300 ? 5 : 8;
    for (const a of people) {
      const block = s.blocks[currentBlock(a, s.hour)];
      if (!block) continue;
      const pos = sample(a.id, 101) * 4,
        side = Math.floor(pos),
        offset = (pos - side - 0.5) * 15 + Math.sin(t + a.id) * 1.1;
      const [x, y] = project(
        block.x + (side === 0 ? -9 : side === 2 ? 9 : offset),
        1.5,
        block.z + (side === 1 ? -9 : side === 3 ? 9 : offset),
      );
      if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue;
      points.push([x, y, a.id]);
      const isContagious = contagious(a.caseDay, v);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 8, size / 8);
      if (isContagious) {
        ctx.beginPath();
        ctx.arc(0, 0, 14 + Math.sin(t * 3), 0, 2 * Math.PI);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#ffda6b";
        ctx.stroke();
      }
      ctx.fillStyle = "#f2203e";
      ctx.strokeStyle = "white";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-5.2, -0.8, 10.4, 10, 3);
      ctx.moveTo(4.15, -5.5);
      ctx.arc(0, -5.5, 4.15, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  function hit(x, y) {
    const found = points.find(([px, py]) => Math.hypot(px - x, py - y) < 15);
    if (found) select(found[2]);
    return !!found;
  }
  return { refresh, draw, hit };
}
