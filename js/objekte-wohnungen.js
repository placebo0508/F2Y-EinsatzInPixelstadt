/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-wohnungen.js
   ---------------------------------------------------------------------
   Zusätzliche Möbel und Böden für die Einsätze „Wohnhaus am Stadtpark“
   (mfh3) und „Personalwohnheim“ (mfh4).
   Gleicher Stil wie in sprites.js und objekte.js: 16-Pixel-Kacheln, dunkler
   Umriss, Licht von oben links, schräg von oben gesehen.
   Wird nach objekte.js geladen.
   ===================================================================== */

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet den blaugrauen Teppichboden der Wohnheimflure.
  // Füllt die Kachel blaugrau, setzt versetzte helle und dunkle Webpunkte und eine feine Plattenfuge.
  nadelfilz(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#8a9cc0');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) rechteck(X + i * 4 + (j % 2) * 2, Y + j * 4 + 2, 1, 1, (i + j) % 2 ? '#a4b4d4' : '#7486ac');
    rechteck(X, Y, 16, 1, '#7c8eb4');
    rechteck(X, Y, 1, 16, '#7c8eb4')
  },
  // Zeichnet Parkett im Würfelmuster.
  // Malt vier 8×8-Felder, abwechselnd mit waagerechten und senkrechten Stäben.
  parkett(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#dca058');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const quer = (i + j) % 2;
        if (quer) rechteck(X + i * 8, Y + j * 8, 8, 8, '#e8b068');
        for (let stab = 0; stab < 8; stab += 4) {
          if (quer) rechteck(X + i * 8, Y + j * 8 + stab, 8, 1, '#b87838');
          else rechteck(X + i * 8 + stab, Y + j * 8, 1, 8, '#b87838')
        }
      }
  }
});

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  kinderwagen: {
    n: 'Kinderwagen',
    w: 1,
    h: 1,
    // Zeichnet einen Kinderwagen schräg von oben.
    // Malt Schiebegriff, Räder, die rote Wanne mit heller Decke und das dunklere Verdeck.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 15, 12, 1, 'rgba(24,16,24,.35)');
      for (const [radX, radY] of [[1, 5], [12, 5], [1, 11], [12, 11]]) umriss(X + radX, Y + radY, 3, 4, '#9a9ab0');
      umriss(X + 4, Y, 8, 3, '#c8c8d8');
      umriss(X + 3, Y + 2, 10, 13, '#e82a2a');
      umriss(X + 3, Y + 2, 10, 6, '#a01818');
      rechteck(X + 4, Y + 3, 8, 1, '#ff7a7a');
      rechteck(X + 7, Y + 4, 1, 3, '#7a1010');
      umriss(X + 4, Y + 8, 8, 5, '#fff0c8');
      rechteck(X + 6, Y + 10, 4, 1, '#ffd070')
    }
  },
  gitterbett: {
    n: 'Gitterbett',
    w: 1,
    h: 1,
    // Zeichnet ein Gitterbett schräg von oben.
    // Malt den hellen Holzrahmen, Matratze mit Kissen und Decke und vorn die Gitterstäbe.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#f0c080', '#5a3416', '#ffe0a8', 4);
      umriss(X + 3, Y + 3, 10, 7, '#ffffff');
      rechteck(X + 4, Y + 4, 3, 5, '#c8c8d8');
      rechteck(X + 8, Y + 4, 4, 5, '#8ae0a0');
      for (let i = 0; i < 6; i++) rechteck(X + 2 + i * 2, Y + 11, 1, 3, '#f0c080')
    }
  },
  waeschekorb: {
    n: 'Wäschekorb',
    w: 1,
    h: 1,
    // Zeichnet einen vollen Wäschekorb.
    // Malt den geflochtenen Korb und darin drei bunte Wäschestücke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 2, Y + 3, 12, 12, '#e0a060', '#c88a50', '#f0c080', 5);
      umriss(X + 3, Y + 2, 6, 6, '#ffffff');
      umriss(X + 7, Y + 3, 6, 5, '#3a8aff');
      rechteck(X + 5, Y + 6, 4, 2, '#ff6aa0');
      for (let i = 0; i < 5; i++) rechteck(X + 4 + i * 2, Y + 10 + (i % 2) * 2, 1, 2, '#8a5426')
    }
  },
  kochzeile: {
    n: 'Kochzeile',
    w: 2,
    h: 1,
    // Zeichnet eine kleine Kochzeile (2×1 Kacheln) mit Spüle und zwei Kochplatten.
    // Malt die Arbeitsplatte mit Schrankfront, links das Becken, rechts das Kochfeld (eine Platte glüht).
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 1, 32, 14, '#c8c8d8', '#e8e8f0', '#ffffff', 6);
      umriss(X + 3, Y + 2, 9, 6, '#9ad8ff');
      rechteck(X + 7, Y + 1, 2, 2, '#9a9ab0');
      umriss(X + 16, Y + 2, 14, 6, '#5a5a70');
      rechteck(X + 18, Y + 4, 4, 2, '#e82a2a');
      rechteck(X + 24, Y + 4, 4, 2, '#2a2030');
      rechteck(X + 10, Y + 9, 1, 5, '#9a9ab0');
      rechteck(X + 21, Y + 9, 1, 5, '#9a9ab0');
      for (const griffX of [5, 15, 25]) rechteck(X + griffX, Y + 11, 2, 1, UMRISS_FARBE)
    }
  },
  schlafsofa: {
    n: 'Schlafsofa',
    w: 2,
    h: 1,
    // Zeichnet ein Schlafsofa (2×1 Kacheln) mit Bettzeug.
    // Malt den grünen Sofakörper mit Armlehnen, links ein weißes Kissen, rechts eine karierte Decke.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#2fb36a', '#1a7a48', '#8ae0a0', 4);
      umriss(X + 1, Y + 1, 4, 14, '#1a7a48');
      umriss(X + 27, Y + 1, 4, 14, '#1a7a48');
      umriss(X + 5, Y + 3, 8, 7, '#ffffff');
      rechteck(X + 6, Y + 8, 6, 1, '#c8c8d8');
      umriss(X + 13, Y + 3, 14, 9, '#ffd070');
      for (let i = 0; i < 3; i++) rechteck(X + 16 + i * 4, Y + 4, 1, 7, '#e82a2a');
      rechteck(X + 14, Y + 7, 12, 1, '#e82a2a')
    }
  },
  zimmertisch: {
    n: 'Kleiner Schreibtisch',
    w: 1,
    h: 1,
    // Zeichnet einen schmalen Schreibtisch mit Klapprechner und Tasse.
    // Malt die Tischplatte, darauf den Rechner mit blauem Bild und eine rote Tasse.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 14, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      umriss(X + 3, Y + 1, 8, 6, '#5a5a70');
      rechteck(X + 4, Y + 2, 6, 3, '#7ad0ff');
      rechteck(X + 3, Y + 7, 8, 2, '#c8c8d8');
      rechteck(X + 12, Y + 6, 2, 3, '#e82a2a')
    }
  }
});
