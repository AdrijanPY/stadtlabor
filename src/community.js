export const beliefs = [
  "Konfessionsfrei",
  "Christentum",
  "Islam",
  "Judentum",
  "Hinduismus",
  "Buddhismus",
  "Andere",
];
export const offences = [
  "Diebstahl",
  "Sachschaden",
  "Betrug",
  "Körperverletzung",
];
export const communityRules = {
  security: [
    ["police", "Polizeibudget", 0, 200, 5, 100, "%"],
    ["patrols", "Streifenwagen", 0, 50, 1, 12, ""],
    ["detectives", "Ermittlungsteams", 0, 30, 1, 6, ""],
    ["lighting", "Straßenbeleuchtung", 0, 100, 5, 65, "%"],
    ["youth", "Jugendprogramme", 0, 100, 5, 40, "%"],
    ["reports", "Anzeigebereitschaft", 0, 100, 5, 70, "%"],
    ["incidentRate", "Kriminalitätsniveau", 0, 300, 5, 100, "%"],
  ],
  community: [
    ["participation", "Gruppentreffen", 0, 100, 5, 35, "%"],
    ["volunteer", "Ehrenamt", 0, 100, 5, 20, "%"],
    ["grants", "Kulturförderung", 0, 200, 5, 65, "%"],
    ["outreach", "Offene Begegnungen", 0, 100, 5, 45, "%"],
    ...beliefs.map((name, i) => [
      "belief" + i,
      name,
      0,
      100,
      1,
      [42, 32, 10, 3, 4, 4, 5][i],
      "",
    ]),
  ],
  contacts: [
    ["householdContacts", "Kontakte daheim", 0, 100, 5, 90, "%"],
    ["dayContacts", "Kontakte je Tagesort", 0, 8, 1, 3, ""],
    ["sickWork", "Krank zur Arbeit / Schule", 0, 100, 5, 55, "%"],
    ["sickShop", "Krank einkaufen", 0, 100, 5, 35, "%"],
    ["shopping", "Einkauf pro Tag", 0, 100, 5, 45, "%"],
    ["leisure", "Parkbesuche", 0, 100, 5, 30, "%"],
  ],
};
export const civicDefaults = {
  incidents: 0,
  reported: 0,
  solved: 0,
  openCases: 0,
  safety: 85,
  damage: 0,
  policeCost: 0,
  volunteers: 0,
  gathering: 0,
  aidHours: 0,
  stations: 0,
  centres: 0,
  trust: 65,
};
export function sample(id, salt) {
  let x = Math.imul(id, 1597334677) ^ Math.imul(salt, 3812015801);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function beliefWeights(p) {
  let total = 0;
  return beliefs.map((_, i) => (total += p["belief" + i]));
}
export function affiliation(id, weights) {
  const index = weights.findIndex((x) => x > sample(id, 37) * weights.at(-1));
  return index < 0 ? 0 : index;
}
export function civicDay(s, areas, local, previous, school, random) {
  const p = s.policy,
    out = { ...civicDefaults, safety: 0, trust: 0 },
    budget = p.police / 100;
  const patrols = Math.round(p.patrols * Math.min(1, budget));
  out.policeCost = Math.round(
    p.police * 35 +
      patrols * 320 +
      p.detectives * budget * 530 +
      p.lighting * 25 +
      p.youth * 36,
  );
  let population = 0;
  for (const [d, a] of areas.entries()) {
    const before = previous[d] || {},
      stations = local[d].station,
      centres = local[d].centre;
    const coverage = budget * (stations * 0.09 + patrols * 0.014);
    const social = school * 0.025 + p.youth * 0.002 + p.lighting * 0.0018;
    const risk = Math.max(
      0.04,
      0.55 +
        a.poor * 0.016 +
        a.jobless * 0.009 +
        (100 - a.happy) * 0.008 -
        coverage -
        social,
    );
    const expected = (((risk * a.pop) / 2100) * p.incidentRate) / 100;
    const incidents = Math.floor(expected + random());
    let reported = 0,
      damage = 0;
    for (let i = 0; i < incidents; i++) {
      const roll = random(),
        type = roll < 0.42 ? 0 : roll < 0.69 ? 1 : roll < 0.9 ? 2 : 3;
      const cost = Math.round([320, 850, 1600, 2250][type] * (0.5 + random()));
      const filed = random() < p.reports / 100;
      reported += Number(filed);
      damage += cost;
      s.blotter.unshift({ day: s.day, d, type, cost, filed });
    }
    const queued = (before.openCases || 0) + reported;
    const capacity =
      budget * (p.detectives * 0.14 + stations * 0.5 + patrols * 0.021);
    const solved = Math.min(queued, Math.floor(capacity + random()));
    const openCases = queued - solved;
    const trust = Math.max(
      0,
      Math.min(
        100,
        (before.trust ?? 65) * 0.94 +
          0.06 *
            (61 +
              centres * 3 +
              Math.min(15, coverage * 20) +
              Math.min(10, solved * 3) -
              Math.min(45, openCases * 0.7)),
      ),
    );
    const safety = Math.max(
      0,
      Math.min(
        100,
        (before.safety ?? 85) * 0.82 +
          0.18 *
            (100 -
              (10000 * incidents) / Math.max(1000, a.pop) -
              Math.min(60, openCases * 0.8) +
              coverage * 10),
      ),
    );
    Object.assign(a, {
      incidents,
      reported,
      solved,
      openCases,
      damage,
      safety,
      trust,
      stations,
      centres,
    });
    for (const k of [
      "incidents",
      "reported",
      "solved",
      "openCases",
      "damage",
      "stations",
      "centres",
    ])
      out[k] += a[k];
    population += a.pop;
    out.safety += safety * a.pop;
    out.trust += trust * a.pop;
  }
  s.blotter.length = Math.min(100, s.blotter.length);
  out.safety /= population || 1;
  out.trust /= population || 1;
  return out;
}
