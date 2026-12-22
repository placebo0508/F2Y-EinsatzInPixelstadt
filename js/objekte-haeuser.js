/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-haeuser.js
   ---------------------------------------------------------------------
   Zusätzliche Möbel und Böden für die Einfamilienhäuser mit Windfang
   (efh3) und mit integrierter Garage (efhgarage).
   Gleicher Stil wie in objekte.js: 16-Pixel-Kacheln, dunkler Umriss,
   Licht von oben links, große Oberseite und schmaler Streifen Vorderseite.
   Wird nach objekte.js geladen.
   ===================================================================== */

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet Terrakottafliesen im Windfang.
  // Malt vier 8×8-Fliesen in zwei Rottönen mit heller Kante und dunkler Fuge.
  terrakotta(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        rechteck(X + i * 8, Y + j * 8, 8, 8, '#a85a3a');
        rechteck(X + i * 8 + 1, Y + j * 8 + 1, 7, 7, (i + j + kachelX + kachelY) % 2 ? '#d88a60' : '#cc7a50');
        rechteck(X + i * 8 + 1, Y + j * 8 + 1, 7, 1, '#e8a880')
      }
  },
  // Zeichnet den blauen Wohnzimmerteppich.
  // Füllt die Kachel blau und setzt ein versetztes Rautenmuster aus kleinen hellen Punkten.
  teppichblau(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#4a6ab0');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 2; i++) rechteck(X + 2 + i * 8 + (j % 2) * 4, Y + 1 + j * 4, 2, 2, '#8aa8e0')
  }
});

/* ---------- Möbel ---------- */
Object.assign(MOEBEL, {
  kuechentheke: {
    n: 'Küchentheke',
    w: 2,
    h: 1,
    // Zeichnet eine Küchentheke (2×1 Kacheln).
    // Malt einen hellen Block mit Holzplatte, darauf Schneidebrett mit Messer und eine Obstschale.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c07a38', '#e8e8f0', '#e0a060', 5);
      rechteck(X + 11, Y + 10, 1, 4, '#9a9ab0');
      rechteck(X + 21, Y + 10, 1, 4, '#9a9ab0');
      umriss(X + 4, Y + 3, 9, 5, '#f0c080');
      rechteck(X + 6, Y + 5, 5, 1, '#9a9ab0');
      ellipse(kontext, X + 18, Y + 2, 10, 7, UMRISS_FARBE);
      ellipse(kontext, X + 19, Y + 3, 8, 5, '#ffffff');
      rechteck(X + 20, Y + 4, 2, 2, '#e82a2a');
      rechteck(X + 22, Y + 3, 2, 2, '#ffd800');
      rechteck(X + 24, Y + 4, 2, 2, '#2fb36a')
    }
  },
  kaminofen: {
    n: 'Kaminofen',
    w: 1,
    h: 1,
    // Zeichnet einen freistehenden Kaminofen.
    // Malt den schwarzen Ofen mit hoher Front, das Rohr oben und die Scheibe mit Glut.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 2, 12, 13, '#5a5a70', '#3a3a48', '#7a7a90', 8);
      ellipse(kontext, X + 5, Y + 1, 6, 5, UMRISS_FARBE);
      ellipse(kontext, X + 6, Y + 2, 4, 3, '#9a9ab0');
      umriss(X + 4, Y + 8, 8, 5, '#ff8a20');
      rechteck(X + 6, Y + 9, 1, 3, '#ffd800');
      rechteck(X + 9, Y + 10, 1, 2, '#ffd800')
    }
  },
  kamin: {
    n: 'Offener Kamin',
    w: 2,
    h: 1,
    // Zeichnet einen gemauerten offenen Kamin (2×1 Kacheln).
    // Malt den Ziegelkörper mit Fugen, das Sims und die Feueröffnung mit Holzscheiten und Glut.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#c8c8d8', '#b8503a', '#ffffff', 10);
      for (let j = 0; j < 3; j++) {
        rechteck(X + 2, Y + 7 + j * 3, 28, 1, '#8a3424');
        for (let i = 0; i < 4; i++) rechteck(X + 5 + i * 7 + (j % 2) * 3, Y + 5 + j * 3, 1, 2, '#8a3424')
      }
      umriss(X + 9, Y + 6, 14, 9, '#2a2030');
      rechteck(X + 11, Y + 12, 10, 2, '#7a4418');
      rechteck(X + 12, Y + 10, 8, 2, '#ff8a20');
      rechteck(X + 14, Y + 8, 2, 3, '#ffd800');
      rechteck(X + 17, Y + 9, 1, 2, '#ffd800')
    }
  },
  schuhbank: {
    n: 'Schuhbank',
    w: 1,
    h: 1,
    // Zeichnet eine Schuhbank mit Sitzkissen.
    // Malt die Holzbank mit grünem Kissen und im offenen Fach darunter zwei Paar Schuhe.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 14, 13, '#c07a38', '#5a3416', '#e0a060', 5);
      umriss(X + 2, Y + 3, 12, 6, '#2fb36a');
      rechteck(X + 3, Y + 4, 10, 1, '#8ae0a0');
      rechteck(X + 3, Y + 12, 4, 2, '#e82a2a');
      rechteck(X + 9, Y + 12, 4, 2, '#e8e8f0')
    }
  },
  computertisch: {
    n: 'Schreibtisch mit Computer',
    w: 2,
    h: 1,
    // Zeichnet einen Schreibtisch mit Computer (2×1 Kacheln).
    // Malt die Tischplatte, darauf zwei Bildschirme, Tastatur und Maus und rechts den Rechner.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 30, 12, '#c8c8d8', '#7a7a90', '#ffffff', 3);
      umriss(X + 3, Y, 10, 7, '#3a3a48');
      rechteck(X + 4, Y + 1, 8, 4, '#7ad0ff');
      rechteck(X + 5, Y + 2, 4, 1, '#ffffff');
      umriss(X + 13, Y, 10, 7, '#3a3a48');
      rechteck(X + 14, Y + 1, 8, 4, '#2fb36a');
      rechteck(X + 7, Y + 8, 10, 2, '#5a5a70');
      rechteck(X + 19, Y + 8, 2, 2, '#5a5a70');
      umriss(X + 25, Y + 1, 5, 9, '#5a5a70');
      rechteck(X + 26, Y + 3, 3, 1, '#8ae0a0')
    }
  },
  rasenmaeher: {
    n: 'Rasenmäher',
    w: 1,
    h: 1,
    // Zeichnet einen Rasenmäher schräg von oben.
    // Malt den Bügel, das rote Gehäuse mit Motor und vier schwarze Räder.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y, 8, 2, UMRISS_FARBE);
      rechteck(X + 4, Y + 1, 1, 6, UMRISS_FARBE);
      rechteck(X + 11, Y + 1, 1, 6, UMRISS_FARBE);
      koerper(X + 2, Y + 5, 12, 10, '#e82a2a', '#a01818', '#ff7a7a', 3);
      umriss(X + 5, Y + 6, 6, 5, '#5a5a70');
      rechteck(X + 6, Y + 7, 2, 1, '#c8c8d8');
      for (const [radX, radY] of [
          [1, 6],
          [13, 6],
          [1, 11],
          [13, 11]
        ]) rechteck(X + radX, Y + radY, 2, 4, UMRISS_FARBE)
    }
  }
});
