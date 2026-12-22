/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/keller2.js
   ---------------------------------------------------------------------
   Einsatz „Kellerparty“: verwinkelter Altbaukeller. Der Gang beginnt an
   der Kelleraußentreppe (H unten), knickt nach links, dann nach oben und
   noch einmal nach rechts ab. Alle Räume gehen von diesem einen Gang ab:
   Partykeller und Fahrradkeller vorn, Verschläge und Waschküche in der
   Mitte, Heizung, Abstellkammer und Vorratskeller hinten.
   Felder wie in einsaetze/efh.js beschrieben.
   ===================================================================== */
LEVELS.keller2 = {
  key: 'keller2',
  // Rauch staut sich im Keller: startet eine Stufe dichter und zieht nur jede zweite Runde ab
  zaeh: true,
  name: 'Partykeller in der Rosengasse',
  adresse: 'Rosengasse 6',
  stich: 'F2Y – Kellerbrand Altbau, Feiernde vermisst',
  info: ['Rauch aus Kellerfenster', 'Laute Musik, dann Hilferufe', 'Partygäste stehen auf der Straße', 'Keller sehr verwinkelt', 'Brandgeruch im ganzen Haus'],
  plan: [
    "WWWAWWWWWWWAWW",
    "W.....W..W...W",
    "W.....a..v...W",
    "WWWWWWW..W...W",
    "W...W....W...W",
    "W...h....W...W",
    "B...W..WWWWWWW",
    "W...W..W.....W",
    "WWWWW..w.....B",
    "W...W..W.....W",
    "W...W..WWWWWWW",
    "W...l.....W..W",
    "B...W.....W..W",
    "WWWWWWWW..f..W",
    "W......W..W..W",
    "B......p..W..W",
    "W......W..W..B",
    "WWWWWWWWHHWWWW"
  ],
  raum: [
    "              ",
    " aaaaa gg vvv ",
    " aaaaa gg vvv ",
    "       gg vvv ",
    " hhh gggg vvv ",
    " hhh gggg vvv ",
    " hhh gg       ",
    " hhh gg wwwww ",
    "     gg wwwww ",
    " lll gg wwwww ",
    " lll gg       ",
    " lll ggggg ff ",
    " lll ggggg ff ",
    "        gg ff ",
    " pppppp gg ff ",
    " pppppp gg ff ",
    " pppppp gg ff ",
    "              "
  ],
  rooms: {
    g: ['gang', 'Kellergang', 'im Kellergang', 'zum Kellergang', 'beton'],
    p: ['party', 'Partykeller', 'im Partykeller', 'zum Partykeller', 'dielen'],
    f: ['fahrrad', 'Fahrradkeller', 'im Fahrradkeller', 'zum Fahrradkeller', 'beton'],
    l: ['verschlaege', 'Verschläge', 'in den Verschlägen', 'zu den Verschlägen', 'beton'],
    w: ['wasch', 'Waschküche', 'in der Waschküche', 'zur Waschküche', 'gastro'],
    h: ['heizung', 'Heizungsraum', 'im Heizungsraum', 'zum Heizungsraum', 'beton'],
    a: ['abstell', 'Abstellkammer', 'in der Abstellkammer', 'zur Abstellkammer', 'beton'],
    v: ['vorrat', 'Vorratskeller', 'im Vorratskeller', 'zum Vorratskeller', 'linoleum']
  },
  boden: [
    [3, 15, 5, 15, 'teppich']
  ],
  flure: ['gang'],
  moebel: [
    // Partykeller
    ['bartheke', 1, 14],
    ['musikanlage', 6, 14],
    ['sofa', 1, 16],
    ['kicker', 4, 16],
    // Fahrradkeller
    ['fahrrad', 11, 11],
    ['reifen', 12, 14],
    ['kartons', 11, 16],
    // Verschläge
    ['verschlag', 1, 9],
    ['verschlag', 2, 9],
    ['verschlag', 3, 9],
    ['verschlag', 1, 10],
    ['sperrmuell', 3, 12],
    // Waschküche
    ['waschmaschine', 8, 7],
    ['waschmaschine', 9, 7],
    ['trockner', 10, 7],
    ['waschbecken', 12, 7],
    ['waeschestaender', 10, 9],
    // Heizungsraum
    ['oeltank', 1, 4],
    ['heizkessel', 1, 7],
    ['werkzeugwagen', 3, 7],
    // Abstellkammer
    ['werkbank', 1, 1],
    ['sperrmuell', 4, 1],
    ['kartons', 1, 2],
    // Vorratskeller
    ['weinregal', 11, 5],
    ['vorratsregal', 11, 3],
    ['gefriertruhe', 11, 1],
    // Kellergang
    ['kartons', 8, 1],
    ['sperrmuell', 8, 4]
  ],
  truck: 5,
  luefter: [9, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[10, 19], [11, 19]],
  schlauchtrupp: [[10, 18], [11, 18]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [8, 18],
  start: [
    [8, 18],
    [8, 19]
  ],
  feuer: [
    ['party', [[6, 14], [5, 14]], .2],
    ['party', [[1, 16], [2, 16]], .15],
    ['wasch', [[10, 7], [9, 7]], .2],
    ['verschlaege', [[1, 9], [2, 9]], .2],
    ['heizung', [[1, 7], [2, 7]], .1],
    ['abstell', [[1, 1], [2, 1]], .15]
  ],
  personen: [
    {k: 'adult', look: 'gast', n: 'Partygast', at: [[11, 9], [12, 9], [2, 11], [1, 12], [5, 1], [10, 4]], wach: .4},
    {k: 'adult', look: 'gast2', n: 'Gastgeber', at: [[10, 1], [10, 2], [2, 6], [11, 13], [3, 2]], wach: .5},
    {k: 'adult', look: 'nachbar', n: 'Hausbewohner', at: [[11, 8], [8, 9], [12, 15], [2, 5], [4, 14]], wach: .4, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Zahl der Vermissten, Brandraum und – falls jemand wach ist – Hilferufe in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Kellerbrand in einem Altbau während einer Feier. ${einsatz.persons.length > 2 ? 'Der Gastgeber, ein Partygast und ein Hausbewohner' : 'Der Gastgeber und ein Partygast'} werden im Keller vermisst. Brand vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}.${wach ? ' Aus dem Keller sind Hilferufe zu hören.' : ''} Der Gang ist verwinkelt.`,
  zugang: 'über die Kelleraußentreppe',
  nbName: 'Partygast',
  katze: ['wasch', 'abstell', 'vorrat'],
  nb: '„Wir sind alle raus, als der Rauch kam. Aber zwei waren nicht im Partykeller, die wollten Getränke holen und haben sich da unten bestimmt verlaufen!“',
  // Satz, den der Partygast anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Und die schwarze Katze ${name} ist vor der Musik in den hinteren Keller geflüchtet!`
};
