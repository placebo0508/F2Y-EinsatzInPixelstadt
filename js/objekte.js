/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte.js
   ---------------------------------------------------------------------
   Neue Objekte, Böden und Personen für die weiteren Einsätze
   (Mehrfamilienhaus, Keller, Kfz-Werkstatt, Gaststätte).
   Gleicher Stil wie in sprites.js: 16-Pixel-Kacheln, dunkler Umriss (K),
   Lichtkante oben, Schatten unten rechts (Hilfen r, ol, body aus G).
   Perspektive wie bei allen Möbeln: schräg von oben – große Oberseite,
   darunter ein schmaler Streifen der Vorderseite. Runde Dinge (Reifen,
   Fässer, Flaschen) zeigen oben eine Ellipse. Autos als Bild von oben (img/autos.png).
   Die Möbel werden in M ergänzt, die Böden in FLOOR, die Personen in SP.
   Wird direkt nach sprites.js geladen.
   ===================================================================== */

// Gefüllte Pixel-Ellipse w×h an (x,y) – für Reifen, Fässer, Flaschen und Hocker (schräg von oben)
function ell(g, x, y, w, h, c) {
  g.fillStyle = c;
  const a = w / 2,
    b = h / 2;
  for (let j = 0; j < h; j++) {
    const t = (j + .5 - b) / b,
      hw = Math.round(a * Math.sqrt(Math.max(0, 1 - t * t)));
    g.fillRect(x + Math.round(a - hw), y + j, 2 * hw, 1)
  }
}
// Gefüllter Pixelkreis mit Durchmesser d an (x,y)
const disc = (g, x, y, d, c) => ell(g, x, y, d, d, c);

/* Autos von oben: Bildstreifen img/autos.png mit 8 Autos zu je 32×48 Pixel (Front oben).
   Reihenfolge: rot, blau, silber, weiß, gelb, grün, schwarz, dunkelblau. */
const AUTOS = ['rot', 'blau', 'silber', 'weiß', 'gelb', 'grün', 'schwarz', 'dunkelblau'];
const AUTOIMG = new Image();
AUTOIMG.onload = () => {
  // Spielfeld neu zeichnen, sobald die Autos geladen sind
  if (typeof base !== 'undefined') base = null;
  if (window.onAutos) window.onAutos()
};
AUTOIMG.src = 'img/autos.png';
const carTop = (g, X, Y, i) => {
  if (AUTOIMG.complete && AUTOIMG.naturalWidth) g.drawImage(AUTOIMG, i * 32, 0, 32, 48, X, Y, 32, 48)
};

/* ---------- Böden ---------- */
Object.assign(FLOOR, {
  // Linoleum im Treppenraum: grün-grau mit feiner Sprenkelung
  linoleum(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#8ab89a');
    for (let k = 0; k < 6; k++) r(X + (cx * 7 + k * 5 + cy * 3) % 15, Y + (k * 7 + cy * 5) % 15, 1, 1, '#6a9a7a');
    r(X, Y, 16, 1, '#a0ccb0')
  },
  // Treppenstufen: helle Kanten, dunkle Fugen (Stufen laufen von oben nach unten)
  treppe(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#b8b8c8');
    for (let j = 0; j < 4; j++) {
      r(X, Y + j * 4, 16, 1, '#e8e8f0');
      r(X, Y + j * 4 + 3, 16, 1, '#7a7a90')
    }
  },
  // Beton im Keller: grau mit Flecken und Rissen
  beton(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#9a9aa6');
    for (let k = 0; k < 5; k++) r(X + (cx * 5 + k * 6 + cy) % 14, Y + (k * 5 + cy * 3) % 14, 2, 1, '#8a8a96');
    if ((cx + cy) % 3 === 0) {
      r(X + 3, Y + 9, 4, 1, '#7a7a86');
      r(X + 7, Y + 10, 3, 1, '#7a7a86')
    }
  },
  // Hallenboden der Werkstatt: dunkelgrau, versiegelt, mit Ölflecken
  halle(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#6a6e7a');
    r(X, Y, 16, 1, '#7a7e8a');
    r(X, Y, 1, 16, '#7a7e8a');
    if ((cx * 3 + cy * 7) % 5 === 0) {
      r(X + 5, Y + 6, 5, 3, '#4a4c56');
      r(X + 6, Y + 5, 3, 1, '#4a4c56')
    }
  },
  // Hallenboden mit gelber Fahrspur-Markierung
  hallegelb(g, cx, cy) {
    FLOOR.halle(g, cx, cy);
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X + 6, Y, 4, 16, '#ffd800');
    for (let j = 0; j < 16; j += 4) r(X + 6, Y + j, 4, 1, '#c8a000')
  },
  // Bürofliesen: große hellgraue Platten
  buero(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#d8d8e2');
    r(X, Y, 16, 1, '#b0b0c0');
    r(X, Y, 1, 16, '#b0b0c0')
  },
  // Holzdielen im Gastraum: dunkle, lange Bretter
  dielen(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    r(X, Y, 16, 16, '#a8642c');
    for (let i = 0; i < 4; i++) {
      r(X + i * 4, Y, 1, 16, '#7a4418');
      r(X + i * 4 + 1, Y, 1, 16, '#c07a38');
      r(X + i * 4 + 2, Y + ((cx * 5 + i * 9 + cy * 7) % 14), 2, 1, '#7a4418')
    }
  },
  // Gastroküche: kleine grau-weiße Fliesen, rutschfest
  gastro(g, cx, cy) {
    const {
      r
    } = G(g), X = cx * T, Y = cy * T;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        r(X + i * 4, Y + j * 4, 4, 4, (i + j) % 2 ? '#c8ccd4' : '#e8eaf0');
        r(X + i * 4, Y + j * 4, 4, 1, '#a8acb8')
      }
  }
});

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(M, {
  // Mehrfamilienhaus
  briefkasten: {
    n: 'Briefkastenanlage',
    w: 2,
    h: 1,
    // An der Wand: schmale Oberseite, vorn die Klappen mit Namensschildern
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 2, 30, 12, '#c8c8d8', '#9a9ab0', '#ffffff', 8);
      for (let i = 0; i < 4; i++) {
        ol(X + 3 + i * 7, Y + 6, 6, 6, '#e8e8f0');
        r(X + 4 + i * 7, Y + 7, 4, 1, K);
        r(X + 5 + i * 7, Y + 9, 2, 1, '#ffd800')
      }
    }
  },
  schuhregal: {
    n: 'Schuhregal',
    w: 1,
    h: 1,
    // Von schräg oben: Schuhpaare auf der Ablage, vorn die Kante
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 3, 14, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      for (const [x, y, c] of [[2, 4, '#e82a2a'], [9, 4, '#2a2030'], [2, 8, '#3a8aff'], [9, 8, '#ffd800']]) {
        for (const dx of [0, 3]) {
          r(X + x + dx, Y + y, 3, 4, K);
          r(X + x + dx, Y + y + 1, 2, 2, c);
          r(X + x + dx, Y + y + 1, 1, 1, '#ffffff')
        }
      }
    }
  },
  fussmatte: {
    n: 'Fußmatte',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      ol(X + 1, Y + 4, 14, 9, '#8a5426');
      for (let i = 0; i < 12; i += 2) r(X + 2 + i, Y + 5, 1, 7, '#a86a34');
      r(X + 4, Y + 7, 8, 3, '#c07a38')
    }
  },
  bank: {
    n: 'Eckbank',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#c07a38', '#8a5426', '#e0a060', 5);
      ol(X + 3, Y + 4, 12, 5, '#e82a2a');
      ol(X + 17, Y + 4, 12, 5, '#e82a2a');
      r(X + 4, Y + 5, 10, 1, '#ff6a6a');
      r(X + 18, Y + 5, 10, 1, '#ff6a6a')
    }
  },
  // Keller
  verschlag: {
    n: 'Kellerverschlag',
    w: 1,
    h: 1,
    // Von oben: Lattenwand hinten und seitlich, drinnen Kisten von oben
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      r(X, Y, 16, 3, '#a86a34');
      for (let i = 1; i < 16; i += 3) r(X + i, Y, 1, 3, '#7a4418');
      r(X, Y + 3, 16, 1, K);
      r(X, Y, 2, 16, '#8a5426');
      r(X + 14, Y, 2, 16, '#8a5426');
      for (let j = 1; j < 16; j += 3) {
        r(X, Y + j, 2, 1, '#5a3416');
        r(X + 14, Y + j, 2, 1, '#5a3416')
      }
      body(X + 3, Y + 5, 6, 7, '#d8a868', '#a87838', '#f0c890', 2);
      r(X + 5, Y + 6, 1, 3, '#a87838');
      body(X + 9, Y + 8, 4, 6, '#3a8aff', '#1a50c0', '#7ab0ff', 2)
    }
  },
  heizkessel: {
    n: 'Heizkessel',
    w: 1,
    h: 1,
    // Kessel schräg von oben: Oberseite mit Rohren nach hinten, vorn Brennerfenster
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 2, 14, 13, '#e8e8f0', '#c8c8d8', '#ffffff', 5);
      for (const [x, c, l] of [[3, '#c86010', '#ff9a2a'], [9, '#1a50c0', '#7ab0ff']]) {
        r(X + x, Y, 4, 4, K);
        r(X + x + 1, Y, 2, 4, c);
        ell(g, X + x, Y + 3, 4, 4, K);
        ell(g, X + x + 1, Y + 4, 2, 2, l)
      }
      ol(X + 4, Y + 10, 5, 4, '#2a2030');
      r(X + 5, Y + 11, 2, 2, '#ff7010');
      r(X + 11, Y + 11, 2, 1, '#3ab04a')
    }
  },
  oeltank: {
    n: 'Öltank',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#c8c890', '#9a9a60', '#e8e8b0', 4);
      r(X + 8, Y + 2, 1, 9, '#9a9a60');
      r(X + 16, Y + 2, 1, 9, '#9a9a60');
      r(X + 24, Y + 2, 1, 9, '#9a9a60');
      r(X + 26, Y + 4, 3, 3, K);
      r(X + 27, Y + 5, 1, 1, '#ffd800')
    }
  },
  waschmaschine: {
    n: 'Waschmaschine',
    w: 1,
    h: 1,
    // Von schräg oben: Deckel mit Bedienleiste, vorn oben der Rand des Bullauges
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      r(X + 2, Y + 2, 12, 3, '#c8c8d8');
      r(X + 3, Y + 3, 2, 1, '#3a8aff');
      ell(g, X + 10, Y + 2, 3, 3, '#5a5a70');
      ell(g, X + 4, Y + 10, 8, 5, K);
      ell(g, X + 5, Y + 11, 6, 3, '#7ad0ff');
      r(X + 6, Y + 11, 2, 1, '#ffffff')
    }
  },
  trockner: {
    n: 'Wäschetrockner',
    w: 1,
    h: 1,
    // Von schräg oben: Deckel mit Bedienleiste, vorn oben der Rand der Trommeltür
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      r(X + 2, Y + 2, 12, 3, '#c8c8d8');
      r(X + 3, Y + 3, 2, 1, '#ff7010');
      ell(g, X + 10, Y + 2, 3, 3, '#5a5a70');
      ell(g, X + 4, Y + 10, 8, 5, K);
      ell(g, X + 5, Y + 11, 6, 3, '#9a9ab0')
    }
  },
  waeschestaender: {
    n: 'Wäscheständer',
    w: 1,
    h: 1,
    // Von oben: Gestell mit Leinen, Wäsche hängt über den Leinen
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      r(X + 2, Y + 15, 13, 1, 'rgba(24,16,24,.35)');
      ol(X + 1, Y + 2, 14, 13, '#c8c8d8');
      r(X + 2, Y + 3, 12, 11, '#9a9aa6');
      for (let j = 4; j < 14; j += 3) r(X + 2, Y + j, 12, 1, '#e8e8f0');
      r(X + 3, Y + 3, 4, 4, '#ff6aa0');
      r(X + 3, Y + 3, 4, 1, '#ffaacc');
      r(X + 8, Y + 6, 5, 5, '#3a8aff');
      r(X + 8, Y + 6, 5, 1, '#7ab0ff');
      r(X + 4, Y + 10, 3, 3, '#ffffff')
    }
  },
  fahrrad: {
    n: 'Fahrräder',
    w: 2,
    h: 1,
    // Zwei Fahrräder von oben: Reifen als dunkle Streifen, Lenker quer, Sattel
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      for (const [y, c] of [[3, '#e82a2a'], [10, '#3ab04a']]) {
        r(X + 3, Y + y + 3, 27, 1, 'rgba(24,16,24,.35)');
        r(X + 2, Y + y, 9, 3, K);
        r(X + 3, Y + y + 1, 7, 1, '#5a5a70');
        r(X + 21, Y + y, 9, 3, K);
        r(X + 22, Y + y + 1, 7, 1, '#5a5a70');
        r(X + 9, Y + y + 1, 14, 1, c);
        r(X + 9, Y + y, 4, 3, K);
        r(X + 10, Y + y + 1, 2, 1, '#5a5068');
        r(X + 23, Y + y - 2, 2, 7, K);
        r(X + 23, Y + y - 2, 2, 1, '#9a9ab0');
        r(X + 23, Y + y + 4, 2, 1, '#9a9ab0')
      }
    }
  },
  kartons: {
    n: 'Kartonstapel',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 6, 9, 9, '#d8a868', '#a87838', '#f0c890', 3);
      body(X + 6, Y + 2, 9, 9, '#d8a868', '#a87838', '#f0c890', 3);
      r(X + 10, Y + 3, 1, 4, '#a87838');
      r(X + 5, Y + 7, 1, 4, '#a87838')
    }
  },
  // Kfz-Werkstatt
  hebebuehne: {
    n: 'Hebebühne mit Auto',
    w: 2,
    h: 3,
    // Zwei-Säulen-Hebebühne von oben: gelbe Säulen links und rechts, Tragarme unter dem Auto
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      r(X + 1, Y + 12, 30, 3, '#5a5a70');
      r(X + 1, Y + 33, 30, 3, '#5a5a70');
      carTop(g, X, Y, 1);
      for (const x of [0, 26]) {
        r(X + x + 1, Y + 19, 6, 10, 'rgba(24,16,24,.35)');
        ol(X + x, Y + 17, 6, 10, '#ffd800');
        r(X + x + 1, Y + 18, 4, 1, '#fff3a0');
        r(X + x + 1, Y + 24, 4, 2, '#c8a000')
      }
    }
  },
  auto: {
    n: 'Auto (rot)',
    w: 2,
    h: 3,
    d(g, X, Y) {
      carTop(g, X, Y, 0)
    }
  },
  werkbank: {
    n: 'Werkbank mit Schraubstock',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 3, 30, 12, '#c07a38', '#5a5a70', '#e0a060', 4);
      ol(X + 3, Y + 1, 7, 6, '#3a8aff');
      r(X + 4, Y + 2, 5, 1, '#7ab0ff');
      r(X + 13, Y + 5, 8, 2, '#9a9ab0');
      r(X + 23, Y + 4, 2, 4, '#e82a2a');
      r(X + 26, Y + 5, 3, 2, '#ffd800')
    }
  },
  werkzeugwagen: {
    n: 'Werkzeugwagen',
    w: 1,
    h: 1,
    // Von schräg oben: Werkzeug in der Ablageschale, vorn die oberste Schublade
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 2, Y + 2, 12, 12, '#e82a2a', '#a01818', '#ff6a6a', 3);
      ol(X + 3, Y + 3, 10, 6, '#3a3a4a');
      r(X + 4, Y + 5, 6, 1, '#c8c8d8');
      r(X + 9, Y + 4, 2, 3, '#c8c8d8');
      r(X + 5, Y + 7, 3, 1, '#ffd800');
      r(X + 6, Y + 11, 4, 1, '#c8c8d8')
    }
  },
  reifen: {
    n: 'Reifenstapel',
    w: 1,
    h: 1,
    // Schräg von oben: oben der Reifen mit Felgenloch, vorn die gestapelten Laufflächen
    d(g, X, Y) {
      const {
        r
      } = G(g);
      ell(g, X + 3, Y + 6, 13, 10, 'rgba(24,16,24,.35)');
      r(X + 1, Y + 6, 14, 9, K);
      r(X + 2, Y + 6, 12, 8, '#2a2030');
      r(X + 2, Y + 9, 12, 1, K);
      r(X + 2, Y + 12, 12, 1, K);
      for (let i = 3; i < 13; i += 3) {
        r(X + i, Y + 7, 1, 2, '#4a4058');
        r(X + i + 1, Y + 10, 1, 2, '#4a4058')
      }
      ell(g, X + 1, Y + 1, 14, 9, K);
      ell(g, X + 2, Y + 2, 12, 7, '#3a3048');
      ell(g, X + 4, Y + 3, 8, 5, '#5a5a70');
      ell(g, X + 5, Y + 4, 6, 3, '#181018');
      r(X + 4, Y + 2, 4, 1, '#5a5068')
    }
  },
  oelfass: {
    n: 'Ölfass',
    w: 1,
    h: 1,
    // Fass schräg von oben: runder Deckel mit Spundloch, vorn der Mantel mit Sicken
    d(g, X, Y) {
      const {
        r
      } = G(g);
      ell(g, X + 3, Y + 6, 12, 10, 'rgba(24,16,24,.35)');
      r(X + 2, Y + 6, 12, 8, K);
      r(X + 3, Y + 6, 10, 7, '#1a50c0');
      r(X + 3, Y + 6, 2, 7, '#3a8aff');
      r(X + 3, Y + 9, 10, 1, '#102a80');
      ell(g, X + 2, Y + 10, 12, 5, K);
      ell(g, X + 3, Y + 10, 10, 3, '#1a50c0');
      ell(g, X + 2, Y + 1, 12, 8, K);
      ell(g, X + 3, Y + 2, 10, 6, '#3a8aff');
      ell(g, X + 4, Y + 3, 8, 4, '#5a9aff');
      r(X + 9, Y + 4, 2, 1, K);
      r(X + 5, Y + 4, 1, 1, '#ffd800')
    }
  },
  schweisswagen: {
    n: 'Schweißwagen mit Gasflaschen',
    w: 1,
    h: 1,
    // Wagen schräg von oben; Acetylen (kastanienbraun) und Sauerstoff (blau, weiße Schulter)
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 6, 14, 9, '#5a5a70', '#3a3a4a', '#7a7a90', 3);
      for (const [x, c, d, top] of [[2, '#8a2a20', '#5a1a10', '#b04a3a'], [8, '#3a8aff', '#1a50c0', '#ffffff']]) {
        r(X + x, Y + 4, 6, 6, K);
        r(X + x + 1, Y + 4, 4, 5, c);
        r(X + x + 4, Y + 4, 1, 5, d);
        ell(g, X + x, Y + 1, 6, 6, K);
        ell(g, X + x + 1, Y + 2, 4, 4, top);
        r(X + x + 2, Y + 2, 2, 2, K)
      }
      r(X + 6, Y + 1, 4, 1, '#e82a2a')
    }
  },
  gasflasche: {
    n: 'Propangasflasche',
    w: 1,
    h: 1,
    // Stehende Flasche schräg von oben: Schutzkragen mit Ventil oben, roter Mantel vorn
    d(g, X, Y) {
      const {
        r
      } = G(g);
      ell(g, X + 5, Y + 8, 10, 8, 'rgba(24,16,24,.35)');
      r(X + 3, Y + 6, 10, 7, K);
      r(X + 4, Y + 6, 8, 6, '#e82a2a');
      r(X + 4, Y + 6, 2, 6, '#ff6a6a');
      r(X + 10, Y + 6, 2, 6, '#a01818');
      ell(g, X + 3, Y + 10, 10, 5, K);
      ell(g, X + 4, Y + 10, 8, 3, '#e82a2a');
      ell(g, X + 3, Y + 2, 10, 8, K);
      ell(g, X + 4, Y + 3, 8, 6, '#ff6a6a');
      ell(g, X + 5, Y + 4, 6, 4, '#9a9ab0');
      ell(g, X + 6, Y + 5, 4, 2, '#5a5a70');
      r(X + 7, Y + 3, 2, 3, K);
      r(X + 7, Y + 3, 1, 1, '#ffd800')
    }
  },
  kompressor: {
    n: 'Kompressor',
    w: 1,
    h: 1,
    // Liegender roter Druckkessel mit Motor obendrauf, schräg von oben
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      r(X + 2, Y + 14, 13, 1, 'rgba(24,16,24,.35)');
      ol(X + 1, Y + 5, 14, 10, '#e82a2a');
      r(X + 2, Y + 6, 12, 2, '#ff6a6a');
      r(X + 2, Y + 11, 12, 3, '#a01818');
      r(X + 2, Y + 11, 12, 1, K);
      ol(X + 4, Y + 2, 7, 6, '#5a5a70');
      r(X + 5, Y + 3, 5, 1, '#9a9ab0');
      ell(g, X + 11, Y + 2, 4, 4, K);
      ell(g, X + 12, Y + 3, 2, 2, '#ffffff')
    }
  },
  aktenschrank: {
    n: 'Aktenschrank',
    w: 1,
    h: 1,
    // Von schräg oben: Deckel mit Ordnern und Papier, vorn schmal die oberste Schublade
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#c8c8d8', '#9a9ab0', '#e8e8f0', 4);
      ol(X + 3, Y + 3, 6, 5, '#ffffff');
      r(X + 4, Y + 5, 4, 1, '#9a9ab0');
      ol(X + 9, Y + 2, 4, 7, '#3a8aff');
      r(X + 10, Y + 3, 2, 1, '#ffffff');
      r(X + 6, Y + 12, 4, 1, K)
    }
  },
  teileregal: {
    n: 'Ersatzteilregal',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#5a5a70', '#5a5a70', '#7a7a90', 0);
      const cs = ['#3a8aff', '#ffd800', '#e82a2a', '#d8a868'];
      for (let s = 0; s < 2; s++) {
        r(X + 3, Y + 3 + s * 6, 26, 5, '#3a3a4a');
        for (let i = 0; i < 4; i++) r(X + 4 + i * 6, Y + 4 + s * 6, 5, 4, cs[(i + s) % 4])
      }
    }
  },
  spind: {
    n: 'Spind',
    w: 1,
    h: 1,
    // Von schräg oben: Deckel mit Helm und Tasche, vorn die Türen mit Lüftungsschlitzen
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#7a9ab0', '#5a7a90', '#9ab8c8', 5);
      r(X + 8, Y + 1, 1, 9, '#5a7a90');
      ell(g, X + 2, Y + 3, 6, 5, K);
      ell(g, X + 3, Y + 4, 4, 3, '#ffd800');
      ol(X + 10, Y + 3, 4, 5, '#3a3a4a');
      for (const x of [3, 10]) r(X + x, Y + 11, 3, 1, '#3a5a70');
      r(X + 8, Y + 10, 1, 4, K);
      r(X + 6, Y + 12, 1, 1, '#ffd800');
      r(X + 10, Y + 12, 1, 1, '#ffd800')
    }
  },
  kaffeekueche: {
    n: 'Kaffeeküche',
    w: 2,
    h: 1,
    // Arbeitsplatte von oben: Kaffeemaschine, Spüle, Wasserkocher; vorn die Schranktüren
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 14, '#e8e8f0', '#c8c8d8', '#ffffff', 4);
      ol(X + 3, Y + 2, 7, 7, '#2a2030');
      ell(g, X + 5, Y + 4, 3, 3, '#8a4a1a');
      ol(X + 13, Y + 2, 9, 7, '#9a9eaa');
      ell(g, X + 14, Y + 3, 7, 5, '#c8ccd4');
      r(X + 17, Y + 2, 1, 2, K);
      ell(g, X + 24, Y + 3, 5, 5, K);
      ell(g, X + 25, Y + 4, 3, 3, '#e82a2a');
      r(X + 16, Y + 11, 1, 3, K);
      for (const x of [8, 22]) r(X + x, Y + 12, 2, 1, '#5a5a70')
    }
  },
  // Gaststätte
  theke: {
    n: 'Theke mit Zapfhahn',
    w: 3,
    h: 1,
    // Tresen von schräg oben: Zapfanlage und Gläser auf der Platte, vorn die Holzverkleidung
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 2, 46, 13, '#7a4418', '#5a3416', '#a06030', 4);
      r(X + 2, Y + 3, 44, 1, '#c07a38');
      ol(X + 6, Y + 3, 14, 4, '#c8c8d8');
      for (const x of [8, 12, 16]) {
        ell(g, X + x, Y + 2, 3, 3, K);
        r(X + x + 1, Y + 3, 1, 1, '#ffd800')
      }
      for (const x of [25, 31, 37]) {
        ell(g, X + x, Y + 5, 4, 4, K);
        ell(g, X + x + 1, Y + 6, 2, 2, '#fff3a0')
      }
      for (let i = 4; i < 46; i += 6) r(X + i, Y + 11, 1, 3, '#7a4418')
    }
  },
  barhocker: {
    n: 'Barhocker',
    w: 1,
    h: 1,
    // Runder Sitz schräg von oben, darunter Fuß und Ring
    d(g, X, Y) {
      const {
        r
      } = G(g);
      ell(g, X + 4, Y + 11, 10, 5, 'rgba(24,16,24,.35)');
      ell(g, X + 3, Y + 10, 10, 5, K);
      ell(g, X + 4, Y + 11, 8, 3, '#7a7a90');
      r(X + 7, Y + 7, 2, 5, K);
      ell(g, X + 2, Y + 2, 12, 8, K);
      ell(g, X + 3, Y + 3, 10, 6, '#e82a2a');
      ell(g, X + 4, Y + 3, 6, 3, '#ff6a6a')
    }
  },
  tisch2: {
    n: 'Tisch (2 Plätze)',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      ol(X + 1, Y + 5, 3, 6, '#8a5426');
      ol(X + 12, Y + 5, 3, 6, '#8a5426');
      body(X + 3, Y + 3, 10, 10, '#c07a38', '#8a5426', '#e0a060', 2);
      ol(X + 5, Y + 5, 6, 4, '#ffffff');
      r(X + 7, Y + 6, 2, 2, '#e82a2a')
    }
  },
  tisch4: {
    n: 'Tisch (4 Plätze)',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      for (const x of [6, 20]) {
        ol(X + x, Y, 6, 3, '#8a5426');
        ol(X + x, Y + 13, 6, 3, '#8a5426')
      }
      body(X + 2, Y + 3, 28, 10, '#c07a38', '#8a5426', '#e0a060', 2);
      ol(X + 5, Y + 5, 22, 5, '#ffffff');
      r(X + 9, Y + 6, 3, 2, '#ffd800');
      r(X + 20, Y + 6, 3, 2, '#3ab04a')
    }
  },
  gastroherd: {
    n: 'Gastroherd',
    w: 2,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X, Y + 1, 32, 14, '#c8ccd4', '#9a9eaa', '#e8eaf0', 5);
      for (let i = 0; i < 4; i++) {
        ol(X + 2 + i * 7, Y + 2, 6, 6, '#2a2030');
        r(X + 4 + i * 7, Y + 4, 2, 2, i === 1 ? '#ff7010' : '#5a5a70')
      }
      r(X + 3, Y + 11, 26, 1, '#5a5a70')
    }
  },
  edelstahl: {
    n: 'Edelstahl-Arbeitsfläche',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X, Y + 1, 16, 14, '#c8ccd4', '#9a9eaa', '#ffffff', 5);
      ol(X + 3, Y + 3, 7, 4, '#ffffff');
      r(X + 11, Y + 3, 3, 2, '#e82a2a');
      r(X + 1, Y + 10, 14, 1, '#7a7e8a')
    }
  },
  kuehlraum: {
    n: 'Kühlraum',
    w: 2,
    h: 2,
    // Kühlzelle von schräg oben: Dachpaneele mit Kühlaggregat, vorn die Tür
    d(g, X, Y) {
      const {
        r,
        ol,
        body
      } = G(g);
      body(X + 1, Y + 1, 30, 30, '#e8eaf0', '#c8ccd4', '#ffffff', 6);
      for (const x of [8, 16, 24]) r(X + x, Y + 2, 1, 22, '#c8ccd4');
      ol(X + 4, Y + 4, 12, 8, '#9a9eaa');
      ell(g, X + 6, Y + 5, 6, 6, K);
      ell(g, X + 7, Y + 6, 4, 4, '#5a5a70');
      r(X + 13, Y + 6, 2, 1, '#3a8aff');
      ol(X + 10, Y + 24, 12, 7, '#c8ccd4');
      r(X + 19, Y + 26, 2, 3, K);
      r(X + 22, Y + 26, 6, 2, '#3a8aff')
    }
  },
  kisten: {
    n: 'Getränkekisten',
    w: 1,
    h: 1,
    // Gestapelte Kisten schräg von oben: Flaschenhälse von oben, vorn die Kistenwand
    d(g, X, Y) {
      const {
        r,
        body
      } = G(g);
      body(X + 1, Y + 1, 14, 14, '#ffd800', '#c8a000', '#fff080', 5);
      r(X + 2, Y + 8, 12, 1, '#c8a000');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 4; i++) {
          r(X + 3 + i * 3, Y + 3 + j * 3, 2, 2, '#2a6a1a');
          r(X + 3 + i * 3, Y + 3 + j * 3, 1, 1, '#5ac04a')
        }
      r(X + 5, Y + 11, 6, 2, '#a07800')
    }
  },
  wckabine: {
    n: 'Toilettenkabine',
    w: 1,
    h: 1,
    d(g, X, Y) {
      const {
        r,
        ol
      } = G(g);
      r(X, Y, 1, 16, '#5a7a90');
      r(X + 15, Y, 1, 16, '#5a7a90');
      ol(X + 4, Y + 2, 8, 5, '#ffffff');
      ol(X + 4, Y + 6, 8, 8, '#ffffff');
      r(X + 6, Y + 8, 4, 4, '#bfeaf0')
    }
  }
});

// Weitere Autos: auto2 … auto8 in den übrigen Farben
AUTOS.forEach((f, i) => {
  if (i) M['auto' + (i + 1)] = {
    n: 'Auto (' + f + ')',
    w: 2,
    h: 3,
    d(g, X, Y) {
      carTop(g, X, Y, i)
    }
  }
});

/* ---------- Personen ---------- */
// Farbwechsel für Kleidung: p/P = Oberteil, b/B = Hose (siehe Personen in sprites.js)
const recolor = (rows, map) => rows.map(r => [...r].map(ch => map[ch] || ch).join(''));
// Mechaniker im blauen Overall, Azubi in grauem Overall, Koch in weißer Jacke,
// Gast in grünem Pulli, Nachbar im Bademantel
const PERS = {
  mech: {
    n: 'Mechaniker',
    m: {
      p: 'B',
      P: 'N',
      b: 'B',
      B: 'N'
    }
  },
  azubi: {
    n: 'Azubi',
    m: {
      p: 'e',
      P: 'E',
      b: 'e',
      B: 'E',
      h: 'C'
    }
  },
  koch: {
    n: 'Koch',
    m: {
      p: 'w',
      P: 'l',
      b: 'E',
      h: 'W'
    }
  },
  gast: {
    n: 'Gast',
    m: {
      p: 'g',
      P: 'k',
      h: 'y'
    }
  },
  nachbar: {
    n: 'Nachbar',
    m: {
      p: 'c',
      P: 'C',
      b: 'c',
      h: 'l'
    }
  }
};
// Zweiter Gast in rotem Pulli
PERS.gast2 = {
  n: 'Gast',
  m: {
    p: 'r',
    P: 'R',
    b: 'n',
    B: 'N',
    h: 'n'
  }
};
// Je Aussehen: aufrecht (U), kauernd (C), liegend (L), jeweils auch mit Fluchthaube (…H)
for (const k in PERS) {
  const c = PERS[k].m;
  SP[k + 'U'] = mk(recolor(adUR, c));
  SP[k + 'C'] = mk(recolor(adCR, c));
  SP[k + 'L'] = mk(recolor(lyR, c));
  SP[k + 'UH'] = mk(recolor(hoodR(adUR, 0, 5), c));
  SP[k + 'CH'] = mk(recolor(hoodR(adCR, 4, 7), c));
  SP[k + 'LH'] = mk(recolor(hoodR(lyR, 4, 10, 0, 7), c))
}

/** Bild einer Person p in Haltung pose (U aufrecht, C kauernd, L liegend).
 *  p.look wählt ein Aussehen aus PERS, sonst die Figuren des Einfamilienhauses. */
function persSpr(p, pose) {
  const h = p.hood ? 'H' : '';
  if (p.look && SP[p.look + pose + h]) return SP[p.look + pose + h];
  if (pose === 'L') return p.k === 'senior' ? (p.hood ? SP.oldH : SP.old) : p.hood ? SP.persH : SP.pers;
  if (pose === 'C') return p.hood ? SP.adCH : SP.adC;
  return p.hood ? SP.adUH : SP.adU
}
