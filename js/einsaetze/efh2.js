/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/efh2.js
   ---------------------------------------------------------------------
   Einsatz „Einfamilienhaus am Lindenweg“: zweites Einfamilienhaus mit
   anderem Grundriss. Die Schlafräume liegen hinten in einer Reihe, davor
   eine lange Diele quer durchs Haus; vom Eingang führt ein Flur dorthin.
   Das Wohnzimmer hat zwei Türen, der Hauswirtschaftsraum liegt hinter der Küche.
   Zählt für die Einsatzmedaille Einfamilienhaus (siehe abzeichen.js).
   Aufbau der Felder: siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.efh2 = {
  key: 'efh2',
  name: 'Einfamilienhaus am Lindenweg',
  adresse: 'Lindenweg 5',
  stich: 'F2Y – Wohnhausbrand, Personen vermisst',
  info: ['Rauch aus Fenster', 'Rauchmelder ausgelöst', 'Nachbar hört Hilferufe', 'Rauch aus dem Hauswirtschaftsraum', 'Brandgeruch in der Nachbarschaft'],
  plan: [
    "WWAWWWWWAWWWAW",
    "W....W....W..W",
    "W....W....W..B",
    "W....W....W..W",
    "WWoWWWWoWWWoWW",
    "B............W",
    "W............W",
    "WWWoWWW..WWoWW",
    "W.....W..W...W",
    "W.....W..W...B",
    "B.....o..WWoWW",
    "W.....W..W...W",
    "W.....W..W...W",
    "WWAWWWWHHWWWWW"
  ],
  raum: [
    "              ",
    " ssss cccc bb ",
    " ssss cccc bb ",
    " ssss cccc bb ",
    "              ",
    " ffffffffffff ",
    " ffffffffffff ",
    "       ff     ",
    " wwwww ff kkk ",
    " wwwww ff kkk ",
    " wwwww ff     ",
    " wwwww ff aaa ",
    " wwwww ff aaa ",
    "              "
  ],
  rooms: {
    s: ['schlaf', 'Schlafzimmer', 'im Schlafzimmer', 'zum Schlafzimmer', 'holz'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz'],
    b: ['bad', 'Bad', 'im Bad', 'zum Bad', 'bad'],
    f: ['flur', 'Diele', 'in der Diele', 'zur Diele', 'flur'],
    w: ['wohn', 'Wohnzimmer', 'im Wohnzimmer', 'zum Wohnzimmer', 'holz'],
    k: ['kueche', 'Küche', 'in der Küche', 'zur Küche', 'kueche'],
    a: ['hwr', 'Hauswirtschaftsraum', 'im Hauswirtschaftsraum', 'zum Hauswirtschaftsraum', 'bad']
  },
  boden: [
    [2, 10, 4, 11, 'teppich'],
    [7, 7, 8, 12, 'laeufer']
  ],
  flure: ['flur'],
  moebel: [
    // Schlafzimmer
    ['doppelbettlinks', 1, 1],
    ['schrankrechts', 4, 1],
    ['nachttisch', 1, 3],
    // Kinderzimmer
    ['schranklinks', 6, 1],
    ['spielkiste', 9, 2],
    ['bettrechts', 8, 1],
    ['schreibtisch', 8, 3],
    // Bad
    ['wanne', 11, 1],
    ['waschbecken', 12, 2],
    ['wc', 12, 3],
    // Diele
    ['schuhregal', 1, 6],
    ['pflanze', 5, 5],
    ['garderobe', 12, 5],
    // Wohnzimmer
    ['tv', 1, 8],
    ['pflanze', 5, 8],
    ['couchtisch', 2, 10],
    ['sofa', 1, 12],
    ['sessel', 4, 12],
    // Küche
    ['kuehlschrank', 10, 8],
    ['herd', 12, 8],
    ['arbeitsplatte', 10, 9],
    ['spuele', 12, 9],
    // Hauswirtschaftsraum
    ['waeschestaender', 12, 11],
    ['waschmaschine', 10, 12],
    ['trockner', 12, 12]
  ],
  truck: 5,
  luefter: [8, 15],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 15], [10, 15]],
  schlauchtrupp: [[9, 14], [10, 14]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [7, 14],
  start: [
    [7, 14],
    [7, 15]
  ],
  feuer: [
    ['wohn', [[1, 12], [2, 12]], .35],
    ['kueche', [[12, 8]], .25],
    ['hwr', [[12, 12]], .2],
    ['kind', [[8, 3], [9, 3]], .1],
    ['schlaf', [[1, 1]], .1]
  ],
  leute: [
    [4, 3],
    [7, 2],
    [11, 2],
    [2, 5],
    [10, 6],
    [3, 9],
    [4, 11],
    [10, 11]
  ],
  katze: ['kueche', 'wohn', 'bad', 'schlaf', 'kind', 'hwr'],
  nb: (brandraum, mitKind) => mitKind
    ? '„Die Familie ist bestimmt noch drin, das Auto steht ja vor der Tür. Der Junge versteckt sich immer, wenn er Angst hat!“'
    : '„Da ist bestimmt noch jemand drin, das Auto steht ja vor der Tür. Nur der Junge ist auf Klassenfahrt!“',
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Und die schwarze Katze ${name} läuft auch noch irgendwo im Haus herum!`
};
