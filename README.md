# Stadtlabor

Eine deutschsprachige 3D-Stadtsimulation für Desktop und Smartphone. Die Anwendung läuft lokal im Browser mit WebGL 2, ohne Backend oder externe Datenquellen.

**[Stadtlabor auf GitHub Pages](https://adrijanpy.github.io/stadtlabor/)**

## Einstieg

- Ziehen verschiebt die Stadt. Mausrad oder zwei Finger zoomen. Mit der rechten Maustaste lässt sich die Kamera drehen und neigen.
- Ein Klick auf einen Block öffnet den Umbau. Ein Klick auf eine Viertelmarkierung zeigt lokale Kennzahlen und einzelne Haushalte.
- Unter Gesellschaft, Wirtschaft, Gesundheit, Verkehr und Umwelt stehen die Regler. Die Änderungen wirken beim nächsten Tageswechsel.
- Die Sandbox kann einen Tag weiterschalten, eine Krise auslösen oder Finanzhilfe geben. Die Leertaste pausiert, Esc schließt ein Menü.
- Das Diskettensymbol öffnet Speichern, Laden und den JSON-Export. Ohne manuelles Speichern gehen Änderungen beim Neuladen verloren. Statistiken lassen sich für bis zu 365 Tage als CSV herunterladen.

## Modell

72 Stadtblöcke in sechs Vierteln bestimmen Wohnraum, Stellen, Grünflächen und Klinikplätze. Die Simulation startet nach 16 Tagen Vorlauf. Jeder Haushalt hat eine Größe, eine Altersangabe für die Bezugsperson, eine Lohngruppe, Qualifikation, Rücklagen, Erwerbsstatus, Teilhabe und Zufriedenheit. Pro Haushalt gibt es maximal eine modellierte Erwerbsperson und einen aktiven Krankheitsfall. Die drei Lohngruppen bilden Verdienstpotenziale ab.

Die Tagesberechnung berücksichtigt Stellenwechsel, Ruhestand, Mieten, Konsum, Zuschüsse, Bildung, Umzüge und Infektionen. Der Busanteil hängt von Angebot und Preis ab. Verkehr und Energie beeinflussen die Luftqualität. Ausgaben und Steuern fließen in die Stadtkasse. Die Spielregeln und Ausgangswerte sind frei gewählt, ohne empirische Kalibrierung. Der Simulator ist keine Prognose und keine medizinische Entscheidungshilfe. Fahrzeuge und Fußgänger veranschaulichen das Geschehen als Stichprobe, ohne individuelle Routen der Haushalte nachzuzeichnen.

## Entwicklung

Mit Node.js 22.12 oder neuer im Projektordner ausführen.

```sh
npm ci
npm run dev
npm test
npm run build
```

Der Build erzeugt die statische Website einschließlich lokaler Schriften in `docs/`. Für GitHub Pages unter Settings → Pages → Deploy from a branch den Branch `main` und das Verzeichnis `/docs` wählen. Nach Änderungen am Quellcode neu bauen und `docs/` mit einchecken.

Die Simulation steht in `src/sim.js`, das 3D-Modell in `src/city.js` und die Benutzeroberfläche in `src/main.js` und `src/style.css`. Lizenzhinweise für Three.js, Lucide und Inter stehen in `public/NOTICE.txt`.
