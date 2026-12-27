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
    incubation: 0,
    severity: 90,
    wageLoss: 95,
    shoppingLoss: 95,
    moodLoss: 78,
    hospital: 60,
  };
  assert(validProfile(custom));
  assert(!validProfile({ ...custom, name: "<html>" }));
  const s = create(12, {}, [newProfile(), custom], 1);
  s.enabled = true;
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

import { progress, daily, ill, contagious, burden } from "../src/health.js";
import { preset, upgradeProfile } from "../src/rules.js";
test("Neue Städte starten ohne Virus, auch nach Zuzügen und Vorlauf", () => {
  const s = create(123, { initial: 600, warmup: 20 });
  assert.equal(s.enabled, false);
  assert.equal(wave(s), false);
  assert(s.history.every((m) => m.sick === 0 && m.newCases === 0));
  s.enabled = true;
  for (let i = 0; i < 20; i++) step(s);
  assert.equal(s.metrics.sick, 0);
  wave(s);
  assert(s.metrics.sick > 0);
  s.enabled = false;
  for (let i = 0; i < 8; i++) {
    step(s);
    assert.equal(s.metrics.newCases, 0);
  }
  assert.equal(s.metrics.sick, 0);
});
test("Inkubationszeit, Ansteckungsfenster, Krankheitsdauer und anschließender Schutz", () => {
  const h = { size: 2, sick: 0, caseDay: 0, immunity: 0, resolved: 0 };
  const v = {
    ...newProfile(),
    incubation: 2,
    duration: 3,
    delay: 2,
    spreadDays: 2,
    protection: 100,
    protectionDays: 2,
  };
  const counts = { ...daily },
    states = [];
  for (let i = 1; i <= 9; i++) {
    progress(h, v, 1, () => 0.4, counts);
    states.push([
      h.caseDay,
      ill(h.caseDay, v),
      contagious(h.caseDay, v),
      h.immunity,
    ]);
  }
  assert.deepEqual(states, [
    [1, false, false, 0],
    [2, false, true, 0],
    [3, true, true, 0],
    [4, true, false, 0],
    [5, true, false, 0],
    [0, false, false, 2],
    [0, false, false, 1],
    [0, false, false, 0],
    [1, false, false, 0],
  ]);
  assert.equal(counts.newCases, 2);
  assert.equal(counts.recovered, 1);
});
test("Teilweiser Schutz senkt die Chance, vollständiger Schutz läuft aus", () => {
  const v = { ...newProfile(), protection: 50 };
  const h = { sick: 0, caseDay: 0, immunity: 3 };
  progress(h, v, 1, () => 0.6, { ...daily });
  assert.equal(h.sick, 0);
  progress(h, v, 1, () => 0.4, { ...daily });
  assert.equal(h.sick, 1);
});
test("Keine Weitergabe ohne ansteckende Phase, Sterblichkeit wird pro Fall einmal gezählt", () => {
  const v = {
    ...newProfile(),
    wave: 100,
    incubation: 0,
    duration: 2,
    spreadDays: 0,
    mortality: 100,
  };
  const s = create(
    7,
    { initial: 1000, occupants: 1, inflow: 0, relocation: 0 },
    [v],
  );
  s.enabled = true;
  const before = s.metrics.pop;
  wave(s);
  assert.equal(s.metrics.ill, before);
  assert.equal(s.metrics.infectious, 0);
  step(s);
  assert.equal(s.metrics.deaths, 0);
  step(s);
  assert.equal(s.metrics.deaths, before);
  assert.equal(s.metrics.pop, 0);
  step(s);
  assert.equal(s.metrics.deaths, 0);
  assert.equal(s.metrics.totalDeaths, before);
});
test("Schwere und Beschwerden ändern die Belastung unabhängig vom Ansteckungswert", () => {
  const mild = preset("mild", "Profil A"),
    strong = preset("strong", "Profil B");
  assert(mild.infectivity > strong.infectivity);
  assert(burden(mild) < burden(strong));
  assert.equal(burden(mild), burden({ ...mild, infectivity: 0 }));
  assert(burden({ ...mild, fever: 3 }) > burden(mild));
  assert.equal(upgradeProfile({ name: "Alt", intensity: 80 }).infectivity, 40);
  assert(!validProfile({ ...mild, duration: 1.5 }));
});
