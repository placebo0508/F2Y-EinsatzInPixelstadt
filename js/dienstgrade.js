/* =====================================================================
   F2Y – Feuer in Pixelstadt · dienstgrade.js
   ---------------------------------------------------------------------
   Dienstgrade und ihre Abzeichen (nach der Dienstgradverordnung Hessen).

   DIENSTGRADE: [Name, Anzahl Balken bzw. 'wf'/'sbi' für Sterne, Balkenfarbe, Litzenfarbe, Beschreibung]
   DIENSTGRAD_SCHWELLEN: Mindestprozent der Einsatzwertung je Dienstgrad (gleiche Reihenfolge)
   Wie weit man je Schwierigkeitsgrad aufsteigen kann, steht in DIFF (daten.js, cap).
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

// Schwellen in Prozent der Höchstpunktzahl: ab DIENSTGRAD_SCHWELLEN[k] wird Dienstgrad k erreicht
const DIENSTGRAD_SCHWELLEN = [0, 20, 30, 40, 47, 53, 59, 65, 70, 75, 81, 88];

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
