/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/studenten.js
   ---------------------------------------------------------------------
   Einsatz „Studentenwohnheim“: Acht kleine Zimmer an einem Rundflur, in
   der Mitte Gemeinschaftsküche und Gemeinschaftsbad. Zwei Brandschutztüren
   teilen den Flur in eine vordere und eine hintere Hälfte; ab Mittel hält
   ein Holzkeil eine davon offen. Alle Zimmertüren sind zu, einige sogar
   abgeschlossen.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.studenten = {
  key: 'studenten',
  name: 'Studentenwohnheim Pixel-Campus',
  // Die Nummern stehen im Flur vor den Türen: Das Zimmer ist auch bei geschlossener Tür bekannt
  tuerNummern: true,
  adresse: 'Campusallee 8',
  stich: 'F2Y – Brand Studentenwohnheim, Personen vermisst',
  info: ['Rauch aus Fenster', 'Rauchmelder ausgelöst', 'Mehrere Anrufe aus dem Wohnheim', 'Studierende sammeln sich auf der Straße', 'Rauch im Flur gemeldet'],
  plan: [
    "WWWWWWWAWWWWWWWW",
    "W...W......W...W",
    "B...o......o...B",
    "W...W.WWWW.W...W",
    "WWWWW.W..W.WWWWW",
    "W...W.W..W.W...W",
    "B...o.o..W.o...B",
    "W...W.W..W.W...W",
    "WWWWWoWWWWoWWWWW",
    "W...W.W..W.W...W",
    "B...o.W..o.o...B",
    "W...W.W..W.W...W",
    "WWWWW.WWWW.WWWWW",
    "W...W......W...W",
    "B...o......o...B",
    "W...W......W...W",
    "WWWWWWWHWWAWWWWW"
  ],
  raum: [
    "                ",
    " 111 hhhhhh 555 ",
    " 111 hhhhhh 555 ",
    " 111 h    h 555 ",
    "     h kk h     ",
    " 222 h kk h 666 ",
    " 222 h kk h 666 ",
    " 222 h kk h 666 ",
    "                ",
    " 333 f bb f 777 ",
    " 333 f bb f 777 ",
    " 333 f bb f 777 ",
    "     f    f     ",
    " 444 ffffff 888 ",
    " 444 ffffff 888 ",
    " 444 ffffff 888 ",
    "                "
  ],
  rooms: {
    1: ['zimmer1', 'Zimmer 1', 'in Zimmer 1', 'zu Zimmer 1', 'nadelfilz'],
    2: ['zimmer2', 'Zimmer 2', 'in Zimmer 2', 'zu Zimmer 2', 'nadelfilz'],
    3: ['zimmer3', 'Zimmer 3', 'in Zimmer 3', 'zu Zimmer 3', 'nadelfilz'],
    4: ['zimmer4', 'Zimmer 4', 'in Zimmer 4', 'zu Zimmer 4', 'nadelfilz'],
    5: ['zimmer5', 'Zimmer 5', 'in Zimmer 5', 'zu Zimmer 5', 'nadelfilz'],
    6: ['zimmer6', 'Zimmer 6', 'in Zimmer 6', 'zu Zimmer 6', 'nadelfilz'],
    7: ['zimmer7', 'Zimmer 7', 'in Zimmer 7', 'zu Zimmer 7', 'nadelfilz'],
    8: ['zimmer8', 'Zimmer 8', 'in Zimmer 8', 'zu Zimmer 8', 'nadelfilz'],
    k: ['kueche', 'Gemeinschaftsküche', 'in der Gemeinschaftsküche', 'zur Gemeinschaftsküche', 'kueche'],
    b: ['bad', 'Gemeinschaftsbad', 'im Gemeinschaftsbad', 'zum Gemeinschaftsbad', 'bad'],
    h: ['flurhinten', 'Hinterer Flur', 'im hinteren Flur', 'zum hinteren Flur', 'linoleum'],
    f: ['flur', 'Vorderer Flur', 'im vorderen Flur', 'zum vorderen Flur', 'linoleum']
  },
  boden: [],
  flure: ['flur', 'flurhinten'],
  // Alle Zimmertüren beginnen zu, so viele davon je Stufe abgeschlossen
  abgeschlossen: {
    tueren: [[4, 2], [4, 6], [4, 10], [4, 14], [11, 2], [11, 6], [11, 10], [11, 14]],
    l: 2,
    m: 4,
    s: 4
  },
  // Brandschutztüren im Rundflur; ab Mittel hält ein Holzkeil eine von ihnen offen
  brandschutz: [[5, 8], [10, 8]],
  keil: [[5, 8], [10, 8]],
  // Zimmernummern auf dem Flurboden vor den Türen
  nummern: [[5, 2, '1'], [5, 6, '2'], [5, 10, '3'], [5, 14, '4'], [10, 2, '5'], [10, 6, '6'], [10, 10, '7'], [10, 14, '8']],
  moebel: [
    // Zimmer 1
    ['hochbett', 1, 1],
    ['shisha', 1, 3],
    // Zimmer 2
    ['hochbett', 1, 5],
    ['kisten', 1, 7],
    // Zimmer 3
    ['hochbett', 1, 9],
    ['escooter', 1, 11],
    // Zimmer 4
    ['hochbett', 1, 13],
    ['pizzakartons', 1, 15],
    ['sessel', 3, 15],
    // Zimmer 5
    ['hochbett', 13, 1],
    ['shisha', 14, 3],
    // Zimmer 6
    ['hochbett', 13, 5],
    ['pflanze', 14, 7],
    // Zimmer 7
    ['hochbett', 13, 9],
    ['escooter', 14, 11],
    // Zimmer 8
    ['hochbett', 13, 13],
    ['kommode', 14, 15],
    // Gemeinschaftsküche
    ['herd', 7, 4],
    ['spuele', 8, 4],
    ['kuehlschrank', 8, 5],
    ['pizzakartons', 8, 7],
    // Gemeinschaftsbad
    ['duschkabine', 7, 9],
    ['waschbecken', 8, 9],
    ['wckabine', 7, 11],
    // Flur
    ['waeschestaender', 7, 1],
    ['kisten', 9, 1],
    ['kicker', 7, 13],
    ['briefkasten', 8, 15]
  ],
  truck: 5,
  luefter: [6, 17],
  // Gelbe Plane mit dem Sicherheitstrupp, darüber die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 18], [10, 18]],
  schlauchtrupp: [[8, 17], [9, 17]],
  vert: [7, 17],
  start: [
    [7, 17],
    [7, 18]
  ],
  feuer: [
    // Vergessene Pizza im Ofen · Akku vom E-Scooter · Shisha-Kohle (hinten, erst ab Mittel)
    ['kueche', [[7, 4]], .3],
    ['zimmer3', [[1, 11]], .2],
    ['zimmer7', [[14, 11]], .2],
    ['zimmer1', [[1, 3]], .15, 'm'],
    ['zimmer5', [[14, 3]], .15, 'm']
  ],
  personen: [
    // Schläft mit Kopfhörern
    {k: 'adult', look: 'student', n: 'Student', at: [[2, 2], [2, 6], [2, 10], [2, 14], [13, 2], [13, 6], [13, 10], [13, 14]], wach: .2},
    {k: 'adult', look: 'studentin', n: 'Studentin', at: [[7, 10], [8, 11], [8, 11], [1, 6], [13, 7], [1, 14], [13, 15]], wach: .8},
    {k: 'adult', look: 'partygast', n: 'Partygast', at: [[7, 6], [7, 7], [8, 2], [2, 7], [14, 6], [2, 3], [13, 3]], wach: .5}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} des Studentenwohnheims. Ein Student, eine Studentin und ein Partygast werden vermisst.${wach ? ' Jemand hat über Notruf angerufen und ist noch ansprechbar.' : ''} Einige Zimmer sind abgeschlossen.`,
  zugang: 'über den Haupteingang',
  nbName: 'Mitbewohnerin',
  katze: [],
  nb: '„Wir haben gestern gefeiert, drei Leute fehlen noch! Einer pennt bestimmt mit Kopfhörern. Die Brandschutztüren haltet ihr besser im Auge, da klemmt immer jemand einen Holzkeil drunter!“'
};
