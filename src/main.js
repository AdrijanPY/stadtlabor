import {
  endDay,
  contagious,
  ill,
  symptomList,
  stages,
  daily,
} from "./health.js";
import {
  phases,
  impacts,
  symptoms,
  preset,
  upgradeProfile,
  validProfile,
  newProfile,
} from "./rules.js";
import { wave } from "./sim.js";
import "./style.css";
import {
  Users,
  Wallet,
  Smile,
  HeartPulse,
  BusFront,
  Settings,
  Save,
  ChartNoAxesCombined,
  SlidersHorizontal,
  Trees,
  Building2,
  Layers,
  Plus,
  Minus,
  Play,
  Pause,
  Sun,
  ChevronRight,
  ChevronDown,
  Bell,
  RotateCw,
  Scan,
  Landmark,
  BriefcaseBusiness,
  Anchor,
  House,
  TreePine,
  X,
  Store,
  Info,
  Map,
  GraduationCap,
  Clock,
  Download,
  Upload,
  RotateCcw,
  Eye,
  Camera,
  FlaskConical,
  TriangleAlert,
  Coins,
  ChartColumn,
  TrendingUp,
  TrendingDown,
  MapPin,
  Moon,
  Check,
  Hospital,
  Menu,
  Virus,
} from "lucide";
import { create, step, settings, districts, log, zones, classes } from "./sim";
import { city } from "./city";
const $ = (s) => document.querySelector(s);
const icons = {
  users: Users,
  wallet: Wallet,
  happy: Smile,
  health: HeartPulse,
  bus: BusFront,
  settings: Settings,
  save: Save,
  chart: ChartNoAxesCombined,
  sliders: SlidersHorizontal,
  nature: Trees,
  tower: Building2,
  layers: Layers,
  plus: Plus,
  minus: Minus,
  play: Play,
  pause: Pause,
  sun: Sun,
  next: ChevronRight,
  down: ChevronDown,
  bell: Bell,
  rotate: RotateCw,
  home: Scan,
  land: Landmark,
  work: BriefcaseBusiness,
  anchor: Anchor,
  housing: House,
  villa: House,
  park: TreePine,
  x: X,
  shop: Store,
  info: Info,
  map: Map,
  school: GraduationCap,
  clock: Clock,
  download: Download,
  upload: Upload,
  reset: RotateCcw,
  eye: Eye,
  tilt: Camera,
  lab: FlaskConical,
  warn: TriangleAlert,
  coins: Coins,
  stats: ChartColumn,
  up: TrendingUp,
  fall: TrendingDown,
  pin: MapPin,
  moon: Moon,
  check: Check,
  clinic: Hospital,
  menu: Menu,
  virus: Virus,
};
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
    name
  ]
    .map(
      ([tag, a]) =>
        "<" +
        tag +
        " " +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("")}</svg>`;
const btn = (action, name, label, cl = "") =>
  `<button class="${cl}" data-do="${action}" title="${label}" aria-label="${label}">${icon(name, 21)}</button>`;
const action = (id, ic, text, cl = "") =>
  `<button class="action ${cl}" data-do="${id}">${icon(ic, 18)}${text}</button>`;
const int = (n) => Math.round(n).toLocaleString("de-DE");
const num = (n, d = 1) =>
  n.toLocaleString("de-DE", { maximumFractionDigits: d });
const euro = (v) =>
  Math.abs(v) >= 1e6 ? num(v / 1e6, 2) + " Mio. €" : int(v) + " €";
const pct = (v) => num(v) + " %";
const date = (day) =>
  new Date(Date.UTC(2026, 4, day)).toLocaleDateString("de-DE", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const time = (hour) =>
  ("0" + Math.floor(hour)).slice(-2) +
  ":" +
  ("0" + Math.floor((hour % 1) * 60)).slice(-2);
const menus = {
  overview: ["map", "Stadtübersicht"],
  society: ["users", "Gesellschaft"],
  economy: ["land", "Wirtschaft"],
  health: ["health", "Gesundheit"],
  traffic: ["bus", "Verkehr"],
  nature: ["nature", "Umwelt"],
  stats: ["stats", "Statistiken"],
  sandbox: ["sliders", "Sandbox"],
};
const tabs = {
  start: ["play", "Startbedingungen"],
  work: ["work", "Arbeitswelt & Soziales"],
  households: ["coins", "Haushalte & Handel"],
  buildings: ["tower", "Gebäudekapazitäten"],
  neighborhood: ["pin", "Viertelmieten"],
  roads: ["bus", "Verkehr & Emissionen"],
  scenarios: ["clock", "Zeit & Ereignisse"],
};
const more = {
  ...tabs,
  viruses: ["virus", "Virusprofile"],
  editor: ["sliders", "Virus bearbeiten"],
  family: ["users", "Haushalt"],
  settings: ["settings", "Einstellungen"],
  save: ["save", "Spielstand"],
  events: ["bell", "Ereignisse"],
  layers: ["layers", "Kartenebenen"],
  district: ["pin", "Stadtviertel"],
  block: ["tower", "Grundstück"],
};
const fields = {
  belong: ["Soziale Teilhabe", pct],
  pop: ["Einwohner", int],
  cash: ["Stadtkasse", euro],
  happy: ["Zufriedenheit", pct],
  sick: ["Infizierte", int],
  newCases: ["Neue Fälle", int],
  incubating: ["In Inkubation", int],
  infectious: ["Ansteckend", int],
  ill: ["Erkrankt", int],
  protected: ["Mit Immunschutz", int],
  recovered: ["Heute genesen", int],
  deaths: ["Todesfälle heute", int],
  totalDeaths: ["Todesfälle gesamt", int],
  income: ["Netto je Haushalt", euro],
  rent: ["Ø Miete", euro],
  families: ["Haushalte", int],
  jobless: ["Arbeitslosigkeit", pct],
  poor: ["Budgetdefizit¹", pct],
  inequality: ["Einkommensverhältnis", (n) => num(n, 2) + " ×"],
  crime: ["Kriminalitätsindex", (n) => num(n) + "/100"],
  balance: ["Tagesbilanz", euro],
  revenue: ["Einnahmen / Tag", euro],
  expenses: ["Ausgaben / Tag", euro],
  consumption: ["Konsum / Tag", euro],
  jobs: ["Arbeitsplätze", int],
  homes: ["Wohnungen", int],
  prices: ["Preisindex", (n) => num(n, 2)],
  patients: ["Klinikbedarf", int],
  beds: ["Betten", int],
  traffic: ["Verkehrslast", pct],
  cars: ["Auto", pct],
  taxi: ["Taxi", pct],
  bike: ["Fahrrad", pct],
  bus: ["Bus", pct],
  air: ["Luftqualität", (n) => num(n) + "/100"],
  arrive: ["Zuzüge", int],
  leaving: ["Wegzüge", int],
};
const categories = {
  society: "income rent jobless poor belong inequality crime arrive leaving",
  economy: "cash balance revenue expenses consumption prices jobs homes",
  health:
    "sick newCases incubating infectious ill protected patients beds recovered deaths totalDeaths happy",
  traffic: "traffic cars bus taxi bike",
  nature: "air traffic happy",
};
const details = {
  society:
    "¹ Anteil der Menschen, deren Haushalt laufende Kosten nicht deckt. Teilhabe verbessert Jobchancen. Bildung fördert den Aufstieg in höhere Lohngruppen. Zuschüsse entlasten Haushalte mit geringem Einkommen.",
  economy:
    "Löhne, Konsum und Konjunktur steuern die Nachfrage nach Arbeit. Schulden verursachen Zinsen. Mieten und Löhne gelten pro Monat.",
  health:
    "Infizierte können schon vor den ersten Symptomen ansteckend sein. Die Gruppen überschneiden sich. Vorsorge und Homeoffice senken die Ansteckung im Spiel.",
  traffic:
    "Busangebot, Preise und Radwege beeinflussen die Verkehrsmittelwahl. Wege zu Fuß bilden den Rest. Die Fahrzeuge auf der Karte sind eine Stichprobe.",
  nature:
    "Parks, saubere Energie und weniger Autoverkehr verbessern die Luft. Eine höhere Luftqualität steigert die Zufriedenheit.",
};
const headline = [
  ["pop", "users", "blue", "society"],
  ["cash", "wallet", "mint", "economy"],
  ["happy", "happy", "orange", "society"],
  ["sick", "virus", "red", "health"],
];
const layerNames = {
  normal: "Stadtansicht",
  income: "Einkommen",
  happy: "Zufriedenheit",
  sick: "Infektionsanteil",
};
const storage = "stadtlabor.v1";
let draft,
  editing = -1,
  household,
  s = create(),
  speed = 1,
  paused = false,
  view = "",
  selected = null,
  area = 0,
  layer = "normal",
  metric = "pop",
  labels = true,
  traffic = true,
  expanded = true,
  timer,
  confirm = "",
  motion = 0;
const side = $("aside");
let map;
try {
  map = city($("#world"), (b) => {
    if (b) {
      selected = b;
      area = b.d;
      show("block");
    } else show("");
  });
  map.rebuild(s);
} catch (err) {
  console.error(err);
  $("#world").innerHTML =
    '<p class="error">WebGL 2 ist nicht verfügbar. Aktiviere die Hardwarebeschleunigung für die 3D-Stadt. Die Simulation und ihre Menüs bleiben nutzbar.</p>';
}
function toast(str) {
  const t = $("#toast");
  t.textContent = str;
  t.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (t.hidden = true), 3200);
}
function header() {
  $("header").innerHTML =
    `<button data-do="overview" id="brand"><img src="./logo.svg" alt="">Stadtlabor</button>
 <div class="headstats">${headline.map(([key, ic, c, id]) => `<button data-do="${id}"><span class="badge ${c}">${icon(ic, 21)}</span><span class="kpi">${fields[key][0]}<b id="h-${key}"></b></span></button>`).join("")}</div>
 <div class="tools">${btn("save", "save", "Spielstand")}${btn("settings", "settings", "Einstellungen")}</div>`;
  $("nav").innerHTML = Object.entries(menus)
    .map(
      ([k, [ic, t]], i) =>
        ([1, 6].includes(i) ? "<i></i>" : "") +
        `<button data-do="${k}" aria-label="${t}">${icon(ic, 22)}<span>${t}</span></button>`,
    )
    .join("");
  $("#map").innerHTML =
    `<button class="panel layer" data-do="layers">${icon("layers")}<span id="layerName">Ebenen</span>${icon("down", 15)}</button>
 <div class="panel camera">${btn("home", "home", "Kamera zurücksetzen")}${btn("rotate", "rotate", "Drehen")}${btn("zoomIn", "plus", "Vergrößern")}${btn("zoomOut", "minus", "Verkleinern")}</div>`;
  navigation();
  clock();
  refresh();
}
function navigation() {
  document
    .querySelectorAll("nav button")
    .forEach((b) =>
      b.classList.toggle("active", b.dataset.do === (view || "overview")),
    );
}
function clock() {
  $("#clock").innerHTML =
    `<div class="today"><span class="orange" id="weather"></span><div><b id="date"></b><small id="hour"></small></div></div><i></i>
 ${btn("toggle", paused ? "play" : "pause", paused ? "Starten" : "Pause", "toggle")}
 <div class="speeds">${[1, 2, 5, 10].map((n) => `<button class="${n === speed ? "chosen" : ""}" data-do="speed:${n}">${n}×</button>`).join("")}</div>`;
  tickClock();
}
function tickClock() {
  $("#date").textContent = date(s.day);
  $("#hour").textContent = time(s.hour) + " Uhr";
  const sky = s.hour >= 6 && s.hour < 20 ? "sun" : "moon";
  if ($("#weather").dataset.sky !== sky) {
    $("#weather").innerHTML = icon(sky, 23);
    $("#weather").dataset.sky = sky;
  }
}
function eventList(all) {
  return s.events
    .slice(0, all ? 80 : 3)
    .map(
      (e) =>
        `<div class="event"><span class="${e.color}">${icon(e.icon, 16)}</span><span>${e.msg}</span><small>${all ? date(e.day).slice(0, 7) + " " : ""}${time(e.hour)}</small></div>`,
    )
    .join("");
}
function events() {
  $("#events").innerHTML =
    `<button class="evTitle" data-do="collapse">${icon("bell", 17)} Ereignisse <span class="live"></span>${icon(expanded ? "down" : "next", 17)}</button><button class="evList" data-do="events">${eventList(false)}</button>`;
  $("#events").classList.toggle("collapsed", !expanded);
}
const markers = [
  [-40, 5, -6, "housing"],
  [-24, 9, 12, "land"],
  [-1, 14, -7, "tower"],
  [0, 4.2, 12, "park"],
  [24, 9, -12, "anchor"],
  [72, 16, 12, "work"],
];
function mark() {
  $("#labels").innerHTML = markers
    .map(
      (a, i) =>
        `<button class="marker" data-do="area:${i}">${icon(a[3], 15)}<span></span></button>`,
    )
    .join("");
}
function positions() {
  if (!map || !labels) return;
  const seen = [];
  document.querySelectorAll(".marker").forEach((el, i) => {
    const [x, y] = map.project(...markers[i]);
    const hide =
      x < 73 ||
      x > innerWidth - 73 ||
      y < (innerWidth < 761 ? 174 : 151) ||
      y > innerHeight - (innerWidth < 761 ? 170 : 100) ||
      seen.some((a) => Math.abs(a[0] - x) < 140 && Math.abs(a[1] - y) < 54);
    el.hidden = hide;
    if (!hide) {
      el.style.transform =
        "translate3d(" +
        Math.round(x - el.offsetWidth / 2) +
        "px," +
        Math.round(y - el.offsetHeight) +
        "px,0)";
      seen.push([x, y]);
    }
  });
}
function refresh() {
  headline.forEach(
    ([key]) => ($("#h-" + key).textContent = fields[key][1](s.metrics[key])),
  );
  document.querySelectorAll(".marker span").forEach((el, i) => {
    const v = s.local[i];
    el.textContent =
      districts[i] +
      (layer === "normal"
        ? ""
        : " · " +
          (layer === "sick"
            ? pct((v.sick * 100) / (v.pop || 1))
            : fields[layer][1](v[layer])));
  });
  events();
  tickClock();
  live();
}
function data(keys, m = s.metrics) {
  return (
    '<div class="grid">' +
    keys
      .split(" ")
      .map(
        (key) =>
          `<div>${fields[key][0]}<strong>${fields[key][1](m[key])}</strong></div>`,
      )
      .join("") +
    "</div>"
  );
}
function graph() {
  const v = s.history.map((m) => m[metric]),
    lo = Math.min(...v),
    hi = Math.max(...v);
  const pts = v
    .map((n, i) => [
      (i * 300) / Math.max(1, v.length - 1),
      95 - (86 * (n - lo)) / (hi - lo || 1),
    ])
    .map((a) => a.join(","))
    .join(" ");
  return `<div class="graph"><b>${fields[metric][1](v.at(-1))}</b><small>Letzte ${v.length} Tage</small><svg viewBox="0 0 300 105"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#53e8bb" stop-opacity=".36"/><stop offset="1" stop-color="#53e8bb" stop-opacity=".01"/></linearGradient></defs><polygon points="0,105 ${pts} 300,105" fill="url(#fill)"/><polyline points="${pts}" stroke="#55eaba" stroke-width="2" stroke-linejoin="round" fill="none"/></svg><small>Min. ${fields[metric][1](lo)} · Max. ${fields[metric][1](hi)}</small></div>`;
}
function live() {
  const box = $("#live");
  if (!box) return;
  let html = "";
  if (view === "family") {
    const h = household;
    if (!h || !s.people.includes(h)) {
      box.innerHTML = "<p>Der Haushalt ist fortgezogen.</p>";
      return;
    }
    const rows = [
      ["Viertel", districts[h.d]],
      ["Personen", h.size],
      ["Haushaltsvorstand", h.age + " Jahre"],
      [
        "Erwerbsstatus",
        h.age >= s.policy.retire
          ? "Rente"
          : h.employed
            ? "Beschäftigt"
            : "Arbeitssuche",
      ],
      ["Lohngruppe", classes[h.k]],
      ["Monatsnetto", euro(h.net)],
      ["Davon Sozialleistungen", euro(h.benefit)],
      ["Miete", euro(h.rent)],
      ["Monatlicher Überschuss", euro(h.surplus)],
      ["Rücklagen", euro(h.savings)],
      ["Zufriedenheit", pct(h.happy)],
      ["Teilhabe", pct(h.belong)],
      ["Infiziert", h.sick ? "Tag " + h.caseDay : "Nein"],
      [
        "Ansteckend",
        contagious(h.caseDay, s.profiles[s.active]) ? "Ja" : "Nein",
      ],
      [
        "Immunschutz",
        h.immunity
          ? h.immunity + " Tage · " + s.profiles[s.active].protection + " %"
          : "Keiner",
      ],
      ...(ill(h.caseDay, s.profiles[s.active])
        ? [
            [
              "Symptome",
              symptomList(s.profiles[s.active]).join(", ") || "Keine",
            ],
          ]
        : []),
    ];
    html =
      "<h3>Haushalt #" +
      h.id +
      "</h3>" +
      rows
        .map(
          ([k, v]) => '<div class="row">' + k + "<span>" + v + "</span></div>",
        )
        .join("");
  } else if (categories[view]) {
    html = data(categories[view]);
    if (view === "society")
      html +=
        '<h3>Einkommensgruppen</h3><div class="groups"><small>Gruppe</small><small>Personen</small><small>Ø Netto</small>' +
        s.groups
          .map(
            (g, i) =>
              "<b>" +
              classes[i] +
              "</b><span>" +
              int(g.pop) +
              "</span><span>" +
              euro(g.income) +
              "</span>",
          )
          .join("") +
        "</div>";
    if (view === "health" && s.metrics.patients > s.metrics.beds)
      html += '<p class="red">Die Kliniken sind überlastet.</p>';
    if (view === "economy" && s.crisis)
      html += '<p class="orange">Krise noch ' + s.crisis + " Tage</p>";
  } else if (view === "stats")
    html = graph() + data("pop cash sick happy income jobless traffic air");
  else if (view === "events") html = eventList(true);
  else if (view === "overview")
    html =
      data("pop happy cash sick traffic air") +
      "<h3>Stadtviertel</h3>" +
      districts
        .map(
          (d, i) =>
            `<button class="row" data-do="area:${i}">${d}<span>${int(s.local[i].pop)} Einwohner</span>${icon("next", 15)}</button>`,
        )
        .join("");
  else if (["district", "block"].includes(view))
    html = data("pop happy income rent sick jobless", s.local[area]);
  box.innerHTML = html;
}
function sliders(rows = settings[view], target = s.policy) {
  return rows
    .map(
      ([id, title, min, max, step, , unit]) =>
        `<label>${title}<span class="amount"><input aria-label="${title} als Zahl" data-number="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${target[id]}"><output id="out-${id}">${unit}</output></span><input aria-label="${title}" type="range" data-param="${id}" min="${min}" max="${max}" step="${step}" value="${target[id]}" style="--fill:${(100 * (target[id] - min)) / (max - min)}%"></label>`,
    )
    .join("");
}
const editorLabels = ["Verlauf", "Symptome", "Schutz", "Folgen"];
let editorPage = 0;
function timeline(v) {
  const days = endDay(v);
  const scale = (n) => (100 * n) / days + "%";
  const track = (label, start, length, c) =>
    `<div class="track"><small>${label}</small><span>${length ? "Tag " + (start + 1) + (length > 1 ? "–" + (start + length) : "") : "Aus"}</span><div><i style="margin-left:${scale(start)};width:${scale(length)};background:${c}"></i></div></div>`;
  return (
    track("Inkubation", 0, v.incubation, "#87bfff") +
    track("Erkrankt", v.incubation, v.duration, "#ffbf69") +
    track("Ansteckend", v.delay - 1, v.spreadDays, "#ff818c")
  );
}
function editorBody() {
  const tabBar =
    '<div class="virusTabs">' +
    editorLabels
      .map(
        (name, i) =>
          `<button data-do="tab:${i}" aria-pressed="${i === editorPage}" class="${i === editorPage ? "enabled" : ""}">${name}</button>`,
      )
      .join("") +
    "</div>";
  let section = "";
  if (editorPage === 0) {
    section =
      '<div id="timeline">' +
      timeline(draft) +
      "</div>" +
      sliders(phases.slice(0, 6), draft) +
      "<p>Tag 1 ist der Infektionstag. Die Ansteckungsstärke bestimmt die Weitergabe im Spiel. Die Schwere beeinflusst die Belastung der Erkrankten.</p>";
  } else if (editorPage === 1) {
    section =
      "<p>Wähle für jedes Symptom die Stärke. Je stärker die Beschwerden, desto höher die Belastung für den Haushalt.</p>" +
      symptoms
        .map(
          ([id, title]) =>
            `<div class="symptom"><b>${title}</b><div>${["Aus", "Leicht", "Mittel", "Stark"].map((level, i) => `<button aria-label="${title} ${level}" aria-pressed="${draft[id] === i}" class="${draft[id] === i ? "enabled" : ""}" data-do="symptom:${id}:${i}">${level}</button>`).join("")}</div></div>`,
        )
        .join("");
  } else if (editorPage === 2) {
    section =
      "<h3>Nach der Genesung</h3>" +
      sliders(phases.slice(7), draft) +
      "<p>Der Schutz beginnt nach dem letzten Krankheits- und Ansteckungstag. 100 % verhindern eine erneute Infektion während dieser Zeit. Danach endet der Schutz.</p><h3>Sterblichkeit</h3>" +
      sliders([phases[6]], draft) +
      "<p>Das Spiel entscheidet einmal am Ende der Krankheit über den Ausgang. Ein Todesfall verringert die Einwohnerzahl um eins.</p>";
  } else {
    section =
      sliders(impacts, draft) +
      "<p>Die Startquote gilt beim Auslösen einer Welle. Die anderen Werte sind Höchstwerte für schwere Verläufe. Alle Angaben sind fiktive Spielwerte.</p>";
  }
  return tabBar + section;
}
function profileCard(v, i) {
  const active = s.enabled && s.active === i;
  return `<div class="profile"><b>${v.name}</b><small class="${active ? "mint" : ""}">${active ? "Aktiv" : "Deaktiviert"}</small><p>Ansteckung ${v.infectivity} % · Schwere ${v.severity} %<br>${v.incubation} Tage Inkubation · ${v.duration} Tage krank</p><div>${active ? action("outbreak", "virus", "Welle starten", "enabled") : action("activate:" + i, "play", "Aktivieren")}${action("edit:" + i, "sliders", "Bearbeiten")}</div>${active ? action("disable", "pause", "Deaktivieren") : ""}</div>`;
}

function show(key) {
  confirm = "";
  view = key;
  side.hidden = !view;
  document.body.classList.toggle("open", !!view);
  map?.highlight(view === "block" ? selected : null);
  navigation();
  if (!key) {
    side.innerHTML = "";
    return;
  }
  const [ic, title] = menus[key] || more[key];
  let body = '<div id="live"></div>',
    name = title;
  if (key === "viruses") {
    body =
      "<p>" +
      (s.enabled
        ? "Ein Profil ist aktiv. Ein Wechsel ändert auch laufende Fälle. Beim Deaktivieren endet die Ausbreitung."
        : "Alle Viren sind deaktiviert. Aktiviere zuerst ein Profil und starte dann eine Welle. Laufende Fälle klingen weiter ab.") +
      "</p>" +
      action("newVirus", "plus", "Neues Virus erstellen", "enabled") +
      s.profiles.map(profileCard).join("") +
      action("health", "health", "Gesundheitsstatistik");
  } else if (key === "editor") {
    name = editing < 0 ? "Neues Virus" : "Virus bearbeiten";
    body =
      `<label class="virusTitle">Profilname<input type="text" id="virusName" maxlength="32" value="${draft.name}" autocomplete="off" /></label><div class="templates"><button data-do="preset:mild">Milde Erkältung</button><button data-do="preset:strong">Schwerer Verlauf</button></div><div id="virusBody">${editorBody()}</div>` +
      (editing >= 0 && s.profiles.length > 1
        ? action("removeVirus", "reset", "Profil löschen", "danger")
        : "");
  } else if (tabs[key]) {
    body =
      (key === "start"
        ? "<p>Ein Neustart übernimmt die aktuellen Regler und Virusprofile. Der Vorlauf lässt Haushalte, Preise und Kontostand bereits vor dem Spielstart reagieren.</p>"
        : key === "neighborhood"
          ? "<p>100 % entspricht der Basismiete. Das stadtweite Mietniveau und der örtliche Wohnungsmangel wirken zusätzlich.</p>"
          : "<p>Änderungen werden automatisch übernommen. Die Tagesbilanz wird beim nächsten Tageswechsel berechnet.</p>") +
      sliders() +
      (key === "start"
        ? action("restart", "play", "Mit diesen Werten neu starten", "enabled")
        : "") +
      action("defaults", "reset", "Bereich zurücksetzen") +
      action("sandbox", "next", "Zur Sandbox");
  } else if (key === "family") {
    body +=
      action("sample", "users", "Anderen Haushalt ansehen") +
      action("district", "pin", "Zur Viertelstatistik");
  } else if (categories[key]) {
    if (key === "health")
      body =
        action(
          "viruses",
          "virus",
          "Virusprofile · " +
            (s.enabled ? s.profiles[s.active].name : "Alle aus"),
          "enabled",
        ) + body;
    body +=
      (key === "society"
        ? action("randomFamily", "users", "Haushalt kennenlernen")
        : "") +
      "<p>" +
      details[key] +
      "</p><h3>Regler</h3>" +
      sliders() +
      "<p>Änderungen wirken ab dem nächsten Tag.</p>" +
      action("defaults", "reset", "Bereich zurücksetzen");
  } else if (key === "stats") {
    body =
      `<select aria-label="Kennzahl" id="metric">${Object.entries(fields)
        .map(
          ([id, [text]]) =>
            `<option value="${id}" ${metric === id ? "selected" : ""}>${text}</option>`,
        )
        .join("")}</select>` +
      body +
      action("csv", "download", "Zeitreihen als CSV");
  } else if (key === "overview") {
    body +=
      "<p>Wähle einen Block auf der Karte aus, um seine Nutzung zu ändern. Ziehen verschiebt die Karte. Mit Mausrad oder zwei Fingern zoomst du.</p>" +
      action("sandbox", "sliders", "Sandbox öffnen");
  } else if (key === "district" || key === "block") {
    name = key === "block" ? zones[selected.type] : districts[area];
    body =
      "<h3>" +
      districts[area] +
      " · Viertelstatistik</h3>" +
      body +
      action("sample", "users", "Haushalt kennenlernen");
    if (key === "block")
      body +=
        "<h3>Block umbauen</h3><p>Der Umbau kostet " +
        euro(s.policy.buildPrice) +
        ". Neue Kapazitäten gelten ab dem nächsten Tag.</p>" +
        Object.entries(zones)
          .map(([id, n]) =>
            action("build:" + id, id, n, id === selected.type ? "enabled" : ""),
          )
          .join("");
    else
      body +=
        "<h3>Nutzung</h3>" +
        Object.entries(zones)
          .map(
            ([id, n]) =>
              `<div class="row">${icon(id, 17)}${n}<span>${s.blocks.filter((b) => b.d === area && b.type === id).length} Blöcke</span></div>`,
          )
          .join("");
  } else if (key === "layers") {
    body =
      Object.entries(layerNames)
        .map(([id, n]) =>
          action(
            "layer:" + id,
            layer === id ? "check" : "layers",
            n,
            layer === id ? "enabled" : "",
          ),
        )
        .join("") +
      (layer === "normal"
        ? ""
        : `<div class="legend ${layer === "sick" ? "reverse" : ""}"></div><p>Links niedrige, rechts hohe Werte. Die Farben zeigen Mittelwerte pro Viertel.</p>`) +
      action(
        "labels",
        "pin",
        labels ? "Beschriftungen ausblenden" : "Beschriftungen einblenden",
      );
  } else if (key === "sandbox") {
    body =
      action("viruses", "virus", "Eigene Viren & Profile", "enabled") +
      action("start", "play", "Startbedingungen") +
      action("scenarios", "clock", "Zeit & Ereignisse") +
      "<h3>Eingriffe</h3>" +
      (s.enabled
        ? action("outbreak", "virus", "Infektionswelle auslösen")
        : action("viruses", "virus", "Viren deaktiviert · Profil wählen")) +
      action("crisis", "fall", s.policy.crisisDays + " Tage Wirtschaftskrise") +
      action("fund", "wallet", num(s.policy.funds) + " Mio. € Finanzhilfe") +
      action(
        "nextday",
        "clock",
        s.policy.days === 1
          ? "Einen Tag simulieren"
          : s.policy.days + " Tage simulieren",
      ) +
      "<h3>Erweiterte Regeln</h3>" +
      Object.keys(tabs)
        .filter((id) => !["start", "scenarios"].includes(id))
        .map((id) => action(id, ...tabs[id]))
        .join("") +
      "<h3>Grundregeln</h3>" +
      Object.keys(categories)
        .map((id) => action(id, ...menus[id]))
        .join("") +
      action("save", "save", "Spielstand & Regelsätze") +
      action("reset", "reset", "Alles auf Werkseinstellungen", "danger");
  } else if (key === "settings") {
    body =
      "<h3>Ansicht</h3>" +
      action(
        "labels",
        "pin",
        labels ? "Beschriftungen ausblenden" : "Beschriftungen einblenden",
      ) +
      action(
        "movement",
        "eye",
        traffic ? "Verkehr ausblenden" : "Verkehr einblenden",
      ) +
      action("tilt", "tilt", "Kameraneigung wechseln") +
      action("home", "home", "Kamera zurücksetzen") +
      "<h3>Steuerung</h3><p>Ziehen zum Verschieben, Mausrad oder zwei Finger zum Zoomen. Rechts ziehen zum Drehen und Neigen. Die Leertaste pausiert die Simulation. Esc schließt das Menü.</p>" +
      action("save", "save", "Spielstand verwalten") +
      action("reset", "reset", "Neue Simulation", "danger");
  } else if (key === "save") {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storage));
    } catch {}
    body =
      "<p>Dein Spielstand wird auf diesem Gerät im Browser gespeichert. Beim Speichern wird ein älterer Stand ersetzt.</p>" +
      action("store", "save", "Jetzt speichern") +
      (saved
        ? action(
            "load",
            "upload",
            "Laden · " + date(saved.day) + " · " + time(saved.hour),
          )
        : "") +
      "<h3>Spielstand als Datei</h3>" +
      action("export", "download", "JSON herunterladen") +
      action("import", "upload", "JSON laden") +
      '<input type="file" hidden accept=".json" id="file"><h3>Regelsätze</h3><p>Übertrage nur Regler und Virusprofile auf eine andere Stadt. Die Bevölkerung und der bisherige Verlauf bleiben erhalten.</p>' +
      action("rulesExport", "download", "Regelsatz exportieren") +
      action("rulesImport", "upload", "Regelsatz anwenden") +
      '<input type="file" hidden accept=".json" id="preset">';
  }
  side.innerHTML = `<div class="title">${icon(ic, 21)}<h2>${name}</h2>${btn("close", "x", "Schließen")}</div><div class="scroll">${body}</div>`;
  if (key === "editor")
    side.insertAdjacentHTML(
      "beforeend",
      '<div class="editorActions">' +
        action("viruses", "x", "Abbrechen") +
        action("applyVirus", "check", "Speichern", "enabled") +
        "</div>",
    );
  live();
}
function download(name, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2500);
}
function validRules({ policy, profiles, active }) {
  return (
    Array.isArray(profiles) &&
    Number.isInteger(active) &&
    profiles[active] &&
    profiles.every(validProfile) &&
    Object.values(settings)
      .flat()
      .every(
        ([id, , min, max, step]) =>
          Number.isFinite(policy[id]) &&
          policy[id] >= min &&
          policy[id] <= max &&
          Math.abs(
            (policy[id] - min) / step - Math.round((policy[id] - min) / step),
          ) < 1e-6,
      )
  );
}
function load(next) {
  // Imported files may contain arbitrary HTML. Only accept the data schema from a saved simulation.
  const sample = create();
  if (next.enabled === undefined) {
    next.enabled = true;
    next.profiles = next.profiles.map(upgradeProfile);
    for (const h of next.people)
      Object.assign(h, { caseDay: h.sick ? 1 : 0, immunity: 0, resolved: 0 });
    for (const row of [
      ...next.groups,
      ...next.local,
      next.metrics,
      ...next.history,
    ])
      Object.assign(row, stages, daily);
  }
  function validate(obj, pattern) {
    if (typeof pattern === "number")
      return Number.isFinite(obj) && Math.abs(obj) < 1e15;
    if (typeof pattern !== "object") return typeof pattern === typeof obj;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(pattern))
      return (
        Array.isArray(obj) && obj.every((item) => validate(item, pattern[0]))
      );
    return Object.keys(pattern).every((key) =>
      validate(obj[key], pattern[key]),
    );
  }
  if (
    !validate(next, sample) ||
    !validRules(next) ||
    next.local.length !== 6 ||
    next.groups.length !== 3 ||
    next.blocks.length !== sample.blocks.length ||
    next.history.length < 1 ||
    next.people.length > 60000 ||
    next.blocks.some(
      (b, i) =>
        !Object.hasOwn(zones, b.type) ||
        ["x", "z", "d"].some((k) => b[k] !== sample.blocks[i][k]),
    ) ||
    next.people.some((h) => !districts[h.d] || !classes[h.k]) ||
    next.events.some(
      (e) =>
        !Object.hasOwn(icons, e.icon) ||
        !/^[a-z]+$/.test(e.color) ||
        /[<>]/.test(e.msg),
    )
  )
    throw Error("Datei ungültig");
  s = next;
  paused = true;
  speed = 1;
  map?.rebuild(s);
  clock();
  show("");
  refresh();
  toast("Simulation geladen · pausiert");
}
function nextDay() {
  step(s);
  if (layer !== "normal") map?.overlay(layer);
  refresh();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const [id, arg] = b.dataset.do.split(":");
  if (Object.hasOwn(menus, id) || Object.hasOwn(more, id))
    return show(view === id ? "" : id);
  if (["reset", "load", "build", "restart", "removeVirus"].includes(id)) {
    if (id === "build" && selected.type === arg) return;
    if (confirm !== b.dataset.do) {
      if (confirm) {
        const pos = $(".scroll").scrollTop;
        show(view);
        $(".scroll").scrollTop = pos;
      }
      confirm = b.dataset.do;
      const target = [...side.querySelectorAll("button")].find(
        (el) => el.dataset.do === confirm,
      );
      target.textContent =
        id === "removeVirus"
          ? "Löschen bestätigen"
          : id === "reset" || id === "restart"
            ? "Wirklich neu starten?"
            : id === "load"
              ? "Aktuelle Simulation ersetzen?"
              : "Umbau bestätigen · " + zones[arg];
      target.classList.add("danger");
      return;
    }
  }
  switch (id) {
    case "restart":
      load(
        create(s.policy.seed, s.policy, structuredClone(s.profiles), s.active),
      );
      map?.control("home");
      toast("Neue Stadt gestartet · pausiert");
      break;
    case "tab":
      editorPage = +arg;
      $("#virusBody").innerHTML = editorBody();
      $(".scroll").scrollTop = 0;
      break;
    case "preset":
      draft = preset(arg, draft.name);
      editorPage = 0;
      $("#virusBody").innerHTML = editorBody();
      toast("Vorlage übernommen");
      break;
    case "symptom":
      draft[arg] = Number(b.dataset.do.split(":")[2]);
      for (const child of b.parentElement.children) {
        child.classList.toggle("enabled", child === b);
        child.setAttribute("aria-pressed", child === b);
      }
      break;
    case "disable":
      s.enabled = false;
      log(s, "Viren deaktiviert", "health");
      show("viruses");
      refresh();
      break;
    case "newVirus":
    case "edit":
      editorPage = 0;
      editing = id === "newVirus" ? -1 : +arg;
      draft =
        editing < 0
          ? newProfile("Profil " + (s.profiles.length + 1))
          : { ...s.profiles[editing] };
      show("editor");
      break;
    case "applyVirus":
      draft.name = $("#virusName").value.trim();
      if (!validProfile(draft)) {
        toast("Bitte Buchstaben, Zahlen, Leerzeichen oder ._- verwenden");
        break;
      }
      if (
        s.profiles.some(
          (v, i) =>
            i !== editing && v.name.toLowerCase() === draft.name.toLowerCase(),
        )
      ) {
        toast("Name bereits vergeben");
        break;
      }
      if (editing < 0) editing = s.profiles.length;
      s.profiles[editing] = draft;
      log(s, draft.name + " gespeichert", "virus", "blue");
      show("viruses");
      refresh();
      toast("Virusprofil gespeichert");
      break;
    case "activate":
      s.enabled = true;
      s.active = +arg;
      log(s, s.profiles[s.active].name + " aktiviert", "virus", "red");
      show("viruses");
      refresh();
      break;
    case "removeVirus":
      if (s.active === editing) s.enabled = false;
      s.profiles.splice(editing, 1);
      if (s.active >= editing) s.active = Math.max(0, s.active - 1);
      show("viruses");
      break;
    case "randomFamily":
    case "sample": {
      const pool =
        id === "sample" ? s.people.filter((h) => h.d === area) : s.people;
      if (!pool.length) {
        toast("Hier wohnt niemand");
        break;
      }
      household = pool[Math.floor(Math.random() * pool.length)];
      area = household.d;
      show("family");
      break;
    }
    case "area":
      area = Number(arg);
      show("district");
      break;
    case "close":
      show("");
      break;
    case "speed":
      speed = +arg;
      paused = false;
      clock();
      break;
    case "toggle":
      paused = !paused;
      clock();
      break;
    case "collapse":
      if (innerWidth <= 1100 || innerHeight <= 700) show("events");
      else {
        expanded = !expanded;
        events();
      }
      break;
    case "rotate":
    case "home":
    case "tilt":
      map?.control(id);
      break;
    case "zoomIn":
    case "zoomOut":
      map?.control("zoom", id === "zoomIn" ? 1.24 : 1 / 1.24);
      break;
    case "labels":
      labels = !labels;
      $("#labels").hidden = !labels;
      show(view);
      break;
    case "movement":
      traffic = !traffic;
      show(view);
      break;
    case "defaults":
      settings[view].forEach(([k, , , , , v]) => (s.policy[k] = v));
      show(view);
      break;
    case "layer":
      layer = arg;
      map?.overlay(arg);
      $("#layerName").textContent =
        arg === "normal" ? "Ebenen" : layerNames[arg];
      show(view);
      refresh();
      break;
    case "build":
      selected.type = arg;
      s.cash -= s.policy.buildPrice;
      s.metrics.cash = s.cash;
      log(s, "Neubau · " + zones[arg], "tower", "blue");
      map?.rebuild(s);
      show("block");
      refresh();
      toast("Block umgebaut");
      break;
    case "outbreak":
      if (!s.enabled) {
        show("viruses");
        break;
      }
      wave(s);
      if (layer !== "normal") map?.overlay(layer);
      refresh();
      toast(s.profiles[s.active].name + " · ein Tag simuliert");
      break;
    case "crisis":
      s.crisis = s.policy.crisisDays;
      log(s, "Wirtschaftskrise ausgelöst", "fall", "red");
      refresh();
      toast("Krise für " + s.crisis + " Tage aktiviert");
      break;
    case "fund":
      s.cash += s.policy.funds * 1e6;
      s.metrics.cash = s.cash;
      log(s, num(s.policy.funds) + " Mio. € Finanzhilfe", "wallet");
      refresh();
      toast("Finanzhilfe verbucht");
      break;
    case "nextday":
      for (let i = 1; i < s.policy.days; i++) step(s);
      nextDay();
      toast(date(s.day));
      break;
    case "reset":
      load(create());
      map?.control("home");
      break;
    case "rulesExport": {
      const { policy, profiles, active } = s;
      download(
        "stadtlabor-regeln.json",
        JSON.stringify({ policy, profiles, active }, null, 2),
      );
      break;
    }
    case "rulesImport":
      $("#preset").click();
      break;
    case "store":
      try {
        localStorage.setItem(storage, JSON.stringify(s));
        show("save");
        toast("Spielstand gespeichert");
      } catch {
        toast("Speicher voll · nutze den JSON-Download");
      }
      break;
    case "load":
      try {
        load(JSON.parse(localStorage.getItem(storage)));
      } catch {
        toast("Ungültiger Spielstand");
      }
      break;
    case "export":
      download("stadtlabor-" + s.day + ".json", JSON.stringify(s));
      break;
    case "import":
      $("#file").click();
      break;
    case "csv": {
      const keys = Object.keys(fields);
      download(
        "stadtlabor.csv",
        "\ufeffTag;" +
          keys.map((k) => fields[k][0]).join(";") +
          "\n" +
          s.history
            .map((h) =>
              [
                h.day,
                ...keys.map((k) => num(h[k], 3).replaceAll(".", "")),
              ].join(";"),
            )
            .join("\n"),
      );
      break;
    }
  }
});
document.addEventListener("input", (e) => {
  const t = e.target,
    id = t.dataset.param;
  if (id) {
    const target = view === "editor" ? draft : s.policy;
    target[id] = +t.value;
    if (view === "editor" && $("#timeline"))
      $("#timeline").innerHTML = timeline(draft);
    document.querySelector('[data-number="' + id + '"]').value = t.value;
    t.style.setProperty(
      "--fill",
      (100 * (t.value - t.min)) / (t.max - t.min) + "%",
    );
  }
});
document.addEventListener("change", async (e) => {
  if (e.target.dataset.number) {
    const input = e.target;
    const slider = document.querySelector(
      '[data-param="' + input.dataset.number + '"]',
    );
    if (input.value !== "" && Number.isFinite(+input.value))
      slider.value = input.value;
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (e.target.id === "metric") {
    metric = e.target.value;
    live();
  }
  if (e.target.id === "preset" && e.target.files[0]) {
    try {
      const f = e.target.files[0];
      if (f.size > 1e6) throw Error();
      const rules = JSON.parse(await f.text());
      const { policy, active } = rules;
      const profiles = rules.profiles.map(upgradeProfile);
      if (!validRules({ policy, profiles, active })) throw Error();
      Object.assign(s, { policy, profiles, active, enabled: false });
      toast("Regelsatz und Virusprofile übernommen");
    } catch {
      toast("Ungültiger Regelsatz");
    }
    e.target.value = "";
  }
  if (e.target.id === "file" && e.target.files[0]) {
    try {
      const f = e.target.files[0];
      if (f.size > 25000000) throw Error();
      load(JSON.parse(await f.text()));
    } catch {
      toast("Ungültiger Spielstand");
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.type === "number") e.target.blur();
  if (e.key === "Escape") show("");
  if (
    e.code === "Space" &&
    !e.repeat &&
    !e.target.matches("input,select,button,textarea")
  ) {
    e.preventDefault();
    paused = !paused;
    clock();
  }
});
let last = performance.now(),
  rendered = 0,
  minute = -1;
function frame(t) {
  const dt = Math.min(0.5, (t - last) / 1000);
  last = t;
  if (!paused && !document.hidden) {
    s.hour += (dt * speed * 24) / s.policy.clockRate;
    motion += dt * Math.min(speed, 3);
    if (s.hour >= 24) {
      s.hour -= 24;
      nextDay();
    }
    if (minute !== Math.floor(s.hour * 60)) {
      minute = Math.floor(s.hour * 60);
      tickClock();
    }
  }
  if (t - rendered > 30) {
    map?.render(motion, traffic);
    positions();
    rendered = t;
  }
  requestAnimationFrame(frame);
}
mark();
header();
requestAnimationFrame(frame);
