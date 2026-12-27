# Stadtlabor

Eine deutschsprachige 3D-Stadtsimulation für Desktop und Smartphone. Die Anwendung läuft lokal im Browser mit WebGL 2, ohne Backend oder externe Datenquellen.

[Stadtlabor auf GitHub Pages spielen](https://adrijanpy.github.io/stadtlabor/)

## Einstieg

- Ziehen verschiebt die Stadt. Mausrad oder zwei Finger zoomen. Mit der rechten Maustaste lässt sich die Kamera drehen und neigen.
- Ein Klick auf einen Block öffnet den Umbau. Ein Klick auf eine Viertelmarkierung zeigt lokale Kennzahlen und einzelne Haushalte.
- Unter Gesellschaft, Wirtschaft, Gesundheit, Verkehr und Umwelt stehen die Regler. Die Änderungen wirken beim nächsten Tageswechsel.
- Die Sandbox kann einen Tag weiterschalten, eine Krise auslösen oder Finanzhilfe geben. Die Leertaste pausiert, Esc schließt ein Menü.
- Das Diskettensymbol öffnet Speichern, Laden und den JSON-Export. Ohne manuelles Speichern gehen Änderungen beim Neuladen verloren. Statistiken lassen sich für bis zu 365 Tage als CSV herunterladen.

## Eigene Szenarien

Die Sandbox bietet 109 allgemeine Einstellungen. Mit den Zahlenfeldern neben den Schiebereglern sind genaue Eingaben möglich. Änderungen an Startbedingungen gelten beim Neustart. Wähle dafür **Sandbox → Startbedingungen → Mit diesen Werten neu starten**. Für einen Vergleich kannst du vor einem Eingriff speichern, 30 Tage simulieren, die CSV exportieren und dann denselben Stand mit anderen Regeln weiterspielen.

- Unter **Gesundheit → Virusprofile** oder **Sandbox → Eigene Viren & Profile** kannst du eigene Spielprofile anlegen. Alle Viren sind beim Start einer neuen Stadt deaktiviert. Speichern allein löst keine Welle aus.
- **Zeit & Ereignisse** regelt das Tempo, die Anzahl der zu überspringenden Tage, Wirtschaftskrisen und Finanzhilfen.
- **Erweiterte Regeln** umfasst Arbeitsmarkt, soziale Mobilität, Rente, öffentliche Sicherheit, Preise, Exportnachfrage, Gebäudekapazitäten, Mieten je Viertel und Verkehr.
- Über **Spielstand → Regelsätze** lassen sich Einstellungen und Virusprofile ohne die Bevölkerung als JSON exportieren und auf eine andere Stadt anwenden.

## Kontakte und Tagesabläufe

Unter **Gesundheit → Kontakte & Alltag** lässt sich einstellen, wie oft Personen mit Beschwerden zur Arbeit oder Schule gehen und wie oft sie einkaufen. Beide Aktivitäten können am gleichen Tag stattfinden. Stärkere Beschwerden verringern die Wahrscheinlichkeit. Homeoffice, Busnutzung, Parkbesuche, Treffen und die Zahl der Kontakte pro Ort wirken sich auf die Begegnungen aus.

Ein Ausbruch beginnt üblicherweise bei einer Person. Unter **Virusprofile → Bearbeiten → Folgen** kann man mehrere Startpersonen auswählen. Abgesehen von manuell gesetzten Startfällen erfordert jede Infektion einen direkten Kontakt zu einer ansteckenden Person. Auf einen abgeschlossenen Tagesplan folgt die Auswertung beim Tageswechsel. Erst am nächsten Spieltag können neue Fälle selbst weitere Personen anstecken. Der Anteil der Infizierten im Viertel allein löst keine Ansteckung aus.

**Gesundheit → Infektionswege** zeigt die letzten Übertragungen mit beteiligten Personen, Ort und Spieltag. Auf der Ebene **Infizierte Personen** markieren rote Figuren die Infizierten. Ein gelber Ring zeigt die ansteckende Phase. Mit der Stecknadel gelangst du zum aktuellen Block eines Falls. Antippen öffnet den Tagesplan. Die Position am jeweiligen Häuserblock ist symbolisch. Die Simulation ermittelt Begegnungen nach Gruppen und Zeitfenstern, unabhängig vom sichtbaren Abstand der Figuren.

## Polizei und Zusammenleben

- **Gesellschaft → Polizei & Kriminalität** umfasst Streifen, Bezirkswachen, Ermittlungen, Beleuchtung, Jugendprogramme und Anzeigen. Gemeldete Fälle können bis zur Aufklärung offen bleiben. Schäden und Sicherheitsausgaben belasten die Stadtkasse. Die Karte **Sicherheit** zeigt die Unterschiede zwischen den Vierteln.
- **Gesellschaft → Glaube & Gemeinschaft** zeigt die Aufteilung nach Religion und Weltanschauung. Die Gewichte werden relativ zueinander ausgewertet. Alle Gruppen haben dieselben Spielregeln. Die Zugehörigkeit ist kein Faktor in der Kriminalitätsberechnung. Gemeindezentren, offene Treffen und Ehrenamt stärken die Teilhabe.
- Ein Klick auf einen Stadtblock ermöglicht den Bau einer Polizeiwache oder eines Gemeindezentrums. Die neuen Kapazitäten wirken beim nächsten Tageswechsel.

## Alter und Todesfälle

Unter **Gesellschaft → Alter & Sterblichkeit** gibt es vier Regler für das jährliche natürliche Sterberisiko nach Alter. Das Modell berechnet daraus tägliche Wahrscheinlichkeiten. Natürliche Todesfälle sind auch bei deaktivierten Viren und ohne Kriminalität möglich.

Der Regler **Tödliche Gewaltdelikte** bestimmt den Anteil der Gewaltdelikte mit tödlichem Ausgang. Das Opfer stammt aus dem betroffenen Viertel und ist mit seiner Personennummer im Polizeibericht vermerkt. Gewaltdelikte werden automatisch erfasst. Die Anzeigebereitschaft wirkt auf die übrigen Straftaten. Ein Todesfall reduziert die Haushaltsgröße und die Zufriedenheit der Hinterbliebenen. Der Regler **Trauer im Haushalt** steuert den Verlust an Zufriedenheit.

Die Statistik unterscheidet natürliche Todesfälle, Virustodesfälle und Gewalt. Sie zeigt für jede Ursache den Tageswert und die Summe seit Beginn einschließlich Vorlauf. Das Modell verwendet frei gewählte Spielwerte. Die Bevölkerung wächst durch Zuzug. Geburten werden bislang nicht simuliert.

## Virusprofile

Wähle ein Profil, klicke auf **Aktivieren** und dann auf **Welle starten**. Beim Start einer Welle vergeht ein Spieltag. Ohne aktives Profil und ohne Welle treten in einer neuen Stadt keine Fälle auf. **Deaktivieren** stoppt die Weitergabe. Bestehende Fälle durchlaufen die übrigen Tage. Es gilt jeweils ein Profil für die Stadt, auch bei laufenden Fällen. Vollständige Spielstände erhalten den Aktivierungsstatus. Nach einem Regelsatzimport bleiben Viren ausgeschaltet.

- **Verlauf** zeigt Inkubationszeit, Krankheitsdauer und Ansteckungsfenster auf einer gemeinsamen Zeitachse. Tag 1 ist der Infektionstag. Die Stärke der Weitergabe ist unabhängig von der Schwere einstellbar.
- **Symptome** bietet acht Beschwerden mit den Stufen Aus, Leicht, Mittel und Stark. Schwere und Symptome beeinflussen zusammen die Belastung der Haushalte und den Klinikbedarf.
- **Schutz** legt Dauer und Stärke der Immunität nach Ende des Falls fest. Die Sterblichkeit gilt einmal pro Fall am Ende der Krankheit. Jeder Todesfall reduziert die Haushaltsgröße um eins. Leere Haushalte entfallen.
- **Folgen** steuert die Zahl der Startpersonen und die maximalen Auswirkungen auf Lohn, Konsum, Zufriedenheit und Klinikbedarf.
- **Statistiken** umfasst unter anderem Neuerkrankungen, Ansteckende, Genesungen und Todesfälle. Die Phasen können sich überschneiden. Die Vorlagen „Milde Erkältung“ und „Schwerer Verlauf“ sind fiktive Spielszenarien.

## Modell

72 Stadtblöcke in sechs Vierteln bestimmen Wohnraum, Stellen, Grünflächen und Klinikplätze. Standardmäßig startet die Simulation nach 16 Tagen Vorlauf. Jeder Haushalt hat eine Größe, eine Altersangabe für die Bezugsperson, eine Lohngruppe, Qualifikation, Rücklagen, Erwerbsstatus, Teilhabe und Zufriedenheit. Löhne und Kosten werden pro Haushalt berechnet. Jedes Mitglied besitzt eine eigene Kennung, einen Tagesplan und einen eigenen Gesundheitszustand. Die drei Lohngruppen bilden Verdienstpotenziale ab.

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

Alter und Todesursachen stehen in `src/demography.js`. Tagespläne und Kontakte stehen in `src/contacts.js`, die Personenkarte in `src/resident-map.js` und Polizei und Gesellschaft in `src/community.js`. Die Krankheitsphasen stehen in `src/health.js`. Die zusätzlichen Einstellbereiche und Virusprofile stehen in `src/rules.js`. Die Simulation steht in `src/sim.js`, das 3D-Modell in `src/city.js` und die Benutzeroberfläche in `src/main.js` und `src/style.css`. Lizenzhinweise für Three.js, Lucide und Inter stehen in `public/NOTICE.txt`.
