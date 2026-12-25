/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-tierarzt.js
   ---------------------------------------------------------------------
   Objekte, Boden, Personen und der Hund für die Kleintierpraxis.
   Gleicher Stil wie in objekte.js: 16-Pixel-Kacheln, dunkler Umriss,
   Licht von oben links, schräg von oben gesehen. Nutzt ellipse, kreis
   und recolor aus objekte.js und wird danach geladen.
   ===================================================================== */

/* ---------- Boden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet den Praxisboden: helle, leicht grünliche Fliesen (32er-Raster) mit feinen Fugen.
  praxis(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, (kachelX + kachelY) % 2 ? '#d4e6e2' : '#dceeea');
    rechteck(X, Y, 16, 1, '#ecf8f6');
    rechteck(X, Y + 15, 16, 1, '#b8d0cc');
    rechteck(X + 15, Y, 1, 16, '#b8d0cc')
  }
});

/* ---------- Möbel und Geräte ---------- */
Object.assign(MOEBEL, {
  optisch: {
    n: 'OP-Tisch',
    w: 2,
    h: 1,
    // Zeichnet den OP-Tisch (2×1 Kacheln): Edelstahlplatte mit blauem Tuch und OP-Leuchte.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 13, Y + 11, 6, 4, UMRISS_FARBE);
      koerper(X + 1, Y + 3, 30, 10, '#c8d0dc', '#8a94a8', '#ffffff', 3);
      umriss(X + 6, Y + 3, 17, 7, '#4ab0a8');
      rechteck(X + 7, Y + 4, 15, 1, '#8ad8d0');
      rechteck(X + 12, Y + 5, 4, 3, '#2a8a84');
      ellipse(kontext, X + 23, Y, 9, 7, UMRISS_FARBE);
      ellipse(kontext, X + 24, Y + 1, 7, 5, '#fffbe0');
      rechteck(X + 26, Y + 2, 3, 2, '#ffe040')
    }
  },
  narkosegeraet: {
    n: 'Narkosegerät',
    w: 1,
    h: 1,
    // Zeichnet ein Narkosegerät: Wagen mit Bildschirm, Kurve und Atembeutel.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 13, 3, 2, UMRISS_FARBE);
      rechteck(X + 10, Y + 13, 3, 2, UMRISS_FARBE);
      koerper(X + 2, Y + 4, 12, 10, '#e8e8f0', '#a8b0c0', '#ffffff', 4);
      umriss(X + 3, Y, 10, 7, '#182030');
      rechteck(X + 4, Y + 3, 3, 1, '#3ab04a');
      rechteck(X + 7, Y + 1, 1, 4, '#3ab04a');
      rechteck(X + 8, Y + 3, 4, 1, '#3ab04a');
      umriss(X + 4, Y + 10, 4, 4, '#3a8aff');
      rechteck(X + 10, Y + 11, 2, 1, '#e82a2a')
    }
  },
  medizinschrank: {
    n: 'Medikamentenschrank',
    w: 1,
    h: 1,
    // Zeichnet einen weißen Medikamentenschrank mit Kreuz und Glastür voller Fläschchen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y, 14, 15, '#f0f4f8', '#c0ccd8', '#ffffff', 9);
      rechteck(X + 7, Y + 1, 2, 4, '#3ab04a');
      rechteck(X + 6, Y + 2, 4, 2, '#3ab04a');
      umriss(X + 2, Y + 6, 12, 8, '#d8f4f8');
      rechteck(X + 3, Y + 10, 10, 1, '#8aa0b0');
      for (const [i, farbe] of ['#e82a2a', '#3a8aff', '#ff9a2a', '#3ab04a'].entries()) {
        rechteck(X + 3 + i * 3, Y + 8, 1, 2, farbe);
        rechteck(X + 4 + i * 2, Y + 11, 1, 2, farbe)
      }
    }
  },
  tierboxen: {
    n: 'Tierboxen',
    w: 2,
    h: 1,
    // Zeichnet eine Wand aus vier Tierboxen (2×1 Kacheln) mit Gittertüren. Stöpsel malt tiereZeichnen() dazu.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y, 32, 15, '#c8d0dc', '#8a94a8', '#ffffff', 1);
      for (const [x, y] of [[2, 1], [17, 1], [2, 7], [17, 7]]) {
        umriss(X + x, Y + y, 13, 7, '#4a4e60');
        rechteck(X + x + 11, Y + y + 3, 1, 1, '#ffd800')
      }
      for (const [x, y] of [[17, 1], [2, 1], [17, 7]])
        for (let stab = 2; stab < 11; stab += 2) rechteck(X + x + stab, Y + y + 1, 1, 5, '#9aa4b8')
    }
  },
  zwinger: {
    n: 'Zwinger',
    w: 2,
    h: 2,
    // Zeichnet einen Zwinger (2×2 Kacheln) mit Decke, Napf und Gitter vorn. Winnie malt tiereZeichnen() dazu.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      umriss(X, Y, 32, 31, '#a8b0c0');
      rechteck(X + 2, Y + 2, 28, 26, '#8a94a8');
      rechteck(X + 2, Y + 2, 28, 1, '#6a748a');
      umriss(X + 5, Y + 6, 20, 12, '#e06a5a');
      rechteck(X + 6, Y + 7, 18, 1, '#ff9a8a');
      for (let punkt = 0; punkt < 4; punkt++) rechteck(X + 8 + punkt * 4, Y + 11 + punkt % 2 * 3, 2, 2, '#ffd8c0');
      ellipse(kontext, X + 2, Y + 21, 7, 5, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 22, 5, 3, '#3a8aff');
      rechteck(X, Y, 32, 2, UMRISS_FARBE);
      rechteck(X + 1, Y + 1, 30, 1, '#ffffff');
      rechteck(X + 1, Y + 28, 30, 2, '#5a6478');
      for (let stab = 3; stab < 30; stab += 4) rechteck(X + stab, Y + 3, 1, 26, '#c8c8d8');
      rechteck(X + 14, Y + 26, 4, 3, '#ffd800')
    }
  },
  roentgengeraet: {
    n: 'Röntgengerät',
    w: 2,
    h: 1,
    // Zeichnet das Röntgengerät (2×1 Kacheln): Tisch, darüber der Röhrenkopf am Arm mit Lichtkreuz.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 5, 30, 10, '#5a6480', '#3a4058', '#7a86a8', 4);
      rechteck(X + 8, Y + 6, 12, 4, '#182030');
      rechteck(X + 13, Y + 6, 1, 4, '#ffe040');
      rechteck(X + 9, Y + 8, 10, 1, '#ffe040');
      rechteck(X + 26, Y, 3, 10, UMRISS_FARBE);
      rechteck(X + 27, Y + 1, 1, 8, '#c8c8d8');
      umriss(X + 9, Y, 19, 5, '#e8e8f0');
      rechteck(X + 10, Y + 1, 17, 1, '#ffffff');
      rechteck(X + 11, Y + 3, 4, 1, '#ff9a2a')
    }
  },
  labortisch: {
    n: 'Labortisch',
    w: 2,
    h: 1,
    // Zeichnet einen Labortisch (2×1 Kacheln) mit Mikroskop, Reagenzgläsern und Zentrifuge.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 3, 32, 12, '#e8e8f0', '#6a9ab0', '#ffffff', 5);
      umriss(X + 3, Y + 6, 7, 3, '#3a3a4a');
      umriss(X + 5, Y, 4, 7, '#3a3a4a');
      rechteck(X + 6, Y + 1, 1, 4, '#9a9ab0');
      umriss(X + 13, Y + 5, 9, 4, '#c89a60');
      for (const [i, farbe] of ['#e82a2a', '#ffd800', '#3ab04a', '#3a8aff'].entries()) rechteck(X + 14 + i * 2, Y + 3, 1, 4, farbe);
      ellipse(kontext, X + 24, Y + 2, 7, 7, UMRISS_FARBE);
      ellipse(kontext, X + 25, Y + 3, 5, 5, '#c8c8d8');
      rechteck(X + 27, Y + 5, 1, 1, '#e82a2a')
    }
  },
  sterilisator: {
    n: 'Sterilisator',
    w: 1,
    h: 1,
    // Zeichnet einen Sterilisator (Dampfgerät) mit runder Tür und Anzeige auf einem Unterschrank.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 14, 14, '#d8dce8', '#a8b0c0', '#ffffff', 9);
      ellipse(kontext, X + 2, Y + 6, 9, 8, UMRISS_FARBE);
      ellipse(kontext, X + 3, Y + 7, 7, 6, '#7ad0ff');
      rechteck(X + 5, Y + 8, 2, 1, '#ffffff');
      rechteck(X + 12, Y + 7, 2, 2, '#e82a2a');
      rechteck(X + 12, Y + 10, 2, 1, '#3ab04a')
    }
  },
  behandlungstisch: {
    n: 'Behandlungstisch',
    w: 2,
    h: 1,
    // Zeichnet einen Behandlungstisch (2×1 Kacheln) mit grüner Matte, Verbandsrolle und Wärmelampe.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 12, 3, 3, UMRISS_FARBE);
      rechteck(X + 25, Y + 12, 3, 3, UMRISS_FARBE);
      koerper(X + 1, Y + 3, 30, 10, '#c8d0dc', '#8a94a8', '#ffffff', 3);
      umriss(X + 4, Y + 3, 18, 7, '#5ab87a');
      rechteck(X + 5, Y + 4, 16, 1, '#8ad8a0');
      umriss(X + 7, Y + 5, 4, 3, '#ffffff');
      rechteck(X + 28, Y + 1, 1, 7, UMRISS_FARBE);
      umriss(X + 23, Y, 6, 5, '#e82a2a');
      rechteck(X + 24, Y + 3, 4, 1, '#ffe040')
    }
  },
  tierwaage: {
    n: 'Tierwaage',
    w: 1,
    h: 1,
    // Zeichnet eine flache Tierwaage mit Pfotenabdruck und Anzeige.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      umriss(X + 1, Y + 3, 14, 12, '#9aa4b8');
      rechteck(X + 2, Y + 4, 12, 1, '#c8d0dc');
      rechteck(X + 6, Y + 9, 4, 3, '#4a5468');
      for (const [x, y] of [[4, 8], [6, 6], [9, 6], [11, 8]]) rechteck(X + x, Y + y, 1, 2, '#4a5468');
      umriss(X + 4, Y, 8, 4, '#182030');
      rechteck(X + 6, Y + 1, 4, 1, '#3ab04a')
    }
  },
  anmeldetresen: {
    n: 'Anmeldetresen',
    w: 3,
    h: 1,
    // Zeichnet den Anmeldetresen (3×1 Kacheln) mit Bildschirm, Drucker, Glocke und Pfoten auf der Front.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y + 2, 48, 13, '#f0e0c0', '#3a9a90', '#fff4dc', 5);
      umriss(X + 19, Y, 11, 7, '#3a3a4a');
      rechteck(X + 20, Y + 1, 9, 4, '#7ad0ff');
      umriss(X + 34, Y + 2, 10, 5, '#e8e8f0');
      rechteck(X + 36, Y + 3, 6, 1, '#5a5a70');
      rechteck(X + 36, Y + 5, 6, 1, '#ffffff');
      umriss(X + 5, Y + 3, 5, 4, '#ffd800');
      rechteck(X + 7, Y + 2, 1, 1, UMRISS_FARBE);
      for (const x of [8, 23, 38]) {
        rechteck(X + x, Y + 12, 3, 2, '#fff4dc');
        for (const zehe of [-1, 1, 3]) rechteck(X + x + zehe, Y + 10, 1, 1, '#fff4dc')
      }
    }
  },
  futterregal: {
    n: 'Futterregal',
    w: 2,
    h: 1,
    // Zeichnet ein Regal (2×1 Kacheln) mit Futtersäcken und Dosen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X, Y, 32, 15, '#c08a50', '#7a4a20', '#e0b078', 11);
      rechteck(X + 1, Y + 9, 30, 1, '#c08a50');
      for (const [i, farbe] of ['#e82a2a', '#3a8aff', '#ff9a2a', '#3ab04a', '#e82a2a'].entries()) {
        umriss(X + 2 + i * 6, Y + 3, 5, 6, farbe);
        rechteck(X + 3 + i * 6, Y + 5, 3, 1, '#ffffff')
      }
      for (let dose = 0; dose < 9; dose++) rechteck(X + 2 + dose * 3, Y + 11, 2, 3, dose % 2 ? '#ffd800' : '#c8c8d8')
    }
  }
});

/* ---------- Personen ---------- */
// Tierärztin im türkisen Kasack und Tierhalter in gelber Jacke (Farbtausch wie bei PERSONEN_LOOK in objekte.js)
const TIERARZT_LOOK = {
  tieraerztin: {
    n: 'Tierärztin',
    m: {
      p: 'g',
      P: 'E',
      b: 'w',
      B: 'l',
      h: 'C'
    }
  },
  tierhalter: {
    n: 'Tierhalter',
    m: {
      p: 'c',
      P: 'C',
      b: 'n',
      B: 'N',
      h: 'E'
    }
  }
};
Object.assign(PERSONEN_LOOK, TIERARZT_LOOK);
// Je Aussehen: aufrecht (U), kauernd (C), liegend (L), jeweils auch mit Fluchthaube (…H)
for (const aussehen in TIERARZT_LOOK) {
  const farbTausch = TIERARZT_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}

/* ---------- Winnie ---------- */
// Braun-weißer Mischling mit Schlappohren, rotem Halsband und heraushängender Zunge
FIGUREN.hund = spriteAusZeilen([
  "",
  "..kkkkkkkk......",
  ".khhhwwhhhk.....",
  "khhhhwwhhhhk....",
  "khhkhwwhkhhk....",
  "khhkwwwwkhhk....",
  "khhkwkkwkhhk..kk",
  ".kkwwkkwwkk..khk",
  "..kwwppwwk...khk",
  "..kkkppkkk..khhk",
  "..krrryrrkkkhhk.",
  "..kwwwwhhhhhhk..",
  "..kwwwhhhhhhhk..",
  "..kwwwhhhwhhhk..",
  "..kwkkwwkkwkwk..",
  "..kkk.kk..kkkk.."
]);
WAERMEBILD_FIGUREN.hund = ganzEinfaerben(FIGUREN.hund, '#ffe070');
