/* =====================================================================
   F2Y – Feuer in Pixelstadt · dienstgrade.js
   ---------------------------------------------------------------------
   Dienstgrade und ihre Abzeichen (nach der Dienstgradverordnung Hessen).

   DIENSTGRADE: [Name, Anzahl Balken bzw. 'wf'/'sbi' für Sterne, Balkenfarbe, Litzenfarbe, Beschreibung]
   LAUFBAHN: Anforderungen für die Beförderung zu jedem Dienstgrad (gleiche Reihenfolge)
   EINSATZPOOL: welche Einsätze ab welchem Dienstgrad vorkommen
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
  ['Stadtbrandinspektor', 'sbi', null, FARBE_SILBER, 'Funktionsabzeichen: zwei Sterne, Litze silberfarben']
];

// Weibliche Formen (DIENSTGRADE_W) und Formen für „divers“ (DIENSTGRADE_D) in derselben Reihenfolge
const DIENSTGRADE_W = ['Feuerwehrfrau-Anwärterin', 'Feuerwehrfrau', 'Oberfeuerwehrfrau', 'Hauptfeuerwehrfrau', 'Löschmeisterin', 'Oberlöschmeisterin', 'Hauptlöschmeisterin', 'Brandmeisterin', 'Oberbrandmeisterin', 'Hauptbrandmeisterin', 'Wehrführerin', 'Stadtbrandinspektorin'];
const DIENSTGRADE_D = ['Feuerwehr-Anwärter:in', 'Feuerwehrmann/-frau', 'Oberfeuerwehrmann/-frau', 'Hauptfeuerwehrmann/-frau', 'Löschmeister:in', 'Oberlöschmeister:in', 'Hauptlöschmeister:in', 'Brandmeister:in', 'Oberbrandmeister:in', 'Hauptbrandmeister:in', 'Wehrführer:in', 'Stadtbrandinspektor:in'];

// Index des höchsten Dienstgrads
const HOECHSTER_DIENSTGRAD = DIENSTGRADE.length - 1;

/* ---------- Laufbahn ----------
   Befördert wird immer nur eine Stufe, zurückgestuft wird nie. Es zählen die Einsätze seit der letzten
   Beförderung (SPIELSTAND.lauf). Ein Einsatz zählt nur, wenn das Feuer aus ist, alle Personen aus dem Haus sind
   (tot oder lebendig), mindestens eine davon lebt und die Wertung reicht. Ein Einsatz, der das verfehlt, zählt einfach nicht.
   einsaetze  so viele Einsätze müssen die Bedingung erfüllen
   prozent    Mindestprozent der Einsatzwertung
   Ein Einsatz mit Atemschutznotfall oder Mayday wegen Luftmangel zählt nie. */
const LAUFBAHN = [
  null, // Feuerwehrmann-Anwärter: Startpunkt
  { einsaetze: 1, prozent: 20 }, // Feuerwehrmann
  { einsaetze: 2, prozent: 25 }, // Oberfeuerwehrmann
  { einsaetze: 3, prozent: 30 }, // Hauptfeuerwehrmann
  { einsaetze: 3, prozent: 40 }, // Löschmeister
  { einsaetze: 3, prozent: 43 }, // Oberlöschmeister
  { einsaetze: 3, prozent: 50 }, // Hauptlöschmeister
  { einsaetze: 3, prozent: 55 }, // Brandmeister
  { einsaetze: 3, prozent: 58 }, // Oberbrandmeister
  { einsaetze: 3, prozent: 66 }, // Hauptbrandmeister
  { einsaetze: 3, prozent: 75 }, // Wehrführer
  { einsaetze: 3, prozent: 85 } // Stadtbrandinspektor
];

/* ---------- Einsatzpool ----------
   Mit jedem Dienstgrad kommen schwerere Einsätze dazu, ab Hauptbrandmeister sind alle frei.
   Freigespielte Einsätze bleiben im Pool. Reihenfolge nach der Erfolgsquote des Computer-Trupps
   (alle lebend gerettet und Feuer aus) auf Mittel und Schwer. */
const EINSATZPOOL = [
  { ab: 0, einsaetze: ['fitness', 'efh', 'keller'] }, // Anwärter
  { ab: 1, einsaetze: ['efh3', 'boutique'] }, // Feuerwehrmann
  { ab: 2, einsaetze: ['baumarkt', 'efhgarage'] }, // Oberfeuerwehrmann
  { ab: 3, einsaetze: ['efh2', 'mfh3'] }, // Hauptfeuerwehrmann
  { ab: 4, einsaetze: ['tierarzt', 'supermarkt'] }, // Löschmeister
  { ab: 5, einsaetze: ['seniorenheim', 'keller2'] }, // Oberlöschmeister
  { ab: 6, einsaetze: ['werkstatt', 'gaststaette'] }, // Hauptlöschmeister
  { ab: 7, einsaetze: ['parkhaus', 'mfh2'] }, // Brandmeister
  { ab: 8, einsaetze: ['mfh', 'mfh4'] }, // Oberbrandmeister
  { ab: 9, einsaetze: ['studenten'] } // Hauptbrandmeister
];

// Kurznamen aller Einsätze, die mit einem Dienstgrad frei sind.
const freieEinsaetze = stufe => EINSATZPOOL.filter(gruppe => gruppe.ab <= stufe).flatMap(gruppe => gruppe.einsaetze);

// Rauchgasexplosion: Sie kostet den größten Teil des Budgets (EXPLOSION_BUDGET_ANTEIL in oberflaeche.js).
const EXPLOSION = 'Rauchgasexplosion';

// Kurzer Text zur Anforderung, z. B. „3 Einsätze ab 43 %“.
const laufbahnBedingung = anforderung => `${anforderung.einsaetze} ${anforderung.einsaetze > 1 ? 'Einsätze' : 'Einsatz'} ab ${anforderung.prozent}\u00a0%`;

// Wertet einen Einsatz für die Laufbahn aus (reine Rechnung, ändert nichts).
// stand: { rank, lauf }  ergebnis: { pct, notfall, mayLuft, feuerAus, imHaus, lebend }
// Liefert { rank, lauf, ziel, zaehlt, grund, befoerdert } (dazu notfall bzw. gezaehlt).
function laufbahnWerten(stand, ergebnis) {
  const rank = Math.max(0, Math.min(HOECHSTER_DIENSTGRAD, stand.rank | 0)),
    lauf = Math.max(0, stand.lauf | 0),
    hoechster = rank >= HOECHSTER_DIENSTGRAD,
    bleibt = { rank, lauf: hoechster ? 0 : lauf, ziel: hoechster ? null : rank + 1, zaehlt: false, grund: '', befoerdert: false };

  if (ergebnis.notfall) return { ...bleibt, grund: 'Atemschutznotfall', notfall: true };
  if (hoechster) return bleibt;

  const anforderung = LAUFBAHN[rank + 1],
    gruende = [];
  if (ergebnis.mayLuft) gruende.push('die Luft reichte nicht für den Rückweg');
  if (!ergebnis.feuerAus) gruende.push(ergebnis.nurGlut ? 'Glutnester sind nicht nachgelöscht' : 'das Feuer brennt noch');
  if (ergebnis.imHaus) gruende.push(ergebnis.imHaus > 1 ? `${ergebnis.imHaus} Personen sind noch im Haus` : 'eine Person ist noch im Haus');
  if (!ergebnis.lebend) gruende.push('niemand wurde lebend gerettet');
  if (ergebnis.pct < anforderung.prozent) gruende.push(`unter ${anforderung.prozent}\u00a0%`);
  if (gruende.length) return { ...bleibt, grund: gruende.join(', ') };

  const gezaehlt = lauf + 1,
    befoerdert = gezaehlt >= anforderung.einsaetze;
  return { ...bleibt, rank: befoerdert ? rank + 1 : rank, lauf: befoerdert ? 0 : gezaehlt, zaehlt: true, befoerdert, gezaehlt }
}

// Text für das Hauptmenü: nächster Dienstgrad und Fortschritt.
function laufbahnMenuText() {
  const rank = SPIELSTAND.rank | 0;
  if (rank >= HOECHSTER_DIENSTGRAD) return 'Höchster Dienstgrad erreicht';
  const anforderung = LAUFBAHN[rank + 1];
  return `Nächster Dienstgrad: ${rankName(rank + 1)} · ${SPIELSTAND.lauf | 0} / ${laufbahnBedingung(anforderung)}, alle draußen und Feuer aus`
}

// Dienstgrad, den eine einzelne Wertung „wert wäre“ (nur für den Computer-Trupp im Zuschauen-Modus).
const dienstgradNachProzent = prozent => {
  let stufe = 0;
  while (stufe < HOECHSTER_DIENSTGRAD && prozent >= LAUFBAHN[stufe + 1].prozent) stufe++;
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
