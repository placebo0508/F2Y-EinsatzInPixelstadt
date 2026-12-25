/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/mfh4.js
   ---------------------------------------------------------------------
   Einsatz „Personalwohnheim“: Brand im 1. OG des Wohnheims einer Klinik.
   Unten rechts der Treppenraum (Zugang H = Treppe hinunter zur Haustür),
   dahinter eine Brandschutztür zum breiten, L-förmigen Flur. Links liegen
   drei Einzelzimmer, rechts Gemeinschaftsküche und Waschraum, unten das
   Familienapartment mit eigenem Kinderzimmer.
   Aufbau der Felder: siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.mfh4 = {
  key: 'mfh4',
  name: 'Personalwohnheim in der Gartenstraße',
  adresse: 'Gartenstraße 40',
  stich: 'F2Y – Brand im Wohnheim 1. OG, Personen vermisst',
  info: ['Brandmeldeanlage ausgelöst', 'Rauch aus Fenster 1. OG', 'Rauch im Wohnheimflur', 'Bewohner sammeln sich im Hof', 'Mehrere Notrufe aus dem Wohnheim'],
  plan: [
    "WWWWWWAWWWAWWW",
    "W....W..W....W",
    "W....o..W....B",
    "B....W..o....W",
    "WWWWWW..W....W",
    "B....W..WWWWWW",
    "W....o..W....W",
    "W....W..o....B",
    "WWWWWW..W....W",
    "W....W..WWWWWW",
    "W....o.......B",
    "B....W.......W",
    "WWWWWWWoWWWoWW",
    "W....W....W..B",
    "W....o....W..W",
    "W....W....W..W",
    "WWAWWWWWAWWHHW"
  ],
  raum: [
    "              ",
    " aaaa ff kkkk ",
    " aaaa ff kkkk ",
    " aaaa ff kkkk ",
    "      ff kkkk ",
    " bbbb ff      ",
    " bbbb ff wwww ",
    " bbbb ff wwww ",
    "      ff wwww ",
    " cccc ff      ",
    " cccc fffffff ",
    " cccc fffffff ",
    "              ",
    " jjjj eeee tt ",
    " jjjj eeee tt ",
    " jjjj eeee tt ",
    "              "
  ],
  rooms: {
    a: ['zimmer1', 'Zimmer 1', 'in Zimmer 1', 'zu Zimmer 1', 'holz'],
    b: ['zimmer2', 'Zimmer 2', 'in Zimmer 2', 'zu Zimmer 2', 'holz'],
    c: ['zimmer3', 'Zimmer 3', 'in Zimmer 3', 'zu Zimmer 3', 'holz'],
    e: ['apartment', 'Familienapartment', 'im Familienapartment', 'zum Familienapartment', 'parkett'],
    j: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz'],
    k: ['kueche', 'Gemeinschaftsküche', 'in der Gemeinschaftsküche', 'zur Gemeinschaftsküche', 'kueche'],
    w: ['waschraum', 'Waschraum', 'im Waschraum', 'zum Waschraum', 'bad'],
    f: ['flur', 'Wohnheimflur', 'im Wohnheimflur', 'zum Wohnheimflur', 'nadelfilz'],
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum']
  },
  boden: [
    // Treppe hinunter zur Haustür
    [11, 14, 12, 15, 'treppe'],
    // Spielteppich im Kinderzimmer
    [2, 14, 3, 15, 'teppich']
  ],
  flure: ['flur', 'treppenraum'],
  // Tür des Familienapartments beginnt geschlossen, die übrigen zufällig
  zu: [
    [7, 12]
  ],
  // Zimmer- und Apartmenttüren im Wohnheim: dicht wie Wohnungstüren
  wohnungstuer: [
    [5, 2],
    [5, 6],
    [5, 10],
    [7, 12]
  ],
  // Brandschutztür zwischen Flur und Treppenraum: schließt selbst
  brandschutz: [
    [11, 12]
  ],
  moebel: [
    // Zimmer 1
    ['bett', 1, 1],
    ['schrank', 2, 1],
    ['schreibtisch', 3, 3],
    // Zimmer 2
    ['bettlinks', 1, 7],
    ['kommode', 4, 5],
    ['zimmertisch', 3, 7],
    ['sessel', 4, 7],
    // Zimmer 3
    ['bett', 1, 9],
    ['regal', 2, 9],
    ['waeschekorb', 4, 9],
    ['schreibtisch', 3, 11],
    // Gemeinschaftsküche
    ['kuehlschrank', 9, 1],
    ['spuele', 10, 1],
    ['herd', 11, 1],
    ['herd', 12, 1],
    ['tisch4', 11, 3],
    // Waschraum
    ['waschbecken', 9, 6],
    ['wckabine', 10, 6],
    ['wckabine', 11, 6],
    ['trockner', 9, 8],
    ['wanne', 11, 8],
    // Flur
    ['pflanze', 6, 1],
    ['fahrrad', 9, 11],
    ['kinderwagen', 6, 11],
    // Familienapartment
    ['kochzeile', 8, 13],
    ['doppelbettrechts', 8, 14],
    // Kinderzimmer
    ['bettlinks', 1, 13],
    ['regal', 3, 13],
    ['spielkiste', 1, 15]
  ],
  truck: 5,
  luefter: [12, 18],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 18], [10, 18]],
  schlauchtrupp: [[10, 17], [9, 17]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [11, 17],
  start: [
    [11, 17],
    [11, 18]
  ],
  feuer: [
    ['kueche', [[11, 1]], .25],
    ['zimmer1', [[3, 3], [4, 3]], .15],
    ['zimmer2', [[1, 7], [2, 7]], .15],
    ['zimmer3', [[1, 9]], .15],
    ['waschraum', [[9, 8]], .15],
    ['apartment', [[8, 13]], .15]
  ],
  personen: [
    {k: 'child', n: 'Kind'},
    {k: 'adult', n: 'Pflegerin', at: [[2, 2], [3, 6], [2, 10], [10, 4], [10, 7], [7, 14]], wach: .7},
    {k: 'adult', look: 'azubi', n: 'Pflegeschüler', at: [[7, 9], [8, 10], [4, 10], [3, 6], [9, 2]], wach: .8, flieht: true},
    {k: 'senior', n: 'Hausmeister', at: [[7, 4], [6, 8], [12, 7], [9, 4], [3, 10]], wach: 0, schwer: true}
  ],
  // Lagemeldung: gemeldet ist der Brandraum aus der Brandmeldeanlage, vermisst wird nach Zählung im Hof
  lage: einsatz => `Lagemeldung: Brand im 1. OG des Personalwohnheims, laut Brandmeldeanlage ${RAUM_NAME_IN[einsatz.fireRoom]}. Bei der Zählung im Hof fehlen ${einsatz.persons.length} Personen${einsatz.persons.some(person => person.k === 'child') ? ', darunter ein Kind' : ''}.`,
  zugang: 'über den Treppenraum',
  geschoss: '1. OG',
  nbName: 'Bewohnerin aus dem Erdgeschoss',
  katze: ['zimmer1', 'zimmer2', 'zimmer3', 'apartment', 'kind', 'kueche'],
  nb: (brandraum, mitKind) => `„Viele von uns schlafen tagsüber nach der Nachtschicht!${mitKind ? ' Und der Kleine aus dem Familienapartment spielt immer in allen Zimmern Verstecken.' : ' Die hören doch keinen Alarm!'}“`,
  // Satz, den die Bewohnerin anhängt, wenn sie die Katze erwähnt
  nbKatze: name => `Unsere schwarze Wohnheimkatze ${name} habe ich hier unten auch noch nicht gesehen!`
};
