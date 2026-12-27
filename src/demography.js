import { sample } from "./community.js";
export const causes = ["Natürlich", "Virus", "Gewaltdelikt"];
export const mortalityRules = [
  ["under40", "Unter 40 Jahren", 0, 20, 0.01, 0.07, "%"],
  ["under65", "40 bis 64 Jahre", 0, 30, 0.01, 0.45, "%"],
  ["under80", "65 bis 79 Jahre", 0, 60, 0.01, 2.2, "%"],
  ["over80", "Ab 80 Jahren", 0, 100, 0.1, 8, "%"],
  ["fatalViolence", "Tödliche Gewaltdelikte", 0, 100, 0.1, 1.5, "%"],
  ["grief", "Trauer im Haushalt", 0, 60, 1, 18, " Punkte"],
];
export const demographicStats = {
  naturalDeaths: 0,
  violentDeaths: 0,
  virusDeaths: 0,
  naturalTotal: 0,
  violentTotal: 0,
  virusTotal: 0,
  averageAge: 0,
  over65: 0,
};
export function initialAge(h, i) {
  if (i === 0) return h.age;
  if (i === 1)
    return Math.max(18, h.age + Math.floor(sample(h.id, 76) * 13) - 6);
  return Math.floor(sample(h.id * 10 + i, 87) * 18);
}
// Daily probabilities are derived from the chosen annual game probabilities.
export function mortality(s, report, random) {
  const p = s.policy;
  const rates = [p.under40, p.under65, p.under80, p.over80].map(
    (n) => 1 - Math.pow(1 - n / 100, 1 / 365),
  );
  const byDistrict = Array.from({ length: 6 }, () => []);
  for (const h of s.people)
    for (const a of h.members) {
      if (h.birthday === s.day % 365) a.age++;
      if (a.dead) {
        a.cause = 1;
        continue;
      }
      const rate = rates[a.age < 40 ? 0 : a.age < 65 ? 1 : a.age < 80 ? 2 : 3];
      if (random() < rate) {
        a.dead = true;
        a.cause = 0;
      } else byDistrict[h.d].push(a);
    }
  // Fatal incidents are a subset of today's assaults. Each victim can be selected only once.
  for (const e of s.blotter) {
    if (e.day !== s.day) break;
    if (e.type !== 3 || random() >= p.fatalViolence / 100) continue;
    const pool = byDistrict[e.d];
    if (!pool.length) continue;
    const i = Math.floor(random() * pool.length),
      victim = pool[i];
    pool[i] = pool.at(-1);
    pool.pop();
    victim.dead = true;
    victim.cause = 2;
    e.type = 4;
    e.victim = victim.id;
  }
  report.virusDeaths = report.deaths;
  report.naturalDeaths = report.violentDeaths = 0;
  s.people = s.people.filter((h) => {
    const previous = h.members[0];
    for (const a of h.members)
      if (a.dead) {
        if (a.cause === 0) report.naturalDeaths++;
        if (a.cause === 2) report.violentDeaths++;
        s.losses.unshift({
          id: a.id,
          day: s.day,
          age: a.age,
          d: h.d,
          cause: a.cause,
        });
      }
    if (h.members.some((a) => a.dead)) {
      h.members = h.members.filter((a) => !a.dead);
      h.happy = Math.max(0, h.happy - p.grief);
    }
    h.size = h.members.length;
    if (!h.size) return false;
    if (previous.dead) {
      h.members.sort((a, b) => b.age - a.age);
      h.employed = false;
    }
    h.age = h.members[0].age;
    return true;
  });
  s.losses.length = Math.min(s.losses.length, 100);
  report.deaths =
    report.naturalDeaths + report.violentDeaths + report.virusDeaths;
  report.totalDeaths = (s.metrics?.totalDeaths || 0) + report.deaths;
  for (const key of ["natural", "violent", "virus"])
    report[key + "Total"] =
      (s.metrics?.[key + "Total"] || 0) + report[key + "Deaths"];
}
