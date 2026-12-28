/* =====================================================================
   F2Y – Feuer in Pixelstadt · sprites.js
   ---------------------------------------------------------------------
   Grundbausteine und alle Grafiken des Spiels.

   Inhalt
   - Spielfeld-Maße und kleine Helfer ($, zufallsZahl, zufallsElement), die alle Dateien nutzen
   - PALETTE: Farbpalette. Jeder Buchstabe in einer Figurenzeile steht für eine Farbe.
   - spriteAusZeilen(): baut aus 16 Textzeilen à 16 Zeichen eine 16×16-Pixelgrafik
   - Figuren: Trupp (mit Blickrichtungen), Führungskräfte, Personen, Kind, Katze
   - ICON: Bilder der Ausrüstung im Gerätehaus
   - Böden, Wände, Fenster, Türen und Möbel (MOEBEL), die direkt gezeichnet werden

   Figuren ändern: In den Textzeilen steht '.' für durchsichtig, jeder andere
   Buchstabe für eine Farbe aus PALETTE (z. B. k = Umriss, r = Rot, Y = Gelb).
   Varianten wie Fluchthaube, Westenfarbe oder Blickrichtung werden aus den
   Grundzeilen per Ersetzen erzeugt – es reicht, die Grundfigur zu ändern.

   Wird als erste Datei geladen. Alle Dateien teilen sich einen gemeinsamen
   globalen Bereich; die Reihenfolge der <script>-Tags in index.html zählt.
   ===================================================================== */
// KACHEL_PX: Kachelgröße in Pixeln · UMRISS_FARBE: Umrissfarbe
const KACHEL_PX = 16,
  UMRISS_FARBE = '#181018';
// Spielfeld des aktuellen Einsatzes (setzt useLevel in haus.js):
// SPALTEN×REIHEN Kacheln, davon HAUS_REIHEN Reihen Gebäude und 2 Reihen Straße · BILD_BREITE×BILD_HOEHE Bildgröße · KACHEL_ANZAHL Anzahl Kacheln
let SPALTEN = 14,
  REIHEN = 16,
  HAUS_REIHEN = 14,
  BILD_BREITE = SPALTEN * KACHEL_PX,
  BILD_HOEHE = REIHEN * KACHEL_PX,
  KACHEL_ANZAHL = SPALTEN * REIHEN;

// Alle Einsätze; jede Datei in js/einsaetze/ trägt sich hier ein
const LEVELS = {};

// Kurzform für document.getElementById: liefert das HTML-Element mit dieser id.
// Reicht den Namen direkt an document.getElementById weiter.
const $ = elementId => document.getElementById(elementId);

// Zufall: zufallsZahl() liefert 0…1, zufallsElement(liste) ein zufälliges Element.
// zufallsElement würfelt mit zufallsZahl() einen Index zwischen 0 und Länge−1 und gibt dieses Element zurück.
const zufallsZahl = Math.random,
  zufallsElement = liste => liste[Math.floor(zufallsZahl() * liste.length)];

// Farbpalette: Buchstabe → Farbe. Wird von spriteAusZeilen() beim Umsetzen der Textzeilen benutzt.
const PALETTE = {
  k: UMRISS_FARBE,
  w: '#ffffff',
  l: '#c8c8d8',
  y: '#ffd800',
  n: '#2a3a9a',
  N: '#182060',
  s: '#ffc090',
  S: '#e08a5a',
  h: '#8a4a1a',
  p: '#ff6aa0',
  P: '#c83a70',
  b: '#3a8aff',
  B: '#1a50c0',
  e: '#9a9ab0',
  E: '#5a5a70',
  c: '#ff9a2a',
  C: '#c86010',
  r: '#e82a2a',
  R: '#a01818',
  o: '#ff7010',
  g: '#3ab04a',
  Q: '#eef3cf',
  q: '#b9c48e',
  V: '#cfeaf4',
  Y: '#ffe040',
  O: '#c89a00',
  W: '#fffbe0',
  F: '#e02810',
  // Schwarze Katze: Fell und heller Glanz
  z: '#34303e',
  Z: '#5e5a70'
};

// Erzeugt eine unsichtbare Zeichenfläche (Canvas) der Größe breite×hoehe.
// Legt ein canvas-Element an, das nicht ins Dokument gehängt wird, und setzt seine Maße.
function leinwandNeu(breite, hoehe) {
  const leinwand = document.createElement('canvas');
  leinwand.width = breite;
  leinwand.height = hoehe;

  return leinwand
}

// Baut aus Textzeilen (16 Zeichen je Zeile) eine 16×16-Pixelgrafik; '.' bleibt durchsichtig.
// Geht jede Zeile Zeichen für Zeichen durch und setzt für jedes Zeichen mit PALETTE-Farbe ein Pixel.
function spriteAusZeilen(zeilen) {
  const leinwand = leinwandNeu(16, 16),
    kontext = leinwand.getContext('2d');

  zeilen.forEach((zeile, j) => [...zeile.padEnd(16, '.').slice(0, 16)].forEach((zeichen, i) => {
    if (PALETTE[zeichen]) {
      kontext.fillStyle = PALETTE[zeichen];
      kontext.fillRect(i, j, 1, 1)
    }
  }));

  return leinwand
}

// Spiegelt eine 16×16-Grafik waagerecht (z. B. Blick nach links aus Blick nach rechts).
// Zeichnet die Vorlage mit negativer x-Skalierung in eine neue Zeichenfläche.
function spiegeln(vorlage) {
  const leinwand = leinwandNeu(16, 16),
    kontext = leinwand.getContext('2d');

  kontext.scale(-1, 1);
  kontext.drawImage(vorlage, -16, 0);

  return leinwand
}

// Färbt alle sichtbaren Pixel einer Grafik einfarbig ein (Wärmebild-Darstellung).
// Kopiert die Vorlage und übermalt sie im Modus 'source-in', sodass nur deckende Pixel die Farbe bekommen.
function ganzEinfaerben(vorlage, farbe) {
  const leinwand = leinwandNeu(16, 16),
    kontext = leinwand.getContext('2d');

  kontext.drawImage(vorlage, 0, 0);
  kontext.globalCompositeOperation = 'source-in';
  kontext.fillStyle = farbe;
  kontext.fillRect(0, 0, 16, 16);

  return leinwand
}

// Atemschutzgeräteträger von oben (Grundfigur, Flasche grau) – Vorlage für Trupp und Führungskräfte
const TF_ZEILEN = [
  "....kkkkkkkk....",
  "...kwwwwwwwwk...",
  "..kwwwwwwwwwlk..",
  "..kwwrrrrrrwlk..",
  "..kwwwwwwwwwlk..",
  "..klwwwwwwwllk..",
  "...kNNNNNNNNk...",
  "..knnkeeeeknnk..",
  ".knnnkeEEeknnnk.",
  ".knyykeEEekyynk.",
  ".knnnkeEEeknnnk.",
  ".kNkkkeeeekkkNk.",
  "..kkknnnnnnkkk..",
  "...knnyyyynnk...",
  "...kNNk..kNNk...",
  "...kkkk..kkkk..."
];

// Wie TF_ZEILEN, aber mit gelber Pressluftflasche (Zeilen 7–11): e→Y, E→O
const TF_GELB_ZEILEN = TF_ZEILEN.map((zeile, j) => j >= 7 && j <= 11 ? zeile.replace(/e/g, 'Y').replace(/E/g, 'O') : zeile);

// Ansprechbarer Erwachsener, aufrecht (folgt dem Trupp)
const ERW_AUFRECHT_ZEILEN = [
  ".....kkkkkk.....",
  "....khhhhhhk....",
  "....khsssshk....",
  "....kskssksk....",
  "....kssssssk....",
  ".....kssssk.....",
  "...kkppppppkk...",
  "..kppkppppkppk..",
  "..kppkppppkppk..",
  "..kskkppppkksk..",
  "..kk.kbbbbk.kk..",
  "....kbbbbbbk....",
  "....kbbkkbbk....",
  "....kbbkkbbk....",
  "....kkk..kkk...."
];

// Ansprechbarer Erwachsener, kauernd (wartet in der Ecke)
const ERW_KAUERND_ZEILEN = [
  "",
  "",
  "",
  "",
  ".....kkkkkk.....",
  "....khhhhhhk....",
  "....khsssshk....",
  "....kskssksk....",
  "...kppkkkkppk...",
  "..kpppssssppppk.",
  "..kppkbbbbkppk..",
  "..kppkbbbbkppk..",
  "...kkkbbbbkkk...",
  "....kbbkkbbk....",
  "....kkk..kkk...."
];

// Bewusstlose Person, liegend
const LIEGEND_ZEILEN = [
  "",
  "",
  "",
  "",
  ".kkkkk....kkk...",
  "khhhhhk..kssk...",
  "khsssskkkppkkkk.",
  "khkksskppppPbbbk",
  "khsssskppppPbbbk",
  "khhhhhkkkkkkkkkk",
  ".kkkkk..kssk....",
  "........kkk....."
];

// Truppführer am Boden liegend (Atemschutznotfall): Bauchlage, Kopf links, ein Arm zur Seite gestreckt,
// Beine gespreizt, gelbe Flasche auf dem Rücken, roter Helmstreifen.
const TF_LIEGEND_ZEILEN = [
  "",
  "",
  "......kkkk......",
  ".....ksnnk......",
  "......kknnk.kkk.",
  ".kkkk..knnkknyNk",
  "kwwwwkknynnnnyNk",
  "kwrwwlkYYYYnnkk.",
  "kwrwwlkYOOYnkk..",
  "kwrwwlkYYYYnnkkk",
  "kwwwwkknynnknnyk",
  ".kkkkknnkkkkkkk.",
  "...ksnnk........",
  "...kkkk........."
];

// Truppmann am Boden liegend (Atemschutznotfall): Seitenlage, Kopf links mit Maskenfenster, Flasche hinter dem Rücken,
// ein Arm nach vorn, Beine leicht versetzt.
const TM_LIEGEND_ZEILEN = [
  "",
  "",
  "",
  "......kkkkkk....",
  ".kkkkkYYYYYYkkk.",
  "kwwwwkYOOOOYknnk",
  "kwwwwlkkkkkknnNk",
  "kwwwwlknnynnnnyk",
  "kVVVkknnynnkkkkk",
  ".kkkkknnynnnnnyk",
  "..kknnnkkkkknnyk",
  ".ksnnnkk...kkkk.",
  ".kkkkkk........."
];

// Zieht einer Figur die Fluchthaube über: in Zeilen von…bis (Spalten spalteVon…spalteBis) wird Haar h→c und Haut s→V.
// Ersetzt in den betroffenen Zeilen Zeichen für Zeichen die Haar- und Hautfarbe, alle anderen Zeilen bleiben gleich.
const haubenZeilen = (figurZeilen, zeileVon, zeileBis, spalteVon = 0, spalteBis = 16) => figurZeilen.map((zeile, j) => j < zeileVon || j > zeileBis ? zeile : [...zeile].map((zeichen, i) => i < spalteVon || i >= spalteBis ? zeichen : zeichen === 'h' ? 'c' : zeichen === 's' ? 'V' : zeichen).join(''));

// Ältere liegende Person (früherer Entwurf, dient als Vorlage)
const ALT_ZEILEN = [
  "",
  "",
  "",
  "",
  ".kkkk...........",
  "khhhhk.kkkkkkkk.",
  "khssskkspppPbbbk",
  "khskskkppppPbbbk",
  "khssskkspppPbbbk",
  "khhhhk.kkkkkkkk.",
  ".kkkk..........."
];

// Kind, das sich versteckt hat
const KIND_ZEILEN = [
  "",
  "",
  "",
  ".....kkkkkk.....",
  "....khhhhhhk....",
  "....khsssshk....",
  "....kskssksk....",
  "....kssssssk....",
  ".....kssssk.....",
  "....kyyyyyyk....",
  "...ksyyyyyysk...",
  "...kkyyyyyykk...",
  "....kbbbbbbk....",
  "....kbbkkbbk....",
  "....kkk..kkk...."
];
const PERSON_ZEILEN = LIEGEND_ZEILEN;

// Atemschutzgeräteträger von vorn (Blick nach unten); TF_SEITE_ZEILEN darunter: Seitenansicht (Blick nach rechts)
const TF_VORN_ZEILEN = [
  '....kkkkkkkk....',
  '...kwwwwwwwwk...',
  '..kwwwwwwwwwlk..',
  '..kwwrrrrrrwlk..',
  '..kkkkkkkkkkkk..',
  '...kEVVVVVVEk...',
  '...kEVkVVkVEk...',
  '...kNEEkkEENk...',
  '..knnNkEEkNnnk..',
  '.knnnnyyyynnnnk.',
  '.knyynnnnnnyynk.',
  '.knnnnnnnnnnnnk.',
  '.kskkkkkkkkkksk.',
  '...knnyyyynnk...',
  '...kNNk..kNNk...',
  '...kkkk..kkkk...'
],
  TF_SEITE_ZEILEN = [
    '....kkkkkkk.....',
    '...kwwwwwwwk....',
    '..kwwwwwwwwwkk..',
    '..kwrrrrwwwwVk..',
    '..kkkkkkEEEVk...',
    '..kYkNkEEEEk....',
    '.kYYkNNkEkk.....',
    '.kYOknnnnnnk....',
    '.kYOknnnnnnnk...',
    '.kYOknyyyynnsk..',
    '.kYOknnnnnnkk...',
    '..kkkkkkkkkk....',
    '....knnyynnk....',
    '...kNNk.kNNk....',
    '..kNNk...kNNk...',
    '..kkkk...kkkkk..'
  ];

// Erzeugt die vier Blickrichtungen {u,d,r,l} einer Figur; zeileAendern tauscht Farben, waermeFarbe färbt fürs Wärmebild ein.
// Baut Rücken-, Vorder- und Seitenansicht aus den Vorlagen und gewinnt die Ansicht nach links durch Spiegeln.
const blickrichtungen = (zeileAendern, waermeFarbe) => {
  const einfaerben = grafik => waermeFarbe ? ganzEinfaerben(grafik, waermeFarbe) : grafik,
    hoch = einfaerben(spriteAusZeilen(TF_GELB_ZEILEN.map(zeileAendern))),
    runter = einfaerben(spriteAusZeilen(TF_VORN_ZEILEN.map(zeileAendern))),
    rechts = einfaerben(spriteAusZeilen(TF_SEITE_ZEILEN.map(zeileAendern)));

  return {
    u: hoch,
    d: runter,
    r: rechts,
    l: spiegeln(rechts)
  }
};

// Ermittelt die Laufrichtung von Kachel vonKachel nach Kachel nachKachel: 'u' hoch, 'd' runter, 'l' links, 'r' rechts.
// Vergleicht den waagerechten mit dem senkrechten Abstand und nimmt die Achse mit dem größeren.
const richtungVon = (vonKachel, nachKachel) => {
  const dx = kachelSpalte(nachKachel) - kachelSpalte(vonKachel),
    dy = kachelZeile(nachKachel) - kachelZeile(vonKachel);

  return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')
};

// FIGUREN: alle Figuren-Grafiken (Trupp, Führungskräfte, Personen, Katze, Feuer usw.)
const FIGUREN = {
  tf: spriteAusZeilen(TF_GELB_ZEILEN),
  tm: spriteAusZeilen(TF_GELB_ZEILEN.map(zeile => zeile.replace(/r/g, 'w'))),
  el: spriteAusZeilen(TF_ZEILEN.map(zeile => zeile.replace(/n/g, 'y').replace(/N/g, 'C'))),
  pers: spriteAusZeilen(PERSON_ZEILEN),
  persH: spriteAusZeilen(PERSON_ZEILEN.map(zeile => zeile.replace(/h/g, 'c'))),
  kid: spriteAusZeilen(KIND_ZEILEN),
  kidH: spriteAusZeilen(KIND_ZEILEN.map(zeile => zeile.replace(/h/g, 'c'))),
  cat: spriteAusZeilen([
    "",
    "",
    "",
    "",
    ".kzk...kzk......",
    ".kZzkkkzZk......",
    ".kzzzzzzzk......",
    ".kzyzzzyzk......",
    ".kzzzpzzzk......",
    ".kzzzzzzzk......",
    "..kkzzzzkk......",
    ".kzZzzzzZzk.....",
    ".kzZzzzzZzkkk...",
    ".kzzzzzzzzzkZzk.",
    ".kkzzkkzzkk.kk..",
    "..kkk..kkk......"
  ]),
  f1: spriteAusZeilen([
    "......k.........",
    ".....kok........",
    ".....kYok...k...",
    "....kYYok..kok..",
    "...kYYWYok.kYok.",
    "..kooYWWYokkYYok",
    "..koYYWWYYokYYok",
    ".kooYYWWWYYooYok",
    ".koYYWWWWWYYYook",
    ".kooYYWWWYYYooFk",
    "..koYYYWYYYYoFFk",
    "..kooYYYYYYooFFk",
    "...kooYYYYooFFk.",
    "...kFooooooooFk.",
    "....kFFFFFFFFk..",
    ".....kkkkkkkk..."
  ])
};

// Zweites Feuerbild (gespiegelt) – im Wechsel ergibt das das Flackern
FIGUREN.f2 = spiegeln(FIGUREN.f1);

// Führungskräfte: ff = Fahrzeugführer (orange), zf = Zugführer (rot); dazu Personen mit Fluchthaube
FIGUREN.ff = spriteAusZeilen(TF_ZEILEN.map(zeile => zeile.replace(/n/g, 'c').replace(/N/g, 'C')));
FIGUREN.zf = spriteAusZeilen(TF_ZEILEN.map(zeile => zeile.replace(/n/g, 'r').replace(/N/g, 'R')));
FIGUREN.persH = spriteAusZeilen(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7));
FIGUREN.old = spriteAusZeilen(LIEGEND_ZEILEN.map(zeile => zeile.replace(/h/g, 'l').replace(/p/g, 'b').replace(/P/g, 'B')));
FIGUREN.oldH = spriteAusZeilen(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7).map(zeile => zeile.replace(/p/g, 'b').replace(/P/g, 'B')));
FIGUREN.adU = spriteAusZeilen(ERW_AUFRECHT_ZEILEN);
FIGUREN.adUH = spriteAusZeilen(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5));
FIGUREN.adC = spriteAusZeilen(ERW_KAUERND_ZEILEN);
FIGUREN.adCH = spriteAusZeilen(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7));

// ICON: Bilder der Ausrüstung für das Gerätehaus und die Aktionsknöpfe
const ICON = {
  schlauch: spriteAusZeilen([
    "",
    "....kkkkkkk.....",
    "..kkyyyyyyykk...",
    ".kyyccccccyyk..",
    ".kycykkkkkkycyk.",
    "kycyk.....kkycyk",
    "kycyk......kycyk",
    "kycyk......kycyk",
    "kycyk......kycyk",
    ".kycykkkkkkycyk.",
    ".kyyCyyyyyyCyykk",
    "..kkyccccccykelk",
    "....kkkkkkkkklek",
    "............kkk."
  ]),
  rohr: spriteAusZeilen([
    "",
    "........kkkkk...",
    ".......krrrrrk..",
    ".......krk.krk..",
    "......krk..krk..",
    ".kkk.kkkkkkkkkkk",
    "krrrkkEEeEkkkkEk",
    "krWrkEeEekkrkkEk",
    "krrrkkEEeEkkkkEk",
    ".kkk.kkkkkkkkkkk",
    ".......krrk.....",
    ".......krrk.....",
    "......krRrk.....",
    "......krrRk.....",
    "......krRrk.....",
    "......kkkkk....."
  ]),
  funk: spriteAusZeilen([
    "......kk........",
    "......kek.......",
    "......kek.......",
    "......kek.......",
    "....kkkkkkkk....",
    "....kEEEEEEk....",
    "....kEbbbbEk....",
    "....kEbBWbEk....",
    "....kEEEEEEk....",
    "....kEkEkEEk....",
    "....kEEEEEEk....",
    "....kEkEkEEk....",
    "....kEEEEEEk....",
    "....kErEEEEk....",
    "....kkkkkkkk...."
  ]),
  halligan: spriteAusZeilen([
    "...kkkkkkkkk....",
    "..kllllllllek...",
    "..kkkkleekkkk...",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    "......klek......",
    ".....kklekk.....",
    ".....klkklk.....",
    ".....kk..kk....."
  ]),
  vorhang: spriteAusZeilen([
    "",
    "..kkkkkkkkkkkk..",
    "..kEEEEEEEEEEk..",
    "..kkkkkkkkkkkk..",
    "...krrrrrrrrk...",
    "...krrrrrrrrk...",
    "...krWWWWWWrk...",
    "...krrrrrrrrk...",
    "...krrrrrrrrk...",
    "...krWWWWWWrk...",
    "...krrrrrrrrk...",
    "...kkkkkkkkkk...",
    "..kEk......kEk..",
    "..kEk......kEk..",
    "..kkk......kkk.."
  ]),
  wbk: spriteAusZeilen([
    "",
    "",
    "..kkkkkkkkkkk...",
    ".kEEEEEEEEEEEk..",
    ".kEkkkkkkkkEEk..",
    ".kEkBbcYWkkEEk..",
    ".kEkbcYWYkkEEk..",
    ".kEkcYWYckkEEk..",
    ".kEkkkkkkkkEEk..",
    ".kEEEEEEEEEyEk..",
    ".kkkkkkEEkkkkk..",
    ".......kEEk.....",
    ".......kEEk.....",
    ".......kEEk.....",
    ".......kkkk....."
  ]),
  lampe: spriteAusZeilen([
    "",
    "",
    "",
    "",
    "..........kkk...",
    ".........kYWWk..",
    "kkkkkkkkkYWWWWk.",
    "kEEEEEEEkYWWWWk.",
    "kEyEEEEEkYWWWWk.",
    "kEEEEEEEkYWWWWk.",
    "kkkkkkkkkYWWWWk.",
    ".........kYWWk..",
    "..........kkk..."
  ]),
  haube: spriteAusZeilen([
    "",
    "....kkkkkkkk....",
    "...kcccccccck...",
    "..kcccccccccck..",
    "..kckkkkkkkkck..",
    "..kckbbbbbbkck..",
    "..kckbWbbbbkck..",
    "..kckbbbbbbkck..",
    "..kckkkkkkkkck..",
    "..kcccccccccck..",
    "..kcccEEEEccck..",
    "..kcccEEEEccck..",
    "...kcccccccck...",
    "....kkkkkkkk...."
  ]),
  tuch: spriteAusZeilen([
    "",
    "",
    "",
    ".kk..........kk.",
    "klkkkkkkkkkkkklk",
    "kkcccccccccccckk",
    ".kcCcccccccccCk.",
    ".kcccccccccccck.",
    ".kcCcccccccccCk.",
    ".kcccccccccccck.",
    "kkcCcccccccccCkk",
    "klkkkkkkkkkkkklk",
    ".kk..........kk."
  ]),
  leine: spriteAusZeilen([
    "..........www...",
    "......kkkkw..w..",
    ".....kEllEk...w.",
    "....kEkkkkEk..b.",
    "...kEkkkkkkEk.w.",
    "..kEkkkkkkkkEkb.",
    "..kEkkkkkkkkEkw.",
    "..kyyyyyyyyyykb.",
    "..kYYYYYYYYYYkw.",
    "..kEkkkkkkkkEkb.",
    "..kEkkkkkkkkEk.w",
    "..kEEkkkkkkEEk.b",
    "...kkkkkkkkkk..w",
    "..............ww"
  ]),
  // Symbol des Feuerlöschers: roter Behälter mit grauem Griff, schwarzem Schlauch und weißem Etikett.
  loescher: spriteAusZeilen([
    ".....kkkk.......",
    "....kEeeEkkk....",
    ".....kEEk..kk...",
    "....kkrrkk..k...",
    "...krrrrrrk.k...",
    "...krWrrrRk.k...",
    "...krrrrrRk.k...",
    "...kwwwwwwk.kk..",
    "...kwkkkkwk.kEk.",
    "...kwwwwwwk..k..",
    "...krrrrrRk.....",
    "...krrrrrRk.....",
    "...krrrrrRk.....",
    "...kRRRRRRk.....",
    "....kkkkkk......"
  ]),
  // Symbol des Überdrucklüfters: rundes Gehäuse mit drei roten Flügeln und gelber Nabe.
  // Wird nicht aus Textzeilen gebaut, sondern Pixel für Pixel aus Kreis- und Spiralformeln gezeichnet.
  luefter: (() => {
    const leinwand = leinwandNeu(16, 16),
      kontext = leinwand.getContext('2d'),
      rechteck = (x, y, breite, hoehe, farbe) => {
        kontext.fillStyle = farbe;
        kontext.fillRect(x, y, breite, hoehe)
      };

    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const abstand = Math.hypot(x - 7.5, y - 7.5);
        if (abstand < 8) rechteck(x, y, 1, 1, abstand > 6.6 ? UMRISS_FARBE : abstand > 5.6 ? '#5a5a70' : '#c8c8d8')
      }

    for (let fluegel = 0; fluegel < 3; fluegel++) {
      const winkel = fluegel * 2.094;
      for (let radius = 1.2; radius < 5.4; radius += .4) {
        const x = 7.5 + Math.cos(winkel + radius * .25) * radius,
          y = 7.5 + Math.sin(winkel + radius * .25) * radius;
        rechteck(Math.round(x), Math.round(y), 2, 2, '#e82a2a')
      }
    }

    rechteck(6, 6, 4, 4, UMRISS_FARBE);
    rechteck(7, 7, 2, 2, '#ffd800');

    return leinwand
  })()
};

// st = Sicherheitstrupp (cyan), rt = Schlauchtrupp (grün)
FIGUREN.st1 = spriteAusZeilen(TF_GELB_ZEILEN.map(zeile => zeile.replace(/r/g, 'c')));
FIGUREN.st2 = FIGUREN.st1;
FIGUREN.rt1 = spriteAusZeilen(TF_GELB_ZEILEN.map(zeile => zeile.replace(/r/g, 'g')));
FIGUREN.rt2 = FIGUREN.rt1;
ICON.rtrupp = FIGUREN.rt1;

// Blickrichtungen für Truppführer (tfD), Truppmann (tmD) und Schlauchtrupp (rtD)
FIGUREN.tfD = blickrichtungen(zeile => zeile);
FIGUREN.tmD = blickrichtungen(zeile => zeile.replace(/r/g, 'w'));
FIGUREN.rtD = blickrichtungen(zeile => zeile.replace(/r/g, 'g'));
// Sicherheitstrupp mit Blickrichtung (beim Anlaufen nach einem Mayday oder Atemschutznotfall)
FIGUREN.stD = blickrichtungen(zeile => zeile.replace(/r/g, 'c'));
// Truppführer (tfL) und Truppmann (tmL) am Boden liegend (Atemschutznotfall)
FIGUREN.tfL = spriteAusZeilen(TF_LIEGEND_ZEILEN);
FIGUREN.tmL = spriteAusZeilen(TM_LIEGEND_ZEILEN);

// WAERMEBILD_FIGUREN: Figuren im Wärmebild (orange eingefärbt)
const WAERMEBILD_FIGUREN = {
  tfD: blickrichtungen(zeile => zeile, '#ffb040'),
  tmD: blickrichtungen(zeile => zeile.replace(/r/g, 'w'), '#ffb040'),
  tf: ganzEinfaerben(FIGUREN.tf, '#ffb040'),
  tm: ganzEinfaerben(FIGUREN.tm, '#ffb040'),
  tfL: ganzEinfaerben(FIGUREN.tfL, '#ffb040'),
  tmL: ganzEinfaerben(FIGUREN.tmL, '#ffb040'),
  pers: ganzEinfaerben(FIGUREN.pers, '#fff6c0'),
  kid: ganzEinfaerben(FIGUREN.kid, '#fff6c0'),
  cat: ganzEinfaerben(FIGUREN.cat, '#ffe070'),
  adU: ganzEinfaerben(FIGUREN.adU, '#fff6c0'),
  adC: ganzEinfaerben(FIGUREN.adC, '#fff6c0')
};

// Bayer-Matrix 4×4: Rastermuster für den gepixelten Rauch
const BAYER_MATRIX = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

// Liefert Zeichenhelfer für einen Zeichenkontext: rechteck, umriss (Rechteck mit Umriss) und koerper (Möbelkörper mit Schatten).
// Baut drei kleine Funktionen, die alle auf denselben Kontext malen, und gibt sie als Objekt zurück.
function zeichenHelfer(kontext) {
  // Füllt ein Rechteck in der angegebenen Farbe.
  // Setzt die Füllfarbe des Kontexts und ruft fillRect auf.
  const rechteck = (x, y, breite, hoehe, farbe) => {
    kontext.fillStyle = farbe;
    kontext.fillRect(x, y, breite, hoehe)
  };

  // Zeichnet ein Rechteck mit dunklem 1-Pixel-Umriss.
  // Malt erst die volle Fläche in Umrissfarbe UMRISS_FARBE und darüber das um einen Pixel kleinere Innere.
  const umriss = (x, y, breite, hoehe, farbe) => {
    rechteck(x, y, breite, hoehe, UMRISS_FARBE);
    rechteck(x + 1, y + 1, breite - 2, hoehe - 2, farbe)
  };

  // Zeichnet einen Möbelkörper schräg von oben: Oberseite, Lichtkante, Vorderseite und Schatten.
  // Legt zuerst den halbdurchsichtigen Schatten unten/rechts, dann den umrandeten Körper und darauf die Streifen.
  const koerper = (x, y, breite, hoehe, oben, vorne, licht, vorderHoehe = 4) => {
    rechteck(x + 1, y + hoehe, breite - 1, 1, 'rgba(24,16,24,.35)');
    rechteck(x + breite, y + 2, 1, hoehe - 1, 'rgba(24,16,24,.35)');

    umriss(x, y, breite, hoehe, oben);
    rechteck(x + 1, y + 1, breite - 2, 1, licht);
    rechteck(x + 1, y + hoehe - 1 - vorderHoehe, breite - 2, vorderHoehe, vorne);
    rechteck(x + 1, y + hoehe - 1 - vorderHoehe, breite - 2, 1, UMRISS_FARBE)
  };

  return {
    rechteck,
    umriss,
    koerper
  }
}

// Bodenbeläge: Holz, Küchenfliesen, Badfliesen, Flur, Teppich, Außenfläche.
// Jede Funktion bekommt den Zeichenkontext und die Kachel (kachelX, kachelY) und malt deren 16×16 Pixel.
const BOEDEN = {
  // Zeichnet Holzdielen.
  // Füllt die Kachel holzfarben und setzt vier Dielenreihen mit Licht-, Schattenkante und versetzter Fuge.
  holz(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#f0b048');
    for (let j = 0; j < 4; j++) {
      rechteck(X, Y + j * 4, 16, 1, '#f8c870');
      rechteck(X, Y + j * 4 + 3, 16, 1, '#c07a28');
      rechteck(X + ((kachelX * 5 + j * 7 + kachelY * 3) % 12) + 2, Y + j * 4, 1, 3, '#c07a28')
    }
  },
  // Zeichnet Küchenfliesen im blau-weißen Schachbrett.
  // Malt vier 8×8-Fliesen abwechselnd farbig und legt oben einen leichten Schatten darüber.
  kueche(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) rechteck(X + i * 8, Y + j * 8, 8, 8, (i + j) % 2 ? '#3a8aff' : '#f4f4f8');
    rechteck(X, Y, 16, 1, 'rgba(0,0,0,.08)')
  },
  // Zeichnet kleine hellblaue Badfliesen.
  // Malt ein 4×4-Raster aus Fliesen, jede mit dunklerer Fuge oben und links.
  bad(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        rechteck(X + i * 4, Y + j * 4, 4, 4, '#bfeaf0');
        rechteck(X + i * 4, Y + j * 4, 4, 1, '#8acbd6');
        rechteck(X + i * 4, Y + j * 4, 1, 4, '#8acbd6')
      }
  },
  // Zeichnet die hellen Flurfliesen.
  // Malt vier 8×8-Fliesen mit grauer Fuge oben und links.
  flur(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        rechteck(X + i * 8, Y + j * 8, 8, 8, '#ecebf2');
        rechteck(X + i * 8, Y + j * 8, 8, 1, '#c8c8d8');
        rechteck(X + i * 8, Y + j * 8, 1, 8, '#c8c8d8')
      }
  },
  // Zeichnet den Läufer im Flur: roter Teppichstreifen mit Fransen auf den Fliesen (zwei Kacheln breit).
  // Malt erst Flurfliesen, dann die passende Hälfte des Läufers (Spalte 6 = linke Hälfte) samt Borte, Muster und Fransen an den Enden.
  laeufer(kontext, kachelX, kachelY) {
    BOEDEN.flur(kontext, kachelX, kachelY);

    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX, linkeHaelfte = kachelX === 6;
    const startX = linkeHaelfte ? X + 4 : X, breite = 12;

    rechteck(startX, Y, breite, 16, '#b8302a');
    rechteck(linkeHaelfte ? startX : startX + breite - 1, Y, 1, 16, '#ffd070');
    rechteck(linkeHaelfte ? startX + 2 : startX + breite - 3, Y, 1, 16, '#e8b040');
    for (let j = 0; j < 4; j++) rechteck(linkeHaelfte ? startX + 4 : startX, Y + j * 4 + 1, 8, 2, (kachelY + j) % 2 ? '#d04a3a' : '#8a2020');

    if (kachelY === 4 || kachelY === 10)
      for (let versatz = 0; versatz < breite; versatz += 2) rechteck(startX + versatz, kachelY === 4 ? Y - 1 : Y + 15, 1, 2, '#ffd070')
  },
  // Zeichnet einen grünen Teppich.
  // Malt ein 4×4-Schachbrett aus hell- und dunkelgrünen Feldern.
  teppich(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) rechteck(X + i * 4, Y + j * 4, 4, 4, (i + j) % 2 ? '#2fb36a' : '#8ae0a0')
  },
  // Zeichnet die graue Außenfläche (Gehweg, Straße).
  // Füllt die Kachel grau, setzt helle Kanten oben und links und einen kleinen dunklen Fleck.
  aussen(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#9aa0ae');
    rechteck(X, Y, 16, 1, '#b8bec8');
    rechteck(X, Y, 1, 16, '#b8bec8');
    rechteck(X + 5, Y + 9, 2, 1, '#8a909e')
  }
};

// Zeichnet eine Wasserpfütze nach dem Löschen, die sich mit Pfützen auf Nachbarkacheln verbindet.
// Reicht die Fläche bis zum Rand, wo nebenan auch eine Pfütze liegt, und franst die übrigen Ränder pixelweise aus.
// pfuetzen: Nachschlagetabelle Kachelnummer → Pfütze vorhanden.
function puddle(kontext, kachelX, kachelY, pfuetzen) {
  const {
    rechteck
  } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX, hatPfuetze = (dx, dy) => pfuetzen[kachelNr(kachelX + dx, kachelY + dy)];
  const vonX = hatPfuetze(-1, 0) ? 0 : 2,
    bisX = hatPfuetze(1, 0) ? 16 : 14,
    vonY = hatPfuetze(0, -1) ? 0 : 3,
    bisY = hatPfuetze(0, 1) ? 16 : 13;

  for (let y = vonY; y < bisY; y++)
    for (let x = vonX; x < bisX; x++) {
      const amRand = (x === vonX && !hatPfuetze(-1, 0)) || (x === bisX - 1 && !hatPfuetze(1, 0)) || (y === vonY && !hatPfuetze(0, -1)) || (y === bisY - 1 && !hatPfuetze(0, 1));
      if (amRand && ((x * 7 + y * 3 + kachelX) % 3 === 0)) continue;
      rechteck(X + x, Y + y, 1, 1, amRand ? 'rgba(20,70,190,.9)' : 'rgba(50,130,250,.75)')
    }

  rechteck(X + 5, Y + 5, 3, 1, '#ffffff');
  rechteck(X + 5, Y + 6, 1, 1, '#ffffff');
  rechteck(X + 9, Y + 9, 2, 1, 'rgba(255,255,255,.8)')
}

// Zeichnet Brandspuren auf eine abgebrannte Kachel.
// Färbt nach einem festen Rechenmuster etwa zwei Fünftel der Pixel dunkelbraun.
function scorch(kontext, kachelX, kachelY) {
  const {
    rechteck
  } = zeichenHelfer(kontext);

  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++)
      if ((i + j * 3 + kachelX) % 5 < 2) rechteck(kachelX * KACHEL_PX + i, kachelY * KACHEL_PX + j, 1, 1, 'rgba(60,30,14,.85)')
}

// Zeichnet ein Glutnest: glimmende Punkte auf der verbrannten Kachel. Je eher es wieder aufflammt, desto mehr glühen.
function glutZeichnen(kontext, kachel, takt) {
  const {
    rechteck
  } = zeichenHelfer(kontext),
    x = kachelSpalte(kachel) * KACHEL_PX,
    y = kachelZeile(kachel) * KACHEL_PX,
    punkte = [[4, 6], [10, 9], [7, 12], [11, 4], [3, 11], [8, 5], [13, 12]].slice(0, Math.max(2, 8 - ZUSTAND.m.glut[kachel]));
  punkte.forEach(([px, py], nummer) => {
    const hell = (takt + nummer) % 4 < 2;
    rechteck(x + px - 1, y + py, 4, 2, '#8a1c08');
    rechteck(x + px, y + py - 1, 2, 4, '#8a1c08');
    rechteck(x + px, y + py, 2, 2, hell ? '#ffd040' : '#ff6a1a')
  })
}

// Zeichnet den Rußschleier einer kontaminierten Kachel: grau-brauner Belag mit dunkleren Rußflecken.
// Bleibt bis zum Einsatzende sichtbar, auch wenn der Rauch längst abgezogen ist.
function russSchleier(kontext, kachelX, kachelY) {
  const {
    rechteck
  } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

  rechteck(X, Y, 16, 16, 'rgba(70,60,52,.38)');
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++)
      if ((i * 7 + j * 5 + kachelX * 3 + kachelY * 11) % 13 < 2) rechteck(X + i, Y + j, 1, 1, 'rgba(40,32,28,.55)')
}

// Holzfarben der Innenwände (WAND_HOLZ) und ihrer Lichtkante (WAND_LICHT)
const WAND_HOLZ = '#8a5426',
  WAND_LICHT = '#b07a40';

// Zeichnet Rasen um das Haus.
// Füllt die Kachel grün und setzt zwei hell/dunkel abgesetzte Halme an von der Kachel abhängigen Stellen.
function grass(kontext, kachelX, kachelY) {
  const {
    rechteck
  } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

  rechteck(X, Y, 16, 16, '#3a9a4a');
  rechteck(X + ((kachelX * 7 + kachelY * 3) % 12) + 1, Y + ((kachelX * 5 + kachelY * 11) % 12) + 2, 2, 1, '#6ac87a');
  rechteck(X + ((kachelX * 3 + kachelY * 7) % 11) + 2, Y + ((kachelX * 11 + kachelY * 5) % 11) + 3, 1, 2, '#2a7a3a')
}

// Zwischenspeicher: für jede Wandkachel die angrenzenden Böden je Viertel (für wandUntergrund)
let VIERTEL_BOEDEN = null;

// Ermittelt einmalig, welcher Boden in jedem Viertel einer Wandkachel zu sehen ist.
// Prüft je Viertel die diagonale und die zwei geraden Nachbarkacheln; Ergebnis je Viertel: Bodenkachel, -2 = draußen, -1 = Rasen.
function viertelBoeden() {
  if (VIERTEL_BOEDEN) return VIERTEL_BOEDEN;

  VIERTEL_BOEDEN = [];
  for (let kachel = 0; kachel < SPALTEN * HAUS_REIHEN; kachel++) {
    const x = kachelSpalte(kachel),
      y = kachelZeile(kachel),
      viertelQuellen = [];

    for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1]
      ]) {
      let quelle = -1;
      for (const [nachbarX, nachbarY] of [
          [x + dx, y + dy],
          [x + dx, y],
          [x, y + dy]
        ]) {
        if (!imSpielfeld(nachbarX, nachbarY)) continue;

        const typ = MAP[kachelNr(nachbarX, nachbarY)].t;
        if (typ === 'floor') {
          quelle = kachelNr(nachbarX, nachbarY);
          break
        }
        if (typ === 'out' || typ === 'truck') {
          quelle = -2;
          break
        }
      }
      viertelQuellen.push(quelle)
    }

    VIERTEL_BOEDEN.push(viertelQuellen)
  }

  return VIERTEL_BOEDEN
}

// Zeichnet unter einer Wand die passenden Böden der angrenzenden Räume.
// Beschneidet die Zeichenfläche nacheinander auf jedes Viertel und malt dort den Boden aus viertelBoeden (oder Außenfläche bzw. Rasen).
// ohneInnen: Viertel zu Räumen bleiben dunkel (unerkundete Außenwand verrät keine Böden).
function wandUntergrund(kontext, kachelX, kachelY, ohneInnen) {
  const viertelQuellen = viertelBoeden()[kachelNr(kachelX, kachelY)],
    X = kachelX * KACHEL_PX,
    Y = kachelY * KACHEL_PX;

  viertelQuellen.forEach((quelle, viertel) => {
    kontext.save();
    kontext.beginPath();
    kontext.rect(X + (viertel & 1) * 8, Y + (viertel >> 1) * 8, 8, 8);
    kontext.clip();

    if (quelle >= 0 && ohneInnen) {
      kontext.fillStyle = '#0b0716';
      kontext.fillRect(X, Y, KACHEL_PX, KACHEL_PX)
    } else if (quelle >= 0) BOEDEN[RAUM_BODEN[MAP[quelle].room]](kontext, kachelX, kachelY);
    else if (quelle === -2) BOEDEN.aussen(kontext, kachelX, kachelY);
    else grass(kontext, kachelX, kachelY);

    kontext.restore()
  })
}

// Prüft, ob an (x,y) eine Wand, ein Fenster oder eine Tür ist (zum Verbinden der Wandstücke).
// Schaut nur innerhalb des Gebäudes (y < HAUS_REIHEN) nach dem Kacheltyp in MAP.
const istWandartig = (x, y) => imSpielfeld(x, y) && y < HAUS_REIHEN && ['wall', 'win', 'door'].includes(MAP[kachelNr(x, y)].t);

// Zeichnet die sichtbare Stirnseite einer Wand (Putz mit Kante).
// Malt einen 5 Pixel hohen Streifen und darauf helle, braune und dunkle Linien.
function wandStirn(kontext, x, y, breite) {
  const {
    rechteck
  } = zeichenHelfer(kontext);

  rechteck(x, y, breite, 5, '#e6d8b8');
  rechteck(x, y, breite, 1, '#b8a888');
  rechteck(x, y + 3, breite, 1, '#a87a48');
  rechteck(x, y + 4, breite, 1, UMRISS_FARBE)
}

// Zeichnet ein Wandstück und verbindet es mit den Nachbarwänden.
// Sammelt je nach Nachbarwand oben/unten/links/rechts Umriss- und Füllrechtecke, malt die Stirnseite und darüber Umriss, Holz und Lichtkante.
// verbunden: prüft, ob nach (x,y) ein Wandstück anschließt (Standard: jede Wand; bei unerkundeten Außenwänden nur andere Außenwände).
function wandStueck(kontext, kachelX, kachelY, verbunden = istWandartig) {
  const {
    rechteck
  } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX, wandOben = verbunden(kachelX, kachelY - 1), wandUnten = verbunden(kachelX, kachelY + 1), wandLinks = verbunden(kachelX - 1, kachelY), wandRechts = verbunden(kachelX + 1, kachelY);
  const umrisse = [
      [5, 5, 6, 6]
    ],
    flaechen = [
      [6, 6, 4, 4]
    ];

  if (wandOben) {
    umrisse.push([5, 0, 6, 11]);
    flaechen.push([6, 0, 4, 10])
  }
  if (wandUnten) {
    umrisse.push([5, 5, 6, 11]);
    flaechen.push([6, 6, 4, 10])
  }
  if (wandLinks) {
    umrisse.push([0, 5, 11, 6]);
    flaechen.push([0, 6, 10, 4])
  }
  if (wandRechts) {
    umrisse.push([5, 5, 11, 6]);
    flaechen.push([6, 6, 10, 4])
  }

  if (wandLinks || wandRechts || (!wandOben && !wandUnten)) {
    const vonX = wandLinks ? 0 : 5,
      bisX = wandRechts ? 16 : 11;
    wandStirn(kontext, X + vonX, Y + 11, bisX - vonX)
  }

  umrisse.forEach(([versatzX, versatzY, breite, hoehe]) => rechteck(X + versatzX, Y + versatzY, breite, hoehe, UMRISS_FARBE));
  flaechen.forEach(([versatzX, versatzY, breite, hoehe]) => rechteck(X + versatzX, Y + versatzY, breite, hoehe, WAND_HOLZ));

  if (wandOben || wandUnten) rechteck(X + 6, Y + (wandOben ? 0 : 6), 1, wandOben && wandUnten ? 16 : 10, WAND_LICHT);
  if (wandLinks || wandRechts) rechteck(X + (wandLinks ? 0 : 6), Y + 6, wandLinks && wandRechts ? 16 : 10, 1, WAND_LICHT)
}

// Liefert einen Zeichenhelfer, mit dem senkrechte und waagerechte Türen/Fenster dieselben Maße nutzen.
// Die Maße gelten für die senkrechte Lage; bei waagerechter Lage tauscht der Helfer quer und längs.
function querLaengsZeichner(kontext, kachelX, kachelY, senkrecht) {
  const X = kachelX * KACHEL_PX,
    Y = kachelY * KACHEL_PX;

  // Füllt ein Rechteck quer/längs zur Wand, gedreht je nach Lage der Wand.
  // Senkrecht: quer = x, längs = y; waagerecht umgekehrt.
  return (querVersatz, laengsVersatz, querMass, laengsMass, farbe) => {
    kontext.fillStyle = farbe;
    if (senkrecht) kontext.fillRect(X + querVersatz, Y + laengsVersatz, querMass, laengsMass);
    else kontext.fillRect(X + laengsVersatz, Y + querVersatz, laengsMass, querMass)
  }
}

// Zeichnet ein Fenster im Zustand 'zu', 'offen' oder 'geplatzt'.
// Malt erst das Wandstück; waagerechte Fenster bekommen eine Ansicht mit Scheibe und Brüstung, senkrechte eine schmale Draufsicht über querLaengsZeichner().
function winDraw(kontext, kachelX, kachelY, zustand, senkrecht, verbunden) {
  wandStueck(kontext, kachelX, kachelY, verbunden);

  if (!senkrecht) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 2, Y + 4, 12, 7, UMRISS_FARBE);
    rechteck(X + 3, Y + 5, 10, 5, zustand === 'zu' ? '#9ad8ff' : zustand === 'offen' ? '#2a3a6a' : '#2a2030');
    rechteck(X + 2, Y + 11, 12, 4, UMRISS_FARBE);
    rechteck(X + 3, Y + 11, 10, 3, zustand === 'zu' ? '#7ac0f0' : zustand === 'offen' ? '#1a2450' : '#2a2030');

    if (zustand === 'zu') {
      rechteck(X + 7, Y + 5, 2, 9, '#7a4418');
      rechteck(X + 3, Y + 5, 10, 1, '#ffffff');
      rechteck(X + 4, Y + 11, 2, 2, '#ffffff')
    }
    if (zustand === 'offen') {
      rechteck(X + 3, Y + 11, 2, 3, '#9ad8ff');
      rechteck(X + 11, Y + 11, 2, 3, '#9ad8ff')
    }
    if (zustand === 'geplatzt') {
      rechteck(X + 3, Y + 11, 3, 2, '#9ad8ff');
      rechteck(X + 10, Y + 12, 2, 2, '#9ad8ff');
      rechteck(X + 8, Y + 6, 2, 2, '#9ad8ff')
    }

    return
  }

  const zeichne = querLaengsZeichner(kontext, kachelX, kachelY, senkrecht);
  zeichne(4, 1, 8, 14, UMRISS_FARBE);

  if (zustand === 'zu') {
    zeichne(5, 2, 6, 12, '#9ad8ff');
    zeichne(5, 7, 6, 2, '#7a4418');
    zeichne(5, 2, 1, 12, '#ffffff');
    zeichne(6, 3, 2, 2, '#ffffff')
  }
  if (zustand === 'offen') {
    zeichne(5, 2, 6, 12, '#2a3a6a');
    zeichne(5, 2, 6, 2, '#9ad8ff');
    zeichne(5, 12, 6, 2, '#9ad8ff')
  }
  if (zustand === 'geplatzt') {
    zeichne(5, 2, 6, 12, '#2a2030');
    zeichne(5, 2, 3, 3, '#9ad8ff');
    zeichne(8, 10, 3, 4, '#9ad8ff');
    zeichne(6, 7, 2, 2, '#9ad8ff')
  }
}

// Zeichnet eine Tür im Zustand 'zu', 'offen', 'vorhang' (Rauchvorhang) oder 'kaputt'; haus = Haustür, art = Türart ('holz', 'wohnung', 'massiv', 'brandschutz').
// Setzt die Türpfosten an beide Enden und malt dann je nach Zustand Türblatt, Rauchvorhang oder Trümmer; die Haustür ist nur eine rote Schwelle.
function doorDraw(kontext, kachelX, kachelY, zustand, senkrecht, haus, art, keil) {
  // Türblatt: helles Holz (Zimmertür), dunkles Holz (Wohnungstür), rotbraunes Holz (massive Tür) oder graues Stahlblech (Brandschutztür)
  const [blatt, blattHell, blattDunkel] = {
    wohnung: ['#7a4626', '#9a5e34', '#4a2a16'],
    massiv: ['#a0482a', '#cc7048', '#64281a'],
    brandschutz: ['#8a8aa0', '#c8c8d8', '#5a5a70']
  } [art] || ['#c07a38', '#e0a060', '#8a5426'];

  const zeichne = querLaengsZeichner(kontext, kachelX, kachelY, senkrecht);

  // Zeichnet einen Türpfosten am oberen bzw. unteren Ende der Türkachel.
  // Malt ein dunkles Rechteck mit Holzfüllung an der passenden Stelle.
  const pfosten = oben => {
    if (oben) {
      zeichne(5, 0, 6, 3, UMRISS_FARBE);
      zeichne(6, 0, 4, 2, WAND_HOLZ)
    } else {
      zeichne(5, 13, 6, 3, UMRISS_FARBE);
      zeichne(6, 14, 4, 2, WAND_HOLZ)
    }
  };

  if (haus) {
    if (istWandartig(kachelX - 1, kachelY) && MAP[kachelNr(kachelX - 1, kachelY)].t === 'wall') pfosten(true);
    if (istWandartig(kachelX + 1, kachelY) && MAP[kachelNr(kachelX + 1, kachelY)].t === 'wall') pfosten(false);

    const {
      rechteck
    } = zeichenHelfer(kontext);
    rechteck(kachelX * KACHEL_PX + 1, kachelY * KACHEL_PX + 12, 14, 4, '#e82a2a');
    rechteck(kachelX * KACHEL_PX + 2, kachelY * KACHEL_PX + 13, 12, 1, '#a01818');

    return
  }

  pfosten(true);
  pfosten(false);

  if (zustand === 'zu') {
    zeichne(5, 2, 6, 12, UMRISS_FARBE);
    zeichne(6, 3, 4, 10, blatt);
    zeichne(6, 3, 1, 10, blattHell);
    zeichne(8, 8, 1, 2, '#ffd800');
    // Brandschutztür: Querrippe im Stahlblech; massive Tür: zwei Querbalken; Wohnungstür: Türspion
    if (art === 'brandschutz') zeichne(6, 5, 4, 1, blattDunkel);
    if (art === 'massiv') {
      zeichne(6, 5, 4, 1, blattDunkel);
      zeichne(6, 11, 4, 1, blattDunkel)
    }
    if (art === 'wohnung') zeichne(8, 5, 1, 1, '#c8c8d8')
  }
  if (zustand === 'offen') {
    zeichne(6, 2, 9, 3, UMRISS_FARBE);
    zeichne(7, 3, 7, 1, blatt);
    zeichne(13, 3, 1, 1, '#ffd800');
    // Holzkeil unter dem Türblatt
    if (keil) {
      zeichne(9, 5, 5, 4, UMRISS_FARBE);
      zeichne(10, 5, 3, 3, '#ffc060')
    }
  }
  if (zustand === 'vorhang') {
    zeichne(4, 1, 8, 14, UMRISS_FARBE);
    zeichne(5, 2, 6, 12, '#e82a2a');
    for (let j = 4; j < 14; j += 3) zeichne(5, j, 6, 1, '#ffd800')
  }
  if (zustand === 'kaputt') {
    zeichne(6, 3, 2, 3, '#b06a2e');
    zeichne(8, 10, 2, 3, '#8a5426');
    zeichne(7, 7, 1, 1, '#b06a2e');
    zeichne(9, 4, 1, 2, '#8a5426')
  }
}

// MOEBEL: Möbel. n = Name, w×h = Größe in Kacheln, d() = Zeichenfunktion
const MOEBEL = {
  bett: {
    n: 'Bett',
    w: 1,
    h: 2,
    // Zeichnet ein Einzelbett (1×2 Kacheln) von oben.
    // Malt den blauen Bettkörper, darauf Kopfteil, Kissen und Querstreifen der Decke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 30, '#3a8aff', '#1a50c0', '#7ab0ff', 3);
      umriss(X + 1, Y + 1, 14, 6, '#a06030');
      rechteck(X + 2, Y + 2, 12, 1, '#c88a50');
      umriss(X + 3, Y + 6, 10, 6, '#ffffff');
      rechteck(X + 4, Y + 10, 8, 1, '#c8c8d8');
      rechteck(X + 2, Y + 13, 12, 1, UMRISS_FARBE);
      for (let j = 15; j < 27; j += 3) rechteck(X + 3 + (j % 2) * 2, Y + j, 9, 1, '#1a50c0')
    }
  },
  doppelbett: {
    n: 'Doppelbett',
    w: 2,
    h: 2,
    // Zeichnet ein Doppelbett (2×2 Kacheln) von oben.
    // Malt den rosa Bettkörper, darauf Kopfteil, zwei Kissen und ein Punktmuster auf der Decke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 30, '#ff6aa0', '#c83a70', '#ff9ac0', 3);
      umriss(X + 1, Y + 1, 30, 6, '#a06030');
      rechteck(X + 2, Y + 2, 28, 1, '#c88a50');
      umriss(X + 3, Y + 6, 11, 6, '#ffffff');
      umriss(X + 18, Y + 6, 11, 6, '#ffffff');
      rechteck(X + 2, Y + 13, 28, 1, UMRISS_FARBE);
      for (let j = 15; j < 27; j += 3)
        for (let i = (j % 2) * 2; i < 26; i += 4) rechteck(X + 3 + i, Y + j, 2, 1, '#c83a70')
    }
  },
  schrank: {
    n: 'Kleiderschrank',
    w: 2,
    h: 1,
    // Zeichnet einen Kleiderschrank (2×1 Kacheln) schräg von oben.
    // Malt einen Holzkörper mit hoher Vorderseite, die Mittelfuge und zwei gelbe Griffe.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c07a38', '#8a5426', '#e0a060', 8);
      rechteck(X + 16, Y + 6, 1, 8, UMRISS_FARBE);
      rechteck(X + 13, Y + 9, 2, 2, '#ffd800');
      rechteck(X + 18, Y + 9, 2, 2, '#ffd800')
    }
  },
  kommode: {
    n: 'Kommode',
    w: 1,
    h: 1,
    // Zeichnet eine Kommode schräg von oben.
    // Malt einen Holzkörper und teilt die Vorderseite mit einer Fuge in zwei Schubladen mit Griffen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 14, 13, '#c07a38', '#8a5426', '#e0a060', 7);
      rechteck(X + 2, Y + 10, 12, 1, UMRISS_FARBE);
      rechteck(X + 7, Y + 8, 2, 1, '#ffd800');
      rechteck(X + 7, Y + 12, 2, 1, '#ffd800')
    }
  },
  nachttisch: {
    n: 'Nachttisch',
    w: 1,
    h: 1,
    // Zeichnet einen Nachttisch mit Lampe schräg von oben.
    // Malt einen kleinen Holzkörper und darauf eine gelbe Lampe mit hellem Schirm.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 3, Y + 5, 10, 10, '#c07a38', '#8a5426', '#e0a060', 4);
      umriss(X + 5, Y + 1, 6, 6, '#ffd800');
      rechteck(X + 6, Y + 2, 4, 2, '#fffbe0');
      rechteck(X + 7, Y + 12, 2, 1, '#ffd800')
    }
  },
  schreibtisch: {
    n: 'Schreibtisch',
    w: 2,
    h: 1,
    // Zeichnet einen Schreibtisch (2×1 Kacheln) mit Bildschirm und Papier.
    // Malt die Tischplatte und darauf einen Monitor mit blauem Bild und ein weißes Blatt.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 30, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      umriss(X + 4, Y + 1, 10, 7, '#5a5a70');
      rechteck(X + 5, Y + 2, 8, 4, '#7ad0ff');
      umriss(X + 18, Y + 5, 8, 5, '#ffffff');
      rechteck(X + 19, Y + 7, 6, 1, '#c8c8d8')
    }
  },
  stuhl: {
    n: 'Stuhl',
    w: 1,
    h: 1,
    // Zeichnet einen Stuhl schräg von oben.
    // Malt die Lehne als umrandetes Rechteck und darunter die Sitzfläche als Möbelkörper.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      umriss(X + 4, Y + 2, 8, 5, '#a86a34');
      koerper(X + 3, Y + 6, 10, 8, '#c07a38', '#8a5426', '#e0a060', 3)
    }
  },
  sofa: {
    n: 'Sofa',
    w: 2,
    h: 1,
    // Zeichnet ein blaues Sofa (2×1 Kacheln).
    // Malt den Sofakörper, die beiden Armlehnen und eine Fuge zwischen den Polstern.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 30, 13, '#3a8aff', '#1a50c0', '#7ab0ff', 5);
      umriss(X + 1, Y + 2, 4, 13, '#1a50c0');
      umriss(X + 27, Y + 2, 4, 13, '#1a50c0');
      rechteck(X + 16, Y + 4, 1, 6, '#1a50c0')
    }
  },
  sessel: {
    n: 'Sessel',
    w: 1,
    h: 1,
    // Zeichnet einen roten Sessel.
    // Malt den Sesselkörper und links und rechts je eine Armlehne.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 14, 13, '#e82a2a', '#a01818', '#ff7a7a', 5);
      umriss(X + 1, Y + 2, 3, 13, '#a01818');
      umriss(X + 12, Y + 2, 3, 13, '#a01818')
    }
  },
  couchtisch: {
    n: 'Couchtisch',
    w: 1,
    h: 1,
    // Zeichnet einen Couchtisch.
    // Malt eine kleine Holzplatte mit einem weißen Gegenstand darauf.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 4, 12, 9, '#e0a060', '#a86a34', '#f0c080', 3);
      umriss(X + 5, Y + 5, 4, 3, '#ffffff')
    }
  },
  tv: {
    n: 'Fernseher',
    w: 2,
    h: 1,
    // Zeichnet einen Fernseher auf einem Lowboard (2×1 Kacheln).
    // Malt das Holzmöbel und darüber den Bildschirm mit blauem Bild und Lichtreflex.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 7, 30, 8, '#7a4418', '#5a3416', '#a06030', 3);
      umriss(X + 6, Y + 1, 20, 9, '#181018');
      rechteck(X + 8, Y + 3, 16, 5, '#3a8aff');
      rechteck(X + 9, Y + 4, 4, 1, '#7ad0ff')
    }
  },
  regal: {
    n: 'Bücherregal',
    w: 2,
    h: 1,
    // Zeichnet ein Bücherregal (2×1 Kacheln).
    // Malt den Regalkörper mit zwei Fächern und füllt jedes Fach mit acht bunten, versetzt hohen Büchern.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#7a4418', '#7a4418', '#a06030', 0);
      const buchFarben = ['#e82a2a', '#3a8aff', '#2fb36a', '#ffd800', '#ff6aa0'];
      for (let fach = 0; fach < 2; fach++) {
        rechteck(X + 3, Y + 3 + fach * 6, 26, 5, '#5a3416');
        for (let i = 0; i < 8; i++) rechteck(X + 3 + i * 3 + (fach % 2), Y + 4 + fach * 6 + (i % 2), 2, 4 - (i % 2), buchFarben[(i + fach * 2) % 5])
      }
    }
  },
  esstisch: {
    n: 'Esstisch',
    w: 2,
    h: 1,
    // Zeichnet einen Esstisch (2×1 Kacheln) mit zwei Gedecken.
    // Malt die Tischplatte und darauf zwei weiße Teller.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 30, 11, '#e0a060', '#a86a34', '#f0c080', 3);
      umriss(X + 6, Y + 5, 6, 4, '#ffffff');
      umriss(X + 20, Y + 5, 6, 4, '#ffffff')
    }
  },
  arbeitsplatte: {
    n: 'Küchenzeile',
    w: 1,
    h: 1,
    // Zeichnet ein Stück Küchenzeile.
    // Malt einen hellen Körper mit hoher Front, Schubladenkante und Griff.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 16, 14, '#c8c8d8', '#e8e8f0', '#ffffff', 8);
      rechteck(X + 3, Y + 9, 10, 1, '#9a9ab0');
      rechteck(X + 7, Y + 11, 2, 1, UMRISS_FARBE)
    }
  },
  herd: {
    n: 'Herd',
    w: 1,
    h: 1,
    // Zeichnet einen Herd mit Backofen.
    // Malt den Herdkörper, zwei Kochfelder (eins rot glühend) und das Backofenfenster.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 16, 14, '#5a5a70', '#e8e8f0', '#7a7a90', 7);
      umriss(X + 2, Y + 2, 5, 4, '#e82a2a');
      umriss(X + 9, Y + 2, 5, 4, UMRISS_FARBE);
      umriss(X + 4, Y + 9, 8, 4, '#2a2030')
    }
  },
  spuele: {
    n: 'Spüle',
    w: 1,
    h: 1,
    // Zeichnet eine Spüle.
    // Malt den Unterschrank, das hellblaue Becken und den Wasserhahn.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 16, 14, '#c8c8d8', '#e8e8f0', '#ffffff', 6);
      umriss(X + 3, Y + 2, 10, 6, '#9ad8ff');
      rechteck(X + 7, Y + 1, 2, 2, '#9a9ab0')
    }
  },
  kuehlschrank: {
    n: 'Kühlschrank',
    w: 1,
    h: 1,
    // Zeichnet einen Kühlschrank.
    // Malt einen weißen Körper mit hoher Front, die Fuge zwischen den Türen und den Griff.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 10);
      rechteck(X + 2, Y + 8, 12, 1, '#9a9ab0');
      rechteck(X + 12, Y + 6, 1, 6, '#9a9ab0')
    }
  },
  wanne: {
    n: 'Badewanne',
    w: 2,
    h: 1,
    // Zeichnet eine Badewanne (2×1 Kacheln).
    // Malt den weißen Wannenkörper, das Wasser mit Lichtreflex und die Armatur.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      umriss(X + 3, Y + 3, 26, 7, '#9ad8ff');
      rechteck(X + 4, Y + 4, 6, 1, '#ffffff');
      rechteck(X + 27, Y + 2, 2, 2, '#9a9ab0')
    }
  },
  wc: {
    n: 'WC',
    w: 1,
    h: 1,
    // Zeichnet eine Toilette von oben.
    // Malt Spülkasten und Becken als weiße umrandete Rechtecke mit hellblauem Wasser.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      umriss(X + 4, Y + 1, 8, 5, '#ffffff');
      rechteck(X + 5, Y + 2, 6, 1, '#e8e8f0');
      umriss(X + 4, Y + 5, 8, 10, '#ffffff');
      rechteck(X + 6, Y + 7, 4, 5, '#d8f4f8')
    }
  },
  waschbecken: {
    n: 'Waschbecken',
    w: 1,
    h: 1,
    // Zeichnet ein Waschbecken.
    // Malt den weißen Körper, das Becken und den Wasserhahn.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 2, 12, 11, '#ffffff', '#e8e8f0', '#ffffff', 3);
      umriss(X + 4, Y + 4, 8, 4, '#9ad8ff');
      rechteck(X + 7, Y + 2, 2, 2, '#9a9ab0')
    }
  },
  pflanze: {
    n: 'Pflanze',
    w: 1,
    h: 1,
    // Zeichnet eine Topfpflanze.
    // Malt den roten Topf und darüber vier versetzte grüne Blätter mit hellem Lichtpunkt.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      umriss(X + 4, Y + 9, 8, 6, '#e82a2a');
      rechteck(X + 5, Y + 10, 6, 1, '#ff7a7a');
      for (const [blattX, blattY] of [
          [2, 3],
          [8, 1],
          [9, 5],
          [4, 6]
        ]) {
        umriss(X + blattX, Y + blattY, 6, 6, '#2fb36a');
        rechteck(X + blattX + 1, Y + blattY + 1, 2, 2, '#8ae0a0')
      }
    }
  },
  spielkiste: {
    n: 'Spielkiste',
    w: 1,
    h: 1,
    // Zeichnet eine Spielzeugkiste.
    // Malt die gelbe Kiste und darüber zwei herausschauende bunte Spielsachen.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 4, 12, 11, '#ffd800', '#c8a000', '#fff080', 5);
      umriss(X + 4, Y + 1, 4, 4, '#e82a2a');
      umriss(X + 8, Y + 2, 4, 3, '#3a8aff')
    }
  },
  garderobe: {
    n: 'Garderobe',
    w: 1,
    h: 1,
    // Zeichnet eine Garderobe.
    // Malt den Holzkörper und davor zwei hängende Jacken in Rot und Blau.
    d(kontext, X, Y) {
      const {
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#7a4418', '#5a3416', '#a06030', 3);
      umriss(X + 3, Y + 3, 4, 8, '#e82a2a');
      umriss(X + 9, Y + 3, 4, 8, '#3a8aff')
    }
  }
};
