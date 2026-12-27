import { symptoms } from "./rules.js";

// One fictional case slot per household. The infection day is day 1.
export const endDay = (v) =>
  Math.max(
    v.incubation + v.duration,
    v.spreadDays ? v.delay + v.spreadDays - 1 : 0,
  );
export const contagious = (day, v) =>
  day >= v.delay && day < v.delay + v.spreadDays;
export const ill = (day, v) =>
  day > v.incubation && day <= v.incubation + v.duration;
export const symptomList = (v) =>
  symptoms.filter(([key]) => v[key] > 0).map(([, name]) => name);
export const stages = { incubating: 0, infectious: 0, ill: 0, protected: 0 };
export const daily = { newCases: 0, recovered: 0, deaths: 0, totalDeaths: 0 };
export function burden(v) {
  const points = symptoms.reduce((sum, [key]) => sum + v[key], 0);
  return (v.severity / 100) * (0.65 + Math.min(0.35, points * 0.035));
}

// Separate transmission from economic disruption. Only yesterday's contagious
// households contribute to today's contacts, regardless of iteration order.
export function progress(h, v, chance, random, report) {
  if (h.sick) {
    h.caseDay++;
    if (h.caseDay > v.incubation + v.duration && !h.resolved) {
      h.resolved = 1;
      if (random() < v.mortality / 100) {
        report.deaths++;
        report.totalDeaths++;
        h.size--;
        h.sick = 0;
        h.caseDay = 0;
        h.resolved = 0;
        h.immunity = 0;
        return;
      }
    }
    if (h.caseDay > endDay(v)) {
      report.recovered++;
      h.sick = 0;
      h.caseDay = 0;
      h.resolved = 0;
      h.immunity = v.protection ? v.protectionDays : 0;
    }
    return;
  }
  const protection = h.immunity > 0 ? v.protection / 100 : 0;
  if (h.immunity > 0) h.immunity--;
  if (random() < chance * (1 - protection)) {
    h.sick = 1;
    h.caseDay = 1;
    h.immunity = 0;
    h.resolved = 0;
    report.newCases++;
  }
}
