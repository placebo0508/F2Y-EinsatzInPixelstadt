/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/efh3.js
   ---------------------------------------------------------------------
   Einsatz „Einfamilienhaus am Birkenring“: Hinter der Haustür liegt ein
   kleiner Windfang mit Gästetoilette und einer zweiten Tür. Dahinter
   beginnt ohne Flur gleich der große Wohnraum in der Hausmitte, hinten
   geht er offen in die Küche über. Alle übrigen Zimmer liegen ringsherum
   und haben ihre Tür zum Wohnraum. Brennt es in der Mitte, führt jeder
   Weg am Feuer vorbei.
   Aufbau der Felder: siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.efh3 = {
  key: 'efh3',
  name: 'Einfamilienhaus am Birkenring',
  adresse: 'Birkenring 23',
  stich: 'F2Y – Wohnhausbrand, Personen vermisst',
  info: brandraum => ({
    wohn: ['Feuerschein im Wohnzimmer', 'Rauchmelder ausgelöst', 'Nachbar hört Hilferufe'],
    kueche: ['Rauch aus dem Küchenfenster', 'Rauchmelder ausgelöst', 'Nachbar hört Hilferufe'],
    hwr: ['Rauch aus dem Hauswirtschaftsraum', 'Rauchmelder ausgelöst', 'Brandgeruch in der Nachbarschaft'],
    buero: ['Rauch aus dem Arbeitszimmer', 'Feuerschein neben dem Eingang', 'Rauchmelder ausgelöst'],
    schlaf: ['Rauch aus dem Schlafzimmerfenster', 'Rauchmelder ausgelöst', 'Nachbar hört Hilferufe']
  })[brandraum],
  plan: [
    "WWAWWWWAWWAWWW",
    "W...W....W...W",
    "W...W....W...W",
    "B...W....W...B",
    "W...o....o...W",
    "W...W....W...W",
    "W...W....WWWWW",
    "WWWWW....W...W",
    "W...W....o...W",
    "W...o....W...B",
    "B...W....W...W",
    "W...WWoWoWWWWW",
    "WWWWW..W.....W",
    "W...o..W.....B",
    "W...W..W.....W",
    "WWAWWWHWWWAWWW"
  ],
  raum: [
    "              ",
    " sss kkkk ccc ",
    " sss kkkk ccc ",
    " sss kkkk ccc ",
    " sss kkkk ccc ",
    " sss wwww ccc ",
    " sss wwww     ",
    "     wwww hhh ",
    " bbb wwww hhh ",
    " bbb wwww hhh ",
    " bbb wwww hhh ",
    " bbb          ",
    "     vv aaaaa ",
    " ggg vv aaaaa ",
    " ggg vv aaaaa ",
    "              "
  ],
  rooms: {
    v: ['windfang', 'Windfang', 'im Windfang', 'zum Windfang', 'terrakotta'],
    g: ['gaestewc', 'Gästetoilette', 'in der Gästetoilette', 'zur Gästetoilette', 'bad'],
    w: ['wohn', 'Wohnzimmer', 'im Wohnzimmer', 'zum Wohnzimmer', 'holz'],
    k: ['kueche', 'offene Küche', 'in der offenen Küche', 'zur offenen Küche', 'kueche'],
    s: ['schlaf', 'Schlafzimmer', 'im Schlafzimmer', 'zum Schlafzimmer', 'holz'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz'],
    b: ['bad', 'Bad', 'im Bad', 'zum Bad', 'bad'],
    h: ['hwr', 'Hauswirtschaftsraum', 'im Hauswirtschaftsraum', 'zum Hauswirtschaftsraum', 'flur'],
    a: ['buero', 'Arbeitszimmer', 'im Arbeitszimmer', 'zum Arbeitszimmer', 'holz']
  },
  boden: [
    [6, 7, 8, 9, 'teppichblau'],
    [11, 2, 11, 4, 'teppich']
  ],
  flure: ['windfang'],
  // Schlafzimmer, Kinderzimmer, Bad und Hauswirtschaftsraum starten mit geschlossener, massiver Tür: Sie liegen direkt am Wohnraum
  zu: [
    [4, 4],
    [9, 4],
    [4, 9],
    [9, 8]
  ],
  massivtuer: [
    [4, 4],
    [9, 4],
    [4, 9],
    [9, 8]
  ],
  moebel: [
    // Schlafzimmer
    ['doppelbett', 1, 1],
    ['nachttisch', 3, 1],
    ['schrankrechts', 3, 5],
    ['kommode', 1, 6],
    // Offene Küche: Die Theke steht an der Wand, sonst wickelt sich der Schlauch um sie herum
    ['kuehlschrank', 5, 1],
    ['herd', 6, 1],
    ['spuele', 7, 1],
    ['arbeitsplatte', 8, 1],
    ['kuechentheke', 7, 3],
    // Kinderzimmer
    ['schranklinks', 10, 1],
    ['bettrechts', 11, 1],
    ['schreibtisch', 11, 5],
    ['spielkiste', 10, 5],
    // Wohnzimmer
    ['esstisch', 5, 5],
    ['kaminofen', 8, 6],
    ['sessel', 5, 7],
    ['sofa', 7, 7],
    ['couchtisch', 7, 8],
    ['pflanze', 5, 10],
    // Bad
    ['wanne', 1, 8],
    ['wc', 1, 11],
    ['waschbecken', 3, 11],
    // Hauswirtschaftsraum
    ['waschmaschine', 11, 7],
    ['trockner', 12, 7],
    ['heizkessel', 10, 10],
    ['waeschestaender', 12, 10],
    // Gästetoilette
    ['wc', 1, 13],
    ['waschbecken', 1, 14],
    // Windfang
    ['garderobe', 5, 12],
    ['schuhbank', 5, 14],
    ['fussmatte', 6, 14],
    // Arbeitszimmer
    ['regal', 9, 12],
    ['computertisch', 11, 12],
    ['stuhl', 11, 13],
    ['aktenschrank', 8, 14],
    ['pflanze', 9, 14]
  ],
  truck: 4,
  luefter: [7, 16],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[8, 17], [9, 17]],
  schlauchtrupp: [[8, 16], [9, 16]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 16],
  start: [
    [6, 16],
    [6, 17]
  ],
  feuer: [
    // Kaminofen, Sofa
    ['wohn', [[8, 6]], .15],
    ['wohn', [[7, 7], [8, 7]], .1],
    // Herd
    ['kueche', [[6, 1]], .2],
    // Trockner
    ['hwr', [[12, 7]], .2],
    // Computer
    ['buero', [[11, 12], [12, 12]], .2],
    // Nachttischlampe
    ['schlaf', [[3, 1]], .15]
  ],
  // Küche und Wohnzimmer sind ein offener Raum: Brennt es in einem davon, liegt im anderen niemand
  personen: [
    {k: 'adult', at: brandraum => brandraum === 'wohn' || brandraum === 'kueche'
      ? [[1, 3], [1, 5], [1, 10], [12, 4], [12, 9], [11, 14]]
      : [[2, 4], [2, 10], [11, 9], [6, 3], [6, 9], [10, 13]]},
    {k: 'child', n: 'Kind'},
    {k: 'senior', at: brandraum => brandraum === 'wohn' || brandraum === 'kueche'
      ? [[2, 14], [12, 14], [2, 10], [11, 10]]
      : [[2, 13], [9, 13], [1, 10], [5, 6]], schwer: true}
  ],
  katze: ['kueche', 'wohn', 'bad', 'schlaf', 'kind', 'hwr', 'buero'],
  nb: (brandraum, mitKind) => mitKind
    ? '„Die Rollläden waren vorhin noch unten, die sind bestimmt alle zu Hause! Die Kleine verkriecht sich immer, wenn es laut wird.“'
    : '„Die Rollläden waren vorhin noch unten, da ist bestimmt jemand zu Hause! Die Kleine übernachtet heute zum Glück bei einer Freundin.“',
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Und die schwarze Katze ${name} ist auch noch drin!`
};
