import { mortality, mortalityRules, demographicStats } from "./demography.js";
import { communityRules, civicDefaults, civicDay } from "./community.js";
import {
  contactDefaults,
  encounters,
  residents,
  schedule,
} from "./contacts.js";
import { contagious, ill, burden, stages, daily } from "./health.js";
import { tuning, newProfile, defaultValues } from "./rules.js";
export const districts = [
  "Westend",
  "Altstadt",
  "Zentrum",
  "Südpark",
  "Hafenviertel",
  "Ostufer",
];
export const zones = {
  housing: "Wohngebiet",
  villa: "Villenviertel",
  shop: "Läden & Cafés",
  tower: "Büros",
  park: "Stadtpark",
  clinic: "Klinik",
  school: "Schule",
  station: "Polizeiwache",
  centre: "Gemeindezentrum",
};
export const classes = ["Niedrig", "Mittel", "Hoch"];
export const settings = {
  ...tuning,
  ...communityRules,
  demography: mortalityRules,
  society: [
    ["welfare", "Sozialhilfe", 0, 1600, 50, 650, " €"],
    ["school", "Bildungsausgaben", 0, 200, 5, 100, "%"],
    ["housing", "Mietzuschuss", 0, 600, 25, 150, " €"],
    ["social", "Nachbarschaftsarbeit", 0, 200, 5, 80, "%"],
    ["inflow", "Zuzug pro Tag", 0, 40, 1, 12, " Haushalte"],
  ],
  economy: [
    ["tax", "Einkommensteuer", 0, 50, 1, 21, "%"],
    ["wage", "Mindestlohn", 700, 3000, 50, 1550, " €"],
    ["rent", "Mietniveau", 40, 200, 5, 100, "%"],
    ["growth", "Konjunktur", 40, 160, 5, 100, "%"],
    ["interest", "Kreditzins", 0, 15, 0.5, 3, "%"],
  ],
  health: [
    ["risk", "Kontaktrisiko", 0, 200, 5, 65, "%"],
    ["prevention", "Vorsorge", 0, 100, 5, 40, "%"],
    ["care", "Klinikbudget", 0, 200, 5, 100, "%"],
    ["remote", "Homeoffice", 0, 100, 5, 20, "%"],
  ],
  traffic: [
    ["buses", "Busse", 0, 150, 1, 64, ""],
    ["taxis", "Taxis", 0, 400, 5, 155, ""],
    ["fare", "Fahrpreis", 0, 6, 0.25, 2, " €"],
    ["bike", "Radwege", 0, 100, 5, 35, "%"],
  ],
  nature: [
    ["clean", "Erneuerbare Energie", 0, 100, 1, 38, "%"],
    ["trees", "Stadtbegrünung", 0, 100, 5, 50, "%"],
    ["waste", "Abfallentsorgung", 0, 150, 5, 100, "%"],
  ],
};
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x));
export function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
export function district(x, z) {
  return x >= 72 ? 5 : x >= 24 ? 4 : x < 0 ? (z < 0 ? 0 : 1) : z < 0 ? 2 : 3;
}
function makeBlocks() {
  const blocks = [];
  for (let i = -4; i <= 5; i++)
    if (i !== 2)
      for (let j = -4; j < 4; j++) {
        const x = i * 24,
          z = j * 24 + 12,
          d = district(x, z);
        let type = [
          "housing",
          "shop",
          "housing",
          "villa",
          "school",
          "housing",
          "park",
          "tower",
          "housing",
          "shop",
          "villa",
          "clinic",
          "housing",
          "villa",
          "park",
          "shop",
          "housing",
        ][((i + 4) * 7 + (j + 4) * 11) % 17];
        type =
          {
            "-2,1": "station",
            "3,1": "station",
            "1,-2": "centre",
            "-3,-1": "centre",
            "0,-1": "tower",
            "0,0": "park",
            "1,0": "clinic",
            "-1,-1": "shop",
            "-1,0": "housing",
            "-2,-1": "housing",
            "-2,0": "villa",
            "1,-1": "housing",
            "-1,1": "school",
            "0,1": "shop",
            "1,1": "villa",
            "0,-2": "tower",
            "-1,-2": "park",
            "3,0": "tower",
            "3,-1": "park",
          }[i + "," + j] || type;
        blocks.push({ x, z, d, type });
      }
  return blocks;
}
export function log(s, msg, icon = "info", color = "mint") {
  s.events.unshift({ day: s.day, hour: s.hour, msg, icon, color });
  s.events.length = Math.min(80, s.events.length);
}
function family(s, d) {
  const r = () => random(s),
    grade = r();
  const p = s.policy;
  const low = [0.53, 0.32, 0.22, 0.3, 0.37, 0.16][d];
  const high = [0.09, 0.15, 0.37, 0.19, 0.22, 0.45][d];
  const weights = [
    (low * p.lowShare) / 100,
    1 - low - high,
    (high * p.highShare) / 100,
  ];
  const value = grade * (weights[0] + weights[1] + weights[2]);
  const k = value < weights[0] ? 0 : value < weights[0] + weights[1] ? 1 : 2;
  const sick = 0;
  const h = {
    id: ++s.serial,
    d,
    k,
    belong: 45 + 30 * r(),
    birthday: Math.floor(r() * 365),
    size: 1 + Math.floor(r() * (p.occupants === 4 ? 3.4 : p.occupants)),
    age: p.minAge + Math.floor(r() * (82 - p.minAge)),
    employed: r() > p.unemployed / 100,
    skill: r(),
    savings: Math.floor(((r() * p.reserves) / 100) * [4100, 14000, 47000][k]),
    sick,
    caseDay: sick,
    immunity: 0,
    resolved: 0,
    happy: 78,
  };
  h.members = residents(h);
  return h;
}
export function create(
  seed = 4891,
  options = {},
  profiles = [newProfile()],
  active = 0,
) {
  const s = {
    seed,
    profiles,
    active,
    enabled: false,
    version: 3,
    losses: [],
    chain: [],
    blotter: [],
    beliefs: [],
    serial: 0,
    day: 0,
    hour: 8,
    blocks: makeBlocks(),
    people: [],
    events: [],
    history: [],
    cash: 12840000,
    prices: 1,
    demand: 1,
    policy: {
      ...defaultValues(Object.values(settings).flat()),
      ...options,
      seed,
    },
    crisis: 0,
  };
  s.cash = s.policy.money * 1e6;
  const cap = capacities(s);
  for (let d = 0; d < 6; d++)
    for (
      let n = 0;
      n < Math.round((cap.local[d].homes * s.policy.initial) / cap.homes);
      n++
    )
      s.people.push(family(s, d));
  schedule(s, {
    ...contactDefaults,
    ...civicDefaults,
    ...demographicStats,
    bus: 30,
  });
  for (let i = 0; i < s.policy.warmup; i++) step(s);
  s.events = [];
  log(s, "Stadthaushalt aktualisiert", "wallet", "blue");
  s.hour = 9;
  log(s, "Busse im Berufsverkehr", "bus", "orange");
  s.hour = 10;
  log(s, "Tagesbericht verfügbar", "chart", "mint");
  return s;
}
export function capacities(s) {
  const counts = (d) =>
    Object.fromEntries(
      Object.keys(zones).map((t) => [
        t,
        s.blocks.filter((b) => (d == null || b.d === d) && b.type === t).length,
      ]),
    );
  const p = s.policy,
    c = counts(),
    beds = Math.round((p.beds * c.clinic * s.policy.care) / 100);
  const space = (a) =>
    a.housing * p.homes +
    a.villa * p.villaHomes +
    a.shop * p.shopHomes +
    a.tower * p.towerHomes;
  return {
    c,
    beds,
    homes: space(c),
    local: districts.map((_, d) => {
      const a = counts(d);
      return { ...a, homes: space(a) };
    }),
  };
}
function group() {
  return {
    pop: 0,
    sick: 0,
    ...stages,
    ...civicDefaults,
    income: 0,
    happy: 0,
    workers: 0,
    jobless: 0,
    poor: 0,
    belong: 0,
    rent: 0,
    families: 0,
  };
}
export function step(s, startWave = false) {
  const r = () => random(s),
    p = s.policy,
    { local, c, beds, homes } = capacities(s),
    last = s.metrics || { pop: 18000, sick: 0, happy: 78, jobless: 6 };
  const v = s.profiles[s.active];
  s.day++;
  const jobs = Math.round(
    (c.tower * p.towerJobs +
      c.shop * p.shopJobs +
      c.school * p.schoolJobs +
      c.clinic * p.clinicJobs +
      c.park * p.parkJobs +
      c.station * 35 +
      c.centre * 20) *
      s.demand *
      (s.crisis ? 1 - p.jobLoss / 100 : 1),
  );

  const bus = clamp(
    ((p.buses * p.busCapacity) / (last.pop + 1)) * (1.65 - 0.18 * p.fare),
    0,
    0.68,
  );
  const bike = clamp(0.05 + p.bike * 0.0027, 0, 0.89 - bus);
  const taxi = clamp(
    (p.taxis * p.taxiCapacity) / (1 + last.pop),
    0,
    Math.max(0, 0.89 - bike - bus),
  );
  const cars = clamp(1 - bus - bike - Math.max(0, taxi) - 0.11);
  const traffic = clamp(
    ((cars + 0.85 * Math.max(0, taxi)) * (1 - 0.005 * p.remote) * last.pop) /
      p.capacity +
      p.buses / 1160,
    0,
    1,
  );
  const air = clamp(
    84 -
      (traffic * 34 * p.emission) / 100 -
      (100 - p.clean) * 0.28 +
      (c.park * 0.9 * p.greenFactor) / 100 +
      p.trees * 0.14 -
      (100 - p.waste) * 0.15,
    1,
    100,
  );
  const report = {
    ...daily,
    ...contactDefaults,
    ...demographicStats,
    totalDeaths: last.totalDeaths || 0,
  };
  const severity = burden(v);
  const hospitalPressure = Math.min(
    1,
    Math.max(0, ((last.patients || 0) - beds) / (beds + 1)),
  );
  const school = (c.school * p.school) / 500;
  const prev = s.local || districts.map(() => last);
  const city = group(),
    areas = districts.map(group),
    groups = classes.map(group);
  let spend = 0,
    tax = 0,
    aid = 0,
    leaving = 0,
    arrive = 0;
  // Shuffling venue groups must not consume the random stream for jobs or policing.
  const contactRng = {
    seed: (s.policy.seed ^ Math.imul(2654435761, s.day)) >>> 0,
  };
  encounters(s, report, () => random(contactRng), startWave);
  // Calculate incidents against the population and conditions at the start of the day.
  for (const h of s.people) areas[h.d].pop += h.size;
  for (const [d, a] of areas.entries()) {
    a.happy = prev[d].happy;
    a.jobless = prev[d].jobless;
    a.poor = prev[d].poor || 0;
  }
  const civicRng = { seed: (s.policy.seed ^ Math.imul(79771, s.day)) >>> 0 };
  const civic = civicDay(s, areas, local, prev, school, () => random(civicRng));
  for (const a of areas) {
    a.pop = 0;
    a.jobless = 0;
    a.happy = 0;
    a.poor = 0;
  }
  const lifeRng = { seed: (s.policy.seed ^ Math.imul(981739, s.day)) >>> 0 };
  mortality(s, report, () => random(lifeRng));
  s.blotter.length = Math.min(100, s.blotter.length);
  const free = Math.max(0, homes - s.people.length);
  for (let i = 0; i < Math.min(free, p.inflow); i++) {
    if (r() < clamp((last.happy - 25) / 80 - last.jobless * 0.009)) {
      const d = Math.floor(r() * 6);
      if ((prev[d].families || 0) < local[d].homes) {
        s.people.push(family(s, d));
        arrive++;
      }
    }
  }
  // Fill available jobs after retirement, turnover and layoffs. Shuffle to avoid district-order bias.
  const employees = [],
    seekers = [];
  for (const h of s.people) {
    if (h.age >= p.retire || h.age < 18) continue;
    if (h.employed && r() < p.layoff / 100 + (s.crisis ? 0.004 : 0))
      h.employed = false;
    (h.employed ? employees : seekers).push(h);
  }
  while (employees.length > jobs) {
    const i = Math.floor(r() * employees.length);
    employees[i].employed = false;
    employees[i] = employees.at(-1);
    employees.pop();
  }
  let vacancies = jobs - employees.length;
  while (vacancies > 0 && seekers.length) {
    const i = Math.floor(r() * seekers.length),
      h = seekers[i];
    if (r() < (p.hire / 100) * (0.46 + h.skill + bus + h.belong * 0.005)) {
      h.employed = true;
      vacancies--;
    }
    seekers[i] = seekers.at(-1);
    seekers.pop();
  }
  s.people = s.people.filter((h) => {
    const a = local[h.d],
      b = prev[h.d],
      k = h.k,
      retired = h.age >= p.retire;
    const pressure = clamp(
      ((b.families || 0) - a.homes) / Math.max(100, a.homes),
      -0.5,
      1,
    );
    const rent =
      (((([495, 780, 1150][k] * p["district" + h.d]) / 100) *
        (0.68 + h.size * 0.15) *
        p.rent) /
        100) *
      (1 + pressure * 0.24) *
      s.prices;
    let sick = 0,
      incubating = 0,
      infectious = 0,
      unwell = 0,
      protectedCount = 0;
    for (const member of h.members) {
      if (member.caseDay) {
        sick++;
        incubating += Number(member.caseDay <= v.incubation);
        infectious += Number(contagious(member.caseDay, v));
        unwell += Number(ill(member.caseDay, v));
      }
      protectedCount += Number(member.immunity > 0 && v.protection > 0);
    }
    h.sick = sick;
    const representative =
      h.members.find((a) => ill(a.caseDay, v)) ||
      h.members.find((a) => a.caseDay) ||
      h.members[0];
    h.caseDay = representative.caseDay;
    h.immunity = representative.immunity;
    const symptomatic = unwell > 0;
    const impact = symptomatic
      ? Math.min(1, severity * (1 + 0.2 * hospitalPressure))
      : 0;
    if (!retired && h.age >= 18) {
      if (
        k < 2 &&
        r() < (p.promote / 100) * 0.00038 * school * (0.6 + h.skill)
      ) {
        h.k++;
        h.skill = 0.3;
      }
    }
    const salary =
      Math.max(
        p.wage,
        [p.lowWage, p.mediumWage, p.highWage][k] * (0.78 + 0.44 * h.skill),
      ) * (h.size >= 3 ? 1.48 : 1);
    const gross = retired
      ? (salary * p.pension) / 100
      : h.employed
        ? salary * (1 - (impact * v.wageLoss) / 100)
        : 0;
    const benefit =
      (gross === 0 ? p.welfare : 0) + (gross < p.limit ? p.housing : 0);
    const net = gross * (1 - p.tax / 100) + benefit;
    const costs =
      (p.basic * (0.75 + p.energy * 0.0025) +
        p.personal * h.size * (0.7 + p.imports * 0.003) +
        bus * p.fare * 32 +
        cars * p.carCost) *
      s.prices;
    const surplus = net - rent - costs;
    const shops =
      Math.max(
        0,
        Math.min((surplus * p.spend) / 100, (150 + k * 350) * s.prices),
      ) *
      (1 - (impact * v.shoppingLoss) / 100);
    h.savings +=
      (surplus - shops + (Math.min(0, h.savings) * p.interest) / 1200) / 30;
    const poor = net < rent + costs;
    h.net = net;
    h.rent = rent;
    h.surplus = surplus - shops;
    h.benefit = benefit;
    // Local amenities and employment support social participation.
    h.belong +=
      0.05 *
      (clamp(
        32 +
          Math.min(16, a.park * 5 + a.shop * 2) +
          p.social * 0.18 +
          (b.happy || 50) * 0.24 -
          (h.employed || retired ? 0 : 18) -
          (poor ? 12 : 0) -
          p.remote * 0.09,
        0,
        100,
      ) -
        h.belong);
    const safety = clamp(
      1 -
        (100 - (b.safety ?? 85)) * 0.006 -
        (b.poor || 0) / 160 +
        (a.school + a.park) * 0.014,
    );
    const target = clamp(
      40 +
        h.belong * 0.12 +
        air * 0.18 +
        Math.min(8, a.park * 3) +
        safety * 9 +
        clamp(surplus / 900, -1, 1) * 15 +
        (bus - traffic) * 10 -
        impact * v.moodLoss -
        (h.savings < 0 ? 13 : 0) -
        (h.employed || retired ? 0 : 12) -
        pressure * 6,
      2,
      99,
    );
    h.happy += 0.16 * (target - h.happy);
    if (
      (h.savings < 0 || h.happy < 46 || pressure > 0) &&
      r() < (p.relocation / 100) * (0.003 + clamp(pressure) * 0.008)
    ) {
      const dest = local.findIndex(
        (l, d) => l.homes > prev[d].families * 1.05 && d !== h.d,
      );
      if (dest >= 0 && r() < 0.65) {
        h.d = dest;
        h.belong *= 0.65;
      } else {
        leaving++;
        return false;
      }
    }
    spend += shops + costs * 0.46;
    tax += (gross * p.tax) / 100;
    aid += benefit;
    for (const g of [city, groups[k], areas[h.d]]) {
      g.belong += h.belong * h.size;
      g.families++;
      g.pop += h.size;
      g.sick += sick;
      g.incubating += incubating;
      g.infectious += infectious;
      g.ill += unwell;
      g.protected += protectedCount;
      g.income += net;
      g.rent += rent;
      g.happy += h.happy * h.size;
      g.poor += poor * h.size;
      if (!retired && h.age >= 18) {
        g.workers++;
        g.jobless += !h.employed;
      }
    }
    return true;
  });
  for (const g of [city, ...groups, ...areas]) {
    for (const key of ["happy", "belong", "poor", "rent", "income", "jobless"])
      g[key] =
        (g[key] /
          Math.max(
            1,
            key === "jobless"
              ? g.workers
              : ["happy", "belong", "poor"].includes(key)
                ? g.pop
                : g.families,
          )) *
        (["poor", "jobless"].includes(key) ? 100 : 1);
  }

  const expenses =
    aid / 30 +
    p.social * 88 +
    city.pop * p.publicCost +
    civic.policeCost +
    civic.damage * 0.25 +
    p.grants * 42 +
    c.centre * 400 +
    c.station * 550 +
    p.buses * p.busCost +
    p.taxis * 6 +
    p.school * 8 * c.school +
    p.care * 12 * c.clinic +
    p.clean * 60 +
    p.trees * 55 +
    p.waste * 38 +
    p.bike * 51 +
    p.prevention * 60 +
    (Math.max(0, -s.cash) * p.interest) / 36500;
  const revenue =
    tax / 30 + (spend * p.salesTax) / 100 / 30 + city.pop * bus * p.fare * 0.45;
  const balance = revenue - expenses;
  s.cash += balance;
  const consumption = spend / 30;
  s.demand +=
    0.03 *
    (clamp(
      ((0.32 + p.trade * 0.0025 + spend / 11300000 / s.prices) * p.growth) /
        100 -
        p.interest * 0.007,
      0.35,
      1.85,
    ) -
      s.demand);
  s.prices = clamp(
    s.prices * (1 + ((s.demand - 1) * 0.0007 * p.priceSpeed) / 100),
    0.68,
    1.8,
  );
  const inequality = groups[2].income / Math.max(1, groups[0].income);
  const crime = 100 - civic.safety;
  s.metrics = {
    ...city,
    ...civic,
    ...report,
    air,
    traffic: traffic * 100,
    cars: cars * 100,
    bus: bus * 100,
    bike: bike * 100,
    taxi: Math.max(taxi, 0) * 100,
    beds,
    patients: Math.round((city.ill * severity * v.hospital) / 100),
    jobs,
    homes,
    consumption,
    expenses,
    revenue,
    balance,
    cash: s.cash,
    inequality,
    crime,
    arrive,
    leaving,
    prices: s.prices * 100,
  };
  schedule(s, s.metrics);
  s.local = areas;
  s.groups = groups;
  s.history.push({ ...s.metrics, day: s.day });
  if (s.history.length > 365) s.history.shift();
  if (s.crisis && !--s.crisis) log(s, "Wirtschaftskrise beendet", "wallet");
  if (report.violentDeaths)
    log(
      s,
      report.violentDeaths === 1
        ? "Ein Tötungsdelikt"
        : report.violentDeaths + " Tötungsdelikte",
      "shield",
      "red",
    );
  if (report.deaths)
    log(
      s,
      report.deaths === 1 ? "1 Todesfall" : report.deaths + " Todesfälle",
      "health",
      "red",
    );
  if (s.metrics.patients > beds && (last.patients || 0) <= (last.beds || 0))
    log(s, "Kliniken überlastet", "health", "red");
  if (s.cash < 0 && s.cash - balance >= 0)
    log(s, "Stadtkasse im Minus", "wallet", "red");
  if (s.day % 3 === 0) log(s, arrive + " Haushalte zugezogen", "users", "blue");
  if (s.day % 5 === 0)
    log(s, Math.round(city.jobless) + " % Arbeitslosigkeit", "chart", "orange");
  if (s.day % 4 === 0)
    log(
      s,
      civic.incidents + " Vorfälle · " + civic.solved + " aufgeklärt",
      "shield",
      "blue",
    );
  if (s.day % 7 === 0)
    log(s, city.sick + " aktive Infektionen", "health", "red");
  if (s.day % 2 === 0)
    log(
      s,
      "Tagesbilanz " + Math.round(balance).toLocaleString("de-DE") + " €",
      "wallet",
      balance < 0 ? "orange" : "mint",
    );
}

export function wave(s) {
  if (!s.enabled) return false;
  const v = s.profiles[s.active];

  log(s, v.name + " · Infektionswelle", "virus", "red");
  step(s, true);
}
