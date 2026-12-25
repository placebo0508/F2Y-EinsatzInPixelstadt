/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/mfh.js
   ---------------------------------------------------------------------
   Einsatz „Mehrfamilienhaus“: Wohnungsbrand im 2. Obergeschoss.
   Rechts der schmale Treppenraum (Zugang H unten = Treppe hinunter zur
   Haustür, dort steht der Lüfter), oben die Tür zur Nachbarwohnung,
   links die Wohnungstür zur Brandwohnung. Vom Wohnungsflur gehen oben
   Bad und Wohnzimmer, unten Schlafzimmer, Küche und Kinderzimmer ab.
   Die Wohnungstür beginnt geschlossen – wer sie zu hält (oder den
   Rauchvorhang setzt), hält den Treppenraum rauchfrei; dann kann sich
   der Nachbar selbst retten.
   Felder wie in einsaetze/efh.js beschrieben, zusätzlich:
   zu      Innentüren, die immer geschlossen beginnen: [[x, y]]
   ===================================================================== */
LEVELS.mfh = {
  key: 'mfh',
  name: 'Mehrfamilienhaus in der Kastanienallee',
  adresse: 'Kastanienallee 28',
  stich: 'F2Y – Wohnungsbrand 2. OG, Personen vermisst',
  info: (brandraum, mitKind) => ['Rauch aus Fenster 2. OG', 'Rauchmelder im Treppenraum', mitKind ? 'Kind ruft am Fenster' : 'Frau ruft am Fenster', 'Nachbarn auf der Straße', 'Brandgeruch im Treppenhaus'],
  plan: [
    "WAWWWAWWAWWAWW",
    "W..W......W..W",
    "W..W......W..B",
    "W..W......W..W",
    "W..W......WWnW",
    "WWbWWWWwWWW..W",
    "W.........W..B",
    "W.........e..W",
    "WWWsWkWWcWW..W",
    "W...W..W..W..W",
    "B...W..W..W..B",
    "W...W..W..W..W",
    "WWAWWWAWWAWHHW"
  ],
  raum: [
    "              ",
    " bb wwwwww nn ",
    " bb wwwwww nn ",
    " bb wwwwww nn ",
    " bb wwwwww    ",
    "           tt ",
    " fffffffff tt ",
    " fffffffff tt ",
    "           tt ",
    " sss kk cc tt ",
    " sss kk cc tt ",
    " sss kk cc tt ",
    "              "
  ],
  rooms: {
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum'],
    n: ['nachbar', 'Nachbarwohnung', 'in der Nachbarwohnung', 'zur Nachbarwohnung', 'holz'],
    f: ['flur', 'Wohnungsflur', 'im Wohnungsflur', 'zum Wohnungsflur', 'flur'],
    w: ['wohn', 'Wohnzimmer', 'im Wohnzimmer', 'zum Wohnzimmer', 'holz'],
    k: ['kueche', 'Küche', 'in der Küche', 'zur Küche', 'kueche'],
    b: ['bad', 'Bad', 'im Bad', 'zum Bad', 'bad'],
    s: ['schlaf', 'Schlafzimmer', 'im Schlafzimmer', 'zum Schlafzimmer', 'holz'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz']
  },
  boden: [
    // Treppe hinunter zur Haustür
    [11, 10, 12, 11, 'treppe'],
    // Läufer im Wohnungsflur, Teppich in der Sitzecke
    [2, 7, 7, 7, 'laeufer'],
    [7, 2, 9, 3, 'teppich']
  ],
  flure: ['flur', 'treppenraum'],
  // Wohnungstür, Tür der Nachbarwohnung sowie Schlaf- und Kinderzimmer
  // beginnen geschlossen
  zu: [
    [10, 7],
    [12, 4],
    [3, 8],
    [8, 8]
  ],
  // Wohnungstüren (Brandwohnung und Nachbarwohnung): dichter und feuerfester als Zimmertüren
  wohnungstuer: [
    [10, 7],
    [12, 4]
  ],
  moebel: [
    // Bad (Fenster oben)
    ['wanne', 1, 1],
    ['wc', 1, 3],
    ['waschbecken', 1, 4],
    // Wohnzimmer: Essecke links, Bücherregal oben, Sitzecke rechts
    ['bank', 4, 1],
    ['esstisch', 4, 2],
    ['stuhl', 4, 3],
    ['stuhl', 5, 3],
    ['regal', 6, 1],
    ['pflanze', 4, 4],
    ['tv', 8, 1],
    ['couchtisch', 8, 2],
    ['sessel', 9, 2],
    ['sofa', 8, 3],
    // Wohnungsflur
    ['kommode', 1, 6],
    ['garderobe', 9, 6],
    // Schlafzimmer
    ['nachttisch', 1, 9],
    ['doppelbettlinks', 1, 10],
    ['kommode', 3, 11],
    // Küche (Küchenzeile an der Wand)
    ['kuehlschrank', 6, 9],
    ['herd', 6, 10],
    ['spuele', 6, 11],
    ['arbeitsplatte', 5, 11],
    // Kinderzimmer
    ['bettrechts', 8, 11],
    ['spielkiste', 9, 9],
    // Treppenraum
    ['schuhregal', 11, 5],
    ['fussmatte', 11, 6],
    // Nachbarwohnung (Diele)
    ['kommode', 11, 1],
    ['garderobe', 12, 1],
    ['sessel', 11, 3]
  ],
  truck: 5,
  luefter: [12, 14],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 14], [10, 14]],
  schlauchtrupp: [[10, 13], [9, 13]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [11, 13],
  start: [
    [11, 13],
    [11, 14]
  ],
  feuer: [
    ['wohn', [[8, 3], [9, 3]], .25],
    ['kueche', [[6, 10]], .35],
    ['wohn', [[8, 1]], .1],
    ['schlaf', [[1, 10]], .15],
    ['kind', [[8, 11], [9, 11]], .15]
  ],
  personen: [
    {k: 'child', n: 'Kind'},
    // Mutter: meist ansprechbar und nah am Wohnungsflur (Einsatz war für den Trupp sonst deutlich schwerer als die anderen)
    {k: 'adult', n: 'Mutter', at: [[9, 4], [6, 3], [5, 6], [8, 6], [5, 10], [8, 10], [5, 4]], wach: .85},
    {k: 'adult', look: 'nachbar', n: 'Nachbar', at: [[12, 8], [11, 9], [12, 6]], wach: .8, flieht: true},
    {k: 'senior', n: 'Großmutter', at: [[8, 7], [6, 6], [6, 7], [9, 4]], wach: 0, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Sucht Nachbar, Mutter und Großmutter unter den Personen und setzt die passenden Sätze zusammen.
  lage: (einsatz, wach) => {
    const nachbar = einsatz.persons.find(person => person.look === 'nachbar'),
      mutter = einsatz.persons.find(person => person.n === 'Mutter'),
      mitGrossmutter = einsatz.persons.some(person => person.k === 'senior'),
      mitKind = einsatz.persons.some(person => person.k === 'child');

    return `Lagemeldung: Wohnungsbrand im 2. OG, Brand vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}. Vermisst: ${mitKind ? 'ein Kind und die Mutter' : 'eine Bewohnerin'}${mitGrossmutter ? `, außerdem ${mitKind ? 'die Großmutter' : 'ihre Mutter'}` : ''}.` +
      (mutter && mutter.awake ? ` ${mitKind ? 'Die Mutter' : 'Die Bewohnerin'} hat über Notruf angerufen und ist noch ansprechbar.` : '') +
      (nachbar ? ` Ein Nachbar ist noch ${RAUM_NAME_IN[MAP[nachbar.i].room]}.` : '')
  },
  zugang: 'über den Treppenraum',
  geschoss: '2. OG',
  nbName: 'Nachbarin aus dem 1. OG',
  katze: ['kueche', 'wohn', 'bad', 'schlaf', 'kind'],
  nb: (brandraum, mitKind) => `„${mitKind ? 'Die Kleine aus dem zweiten Stock versteckt sich immer, wenn es laut wird.' : 'Die Kleine aus dem zweiten Stock ist noch im Hort, aber die Mutter ist oben!'} Und Herr Yilmaz von gegenüber war eben noch im Treppenhaus!“`,
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Die Familie hat eine schwarze Katze, ${name} – die ist bestimmt noch in der Wohnung!`
};
