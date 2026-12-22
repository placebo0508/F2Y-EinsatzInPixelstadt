/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/parkhaus.js
   ---------------------------------------------------------------------
   Einsatz „Tiefgarage“: ein geschlossenes Parkdeck als Rundkurs. Die
   Fahrgasse führt vom Rolltor (unten) um einen Betonkern mit Treppenraum
   und Kassenraum herum, außen stehen die Autos. Unten rechts der
   Technikraum. Der hintere und der vordere Teil des Decks sind zwei
   Räume ohne Wand dazwischen: So können im jeweils anderen Teil noch
   Personen liegen. Die Lüftungsöffnungen des Decks stehen immer offen.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.parkhaus = {
  key: 'parkhaus',
  name: 'Tiefgarage am Marktplatz',
  adresse: 'Marktplatz 2',
  stich: 'F3Y – Brand Tiefgarage, Pkw brennt, Personen vermisst',
  info: brandraum => brandraum === 'deckhinten' || brandraum === 'deckvorn'
    ? ['Schwarzer Rauch aus der Einfahrt', 'Pkw brennt auf dem Parkdeck', 'Knallgeräusche aus der Garage', 'Brandmeldeanlage ausgelöst', 'Autofahrer nicht erreichbar']
    : ['Rauch aus der Einfahrt', 'Strom in der Garage ausgefallen', 'Brandmeldeanlage ausgelöst', 'Brandgeruch im Treppenhaus', 'Autofahrer nicht erreichbar'],
  plan: [
    "WWWWWWWWAWWWWW",
    "W............W",
    "W............W",
    "W............W",
    "B............B",
    "W............W",
    "W....WWWWWW..W",
    "W....W....W..W",
    "W....W....s..W",
    "W....WWWWWW..B",
    "W....k....W..W",
    "W....W....W..W",
    "W....WWWWWW..W",
    "B............W",
    "W........WtWWW",
    "W........W...B",
    "W........W...W",
    "WWWWRRRWWWWWWW"
  ],
  raum: [
    "              ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhh      hh ",
    " hhhh tttt hh ",
    " hhhh tttt hh ",
    " vvvv      vv ",
    " vvvv kkkk vv ",
    " vvvv kkkk vv ",
    " vvvv      vv ",
    " vvvvvvvvvvvv ",
    " vvvvvvvv     ",
    " vvvvvvvv eee ",
    " vvvvvvvv eee ",
    "              "
  ],
  rooms: {
    h: ['deckhinten', 'hinteres Parkdeck', 'auf dem hinteren Parkdeck', 'zum hinteren Parkdeck', 'parkdeck'],
    v: ['deckvorn', 'vorderes Parkdeck', 'auf dem vorderen Parkdeck', 'zum vorderen Parkdeck', 'parkdeck'],
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum'],
    k: ['kasse', 'Kassenraum', 'im Kassenraum', 'zum Kassenraum', 'buero'],
    e: ['technik', 'Technikraum', 'im Technikraum', 'zum Technikraum', 'beton']
  },
  // Weiße Stellplatzlinien, Pfeile der Fahrgasse (im Uhrzeigersinn), Stufen im Treppenraum
  boden: [
    [1, 1, 1, 3, 'stellplatzl'],
    [2, 1, 2, 3, 'stellplatzr'],
    [3, 1, 3, 3, 'stellplatzl'],
    [4, 1, 4, 3, 'stellplatzr'],
    [6, 1, 6, 3, 'stellplatzl'],
    [7, 1, 7, 3, 'stellplatzr'],
    [8, 1, 8, 3, 'stellplatzl'],
    [9, 1, 9, 3, 'stellplatzr'],
    [11, 1, 11, 3, 'stellplatzl'],
    [12, 1, 12, 3, 'stellplatzr'],
    [2, 6, 2, 11, 'stellplatzr'],
    [1, 14, 1, 16, 'stellplatzl'],
    [2, 14, 2, 16, 'stellplatzr'],
    [7, 14, 7, 16, 'stellplatzl'],
    [8, 14, 8, 16, 'stellplatzr'],
    [4, 15, 4, 15, 'pfeilhoch'],
    [4, 11, 4, 11, 'pfeilhoch'],
    [4, 7, 4, 7, 'pfeilhoch'],
    [6, 5, 6, 5, 'pfeilrechts'],
    [9, 5, 9, 5, 'pfeilrechts'],
    [11, 7, 11, 7, 'pfeilrunter'],
    [11, 11, 11, 11, 'pfeilrunter'],
    [6, 7, 6, 8, 'treppe']
  ],
  flure: ['treppenraum'],
  // Der Treppenraum hat eine Brandschutztür (T30): rauchdicht, schließt selbst
  brandschutz: [
    [10, 8]
  ],
  // Die Tür zum Kassenraum ist zu Beginn geschlossen
  zu: [
    [5, 10]
  ],
  // Lüftungsöffnungen in der Außenwand: immer offen
  fensterOffen: [
    [8, 0],
    [0, 4],
    [13, 4],
    [13, 9],
    [0, 13]
  ],
  moebel: [
    // hintere Stellplatzreihe, der Platz unter dem Fenster ist frei
    ['auto2', 1, 1],
    ['auto5', 3, 1],
    ['pfeiler', 5, 1],
    ['auto4', 6, 1],
    ['pfeiler', 10, 1],
    ['auto', 11, 1],
    // Längsparker links
    ['auto3', 1, 6],
    ['auto7', 1, 9],
    ['pfeiler', 1, 12],
    // neben der Einfahrt
    ['auto6', 1, 14],
    ['auto8', 7, 14],
    // rechte Fahrgasse
    ['motorrad', 12, 6],
    // Kassenraum
    ['kassenautomat', 6, 11],
    ['schreibtisch', 8, 11],
    // Technikraum
    ['lueftungsanlage', 10, 16],
    ['schaltschrank', 12, 16]
  ],
  truck: 2,
  luefter: [5, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[7, 19], [8, 19]],
  schlauchtrupp: [[7, 18], [8, 18]],
  // Verteiler direkt vor der Einfahrt: hier beginnt der Schlauch des Trupps
  vert: [4, 18],
  start: [
    [4, 18],
    [4, 19]
  ],
  feuer: [
    // hinten: gelbes und weißes Auto, rotes Auto, silbernes Auto
    ['deckhinten', [[3, 2], [4, 2]], .2],
    ['deckhinten', [[11, 2], [12, 2]], .2],
    ['deckhinten', [[1, 7], [2, 7]], .1],
    // vorn: schwarzes Auto, dunkelblaues Auto neben der Einfahrt
    ['deckvorn', [[1, 10], [2, 10]], .15],
    ['deckvorn', [[7, 15], [8, 15]], .15],
    // Technikraum, Kassenraum
    ['technik', [[11, 16], [12, 16]], .1],
    ['kasse', [[8, 11], [9, 11]], .1]
  ],
  // Brennt es vorn, dringt der Rauch schnell in den Kassenraum: Dann ist der Parkwächter manchmal woanders
  personen: [
    {k: 'adult', look: 'nachbar', n: 'Autofahrerin', at: [[8, 2], [9, 1], [12, 11], [2, 12]], wach: .3},
    {k: 'adult', look: 'azubi', n: 'Parkwächter', at: brandraum => brandraum === 'kasse' ? [[12, 15], [7, 8], [11, 5]] : brandraum === 'deckvorn' ? [[9, 10], [8, 10], [12, 15], [7, 8]] : [[9, 10], [7, 11], [8, 10]], wach: .5},
    {k: 'adult', look: 'gast', n: 'Autofahrer', at: [[8, 7], [9, 7], [10, 15], [11, 15]], wach: .4, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Zahl der Vermissten und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand in einer Tiefgarage, vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}. ${einsatz.persons.length > 2 ? 'Der Parkwächter und zwei Autofahrer' : 'Der Parkwächter und eine Autofahrerin'} werden vermisst.${wach ? ' Aus der Garage sind Hilferufe zu hören.' : ''}`,
  zugang: 'über die Einfahrt',
  nbName: 'Autofahrer',
  katze: ['kasse', 'technik'],
  nb: brandraum => brandraum === 'kasse'
    ? '„Aus dem Kassenraum kam plötzlich Rauch. Der Parkwächter war gerade auf seinem Rundgang, und meine Frau wollte zu unserem Auto!“'
    : '„Der Parkwächter sitzt meistens in seinem Kassenraum in der Mitte. Und meine Frau wollte nur schnell die Einkäufe ins Auto bringen!“',
  // Satz, den der Autofahrer anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Die schwarze Garagenkatze ${name} habe ich auch noch gesehen!`
};
