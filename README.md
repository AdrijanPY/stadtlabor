# Stadtlabor

Eine deutschsprachige 3D-Stadtsimulation für Desktop und Smartphone. Die Anwendung läuft lokal im Browser mit WebGL 2, ohne Backend oder externe Datenquellen.

Nach Aktivierung von GitHub Pages ist die [Stadtsimulation hier erreichbar](https://adrijanpy.github.io/stadtlabor/).

## Einstieg

- Ziehen verschiebt die Stadt. Mausrad oder zwei Finger zoomen. Mit der rechten Maustaste lässt sich die Kamera drehen und neigen.
- Ein Klick auf einen Block öffnet den Umbau. Ein Klick auf eine Viertelmarkierung zeigt lokale Kennzahlen und einzelne Haushalte.
- Unter Gesellschaft, Wirtschaft, Gesundheit, Verkehr und Umwelt stehen die Regler. Die Änderungen wirken beim nächsten Tageswechsel.
- Die Sandbox kann einen Tag weiterschalten, eine Krise auslösen oder Finanzhilfe geben. Die Leertaste pausiert, Esc schließt ein Menü.
- Das Diskettensymbol öffnet Speichern, Laden und den JSON-Export. Ohne manuelles Speichern gehen Änderungen beim Neuladen verloren. Statistiken lassen sich für bis zu 365 Tage als CSV herunterladen.

## Eigene Szenarien

Die Sandbox bietet 80 allgemeine Einstellungen. Mit den Zahlenfeldern neben den Schiebereglern sind genaue Eingaben möglich. Änderungen an Startbedingungen gelten beim Neustart. Wähle dafür **Sandbox → Startbedingungen → Mit diesen Werten neu starten**. Für einen Vergleich kannst du vor einem Eingriff speichern, 30 Tage simulieren, die CSV exportieren und dann denselben Stand mit anderen Regeln weiterspielen.

- Unter **Gesundheit → Virusprofile** oder **Sandbox → Eigene Viren & Profile** kannst du eigene Spielprofile anlegen. Alle Viren sind beim Start einer neuen Stadt deaktiviert. Speichern allein löst keine Welle aus.
- **Zeit & Ereignisse** regelt das Tempo, die Anzahl der zu überspringenden Tage, Wirtschaftskrisen und Finanzhilfen.
- **Erweiterte Regeln** umfasst Arbeitsmarkt, soziale Mobilität, Rente, öffentliche Sicherheit, Preise, Exportnachfrage, Gebäudekapazitäten, Mieten je Viertel und Verkehr.
- Über **Spielstand → Regelsätze** lassen sich Einstellungen und Virusprofile ohne die Bevölkerung als JSON exportieren und auf eine andere Stadt anwenden.

## Virusprofile

Wähle ein Profil, klicke auf **Aktivieren** und dann auf **Welle starten**. Beim Start einer Welle vergeht ein Spieltag. Ohne aktives Profil und ohne Welle treten in einer neuen Stadt keine Fälle auf. **Deaktivieren** stoppt die Weitergabe. Bestehende Fälle durchlaufen die übrigen Tage. Es gilt jeweils ein Profil für die Stadt, auch bei laufenden Fällen. Vollständige Spielstände erhalten den Aktivierungsstatus. Nach einem Regelsatzimport bleiben Viren ausgeschaltet.

- **Verlauf** zeigt Inkubationszeit, Krankheitsdauer und Ansteckungsfenster auf einer gemeinsamen Zeitachse. Tag 1 ist der Infektionstag. Die Stärke der Weitergabe ist unabhängig von der Schwere einstellbar.
- **Symptome** bietet acht Beschwerden mit den Stufen Aus, Leicht, Mittel und Stark. Schwere und Symptome beeinflussen zusammen die Belastung der Haushalte und den Klinikbedarf.
- **Schutz** legt Dauer und Stärke der Immunität nach Ende des Falls fest. Die Sterblichkeit gilt einmal pro Fall am Ende der Krankheit. Jeder Todesfall reduziert die Haushaltsgröße um eins. Leere Haushalte entfallen.
- **Folgen** steuert die Startquote einer Welle und die maximalen Auswirkungen auf Lohn, Konsum, Zufriedenheit und Klinikbedarf.
- **Statistiken** umfasst unter anderem Neuerkrankungen, Ansteckende, Genesungen und Todesfälle. Die Phasen können sich überschneiden. Die Vorlagen „Milde Erkältung“ und „Schwerer Verlauf“ sind fiktive Spielszenarien.

## Modell

72 Stadtblöcke in sechs Vierteln bestimmen Wohnraum, Stellen, Grünflächen und Klinikplätze. Standardmäßig startet die Simulation nach 16 Tagen Vorlauf. Jeder Haushalt hat eine Größe, eine Altersangabe für die Bezugsperson, eine Lohngruppe, Qualifikation, Rücklagen, Erwerbsstatus, Teilhabe und Zufriedenheit. Pro Haushalt gibt es maximal eine modellierte Erwerbsperson und einen aktiven Krankheitsfall. Die drei Lohngruppen bilden Verdienstpotenziale ab.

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

Mit `npm run standalone` entsteht zusätzlich `Stadtlabor.html` mit eingebettetem JavaScript, Logo, Schrift und CSS. Für Browser-Tests mit Playwright den Build auf Port 3000 bereitstellen, etwa mit `python3 -m http.server 3000 --directory docs`. In einem zweiten Terminal `npm run browser` mit installiertem Playwright-Chromium ausführen. Alternativ weist die Umgebungsvariable `CHROMIUM_PATH` auf einen lokal installierten Chromium-Browser.

Die Krankheitsphasen stehen in `src/health.js`. Die zusätzlichen Einstellbereiche und Virusprofile stehen in `src/rules.js`. Die Simulation steht in `src/sim.js`, das 3D-Modell in `src/city.js` und die Benutzeroberfläche in `src/main.js` und `src/style.css`. Lizenzhinweise für Three.js, Lucide und Inter stehen in `public/NOTICE.txt`.
