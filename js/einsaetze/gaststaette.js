/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/gaststaette.js
   ---------------------------------------------------------------------
   Einsatz „Gaststätte“: Brand in einer Dorfkneipe während des Betriebs.
   Hinter dem Haupteingang ein kleiner Flur (Windfang) mit den Toiletten,
   offen zum großen Gastraum mit Theke, Stammtisch und Tischen.
   Rechts oben die schmale Küche (Schwingtür zum Gastraum), darunter das
   Lager mit Getränkekisten und einer Propangasflasche; dort liegt der
   Hinterausgang zur Straße. Gäste retten sich selbst, solange der Weg
   frei ist (flieht). Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.gaststaette = {
  key: 'gaststaette',
  name: 'Gaststätte „8-bit Bar“',
  adresse: 'Am Spritzenhaus 1',
  stich: 'F2Y – Brand Gaststätte, mehrere Personen',
  info: ['Rauch aus Küchenfenster', 'Brandmeldeanlage ausgelöst', 'Gäste stehen auf der Straße', 'Feuerschein im Hinterhof', 'Wirtin meldet Personen im Gebäude'],
  plan: [
    "WWWAWWWWWWWAWW",
    "W........W...W",
    "W........W...B",
    "B........k...W",
    "W........W...W",
    "W........W...W",
    "W........W...W",
    "B........W...W",
    "W........WWlWW",
    "W........e...W",
    "WWWWWW..WW...W",
    "W...W....W...B",
    "W...t....W...W",
    "W...W....W...W",
    "WWWAWWHHWWWHWW"
  ],
  raum: [
    "              ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg kkk ",
    " gggggggg     ",
    " gggggggg lll ",
    "      ff  lll ",
    " www ffff lll ",
    " www ffff lll ",
    " www ffff lll ",
    "              "
  ],
  rooms: {
    g: ['gastraum', 'Gastraum', 'im Gastraum', 'zum Gastraum', 'dielen'],
    k: ['gkueche', 'Küche', 'in der Küche', 'zur Küche', 'gastro'],
    l: ['lager', 'Lager', 'im Lager', 'zum Lager', 'beton'],
    w: ['wc', 'Toiletten', 'in den Toiletten', 'zu den Toiletten', 'bad'],
    f: ['gang', 'Flur', 'im Flur', 'zum Flur', 'flur']
  },
  boden: [],
  flure: ['gang'],
  // Schwingtür Gastraum–Küche und Tür Küche–Lager sind zu Beginn geschlossen
  zu: [
    [9, 3],
    [11, 8]
  ],
  moebel: [
    // Gastraum: Stammtisch mit Eckbank, Theke mit Barhockern, Tische
    ['bank', 1, 1],
    ['tisch4', 1, 2],
    ['theke', 5, 1],
    ['pflanze', 8, 1],
    ['barhocker', 5, 2],
    ['barhocker', 6, 2],
    ['barhocker', 7, 2],
    ['stuhl', 1, 5],
    ['tisch2', 2, 5],
    ['stuhl', 3, 5],
    ['stuhl', 5, 5],
    ['stuhl', 6, 5],
    ['tisch4', 5, 6],
    ['stuhl', 5, 7],
    ['stuhl', 6, 7],
    ['stuhl', 8, 4],
    ['tisch2', 8, 5],
    ['pflanze', 8, 7],
    ['stuhl', 1, 8],
    ['tisch2', 2, 8],
    ['stuhl', 3, 8],
    ['garderobe', 1, 9],
    // Küche
    ['gastroherd', 10, 1],
    ['edelstahl', 12, 1],
    ['edelstahl', 12, 3],
    ['spuele', 12, 4],
    ['kuehlraum', 11, 5],
    // Lager: Getränkekisten, Propangasflasche am Hinterausgang
    ['kisten', 12, 9],
    ['kisten', 10, 10],
    ['kisten', 12, 10],
    ['kisten', 10, 11],
    ['kisten', 10, 12],
    ['kisten', 12, 12],
    ['kisten', 10, 13],
    ['gasflasche', 12, 13],
    // Flur und Toiletten
    ['garderobe', 8, 11],
    ['wckabine', 1, 11],
    ['wckabine', 2, 11],
    ['waschbecken', 1, 13],
    ['waschbecken', 2, 13]
  ],
  truck: 5,
  luefter: [7, 16],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[12, 16], [13, 16]],
  schlauchtrupp: [[8, 15], [9, 15]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 15],
  start: [
    [6, 15],
    [6, 16]
  ],
  feuer: [
    ['gkueche', [[10, 1]], .6],
    ['lager', [[12, 9], [10, 10]], .3],
    ['gastraum', [[5, 1], [6, 1]], .1]
  ],
  personen: [
    {k: 'adult', look: 'koch', n: 'Koch', at: [[11, 2], [10, 4], [10, 6], [11, 7], [12, 11]], wach: .5},
    {k: 'adult', look: 'gast', n: 'Gast', at: [[4, 5], [4, 7], [7, 8], [3, 3], [7, 4], [5, 13]], wach: .9, flieht: true},
    {k: 'adult', look: 'gast2', n: 'Gast', at: [[4, 2], [3, 6], [7, 5], [1, 7], [2, 9], [8, 13]], wach: .8, flieht: true},
    {k: 'adult', look: 'gast', n: 'Gast', at: [[1, 12], [2, 12], [3, 11], [3, 13]], wach: .5, flieht: true},
    {k: 'adult', look: 'gast2', n: 'Gast', at: [[4, 8], [1, 4], [6, 8], [4, 4]], wach: .3, flieht: true, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Zahl der Vermissten und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} der Gaststätte, Gäste und Personal noch im Gebäude – ${einsatz.persons.length} Personen vermisst.${wach ? ' Einige Gäste sind noch ansprechbar und versuchen, sich selbst zu retten.' : ''}`,
  zugang: 'über den Haupteingang',
  nbName: 'Wirtin',
  katze: [],
  nb: '„Im Lager am Hinterausgang steht eine Propangasflasche! Und einer der Gäste war gerade auf der Toilette.“'
};
