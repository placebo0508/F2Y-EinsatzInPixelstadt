/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/seniorenheim.js
   ---------------------------------------------------------------------
   Einsatz „Seniorenheim“: Ein langer Flur, in der Mitte durch eine
   Brandschutztür geteilt. Vorne Aufenthaltsraum, Dienstzimmer, Teeküche
   und zwei Zimmer, hinten vier weitere Zimmer.
   Die bettlägerige Bewohnerin muss immer getragen werden. Brennt es vorne,
   liegt höchstens sie hinten; brennt es hinten, liegt sie immer dort.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.seniorenheim = {
  key: 'seniorenheim',
  name: 'Seniorenheim Abendsonne',
  adresse: 'Abendsonnenweg 8',
  stich: 'F2Y – Brand Seniorenheim, Personen vermisst',
  info: ['Brandmeldeanlage ausgelöst', 'Rauch aus Fenster', 'Pflegekräfte bringen Bewohner nach draußen', 'Heimleitung meldet Rauch im Flur', 'Rauchmelder ausgelöst'],
  plan: [
    "WWWAWWWAWWWWAWWW",
    "W.....W..W.....W",
    "W.....o..o.....W",
    "W.....W..W.....W",
    "WWWWWWW..WWWWWWW",
    "W.....W..W.....W",
    "B.....o..o.....B",
    "W.....W..W.....W",
    "WWWWWWWWoWWWWWWW",
    "W.....W..W.....W",
    "B.....o..o.....B",
    "W.....W..W.....W",
    "WWWWWWW..WWWWWWW",
    "W.....W..W.....W",
    "B.....o..o.....B",
    "W.....W..WWWWWWW",
    "B.....W..W.....W",
    "W.....W..o.....B",
    "WWWAWWWHWWWWAWWW"
  ],
  raum: [
    "                ",
    " aaaaa gg bbbbb ",
    " aaaaa gg bbbbb ",
    " aaaaa gg bbbbb ",
    "       gg       ",
    " ccccc gg ddddd ",
    " ccccc gg ddddd ",
    " ccccc gg ddddd ",
    "                ",
    " eeeee ff hhhhh ",
    " eeeee ff hhhhh ",
    " eeeee ff hhhhh ",
    "       ff       ",
    " wwwww ff sssss ",
    " wwwww ff sssss ",
    " wwwww ff       ",
    " wwwww ff kkkkk ",
    " wwwww ff kkkkk ",
    "                "
  ],
  rooms: {
    a: ['zimmer1', 'Zimmer 1', 'in Zimmer 1', 'zu Zimmer 1', 'parkett'],
    b: ['zimmer2', 'Zimmer 2', 'in Zimmer 2', 'zu Zimmer 2', 'parkett'],
    c: ['zimmer3', 'Zimmer 3', 'in Zimmer 3', 'zu Zimmer 3', 'parkett'],
    d: ['zimmer4', 'Zimmer 4', 'in Zimmer 4', 'zu Zimmer 4', 'parkett'],
    e: ['zimmer5', 'Zimmer 5', 'in Zimmer 5', 'zu Zimmer 5', 'parkett'],
    h: ['zimmer6', 'Zimmer 6', 'in Zimmer 6', 'zu Zimmer 6', 'parkett'],
    w: ['aufenthalt', 'Aufenthaltsraum', 'im Aufenthaltsraum', 'zum Aufenthaltsraum', 'teppich'],
    s: ['dienst', 'Dienstzimmer', 'im Dienstzimmer', 'zum Dienstzimmer', 'linoleum'],
    k: ['teekueche', 'Teeküche', 'in der Teeküche', 'zur Teeküche', 'kueche'],
    f: ['flur', 'Vorderer Flur', 'im vorderen Flur', 'zum vorderen Flur', 'linoleum'],
    g: ['flurhinten', 'Hinterer Flur', 'im hinteren Flur', 'zum hinteren Flur', 'linoleum']
  },
  boden: [],
  flure: ['flur', 'flurhinten'],
  // Zimmertüren im Heim sind dichter als normale Holztüren
  massivtuer: [
    [6, 2], [9, 2],
    [6, 6], [9, 6],
    [6, 10], [9, 10]
  ],
  // Brandschutztür mitten im Flur: beginnt geschlossen und schließt selbst
  brandschutz: [
    [8, 8]
  ],
  moebel: [
    // Zimmer 1
    ['pflegebettlinks', 1, 1],
    ['nachttisch', 1, 2],
    ['schrank', 4, 1],
    ['fernsehsessel', 1, 3],
    ['lifter', 3, 3],
    // Zimmer 2
    ['pflegebettrechts', 13, 1],
    ['nachttisch', 14, 2],
    ['schrank', 10, 1],
    ['fernsehsessel', 14, 3],
    ['rollstuhl', 11, 3],
    // Zimmer 3
    ['pflegebettlinks', 1, 5],
    ['schrank', 4, 5],
    ['fernsehsessel', 1, 7],
    ['tv', 3, 7],
    // Zimmer 4
    ['pflegebettrechts', 13, 5],
    ['schrank', 10, 5],
    ['tisch2', 11, 7],
    ['fernsehsessel', 12, 7],
    ['pflanze', 14, 7],
    // Zimmer 5
    ['pflegebettlinks', 1, 9],
    ['schrank', 4, 9],
    ['fernsehsessel', 1, 11],
    ['lifter', 4, 11],
    // Zimmer 6
    ['pflegebettrechts', 13, 9],
    ['schrank', 10, 9],
    ['rollstuhl', 11, 11],
    ['fernsehsessel', 14, 11],
    // Flur
    ['rollator', 7, 4],
    ['medikamentenwagen', 8, 12],
    // Aufenthaltsraum
    ['tv', 2, 13],
    ['pflanze', 1, 13],
    ['fernsehsessel', 2, 15],
    ['fernsehsessel', 3, 15],
    ['tisch4', 1, 17],
    ['stuhl', 5, 17],
    // Dienstzimmer
    ['medizinschrank', 11, 13],
    ['computertisch', 12, 13],
    ['aktenschrank', 14, 13],
    // Teeküche
    ['kuehlschrank', 10, 16],
    ['spuele', 11, 16],
    ['herd', 12, 16],
    ['kommode', 13, 16],
    ['stuhl', 14, 16]
  ],
  truck: 5,
  luefter: [6, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darüber die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 20], [10, 20]],
  schlauchtrupp: [[8, 19], [9, 19]],
  vert: [7, 19],
  start: [
    [7, 19],
    [7, 20]
  ],
  feuer: [
    // Vorne: Heizdecke im Bett, Herd in der Teeküche, Ladegerät im Dienstzimmer
    ['zimmer5', [[1, 9], [2, 9]], .2],
    ['zimmer6', [[13, 9], [14, 9]], .2],
    ['teekueche', [[12, 16]], .2],
    ['dienst', [[12, 13], [13, 13]], .2],
    // Hinten: Zigarette im Bett. Der weite Weg ist schwerer, deshalb nicht auf Leicht
    ['zimmer3', [[1, 5], [2, 5]], .1, 'm'],
    ['zimmer2', [[13, 1], [14, 1]], .1, 'm']
  ],
  personen: [
    {k: 'senior', look: 'bewohnerin', n: 'Bewohnerin', wach: 0,
      at: brandraum => ['zimmer2', 'zimmer3'].includes(brandraum)
        ? [[2, 2], [12, 2], [2, 6], [12, 6]]
        : [[2, 2], [12, 2], [2, 6], [12, 6], [2, 10], [3, 10], [12, 10], [13, 10]]},
    {k: 'senior', look: 'bewohner', n: 'Bewohner', at: [[3, 11], [12, 11], [4, 15], [3, 16], [1, 16], [4, 14]], wach: 1},
    {k: 'adult', look: 'pflegekraft', n: 'Pflegekraft', at: [[2, 11], [13, 11], [13, 14], [14, 14], [13, 17], [14, 17], [2, 14]], wach: .5}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  lage: einsatz => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} des Seniorenheims. Vermisst werden eine bettlägerige Bewohnerin, ein Bewohner mit Rollator und eine Pflegekraft. Alle anderen sind draußen.`,
  zugang: 'über den Haupteingang',
  nbName: 'Heimleiterin',
  katze: [],
  nb: '„Eine Bewohnerin kann nicht aufstehen, ihr müsst sie tragen! Der Herr mit dem Rollator kann mit euch gehen. Und eine von meinen Pflegekräften ist noch mal rein, um zu helfen!“'
};
