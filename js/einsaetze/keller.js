/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/keller.js
   ---------------------------------------------------------------------
   Einsatz „Kellerbrand“ im Mehrfamilienhaus. Langer, verrauchter
   Kellergang mit Holzverschlägen, Heizungsraum und Waschküche.
   Angriffsweg über die Kelleraußentreppe (H unten); oben führt eine
   Brandschutztür zum Treppenraum des Hauses – die soll zu bleiben (zu).
   Felder wie in einsaetze/efh.js beschrieben, zusätzlich:
   zu      Innentüren, die immer geschlossen beginnen: [[x, y]]
   ===================================================================== */
LEVELS.keller = {
  key: 'keller',
  // Rauch staut sich im Keller: startet eine Stufe dichter und zieht nur jede zweite Runde ab
  zaeh: true,
  name: 'Mietshauskeller am Mühlweg',
  adresse: 'Mühlweg 31',
  stich: 'F2Y – Kellerbrand Mehrfamilienhaus, Person vermisst',
  info: ['Rauch aus Kellerfenster', 'Rauch im Treppenraum', 'Hausmeister vor Ort', 'Bewohner nicht aus dem Keller zurück', 'Brandgeruch im ganzen Haus'],
  plan: [
    "WWAWWWWWWWWWWW",
    "W....W..W....W",
    "W....W..W....W",
    "W....WtWW....B",
    "W....W..h....W",
    "W....a..W....W",
    "W....W..W....W",
    "WWWWWW..WWWWWW",
    "W....W..W....W",
    "W....W..W....B",
    "B....b..w....W",
    "W....W..W....W",
    "W....W..WWWWWW",
    "W....W..o....W",
    "W....W..W....W",
    "WWWWWWHHWWWWWW"
  ],
  raum: [
    "              ",
    " nnnn tt hhhh ",
    " nnnn tt hhhh ",
    " nnnn    hhhh ",
    " nnnn gg hhhh ",
    " nnnn gg hhhh ",
    " nnnn gg hhhh ",
    "      gg      ",
    " ssss gg wwww ",
    " ssss gg wwww ",
    " ssss gg wwww ",
    " ssss gg wwww ",
    " ssss gg      ",
    " ssss gg aaaa ",
    " ssss gg aaaa ",
    "              "
  ],
  rooms: {
    g: ['gang', 'Kellergang', 'im Kellergang', 'zum Kellergang', 'beton'],
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum'],
    n: ['abteil1', 'hintere Verschläge', 'in den hinteren Verschlägen', 'zu den hinteren Verschlägen', 'beton'],
    s: ['abteil2', 'vordere Verschläge', 'in den vorderen Verschlägen', 'zu den vorderen Verschlägen', 'beton'],
    a: ['abteil3', 'Abstellraum', 'im Abstellraum', 'zum Abstellraum', 'beton'],
    h: ['heizung', 'Heizungsraum', 'im Heizungsraum', 'zum Heizungsraum', 'beton'],
    w: ['wasch', 'Waschküche', 'in der Waschküche', 'zur Waschküche', 'beton']
  },
  // Stufen nach oben im Treppenraum
  boden: [
    [6, 1, 7, 1, 'treppe']
  ],
  flure: ['gang', 'treppenraum'],
  // Tür Kellergang → Treppenraum beginnt immer geschlossen
  zu: [
    [6, 3]
  ],
  // Kellertür zum Treppenraum ist eine Brandschutztür (T30, rauchdicht, schließt selbst)
  brandschutz: [
    [6, 3]
  ],
  moebel: [
    // hintere Verschläge
    ['verschlag', 1, 1],
    ['verschlag', 3, 1],
    ['verschlag', 4, 1],
    ['verschlag', 1, 2],
    ['verschlag', 1, 3],
    ['kartons', 3, 3],
    ['fahrrad', 1, 5],
    ['kartons', 1, 6],
    ['verschlag', 4, 6],
    // vordere Verschläge
    ['verschlag', 1, 8],
    ['verschlag', 2, 8],
    ['verschlag', 3, 8],
    ['verschlag', 4, 8],
    ['fahrrad', 2, 11],
    ['verschlag', 1, 12],
    ['verschlag', 1, 13],
    ['verschlag', 4, 13],
    ['verschlag', 1, 14],
    ['kartons', 2, 14],
    ['verschlag', 4, 14],
    // Heizungsraum
    ['oeltank', 9, 1],
    ['oeltank', 11, 1],
    ['heizkessel', 12, 5],
    ['kartons', 9, 6],
    ['kartons', 10, 6],
    // Waschküche
    ['waschmaschine', 9, 8],
    ['waschmaschine', 10, 8],
    ['trockner', 11, 8],
    ['waschbecken', 12, 8],
    ['waeschestaender', 11, 10],
    ['waeschestaender', 12, 11],
    // Abstellraum
    ['kartons', 12, 13],
    ['verschlag', 10, 14],
    ['verschlag', 11, 14],
    ['verschlag', 12, 14],
    // Kellergang
    ['kartons', 7, 8]
  ],
  truck: 5,
  luefter: [7, 17],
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
    ['abteil2', [[1, 13], [1, 14], [2, 13], [1, 12]], .3],
    ['abteil1', [[1, 2], [1, 3], [2, 3], [1, 1]], .2],
    ['wasch', [[11, 8], [10, 8], [11, 9], [9, 8]], .25],
    ['heizung', [[12, 5], [11, 5], [12, 4], [11, 4]], .15],
    ['abteil3', [[11, 14], [12, 14], [11, 13], [10, 14]], .1]
  ],
  personen: [{
    k: 'adult',
    look: 'nachbar',
    n: 'Bewohner',
    at: [[10, 9], [12, 10], [2, 2], [3, 4], [2, 6], [10, 3], [12, 3], [10, 5]],
    wach: .4
  }, {
    k: 'adult',
    look: 'gast',
    n: 'Bewohnerin',
    at: [[4, 9], [2, 12], [3, 10], [12, 9], [9, 10], [4, 4], [11, 4]],
    wach: .5,
    schwer: true
  }],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Wählt den Satz nach Zahl der Vermissten und setzt Brandraum und – falls jemand wach ist – Hilferufe ein.
  lage: (einsatz, wach) => `Lagemeldung: Kellerbrand im Mehrfamilienhaus. ${einsatz.persons.length > 1 ? 'Zwei Bewohner sind in den Keller gegangen und nicht zurückgekommen.' : 'Ein Bewohner wollte Wäsche holen und ist nicht zurückgekommen.'} Brand vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}.${wach ? ' Aus dem Keller sind Hilferufe zu hören.' : ''} Der Kellergang ist lang und dicht verraucht.`,
  zugang: 'über die Kelleraußentreppe',
  nbName: 'Hausmeister',
  katze: ['wasch', 'abteil3'],
  nb: '„Der Herr Krause wollte nur kurz Wäsche aus dem Keller holen. Und bitte die Tür zum Treppenhaus zulassen, sonst zieht der Rauch ins ganze Haus!“',
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Seine schwarze Katze ${name} streunt oft da unten herum!`
};
