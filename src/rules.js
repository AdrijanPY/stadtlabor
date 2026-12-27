// Field format: key, German label, minimum, maximum, increment, default, unit
export const tuning = {
  start: [
    ["initial", "Haushalte", 100, 18000, 100, 8100, ""],
    ["money", "Startkapital", -50, 200, 0.01, 12.84, " Mio. €"],
    ["seed", "Zufallsstart", 1, 99999, 1, 4891, ""],
    ["lowShare", "Gewicht niedriger Löhne", 0, 300, 5, 100, "%"],
    ["highShare", "Gewicht hoher Löhne", 0, 300, 5, 100, "%"],
    ["reserves", "Anfängliche Rücklagen", 0, 400, 5, 100, "%"],
    ["occupants", "Max. Haushaltsgröße", 1, 7, 1, 4, ""],
    ["minAge", "Mindestalter der Bezugsperson", 18, 60, 1, 18, " Jahre"],
    ["unemployed", "Anfangs arbeitslos", 0, 100, 1, 6, "%"],
    ["warmup", "Vorlauf", 1, 60, 1, 16, " Tage"],
  ],
  work: [
    ["lowWage", "Niedriger Grundlohn", 300, 5000, 50, 1800, " €"],
    ["mediumWage", "Mittlerer Grundlohn", 600, 8000, 10, 3180, " €"],
    ["highWage", "Hoher Grundlohn", 1500, 20000, 50, 6050, " €"],
    ["retire", "Rentenalter", 50, 80, 1, 67, " Jahre"],
    ["pension", "Rentenniveau", 0, 100, 1, 59, "%"],
    ["layoff", "Tägliche Fluktuation", 0, 5, 0.05, 0.2, "%"],
    ["hire", "Einstellungschance", 0, 40, 0.2, 4.4, "%"],
    ["promote", "Sozialer Aufstieg", 0, 500, 10, 100, "%"],
    ["relocation", "Umzugsbereitschaft", 0, 400, 10, 100, "%"],
    ["police", "Öffentliche Sicherheit", 0, 200, 5, 100, "%"],
  ],
  households: [
    ["basic", "Grundbedarf je Haushalt", 0, 1500, 10, 260, " €"],
    ["personal", "Bedarf je Person", 0, 1000, 5, 165, " €"],
    ["spend", "Konsum aus Überschüssen", 0, 100, 1, 48, "%"],
    ["limit", "Grenze für Mietzuschuss", 0, 7000, 50, 2300, " €"],
    ["salesTax", "Umsatzsteuer", 0, 50, 1, 14, "%"],
    ["publicCost", "Grundversorgung pro Kopf / Tag", 0, 40, 0.1, 7.1, " €"],
    ["energy", "Energiepreise", 10, 400, 5, 100, "%"],
    ["trade", "Exportnachfrage", 0, 300, 5, 100, "%"],
    ["imports", "Importpreise", 20, 300, 5, 100, "%"],
    ["priceSpeed", "Preisanpassung", 0, 500, 5, 100, "%"],
  ],
  buildings: [
    ["buildPrice", "Umbaukosten", 0, 2000000, 5000, 250000, " €"],
    ["homes", "Wohnungen je Wohnblock", 1, 800, 1, 305, ""],
    ["villaHomes", "Wohnungen je Villenblock", 1, 400, 1, 108, ""],
    ["shopHomes", "Wohnungen je Ladenblock", 0, 400, 1, 155, ""],
    ["towerHomes", "Wohnungen je Büroblock", 0, 400, 1, 115, ""],
    ["towerJobs", "Bürostellen je Block", 0, 1500, 5, 430, ""],
    ["shopJobs", "Stellen im Handel je Block", 0, 500, 1, 176, ""],
    ["clinicJobs", "Stellen je Klinik", 0, 500, 1, 108, ""],
    ["schoolJobs", "Stellen je Schule", 0, 300, 1, 58, ""],
    ["parkJobs", "Stellen je Park", 0, 100, 1, 12, ""],
    ["beds", "Betten je Klinik", 0, 200, 1, 13, ""],
  ],
  roads: [
    ["busCapacity", "Plätze pro Bus", 1, 200, 1, 75, ""],
    ["taxiCapacity", "Fahrten pro Taxi", 1, 40, 1, 7, ""],
    ["capacity", "Kapazität des Straßennetzes", 1000, 50000, 100, 11800, ""],
    ["carCost", "Autokosten pro Monat", 0, 1000, 10, 170, " €"],
    ["busCost", "Kosten pro Bus / Tag", 0, 500, 5, 140, " €"],
    ["emission", "Verkehrsemissionen", 0, 250, 5, 100, "%"],
    ["greenFactor", "Luftwirkung von Parks", 0, 300, 5, 100, "%"],
  ],
  neighborhood: [
    "Westend",
    "Altstadt",
    "Zentrum",
    "Südpark",
    "Hafenviertel",
    "Ostufer",
  ].map((name, i) => [
    "district" + i,
    name + " · Miete",
    10,
    300,
    1,
    [81, 94, 128, 108, 92, 121][i],
    "%",
  ]),
  scenarios: [
    ["crisisDays", "Dauer der Krise", 1, 365, 1, 30, " Tage"],
    ["jobLoss", "Stellenverlust in der Krise", 0, 95, 1, 27, "%"],
    ["funds", "Finanzhilfe", -50, 100, 0.5, 5, " Mio. €"],
    ["clockRate", "Sekunden pro Spieltag", 5, 240, 1, 37, " s"],
    ["days", "Tage überspringen", 1, 365, 1, 1, ""],
  ],
};
export const virusFields = [
  ["wave", "Betroffene Haushalte zum Start", 0, 60, 0.5, 12.5, "%"],
  ["intensity", "Spielstärke", 0, 200, 5, 100, "%"],
  ["wageLoss", "Lohnausfall", 0, 100, 1, 25, "%"],
  ["shoppingLoss", "Konsumrückgang", 0, 100, 1, 38, "%"],
  ["moodLoss", "Zufriedenheitsverlust", 0, 90, 1, 23, " Punkte"],
  ["hospital", "Klinikbedarf", 0, 100, 1, 13, "%"],
];
export const defaultValues = (rows) =>
  Object.fromEntries(rows.map(([k, , , , , v]) => [k, v]));
export const newProfile = (name = "Stadtfieber") => ({
  name,
  ...defaultValues(virusFields),
});
export const validProfile = (v) =>
  typeof v?.name === "string" &&
  /^[\p{L}\p{N} ._-]{1,32}$/u.test(v.name) &&
  v.name.trim() &&
  virusFields.every(
    ([k, , lo, hi]) => Number.isFinite(v[k]) && v[k] >= lo && v[k] <= hi,
  );
