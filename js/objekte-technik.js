/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-technik.js
   ---------------------------------------------------------------------
   Möbel und Böden für die Einsätze „Tiefgarage“ (parkhaus) und
   „Kellerparty“ (keller2). Gleicher Stil wie in objekte.js:
   16-Pixel-Kacheln, dunkler Umriss, Licht von oben links, schräg von oben
   gesehen (große Oberseite, unten schmaler Streifen Vorderseite).
   ===================================================================== */

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet den Boden des Parkdecks: glatter, dunkelgrauer Beton mit feinen Flecken.
  // Füllt die Kachel grau und streut nach einem festen Muster dunklere und hellere Pixel, auf manchen Kacheln eine Reifenspur.
  parkdeck(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#72767f');
    for (let fleck = 0; fleck < 4; fleck++) rechteck(X + (kachelX * 7 + fleck * 5 + kachelY * 3) % 14, Y + (fleck * 6 + kachelY * 5 + kachelX) % 15, 2, 1, fleck % 2 ? '#666a73' : '#7e828b');
    if ((kachelX * 5 + kachelY * 3) % 11 === 0) {
      rechteck(X + 5, Y + 7, 5, 3, '#565a63');
      rechteck(X + 6, Y + 6, 3, 1, '#565a63')
    }
  },
  // Zeichnet die linke Hälfte eines Stellplatzes mit weißer Linie am linken Rand.
  // Malt den Boden des Parkdecks und darüber die Linie.
  stellplatzl(kontext, kachelX, kachelY) {
    BOEDEN.parkdeck(kontext, kachelX, kachelY);
    zeichenHelfer(kontext).rechteck(kachelX * KACHEL_PX, kachelY * KACHEL_PX, 1, 16, '#f4f4f8')
  },
  // Zeichnet die rechte Hälfte eines Stellplatzes mit weißer Linie am rechten Rand.
  // Malt den Boden des Parkdecks und darüber die Linie.
  stellplatzr(kontext, kachelX, kachelY) {
    BOEDEN.parkdeck(kontext, kachelX, kachelY);
    zeichenHelfer(kontext).rechteck(kachelX * KACHEL_PX + 15, kachelY * KACHEL_PX, 1, 16, '#f4f4f8')
  },
  // Zeichnet die Fahrgasse mit weißem Pfeil nach oben.
  // Malt den Boden des Parkdecks, darauf Schaft und Pfeilspitze.
  pfeilhoch(kontext, kachelX, kachelY) {
    BOEDEN.parkdeck(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 7, Y + 6, 2, 9, '#f4f4f8');
    for (let j = 0; j < 5; j++) rechteck(X + 7 - j, Y + 1 + j, 2 + 2 * j, 1, '#f4f4f8')
  },
  // Zeichnet die Fahrgasse mit weißem Pfeil nach rechts.
  // Malt den Boden des Parkdecks, darauf Schaft und Pfeilspitze.
  pfeilrechts(kontext, kachelX, kachelY) {
    BOEDEN.parkdeck(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 1, Y + 7, 9, 2, '#f4f4f8');
    for (let i = 0; i < 5; i++) rechteck(X + 14 - i, Y + 7 - i, 1, 2 + 2 * i, '#f4f4f8')
  },
  // Zeichnet die Fahrgasse mit weißem Pfeil nach unten (Richtung Ausfahrt).
  // Malt den Boden des Parkdecks, darauf Schaft und Pfeilspitze.
  pfeilrunter(kontext, kachelX, kachelY) {
    BOEDEN.parkdeck(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 7, Y + 1, 2, 9, '#f4f4f8');
    for (let j = 0; j < 5; j++) rechteck(X + 7 - j, Y + 14 - j, 2 + 2 * j, 1, '#f4f4f8')
  }
});

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  // Tiefgarage
  pfeiler: {
    n: 'Betonpfeiler',
    w: 1,
    h: 1,
    // Zeichnet einen Betonpfeiler schräg von oben.
    // Malt den hellen Pfeilerkopf und vorn den Anfahrschutz mit gelb-schwarzen Streifen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#c4c6ce', '#ffd800', '#e8eaf0', 5);
      rechteck(X + 4, Y + 4, 8, 3, '#b0b2bc');
      for (let i = 2; i < 14; i += 4) rechteck(X + i, Y + 10, 2, 4, UMRISS_FARBE)
    }
  },
  kassenautomat: {
    n: 'Kassenautomat',
    w: 1,
    h: 1,
    // Zeichnet einen Kassenautomaten schräg von oben.
    // Malt das blaue Gehäuse mit Parkschild auf dem Deckel und vorn Bildschirm und Münzschlitz.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 1, 12, 14, '#3a8aff', '#1a50c0', '#7ab0ff', 6);
      umriss(X + 4, Y + 2, 8, 6, '#ffffff');
      rechteck(X + 6, Y + 3, 1, 4, '#1a50c0');
      rechteck(X + 7, Y + 3, 2, 1, '#1a50c0');
      rechteck(X + 9, Y + 4, 1, 1, '#1a50c0');
      rechteck(X + 7, Y + 5, 2, 1, '#1a50c0');
      rechteck(X + 4, Y + 10, 5, 3, '#8af0a0');
      rechteck(X + 11, Y + 10, 1, 3, '#ffd800')
    }
  },
  schaltschrank: {
    n: 'Schaltschrank',
    w: 1,
    h: 1,
    // Zeichnet einen Schaltschrank schräg von oben.
    // Malt das graue Gehäuse mit Warndreieck auf dem Deckel und vorn die Tür mit Kontrollleuchten.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#a8acb8', '#7a7e8a', '#d8dae2', 5);
      for (let j = 0; j < 5; j++) rechteck(X + 7 - j, Y + 3 + j, 2 + 2 * j, 1, '#ffd800');
      rechteck(X + 7, Y + 4, 2, 2, UMRISS_FARBE);
      rechteck(X + 7, Y + 7, 2, 1, UMRISS_FARBE);
      rechteck(X + 3, Y + 11, 2, 1, '#e82a2a');
      rechteck(X + 6, Y + 11, 2, 1, '#3ab04a');
      rechteck(X + 12, Y + 11, 1, 2, UMRISS_FARBE)
    }
  },
  lueftungsanlage: {
    n: 'Lüftungsanlage',
    w: 2,
    h: 1,
    // Zeichnet die Lüftungsanlage der Garage (2×1 Kacheln).
    // Malt den Blechkasten mit zwei runden Ventilatoren und vorn Lüftungsschlitze.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c8ccd4', '#9a9eaa', '#ffffff', 4);
      for (const x of [4, 19]) {
        ellipse(kontext, X + x, Y + 2, 9, 8, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 3, 7, 6, '#5a5a70');
        rechteck(X + x + 2, Y + 5, 5, 1, '#c8ccd4');
        rechteck(X + x + 4, Y + 4, 1, 4, '#c8ccd4')
      }
      for (let i = 4; i < 28; i += 3) rechteck(X + i, Y + 12, 2, 1, UMRISS_FARBE)
    }
  },
  motorrad: {
    n: 'Motorrad',
    w: 1,
    h: 2,
    // Zeichnet ein Motorrad von oben (1×2 Kacheln, Vorderrad oben).
    // Malt Schatten, Reifen, Lenker, roten Tank, Sitzbank und Rücklicht.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 6, Y + 4, 7, 26, 'rgba(24,16,24,.35)');
      umriss(X + 6, Y + 1, 4, 9, '#3a3048');
      umriss(X + 6, Y + 22, 4, 8, '#3a3048');
      umriss(X + 1, Y + 8, 14, 3, '#c8c8d8');
      umriss(X + 5, Y + 6, 6, 4, '#fff3a0');
      umriss(X + 4, Y + 10, 8, 8, '#e82a2a');
      rechteck(X + 5, Y + 11, 2, 5, '#ff8a8a');
      umriss(X + 5, Y + 17, 6, 9, '#2a2030');
      rechteck(X + 6, Y + 18, 2, 6, '#5a5068');
      rechteck(X + 6, Y + 26, 4, 1, '#ff6a6a')
    }
  },
  // Kellerparty
  bartheke: {
    n: 'Selbstgebaute Bar',
    w: 3,
    h: 1,
    // Zeichnet die selbst gebaute Kellerbar (3×1 Kacheln) schräg von oben.
    // Malt die Holzplatte mit Flaschen, Gläsern und Schale von oben und vorn die Bretter mit bunter Lichterkette.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 46, 14, '#c07a38', '#7a4418', '#e8a860', 5);
      for (const [x, farbe] of [[5, '#3ab04a'], [10, '#8a4a1a'], [15, '#3a8aff']]) {
        ellipse(kontext, X + x, Y + 3, 4, 4, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 4, 2, 2, farbe)
      }
      ellipse(kontext, X + 22, Y + 3, 8, 5, UMRISS_FARBE);
      ellipse(kontext, X + 23, Y + 4, 6, 3, '#ffd800');
      for (const x of [34, 40]) {
        ellipse(kontext, X + x, Y + 4, 4, 4, UMRISS_FARBE);
        ellipse(kontext, X + x + 1, Y + 5, 2, 2, '#fff3a0')
      }
      const lichter = ['#ff6aa0', '#ffd800', '#7ad0ff', '#8af070'];
      for (let i = 0; i < 11; i++) rechteck(X + 3 + i * 4, Y + 11 + i % 2, 2, 1, lichter[i % 4])
    }
  },
  kicker: {
    n: 'Tischkicker',
    w: 2,
    h: 1,
    // Zeichnet einen Tischkicker (2×1 Kacheln) schräg von oben.
    // Malt den Holzrahmen, das grüne Feld mit Mittellinie, Stangen und roten und blauen Figuren.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 1, 28, 14, '#8a5426', '#5a3416', '#c07a38', 3);
      umriss(X + 4, Y + 2, 24, 9, '#3ab04a');
      rechteck(X + 15, Y + 3, 1, 7, '#ffffff');
      [7, 11, 19, 23].forEach((x, i) => {
        rechteck(X + x, Y, 1, 14, '#e8e8f0');
        for (const y of [4, 7]) rechteck(X + x - 1, Y + y, 3, 2, i % 2 ? '#1a50c0' : '#e82a2a')
      })
    }
  },
  musikanlage: {
    n: 'Musikanlage',
    w: 1,
    h: 1,
    // Zeichnet eine große Musikbox mit Verstärker schräg von oben.
    // Malt den schwarzen Kasten, oben Verstärker mit Reglern und vorn die zwei Lautsprecher.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#4a4a5c', '#2a2030', '#7a7a90', 6);
      umriss(X + 3, Y + 2, 10, 5, '#9a9ab0');
      rechteck(X + 4, Y + 4, 3, 1, '#8af070');
      rechteck(X + 9, Y + 4, 1, 1, '#e82a2a');
      rechteck(X + 11, Y + 4, 1, 1, '#ffd800');
      for (const x of [3, 9]) {
        ellipse(kontext, X + x, Y + 9, 5, 5, '#7a7a90');
        ellipse(kontext, X + x + 1, Y + 10, 3, 3, '#c8c8d8')
      }
    }
  },
  weinregal: {
    n: 'Weinregal',
    w: 2,
    h: 1,
    // Zeichnet ein Weinregal (2×1 Kacheln) schräg von oben.
    // Malt den Holzrahmen und darin zwei Reihen liegender Flaschen mit farbigen Kapseln.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#a86a34', '#7a4418', '#e0a060', 0);
      for (let j = 0; j < 2; j++) {
        rechteck(X + 2, Y + 3 + j * 6, 28, 5, '#4a2810');
        for (let i = 0; i < 7; i++) {
          rechteck(X + 3 + i * 4, Y + 3 + j * 6, 2, 4, '#2a6a1a');
          rechteck(X + 3 + i * 4, Y + 3 + j * 6, 1, 3, '#5ac04a');
          rechteck(X + 3 + i * 4, Y + 7 + j * 6, 2, 1, (i + j) % 3 ? '#e82a2a' : '#ffd800')
        }
      }
    }
  },
  vorratsregal: {
    n: 'Vorratsregal',
    w: 2,
    h: 1,
    // Zeichnet ein Regal mit Einmachgläsern und Dosen (2×1 Kacheln) schräg von oben.
    // Malt das Holzregal mit zwei Böden und darauf runde Gläser mit bunten Deckeln.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#e0a060', '#a86a34', '#f0c890', 0);
      const deckel = ['#e82a2a', '#ffd800', '#3ab04a', '#c8c8d8', '#ff9a2a'];
      for (let j = 0; j < 2; j++) {
        rechteck(X + 2, Y + 3 + j * 6, 28, 5, '#8a5426');
        for (let i = 0; i < 5; i++) {
          ellipse(kontext, X + 3 + i * 5, Y + 3 + j * 6, 5, 5, UMRISS_FARBE);
          ellipse(kontext, X + 4 + i * 5, Y + 4 + j * 6, 3, 3, deckel[(i + j * 2) % 5])
        }
      }
    }
  },
  gefriertruhe: {
    n: 'Gefriertruhe',
    w: 2,
    h: 1,
    // Zeichnet eine Gefriertruhe (2×1 Kacheln) schräg von oben.
    // Malt den weißen Deckel mit Griff und Schneeflocke und vorn Lüftungsgitter und Kontrollleuchte.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#f4f4f8', '#c8c8d8', '#ffffff', 4);
      umriss(X + 12, Y + 8, 8, 2, '#9a9ab0');
      rechteck(X + 5, Y + 5, 5, 1, '#3a8aff');
      rechteck(X + 7, Y + 3, 1, 5, '#3a8aff');
      rechteck(X + 4, Y + 12, 8, 1, '#7a7a90');
      rechteck(X + 27, Y + 12, 1, 1, '#3ab04a')
    }
  },
  sperrmuell: {
    n: 'Sperrmüll',
    w: 1,
    h: 1,
    // Zeichnet einen Haufen Sperrmüll von oben.
    // Malt eine gerollte Matratze, ein schräges Brett und einen alten Lampenschirm.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 10, 11, '#d8d8f0', '#a8a8d0', '#ffffff', 3);
      for (let i = 3; i < 10; i += 3) rechteck(X + i, Y + 3, 1, 6, '#9ab0e0');
      umriss(X + 9, Y + 4, 4, 11, '#a86a34');
      rechteck(X + 10, Y + 5, 1, 9, '#e0a060');
      ellipse(kontext, X + 8, Y, 7, 7, UMRISS_FARBE);
      ellipse(kontext, X + 9, Y + 1, 5, 5, '#ff9a2a');
      ellipse(kontext, X + 10, Y + 2, 3, 3, '#fff3a0')
    }
  }
});
