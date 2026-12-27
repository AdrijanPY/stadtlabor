import { initialAge } from "./demography.js";
import { sample, beliefWeights, affiliation, beliefs } from "./community.js";
import { ill, contagious, burden, progress } from "./health.js";
export const locations = [
  "Startfall",
  "Haushalt",
  "Arbeit",
  "Schule",
  "Bus",
  "Laden",
  "Park",
  "Gemeindetreffen",
];
export const contactDefaults = {
  contacts: 0,
  transmissions: 0,
  seeds: 0,
  sickWorkCount: 0,
  sickShopCount: 0,
  stayHome: 0,
};
export const personFields = [
  "id",
  "caseDay",
  "immunity",
  "resolved",
  "source",
  "where",
  "since",
  "home",
  "work",
  "shop",
  "out",
  "ride",
  "gather",
  "belief",
  "help",
  "met",
  "school",
  "age",
];
export function residents(h) {
  return Array.from({ length: h.size }, (_, i) => ({
    id: h.id * 10 + i,
    age: initialAge(h, i),
    caseDay: i ? 0 : h.caseDay,
    immunity: i ? 0 : h.immunity,
    resolved: i ? 0 : h.resolved,
    source: 0,
    where: 0,
    since: 0,
    home: 0,
    work: -1,
    shop: -1,
    out: -1,
    ride: -1,
    gather: -1,
    belief: 0,
    help: 0,
    met: 0,
    school: 0,
  }));
}
export const currentBlock = (a, hour) =>
  hour >= 7 && hour < 8 && a.ride >= 0
    ? a.ride
    : hour >= 8 && hour < 16 && a.work >= 0
      ? a.work
      : hour >= 16 && hour < 18 && a.shop >= 0
        ? a.shop
        : hour >= 18 && hour < 20 && a.gather >= 0
          ? a.gather
          : hour >= 18 && hour < 20 && a.out >= 0
            ? a.out
            : a.home;
export function schedule(s, stats) {
  const p = s.policy,
    v = s.profiles[s.active],
    severity = burden(v);
  const weights = beliefWeights(p);
  const index = s.blocks.map((_, i) => i);
  const sites = Array.from({ length: 6 }, (_, d) => {
    const nearby = index.filter((i) => s.blocks[i].d === d);
    const matching = (types, local = true) => {
      const has = (i) => types.includes(s.blocks[i].type);
      const close = nearby.filter(has);
      return local && close.length ? close : index.filter(has);
    };
    const homes = nearby.filter((i) =>
      ["housing", "villa", "tower", "shop"].includes(s.blocks[i].type),
    );
    return {
      homes: homes.length ? homes : nearby,
      jobs: matching(
        ["tower", "shop", "school", "clinic", "station", "centre"],
        false,
      ),
      school: matching(["school"]),
      shop: matching(["shop"]),
      park: matching(["park"]),
      centre: matching(["centre"]),
    };
  });
  const totals = beliefs.map(() => 0);
  for (const h of s.people) {
    const sitesHere = sites[h.d];
    const home =
      sitesHere.homes[Math.floor(sample(h.id, 6) * sitesHere.homes.length)];
    for (const a of h.members) {
      const id = a.id,
        k = s.day * 29;
      const pick = (list, salt) =>
        list[Math.floor(sample(id, salt) * list.length)] ?? -1;
      const sick = ill(a.caseDay, v);
      a.home = home;
      a.school = Number(a.age >= 5 && a.age < 18);
      const employed =
        a.school ||
        (a.age >= 18 &&
          a.age < p.retire &&
          (a === h.members[0]
            ? h.employed && h.age < p.retire
            : sample(id, 21) < 0.72));
      const attending =
        employed &&
        (a.school || sample(id, k + 2) >= p.remote / 100) &&
        (!sick ||
          sample(id, k + 3) < (p.sickWork / 100) * (1 - severity * 0.8));
      a.work = attending
        ? pick(a.school ? sitesHere.school : sitesHere.jobs, 7)
        : -1;
      a.ride =
        a.work >= 0 && p.buses && sample(id, k + 4) < stats.bus / 100
          ? a.work
          : -1;
      a.shop =
        sample(id, k + 5) <
        (sick ? p.sickShop * (1 - severity * 0.55) : p.shopping) / 100
          ? pick(sitesHere.shop, k + 6)
          : -1;
      a.belief = affiliation(id, weights);
      totals[a.belief]++;
      stats.averageAge += a.age;
      stats.over65 += Number(a.age >= 65);
      a.help = Number(
        !sick &&
          sample(id, k + 7) < (p.volunteer / 100) * (0.32 + p.grants * 0.002),
      );
      a.gather =
        !sick && (a.help || sample(id, k + 8) < (p.participation / 100) * 0.32)
          ? pick(sitesHere.centre, 9)
          : -1;
      a.out =
        a.gather < 0 &&
        sample(id, k + 9) < (p.leisure / 100) * (sick ? 0.17 : 1)
          ? pick(sitesHere.park, k + 10)
          : -1;
      stats.gathering += Number(a.gather >= 0);
      stats.volunteers += a.help;
      if (sick) {
        stats.sickWorkCount += Number(a.work >= 0);
        stats.sickShopCount += Number(a.shop >= 0);
        stats.stayHome += Number(a.work < 0 && a.shop < 0 && a.out < 0);
      }
    }
  }
  stats.aidHours = stats.volunteers * 2;
  stats.averageAge /= stats.pop || 1;
  s.beliefs = totals;
}
// Each encounter joins two specific residents in the same daily time slot.
// Collect exposures first so newly infected people cannot pass it on in this step.
export function encounters(s, report, r, startWave) {
  const v = s.profiles[s.active],
    p = s.policy;
  const residents = [],
    places = new Map(),
    pending = new Map();
  const chance = s.enabled
    ? Math.min(
        1,
        (((p.risk / 100) * v.infectivity) / 100) *
          (1 - p.prevention * 0.007) *
          0.26,
      )
    : 0;
  function pair(a, b, where, block) {
    report.contacts++;
    a.met++;
    b.met++;
    if (!chance) return;
    if (!a.caseDay && b.caseDay) [a, b] = [b, a];
    if (
      !b.caseDay &&
      !pending.has(b) &&
      contagious(a.caseDay, v) &&
      r() < chance
    )
      pending.set(b, [a.id, where, block]);
  }
  function attend(a, where, block, room = 0) {
    if (block < 0 || !p.dayContacts) return;
    const key = where * 1e7 + block * 10000 + room;
    let group = places.get(key);
    if (!group) {
      group = { where, block, list: [] };
      places.set(key, group);
    }
    group.list.push(a);
  }
  for (const h of s.people) {
    for (const a of h.members) {
      residents.push(a);
      a.met = 0;
      attend(a, a.school ? 3 : 2, a.work, Math.floor(sample(a.id, 33) * 8));
      attend(
        a,
        4,
        a.ride,
        Math.floor(sample(a.id, 34) * Math.max(1, p.buses / 10)),
      );
      attend(a, 5, a.shop, Math.floor(sample(a.id, s.day + 29) * 5));
      attend(a, 6, a.out);
      attend(
        a,
        7,
        a.gather,
        sample(a.id, s.day + 300) < p.outreach / 100 ? 0 : a.belief + 1,
      );
    }
    for (let i = 0; i < h.members.length; i++)
      for (let j = 0; j < i; j++)
        if (r() < p.householdContacts / 100)
          pair(h.members[i], h.members[j], 1, h.members[i].home);
  }
  for (const { list, where, block } of places.values()) {
    const n = list.length;
    if (n < 2) continue;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    const degree = Math.min(n - 1, p.dayContacts);
    for (let i = 0; i < n; i++) {
      for (let j = 1; j <= Math.floor(degree / 2); j++)
        pair(list[i], list[(i + j) % n], where, block);
      if (degree % 2 && i < Math.floor(n / 2))
        pair(list[i], list[i + Math.floor(n / 2)], where, block);
    }
  }
  if (startWave && s.enabled) {
    const candidates = residents.filter(
      (a) => !a.caseDay && !a.immunity && !pending.has(a),
    );
    for (let i = 0; i < v.wave && candidates.length; i++) {
      const j = Math.floor(r() * candidates.length),
        a = candidates[j];
      candidates[j] = candidates.at(-1);
      candidates.pop();
      pending.set(a, [0, 0, a.home]);
    }
  }
  const recent = [];
  for (const a of residents) {
    const source = pending.get(a);
    const infected = a.caseDay > 0;
    progress(a, v, source ? 1 : 0, r, report);
    if (!infected && a.caseDay) {
      const [id, where, block] = source;
      a.source = id;
      a.where = where;
      a.since = s.day;
      if (id) report.transmissions++;
      else report.seeds++;
      if (recent.length < 100)
        recent.push({ id: a.id, source: id, where, day: s.day, block });
    }
  }
  s.chain = recent.concat(s.chain).slice(0, 100);
}
