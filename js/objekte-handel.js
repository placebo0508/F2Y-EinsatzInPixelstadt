/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-handel.js
   ---------------------------------------------------------------------
   Möbel, Böden und Personen für Supermarkt und Baumarkt.
   Gleicher Stil wie in objekte.js: schräg von oben, dunkler Umriss,
   Lichtkante oben, unten ein schmaler Streifen Vorderseite.
   Die langen Supermarktregale stehen senkrecht im Raum und sind 5 Kacheln lang.
   Wird nach objekte.js geladen (braucht ellipse, recolor und PERSONEN_LOOK).
   ===================================================================== */

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet den Supermarktboden: große cremefarbene Fliesen mit leichtem Glanz.
  // Füllt die Kachel hell, setzt Fugen oben und links und auf jeder dritten Kachel einen Glanzstrich.
  markt(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#ece4d0');
    rechteck(X, Y, 16, 1, '#cfc4a8');
    rechteck(X, Y, 1, 16, '#cfc4a8');
    if ((kachelX + kachelY * 2) % 3 === 0) {
      rechteck(X + 9, Y + 4, 3, 1, '#ffffff');
      rechteck(X + 7, Y + 6, 3, 1, '#ffffff')
    }
  },
  // Zeichnet den Baumarktboden: heller, geschliffener Industrieboden.
  // Füllt die Kachel graubeige, streut vier Pixel und setzt alle zwei Kacheln eine Dehnungsfuge.
  baumarkt(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#c2c0b8');
    for (let fleck = 0; fleck < 4; fleck++) rechteck(X + (kachelX * 7 + fleck * 5 + kachelY * 3) % 15, Y + (fleck * 6 + kachelY * 5 + kachelX) % 15, 1, 1, '#aaa89e');
    if (kachelX % 2) rechteck(X, Y, 1, 16, '#a4a298');
    if (kachelY % 2) rechteck(X, Y, 16, 1, '#a4a298')
  },
  // Zeichnet den Boden der Gartenabteilung: grüne Kunstrasenmatte.
  // Füllt die Kachel grün und setzt versetzte helle und dunkle Halme.
  kunstrasen(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#6aa84a');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) rechteck(X + i * 4 + (j % 2) * 2, Y + j * 4 + 1, 1, 2, (i + j + kachelX) % 2 ? '#88c464' : '#4e8a34')
  },
  // Zeichnet Betonboden mit Holzspänen im Zuschnitt.
  // Malt erst den Betonboden und streut darüber helle Späne nach festem Muster.
  spaene(kontext, kachelX, kachelY) {
    BOEDEN.beton(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let i = 0; i < 6; i++) rechteck(X + (kachelX * 5 + i * 7 + kachelY * 2) % 14, Y + (i * 4 + kachelX * 3 + kachelY * 7) % 15, 2, 1, i % 2 ? '#e0b070' : '#c89050')
  }
});

/* ---------- Hilfen ---------- */
// Zeichnet ein senkrecht stehendes Verkaufsregal, laenge Kacheln lang.
// Malt den Regalkörper, in der Mitte die Rückwand von oben und links und rechts davon bunte Waren, vorn das Kopfregal.
function gondelregal(kontext, X, Y, laenge, warenFarben) {
  const {
    rechteck,
    koerper
  } = zeichenHelfer(kontext), hoehe = laenge * 16;

  koerper(X + 1, Y, 14, hoehe - 1, '#e8e8f0', '#9a9ab0', '#ffffff', 4);
  for (let y = 2, nr = 0; y + 4 < hoehe - 5; y += 5, nr++)
    for (const [x, versatz] of [[2, 0], [9, 3]]) {
      const farbe = warenFarben[(nr + versatz) % warenFarben.length];
      rechteck(X + x, Y + y, 5, 4, UMRISS_FARBE);
      rechteck(X + x, Y + y, 5, 3, farbe);
      rechteck(X + x, Y + y, 5, 1, 'rgba(255,255,255,.5)');
      rechteck(X + x + 2, Y + y, 1, 3, 'rgba(24,16,24,.35)')
    }
  rechteck(X + 7, Y + 1, 2, hoehe - 7, '#7a7a90');
  rechteck(X + 7, Y + 1, 1, hoehe - 7, '#c8c8d8');
  rechteck(X + 3, Y + hoehe - 4, 10, 1, '#ffd800')
}

// Zeichnet ein Kühlregal an der linken Wand, laenge Kacheln lang.
// Malt den weißen Korpus, rechts die blaue Glasfront und dahinter Milch, Käse und Wurst.
function kuehlregal(kontext, X, Y, laenge) {
  const {
    rechteck,
    koerper
  } = zeichenHelfer(kontext), hoehe = laenge * 16;

  koerper(X, Y, 15, hoehe - 1, '#ffffff', '#c8c8d8', '#ffffff', 4);
  rechteck(X + 4, Y + 1, 10, hoehe - 6, '#1a50c0');
  rechteck(X + 5, Y + 2, 8, hoehe - 8, '#bfeaf0');
  const farben = ['#ffffff', '#ffd800', '#ff6a6a', '#3a8aff'];
  for (let y = 3, nr = 0; y + 3 < hoehe - 6; y += 4, nr++)
    for (let i = 0; i < 2; i++) {
      rechteck(X + 6 + i * 4, Y + y, 3, 3, UMRISS_FARBE);
      rechteck(X + 6 + i * 4, Y + y, 3, 2, farben[(nr + i) % 4])
    }
  for (let y = 15; y < hoehe - 6; y += 16) rechteck(X + 4, Y + y, 10, 1, '#1a50c0')
}

const WAREN_BUNT = ['#e82a2a', '#ffd800', '#3a8aff', '#3ab04a', '#ff9a2a'],
  WAREN_HELL = ['#ff9a2a', '#ffffff', '#c86adf', '#ffd800', '#7ab0ff'],
  WAREN_GRUEN = ['#3ab04a', '#c07a38', '#e82a2a', '#fff3a0', '#1a50c0'];

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  // Supermarkt
  kasse: {
    n: 'Kasse mit Warenband',
    w: 1,
    h: 2,
    // Zeichnet eine Supermarktkasse von oben (1×2 Kacheln).
    // Malt den Kassentisch, oben das dunkle Warenband mit Einkäufen, unten Kassenbildschirm und Tastatur.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 30, '#c8c8d8', '#9a9ab0', '#ffffff', 4);
      umriss(X + 3, Y + 2, 10, 14, '#3a3a4a');
      for (let j = 4; j < 15; j += 3) rechteck(X + 4, Y + j, 8, 1, '#2a2030');
      rechteck(X + 5, Y + 4, 3, 3, '#e82a2a');
      rechteck(X + 9, Y + 6, 2, 4, '#3ab04a');
      rechteck(X + 5, Y + 10, 4, 2, '#ffd800');
      umriss(X + 2, Y + 17, 8, 6, '#2a2030');
      rechteck(X + 3, Y + 18, 6, 3, '#7ad0ff');
      umriss(X + 9, Y + 20, 5, 5, '#ffffff');
      rechteck(X + 10, Y + 22, 3, 1, '#9a9ab0');
      rechteck(X + 3, Y + 28, 10, 1, '#e82a2a')
    }
  },
  tiefkuehltruhe: {
    n: 'Tiefkühltruhe',
    w: 2,
    h: 1,
    // Zeichnet eine Tiefkühltruhe (2×1 Kacheln).
    // Malt den weißen Korpus mit zwei Glasdeckeln, darunter Packungen, dazu Glanzstriche und ein blaues Band vorn.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      for (const x of [3, 16]) {
        umriss(X + x, Y + 2, 13, 8, '#8acbe8');
        rechteck(X + x + 2, Y + 5, 3, 3, '#3ab04a');
        rechteck(X + x + 6, Y + 4, 3, 4, '#ff9a2a');
        rechteck(X + x + 10, Y + 5, 2, 3, '#e82a2a');
        rechteck(X + x + 1, Y + 3, 5, 1, '#ffffff');
        rechteck(X + x + 9, Y + 3, 2, 1, '#ffffff')
      }
      rechteck(X + 2, Y + 12, 28, 1, '#3a8aff')
    }
  },
  obstauslage: {
    n: 'Obst- und Gemüseauslage',
    w: 2,
    h: 1,
    // Zeichnet eine Obst- und Gemüseauslage (2×1 Kacheln).
    // Malt den Holztisch mit vier Kisten und füllt jede mit runden Früchten einer Farbe.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c07a38', '#3a8a3a', '#e0a060', 3);
      for (const [i, farbe, licht] of [[0, '#e82a2a', '#ff8a8a'], [1, '#ff9a2a', '#ffd08a'], [2, '#3ab04a', '#9ae08a'], [3, '#ffd800', '#fff3a0']]) {
        umriss(X + 2 + i * 7, Y + 2, 7, 9, '#7a4418');
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 2; k++) {
            rechteck(X + 3 + i * 7 + k * 3, Y + 4 + j * 3, 2, 2, farbe);
            rechteck(X + 3 + i * 7 + k * 3, Y + 4 + j * 3, 1, 1, licht)
          }
      }
    }
  },
  backtheke: {
    n: 'Backtheke',
    w: 2,
    h: 1,
    // Zeichnet eine Backtheke (2×1 Kacheln).
    // Malt den Tresen, unter der Glasscheibe Brote und Brötchen und vorn die Holzverkleidung.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#e0a060', '#8a5426', '#f0c890', 4);
      umriss(X + 3, Y + 2, 26, 8, '#fff4e0');
      for (const x of [5, 13, 21]) {
        ellipse(kontext, X + x, Y + 4, 7, 5, '#7a4418');
        ellipse(kontext, X + x, Y + 3, 7, 5, '#d08a3a');
        for (const dx of [2, 4]) rechteck(X + x + dx, Y + 4, 1, 2, '#f8d8a0')
      }
      for (let i = 4; i < 30; i += 5) rechteck(X + i, Y + 11, 1, 3, '#5a3416')
    }
  },
  einkaufswagen: {
    n: 'Einkaufswagen',
    w: 1,
    h: 2,
    // Zeichnet eine Reihe ineinandergeschobener Einkaufswagen von oben (1×2 Kacheln).
    // Malt vier versetzte Gitterkörbe, jeder mit rotem Schiebegriff an der Unterkante.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 30, 10, 1, 'rgba(24,16,24,.35)');
      umriss(X + 3, Y + 1, 10, 28, '#9a9ab0');
      for (let y = 3; y < 28; y += 2) rechteck(X + 4, Y + y, 8, 1, '#e8e8f0');
      for (const x of [6, 9]) rechteck(X + x, Y + 2, 1, 26, '#5a5a70');
      for (const y of [11, 17, 23, 28]) {
        rechteck(X + 1, Y + y - 1, 14, 3, UMRISS_FARBE);
        rechteck(X + 2, Y + y, 12, 1, '#e82a2a')
      }
    }
  },
  pfandautomat: {
    n: 'Leergutautomat',
    w: 1,
    h: 1,
    // Zeichnet einen Leergutautomaten schräg von oben.
    // Malt den grünen Korpus, vorn das runde Einwurfloch, daneben Bildschirm und Bonausgabe.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#3ab04a', '#c8c8d8', '#7ad08a', 8);
      rechteck(X + 4, Y + 3, 8, 1, '#ffffff');
      ellipse(kontext, X + 3, Y + 7, 6, 6, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 8, 4, 4, '#5a5a70');
      umriss(X + 10, Y + 7, 4, 4, '#7ad0ff');
      rechteck(X + 10, Y + 12, 3, 1, '#ffffff')
    }
  },
  // Lager und Warenannahme
  palette: {
    n: 'Palette mit Ware',
    w: 1,
    h: 1,
    // Zeichnet eine beladene Palette schräg von oben.
    // Malt unten die Holzpalette, darauf vier Kartons mit Klebeband unter Folie.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 15, 14, 1, 'rgba(24,16,24,.35)');
      umriss(X, Y + 10, 16, 5, '#a86a34');
      for (const x of [4, 10]) rechteck(X + x, Y + 12, 3, 2, UMRISS_FARBE);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          umriss(X + 1 + i * 7, Y + 1 + j * 5, 7, 6, (i + j) % 2 ? '#c89858' : '#d8a868');
          rechteck(X + 4 + i * 7, Y + 2 + j * 5, 1, 4, '#a87838')
        }
      rechteck(X + 2, Y + 2, 12, 1, 'rgba(255,255,255,.6)')
    }
  },
  saecke: {
    n: 'Palette mit Blumenerde',
    w: 1,
    h: 1,
    // Zeichnet eine Palette mit Säcken voll Blumenerde.
    // Malt unten die Holzpalette und darauf drei gestapelte Säcke mit hellem Etikett.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 15, 14, 1, 'rgba(24,16,24,.35)');
      umriss(X, Y + 11, 16, 4, '#a86a34');
      for (const [y, farbe, licht] of [[8, '#5a3a20', '#7a5434'], [4, '#2a7a3a', '#5ab05a'], [0, '#5a3a20', '#7a5434']]) {
        umriss(X + 1, Y + y, 14, 5, farbe);
        rechteck(X + 2, Y + y + 1, 12, 1, licht);
        rechteck(X + 6, Y + y + 1, 4, 3, '#ffd800')
      }
    }
  },
  hubwagen: {
    n: 'Hubwagen',
    w: 1,
    h: 2,
    // Zeichnet einen Hubwagen von oben (1×2 Kacheln).
    // Malt oben die Deichsel mit Griff, darunter den gelben Block und zwei lange Gabelzinken.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 30, 10, 1, 'rgba(24,16,24,.35)');
      umriss(X + 4, Y + 1, 8, 4, '#3a3a4a');
      umriss(X + 6, Y + 4, 4, 6, '#9a9ab0');
      umriss(X + 2, Y + 9, 12, 6, '#ffd800');
      rechteck(X + 3, Y + 10, 10, 1, '#fff3a0');
      for (const x of [2, 9]) {
        umriss(X + x, Y + 14, 5, 16, '#ffd800');
        rechteck(X + x + 1, Y + 15, 1, 14, '#fff3a0')
      }
    }
  },
  // Baumarkt
  baumarktregal: {
    n: 'Baumarktregal',
    w: 2,
    h: 1,
    // Zeichnet ein Schwerlastregal mit Werkzeug und Kleinteilen (2×1 Kacheln).
    // Malt den orangefarbenen Rahmen, hinten Maschinenkartons, davor Kleinteilekästen und vorn die Preisschiene.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 32, 14, '#5a5a70', '#ff7010', '#ff9a2a', 3);
      for (const [i, farbe] of [[0, '#1a50c0'], [1, '#3ab04a'], [2, '#e82a2a']]) {
        umriss(X + 2 + i * 10, Y + 1, 9, 6, farbe);
        rechteck(X + 4 + i * 10, Y + 3, 5, 2, '#ffffff')
      }
      const kastenFarben = ['#ffd800', '#c8c8d8', '#7ab0ff', '#c8c8d8'];
      for (let i = 0; i < 7; i++) rechteck(X + 2 + i * 4, Y + 8, 3, 3, kastenFarben[i % 4]);
      for (let i = 3; i < 30; i += 7) rechteck(X + i, Y + 12, 4, 1, '#ffffff')
    }
  },
  farbregal: {
    n: 'Farbenregal',
    w: 2,
    h: 1,
    // Zeichnet ein Regal mit Farbeimern (2×1 Kacheln).
    // Malt den Regalkörper und zwei Reihen weißer Eimer, deren runde Deckel die Farbe zeigen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 32, 14, '#5a5a70', '#ff7010', '#ff9a2a', 3);
      const eimerFarben = ['#e82a2a', '#ffd800', '#3a8aff', '#3ab04a', '#c86adf', '#ff9a2a', '#7ad0ff'];
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 5; i++) {
          ellipse(kontext, X + 1 + i * 6, Y + 1 + j * 5, 6, 5, UMRISS_FARBE);
          ellipse(kontext, X + 2 + i * 6, Y + 2 + j * 5, 4, 3, '#ffffff');
          rechteck(X + 3 + i * 6, Y + 2 + j * 5, 2, 2, eimerFarben[(i + j * 3) % 7])
        }
      for (let i = 3; i < 30; i += 7) rechteck(X + i, Y + 12, 4, 1, '#ffffff')
    }
  },
  farbmischer: {
    n: 'Farbmischmaschine',
    w: 1,
    h: 1,
    // Zeichnet eine Farbmischmaschine schräg von oben.
    // Malt das graue Gehäuse, oben die Farbtöne im Kreis und vorn den Eimer in der Öffnung.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#c8c8d8', '#9a9ab0', '#ffffff', 6);
      for (const [x, y, farbe] of [[4, 2, '#e82a2a'], [8, 2, '#ffd800'], [10, 4, '#3ab04a'], [8, 6, '#3a8aff'], [4, 6, '#c86adf'], [2, 4, '#ff9a2a']]) rechteck(X + x + 1, Y + y, 2, 2, farbe);
      umriss(X + 5, Y + 9, 6, 6, '#2a2030');
      rechteck(X + 6, Y + 11, 4, 3, '#ffffff');
      rechteck(X + 6, Y + 11, 4, 1, '#e82a2a')
    }
  },
  infotheke: {
    n: 'Infotheke',
    w: 3,
    h: 1,
    // Zeichnet eine Infotheke (3×1 Kacheln).
    // Malt den orangefarbenen Tresen mit Bildschirm, Prospekten und Telefon und vorn ein weißes i auf Blau.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 46, 14, '#e8e8f0', '#ff7010', '#ffffff', 6);
      umriss(X + 5, Y + 2, 10, 5, '#2a2030');
      rechteck(X + 6, Y + 3, 8, 2, '#7ad0ff');
      for (const [x, farbe] of [[30, '#ffd800'], [34, '#e82a2a']]) umriss(X + x, Y + 3, 4, 5, farbe);
      umriss(X + 40, Y + 3, 5, 4, '#3a3a4a');
      umriss(X + 20, Y + 5, 8, 10, '#1a50c0');
      rechteck(X + 23, Y + 7, 2, 1, '#ffffff');
      rechteck(X + 23, Y + 9, 2, 4, '#ffffff')
    }
  },
  plattensaege: {
    n: 'Plattensäge',
    w: 2,
    h: 2,
    // Zeichnet eine Plattensäge von oben (2×2 Kacheln).
    // Malt den Maschinentisch mit Führungsschienen, darauf eine angesägte Holzplatte, Sägeblatt und Notaus.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 30, '#9a9ab0', '#5a5a70', '#c8c8d8', 5);
      for (const y of [4, 21]) rechteck(X + 2, Y + y, 28, 2, '#5a5a70');
      umriss(X + 4, Y + 7, 24, 13, '#e0b070');
      for (const y of [10, 13, 16]) rechteck(X + 5, Y + y, 22, 1, '#c89050');
      rechteck(X + 5, Y + 8, 22, 1, '#f4d09a');
      rechteck(X + 17, Y + 3, 1, 13, UMRISS_FARBE);
      ellipse(kontext, X + 13, Y + 14, 9, 9, UMRISS_FARBE);
      ellipse(kontext, X + 14, Y + 15, 7, 7, '#e8e8f0');
      ellipse(kontext, X + 16, Y + 17, 3, 3, '#e82a2a');
      rechteck(X + 4, Y + 27, 6, 2, '#ffd800');
      rechteck(X + 25, Y + 27, 3, 2, '#e82a2a')
    }
  },
  holzstapel: {
    n: 'Holzstapel',
    w: 2,
    h: 1,
    // Zeichnet einen Stapel Bretter (2×1 Kacheln).
    // Malt vier Bretter von oben mit Maserung und vorn die gestapelten Kanten.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#e0b070', '#a86a34', '#f4d09a', 5);
      for (const y of [4, 7]) {
        rechteck(X + 2, Y + y - 1, 28, 1, '#8a5426');
        rechteck(X + 2, Y + y, 28, 1, '#f4d09a')
      }
      for (const [x, y] of [[6, 2], [19, 5], [11, 8], [24, 8]]) rechteck(X + x, Y + y, 4, 1, '#c89050');
      rechteck(X + 2, Y + 12, 28, 1, UMRISS_FARBE);
      for (const x of [9, 20]) rechteck(X + x, Y + 10, 1, 4, UMRISS_FARBE)
    }
  },
  pflanzentisch: {
    n: 'Pflanzentisch',
    w: 1,
    h: 2,
    // Zeichnet einen Verkaufstisch mit Topfpflanzen (1×2 Kacheln).
    // Malt den Tisch und darauf sechs Pflanzen von oben mit Blättern und Blüte.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 30, '#c8c8d8', '#7a7a90', '#ffffff', 4);
      const bluetenFarben = ['#ff6aa0', '#ffd800', '#e82a2a', '#c86adf', '#ffffff', '#ff9a2a'];
      for (let nr = 0; nr < 6; nr++) {
        const x = X + 2 + (nr % 2) * 6,
          y = Y + 2 + ((nr / 2) | 0) * 8;
        ellipse(kontext, x, y, 6, 7, '#1e5a22');
        ellipse(kontext, x, y, 6, 6, '#3ab04a');
        rechteck(x + 1, y + 1, 1, 1, '#8ae07a');
        rechteck(x + 2, y + 2, 2, 2, bluetenFarben[nr])
      }
    }
  }
});

// Lange Regale (1×5 Kacheln): Verkaufsregale mit drei Sortimenten und das Kühlregal
const REGAL_LAENGE = 5;
[['', WAREN_BUNT], ['2', WAREN_HELL], ['3', WAREN_GRUEN]].forEach(([sorte, warenFarben]) => {
  MOEBEL['verkaufsregal' + sorte] = {
    n: 'Verkaufsregal',
    w: 1,
    h: REGAL_LAENGE,
    // Zeichnet dieses Verkaufsregal über gondelregal.
    d(kontext, X, Y) {
      gondelregal(kontext, X, Y, REGAL_LAENGE, warenFarben)
    }
  }
});
MOEBEL.kuehlregal = {
  n: 'Kühlregal',
  w: 1,
  h: REGAL_LAENGE,
  // Zeichnet das Kühlregal über die gleichnamige Hilfe.
  d(kontext, X, Y) {
    kuehlregal(kontext, X, Y, REGAL_LAENGE)
  }
};

/* ---------- Personen ---------- */
// Marktmitarbeiter in rotem Oberteil mit dunkler Hose, Baumarktmitarbeiter in Orange mit blauer Hose
Object.assign(PERSONEN_LOOK, {
  marktkraft: {
    n: 'Mitarbeiter',
    m: {
      p: 'r',
      P: 'R',
      b: 'E',
      B: 'E'
    }
  },
  baumarktkraft: {
    n: 'Mitarbeiter',
    m: {
      p: 'o',
      P: 'O',
      b: 'B',
      B: 'N'
    }
  }
});
for (const aussehen of ['marktkraft', 'baumarktkraft']) {
  const farbTausch = PERSONEN_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}
