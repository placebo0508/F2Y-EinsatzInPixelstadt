/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte.js
   ---------------------------------------------------------------------
   Neue Objekte, Böden und Personen für die weiteren Einsätze
   (Mehrfamilienhaus, Keller, Kfz-Werkstatt, Gaststätte).
   Gleicher Stil wie in sprites.js: 16-Pixel-Kacheln, dunkler Umriss (UMRISS_FARBE),
   Lichtkante oben, Schatten unten rechts (Hilfen rechteck, umriss, koerper aus zeichenHelfer).
   Perspektive wie bei allen Möbeln: schräg von oben – große Oberseite,
   darunter ein schmaler Streifen der Vorderseite. Runde Dinge (Reifen,
   Fässer, Flaschen) zeigen oben eine Ellipse. Autos als Bild von oben (img/autos.png).
   Die Möbel werden in MOEBEL ergänzt, die Böden in BOEDEN, die Personen in FIGUREN.
   Wird direkt nach sprites.js geladen.
   ===================================================================== */

// Zeichnet eine gefüllte Pixel-Ellipse breite×hoehe an (x,y) – für Reifen, Fässer, Flaschen und Hocker (schräg von oben).
// Berechnet für jede Pixelzeile aus der Ellipsengleichung die halbe Breite und füllt die Zeile mittig.
function ellipse(kontext, x, y, breite, hoehe, farbe) {
  kontext.fillStyle = farbe;
  const halbachseX = breite / 2,
    halbachseY = hoehe / 2;

  for (let j = 0; j < hoehe; j++) {
    const relativY = (j + .5 - halbachseY) / halbachseY,
      halbeZeile = Math.round(halbachseX * Math.sqrt(Math.max(0, 1 - relativY * relativY)));
    kontext.fillRect(x + Math.round(halbachseX - halbeZeile), y + j, 2 * halbeZeile, 1)
  }
}

// Zeichnet einen gefüllten Pixelkreis mit Durchmesser durchmesser an (x,y).
// Ruft ellipse mit gleicher Breite und Höhe auf.
const kreis = (kontext, x, y, durchmesser, farbe) => ellipse(kontext, x, y, durchmesser, durchmesser, farbe);

/* Autos von oben: Bildstreifen img/autos.png mit 8 Autos zu je 32×48 Pixel (Front oben).
   Reihenfolge: rot, blau, silber, weiß, gelb, grün, schwarz, dunkelblau. */
const AUTO_FARBEN = ['rot', 'blau', 'silber', 'weiß', 'gelb', 'grün', 'schwarz', 'dunkelblau'];
const AUTO_BILD = new Image();
// Sorgt dafür, dass das Spielfeld neu gezeichnet wird, sobald das Autobild geladen ist.
// Verwirft das zwischengespeicherte Grundbild (basisEbene) und ruft, falls vorhanden, window.onAutos auf.
AUTO_BILD.onload = () => {
  if (typeof basisEbene !== 'undefined') basisEbene = null;
  if (window.onAutos) window.onAutos()
};
AUTO_BILD.src = 'img/autos.png';

// Zeichnet ein Auto von oben (32×48 Pixel) an die Pixelposition (X,Y).
// Schneidet das Auto mit der Nummer autoNummer aus dem Bildstreifen aus, sofern das Bild schon geladen ist.
const autoVonOben = (kontext, X, Y, autoNummer) => {
  if (AUTO_BILD.complete && AUTO_BILD.naturalWidth) kontext.drawImage(AUTO_BILD, autoNummer * 32, 0, 32, 48, X, Y, 32, 48)
};

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet Linoleum im Treppenraum: grün-grau mit feiner Sprenkelung.
  // Füllt die Kachel grün-grau, streut sechs dunkle Pixel nach einem festen Muster und setzt oben eine Lichtkante.
  linoleum(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#8ab89a');
    for (let fleck = 0; fleck < 6; fleck++) rechteck(X + (kachelX * 7 + fleck * 5 + kachelY * 3) % 15, Y + (fleck * 7 + kachelY * 5) % 15, 1, 1, '#6a9a7a');
    rechteck(X, Y, 16, 1, '#a0ccb0')
  },
  // Zeichnet Treppenstufen (Stufen laufen von oben nach unten).
  // Füllt die Kachel hellgrau und setzt vier Stufen mit heller Kante und dunkler Fuge.
  treppe(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#b8b8c8');
    for (let j = 0; j < 4; j++) {
      rechteck(X, Y + j * 4, 16, 1, '#e8e8f0');
      rechteck(X, Y + j * 4 + 3, 16, 1, '#7a7a90')
    }
  },
  // Zeichnet Beton im Keller: grau mit Flecken und Rissen.
  // Füllt die Kachel grau, setzt fünf dunklere Flecken und auf jeder dritten Kachel einen kleinen Riss.
  beton(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#9a9aa6');
    for (let fleck = 0; fleck < 5; fleck++) rechteck(X + (kachelX * 5 + fleck * 6 + kachelY) % 14, Y + (fleck * 5 + kachelY * 3) % 14, 2, 1, '#8a8a96');
    if ((kachelX + kachelY) % 3 === 0) {
      rechteck(X + 3, Y + 9, 4, 1, '#7a7a86');
      rechteck(X + 7, Y + 10, 3, 1, '#7a7a86')
    }
  },
  // Zeichnet den Hallenboden der Werkstatt: dunkelgrau, versiegelt, mit Ölflecken.
  // Füllt die Kachel dunkelgrau mit heller Kante oben/links und setzt auf einem Teil der Kacheln einen Ölfleck.
  halle(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#6a6e7a');
    rechteck(X, Y, 16, 1, '#7a7e8a');
    rechteck(X, Y, 1, 16, '#7a7e8a');
    if ((kachelX * 3 + kachelY * 7) % 5 === 0) {
      rechteck(X + 5, Y + 6, 5, 3, '#4a4c56');
      rechteck(X + 6, Y + 5, 3, 1, '#4a4c56')
    }
  },
  // Zeichnet Hallenboden mit gelber Fahrspur-Markierung.
  // Malt erst den normalen Hallenboden und darüber einen gelben Längsstreifen mit dunkleren Querstrichen.
  hallegelb(kontext, kachelX, kachelY) {
    BOEDEN.halle(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 6, Y, 4, 16, '#ffd800');
    for (let j = 0; j < 16; j += 4) rechteck(X + 6, Y + j, 4, 1, '#c8a000')
  },
  // Zeichnet Bürofliesen: große hellgraue Platten.
  // Füllt die Kachel hellgrau und setzt dunklere Fugen oben und links.
  buero(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#d8d8e2');
    rechteck(X, Y, 16, 1, '#b0b0c0');
    rechteck(X, Y, 1, 16, '#b0b0c0')
  },
  // Zeichnet Holzdielen im Gastraum: dunkle, lange Bretter.
  // Füllt die Kachel braun und teilt sie in vier senkrechte Bretter mit Fuge, Lichtkante und versetztem Astloch.
  dielen(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#a8642c');
    for (let i = 0; i < 4; i++) {
      rechteck(X + i * 4, Y, 1, 16, '#7a4418');
      rechteck(X + i * 4 + 1, Y, 1, 16, '#c07a38');
      rechteck(X + i * 4 + 2, Y + ((kachelX * 5 + i * 9 + kachelY * 7) % 14), 2, 1, '#7a4418')
    }
  },
  // Zeichnet den Boden der Gastroküche: kleine grau-weiße, rutschfeste Fliesen.
  // Malt ein 4×4-Schachbrett aus grauen und weißen Fliesen mit Fuge oben.
  gastro(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        rechteck(X + i * 4, Y + j * 4, 4, 4, (i + j) % 2 ? '#c8ccd4' : '#e8eaf0');
        rechteck(X + i * 4, Y + j * 4, 4, 1, '#a8acb8')
      }
  }
});

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  // Mehrfamilienhaus
  briefkasten: {
    n: 'Briefkastenanlage',
    w: 2,
    h: 1,
    // Zeichnet eine Briefkastenanlage an der Wand.
    // Malt eine schmale Oberseite und vorn vier Klappen mit Namensschildern.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 30, 12, '#c8c8d8', '#9a9ab0', '#ffffff', 8);
      for (let i = 0; i < 4; i++) {
        umriss(X + 3 + i * 7, Y + 6, 6, 6, '#e8e8f0');
        rechteck(X + 4 + i * 7, Y + 7, 4, 1, UMRISS_FARBE);
        rechteck(X + 5 + i * 7, Y + 9, 2, 1, '#ffd800')
      }
    }
  },
  schuhregal: {
    n: 'Schuhregal',
    w: 1,
    h: 1,
    // Zeichnet ein Schuhregal schräg von oben.
    // Malt die Ablage und darauf vier farbige Schuhpaare, je zwei Schuhe nebeneinander.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 14, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      for (const [x, y, farbe] of [[2, 4, '#e82a2a'], [9, 4, '#2a2030'], [2, 8, '#3a8aff'], [9, 8, '#ffd800']]) {
        for (const dx of [0, 3]) {
          rechteck(X + x + dx, Y + y, 3, 4, UMRISS_FARBE);
          rechteck(X + x + dx, Y + y + 1, 2, 2, farbe);
          rechteck(X + x + dx, Y + y + 1, 1, 1, '#ffffff')
        }
      }
    }
  },
  fussmatte: {
    n: 'Fußmatte',
    w: 1,
    h: 1,
    // Zeichnet eine Fußmatte.
    // Malt eine braune Matte mit Längsrillen und einem helleren Feld in der Mitte.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      umriss(X + 1, Y + 4, 14, 9, '#8a5426');
      for (let i = 0; i < 12; i += 2) rechteck(X + 2 + i, Y + 5, 1, 7, '#a86a34');
      rechteck(X + 4, Y + 7, 8, 3, '#c07a38')
    }
  },
  bank: {
    n: 'Eckbank',
    w: 2,
    h: 1,
    // Zeichnet eine Eckbank (2×1 Kacheln).
    // Malt den Holzkörper und darauf zwei rote Sitzpolster mit heller Kante.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c07a38', '#8a5426', '#e0a060', 5);
      umriss(X + 3, Y + 4, 12, 5, '#e82a2a');
      umriss(X + 17, Y + 4, 12, 5, '#e82a2a');
      rechteck(X + 4, Y + 5, 10, 1, '#ff6a6a');
      rechteck(X + 18, Y + 5, 10, 1, '#ff6a6a')
    }
  },
  // Keller
  verschlag: {
    n: 'Kellerverschlag',
    w: 1,
    h: 1,
    // Zeichnet einen Kellerverschlag von oben.
    // Malt Lattenwände hinten und seitlich und darin Kisten von oben.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X, Y, 16, 3, '#a86a34');
      for (let i = 1; i < 16; i += 3) rechteck(X + i, Y, 1, 3, '#7a4418');
      rechteck(X, Y + 3, 16, 1, UMRISS_FARBE);
      rechteck(X, Y, 2, 16, '#8a5426');
      rechteck(X + 14, Y, 2, 16, '#8a5426');
      for (let j = 1; j < 16; j += 3) {
        rechteck(X, Y + j, 2, 1, '#5a3416');
        rechteck(X + 14, Y + j, 2, 1, '#5a3416')
      }
      koerper(X + 3, Y + 5, 6, 7, '#d8a868', '#a87838', '#f0c890', 2);
      rechteck(X + 5, Y + 6, 1, 3, '#a87838');
      koerper(X + 9, Y + 8, 4, 6, '#3a8aff', '#1a50c0', '#7ab0ff', 2)
    }
  },
  heizkessel: {
    n: 'Heizkessel',
    w: 1,
    h: 1,
    // Zeichnet einen Heizkessel schräg von oben.
    // Malt den Kesselkörper, hinten zwei Rohre (Vor- und Rücklauf) mit runder Öffnung und vorn das Brennerfenster.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 14, 13, '#e8e8f0', '#c8c8d8', '#ffffff', 5);
      for (const [x, farbe, licht] of [[3, '#c86010', '#ff9a2a'], [9, '#1a50c0', '#7ab0ff']]) {
        rechteck(X + x, Y, 4, 4, UMRISS_FARBE);
        rechteck(X + x + 1, Y, 2, 4, farbe);
        ellipse(kontext, X + x, Y + 3, 4, 4, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 4, 2, 2, licht)
      }
      umriss(X + 4, Y + 10, 5, 4, '#2a2030');
      rechteck(X + 5, Y + 11, 2, 2, '#ff7010');
      rechteck(X + 11, Y + 11, 2, 1, '#3ab04a')
    }
  },
  oeltank: {
    n: 'Öltank',
    w: 2,
    h: 1,
    // Zeichnet einen Öltank (2×1 Kacheln).
    // Malt den hellen Tankkörper mit drei Sicken und einer Füllstandsanzeige.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c8c890', '#9a9a60', '#e8e8b0', 4);
      rechteck(X + 8, Y + 2, 1, 9, '#9a9a60');
      rechteck(X + 16, Y + 2, 1, 9, '#9a9a60');
      rechteck(X + 24, Y + 2, 1, 9, '#9a9a60');
      rechteck(X + 26, Y + 4, 3, 3, UMRISS_FARBE);
      rechteck(X + 27, Y + 5, 1, 1, '#ffd800')
    }
  },
  waschmaschine: {
    n: 'Waschmaschine',
    w: 1,
    h: 1,
    // Zeichnet eine Waschmaschine schräg von oben.
    // Malt Deckel mit Bedienleiste und vorn oben den Rand des Bullauges.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      rechteck(X + 2, Y + 2, 12, 3, '#c8c8d8');
      rechteck(X + 3, Y + 3, 2, 1, '#3a8aff');
      ellipse(kontext, X + 10, Y + 2, 3, 3, '#5a5a70');
      ellipse(kontext, X + 4, Y + 10, 8, 5, UMRISS_FARBE);
      ellipse(kontext, X + 5, Y + 11, 6, 3, '#7ad0ff');
      rechteck(X + 6, Y + 11, 2, 1, '#ffffff')
    }
  },
  trockner: {
    n: 'Wäschetrockner',
    w: 1,
    h: 1,
    // Zeichnet einen Wäschetrockner schräg von oben.
    // Malt Deckel mit Bedienleiste und vorn oben den Rand der Trommeltür.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#ffffff', '#e8e8f0', '#ffffff', 4);
      rechteck(X + 2, Y + 2, 12, 3, '#c8c8d8');
      rechteck(X + 3, Y + 3, 2, 1, '#ff7010');
      ellipse(kontext, X + 10, Y + 2, 3, 3, '#5a5a70');
      ellipse(kontext, X + 4, Y + 10, 8, 5, UMRISS_FARBE);
      ellipse(kontext, X + 5, Y + 11, 6, 3, '#9a9ab0')
    }
  },
  waeschestaender: {
    n: 'Wäscheständer',
    w: 1,
    h: 1,
    // Zeichnet einen Wäscheständer von oben.
    // Malt das Gestell mit Leinen und darüber hängende Wäschestücke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 15, 13, 1, 'rgba(24,16,24,.35)');
      umriss(X + 1, Y + 2, 14, 13, '#c8c8d8');
      rechteck(X + 2, Y + 3, 12, 11, '#9a9aa6');
      for (let j = 4; j < 14; j += 3) rechteck(X + 2, Y + j, 12, 1, '#e8e8f0');
      rechteck(X + 3, Y + 3, 4, 4, '#ff6aa0');
      rechteck(X + 3, Y + 3, 4, 1, '#ffaacc');
      rechteck(X + 8, Y + 6, 5, 5, '#3a8aff');
      rechteck(X + 8, Y + 6, 5, 1, '#7ab0ff');
      rechteck(X + 4, Y + 10, 3, 3, '#ffffff')
    }
  },
  fahrrad: {
    n: 'Fahrrad',
    w: 2,
    h: 1,
    // Zeichnet ein Fahrrad von der Seite (2×1 Kacheln), damit man es auf den ersten Blick erkennt.
    // Malt Schatten, zwei Reifen mit Felge und Nabe, den roten Rahmen aus Linien, Kurbel, Sattel und Lenker.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      // Linie aus kleinen Quadraten der Kantenlänge dicke
      const linie = (x1, y1, x2, y2, dicke, farbe) => {
        const schritte = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
        for (let i = 0; i <= schritte; i++) rechteck(X + Math.round(x1 + (x2 - x1) * i / schritte), Y + Math.round(y1 + (y2 - y1) * i / schritte), dicke, dicke, farbe)
      };

      rechteck(X + 3, Y + 15, 27, 1, 'rgba(24,16,24,.35)');
      // Reifen (dunkel) und Felge (hell) als Ringe um die Nabe, Durchmesser 11
      for (const mitteX of [7, 24]) {
        for (let y = -5; y <= 5; y++)
          for (let x = -5; x <= 5; x++) {
            const abstand = Math.hypot(x, y);
            if (abstand < 5.5 && abstand >= 3.9) rechteck(X + mitteX + x, Y + 9 + y, 1, 1, UMRISS_FARBE);
            else if (abstand < 3.9 && abstand >= 2.9) rechteck(X + mitteX + x, Y + 9 + y, 1, 1, '#c8c8d8')
          }
        rechteck(X + mitteX, Y + 9, 1, 1, '#c8c8d8')
      }
      // Rahmen: Hinterbau, Sattelrohr, Unterrohr, Oberrohr, Gabel
      const rahmen = [[7, 8, 14, 10], [7, 8, 12, 4], [14, 10, 11, 2], [14, 10, 21, 4], [12, 4, 21, 4], [20, 1, 23, 8]];
      for (const [x1, y1, x2, y2] of rahmen) linie(x1, y1, x2, y2, 2, '#e82a2a');
      linie(12, 4, 21, 4, 1, '#ff7a7a');
      // Kurbel, Sattel, Lenker
      rechteck(X + 13, Y + 10, 3, 3, UMRISS_FARBE);
      rechteck(X + 14, Y + 11, 1, 1, '#c8c8d8');
      rechteck(X + 8, Y + 1, 7, 2, UMRISS_FARBE);
      rechteck(X + 19, Y, 6, 2, UMRISS_FARBE);
      rechteck(X + 24, Y + 1, 2, 2, UMRISS_FARBE)
    }
  },
  kartons: {
    n: 'Kartonstapel',
    w: 1,
    h: 1,
    // Zeichnet einen Stapel Umzugskartons.
    // Malt zwei versetzte Kartons als Möbelkörper mit Klebebandstreifen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 6, 9, 9, '#d8a868', '#a87838', '#f0c890', 3);
      koerper(X + 6, Y + 2, 9, 9, '#d8a868', '#a87838', '#f0c890', 3);
      rechteck(X + 10, Y + 3, 1, 4, '#a87838');
      rechteck(X + 5, Y + 7, 1, 4, '#a87838')
    }
  },
  // Kfz-Werkstatt
  hebebuehne: {
    n: 'Hebebühne mit Auto',
    w: 2,
    h: 3,
    // Zeichnet eine Zwei-Säulen-Hebebühne mit Auto von oben (2×3 Kacheln).
    // Malt die Tragarme, darauf das Auto und links und rechts die gelben Säulen mit Schatten.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 1, Y + 12, 30, 3, '#5a5a70');
      rechteck(X + 1, Y + 33, 30, 3, '#5a5a70');
      autoVonOben(kontext, X, Y, 1);
      for (const x of [0, 26]) {
        rechteck(X + x + 1, Y + 19, 6, 10, 'rgba(24,16,24,.35)');
        umriss(X + x, Y + 17, 6, 10, '#ffd800');
        rechteck(X + x + 1, Y + 18, 4, 1, '#fff3a0');
        rechteck(X + x + 1, Y + 24, 4, 2, '#c8a000')
      }
    }
  },
  auto: {
    n: 'Auto (rot)',
    w: 2,
    h: 3,
    // Zeichnet das rote Auto von oben (2×3 Kacheln).
    // Kopiert das erste Auto aus dem Bildstreifen über autoVonOben.
    d(kontext, X, Y) {
      autoVonOben(kontext, X, Y, 0)
    }
  },
  werkbank: {
    n: 'Werkbank mit Schraubstock',
    w: 2,
    h: 1,
    // Zeichnet eine Werkbank mit Schraubstock (2×1 Kacheln).
    // Malt die Holzplatte mit grauem Unterbau und darauf Schraubstock, Werkstück und Werkzeuge.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 30, 12, '#c07a38', '#5a5a70', '#e0a060', 4);
      umriss(X + 3, Y + 1, 7, 6, '#3a8aff');
      rechteck(X + 4, Y + 2, 5, 1, '#7ab0ff');
      rechteck(X + 13, Y + 5, 8, 2, '#9a9ab0');
      rechteck(X + 23, Y + 4, 2, 4, '#e82a2a');
      rechteck(X + 26, Y + 5, 3, 2, '#ffd800')
    }
  },
  werkzeugwagen: {
    n: 'Werkzeugwagen',
    w: 1,
    h: 1,
    // Zeichnet einen Werkzeugwagen schräg von oben.
    // Malt Werkzeug in der Ablageschale und vorn die oberste Schublade.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 2, 12, 12, '#e82a2a', '#a01818', '#ff6a6a', 3);
      umriss(X + 3, Y + 3, 10, 6, '#3a3a4a');
      rechteck(X + 4, Y + 5, 6, 1, '#c8c8d8');
      rechteck(X + 9, Y + 4, 2, 3, '#c8c8d8');
      rechteck(X + 5, Y + 7, 3, 1, '#ffd800');
      rechteck(X + 6, Y + 11, 4, 1, '#c8c8d8')
    }
  },
  reifen: {
    n: 'Reifenstapel',
    w: 1,
    h: 1,
    // Zeichnet einen Reifenstapel schräg von oben.
    // Malt oben den Reifen mit Felgenloch und vorn die gestapelten Laufflächen.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 3, Y + 6, 13, 10, 'rgba(24,16,24,.35)');
      rechteck(X + 1, Y + 6, 14, 9, UMRISS_FARBE);
      rechteck(X + 2, Y + 6, 12, 8, '#2a2030');
      rechteck(X + 2, Y + 9, 12, 1, UMRISS_FARBE);
      rechteck(X + 2, Y + 12, 12, 1, UMRISS_FARBE);
      for (let i = 3; i < 13; i += 3) {
        rechteck(X + i, Y + 7, 1, 2, '#4a4058');
        rechteck(X + i + 1, Y + 10, 1, 2, '#4a4058')
      }
      ellipse(kontext, X + 1, Y + 1, 14, 9, UMRISS_FARBE);
      ellipse(kontext, X + 2, Y + 2, 12, 7, '#3a3048');
      ellipse(kontext, X + 4, Y + 3, 8, 5, '#5a5a70');
      ellipse(kontext, X + 5, Y + 4, 6, 3, '#181018');
      rechteck(X + 4, Y + 2, 4, 1, '#5a5068')
    }
  },
  oelfass: {
    n: 'Ölfass',
    w: 1,
    h: 1,
    // Zeichnet ein Ölfass schräg von oben.
    // Malt den runden Deckel mit Spundloch und vorn den Mantel mit Sicken.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 3, Y + 6, 12, 10, 'rgba(24,16,24,.35)');
      rechteck(X + 2, Y + 6, 12, 8, UMRISS_FARBE);
      rechteck(X + 3, Y + 6, 10, 7, '#1a50c0');
      rechteck(X + 3, Y + 6, 2, 7, '#3a8aff');
      rechteck(X + 3, Y + 9, 10, 1, '#102a80');
      ellipse(kontext, X + 2, Y + 10, 12, 5, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 10, 10, 3, '#1a50c0');
      ellipse(kontext, X + 2, Y + 1, 12, 8, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 2, 10, 6, '#3a8aff');
      ellipse(kontext, X + 4, Y + 3, 8, 4, '#5a9aff');
      rechteck(X + 9, Y + 4, 2, 1, UMRISS_FARBE);
      rechteck(X + 5, Y + 4, 1, 1, '#ffd800')
    }
  },
  schweisswagen: {
    n: 'Schweißwagen mit Gasflaschen',
    w: 1,
    h: 1,
    // Zeichnet einen Schweißwagen mit zwei Gasflaschen schräg von oben.
    // Malt den Wagen und darauf Acetylen- (kastanienbraun) und Sauerstoffflasche (blau, weiße Schulter) mit Schatten, runder Schulter und Ventil.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 6, 14, 9, '#5a5a70', '#3a3a4a', '#7a7a90', 3);
      for (const [x, farbe, schatten, schulter] of [[2, '#8a2a20', '#5a1a10', '#b04a3a'], [8, '#3a8aff', '#1a50c0', '#ffffff']]) {
        rechteck(X + x, Y + 4, 6, 6, UMRISS_FARBE);
        rechteck(X + x + 1, Y + 4, 4, 5, farbe);
        rechteck(X + x + 4, Y + 4, 1, 5, schatten);
        ellipse(kontext, X + x, Y + 1, 6, 6, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 2, 4, 4, schulter);
        rechteck(X + x + 2, Y + 2, 2, 2, UMRISS_FARBE)
      }
      rechteck(X + 6, Y + 1, 4, 1, '#e82a2a')
    }
  },
  gasflasche: {
    n: 'Propangasflasche',
    w: 1,
    h: 1,
    // Zeichnet eine stehende Propangasflasche schräg von oben.
    // Malt oben den Schutzkragen mit Ventil und vorn den roten Mantel.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 5, Y + 8, 10, 8, 'rgba(24,16,24,.35)');
      rechteck(X + 3, Y + 6, 10, 7, UMRISS_FARBE);
      rechteck(X + 4, Y + 6, 8, 6, '#e82a2a');
      rechteck(X + 4, Y + 6, 2, 6, '#ff6a6a');
      rechteck(X + 10, Y + 6, 2, 6, '#a01818');
      ellipse(kontext, X + 3, Y + 10, 10, 5, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 10, 8, 3, '#e82a2a');
      ellipse(kontext, X + 3, Y + 2, 10, 8, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 3, 8, 6, '#ff6a6a');
      ellipse(kontext, X + 5, Y + 4, 6, 4, '#9a9ab0');
      ellipse(kontext, X + 6, Y + 5, 4, 2, '#5a5a70');
      rechteck(X + 7, Y + 3, 2, 3, UMRISS_FARBE);
      rechteck(X + 7, Y + 3, 1, 1, '#ffd800')
    }
  },
  kompressor: {
    n: 'Kompressor',
    w: 1,
    h: 1,
    // Zeichnet einen Kompressor schräg von oben.
    // Malt einen liegenden roten Druckkessel und obendrauf den Motor.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 14, 13, 1, 'rgba(24,16,24,.35)');
      umriss(X + 1, Y + 5, 14, 10, '#e82a2a');
      rechteck(X + 2, Y + 6, 12, 2, '#ff6a6a');
      rechteck(X + 2, Y + 11, 12, 3, '#a01818');
      rechteck(X + 2, Y + 11, 12, 1, UMRISS_FARBE);
      umriss(X + 4, Y + 2, 7, 6, '#5a5a70');
      rechteck(X + 5, Y + 3, 5, 1, '#9a9ab0');
      ellipse(kontext, X + 11, Y + 2, 4, 4, UMRISS_FARBE);
      ellipse(kontext, X + 12, Y + 3, 2, 2, '#ffffff')
    }
  },
  aktenschrank: {
    n: 'Aktenschrank',
    w: 1,
    h: 1,
    // Zeichnet einen Aktenschrank schräg von oben.
    // Malt den Deckel mit Ordnern und Papier und vorn schmal die oberste Schublade.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#c8c8d8', '#9a9ab0', '#e8e8f0', 4);
      umriss(X + 3, Y + 3, 6, 5, '#ffffff');
      rechteck(X + 4, Y + 5, 4, 1, '#9a9ab0');
      umriss(X + 9, Y + 2, 4, 7, '#3a8aff');
      rechteck(X + 10, Y + 3, 2, 1, '#ffffff');
      rechteck(X + 6, Y + 12, 4, 1, UMRISS_FARBE)
    }
  },
  teileregal: {
    n: 'Ersatzteilregal',
    w: 2,
    h: 1,
    // Zeichnet ein Ersatzteilregal (2×1 Kacheln).
    // Malt den grauen Regalkörper mit zwei Fächern und füllt jedes mit vier farbigen Teilekisten.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#5a5a70', '#5a5a70', '#7a7a90', 0);
      const kistenFarben = ['#3a8aff', '#ffd800', '#e82a2a', '#d8a868'];
      for (let fach = 0; fach < 2; fach++) {
        rechteck(X + 3, Y + 3 + fach * 6, 26, 5, '#3a3a4a');
        for (let i = 0; i < 4; i++) rechteck(X + 4 + i * 6, Y + 4 + fach * 6, 5, 4, kistenFarben[(i + fach) % 4])
      }
    }
  },
  spind: {
    n: 'Spind',
    w: 1,
    h: 1,
    // Zeichnet einen Spind schräg von oben.
    // Malt den Deckel mit Helm und Tasche und vorn die Türen mit Lüftungsschlitzen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#7a9ab0', '#5a7a90', '#9ab8c8', 5);
      rechteck(X + 8, Y + 1, 1, 9, '#5a7a90');
      ellipse(kontext, X + 2, Y + 3, 6, 5, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 4, 4, 3, '#ffd800');
      umriss(X + 10, Y + 3, 4, 5, '#3a3a4a');
      for (const x of [3, 10]) rechteck(X + x, Y + 11, 3, 1, '#3a5a70');
      rechteck(X + 8, Y + 10, 1, 4, UMRISS_FARBE);
      rechteck(X + 6, Y + 12, 1, 1, '#ffd800');
      rechteck(X + 10, Y + 12, 1, 1, '#ffd800')
    }
  },
  kaffeekueche: {
    n: 'Kaffeeküche',
    w: 2,
    h: 1,
    // Zeichnet eine Kaffeeküche (2×1 Kacheln).
    // Malt die Arbeitsplatte mit Kaffeemaschine, Spüle und Wasserkocher und vorn die Schranktüren mit Griffen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#e8e8f0', '#c8c8d8', '#ffffff', 4);
      umriss(X + 3, Y + 2, 7, 7, '#2a2030');
      ellipse(kontext, X + 5, Y + 4, 3, 3, '#8a4a1a');
      umriss(X + 13, Y + 2, 9, 7, '#9a9eaa');
      ellipse(kontext, X + 14, Y + 3, 7, 5, '#c8ccd4');
      rechteck(X + 17, Y + 2, 1, 2, UMRISS_FARBE);
      ellipse(kontext, X + 24, Y + 3, 5, 5, UMRISS_FARBE);
      ellipse(kontext, X + 25, Y + 4, 3, 3, '#e82a2a');
      rechteck(X + 16, Y + 11, 1, 3, UMRISS_FARBE);
      for (const x of [8, 22]) rechteck(X + x, Y + 12, 2, 1, '#5a5a70')
    }
  },
  // Gaststätte
  theke: {
    n: 'Theke mit Zapfhahn',
    w: 3,
    h: 1,
    // Zeichnet eine Theke mit Zapfhahn (3×1 Kacheln) schräg von oben.
    // Malt den Tresen, darauf Zapfanlage mit drei Hähnen und drei Gläser, vorn die Holzverkleidung mit Leisten.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 46, 13, '#7a4418', '#5a3416', '#a06030', 4);
      rechteck(X + 2, Y + 3, 44, 1, '#c07a38');
      umriss(X + 6, Y + 3, 14, 4, '#c8c8d8');
      for (const x of [8, 12, 16]) {
        ellipse(kontext, X + x, Y + 2, 3, 3, UMRISS_FARBE);
        rechteck(X + x + 1, Y + 3, 1, 1, '#ffd800')
      }
      for (const x of [25, 31, 37]) {
        ellipse(kontext, X + x, Y + 5, 4, 4, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 6, 2, 2, '#fff3a0')
      }
      for (let i = 4; i < 46; i += 6) rechteck(X + i, Y + 11, 1, 3, '#7a4418')
    }
  },
  barhocker: {
    n: 'Barhocker',
    w: 1,
    h: 1,
    // Zeichnet einen Barhocker schräg von oben.
    // Malt den runden Sitz und darunter Fuß und Ring.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 4, Y + 11, 10, 5, 'rgba(24,16,24,.35)');
      ellipse(kontext, X + 3, Y + 10, 10, 5, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 11, 8, 3, '#7a7a90');
      rechteck(X + 7, Y + 7, 2, 5, UMRISS_FARBE);
      ellipse(kontext, X + 2, Y + 2, 12, 8, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 3, 10, 6, '#e82a2a');
      ellipse(kontext, X + 4, Y + 3, 6, 3, '#ff6a6a')
    }
  },
  tisch2: {
    n: 'Tisch (2 Plätze)',
    w: 1,
    h: 1,
    // Zeichnet einen Tisch für zwei Personen.
    // Malt links und rechts je eine Stuhllehne, dazwischen die Tischplatte mit Tischdecke und rotem Gegenstand.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      umriss(X + 1, Y + 5, 3, 6, '#8a5426');
      umriss(X + 12, Y + 5, 3, 6, '#8a5426');
      koerper(X + 3, Y + 3, 10, 10, '#c07a38', '#8a5426', '#e0a060', 2);
      umriss(X + 5, Y + 5, 6, 4, '#ffffff');
      rechteck(X + 7, Y + 6, 2, 2, '#e82a2a')
    }
  },
  tisch4: {
    n: 'Tisch (4 Plätze)',
    w: 2,
    h: 1,
    // Zeichnet einen Tisch für vier Personen (2×1 Kacheln).
    // Malt oben und unten je zwei Stuhllehnen, dazwischen die Tischplatte mit Tischdecke und zwei Gegenständen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      for (const x of [6, 20]) {
        umriss(X + x, Y, 6, 3, '#8a5426');
        umriss(X + x, Y + 13, 6, 3, '#8a5426')
      }
      koerper(X + 2, Y + 3, 28, 10, '#c07a38', '#8a5426', '#e0a060', 2);
      umriss(X + 5, Y + 5, 22, 5, '#ffffff');
      rechteck(X + 9, Y + 6, 3, 2, '#ffd800');
      rechteck(X + 20, Y + 6, 3, 2, '#3ab04a')
    }
  },
  gastroherd: {
    n: 'Gastroherd',
    w: 2,
    h: 1,
    // Zeichnet einen Gastroherd (2×1 Kacheln).
    // Malt den Edelstahlkörper mit vier Kochstellen (die zweite glüht) und einer Griffleiste vorn.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 32, 14, '#c8ccd4', '#9a9eaa', '#e8eaf0', 5);
      for (let i = 0; i < 4; i++) {
        umriss(X + 2 + i * 7, Y + 2, 6, 6, '#2a2030');
        rechteck(X + 4 + i * 7, Y + 4, 2, 2, i === 1 ? '#ff7010' : '#5a5a70')
      }
      rechteck(X + 3, Y + 11, 26, 1, '#5a5a70')
    }
  },
  edelstahl: {
    n: 'Edelstahl-Arbeitsfläche',
    w: 1,
    h: 1,
    // Zeichnet eine Edelstahl-Arbeitsfläche.
    // Malt den Edelstahlkörper und darauf ein Schneidbrett und einen roten Gegenstand.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 16, 14, '#c8ccd4', '#9a9eaa', '#ffffff', 5);
      umriss(X + 3, Y + 3, 7, 4, '#ffffff');
      rechteck(X + 11, Y + 3, 3, 2, '#e82a2a');
      rechteck(X + 1, Y + 10, 14, 1, '#7a7e8a')
    }
  },
  kuehlraum: {
    n: 'Kühlraum',
    w: 2,
    h: 2,
    // Zeichnet eine Kühlzelle schräg von oben.
    // Malt die Dachpaneele mit Kühlaggregat und vorn die Tür.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 30, '#e8eaf0', '#c8ccd4', '#ffffff', 6);
      for (const x of [8, 16, 24]) rechteck(X + x, Y + 2, 1, 22, '#c8ccd4');
      umriss(X + 4, Y + 4, 12, 8, '#9a9eaa');
      ellipse(kontext, X + 6, Y + 5, 6, 6, UMRISS_FARBE);
      ellipse(kontext, X + 7, Y + 6, 4, 4, '#5a5a70');
      rechteck(X + 13, Y + 6, 2, 1, '#3a8aff');
      umriss(X + 10, Y + 24, 12, 7, '#c8ccd4');
      rechteck(X + 19, Y + 26, 2, 3, UMRISS_FARBE);
      rechteck(X + 22, Y + 26, 6, 2, '#3a8aff')
    }
  },
  kisten: {
    n: 'Getränkekisten',
    w: 1,
    h: 1,
    // Zeichnet gestapelte Getränkekisten schräg von oben.
    // Malt die gelbe Kiste, darin acht Flaschenhälse von oben und vorn die Kistenwand mit Griffloch.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#ffd800', '#c8a000', '#fff080', 5);
      rechteck(X + 2, Y + 8, 12, 1, '#c8a000');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 4; i++) {
          rechteck(X + 3 + i * 3, Y + 3 + j * 3, 2, 2, '#2a6a1a');
          rechteck(X + 3 + i * 3, Y + 3 + j * 3, 1, 1, '#5ac04a')
        }
      rechteck(X + 5, Y + 11, 6, 2, '#a07800')
    }
  },
  umkleidekabine: {
    n: 'Umkleidekabine',
    w: 1,
    h: 1,
    // Zeichnet eine Umkleidekabine von oben: Trennwände, Hocker und davor ein zugezogener Vorhang.
    // Die Kabine lässt sich durchsuchen (VERSTECK in haus.js); darin sind nur Erwachsene.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      umriss(X, Y, 16, 10, '#e8d8c0');
      rechteck(X + 1, Y + 1, 14, 2, '#fff4e0');
      umriss(X + 5, Y + 3, 6, 5, '#a06030');
      umriss(X, Y + 8, 16, 8, '#c83a70');
      for (let i = 2; i < 15; i += 3) {
        rechteck(X + i, Y + 9, 1, 6, '#ff6aa0');
        rechteck(X + i + 1, Y + 9, 1, 6, '#8a2450')
      }
      rechteck(X + 1, Y + 8, 14, 1, '#ffd800')
    }
  },
  wckabine: {
    n: 'Toilettenkabine',
    w: 1,
    h: 1,
    // Zeichnet eine Toilettenkabine von oben.
    // Malt die Trennwände links und rechts und dazwischen Spülkasten und Becken mit Wasser.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X, Y, 1, 16, '#5a7a90');
      rechteck(X + 15, Y, 1, 16, '#5a7a90');
      umriss(X + 4, Y + 2, 8, 5, '#ffffff');
      umriss(X + 4, Y + 6, 8, 8, '#ffffff');
      rechteck(X + 6, Y + 8, 4, 4, '#bfeaf0')
    }
  }
});

// Weitere Autos: auto2 … auto8 in den übrigen Farben
AUTO_FARBEN.forEach((autoFarbe, i) => {
  if (i) MOEBEL['auto' + (i + 1)] = {
    n: 'Auto (' + autoFarbe + ')',
    w: 2,
    h: 3,
    // Zeichnet dieses Auto von oben (2×3 Kacheln).
    // Kopiert das Auto mit derselben Nummer aus dem Bildstreifen über autoVonOben.
    d(kontext, X, Y) {
      autoVonOben(kontext, X, Y, i)
    }
  }
});

/* ---------- Personen ---------- */
// Tauscht Farben in Figurenzeilen, z. B. für Kleidung: p/P = Oberteil, b/B = Hose (siehe Personen in sprites.js).
// Ersetzt jedes Zeichen, das in der Tauschtabelle steht, und lässt alle anderen unverändert.
const recolor = (zeilen, farbTausch) => zeilen.map(zeile => [...zeile].map(zeichen => farbTausch[zeichen] || zeichen).join(''));
// Mechaniker im blauen Overall, Azubi in grauem Overall, Koch in weißer Jacke,
// Gast in grünem Pulli, Nachbar im Bademantel
const PERSONEN_LOOK = {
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
PERSONEN_LOOK.gast2 = {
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
for (const aussehen in PERSONEN_LOOK) {
  const farbTausch = PERSONEN_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}

// Liefert das Bild einer Person in Haltung pose (U aufrecht, C kauernd, L liegend).
// Nimmt die Figur zum Aussehen person.look aus PERSONEN_LOOK, sonst die Figuren des Einfamilienhauses – jeweils mit Fluchthaube, wenn die Person eine trägt.
function personBild(person, pose) {
  const haubeKuerzel = person.hood ? 'H' : '';

  if (person.look && FIGUREN[person.look + pose + haubeKuerzel]) return FIGUREN[person.look + pose + haubeKuerzel];
  if (pose === 'L') return person.k === 'senior' ? (person.hood ? FIGUREN.oldH : FIGUREN.old) : person.hood ? FIGUREN.persH : FIGUREN.pers;
  if (pose === 'C') return person.hood ? FIGUREN.adCH : FIGUREN.adC;

  return person.hood ? FIGUREN.adUH : FIGUREN.adU
}

/* ---------- Seitlich stehende Betten, Schränke und Sofas ----------
   Jede Art gibt es zweimal: …links steht an der linken Wand (Kopfende, Rückwand oder Lehne links),
   …rechts an der rechten. Die rechte Fassung ist die gespiegelte linke. */
for (const seite of ['links', 'rechts']) {
  // Zeichenhelfer mit denselben Funktionen wie zeichenHelfer, aber x und Breite zählen von der Wandseite aus.
  // breite ist die Breite des Möbels in Pixeln, an der gespiegelt wird.
  const wandHelfer = (kontext, X, breite) => {
    const helfer = zeichenHelfer(kontext),
      ab = (x, w) => seite === 'links' ? X + x : X + breite - x - w;
    return {
      rechteck: (x, y, w, h, farbe) => helfer.rechteck(ab(x, w), y, w, h, farbe),
      umriss: (x, y, w, h, farbe) => helfer.umriss(ab(x, w), y, w, h, farbe),
      koerper: (x, y, w, h, ...rest) => helfer.koerper(ab(x, w), y, w, h, ...rest)
    }
  };

  MOEBEL['bett' + seite] = {
    n: 'Bett',
    w: 2,
    h: 1,
    // Zeichnet ein quer stehendes Einzelbett (2×1 Kacheln): Kopfteil an der Wand, Kissen, blaue Decke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = wandHelfer(kontext, X, 32);

      koerper(1, Y + 1, 30, 14, '#3a8aff', '#1a50c0', '#7ab0ff', 3);
      umriss(1, Y + 1, 5, 14, '#a06030');
      rechteck(2, Y + 2, 1, 12, '#c88a50');
      umriss(5, Y + 2, 6, 9, '#ffffff');
      rechteck(9, Y + 3, 1, 7, '#c8c8d8');
      rechteck(12, Y + 2, 1, 9, UMRISS_FARBE);
      for (let i = 15; i < 28; i += 3) rechteck(i, Y + 3 + i % 2, 1, 6, '#1a50c0')
    }
  };

  MOEBEL['doppelbett' + seite] = {
    n: 'Doppelbett',
    w: 2,
    h: 2,
    // Zeichnet ein quer stehendes Doppelbett (2×2 Kacheln): Kopfteil an der Wand, zwei Kissen, rosa Decke mit Punkten.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = wandHelfer(kontext, X, 32);

      koerper(1, Y + 1, 30, 30, '#ff6aa0', '#c83a70', '#ff9ac0', 3);
      umriss(1, Y + 1, 5, 30, '#a06030');
      rechteck(2, Y + 2, 1, 28, '#c88a50');
      umriss(5, Y + 3, 6, 11, '#ffffff');
      umriss(5, Y + 16, 6, 11, '#ffffff');
      rechteck(12, Y + 2, 1, 25, UMRISS_FARBE);
      for (let i = 15; i < 29; i += 3)
        for (let j = (i % 2) * 2; j < 22; j += 4) rechteck(i, Y + 3 + j, 1, 2, '#c83a70')
    }
  };

  MOEBEL['sofa' + seite] = {
    n: 'Sofa',
    w: 1,
    h: 2,
    // Zeichnet ein Sofa an der Seitenwand (1×2 Kacheln): Rückenlehne an der Wand, Armlehnen oben und unten, zwei Sitzpolster.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = wandHelfer(kontext, X, 16);

      koerper(1, Y + 1, 14, 30, '#3a8aff', '#1a50c0', '#7ab0ff', 4);
      umriss(1, Y + 1, 5, 27, '#1a50c0');
      rechteck(2, Y + 2, 1, 25, '#3a8aff');
      umriss(5, Y + 1, 10, 4, '#1a50c0');
      umriss(5, Y + 24, 10, 4, '#1a50c0');
      rechteck(6, Y + 14, 8, 1, UMRISS_FARBE)
    }
  };

  MOEBEL['schrank' + seite] = {
    n: 'Kleiderschrank',
    w: 1,
    h: 2,
    // Zeichnet einen Kleiderschrank an der Seitenwand (1×2 Kacheln): große Oberseite, zum Raum hin die beiden Türen mit Griffen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = wandHelfer(kontext, X, 16);

      koerper(1, Y + 1, 13, 30, '#c07a38', '#8a5426', '#e0a060', 7);
      rechteck(10, Y + 2, 3, 21, '#8a5426');
      rechteck(9, Y + 2, 1, 21, UMRISS_FARBE);
      rechteck(10, Y + 12, 3, 1, UMRISS_FARBE);
      rechteck(12, Y + 9, 2, 2, '#ffd800');
      rechteck(12, Y + 14, 2, 2, '#ffd800')
    }
  }
}
