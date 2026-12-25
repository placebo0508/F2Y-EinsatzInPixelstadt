/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/efhgarage.js
   ---------------------------------------------------------------------
   Einsatz „Einfamilienhaus am Holunderweg“: Rechts vorn steckt die Garage
   mit Rolltor im Haus, darin Auto, Reifen, Fahrräder und Rasenmäher.
   Eine Brandschutztür führt in die Diele. Hinter der Garage liegt ein
   Werkraum, der nur durch die Garage zu erreichen ist: Brennt das Auto,
   ist dort der Rückweg abgeschnitten. Links der Diele liegen Bad, Kinder- und
   Schlafzimmer, hinten rechts die Küche mit Vorratsraum, am Ende das Wohnzimmer.
   Aufbau der Felder: siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.efhgarage = {
  key: 'efhgarage',
  name: 'Einfamilienhaus am Holunderweg',
  adresse: 'Holunderweg 8',
  stich: 'F2Y – Wohnhausbrand, Personen vermisst',
  info: brandraum => brandraum === 'garage'
    ? ['Schwarzer Rauch aus dem Garagentor', 'Feuerschein in der Garage', 'Knallgeräusche aus der Garage', 'Garage direkt am Wohnhaus']
    : ['Rauch aus Fenster', 'Rauchmelder ausgelöst', 'Nachbar hört Hilferufe', 'Garage noch rauchfrei'],
  plan: [
    "WWAWWWWAWWWWWWW",
    "W....W.....W..W",
    "W....W.....W..B",
    "B....W.....W..W",
    "W....WoWWWWWoWW",
    "W....o..W.....W",
    "WWWWWW..o.....B",
    "W....W..W.....W",
    "B....o..WWWWWWW",
    "W....W..W.....W",
    "W....W..W.....B",
    "W....W..WWoWWWW",
    "WWWWWW..W.....W",
    "W....W..o.....B",
    "B....o..W.....W",
    "W....W..W.....W",
    "W....W..W.....W",
    "WWWWWWHWWWRRRRW"
  ],
  raum: [
    "               ",
    " ssss wwwww vv ",
    " ssss wwwww vv ",
    " ssss wwwww vv ",
    " ssss          ",
    " ssss dd kkkkk ",
    "      dd kkkkk ",
    " cccc dd kkkkk ",
    " cccc dd       ",
    " cccc dd ttttt ",
    " cccc dd ttttt ",
    " cccc dd       ",
    "      dd ggggg ",
    " bbbb dd ggggg ",
    " bbbb dd ggggg ",
    " bbbb dd ggggg ",
    " bbbb dd ggggg ",
    "               "
  ],
  rooms: {
    d: ['flur', 'Diele', 'in der Diele', 'zur Diele', 'flur'],
    g: ['garage', 'Garage', 'in der Garage', 'zur Garage', 'halle'],
    t: ['werkraum', 'Werkraum', 'im Werkraum', 'zum Werkraum', 'beton'],
    w: ['wohn', 'Wohnzimmer', 'im Wohnzimmer', 'zum Wohnzimmer', 'holz'],
    v: ['vorrat', 'Vorratsraum', 'im Vorratsraum', 'zum Vorratsraum', 'beton'],
    k: ['kueche', 'Küche', 'in der Küche', 'zur Küche', 'kueche'],
    s: ['schlaf', 'Schlafzimmer', 'im Schlafzimmer', 'zum Schlafzimmer', 'holz'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz'],
    b: ['bad', 'Bad', 'im Bad', 'zum Bad', 'bad']
  },
  boden: [
    [7, 2, 9, 3, 'teppichblau'],
    [2, 8, 3, 10, 'teppich']
  ],
  flure: ['flur'],
  // Brandschutztür zwischen Garage und Diele: rauchdicht, schließt selbst
  brandschutz: [
    [8, 13]
  ],
  // Werkraum und Küche starten mit geschlossener, massiver Tür
  zu: [
    [10, 11],
    [8, 6]
  ],
  massivtuer: [
    [10, 11],
    [8, 6]
  ],
  moebel: [
    // Schlafzimmer
    ['doppelbettrechts', 3, 1],
    ['nachttisch', 4, 3],
    ['kommode', 1, 1],
    ['schranklinks', 1, 4],
    // Wohnzimmer
    ['tv', 6, 1],
    ['kamin', 9, 1],
    ['sofarechts', 10, 2],
    ['sessel', 8, 3],
    // Vorratsraum
    ['kisten', 12, 1],
    ['kartons', 13, 1],
    ['kisten', 13, 3],
    // Diele
    ['garderobe', 7, 5],
    ['pflanze', 7, 9],
    ['schuhregal', 7, 11],
    ['schuhbank', 7, 16],
    ['fussmatte', 6, 16],
    // Küche
    ['tisch2', 9, 5],
    ['kuehlschrank', 13, 5],
    ['arbeitsplatte', 9, 7],
    ['herd', 10, 7],
    ['spuele', 11, 7],
    ['arbeitsplatte', 12, 7],
    // Kinderzimmer
    ['spielkiste', 1, 7],
    ['schrank', 3, 7],
    ['bettrechts', 3, 11],
    ['schreibtisch', 1, 11],
    // Bad
    ['wanne', 1, 13],
    ['waschbecken', 4, 13],
    ['wc', 1, 16],
    // Werkraum
    ['werkbank', 9, 9],
    ['teileregal', 12, 9],
    ['werkzeugwagen', 9, 10],
    // Garage
    ['reifen', 9, 12],
    ['fahrrad', 12, 12],
    ['auto', 11, 13],
    ['kartons', 9, 15],
    ['rasenmaeher', 9, 16]
  ],
  truck: 4,
  luefter: [7, 18],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[8, 19], [9, 19]],
  schlauchtrupp: [[8, 18], [9, 18]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 18],
  start: [
    [6, 18],
    [6, 19]
  ],
  feuer: [
    // Auto, Reifen
    ['garage', [[11, 13], [12, 13]], .3],
    ['garage', [[9, 12]], .1],
    // Herd
    ['kueche', [[10, 7]], .2],
    // Kamin
    ['wohn', [[9, 1], [10, 1]], .2],
    // Schreibtisch, Nachttischlampe
    ['kind', [[1, 11], [2, 11]], .1],
    ['schlaf', [[4, 3]], .1]
  ],
  // Brennt die Garage, liegt der Erwachsene meist im Werkraum dahinter; das Haus schützt die Brandschutztür.
  // Brennt die Küche, liegt niemand im Vorratsraum dahinter
  personen: [
    {k: 'adult', at: brandraum => brandraum === 'garage'
      ? [[11, 9], [12, 10], [13, 10], [2, 4]]
      : brandraum === 'kueche'
        ? [[3, 3], [7, 2], [3, 9], [7, 8]]
        : [[3, 3], [7, 2], [11, 6], [3, 9], [7, 8], [12, 2]]},
    {k: 'child', n: 'Kind'},
    {k: 'senior', at: [[2, 4], [8, 2], [3, 15], [12, 6], [2, 9]], schwer: true}
  ],
  katze: ['kueche', 'wohn', 'bad', 'schlaf', 'kind'],
  nb: (brandraum, mitKind) => brandraum === 'garage'
    ? `„Die Garage brennt! Der Vater bastelt abends oft im Werkraum dahinter. ${mitKind ? 'Und der Junge versteckt sich bestimmt irgendwo im Haus!' : 'Der Junge ist zum Glück beim Training!'}“`
    : `„Das Auto steht in der Garage, also ist jemand zu Hause! ${mitKind ? 'Der Junge versteckt sich bestimmt irgendwo!' : 'Nur der Junge ist beim Training.'}“`,
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Und die schwarze Katze ${name} ist auch noch im Haus!`
};
