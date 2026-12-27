import { test } from "node:test";
import assert from "node:assert/strict";
import { create, step, settings, capacities } from "../src/sim.js";

test("Fortsetzung eines Spielstands ist reproduzierbar", () => {
  const a = create(),
    b = JSON.parse(JSON.stringify(a));
  step(a);
  step(b);
  assert.deepEqual(a.metrics, b.metrics);
  assert.deepEqual(a.local, b.local);
});
test("365 Tage mit extremen Einstellungen", () => {
  const s = create();
  for (let day = 0; day < 365; day++) {
    if (day % 45 === 0)
      for (const [id, , min, max] of Object.values(settings).flat())
        s.policy[id] = day % 2 ? max : min;
    const before = s.cash;
    step(s);
    const m = s.metrics;
    for (const n of Object.values(m)) assert(Number.isFinite(n));
    assert.equal(
      m.pop,
      s.local.reduce((n, g) => n + g.pop, 0),
    );
    assert.equal(
      m.pop,
      s.groups.reduce((n, g) => n + g.pop, 0),
    );
    assert.equal(m.families, s.people.length);
    assert.equal(s.cash, before + m.balance);
    assert(Math.abs(m.bus + m.bike + m.cars + m.taxi - 89) < 0.001);
    assert(m.sick >= 0 && m.sick <= m.pop);
    assert(m.workers * (1 - m.jobless / 100) <= m.jobs + 0.001);
  }
  assert.equal(s.history.length, 365);
});
test("Stadtumbau, Verkehr und Mieten verändern die Kennzahlen", () => {
  const a = create(),
    b = structuredClone(a);
  b.blocks.find((x) => x.type === "villa").type = "clinic";
  assert(capacities(b).homes < capacities(a).homes);
  b.policy.rent = 175;
  b.policy.buses = 0;
  step(a);
  step(b);
  assert(b.metrics.beds > a.metrics.beds);
  assert(b.metrics.traffic > a.metrics.traffic);
  assert(b.metrics.poor > a.metrics.poor);
  assert(b.metrics.happy < a.metrics.happy);
});
