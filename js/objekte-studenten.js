/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-studenten.js
   ---------------------------------------------------------------------
   Objekte und Personen für das Studentenwohnheim.
   Gleicher Stil wie in objekte.js: 16-Pixel-Kacheln, dunkler Umriss,
   Licht von oben links, schräg von oben gesehen. Nutzt ellipse und
   recolor aus objekte.js und wird danach geladen.
   ===================================================================== */

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  hochbett: {
    n: 'Hochbett mit Schreibtisch',
    w: 2,
    h: 1,
    // Zeichnet ein Hochbett (2×1 Kacheln): oben Matratze, Kissen und Decke, darunter Schreibtisch mit Laptop, rechts die Leiter.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y, 32, 15, '#f0f0f8', '#3a2a20', '#ffffff', 6);
      umriss(X + 1, Y + 1, 7, 7, '#e8f0ff');
      umriss(X + 9, Y, 17, 9, '#3a9ad8');
      rechteck(X + 10, Y + 1, 15, 1, '#8ad0ff');
      for (let streifen = 13; streifen < 25; streifen += 4) rechteck(X + streifen, Y + 2, 1, 6, '#ffffff');
      rechteck(X + 2, Y + 12, 23, 2, '#c89058');
      umriss(X + 11, Y + 9, 7, 5, '#5a5a70');
      rechteck(X + 12, Y + 10, 5, 2, '#7ad0ff');
      rechteck(X + 27, Y + 1, 1, 14, '#e0a060');
      rechteck(X + 30, Y + 1, 1, 14, '#e0a060');
      for (let sprosse = 3; sprosse < 14; sprosse += 3) rechteck(X + 28, Y + sprosse, 2, 1, '#e0a060')
    }
  },
  escooter: {
    n: 'E-Scooter am Ladegerät',
    w: 1,
    h: 1,
    // Zeichnet einen E-Scooter mit Lenker, Trittbrett und Ladekabel.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      ellipse(kontext, X, Y + 10, 6, 6, UMRISS_FARBE);
      ellipse(kontext, X + 10, Y + 10, 6, 6, UMRISS_FARBE);
      rechteck(X + 2, Y + 12, 2, 2, '#9a9ab0');
      rechteck(X + 12, Y + 12, 2, 2, '#9a9ab0');
      umriss(X + 3, Y + 9, 10, 4, '#3ab04a');
      rechteck(X + 4, Y + 10, 8, 1, '#8ae09a');
      rechteck(X + 11, Y + 2, 3, 10, UMRISS_FARBE);
      rechteck(X + 12, Y + 3, 1, 8, '#c8c8d8');
      rechteck(X + 8, Y + 1, 8, 2, UMRISS_FARBE);
      rechteck(X + 13, Y + 1, 2, 1, '#e82a2a');
      umriss(X, Y + 1, 6, 5, '#3a3a4a');
      rechteck(X + 2, Y + 3, 1, 1, '#ff4040');
      rechteck(X + 5, Y + 5, 1, 4, UMRISS_FARBE)
    }
  },
  shisha: {
    n: 'Shisha',
    w: 1,
    h: 1,
    // Zeichnet eine Shisha mit blauem Glas, Rauchsäule, glühender Kohle und Schlauch.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 15, 9, 1, 'rgba(24,16,24,.35)');
      ellipse(kontext, X + 3, Y + 8, 10, 8, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 9, 8, 6, '#3a6ad8');
      rechteck(X + 5, Y + 10, 2, 2, '#9ac0ff');
      rechteck(X + 7, Y + 3, 3, 6, UMRISS_FARBE);
      rechteck(X + 8, Y + 3, 1, 6, '#ffd800');
      umriss(X + 5, Y, 7, 4, '#a86a34');
      rechteck(X + 7, Y + 1, 3, 1, '#ff7010');
      rechteck(X + 10, Y + 6, 4, 1, '#e82a2a');
      rechteck(X + 14, Y + 6, 1, 7, '#e82a2a');
      rechteck(X + 12, Y + 13, 3, 1, '#e82a2a')
    }
  },
  pizzakartons: {
    n: 'Pizzakartons',
    w: 1,
    h: 1,
    // Zeichnet einen schiefen Stapel Pizzakartons, der oberste steht offen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 5, 13, 10, '#e8d8b8', '#c8a878', '#fff4dc', 3);
      umriss(X + 2, Y + 2, 13, 9, '#e8d8b8');
      ellipse(kontext, X + 4, Y + 3, 9, 7, '#c86010');
      ellipse(kontext, X + 5, Y + 4, 7, 5, '#ffd050');
      for (const [x, y] of [[6, 5], [9, 4], [8, 7]]) rechteck(X + x, Y + y, 2, 1, '#e82a2a');
      rechteck(X + 10, Y + 6, 3, 4, '#e8d8b8')
    }
  }
});

/* ---------- Personen ---------- */
// Student im orangen Kapuzenpulli, Studentin im gelben Oberteil, Partygast im roten Hemd mit grünen Haaren
// (Farbtausch wie bei PERSONEN_LOOK in objekte.js)
const STUDENTEN_LOOK = {
  student: {
    n: 'Student',
    m: {
      p: 'c',
      P: 'C',
      b: 'n',
      B: 'N'
    }
  },
  studentin: {
    n: 'Studentin',
    m: {
      p: 'y',
      P: 'O',
      b: 'b',
      B: 'B',
      h: 'C'
    }
  },
  partygast: {
    n: 'Partygast',
    m: {
      p: 'r',
      P: 'R',
      b: 'E',
      B: 'k',
      h: 'g'
    }
  }
};
Object.assign(PERSONEN_LOOK, STUDENTEN_LOOK);
// Je Aussehen: aufrecht (U), kauernd (C), liegend (L), jeweils auch mit Fluchthaube (…H)
for (const aussehen in STUDENTEN_LOOK) {
  const farbTausch = STUDENTEN_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}
