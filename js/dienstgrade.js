/* =====================================================================
   F2Y – Feuer in Pixelstadt · dienstgrade.js
   ---------------------------------------------------------------------
   Dienstgrade und ihre Abzeichen (nach der Dienstgradverordnung Hessen).

   DIENSTGRADE: [Name, Anzahl Balken bzw. 'wf'/'sbi' für Sterne, Balkenfarbe, Litzenfarbe, Beschreibung]
   LAUFBAHN: Anforderungen für die Beförderung zu jedem Dienstgrad (gleiche Reihenfolge)
   DIENSTGRAD_GRUPPEN: Gruppen nach Abzeichenfarbe (für die Rückstufung beim Atemschutznotfall)
   ===================================================================== */
// Farben der Abzeichen: Karmesinrot (FARBE_KARMESIN), Silber (FARBE_SILBER) jeweils mit hell/dunkel; FARBE_UMRISS = Umriss
const FARBE_KARMESIN = {
    b: '#d9576a',
    h: '#f59aa6',
    l: '#a3324a'
  },
  FARBE_SILBER = {
    b: '#b9c1ca',
    h: '#f2f5f8',
    l: '#7b8590'
  },
  FARBE_UMRISS = '#0e0a18';

// Alle Dienstgrade vom Anwärter bis zum Stadtbrandinspektor
const DIENSTGRADE = [
  ['Feuerwehrmann-Anwärter', 0, FARBE_KARMESIN, FARBE_KARMESIN, 'Nur die Litze in Karmesinrot, noch ohne Balken'],
  ['Feuerwehrmann', 1, FARBE_KARMESIN, FARBE_KARMESIN, 'Ein Balken und Litze in Karmesinrot'],
  ['Oberfeuerwehrmann', 2, FARBE_KARMESIN, FARBE_KARMESIN, 'Zwei Balken und Litze in Karmesinrot'],
  ['Hauptfeuerwehrmann', 3, FARBE_KARMESIN, FARBE_KARMESIN, 'Drei Balken und Litze in Karmesinrot'],
  ['Löschmeister', 1, FARBE_KARMESIN, FARBE_SILBER, 'Ein Balken in Karmesinrot, Litze silberfarben'],
  ['Oberlöschmeister', 2, FARBE_KARMESIN, FARBE_SILBER, 'Zwei Balken in Karmesinrot, Litze silberfarben'],
  ['Hauptlöschmeister', 3, FARBE_KARMESIN, FARBE_SILBER, 'Drei Balken in Karmesinrot, Litze silberfarben'],
  ['Brandmeister', 1, FARBE_SILBER, FARBE_SILBER, 'Ein Balken und Litze silberfarben'],
  ['Oberbrandmeister', 2, FARBE_SILBER, FARBE_SILBER, 'Zwei Balken und Litze silberfarben'],
  ['Hauptbrandmeister', 3, FARBE_SILBER, FARBE_SILBER, 'Drei Balken und Litze silberfarben'],
  ['Wehrführer', 'wf', null, FARBE_SILBER, 'Funktionsabzeichen: ein Stern, Litze silberfarben'],
  ['Stadtbrandinspektor', 'sbi', null, FARBE_SILBER, 'Funktionsabzeichen: zwei Sterne, Litze silberfarben – der perfekte Einsatz']
];

// Weibliche Formen (DIENSTGRADE_W) und Formen für „divers“ (DIENSTGRADE_D) in derselben Reihenfolge
const DIENSTGRADE_W = ['Feuerwehrfrau-Anwärterin', 'Feuerwehrfrau', 'Oberfeuerwehrfrau', 'Hauptfeuerwehrfrau', 'Löschmeisterin', 'Oberlöschmeisterin', 'Hauptlöschmeisterin', 'Brandmeisterin', 'Oberbrandmeisterin', 'Hauptbrandmeisterin', 'Wehrführerin', 'Stadtbrandinspektorin'];
const DIENSTGRADE_D = ['Feuerwehr-Anwärter:in', 'Feuerwehrmann/-frau', 'Oberfeuerwehrmann/-frau', 'Hauptfeuerwehrmann/-frau', 'Löschmeister:in', 'Oberlöschmeister:in', 'Hauptlöschmeister:in', 'Brandmeister:in', 'Oberbrandmeister:in', 'Hauptbrandmeister:in', 'Wehrführer:in', 'Stadtbrandinspektor:in'];

// Index des höchsten Dienstgrads
const HOECHSTER_DIENSTGRAD = DIENSTGRADE.length - 1;

/* ---------- Laufbahn ----------
   Befördert wird immer nur eine Stufe. Es zählen nur die Einsätze seit der letzten
   Beförderung oder Rückstufung (SPIELSTAND.lauf), je Einsatz der Prozentwert der Wertung.
   einsaetze  so viele Einsätze müssen die Bedingung erfüllen
   prozent    Mindestprozent der Einsatzwertung
   folge      true: am Stück – ein Einsatz, der die Bedingung verfehlt, setzt den Zähler auf 0
              false: ein Einsatz, der sie verfehlt, zählt einfach nicht
   alles      zusätzlich Feuer aus und alle Personen draußen (gerettet oder tot geborgen)
   Ein Einsatz mit Atemschutznotfall zählt nie (er führt zur Rückstufung, rueckstufungAuf).
   Ein selbst gerufener Mayday, bei dem der Sicherheitstrupp rechtzeitig da ist, zählt auch nicht
   und stuft genau eine Stufe zurück (maydayRueckstufungAuf). */
const LAUFBAHN = [
  null, // Feuerwehrmann-Anwärter: Startpunkt
  { einsaetze: 1, prozent: 20, folge: false, alles: false }, // Feuerwehrmann
  { einsaetze: 2, prozent: 25, folge: true, alles: false }, // Oberfeuerwehrmann
  { einsaetze: 3, prozent: 30, folge: true, alles: true }, // Hauptfeuerwehrmann
  { einsaetze: 3, prozent: 40, folge: false, alles: false }, // Löschmeister
  { einsaetze: 3, prozent: 43, folge: true, alles: false }, // Oberlöschmeister
  { einsaetze: 3, prozent: 50, folge: true, alles: true }, // Hauptlöschmeister
  { einsaetze: 3, prozent: 55, folge: false, alles: false }, // Brandmeister
  { einsaetze: 3, prozent: 58, folge: true, alles: false }, // Oberbrandmeister
  { einsaetze: 3, prozent: 66, folge: true, alles: true }, // Hauptbrandmeister
  { einsaetze: 3, prozent: 75, folge: false, alles: false }, // Wehrführer
  { einsaetze: 3, prozent: 85, folge: true, alles: true } // Stadtbrandinspektor
];

// Gruppen nach Abzeichenfarbe: jeweils der erste Dienstgrad der Gruppe
// (Mannschaft ab Anwärter, Löschmeister, Brandmeister, Funktionen ab Wehrführer)
const DIENSTGRAD_GRUPPEN = [0, 4, 7, 10];

// Liefert den ersten (niedrigsten) Dienstgrad der Gruppe, zu der ein Dienstgrad gehört.
const gruppenAnfang = stufe => DIENSTGRAD_GRUPPEN.filter(anfang => anfang <= stufe).pop() || 0;

// Rückstufung beim Atemschutznotfall: zurück an den Anfang der eigenen Gruppe;
// steht man schon dort, auf den höchsten Dienstgrad der nächstniedrigeren Gruppe. Anwärter bleibt Anwärter.
const rueckstufungAuf = stufe => {
  const anfang = gruppenAnfang(stufe);
  return stufe > anfang ? anfang : Math.max(0, anfang - 1)
};

// Rückstufung nach einem selbst gerufenen Mayday (Sicherheitstrupp rechtzeitig da): genau eine Stufe, Anwärter bleibt Anwärter.
const maydayRueckstufungAuf = stufe => Math.max(0, stufe - 1);

// Kurzer Text zur Anforderung, z. B. „3 Einsätze in Folge ab 43 %, Feuer aus und alle draußen“.
const laufbahnBedingung = anforderung => `${anforderung.einsaetze} ${anforderung.einsaetze > 1 ? 'Einsätze' : 'Einsatz'}${anforderung.folge ? ' in Folge' : ''} ab ${anforderung.prozent}\u00a0%${anforderung.alles ? ', Feuer aus und alle draußen' : ''}`;

// Wertet einen Einsatz für die Laufbahn aus (reine Rechnung, ändert nichts).
// stand: { rank, lauf }  ergebnis: { pct, feuerAus, imHaus (Personen noch drin), notfall, mayday }
// Liefert { rank, lauf, ziel, zaehlt, gerissen, grund, befoerdert, zurueck } (dazu notfall bzw. mayday).
function laufbahnWerten(stand, ergebnis) {
  const rank = Math.max(0, Math.min(HOECHSTER_DIENSTGRAD, stand.rank | 0)),
    lauf = Math.max(0, stand.lauf | 0);

  if (ergebnis.notfall) {
    const neu = rueckstufungAuf(rank);
    return { rank: neu, lauf: 0, ziel: rank + 1, zaehlt: false, gerissen: false, grund: 'Atemschutznotfall', befoerdert: false, zurueck: neu < rank, notfall: true }
  }
  if (ergebnis.mayday) {
    const neu = maydayRueckstufungAuf(rank);
    return { rank: neu, lauf: 0, ziel: rank + 1, zaehlt: false, gerissen: false, grund: 'Mayday', befoerdert: false, zurueck: neu < rank, mayday: true }
  }
  if (rank >= HOECHSTER_DIENSTGRAD) return { rank, lauf: 0, ziel: null, zaehlt: false, gerissen: false, grund: '', befoerdert: false, zurueck: false };

  const anforderung = LAUFBAHN[rank + 1],
    gruende = [];
  if (ergebnis.pct < anforderung.prozent) gruende.push(`unter ${anforderung.prozent}\u00a0%`);
  if (anforderung.alles && !ergebnis.feuerAus) gruende.push('Feuer brennt noch');
  if (anforderung.alles && ergebnis.imHaus > 0) gruende.push(ergebnis.imHaus > 1 ? `${ergebnis.imHaus} Personen noch im Haus` : 'Person noch im Haus');

  if (gruende.length) return { rank, lauf: anforderung.folge ? 0 : lauf, ziel: rank + 1, zaehlt: false, gerissen: anforderung.folge && lauf > 0, grund: gruende.join(', '), befoerdert: false, zurueck: false };
  const neuLauf = lauf + 1;
  if (neuLauf >= anforderung.einsaetze) return { rank: rank + 1, lauf: 0, ziel: rank + 1, zaehlt: true, gerissen: false, grund: '', befoerdert: true, zurueck: false, gezaehlt: neuLauf };
  return { rank, lauf: neuLauf, ziel: rank + 1, zaehlt: true, gerissen: false, grund: '', befoerdert: false, zurueck: false, gezaehlt: neuLauf }
}

// Text für das Hauptmenü: nächster Dienstgrad und Fortschritt.
function laufbahnMenuText() {
  const rank = SPIELSTAND.rank | 0;
  if (rank >= HOECHSTER_DIENSTGRAD) return 'Höchster Dienstgrad erreicht';
  const anforderung = LAUFBAHN[rank + 1];
  return `Nächster Dienstgrad: ${rankName(rank + 1)} · ${SPIELSTAND.lauf | 0} / ${laufbahnBedingung(anforderung)}`
}

// Dienstgrad, den eine einzelne Wertung „wert wäre“ (nur für den Computer-Trupp im Zuschauen-Modus).
const dienstgradNachProzent = (prozent, allesErledigt) => {
  let stufe = 0;
  while (stufe < HOECHSTER_DIENSTGRAD && prozent >= LAUFBAHN[stufe + 1].prozent && (!LAUFBAHN[stufe + 1].alles || allesErledigt)) stufe++;
  return stufe
};

// Liefert den Namen eines Dienstgrads passend zum Geschlecht im Profil (m/w/d).
// Nimmt ohne Angabe das Geschlecht aus dem gespeicherten Profil und wählt die passende Namensliste.
const rankName = (stufe, geschlecht) => {
  geschlecht = geschlecht || SPIELSTAND.prof.g;
  return geschlecht === 'w' ? DIENSTGRADE_W[stufe] : geschlecht === 'd' ? DIENSTGRADE_D[stufe] : DIENSTGRADE[stufe][0]
};

// Zeichnet das Abzeichen für einen Dienstgrad als kleines Bild (Schulterstück mit Litze und Balken oder Sternen).
// Malt Pixel für Pixel Hintergrund, Litze und dann je nach Dienstgrad Sterne oder Balken auf eine Leinwand.
function zeichneAbzeichen(stufe) {
  const [, balken, balkenFarbe, litze] = DIENSTGRADE[stufe];
  const mitSternen = balken === 'wf' || balken === 'sbi';
  const hoehe = mitSternen ? 15 : [19, 19, 26, 32][balken],
    breite = 46;
  const leinwand = leinwandNeu(breite + 2, hoehe + 3),
    kontext = leinwand.getContext('2d');

  // Füllt ein Rechteck in der angegebenen Farbe.
  // Setzt die Füllfarbe und malt das Rechteck auf den Kontext.
  const rechteck = (x, y, rechteckBreite, rechteckHoehe, farbe) => {
    kontext.fillStyle = farbe;
    kontext.fillRect(x, y, rechteckBreite, rechteckHoehe)
  };

  rechteck(2, 2, breite, hoehe + 1, 'rgba(0,0,0,.35)');
  rechteck(0, 0, breite, hoehe, FARBE_UMRISS);
  rechteck(1, 1, breite - 2, hoehe - 2, '#1c2b5c');
  for (let y = 1; y < hoehe - 1; y++)
    for (let x = 1; x < breite - 1; x++)
      if ((x + y * 2) % 5 === 0) rechteck(x, y, 1, 1, '#22346c');
  rechteck(1, 1, breite - 2, 1, '#2d4386');
  rechteck(1, hoehe - 2, breite - 2, 1, '#141f45');

  const rand = 3;
  rechteck(rand, rand, breite - 2 * rand, 1, litze.h);
  rechteck(rand, hoehe - rand - 1, breite - 2 * rand, 1, litze.l);
  rechteck(rand, rand, 1, hoehe - 2 * rand, litze.b);
  rechteck(breite - rand - 1, rand, 1, hoehe - 2 * rand, litze.l);
  for (let x = rand + 2; x < breite - rand; x += 4) rechteck(x, rand, 1, 1, litze.b);

  if (mitSternen) {
    const stern = ["...k...", "..kwk..", ".kkwkk.", "kwwlbbk", ".kkbkk.", "..kbk..", "...k..."];
    for (const sternX of (balken === 'wf' ? [22] : [15, 30])) {
      stern.forEach((zeile, zeilenNr) => [...zeile].forEach((zeichen, spalte) => {
        const farbe = {
          k: FARBE_UMRISS,
          w: litze.h,
          b: litze.b,
          l: litze.l
        } [zeichen];
        if (farbe) rechteck(sternX - 3 + spalte, 4 + zeilenNr, 1, 1, farbe)
      }))
    }
    return leinwand
  }

  const balkenHoehe = 4,
    abstand = 3,
    gesamtHoehe = balken * balkenHoehe + (balken - 1) * abstand;
  let y = Math.round((hoehe - gesamtHoehe) / 2);
  for (let i = 0; i < balken; i++) {
    const x = 8;
    rechteck(x - 1, y - 1, 32, balkenHoehe + 2, FARBE_UMRISS);
    rechteck(x, y, 30, balkenHoehe, balkenFarbe.b);
    rechteck(x, y, 30, 1, balkenFarbe.h);
    rechteck(x, y + balkenHoehe - 1, 30, 1, balkenFarbe.l);
    for (let streifenX = x + 3; streifenX < x + 30; streifenX += 6) rechteck(streifenX, y + 1, 1, 2, balkenFarbe.h);
    y += balkenHoehe + abstand
  }

  return leinwand
}
