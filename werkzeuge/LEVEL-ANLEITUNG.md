# Neue Einsätze bauen

Ein Einsatz ist eine Datei `js/einsaetze/<key>.js` mit `LEVELS.<key> = {…}`: nur Daten, keine Spiellogik.
Die Feldbeschreibung steht im Kopf von `js/einsaetze/efh.js`. Gute Vorbilder: `werkstatt.js` (Halle, Rolltor,
Texte je Brandraum), `mfh2.js` (Wohnungen, Treppenraum), `keller.js` (verwinkelt), `gaststaette.js` (viele Möbel).

## Level-Editor
Doppelklick auf `level-editor-starten.bat` im Projektordner öffnet den Editor im Browser (http://127.0.0.1:8770, braucht Python).
Das Fenster der Startdatei bleibt offen, solange gebaut wird.
- **Dateien:** `level-editor.html/.css/.js` (Oberfläche), `editor-spiel.js` (Verbindung zum mitlaufenden Spiel), `editor-server.py` (Speichern).
- **Speichern** schreibt nach `werkzeuge/eigene-level/<key>.js`. Der Ordner steht in `.gitignore`, die Level gibt es also nur auf diesem Rechner.
- **Messen** vergleicht mit dem Schnitt aller Level (`VERGLEICH` in `level-editor.js`). Nach Änderungen an der Schwierigkeit neu messen und dort eintragen.
- Vom Brandraum abhängige Texte und Plätze kann der Editor nicht bearbeiten. Beim Kopieren solcher Level vereinfacht er sie und sagt das.

Ein fertiges Level ins Spiel übernehmen:
1. Datei nach `js/einsaetze/` verschieben und in `index.html` als `<script>` eintragen.
2. In `EINSATZPOOL` (`js/dienstgrade.js`) einem Dienstgrad und in `EINSATZ_KATEGORIEN` (`js/abzeichen.js`) einer Kategorie zuordnen.
3. Bei Bedarf Texte oder Plätze von Hand vom Brandraum abhängig machen.

## Regeln
- Größe 14 breit × 14–18 hoch ist ideal (Handy hochkant). Höchstens 16 × 20.
- Kachel = 1 m. Trupp geht zu zweit hintereinander und zieht Schlauch: Gänge 1–2 Felder, keine Labyrinthe.
- Räume brauchen Platz zum Bewegen, freie Felder vor Türen auf beiden Seiten, keine zugestellten Ecken.
- Fenster `A` in waagerechten, `B` in senkrechten Außenwänden. Ohne Fenster keine Abluft für den Lüfter.
- Zugang `H` (Tür) oder `R` (Rolltor) in der untersten Reihe; Türen sonst Kleinbuchstaben, quer zwischen zwei Wänden.
- Unter dem Haus liegen zwei Reihen Straße (y = Höhe und Höhe + 1): start, vert, plane, schlauchtrupp, luefter dort, rechts von `truck`.
  `plane` = 2 Felder Sicherheitstrupp (versperrt), `schlauchtrupp` = 2 Wartefelder neben dem Eingang (begehbar, das nächste zuerst);
  Eingang und Weg zu Rolltoren frei lassen.
- Brandherde: 4–6 mögliche Orte in mindestens 2–3 Räumen, Summe der Wahrscheinlichkeiten 1.
- Personen: nie im Brandraum (macht daten.js). Es müssen bei jedem Brandraum genug Plätze übrig bleiben:
  `at` über mehrere Räume verteilen oder als Funktion `brandraum => [...]`.
  Mittel: 2 Personen, Schwer: 3 (dritte mit `schwer: true`). Kinder verstecken sich in Bett, Doppelbett, Kleiderschrank,
  Badewanne, Dusche – es muss mindestens zwei solche Möbel in verschiedenen Räumen geben.
- Erwachsene in Umkleidekabinen: Möbel `umkleidekabine`, Person mit `versteck: ['umkleidekabine']`.
- `info`, `nb`, `personen.at` dürfen Funktionen `brandraum => …` sein. Texte müssen zu jedem Brandraum stimmen.
- Texte: Deutsch mit echten Umlauten, kurz, glaubwürdig, keine Tipps zum Vorgehen. Spieler wird geduzt.
- Gasflaschen: Möbel `gasflasche` oder `schweisswagen` gelten automatisch als Gasflasche und explodieren bei Feuer in
  höchstens 2 Feldern Abstand nach 6 Hitzestufen. Mit Bedacht setzen.
- `flure`: Verkehrswege (kein Flashover). `zu`, `massivtuer`, `wohnungstuer`, `brandschutz` für besondere Türen
  (in dieser Reihenfolge halten sie länger): Damit lässt sich ein zu schwerer Einsatz gut entschärfen.

## Schwierigkeit (schwächste Person ohne Eingreifen, nach 6/10/14 Runden)
Vorhandene Einsätze auf Mittel: efh 89/61/25, mfh 74/37/8, gaststaette 65/23/0, keller 90/62/24, mfh2 96/88/78.
Auf Schwer: efh 52/10/1, mfh 22/0/0. Neue Einsätze sollen in diesem Rahmen liegen (Mittel nach 6 Runden mindestens 60).

## Neue Möbel und Böden
Betten, Kleiderschränke und Sofas gibt es auch seitlich: `bettlinks`, `doppelbettlinks`, `schranklinks`, `sofalinks`
für die linke Wand, `bettrechts`, `doppelbettrechts`, `schrankrechts`, `sofarechts` für die rechte. Abwechseln, dann wirken die Räume verschieden.

Vorhandene stehen in `js/sprites.js` (ab `const MOEBEL`) und `js/objekte.js`. Neue kommen in die eigene Datei
`js/objekte-<gruppe>.js` mit `Object.assign(MOEBEL, {…})` und `Object.assign(BOEDEN, {…})`; dort auch neues Aussehen für
Personen nur nach dem Muster in objekte.js. Kachel = 16 × 16 Pixel, dunkler Umriss, Licht von oben links, schräg von oben
gesehen: große Oberseite, unten schmaler Streifen Vorderseite. Gleicher Stil und gleiche Kommentare wie in objekte.js.

## Prüfen
Server läuft: http://127.0.0.1:8765/werkzeuge/level-pruefer.html?lvl=<key> (eigener Testspeicher, lädt stets frisch).
Danach in der Seite per JavaScript:
- `PRUEFE('<key>')` – `ok` muss true sein, `hinweise` begründet
- `await BOTLAUF('<key>', 6, 'm')` – der Computer-Trupp ist mäßig gut; er soll meist Personen retten und nie festhängen
- `ZEIGE('<key>')` und Screenshot – sieht es gut und stimmig aus? Danach die Seite neu laden.
404-Meldungen für noch nicht gebaute Dateien anderer Level sind normal.
