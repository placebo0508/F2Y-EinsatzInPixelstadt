/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-seniorenheim.js
   ---------------------------------------------------------------------
   Objekte und Personen für das Seniorenheim.
   Gleicher Stil wie in objekte.js: 16-Pixel-Kacheln, dunkler Umriss,
   Licht von oben links, schräg von oben gesehen. Nutzt ellipse und
   recolor aus objekte.js und wird danach geladen.
   ===================================================================== */

/* ---------- Möbel und Hilfsmittel ---------- */
Object.assign(MOEBEL, {
  pflegebettlinks: {
    n: 'Pflegebett',
    w: 2,
    h: 1,
    // Zeichnet ein Pflegebett (2×1 Kacheln): Kopfteil links, Kissen, gelbe Decke, Seitengitter und Aufrichter.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 13, 3, 2, UMRISS_FARBE);
      rechteck(X + 26, Y + 13, 3, 2, UMRISS_FARBE);
      koerper(X + 1, Y + 2, 30, 12, '#ffffff', '#c8a070', '#ffffff', 2);
      umriss(X, Y, 4, 14, '#c89058');
      umriss(X + 29, Y + 2, 3, 12, '#c89058');
      umriss(X + 4, Y + 3, 7, 7, '#e8f0ff');
      umriss(X + 12, Y + 2, 17, 10, '#f0c850');
      rechteck(X + 13, Y + 3, 15, 1, '#ffe898');
      rechteck(X + 13, Y + 6, 15, 1, '#d8a030');
      rechteck(X + 9, Y + 11, 15, 1, '#5a5a70');
      for (let stab = 9; stab < 24; stab += 3) rechteck(X + stab, Y + 11, 1, 3, '#c8c8d8');
      rechteck(X + 2, Y + 1, 8, 1, '#5a5a70');
      rechteck(X + 9, Y + 1, 1, 4, '#5a5a70');
      rechteck(X + 8, Y + 5, 3, 1, '#e82a2a')
    }
  },
  fernsehsessel: {
    n: 'Fernsehsessel',
    w: 1,
    h: 1,
    // Zeichnet einen breiten Fernsehsessel mit Karodecke und Fußteil.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 13, '#8a5a9a', '#5a3468', '#b080c0', 3);
      rechteck(X + 4, Y + 5, 8, 5, '#a878b8');
      rechteck(X + 3, Y + 4, 1, 6, UMRISS_FARBE);
      rechteck(X + 12, Y + 4, 1, 6, UMRISS_FARBE);
      rechteck(X + 4, Y + 4, 8, 1, UMRISS_FARBE);
      umriss(X + 7, Y + 4, 6, 6, '#e06a5a');
      rechteck(X + 9, Y + 5, 1, 4, '#ffd8c0');
      rechteck(X + 8, Y + 6, 4, 1, '#ffd8c0');
      rechteck(X + 4, Y + 12, 8, 1, '#b080c0')
    }
  },
  rollator: {
    n: 'Rollator',
    w: 1,
    h: 1,
    // Zeichnet einen Rollator mit Griffen, Sitz und Korb.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      for (const x of [3, 11]) {
        ellipse(kontext, X + x - 1, Y + 12, 4, 4, UMRISS_FARBE);
        rechteck(X + x, Y + 13, 2, 2, '#9a9ab0');
        rechteck(X + x, Y + 2, 2, 11, UMRISS_FARBE);
        rechteck(X + x, Y + 3, 1, 9, '#e82a2a');
        rechteck(X + x - 1, Y + 1, 4, 2, UMRISS_FARBE)
      }
      umriss(X + 3, Y + 5, 10, 4, '#3a3a4a');
      rechteck(X + 4, Y + 6, 8, 1, '#7a7a90');
      umriss(X + 4, Y + 9, 8, 4, '#c8c8d8');
      rechteck(X + 5, Y + 11, 6, 1, '#9a9ab0')
    }
  },
  rollstuhl: {
    n: 'Rollstuhl',
    w: 1,
    h: 1,
    // Zeichnet einen leeren Rollstuhl mit großen Rädern und blauem Sitz.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 1, 8, 2, UMRISS_FARBE);
      umriss(X + 3, Y + 2, 10, 5, '#2a5ac0');
      rechteck(X + 4, Y + 3, 8, 1, '#5a8ae8');
      umriss(X + 3, Y + 6, 10, 6, '#3a6ad8');
      rechteck(X + 4, Y + 7, 8, 1, '#7aa8ff');
      for (const x of [1, 12]) {
        umriss(X + x, Y + 4, 3, 10, '#c8c8d8');
        rechteck(X + x + 1, Y + 8, 1, 2, UMRISS_FARBE)
      }
      rechteck(X + 5, Y + 12, 2, 3, UMRISS_FARBE);
      rechteck(X + 9, Y + 12, 2, 3, UMRISS_FARBE)
    }
  },
  lifter: {
    n: 'Patientenlifter',
    w: 1,
    h: 1,
    // Zeichnet einen Patientenlifter: Fahrgestell, Säule, Ausleger und Hebetuch.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      umriss(X + 1, Y + 11, 14, 4, '#c8c8d8');
      rechteck(X + 5, Y + 13, 6, 2, UMRISS_FARBE);
      umriss(X + 2, Y + 1, 4, 12, '#e8e8f0');
      rechteck(X + 3, Y + 7, 2, 3, '#3a8aff');
      umriss(X + 4, Y, 10, 4, '#e8e8f0');
      rechteck(X + 11, Y + 3, 1, 3, UMRISS_FARBE);
      umriss(X + 8, Y + 5, 7, 6, '#4ab0a8');
      rechteck(X + 9, Y + 6, 5, 1, '#8ad8d0')
    }
  },
  medikamentenwagen: {
    n: 'Medikamentenwagen',
    w: 1,
    h: 1,
    // Zeichnet einen Medikamentenwagen mit Schubladen, Bechern und Kreuz.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 2, Y + 13, 3, 3, UMRISS_FARBE);
      rechteck(X + 11, Y + 13, 3, 3, UMRISS_FARBE);
      koerper(X + 1, Y + 1, 14, 13, '#f0f4f8', '#7ab8d8', '#ffffff', 7);
      rechteck(X + 2, Y + 9, 12, 1, UMRISS_FARBE);
      rechteck(X + 7, Y + 7, 2, 1, '#ffffff');
      rechteck(X + 7, Y + 11, 2, 1, '#ffffff');
      for (const [i, farbe] of ['#e82a2a', '#ffd800', '#3ab04a'].entries()) rechteck(X + 3 + i * 2, Y + 3, 1, 2, farbe);
      rechteck(X + 11, Y + 2, 1, 3, '#e82a2a');
      rechteck(X + 10, Y + 3, 3, 1, '#e82a2a')
    }
  }
});

// Gespiegelte Fassung für die rechte Wand
MOEBEL.pflegebettrechts = {
  n: 'Pflegebett',
  w: 2,
  h: 1,
  // Zeichnet das Pflegebett waagerecht gespiegelt: Kopfteil rechts.
  d(kontext, X, Y) {
    kontext.save();
    kontext.translate(2 * X + 32, 0);
    kontext.scale(-1, 1);
    MOEBEL.pflegebettlinks.d(kontext, X, Y);
    kontext.restore()
  }
};

/* ---------- Personen ---------- */
// Bewohnerin im rosa Nachthemd, Bewohner in grüner Strickjacke (beide weißhaarig), Pflegekraft im hellblauen Kasack
// (Farbtausch wie bei PERSONEN_LOOK in objekte.js)
const SENIORENHEIM_LOOK = {
  bewohnerin: {
    n: 'Bewohnerin',
    m: {
      b: 'p',
      B: 'P',
      h: 'l'
    }
  },
  bewohner: {
    n: 'Bewohner',
    m: {
      p: 'g',
      P: 'E',
      b: 'e',
      B: 'E',
      h: 'l'
    }
  },
  pflegekraft: {
    n: 'Pflegekraft',
    m: {
      p: 'b',
      P: 'B',
      b: 'w',
      B: 'l',
      h: 'R'
    }
  }
};
Object.assign(PERSONEN_LOOK, SENIORENHEIM_LOOK);
// Je Aussehen: aufrecht (U), kauernd (C), liegend (L), jeweils auch mit Fluchthaube (…H)
for (const aussehen in SENIORENHEIM_LOOK) {
  const farbTausch = SENIORENHEIM_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}
// Der Bewohner schiebt beim Mitgehen seinen Rollator vor sich her (nur Bild, keine eigene Regel)
for (const pose of ['bewohnerU', 'bewohnerUH']) {
  const { rechteck } = zeichenHelfer(FIGUREN[pose].getContext('2d'));

  rechteck(1, 9, 14, 1, UMRISS_FARBE);
  for (const x of [1, 13]) {
    rechteck(x, 9, 2, 6, UMRISS_FARBE);
    rechteck(x, 10, 1, 4, '#e82a2a');
    rechteck(x, 14, 2, 2, '#5a5a70')
  }
  rechteck(3, 12, 10, 1, '#c8c8d8')
}
