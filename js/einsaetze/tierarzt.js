/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/tierarzt.js
   ---------------------------------------------------------------------
   Einsatz „Kleintierpraxis“: Rechts Eingang, Flur und Wartezimmer, unten
   Anmeldung und Behandlung 1. Links führt der Weg durch Behandlung 2 und
   den OP in die Station: Dort sitzen Stöpsel in der Box und Winnie im
   Zwinger. Gnöm ist ausgebüxt. Tiere (tiere.js) sind Bonus und sterben nie.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.tierarzt = {
  key: 'tierarzt',
  name: 'Kleintierpraxis Pixelstadt',
  adresse: 'Pfotenweg 3',
  stich: 'F2Y – Brand Tierarztpraxis, Personen vermisst',
  info: ['Rauch aus der Praxis', 'Rauchmelder ausgelöst', 'Hundegebell aus dem Gebäude', 'Personal steht auf der Straße', 'Brandmeldung durch Passanten'],
  plan: [
    "WWAWWAWWWWWWAWWW",
    "W...W.....W....W",
    "W...o.....W....W",
    "W...WWWWWWW....W",
    "W...W.....W....B",
    "B...W.....W....W",
    "WWoWWWWoWWWWWWoW",
    "W...W.....W..W.W",
    "B...W.....W..W.W",
    "W...WWWoWWWoWW.W",
    "W...o..........B",
    "W...W..........W",
    "WWWWWWWWWoWW...W",
    "W.....W....W...W",
    "B.....W....W...B",
    "W.....o....W...W",
    "W.....W....W...W",
    "WWWAWWWWAWWWWHWW"
  ],
  raum: [
    "                ",
    " ppp ttttt wwww ",
    " ppp ttttt wwww ",
    " ppp       wwww ",
    " ppp rrrrr wwww ",
    " ppp rrrrr wwww ",
    "                ",
    " zzz lllll cc f ",
    " zzz lllll cc f ",
    " zzz          f ",
    " zzz ffffffffff ",
    " zzz ffffffffff ",
    "            fff ",
    " eeeee aaaa fff ",
    " eeeee aaaa fff ",
    " eeeee aaaa fff ",
    " eeeee aaaa fff ",
    "                "
  ],
  rooms: {
    p: ['op', 'OP', 'im OP', 'zum OP', 'praxis'],
    t: ['station', 'Station', 'in der Station', 'zur Station', 'praxis'],
    r: ['roentgen', 'Röntgenraum', 'im Röntgenraum', 'zum Röntgenraum', 'praxis'],
    l: ['labor', 'Labor', 'im Labor', 'zum Labor', 'praxis'],
    c: ['wc', 'WC', 'im WC', 'zum WC', 'bad'],
    w: ['warten', 'Wartezimmer', 'im Wartezimmer', 'zum Wartezimmer', 'linoleum'],
    z: ['behandlung2', 'Behandlungsraum 2', 'im Behandlungsraum 2', 'zum Behandlungsraum 2', 'praxis'],
    e: ['behandlung1', 'Behandlungsraum 1', 'im Behandlungsraum 1', 'zum Behandlungsraum 1', 'praxis'],
    a: ['anmeldung', 'Anmeldung', 'in der Anmeldung', 'zur Anmeldung', 'linoleum'],
    f: ['flur', 'Flur', 'im Flur', 'zum Flur', 'linoleum']
  },
  boden: [],
  flure: ['flur'],
  moebel: [
    // OP
    ['medizinschrank', 1, 1],
    ['spuele', 3, 1],
    ['optisch', 1, 3],
    ['narkosegeraet', 1, 4],
    // Station
    ['tierboxen', 6, 1],
    ['zwinger', 8, 1],
    // Röntgen
    ['roentgengeraet', 5, 4],
    ['computertisch', 8, 4],
    // Labor
    ['labortisch', 5, 7],
    ['kuehlschrank', 9, 7],
    ['sterilisator', 9, 8],
    // WC
    ['wckabine', 12, 7],
    ['waschbecken', 12, 8],
    // Wartezimmer
    ['pflanze', 11, 1],
    ['bank', 13, 1],
    ['stuhl', 11, 3],
    ['stuhl', 11, 4],
    ['couchtisch', 13, 3],
    // Behandlung 2
    ['medizinschrank', 1, 7],
    ['behandlungstisch', 1, 9],
    ['spuele', 1, 11],
    // Behandlung 1
    ['medizinschrank', 1, 13],
    ['behandlungstisch', 2, 15],
    ['schreibtisch', 4, 13],
    ['tierwaage', 5, 16],
    // Anmeldung
    ['anmeldetresen', 8, 14],
    ['aktenschrank', 10, 16],
    // Flur
    ['futterregal', 6, 11],
    ['pflanze', 14, 16]
  ],
  truck: 5,
  luefter: [13, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darüber die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[14, 19], [15, 19]],
  schlauchtrupp: [[14, 18], [15, 18]],
  vert: [12, 18],
  start: [
    [12, 18],
    [12, 19]
  ],
  feuer: [
    // Anmeldung: Computer und Drucker · Labor: Sterilisator · Röntgen: Technik
    ['anmeldung', [[9, 14], [10, 14]], .3],
    ['labor', [[9, 8]], .25],
    ['roentgen', [[5, 4], [6, 4]], .2],
    // Behandlung 2: Wärmelampe. Versperrt den Weg zu OP und Station, deshalb nicht auf Leicht
    ['behandlung2', [[1, 9], [2, 9]], .25, 'm']
  ],
  personen: [
    {k: 'adult', look: 'tieraerztin', n: 'Tierärztin', at: [[2, 4], [3, 4], [5, 8], [6, 8], [2, 14], [3, 14]], wach: .5},
    {k: 'adult', look: 'tierhalter', n: 'Tierhalter', at: [[12, 3], [12, 4], [13, 2], [11, 7], [3, 8], [2, 8]], wach: .5}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt den Brandraum und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} der Tierarztpraxis. Die Tierärztin und ein Tierhalter werden vermisst.${wach ? ' Jemand hat über Notruf angerufen und ist noch ansprechbar.' : ''} Auch Tiere sind noch im Gebäude.`,
  zugang: 'über den Eingang',
  nbName: 'Praxismanagerin',
  // Gnöm läuft frei herum, Stöpsel und Winnie sitzen in der Station
  katze: ['warten', 'wc', 'behandlung1', 'labor', 'op'],
  katzeName: 'Gnöm',
  tiere: [
    {art: 'katze', name: 'Stöpsel', moebel: 'tierboxen'},
    {art: 'hund', name: 'Winnie', moebel: 'zwinger'}
  ],
  nb: '„Meine Chefin ist noch drin und ein Kunde auch! Stöpsel und unser Hund Winnie sind ganz hinten in der Station. Und Gnöm ist mir vorhin ausgebüxt, der kann überall sein!“'
};
