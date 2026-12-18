/* =====================================================================
   F2Y – Feuer in Pixelstadt · dienstgrade.js
   ---------------------------------------------------------------------
   Dienstgrade und ihre Abzeichen (nach der Dienstgradverordnung Hessen).

   RANKS: [Name, Anzahl Balken bzw. 'wf'/'sbi' für Sterne, Balkenfarbe, Litzenfarbe, Beschreibung]
   TH:    Mindestprozent der Einsatzwertung je Dienstgrad (gleiche Reihenfolge)
   Wie weit man je Schwierigkeitsgrad aufsteigen kann, steht in DIFF (daten.js, cap).
   ===================================================================== */
// Farben der Abzeichen: Karmesinrot (BRED), Silber (BSIL) jeweils mit hell/dunkel; BK = Umriss
const BRED = {
    b: '#d9576a',
    h: '#f59aa6',
    l: '#a3324a'
  },
  BSIL = {
    b: '#b9c1ca',
    h: '#f2f5f8',
    l: '#7b8590'
  },
  BK = '#0e0a18';

// Alle Dienstgrade vom Anwärter bis zum Stadtbrandinspektor
const RANKS = [
  ['Feuerwehrmann-Anwärter', 0, BRED, BRED, 'Nur die Litze in Karmesinrot, noch ohne Balken'],
  ['Feuerwehrmann', 1, BRED, BRED, 'Ein Balken und Litze in Karmesinrot'],
  ['Oberfeuerwehrmann', 2, BRED, BRED, 'Zwei Balken und Litze in Karmesinrot'],
  ['Hauptfeuerwehrmann', 3, BRED, BRED, 'Drei Balken und Litze in Karmesinrot'],
  ['Löschmeister', 1, BRED, BSIL, 'Ein Balken in Karmesinrot, Litze silberfarben'],
  ['Oberlöschmeister', 2, BRED, BSIL, 'Zwei Balken in Karmesinrot, Litze silberfarben'],
  ['Hauptlöschmeister', 3, BRED, BSIL, 'Drei Balken in Karmesinrot, Litze silberfarben'],
  ['Brandmeister', 1, BSIL, BSIL, 'Ein Balken und Litze silberfarben'],
  ['Oberbrandmeister', 2, BSIL, BSIL, 'Zwei Balken und Litze silberfarben'],
  ['Hauptbrandmeister', 3, BSIL, BSIL, 'Drei Balken und Litze silberfarben'],
  ['Wehrführer', 'wf', null, BSIL, 'Funktionsabzeichen: ein Stern, Litze silberfarben'],
  ['Stadtbrandinspektor', 'sbi', null, BSIL, 'Funktionsabzeichen: zwei Sterne, Litze silberfarben – der perfekte Einsatz']
];

// Weibliche Formen (RW) und Formen für „divers“ (RD) in derselben Reihenfolge
const RW = ['Feuerwehrfrau-Anwärterin', 'Feuerwehrfrau', 'Oberfeuerwehrfrau', 'Hauptfeuerwehrfrau', 'Löschmeisterin', 'Oberlöschmeisterin', 'Hauptlöschmeisterin', 'Brandmeisterin', 'Oberbrandmeisterin', 'Hauptbrandmeisterin', 'Wehrführerin', 'Stadtbrandinspektorin'];
const RD = ['Feuerwehr-Anwärter:in', 'Feuerwehrmann/-frau', 'Oberfeuerwehrmann/-frau', 'Hauptfeuerwehrmann/-frau', 'Löschmeister:in', 'Oberlöschmeister:in', 'Hauptlöschmeister:in', 'Brandmeister:in', 'Oberbrandmeister:in', 'Hauptbrandmeister:in', 'Wehrführer:in', 'Stadtbrandinspektor:in'];

// Index des höchsten Dienstgrads
const TOP = RANKS.length - 1;

// Schwellen in Prozent der Höchstpunktzahl: ab TH[k] wird Dienstgrad k erreicht
const TH = [0, 20, 30, 40, 47, 53, 59, 65, 70, 75, 81, 88];

// Name des Dienstgrads k passend zum Geschlecht im Profil (m/w/d)
const rankName = (k, g) => {
  g = g || STORE.prof.g;
  return g === 'w' ? RW[k] : g === 'd' ? RD[k] : RANKS[k][0]
};

// Zeichnet das Abzeichen für Dienstgrad k: Schulterstück mit Litze und Balken oder Sternen
function badge(k) {
  const [, n, bar, litze] = RANKS[k];
  const star = n === 'wf' || n === 'sbi';
  const h = star ? 15 : [19, 19, 26, 32][n],
    w = 46;
  const c = off(w + 2, h + 3),
    g = c.getContext('2d');
  const r = (x, y, ww, hh, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, ww, hh)
  };
  r(2, 2, w, h + 1, 'rgba(0,0,0,.35)');
  r(0, 0, w, h, BK);
  r(1, 1, w - 2, h - 2, '#1c2b5c');
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++)
      if ((x + y * 2) % 5 === 0) r(x, y, 1, 1, '#22346c');
  r(1, 1, w - 2, 1, '#2d4386');
  r(1, h - 2, w - 2, 1, '#141f45');
  const L = 3;
  r(L, L, w - 2 * L, 1, litze.h);
  r(L, h - L - 1, w - 2 * L, 1, litze.l);
  r(L, L, 1, h - 2 * L, litze.b);
  r(w - L - 1, L, 1, h - 2 * L, litze.l);
  for (let x = L + 2; x < w - L; x += 4) r(x, L, 1, 1, litze.b);
  if (star) {
    const S = ["...k...", "..kwk..", ".kkwkk.", "kwwlbbk", ".kkbkk.", "..kbk..", "...k..."];
    for (const cx of (n === 'wf' ? [22] : [15, 30])) {
      S.forEach((row, j) => [...row].forEach((ch, i) => {
        const col = {
          k: BK,
          w: litze.h,
          b: litze.b,
          l: litze.l
        } [ch];
        if (col) r(cx - 3 + i, 4 + j, 1, 1, col)
      }))
    }
    return c
  }
  const bh = 4,
    gap = 3,
    tot = n * bh + (n - 1) * gap;
  let y = Math.round((h - tot) / 2);
  for (let i = 0; i < n; i++) {
    const x = 8;
    r(x - 1, y - 1, 32, bh + 2, BK);
    r(x, y, 30, bh, bar.b);
    r(x, y, 30, 1, bar.h);
    r(x, y + bh - 1, 30, 1, bar.l);
    for (let q = x + 3; q < x + 30; q += 6) r(q, y + 1, 1, 2, bar.h);
    y += bh + gap
  }
  return c
}
