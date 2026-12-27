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
};
export const classes = ["Niedrig", "Mittel", "Hoch"];
export const settings = {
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
    ["risk", "Infektionsdruck", 0, 200, 5, 65, "%"],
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
    ["clean", "Erneuerbare Energie", 0, 100, 5, 38, "%"],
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
            "1,-2": "shop",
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
  const k =
    grade < [0.53, 0.32, 0.22, 0.3, 0.37, 0.16][d]
      ? 0
      : grade < [0.91, 0.85, 0.63, 0.81, 0.78, 0.55][d]
        ? 1
        : 2;
  return {
    id: ++s.serial,
    d,
    k,
    belong: 45 + 30 * r(),
    birthday: Math.floor(r() * 365),
    size: 1 + Math.floor(r() * 3.4),
    age: 18 + Math.floor(r() * 64),
    employed: r() > 0.06,
    skill: r(),
    savings: Math.floor(r() * [4100, 14000, 47000][k]),
    sick: r() < 0.012 ? 1 : 0,
    happy: 78,
  };
}
export function create(seed = 4891) {
  const s = {
    seed,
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
    policy: Object.fromEntries(
      Object.values(settings)
        .flat()
        .map((a) => [a[0], a[5]]),
    ),
    crisis: 0,
  };
  const cap = capacities(s);
  for (let d = 0; d < 6; d++)
    for (
      let n = 0;
      n < Math.round((cap.local[d].homes * 8100) / cap.homes);
      n++
    )
      s.people.push(family(s, d));
  for (let i = 0; i < 16; i++) step(s);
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
  const c = counts(),
    beds = Math.round((13 * c.clinic * s.policy.care) / 100);
  const space = (a) =>
    a.housing * 305 + a.villa * 108 + a.shop * 155 + a.tower * 115;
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
export function step(s) {
  const r = () => random(s),
    p = s.policy,
    { local, c, beds, homes } = capacities(s),
    last = s.metrics || { pop: 18000, sick: 180, happy: 78, jobless: 6 };
  s.day++;
  const jobs = Math.round(
    (c.tower * 430 +
      c.shop * 176 +
      c.school * 58 +
      c.clinic * 108 +
      c.park * 12) *
      s.demand *
      (s.crisis ? 0.73 : 1),
  );

  const bus = clamp(
    ((p.buses * 75) / (last.pop + 1)) * (1.65 - 0.18 * p.fare),
    0,
    0.68,
  );
  const bike = clamp(0.05 + p.bike * 0.0027, 0, 0.89 - bus);
  const taxi = clamp(
    (p.taxis * 7) / (1 + last.pop),
    0,
    Math.max(0, 0.89 - bike - bus),
  );
  const cars = clamp(1 - bus - bike - Math.max(0, taxi) - 0.11);
  const traffic = clamp(
    ((cars + 0.85 * Math.max(0, taxi)) * (1 - 0.005 * p.remote) * last.pop) /
      11800 +
      p.buses / 1160,
    0,
    1,
  );
  const air = clamp(
    84 -
      traffic * 34 -
      (100 - p.clean) * 0.28 +
      c.park * 0.9 +
      p.trees * 0.14 -
      (100 - p.waste) * 0.15,
    1,
    100,
  );
  const load = (last.sick * 0.13) / (beds + 1);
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
    if (h.birthday === s.day % 365) h.age++;
    if (h.age >= 67) continue;
    if (h.employed && r() < 0.002 + (s.crisis ? 0.004 : 0)) h.employed = false;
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
    if (r() < 0.044 * (0.46 + h.skill + bus + h.belong * 0.005)) {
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
      retired = h.age >= 67;
    const pressure = clamp(
      ((b.families || 0) - a.homes) / Math.max(100, a.homes),
      -0.5,
      1,
    );
    const rent =
      (([495, 780, 1150][k] *
        [0.81, 0.94, 1.28, 1.08, 0.92, 1.21][h.d] *
        (0.68 + h.size * 0.15) *
        p.rent) /
        100) *
      (1 + pressure * 0.24) *
      s.prices;
    const strain = clamp(
      (0.35 * last.sick) / (1 + last.pop) + (0.65 * b.sick) / (1 + b.pop),
    );
    if (h.sick) {
      if (r() < clamp(0.115 + p.care * 0.0006 - load * 0.012, 0.06, 0.3))
        h.sick = 0;
    } else if (
      r() <
      (((strain + 0.0006) * 0.35 * p.risk) / 100) *
        (1 - p.prevention * 0.007) *
        (1 - p.remote * 0.004) *
        (1 + bus * 0.4 + (100 - air) * 0.003)
    )
      h.sick = 1;
    if (!retired) {
      if (k < 2 && r() < 0.00038 * school * (0.6 + h.skill)) {
        h.k++;
        h.skill = 0.3;
      }
    }
    const salary =
      Math.max(p.wage, [1800, 3180, 6050][k] * (0.78 + 0.44 * h.skill)) *
      (h.size >= 3 ? 1.48 : 1);
    const gross = retired
      ? salary * 0.59
      : h.employed
        ? salary * (h.sick ? 0.75 : 1)
        : 0;
    const benefit =
      (gross === 0 ? p.welfare : 0) + (gross < 2300 ? p.housing : 0);
    const net = gross * (1 - p.tax / 100) + benefit;
    const costs =
      (260 + 165 * h.size + bus * p.fare * 32 + cars * 170) * s.prices;
    const surplus = net - rent - costs;
    const shops =
      Math.max(0, Math.min(surplus * 0.48, (150 + k * 350) * s.prices)) *
      (1 - h.sick * 0.38);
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
    const safety = clamp(1 - (b.poor || 0) / 160 + (a.school + a.park) * 0.014);
    const target = clamp(
      40 +
        h.belong * 0.12 +
        air * 0.18 +
        Math.min(8, a.park * 3) +
        safety * 9 +
        clamp(surplus / 900, -1, 1) * 15 +
        (bus - traffic) * 10 -
        h.sick * 23 -
        (h.savings < 0 ? 13 : 0) -
        (h.employed || retired ? 0 : 12) -
        pressure * 6,
      2,
      99,
    );
    h.happy += 0.16 * (target - h.happy);
    if (
      (h.savings < 0 || h.happy < 46 || pressure > 0) &&
      r() < 0.003 + clamp(pressure) * 0.008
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
      g.sick += h.sick;
      g.income += net;
      g.rent += rent;
      g.happy += h.happy * h.size;
      g.poor += poor * h.size;
      if (!retired) {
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
    city.pop * 7.1 +
    12000 +
    p.buses * 140 +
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
    tax / 30 + (spend * 0.14) / 30 + city.pop * bus * p.fare * 0.45;
  const balance = revenue - expenses;
  s.cash += balance;
  const consumption = spend / 30;
  s.demand +=
    0.03 *
    (clamp(
      ((0.57 + spend / 11300000 / s.prices) * p.growth) / 100 -
        p.interest * 0.007,
      0.35,
      1.85,
    ) -
      s.demand);
  s.prices = clamp(s.prices * (1 + (s.demand - 1) * 0.0007), 0.68, 1.8);
  const inequality = groups[2].income / Math.max(1, groups[0].income);
  const crime = clamp(
    city.poor * 0.34 + city.jobless * 0.47 + (100 - city.happy) * 0.18 - school,
    0,
    100,
  );
  s.metrics = {
    ...city,
    air,
    traffic: traffic * 100,
    cars: cars * 100,
    bus: bus * 100,
    bike: bike * 100,
    taxi: Math.max(taxi, 0) * 100,
    beds,
    patients: Math.round(city.sick * 0.13),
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
  s.local = areas;
  s.groups = groups;
  s.history.push({ ...s.metrics, day: s.day });
  if (s.history.length > 365) s.history.shift();
  if (s.crisis && !--s.crisis) log(s, "Wirtschaftskrise beendet", "wallet");
  if (city.sick * 0.13 > beds && last.sick * 0.13 <= (last.beds || 0))
    log(s, "Kliniken überlastet", "health", "red");
  if (s.cash < 0 && s.cash - balance >= 0)
    log(s, "Stadtkasse im Minus", "wallet", "red");
  if (s.day % 3 === 0) log(s, arrive + " Haushalte zugezogen", "users", "blue");
  if (s.day % 5 === 0)
    log(s, Math.round(city.jobless) + " % Arbeitslosigkeit", "chart", "orange");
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
