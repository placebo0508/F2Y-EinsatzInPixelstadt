/* =====================================================================
   F2Y – Feuer in Pixelstadt · sprites.js
   ---------------------------------------------------------------------
   Grundbausteine und alle Grafiken des Spiels.

   Inhalt
   - Spielfeld-Maße und kleine Helfer ($, rnd, pick), die alle Dateien nutzen
   - PAL: Farbpalette. Jeder Buchstabe in einer Figurenzeile steht für eine Farbe.
   - mk(): baut aus 16 Textzeilen à 16 Zeichen eine 16×16-Pixelgrafik
   - Figuren: Trupp (mit Blickrichtungen), Führungskräfte, Personen, Kind, Katze
   - ICON: Bilder der Ausrüstung im Gerätehaus
   - Böden, Wände, Fenster, Türen und Möbel (M), die direkt gezeichnet werden

   Figuren ändern: In den Textzeilen steht '.' für durchsichtig, jeder andere
   Buchstabe für eine Farbe aus PAL (z. B. k = Umriss, r = Rot, Y = Gelb).
   Varianten wie Fluchthaube, Westenfarbe oder Blickrichtung werden aus den
   Grundzeilen per Ersetzen erzeugt – es reicht, die Grundfigur zu ändern.

   Wird als erste Datei geladen. Alle Dateien teilen sich einen gemeinsamen
   globalen Bereich; die Reihenfolge der <script>-Tags in index.html zählt.
   ===================================================================== */
// T: Kachelgröße in Pixeln · K: Umrissfarbe
const T = 16,
  K = '#181018';
// Spielfeld des aktuellen Einsatzes (setzt useLevel in haus.js):
// C×R Kacheln, davon HR Reihen Gebäude und 2 Reihen Straße · W×H Bildgröße · N Anzahl Kacheln
let C = 14,
  R = 16,
  HR = 14,
  W = C * T,
  H = R * T,
  N = C * R;

// Alle Einsätze; jede Datei in js/einsaetze/ trägt sich hier ein
const LEVELS = {};

// Kurzform für document.getElementById
const $ = s => document.getElementById(s);

// Zufall: rnd() liefert 0…1, pick(liste) ein zufälliges Element
const rnd = Math.random,
  pick = a => a[Math.floor(rnd() * a.length)];

// Farbpalette: Buchstabe → Farbe. Wird von mk() beim Umsetzen der Textzeilen benutzt.
const PAL = {
  k: K,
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
  F: '#e02810'
};

// Erzeugt eine unsichtbare Zeichenfläche (Canvas) der Größe w×h
function off(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c
}

// Baut aus Textzeilen (16 Zeichen je Zeile) eine 16×16-Pixelgrafik; '.' bleibt durchsichtig
function mk(rows) {
  const c = off(16, 16),
    x = c.getContext('2d');
  rows.forEach((r, j) => [...r.padEnd(16, '.').slice(0, 16)].forEach((ch, i) => {
    if (PAL[ch]) {
      x.fillStyle = PAL[ch];
      x.fillRect(i, j, 1, 1)
    }
  }));
  return c
}

// Spiegelt eine 16×16-Grafik waagerecht (z. B. Blick nach links aus Blick nach rechts)
function flip(c) {
  const d = off(16, 16),
    x = d.getContext('2d');
  x.scale(-1, 1);
  x.drawImage(c, -16, 0);
  return d
}

// Färbt alle sichtbaren Pixel einer Grafik einfarbig ein (Wärmebild-Darstellung)
function tint(src, col) {
  const c = off(16, 16),
    x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = col;
  x.fillRect(0, 0, 16, 16);
  return c
}

// Atemschutzgeräteträger von oben (Grundfigur, Flasche grau) – Vorlage für Trupp und Führungskräfte
const tfG = [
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

// Wie tfG, aber mit gelber Pressluftflasche (Zeilen 7–11): e→Y, E→O
const tfR = tfG.map((r, j) => j >= 7 && j <= 11 ? r.replace(/e/g, 'Y').replace(/E/g, 'O') : r);

// Ansprechbarer Erwachsener, aufrecht (folgt dem Trupp)
const adUR = [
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
const adCR = [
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
const lyR = [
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

// Zieht einer Figur die Fluchthaube über: in Zeilen a…b (Spalten c0…c1) wird Haar h→c und Haut s→V
const hoodR = (R, a, b, c0 = 0, c1 = 16) => R.map((r, j) => j < a || j > b ? r : [...r].map((ch, i) => i < c0 || i >= c1 ? ch : ch === 'h' ? 'c' : ch === 's' ? 'V' : ch).join(''));

// Ältere liegende Person (früherer Entwurf, dient als Vorlage)
const persR0 = [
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
const kidR = [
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
const persR = lyR;

// Atemschutzgeräteträger von vorn (Blick nach unten); tfSR darunter: Seitenansicht (Blick nach rechts)
const tfDR = [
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
  tfSR = [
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

// Erzeugt die vier Blickrichtungen {u,d,r,l} einer Figur; fn tauscht Farben, tn färbt fürs Wärmebild ein
const dirSet = (fn, tn) => {
  const t = c => tn ? tint(c, tn) : c,
    u = t(mk(tfR.map(fn))),
    d = t(mk(tfDR.map(fn))),
    r = t(mk(tfSR.map(fn)));
  return {
    u,
    d,
    r,
    l: flip(r)
  }
};

// Laufrichtung von Kachel a nach Kachel b: 'u' hoch, 'd' runter, 'l' links, 'r' rechts
const dirOf = (a, b) => {
  const dx = tx(b) - tx(a),
    dy = ty(b) - ty(a);
  return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')
};

// SP: alle Figuren-Grafiken (Trupp, Führungskräfte, Personen, Katze, Feuer usw.)
const SP = {
  tf: mk(tfR),
  tm: mk(tfR.map(r => r.replace(/r/g, 'w'))),
  el: mk(tfG.map(r => r.replace(/n/g, 'y').replace(/N/g, 'C'))),
  pers: mk(persR),
  persH: mk(persR.map(r => r.replace(/h/g, 'c'))),
  kid: mk(kidR),
  kidH: mk(kidR.map(r => r.replace(/h/g, 'c'))),
  cat: mk([
    "",
    "",
    "",
    "",
    ".kck...kck......",
    ".kcckkkcck......",
    ".kccccccck......",
    ".kckccckck......",
    ".kccckccck......",
    ".kccccccck......",
    "..kkcccckk......",
    ".kcCccccCck.....",
    ".kcCccccCckkk...",
    ".kccccccccckcck.",
    ".kkcckkcckk.kk..",
    "..kkk..kkk......"
  ]),
  f1: mk([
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
SP.f2 = flip(SP.f1);

// Führungskräfte: ff = Fahrzeugführer (orange), zf = Zugführer (rot); dazu Personen mit Fluchthaube
SP.ff = mk(tfG.map(r => r.replace(/n/g, 'c').replace(/N/g, 'C')));
SP.zf = mk(tfG.map(r => r.replace(/n/g, 'r').replace(/N/g, 'R')));
SP.persH = mk(hoodR(lyR, 4, 10, 0, 7));
SP.old = mk(lyR.map(r => r.replace(/h/g, 'l').replace(/p/g, 'b').replace(/P/g, 'B')));
SP.oldH = mk(hoodR(lyR, 4, 10, 0, 7).map(r => r.replace(/p/g, 'b').replace(/P/g, 'B')));
SP.adU = mk(adUR);
SP.adUH = mk(hoodR(adUR, 0, 5));
SP.adC = mk(adCR);
SP.adCH = mk(hoodR(adCR, 4, 7));

// ICON: Bilder der Ausrüstung für das Gerätehaus und die Aktionsknöpfe
const ICON = {
  schlauch: mk([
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
  rohr: mk([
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
  funk: mk([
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
  halligan: mk([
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
  vorhang: mk([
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
  wbk: mk([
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
  lampe: mk([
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
  haube: mk([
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
  tuch: mk([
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
  leine: mk([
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
  luefter: (() => {
    const c = off(16, 16),
      g = c.getContext('2d'),
      r = (x, y, w, h, col) => {
        g.fillStyle = col;
        g.fillRect(x, y, w, h)
      };
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 8) r(x, y, 1, 1, d > 6.6 ? K : d > 5.6 ? '#5a5a70' : '#c8c8d8')
      }
    for (let a = 0; a < 3; a++) {
      const an = a * 2.094;
      for (let t = 1.2; t < 5.4; t += .4) {
        const x = 7.5 + Math.cos(an + t * .25) * t,
          y = 7.5 + Math.sin(an + t * .25) * t;
        r(Math.round(x), Math.round(y), 2, 2, '#e82a2a')
      }
    }
    r(6, 6, 4, 4, K);
    r(7, 7, 2, 2, '#ffd800');
    return c
  })()
};

// st = Sicherheitstrupp (cyan), rt = zusätzlicher Trupp (grün)
SP.st1 = mk(tfR.map(r => r.replace(/r/g, 'c')));
SP.st2 = SP.st1;
SP.rt1 = mk(tfR.map(r => r.replace(/r/g, 'g')));
SP.rt2 = SP.rt1;
ICON.rtrupp = SP.rt1;

// Feuerwehrhelm als Lebensanzeige
const HELM = mk([
  "",
  ".....kkkkkk.....",
  "...kkQQQQQQkk...",
  "..kQQQQQQQQQQk..",
  "kkkQQQQQQQQQQqk.",
  "kVVkQRRRRRRRQqk.",
  "kVVkQQQQQQRRRqqk",
  "kVVVkRRRRQQQQqqk",
  "kVVVkQQQQQkkkkqk",
  ".kVVkQQQQkEeeEkk",
  "..kkkkkkkkEEeEk.",
  "..........kEEk..",
  "...........kk...",
  "...........k....",
  "..........k....."
]);

// Helm als Bild: HELM1 = Leben vorhanden, HELM0 = Leben verloren (grau)
const HELM1 = HELM.toDataURL(),
  HELM0 = tint(HELM, '#5a5070').toDataURL();

// HTML für die Lebensanzeige: drei Helme, verlorene grau
const livesHtml = n => `<span aria-label="${n} von 3 Leben">` + [0, 1, 2].map(k => `<img class="hm" src="${k<n?HELM1:HELM0}" alt="">`).join('') + '</span>';

// Blickrichtungen für Truppführer (tfD), Truppmann (tmD) und zusätzlichen Trupp (rtD)
SP.tfD = dirSet(x => x);
SP.tmD = dirSet(x => x.replace(/r/g, 'w'));
SP.rtD = dirSet(x => x.replace(/r/g, 'g'));

// TS: Figuren im Wärmebild (orange eingefärbt)
const TS = {
  tfD: dirSet(x => x, '#ffb040'),
  tmD: dirSet(x => x.replace(/r/g, 'w'), '#ffb040'),
  tf: tint(SP.tf, '#ffb040'),
  tm: tint(SP.tm, '#ffb040'),
  pers: tint(SP.pers, '#fff6c0'),
  kid: tint(SP.kid, '#fff6c0'),
  cat: tint(SP.cat, '#ffe070'),
  adU: tint(SP.adU, '#fff6c0'),
  adC: tint(SP.adC, '#fff6c0')
};

// Bayer-Matrix 4×4: Rastermuster für den gepixelten Rauch
const BY = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

// Zeichenhelfer für eine Zeichenfläche g: r = Rechteck, ol = Rechteck mit Umriss, body = Möbelkörper mit Schatten
function G(g) {
  const r = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h)
  };
  const ol = (x, y, w, h, c) => {
    r(x, y, w, h, K);
    r(x + 1, y + 1, w - 2, h - 2, c)
  };
  const body = (x, y, w, h, top, front, hi, fh = 4) => {
    r(x + 1, y + h, w - 1, 1, 'rgba(24,16,24,.35)');
    r(x + w, y + 2, 1, h - 1, 'rgba(24,16,24,.35)');
    ol(x, y, w, h, top);
    r(x + 1, y + 1, w - 2, 1, hi);
    r(x + 1, y + h - 1 - fh, w - 2, fh, front);
    r(x + 1, y + h - 1 - fh, w - 2, 1, K)
  };
  return {
    r,
    ol,
    body
  }
}

// Bodenbeläge: Holz, Küchenfliesen, Badfliesen, Flur, Teppich, Außenfläche
const FLOOR = {
  holz(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#f0b048');
    for (let j = 0; j < 4; j++) {
      r(X, Y + j * 4, 16, 1, '#f8c870');
      r(X, Y + j * 4 + 3, 16, 1, '#c07a28');
      r(X + ((cx * 5 + j * 7 + cy * 3) % 12) + 2, Y + j * 4, 1, 3, '#c07a28')
    }
  },
  kueche(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) r(X + i * 8, Y + j * 8, 8, 8, (i + j) % 2 ? '#3a8aff' : '#f4f4f8');
    r(X, Y, 16, 1, 'rgba(0,0,0,.08)')
  },
  bad(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        r(X + i * 4, Y + j * 4, 4, 4, '#bfeaf0');
        r(X + i * 4, Y + j * 4, 4, 1, '#8acbd6');
        r(X + i * 4, Y + j * 4, 1, 4, '#8acbd6')
      }
  },
  flur(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        r(X + i * 8, Y + j * 8, 8, 8, '#ecebf2');
        r(X + i * 8, Y + j * 8, 8, 1, '#c8c8d8');
        r(X + i * 8, Y + j * 8, 1, 8, '#c8c8d8')
      }
  },
  // Läufer im Flur: roter Teppichstreifen mit Fransen auf den Fliesen (zwei Kacheln breit)
  laeufer(g, cx, cy) {
    FLOOR.flur(g, cx, cy);
    const {
      r
    } = G(g), X = cx * T, Y = cy * T, L = cx === 6;
    const x0 = L ? X + 4 : X, w = 12;
    r(x0, Y, w, 16, '#b8302a');
    r(L ? x0 : x0 + w - 1, Y, 1, 16, '#ffd070');
    r(L ? x0 + 2 : x0 + w - 3, Y, 1, 16, '#e8b040');
    for (let j = 0; j < 4; j++) r(L ? x0 + 4 : x0, Y + j * 4 + 1, 8, 2, (cy + j) % 2 ? '#d04a3a' : '#8a2020');
    if (cy === 4 || cy === 10)
      for (let k = 0; k < w; k += 2) r(x0 + k, cy === 4 ? Y - 1 : Y + 15, 1, 2, '#ffd070')
  },
  teppich(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) r(X + i * 4, Y + j * 4, 4, 4, (i + j) % 2 ? '#2fb36a' : '#8ae0a0')
  },
  aussen(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#9aa0ae');
    r(X, Y, 16, 1, '#b8bec8');
    r(X, Y, 1, 16, '#b8bec8');
    r(X + 5, Y + 9, 2, 1, '#8a909e')
  }
};

// Wasserpfütze nach dem Löschen; verbindet sich mit Pfützen auf Nachbarkacheln
function puddle(g, cx, cy, P) {
  const {
    r
  } = G(g), X = cx * T, Y = cy * T, has = (dx, dy) => P[id(cx + dx, cy + dy)];
  const x0 = has(-1, 0) ? 0 : 2,
    x1 = has(1, 0) ? 16 : 14,
    y0 = has(0, -1) ? 0 : 3,
    y1 = has(0, 1) ? 16 : 13;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const e = (x === x0 && !has(-1, 0)) || (x === x1 - 1 && !has(1, 0)) || (y === y0 && !has(0, -1)) || (y === y1 - 1 && !has(0, 1));
      if (e && ((x * 7 + y * 3 + cx) % 3 === 0)) continue;
      r(X + x, Y + y, 1, 1, e ? 'rgba(20,70,190,.9)' : 'rgba(50,130,250,.75)')
    }
  r(X + 5, Y + 5, 3, 1, '#ffffff');
  r(X + 5, Y + 6, 1, 1, '#ffffff');
  r(X + 9, Y + 9, 2, 1, 'rgba(255,255,255,.8)')
}

// Brandspuren auf einer abgebrannten Kachel
function scorch(g, cx, cy) {
  const {
    r
  } = G(g);
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++)
      if ((i + j * 3 + cx) % 5 < 2) r(cx * T + i, cy * T + j, 1, 1, 'rgba(60,30,14,.85)')
}

// Holzfarben der Innenwände (WC) und ihrer Lichtkante (WHI)
const WC = '#8a5426',
  WHI = '#b07a40';

// Rasen um das Haus
function grass(g, cx, cy) {
  const {
    r
  } = G(g), X = cx * T, Y = cy * T;
  r(X, Y, 16, 16, '#3a9a4a');
  r(X + ((cx * 7 + cy * 3) % 12) + 1, Y + ((cx * 5 + cy * 11) % 12) + 2, 2, 1, '#6ac87a');
  r(X + ((cx * 3 + cy * 7) % 11) + 2, Y + ((cx * 11 + cy * 5) % 11) + 3, 1, 2, '#2a7a3a')
}

// Zwischenspeicher: für jede Wandkachel die angrenzenden Böden je Viertel (für wallBg)
let QS = null;

// Ermittelt einmalig, welcher Boden in jedem Viertel einer Wandkachel zu sehen ist
function quadSrc() {
  if (QS) return QS;
  QS = [];
  for (let i = 0; i < C * HR; i++) {
    const x = tx(i),
      y = ty(i),
      o = [];
    for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1]
      ]) {
      let v = -1;
      for (const [a, b] of [
          [x + dx, y + dy],
          [x + dx, y],
          [x, y + dy]
        ]) {
        if (!inb(a, b)) continue;
        const t = MAP[id(a, b)].t;
        if (t === 'floor') {
          v = id(a, b);
          break
        }
        if (t === 'out' || t === 'truck') {
          v = -2;
          break
        }
      }
      o.push(v)
    }
    QS.push(o)
  }
  return QS
}

// Zeichnet unter einer Wand die passenden Böden der angrenzenden Räume
function wallBg(g, cx, cy) {
  const qs = quadSrc()[id(cx, cy)],
    X = cx * T,
    Y = cy * T;
  qs.forEach((s, k) => {
    g.save();
    g.beginPath();
    g.rect(X + (k & 1) * 8, Y + (k >> 1) * 8, 8, 8);
    g.clip();
    if (s >= 0) FLOOR[FLR[MAP[s].room]](g, cx, cy);
    else if (s === -2) FLOOR.aussen(g, cx, cy);
    else grass(g, cx, cy);
    g.restore()
  })
}

// Ist an (x,y) eine Wand, ein Fenster oder eine Tür? (zum Verbinden der Wandstücke)
const isWallish = (x, y) => inb(x, y) && y < HR && ['wall', 'win', 'door'].includes(MAP[id(x, y)].t);

// Sichtbare Stirnseite einer Wand (Putz mit Kante)
function face(g, x, y, w) {
  const {
    r
  } = G(g);
  r(x, y, w, 5, '#e6d8b8');
  r(x, y, w, 1, '#b8a888');
  r(x, y + 3, w, 1, '#a87a48');
  r(x, y + 4, w, 1, K)
}

// Zeichnet ein Wandstück und verbindet es mit den Nachbarwänden
function strip(g, cx, cy) {
  const {
    r
  } = G(g), X = cx * T, Y = cy * T, u = isWallish(cx, cy - 1), d = isWallish(cx, cy + 1), l = isWallish(cx - 1, cy), rr = isWallish(cx + 1, cy);
  const O = [
      [5, 5, 6, 6]
    ],
    F = [
      [6, 6, 4, 4]
    ];
  if (u) {
    O.push([5, 0, 6, 11]);
    F.push([6, 0, 4, 10])
  }
  if (d) {
    O.push([5, 5, 6, 11]);
    F.push([6, 6, 4, 10])
  }
  if (l) {
    O.push([0, 5, 11, 6]);
    F.push([0, 6, 10, 4])
  }
  if (rr) {
    O.push([5, 5, 11, 6]);
    F.push([6, 6, 10, 4])
  }
  if (l || rr || (!u && !d)) {
    const a = l ? 0 : 5,
      b = rr ? 16 : 11;
    face(g, X + a, Y + 11, b - a)
  }
  O.forEach(([a, b, w, h]) => r(X + a, Y + b, w, h, K));
  F.forEach(([a, b, w, h]) => r(X + a, Y + b, w, h, WC));
  if (u || d) r(X + 6, Y + (u ? 0 : 6), 1, u && d ? 16 : 10, WHI);
  if (l || rr) r(X + (l ? 0 : 6), Y + 6, l && rr ? 16 : 10, 1, WHI)
}

// Zeichenhelfer, mit dem senkrechte und waagerechte Türen/Fenster dieselben Maße nutzen
function rot(g, cx, cy, vert) {
  const X = cx * T,
    Y = cy * T;
  return (a, b, w, h, c) => {
    g.fillStyle = c;
    if (vert) g.fillRect(X + a, Y + b, w, h);
    else g.fillRect(X + b, Y + a, h, w)
  }
}

// Fenster im Zustand 'zu', 'offen' oder 'geplatzt'
function winDraw(g, cx, cy, st, vert) {
  strip(g, cx, cy);
  if (!vert) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X + 2, Y + 4, 12, 7, K);
    r(X + 3, Y + 5, 10, 5, st === 'zu' ? '#9ad8ff' : st === 'offen' ? '#2a3a6a' : '#2a2030');
    r(X + 2, Y + 11, 12, 4, K);
    r(X + 3, Y + 11, 10, 3, st === 'zu' ? '#7ac0f0' : st === 'offen' ? '#1a2450' : '#2a2030');
    if (st === 'zu') {
      r(X + 7, Y + 5, 2, 9, '#7a4418');
      r(X + 3, Y + 5, 10, 1, '#ffffff');
      r(X + 4, Y + 11, 2, 2, '#ffffff')
    }
    if (st === 'offen') {
      r(X + 3, Y + 11, 2, 3, '#9ad8ff');
      r(X + 11, Y + 11, 2, 3, '#9ad8ff')
    }
    if (st === 'geplatzt') {
      r(X + 3, Y + 11, 3, 2, '#9ad8ff');
      r(X + 10, Y + 12, 2, 2, '#9ad8ff');
      r(X + 8, Y + 6, 2, 2, '#9ad8ff')
    }
    return
  }
  const R = rot(g, cx, cy, vert);
  R(4, 1, 8, 14, K);
  if (st === 'zu') {
    R(5, 2, 6, 12, '#9ad8ff');
    R(5, 7, 6, 2, '#7a4418');
    R(5, 2, 1, 12, '#ffffff');
    R(6, 3, 2, 2, '#ffffff')
  }
  if (st === 'offen') {
    R(5, 2, 6, 12, '#2a3a6a');
    R(5, 2, 6, 2, '#9ad8ff');
    R(5, 12, 6, 2, '#9ad8ff')
  }
  if (st === 'geplatzt') {
    R(5, 2, 6, 12, '#2a2030');
    R(5, 2, 3, 3, '#9ad8ff');
    R(8, 10, 3, 4, '#9ad8ff');
    R(6, 7, 2, 2, '#9ad8ff')
  }
}

// Tür im Zustand 'zu', 'offen', 'vorhang' (Rauchvorhang) oder 'kaputt'; haus = Haustür
function doorDraw(g, cx, cy, st, vert, haus) {
  const R = rot(g, cx, cy, vert);
  const post = top => {
    if (top) {
      R(5, 0, 6, 3, K);
      R(6, 0, 4, 2, WC)
    } else {
      R(5, 13, 6, 3, K);
      R(6, 14, 4, 2, WC)
    }
  };
  if (haus) {
    if (isWallish(cx - 1, cy) && MAP[id(cx - 1, cy)].t === 'wall') post(true);
    if (isWallish(cx + 1, cy) && MAP[id(cx + 1, cy)].t === 'wall') post(false);
    const {
      r
    } = G(g);
    r(cx * T + 1, cy * T + 12, 14, 4, '#e82a2a');
    r(cx * T + 2, cy * T + 13, 12, 1, '#a01818');
    return
  }
  post(true);
  post(false);
  if (st === 'zu') {
    R(5, 2, 6, 12, K);
    R(6, 3, 4, 10, '#c07a38');
    R(6, 3, 1, 10, '#e0a060');
    R(8, 8, 1, 2, '#ffd800')
  }
  if (st === 'offen') {
    R(6, 2, 9, 3, K);
    R(7, 3, 7, 1, '#c07a38');
    R(13, 3, 1, 1, '#ffd800')
  }
  if (st === 'vorhang') {
    R(4, 1, 8, 14, K);
    R(5, 2, 6, 12, '#e82a2a');
    for (let j = 4; j < 14; j += 3) R(5, j, 6, 1, '#ffd800')
  }
  if (st === 'kaputt') {
    R(6, 3, 2, 3, '#b06a2e');
    R(8, 10, 2, 3, '#8a5426');
    R(7, 7, 1, 1, '#b06a2e');
    R(9, 4, 1, 2, '#8a5426')
  }
}

// M: Möbel. n = Name, w×h = Größe in Kacheln, d() = Zeichenfunktion
const M = {
  bett: {
    n: 'Bett',
    w: 1,
    h: 2,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 30, '#3a8aff', '#1a50c0', '#7ab0ff', 3);
      ol(X + 1, Y + 1, 14, 6, '#a06030');
      r(X + 2, Y + 2, 12, 1, '#c88a50');
      ol(X + 3, Y + 6, 10, 6, '#ffffff');
      r(X + 4, Y + 10, 8, 1, '#c8c8d8');
      r(X + 2, Y + 13, 12, 1, K);
      for (let j = 15; j < 27; j += 3) r(X + 3 + (j % 2) * 2, Y + j, 9, 1, '#1a50c0')
    }
  },
  doppelbett: {
    n: 'Doppelbett',
    w: 2,
    h: 2,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 30, '#ff6aa0', '#c83a70', '#ff9ac0', 3);
      ol(X + 1, Y + 1, 30, 6, '#a06030');
      r(X + 2, Y + 2, 28, 1, '#c88a50');
      ol(X + 3, Y + 6, 11, 6, '#ffffff');
      ol(X + 18, Y + 6, 11, 6, '#ffffff');
      r(X + 2, Y + 13, 28, 1, K);
      for (let j = 15; j < 27; j += 3)
        for (let i = (j % 2) * 2; i < 26; i += 4) r(X + 3 + i, Y + j, 2, 1, '#c83a70')
    }
  },
  schrank: {
    n: 'Kleiderschrank',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#c07a38', '#8a5426', '#e0a060', 8);
      r(X + 16, Y + 6, 1, 8, K);
      r(X + 13, Y + 9, 2, 2, '#ffd800');
      r(X + 18, Y + 9, 2, 2, '#ffd800')
    }
  },
  kommode: {
    n: 'Kommode',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 2, 14, 13, '#c07a38', '#8a5426', '#e0a060', 7);
      r(X + 2, Y + 10, 12, 1, K);
      r(X + 7, Y + 8, 2, 1, '#ffd800');
      r(X + 7, Y + 12, 2, 1, '#ffd800')
    }
  },
  nachttisch: {
    n: 'Nachttisch',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 3, Y + 5, 10, 10, '#c07a38', '#8a5426', '#e0a060', 4);
      ol(X + 5, Y + 1, 6, 6, '#ffd800');
      r(X + 6, Y + 2, 4, 2, '#fffbe0');
      r(X + 7, Y + 12, 2, 1, '#ffd800')
    }
  },
  schreibtisch: {
    n: 'Schreibtisch',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 3, 30, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      ol(X + 4, Y + 1, 10, 7, '#5a5a70');
      r(X + 5, Y + 2, 8, 4, '#7ad0ff');
      ol(X + 18, Y + 5, 8, 5, '#ffffff');
      r(X + 19, Y + 7, 6, 1, '#c8c8d8')
    }
  },
  stuhl: {
    n: 'Stuhl',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      ol(X + 4, Y + 2, 8, 5, '#a86a34');
      body(X + 3, Y + 6, 10, 8, '#c07a38', '#8a5426', '#e0a060', 3)
    }
  },
  sofa: {
    n: 'Sofa',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 2, 30, 13, '#3a8aff', '#1a50c0', '#7ab0ff', 5);
      ol(X + 1, Y + 2, 4, 13, '#1a50c0');
      ol(X + 27, Y + 2, 4, 13, '#1a50c0');
      r(X + 16, Y + 4, 1, 6, '#1a50c0')
    }
  },
  sessel: {
    n: 'Sessel',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X + 1, Y + 2, 14, 13, '#e82a2a', '#a01818', '#ff7a7a', 5);
      ol(X + 1, Y + 2, 3, 13, '#a01818');
      ol(X + 12, Y + 2, 3, 13, '#a01818')
    }
  },
  couchtisch: {
    n: 'Couchtisch',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X + 2, Y + 4, 12, 9, '#e0a060', '#a86a34', '#f0c080', 3);
      ol(X + 5, Y + 5, 4, 3, '#ffffff')
    }
  },
  tv: {
    n: 'Fernseher',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 7, 30, 8, '#7a4418', '#5a3416', '#a06030', 3);
      ol(X + 6, Y + 1, 20, 9, '#181018');
      r(X + 8, Y + 3, 16, 5, '#3a8aff');
      r(X + 9, Y + 4, 4, 1, '#7ad0ff')
    }
  },
  regal: {
    n: 'Bücherregal',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#7a4418', '#7a4418', '#a06030', 0);
      const cs = ['#e82a2a', '#3a8aff', '#2fb36a', '#ffd800', '#ff6aa0'];
      for (let s = 0; s < 2; s++) {
        r(X + 3, Y + 3 + s * 6, 26, 5, '#5a3416');
        for (let i = 0; i < 8; i++) r(X + 3 + i * 3 + (s % 2), Y + 4 + s * 6 + (i % 2), 2, 4 - (i % 2), cs[(i + s * 2) % 5])
      }
    }
  },
  esstisch: {
    n: 'Esstisch',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X + 1, Y + 3, 30, 11, '#e0a060', '#a86a34', '#f0c080', 3);
      ol(X + 6, Y + 5, 6, 4, '#ffffff');
      ol(X + 20, Y + 5, 6, 4, '#ffffff')
    }
  },
  arbeitsplatte: {
    n: 'Küchenzeile',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X, Y + 1, 16, 14, '#c8c8d8', '#e8e8f0', '#ffffff', 8);
      r(X + 3, Y + 9, 10, 1, '#9a9ab0');
      r(X + 7, Y + 11, 2, 1, K)
    }
  },
  herd: {
    n: 'Herd',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X, Y + 1, 16, 14, '#5a5a70', '#e8e8f0', '#7a7a90', 7);
      ol(X + 2, Y + 2, 5, 4, '#e82a2a');
      ol(X + 9, Y + 2, 5, 4, K);
      ol(X + 4, Y + 9, 8, 4, '#2a2030')
    }
  },
  spuele: {
    n: 'Spüle',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X, Y + 1, 16, 14, '#c8c8d8', '#e8e8f0', '#ffffff', 6);
      ol(X + 3, Y + 2, 10, 6, '#9ad8ff');
      r(X + 7, Y + 1, 2, 2, '#9a9ab0')
    }
  },
  kuehlschrank: {
    n: 'Kühlschrank',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 10);
      r(X + 2, Y + 8, 12, 1, '#9a9ab0');
      r(X + 12, Y + 6, 1, 6, '#9a9ab0')
    }
  },
  wanne: {
    n: 'Badewanne',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      ol(X + 3, Y + 3, 26, 7, '#9ad8ff');
      r(X + 4, Y + 4, 6, 1, '#ffffff');
      r(X + 27, Y + 2, 2, 2, '#9a9ab0')
    }
  },
  wc: {
    n: 'WC',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      ol(X + 4, Y + 1, 8, 5, '#ffffff');
      r(X + 5, Y + 2, 6, 1, '#e8e8f0');
      ol(X + 4, Y + 5, 8, 10, '#ffffff');
      r(X + 6, Y + 7, 4, 5, '#d8f4f8')
    }
  },
  waschbecken: {
    n: 'Waschbecken',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 2, Y + 2, 12, 11, '#ffffff', '#e8e8f0', '#ffffff', 3);
      ol(X + 4, Y + 4, 8, 4, '#9ad8ff');
      r(X + 7, Y + 2, 2, 2, '#9a9ab0')
    }
  },
  pflanze: {
    n: 'Pflanze',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      ol(X + 4, Y + 9, 8, 6, '#e82a2a');
      r(X + 5, Y + 10, 6, 1, '#ff7a7a');
      for (const [a, b] of [
          [2, 3],
          [8, 1],
          [9, 5],
          [4, 6]
        ]) {
        ol(X + a, Y + b, 6, 6, '#2fb36a');
        r(X + a + 1, Y + b + 1, 2, 2, '#8ae0a0')
      }
    }
  },
  spielkiste: {
    n: 'Spielkiste',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X + 2, Y + 4, 12, 11, '#ffd800', '#c8a000', '#fff080', 5);
      ol(X + 4, Y + 1, 4, 4, '#e82a2a');
      ol(X + 8, Y + 2, 4, 3, '#3a8aff')
    }
  },
  garderobe: {
    n: 'Garderobe',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#7a4418', '#5a3416', '#a06030', 3);
      ol(X + 3, Y + 3, 4, 8, '#e82a2a');
      ol(X + 9, Y + 3, 4, 8, '#3a8aff')
    }
  }
};
