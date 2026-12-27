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
  assert.equal(h.caseDay, 0);
  progress(h, v, 1, () => 0.4, { ...daily });
  assert.equal(h.caseDay, 1);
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
    {
      initial: 1000,
      occupants: 1,
      inflow: 0,
      relocation: 0,
      under40: 0,
      under65: 0,
      under80: 0,
      over80: 0,
      fatalViolence: 0,
    },
    [v],
  );
  s.enabled = true;
  const before = s.metrics.pop;
  wave(s);
  assert.equal(s.metrics.ill, v.wave);
  assert.equal(s.metrics.infectious, 0);
  step(s);
  assert.equal(s.metrics.deaths, 0);
  step(s);
  assert.equal(s.metrics.deaths, v.wave);
  assert.equal(s.metrics.pop, before - v.wave);
  step(s);
  assert.equal(s.metrics.deaths, 0);
  assert.equal(s.metrics.totalDeaths, v.wave);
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
test("Genau eine Startperson, keine Ansteckung ohne Begegnung", () => {
  const s = create(8, {
    initial: 1000,
    householdContacts: 0,
    dayContacts: 0,
    inflow: 0,
    relocation: 0,
  });
  s.enabled = true;
  wave(s);
  assert.equal(s.metrics.sick, 1);
  assert.equal(s.metrics.seeds, 1);
  for (let i = 0; i < 14; i++) {
    step(s);
    assert.equal(s.metrics.contacts, 0);
    assert.equal(s.metrics.transmissions, 0);
  }
  assert.equal(s.metrics.sick, 0);
  assert.equal(s.chain.length, 1);
});
test("Infektionsprotokoll verweist auf konkrete ansteckende Personen am selben Ort", () => {
  const s = create(92, { initial: 600, inflow: 0, relocation: 0 }, [
    { ...newProfile(), wave: 80 },
  ]);
  s.enabled = true;
  wave(s);
  let cases = 0;
  for (let i = 0; i < 10; i++) {
    const old = new Map(
      s.people.flatMap((h) => h.members.map((a) => [a.id, { ...a }])),
    );
    step(s);
    assert.equal(s.metrics.newCases, s.metrics.transmissions);
    for (const e of s.chain.filter((e) => e.day === s.day)) {
      const source = old.get(e.source),
        target = old.get(e.id),
        key = ["", "home", "work", "work", "ride", "shop", "out", "gather"][
          e.where
        ];
      assert(source && target && source.id !== target.id);
      assert(contagious(source.caseDay, s.profiles[s.active]));
      assert.equal(source[key], e.block);
      assert.equal(target[key], e.block);
      if (e.where === 1)
        assert.equal(Math.floor(e.source / 10), Math.floor(e.id / 10));
      cases++;
    }
  }
  assert(cases > 0);
});
test("Erkrankte arbeiten, kaufen ein oder bleiben zu Hause. Beide Regler wirken getrennt.", () => {
  const s = create(333, { initial: 800, inflow: 0, relocation: 0 }, [
    { ...newProfile(), incubation: 0, wave: 500 },
  ]);
  s.enabled = true;
  wave(s);
  assert(
    s.metrics.sickWorkCount > 0 &&
      s.metrics.sickShopCount > 0 &&
      s.metrics.stayHome > 0,
  );
  s.policy.sickWork = 0;
  step(s);
  assert.equal(s.metrics.sickWorkCount, 0);
  assert(s.metrics.sickShopCount > 0);
  s.policy.sickShop = 0;
  step(s);
  assert.equal(s.metrics.sickShopCount, 0);
});
test("Anzeigen, offene und gelöste Fälle stimmen überein. Religion beeinflusst keine Kriminalitätsregel.", () => {
  const s = create(41, { initial: 5000, warmup: 1 });
  const b = structuredClone(s);
  for (let i = 0; i < 7; i++) b.policy["belief" + i] = 0;
  let open = s.metrics.openCases;
  for (let day = 0; day < 10; day++) {
    step(s);
    step(b);
    const m = s.metrics;
    assert.equal(m.openCases, open + m.reported - m.solved);
    open = m.openCases;
    assert.equal(
      s.beliefs.reduce((a, b) => a + b, 0),
      m.pop,
    );
    assert.equal(b.beliefs[0], b.metrics.pop);
    assert.equal(m.incidents, b.metrics.incidents);
  }
});

test("Natürliche Todesfälle sind unabhängig von Virus und Gewalt", () => {
  const s = create(7, {
    initial: 1200,
    occupants: 1,
    incidentRate: 0,
    inflow: 0,
    relocation: 0,
    warmup: 1,
    under40: 0,
    under65: 0,
    under80: 0,
    over80: 0,
  });
  const before = s.metrics.pop;
  const count = s.people.filter(
    (h) => h.age >= 80 || (h.age === 79 && h.birthday === (s.day + 1) % 365),
  ).length;
  s.policy.over80 = 100;
  step(s);
  assert(count > 0);
  assert.equal(s.metrics.naturalDeaths, count);
  assert.equal(s.metrics.deaths, count);
  assert.equal(s.metrics.pop, before - count);
  assert.equal(s.metrics.violentTotal, 0);
  assert.equal(s.metrics.virusTotal, 0);
});
test("Tödliche Gewaltdelikte werden einem realen Fall und genau einer Person zugeordnet", () => {
  const s = create(403, {
    initial: 4500,
    warmup: 1,
    inflow: 0,
    relocation: 0,
    incidentRate: 300,
    fatalViolence: 100,
    police: 0,
  });
  for (let i = 0; i < 10; i++) {
    const before = s.metrics.pop;
    step(s);
    const m = s.metrics;
    assert.equal(m.deaths, m.naturalDeaths + m.violentDeaths + m.virusDeaths);
    assert.equal(m.totalDeaths, m.naturalTotal + m.violentTotal + m.virusTotal);
    assert.equal(m.pop, before - m.deaths);
    const today = s.blotter.filter((e) => e.day === s.day && e.type === 4);
    assert.equal(m.violentDeaths, today.length);
    for (const e of today) {
      assert(
        s.losses.some((a) => a.cause === 2 && a.id === e.victim && a.d === e.d),
      );
      assert(!s.people.some((h) => h.members.some((a) => a.id === e.victim)));
    }
  }
  assert(s.metrics.violentTotal > 0);
  assert.equal(new Set(s.losses.map((e) => e.id)).size, s.losses.length);
});
