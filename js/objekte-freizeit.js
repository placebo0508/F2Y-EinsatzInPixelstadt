/* =====================================================================
   F2Y – Feuer in Pixelstadt · objekte-freizeit.js
   ---------------------------------------------------------------------
   Objekte, Böden und Personen für das Fitnessstudio und die Boutique.
   Gleicher Stil wie in objekte.js: 16-Pixel-Kacheln, dunkler Umriss,
   Licht von oben links, schräg von oben gesehen. Nutzt ellipse, kreis
   und recolor aus objekte.js und wird danach geladen.
   ===================================================================== */

/* ---------- Böden ---------- */
Object.assign(BOEDEN, {
  // Zeichnet den Sportboden im Trainingsraum: dunkles Gummi mit feiner bunter Sprenkelung.
  // Füllt die Kachel dunkelgrau mit heller Kante oben/links und streut acht Pixel nach einem festen Muster.
  sportboden(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#727a8c');
    rechteck(X, Y, 16, 1, '#7e8698');
    rechteck(X, Y, 1, 16, '#7e8698');
    for (let fleck = 0; fleck < 8; fleck++) rechteck(X + (kachelX * 7 + fleck * 5 + kachelY * 3) % 15 + 1, Y + (fleck * 7 + kachelY * 5 + kachelX) % 15 + 1, 1, 1, fleck % 3 ? '#8e98ac' : '#5a9ac8')
  },
  // Zeichnet Gymnastikmatten auf dem Sportboden: grüne Matte mit Rand und Rillen.
  // Malt erst den Sportboden und darüber je Kachel eine Matte.
  matte(kontext, kachelX, kachelY) {
    BOEDEN.sportboden(kontext, kachelX, kachelY);
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X + 2, Y + 1, 12, 14, '#2a7a3a');
    rechteck(X + 3, Y + 2, 10, 12, '#4ab05a');
    rechteck(X + 3, Y + 2, 10, 1, '#7ad08a');
    for (let j = 5; j < 13; j += 3) rechteck(X + 3, Y + j, 10, 1, '#3a9a4a')
  },
  // Zeichnet den Boden der Boutique: helles Fischgrätparkett.
  // Füllt die Kachel hell und legt je Viertel abwechselnd liegende und stehende Stäbe mit Fugen.
  fischgraet(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#e8c890');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++)
        for (let stab = 0; stab < 2; stab++) {
          if ((i + j) % 2) {
            rechteck(X + i * 8, Y + j * 8 + stab * 4, 8, 1, '#f4dcae');
            rechteck(X + i * 8, Y + j * 8 + stab * 4 + 3, 8, 1, '#cca468')
          } else {
            rechteck(X + i * 8 + stab * 4, Y + j * 8, 1, 8, '#f4dcae');
            rechteck(X + i * 8 + stab * 4 + 3, Y + j * 8, 1, 8, '#cca468')
          }
        }
  },
  // Zeichnet den Teppich der Anproben: altrosa mit feinem Punktmuster.
  // Füllt die Kachel altrosa und setzt versetzte helle und dunkle Punkte.
  anprobe(kontext, kachelX, kachelY) {
    const {
      rechteck
    } = zeichenHelfer(kontext), X = kachelX * KACHEL_PX, Y = kachelY * KACHEL_PX;

    rechteck(X, Y, 16, 16, '#b88aa8');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        rechteck(X + i * 4 + j % 2 * 2, Y + j * 4 + 1, 1, 1, '#d0a8c2');
        rechteck(X + i * 4 + j % 2 * 2 + 1, Y + j * 4 + 2, 1, 1, '#a07894')
      }
  }
});

/* ---------- Möbel und Gegenstände ---------- */
Object.assign(MOEBEL, {
  // Fitnessstudio
  laufband: {
    n: 'Laufband',
    w: 1,
    h: 2,
    // Zeichnet ein Laufband von oben (1×2 Kacheln), Bedienpult oben.
    // Malt die Lauffläche mit Querrillen, seitliche Trittleisten, die beiden Haltegriffe und das Pult mit Anzeige.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 31, 12, 1, 'rgba(24,16,24,.35)');
      umriss(X + 2, Y + 6, 12, 25, '#9a9ab0');
      rechteck(X + 4, Y + 7, 8, 23, '#2a2030');
      for (let j = 9; j < 29; j += 3) rechteck(X + 4, Y + j, 8, 1, '#4a4058');
      rechteck(X + 3, Y + 28, 10, 2, '#5a5a70');
      for (const x of [1, 12]) {
        umriss(X + x, Y + 5, 3, 11, '#c8c8d8');
        rechteck(X + x + 1, Y + 11, 1, 4, '#e82a2a')
      }
      koerper(X + 1, Y + 1, 14, 7, '#5a5a70', '#3a3a4a', '#9a9ab0', 1);
      rechteck(X + 4, Y + 3, 5, 2, '#7ad0ff');
      rechteck(X + 11, Y + 3, 2, 2, '#e82a2a')
    }
  },
  ergometer: {
    n: 'Ergometer',
    w: 1,
    h: 1,
    // Zeichnet ein Fahrrad-Ergometer schräg von oben.
    // Malt Standfüße, das blaue Gehäuse mit Pedalen, hinten den Lenker mit Anzeige und vorn den Sattel.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 15, 12, 1, 'rgba(24,16,24,.35)');
      umriss(X + 2, Y + 12, 12, 3, '#9a9ab0');
      umriss(X + 5, Y + 3, 6, 11, '#3a8aff');
      rechteck(X + 6, Y + 4, 1, 9, '#7ab0ff');
      for (const [x, y] of [[2, 8], [11, 6]]) {
        umriss(X + x, Y + y, 4, 3, '#e8e8f0')
      }
      rechteck(X + 1, Y + 1, 14, 3, UMRISS_FARBE);
      rechteck(X + 2, Y + 2, 12, 1, '#c8c8d8');
      umriss(X + 5, Y, 6, 5, '#5a5a70');
      rechteck(X + 6, Y + 1, 4, 2, '#7ad0ff');
      ellipse(kontext, X + 4, Y + 9, 8, 5, UMRISS_FARBE);
      ellipse(kontext, X + 5, Y + 10, 6, 3, '#e82a2a');
      rechteck(X + 6, Y + 10, 3, 1, '#ff6a6a')
    }
  },
  hantelbank: {
    n: 'Hantelbank',
    w: 1,
    h: 2,
    // Zeichnet eine Hantelbank von oben (1×2 Kacheln).
    // Malt das rote Polster, die Ablage und quer darüber die Langhantel mit Gewichtsscheiben.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 5, Y + 29, 8, 1, 'rgba(24,16,24,.35)');
      rechteck(X + 3, Y + 25, 10, 2, UMRISS_FARBE);
      umriss(X + 4, Y + 3, 8, 26, '#e82a2a');
      rechteck(X + 5, Y + 4, 6, 1, '#ff6a6a');
      rechteck(X + 5, Y + 4, 1, 22, '#ff6a6a');
      rechteck(X + 5, Y + 13, 6, 1, '#a01818');
      rechteck(X + 5, Y + 26, 6, 2, '#a01818');
      for (const x of [2, 12]) umriss(X + x, Y + 5, 2, 6, '#9a9ab0');
      rechteck(X, Y + 7, 16, 3, UMRISS_FARBE);
      rechteck(X, Y + 8, 16, 1, '#e8e8f0');
      for (const x of [0, 13]) {
        umriss(X + x, Y + 3, 3, 11, '#4a4058');
        rechteck(X + x + 1, Y + 4, 1, 3, '#9a9ab0')
      }
    }
  },
  hantelregal: {
    n: 'Hantelregal',
    w: 2,
    h: 1,
    // Zeichnet ein Hantelregal (2×1 Kacheln) schräg von oben.
    // Malt zwei Ablagen übereinander und darauf je vier Kurzhanteln mit farbigen Griffen.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#5a5a70', '#3a3a4a', '#9a9ab0', 2);
      for (let fach = 0; fach < 2; fach++) {
        rechteck(X + 2, Y + 2 + fach * 5, 28, 1, '#7a7a90');
        for (let i = 0; i < 4; i++) {
          rechteck(X + 3 + i * 7, Y + 3 + fach * 5, 2, 4, UMRISS_FARBE);
          rechteck(X + 7 + i * 7, Y + 3 + fach * 5, 2, 4, UMRISS_FARBE);
          rechteck(X + 5 + i * 7, Y + 4 + fach * 5, 2, 2, ['#ffd800', '#e82a2a'][fach])
        }
      }
    }
  },
  kraftstation: {
    n: 'Kraftstation',
    w: 2,
    h: 2,
    // Zeichnet eine Kraftstation von oben (2×2 Kacheln).
    // Malt hinten den Gewichtsturm mit Platten und Zugstange, davor Sitz, Rückenpolster und zwei Hebelarme.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      rechteck(X + 4, Y + 30, 25, 1, 'rgba(24,16,24,.35)');
      umriss(X + 14, Y + 8, 4, 22, '#c8c8d8');
      rechteck(X + 5, Y + 27, 22, 3, UMRISS_FARBE);
      rechteck(X + 6, Y + 28, 20, 1, '#c8c8d8');
      for (const x of [4, 24]) {
        umriss(X + x, Y + 9, 4, 13, '#ffd800');
        rechteck(X + x + 1, Y + 10, 1, 11, '#fff3a0');
        umriss(X + x - 1, Y + 19, 6, 4, '#4a4058')
      }
      umriss(X + 10, Y + 12, 12, 7, '#a01818');
      rechteck(X + 11, Y + 13, 10, 1, '#ff6a6a');
      umriss(X + 9, Y + 18, 14, 8, '#e82a2a');
      rechteck(X + 10, Y + 19, 12, 1, '#ff6a6a');
      koerper(X + 3, Y + 1, 26, 11, '#7a7a90', '#3a3a4a', '#c8c8d8', 5);
      for (let i = 8; i < 25; i += 4) rechteck(X + i, Y + 7, 1, 4, '#9a9ab0');
      umriss(X + 1, Y + 3, 30, 3, '#e8e8f0')
    }
  },
  gymnastikball: {
    n: 'Gymnastikball',
    w: 1,
    h: 1,
    // Zeichnet einen Gymnastikball schräg von oben.
    // Malt Schatten und Kugel mit Lichtfleck oben links.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 4, Y + 7, 12, 9, 'rgba(24,16,24,.35)');
      kreis(kontext, X + 1, Y + 1, 14, UMRISS_FARBE);
      kreis(kontext, X + 2, Y + 2, 12, '#1a50c0');
      kreis(kontext, X + 2, Y + 2, 10, '#3a8aff');
      rechteck(X + 5, Y + 4, 3, 2, '#c8e0ff')
    }
  },
  empfangstheke: {
    n: 'Empfangstheke',
    w: 3,
    h: 1,
    // Zeichnet eine Empfangstheke (3×1 Kacheln) schräg von oben.
    // Malt die helle Platte mit Bildschirm, Handtuchstapel und Shaker und vorn die blaue Verkleidung mit Leuchtstreifen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 46, 13, '#e8e8f0', '#1a50c0', '#ffffff', 5);
      rechteck(X + 2, Y + 11, 44, 1, '#7ad0ff');
      umriss(X + 5, Y + 1, 10, 7, '#5a5a70');
      rechteck(X + 6, Y + 2, 8, 4, '#7ad0ff');
      umriss(X + 21, Y + 3, 9, 5, '#ffffff');
      rechteck(X + 22, Y + 5, 7, 1, '#ff9a2a');
      for (const [x, farbe] of [[35, '#3ab04a'], [40, '#e82a2a']]) {
        ellipse(kontext, X + x, Y + 3, 4, 5, UMRISS_FARBE);
        rechteck(X + x + 1, Y + 4, 2, 2, farbe)
      }
    }
  },
  getraenkeautomat: {
    n: 'Getränkeautomat',
    w: 1,
    h: 1,
    // Zeichnet einen Getränkeautomaten schräg von oben.
    // Malt das rote Gehäuse und vorn das beleuchtete Fenster mit Flaschen und das Bedienfeld.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y, 14, 15, '#e82a2a', '#a01818', '#ff6a6a', 9);
      rechteck(X + 3, Y + 2, 9, 1, '#a01818');
      umriss(X + 2, Y + 6, 9, 7, '#d8f4f8');
      for (const [i, farbe] of ['#3a8aff', '#3ab04a', '#ff9a2a'].entries()) {
        rechteck(X + 3 + i * 2, Y + 7, 1, 2, farbe);
        rechteck(X + 4 + i * 2, Y + 10, 1, 2, farbe)
      }
      rechteck(X + 12, Y + 7, 2, 2, '#7ad0ff');
      rechteck(X + 12, Y + 10, 1, 1, '#ffd800')
    }
  },
  umkleidebank: {
    n: 'Umkleidebank',
    w: 2,
    h: 1,
    // Zeichnet eine Umkleidebank (2×1 Kacheln) schräg von oben.
    // Malt drei Holzlatten auf Metallfüßen und darauf Handtuch und Sporttasche.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      for (const x of [4, 25]) rechteck(X + x, Y + 11, 3, 4, UMRISS_FARBE);
      koerper(X + 1, Y + 4, 30, 9, '#e0a060', '#a86a34', '#f0c080', 2);
      rechteck(X + 2, Y + 7, 28, 1, '#a86a34');
      umriss(X + 4, Y + 4, 6, 6, '#ffffff');
      rechteck(X + 5, Y + 6, 4, 1, '#3a8aff');
      umriss(X + 18, Y + 2, 10, 7, '#3a3a4a');
      rechteck(X + 19, Y + 3, 8, 1, '#7a7a90');
      rechteck(X + 21, Y + 5, 4, 1, '#ff9a2a')
    }
  },
  duschkabine: {
    n: 'Duschplatz',
    w: 1,
    h: 1,
    // Zeichnet einen Duschplatz im Duschraum von oben.
    // Malt die geflieste Wanne mit Abfluss, seitliche Trennwände, den Duschkopf an der Wand und Wassertropfen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      umriss(X, Y, 16, 15, '#d8f4f8');
      rechteck(X + 1, Y + 1, 2, 13, '#9ad8ff');
      rechteck(X + 13, Y + 1, 2, 13, '#9ad8ff');
      rechteck(X + 3, Y + 1, 10, 1, '#ffffff');
      rechteck(X + 7, Y + 1, 2, 3, '#9a9ab0');
      ellipse(kontext, X + 5, Y + 3, 6, 4, UMRISS_FARBE);
      ellipse(kontext, X + 6, Y + 4, 4, 2, '#c8c8d8');
      for (const [x, y] of [[5, 8], [8, 7], [10, 9], [6, 11]]) rechteck(X + x, Y + y, 1, 2, '#3a8aff');
      rechteck(X + 8, Y + 12, 2, 1, '#5a5a70')
    }
  },
  // Boutique
  kleiderstaender: {
    n: 'Kleiderständer',
    w: 2,
    h: 1,
    // Zeichnet einen Kleiderständer (2×1 Kacheln) schräg von oben.
    // Malt Schatten und Standfüße, die dicht hängenden bunten Kleider mit Lichtkante und darüber die Stange.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 14, 28, 1, 'rgba(24,16,24,.35)');
      for (const x of [1, 28]) umriss(X + x, Y + 2, 3, 13, '#9a9ab0');
      const kleiderFarben = [['#ff6aa0', '#ffaacc'], ['#3a8aff', '#7ab0ff'], ['#ffffff', '#ffffff'], ['#e82a2a', '#ff6a6a'], ['#ffd800', '#fff3a0'], ['#3ab04a', '#7ad08a']];
      kleiderFarben.forEach(([farbe, licht], i) => {
        const laenge = [9, 8, 10, 8, 10, 9][i];
        umriss(X + 3 + i * 4, Y + 4, 6, laenge, farbe);
        rechteck(X + 4 + i * 4, Y + 5, 1, laenge - 2, licht)
      });
      rechteck(X + 1, Y + 2, 30, 3, UMRISS_FARBE);
      rechteck(X + 2, Y + 3, 28, 1, '#e8e8f0')
    }
  },
  rundstaender: {
    n: 'Rundständer',
    w: 1,
    h: 1,
    // Zeichnet einen runden Kleiderständer von oben.
    // Malt ringsum hängende Kleider in wechselnden Farben und in der Mitte den Metallring mit Säule.
    d(kontext, X, Y) {
      const {
        rechteck
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 3, Y + 5, 13, 11, 'rgba(24,16,24,.35)');
      kreis(kontext, X, Y, 15, UMRISS_FARBE);
      kreis(kontext, X + 1, Y + 1, 13, '#ff6aa0');
      rechteck(X + 6, Y + 1, 4, 4, '#ffffff');
      rechteck(X + 10, Y + 5, 4, 4, '#3a8aff');
      rechteck(X + 6, Y + 10, 4, 4, '#ffd800');
      rechteck(X + 1, Y + 6, 4, 4, '#3ab04a');
      for (const [x, y] of [[5, 1], [10, 2], [12, 9], [10, 11], [5, 12], [2, 10], [2, 4]]) rechteck(X + x, Y + y, 1, 2, UMRISS_FARBE);
      kreis(kontext, X + 4, Y + 4, 7, UMRISS_FARBE);
      kreis(kontext, X + 5, Y + 5, 5, '#c8c8d8');
      rechteck(X + 7, Y + 7, 1, 1, UMRISS_FARBE)
    }
  },
  kleiderregal: {
    n: 'Kleiderregal',
    w: 2,
    h: 1,
    // Zeichnet ein Wandregal mit gefalteter Kleidung (2×1 Kacheln).
    // Malt den hellen Regalkörper mit zwei Fächern und darin gestapelte Pullover in mehreren Farben.
    d(kontext, X, Y) {
      const {
        rechteck,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 1, 30, 14, '#e0a060', '#a86a34', '#f0c080', 1);
      const stapelFarben = ['#ff6aa0', '#ffffff', '#3a8aff', '#ffd800'];
      for (let fach = 0; fach < 2; fach++) {
        rechteck(X + 3, Y + 3 + fach * 5, 26, 4, '#6a3a18');
        for (let i = 0; i < 4; i++) {
          const farbe = stapelFarben[(i + fach * 2) % 4];
          rechteck(X + 4 + i * 6, Y + 3 + fach * 5, 5, 4, farbe);
          rechteck(X + 4 + i * 6, Y + 5 + fach * 5, 5, 1, UMRISS_FARBE)
        }
      }
    }
  },
  verkaufstisch: {
    n: 'Verkaufstisch',
    w: 2,
    h: 1,
    // Zeichnet einen Verkaufstisch (2×1 Kacheln) schräg von oben.
    // Malt die helle Tischplatte und darauf gefaltete Pullover, einen Schal und ein Preisschild.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 30, 13, '#f4e4cc', '#c8a880', '#fff8ec', 4);
      for (const [x, farbe, dunkel] of [[4, '#ff6aa0', '#b03a6a'], [12, '#3a8aff', '#1a50c0'], [20, '#ffffff', '#c8c8d8']]) {
        umriss(X + x, Y + 3, 7, 6, farbe);
        rechteck(X + x + 1, Y + 6, 5, 1, dunkel);
        rechteck(X + x + 3, Y + 4, 1, 2, dunkel)
      }
      rechteck(X + 28, Y + 5, 2, 3, '#ffd800')
    }
  },
  kassentresen: {
    n: 'Kassentresen',
    w: 2,
    h: 1,
    // Zeichnet den Kassentresen der Boutique (2×1 Kacheln) schräg von oben.
    // Malt die Platte mit Kasse und Einkaufstüte und vorn die Verkleidung mit goldener Leiste.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 2, 30, 13, '#f4e4cc', '#8a2450', '#fff8ec', 5);
      rechteck(X + 2, Y + 11, 28, 1, '#ffd800');
      umriss(X + 4, Y + 1, 10, 8, '#5a5a70');
      rechteck(X + 5, Y + 2, 8, 2, '#7ad0ff');
      for (let i = 0; i < 3; i++) rechteck(X + 6 + i * 2, Y + 5, 1, 2, '#ffffff');
      umriss(X + 20, Y + 2, 7, 6, '#ff6aa0');
      rechteck(X + 21, Y + 3, 5, 1, '#ffaacc');
      rechteck(X + 22, Y + 5, 3, 1, '#ffffff')
    }
  },
  schaufensterpuppe: {
    n: 'Schaufensterpuppe',
    w: 1,
    h: 1,
    // Zeichnet eine Schaufensterpuppe schräg von oben, ohne Kopf, damit man sie nicht mit einer Person verwechselt.
    // Malt den runden Standfuß, den Halsansatz und das rote Kleid mit Gürtel.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 4, Y + 11, 11, 5, 'rgba(24,16,24,.35)');
      ellipse(kontext, X + 3, Y + 11, 10, 4, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 12, 8, 2, '#c8c8d8');
      rechteck(X + 7, Y + 10, 2, 3, UMRISS_FARBE);
      umriss(X + 6, Y, 4, 4, '#f4e4cc');
      umriss(X + 3, Y + 2, 10, 4, '#e82a2a');
      umriss(X + 5, Y + 4, 6, 4, '#e82a2a');
      umriss(X + 3, Y + 7, 10, 5, '#e82a2a');
      rechteck(X + 5, Y + 3, 6, 5, '#e82a2a');
      rechteck(X + 4, Y + 3, 2, 1, '#ff6a6a');
      rechteck(X + 6, Y + 4, 1, 7, '#ff6a6a');
      rechteck(X + 6, Y + 6, 4, 1, '#a01818');
      rechteck(X + 9, Y + 8, 1, 3, '#a01818')
    }
  },
  schaufensterpuppe2: {
    n: 'Schaufensterpuppe',
    w: 1,
    h: 1,
    // Zeichnet eine Schaufensterpuppe schräg von oben, ohne Kopf, damit man sie nicht mit einer Person verwechselt.
    // Malt den runden Standfuß, den Halsansatz und das blaue Kleid mit Gürtel.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      ellipse(kontext, X + 4, Y + 11, 11, 5, 'rgba(24,16,24,.35)');
      ellipse(kontext, X + 3, Y + 11, 10, 4, UMRISS_FARBE);
      ellipse(kontext, X + 4, Y + 12, 8, 2, '#c8c8d8');
      rechteck(X + 7, Y + 10, 2, 3, UMRISS_FARBE);
      umriss(X + 6, Y, 4, 4, '#f4e4cc');
      umriss(X + 3, Y + 2, 10, 4, '#3a8aff');
      umriss(X + 5, Y + 4, 6, 4, '#3a8aff');
      umriss(X + 3, Y + 7, 10, 5, '#3a8aff');
      rechteck(X + 5, Y + 3, 6, 5, '#3a8aff');
      rechteck(X + 4, Y + 3, 2, 1, '#7ab0ff');
      rechteck(X + 6, Y + 4, 1, 7, '#7ab0ff');
      rechteck(X + 6, Y + 6, 4, 1, '#1a50c0');
      rechteck(X + 9, Y + 8, 1, 3, '#1a50c0')
    }
  },
  spiegel: {
    n: 'Standspiegel',
    w: 1,
    h: 1,
    // Zeichnet einen Standspiegel schräg von oben.
    // Malt den goldenen Rahmen auf zwei Füßen und das Glas mit schräger Spiegelung.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 3, Y + 15, 12, 1, 'rgba(24,16,24,.35)');
      for (const x of [3, 11]) rechteck(X + x, Y + 12, 2, 3, UMRISS_FARBE);
      umriss(X + 2, Y + 1, 12, 12, '#ffd800');
      rechteck(X + 3, Y + 11, 10, 1, '#c8a000');
      umriss(X + 4, Y + 3, 8, 8, '#bfeaf0');
      for (let i = 0; i < 4; i++) rechteck(X + 9 - i, Y + 5 + i, 2, 1, '#ffffff')
    }
  },
  naehtisch: {
    n: 'Nähtisch',
    w: 2,
    h: 1,
    // Zeichnet einen Nähtisch (2×1 Kacheln) schräg von oben.
    // Malt die Holzplatte und darauf Nähmaschine, Stoffbahn und Garnrollen.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss,
        koerper
      } = zeichenHelfer(kontext);

      koerper(X + 1, Y + 3, 30, 12, '#e0a060', '#a86a34', '#f0c080', 3);
      umriss(X + 11, Y + 5, 16, 6, '#ff6aa0');
      rechteck(X + 12, Y + 6, 14, 1, '#ffaacc');
      umriss(X + 5, Y + 1, 5, 9, '#ffffff');
      umriss(X + 5, Y + 1, 13, 5, '#ffffff');
      rechteck(X + 6, Y + 2, 3, 7, '#e8e8f0');
      rechteck(X + 15, Y + 6, 1, 3, UMRISS_FARBE);
      rechteck(X + 7, Y + 3, 2, 2, '#3a8aff');
      for (const [x, farbe] of [[21, '#e82a2a'], [25, '#3ab04a']]) umriss(X + x, Y + 1, 4, 4, farbe)
    }
  },
  buegelbrett: {
    n: 'Bügelbrett',
    w: 2,
    h: 1,
    // Zeichnet ein Bügelbrett mit Bügeleisen (2×1 Kacheln) von oben.
    // Malt das helle Brett mit runder Spitze, darauf das Bügeleisen mit Griff und ein Hemd.
    d(kontext, X, Y) {
      const {
        rechteck,
        umriss
      } = zeichenHelfer(kontext);

      rechteck(X + 5, Y + 13, 23, 1, 'rgba(24,16,24,.35)');
      ellipse(kontext, X + 1, Y + 3, 14, 10, UMRISS_FARBE);
      umriss(X + 7, Y + 3, 24, 10, '#c8c8d8');
      ellipse(kontext, X + 2, Y + 4, 12, 8, '#c8c8d8');
      rechteck(X + 7, Y + 4, 23, 1, '#ffffff');
      umriss(X + 9, Y + 4, 9, 7, '#3a8aff');
      rechteck(X + 13, Y + 5, 1, 5, '#7ab0ff');
      umriss(X + 21, Y + 5, 8, 6, '#e82a2a');
      rechteck(X + 23, Y + 7, 5, 2, UMRISS_FARBE);
      rechteck(X + 22, Y + 6, 5, 1, '#ff6a6a')
    }
  }
});

/* ---------- Personen ---------- */
// Sportlerin und Sportler, Trainer, Kundin, Kunde und Verkäuferin (Farbtausch wie bei PERSONEN_LOOK in objekte.js)
const FREIZEIT_LOOK = {
  sportlerin: {
    n: 'Sportlerin',
    m: {
      p: 'c',
      P: 'C',
      b: 'E',
      B: 'k',
      h: 'y'
    }
  },
  sportler: {
    n: 'Sportler',
    m: {
      p: 'B',
      P: 'N',
      b: 'E',
      B: 'k'
    }
  },
  trainer: {
    n: 'Trainer',
    m: {
      p: 'r',
      P: 'R',
      b: 'k',
      B: 'k',
      h: 'n'
    }
  },
  kundin: {
    n: 'Kundin',
    m: {
      p: 'w',
      P: 'l',
      b: 'r',
      B: 'R',
      h: 'y'
    }
  },
  kunde: {
    n: 'Kunde',
    m: {
      p: 'g',
      P: 'k',
      b: 'n',
      B: 'N'
    }
  },
  verkaeuferin: {
    n: 'Verkäuferin',
    m: {
      p: 'E',
      P: 'k',
      b: 'E',
      B: 'k',
      h: 'R'
    }
  }
};
Object.assign(PERSONEN_LOOK, FREIZEIT_LOOK);
// Je Aussehen: aufrecht (U), kauernd (C), liegend (L), jeweils auch mit Fluchthaube (…H)
for (const aussehen in FREIZEIT_LOOK) {
  const farbTausch = FREIZEIT_LOOK[aussehen].m;

  FIGUREN[aussehen + 'U'] = spriteAusZeilen(recolor(ERW_AUFRECHT_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'C'] = spriteAusZeilen(recolor(ERW_KAUERND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'L'] = spriteAusZeilen(recolor(LIEGEND_ZEILEN, farbTausch));
  FIGUREN[aussehen + 'UH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_AUFRECHT_ZEILEN, 0, 5), farbTausch));
  FIGUREN[aussehen + 'CH'] = spriteAusZeilen(recolor(haubenZeilen(ERW_KAUERND_ZEILEN, 4, 7), farbTausch));
  FIGUREN[aussehen + 'LH'] = spriteAusZeilen(recolor(haubenZeilen(LIEGEND_ZEILEN, 4, 10, 0, 7), farbTausch))
}
