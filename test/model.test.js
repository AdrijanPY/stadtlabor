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

import { wave } from "../src/sim.js";
import { newProfile, validProfile } from "../src/rules.js";
test("Ein eigenes Spielprofil wirkt auf Einkommen und Konsum und bleibt im Spielstand", () => {
  const custom = {
    ...newProfile("Rot 7"),
    wave: 50,
    wageLoss: 95,
    shoppingLoss: 95,
    moodLoss: 78,
    hospital: 60,
  };
  assert(validProfile(custom));
  assert(!validProfile({ ...custom, name: "<html>" }));
  const s = create(12, {}, [newProfile(), custom], 1);
  const baseline = structuredClone(s);
  baseline.active = 0;
  wave(s);
  wave(baseline);
  assert(s.metrics.income < baseline.metrics.income);
  assert(s.metrics.happy < baseline.metrics.happy);
  assert(s.metrics.consumption < baseline.metrics.consumption);
  assert(s.metrics.patients > baseline.metrics.patients);
  const saved = JSON.parse(JSON.stringify(s));
  assert.deepEqual(saved.profiles[saved.active], custom);
});
test("Startwerte und freie Regeln für Arbeitgeber und Verkehr", () => {
  const s = create(19, {
    initial: 1000,
    warmup: 1,
    money: 23,
    occupants: 1,
    lowShare: 0,
    highShare: 0,
    unemployed: 100,
    hire: 0,
    buses: 0,
  });
  assert.equal(s.day, 1);
  assert.equal(s.metrics.pop, s.metrics.families);
  assert.equal(s.metrics.jobless, 100);
  assert.equal(s.groups[1].pop, s.metrics.pop);
  assert.equal(s.cash, 23e6 + s.metrics.balance);
  assert.equal(s.metrics.bus, 0);
});
