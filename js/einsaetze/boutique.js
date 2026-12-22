/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/boutique.js
   ---------------------------------------------------------------------
   Einsatz „Boutique“: Vorne der Verkaufsraum mit Schaufenstern, Kasse und
   Kleiderständern, rechts daneben zwei Anproben (Damen und Herren) mit je
   drei Umkleidekabinen. Hinten über einen Flur Lager, Schneiderei und Büro.
   In den Kabinen stecken nur Erwachsene; man findet sie erst beim
   Durchsuchen. Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.boutique = {
  key: 'boutique',
  name: 'Boutique „Pixie“',
  adresse: 'Marktplatz 11',
  stich: 'F2Y – Brand Modegeschäft, Personen vermisst',
  info: brandraum => brandraum === 'verkauf'
    ? ['Feuerschein im Schaufenster', 'Feuer im Laden', 'Rauch aus der Ladentür', 'Kundschaft steht auf der Straße', 'Brandmeldung durch Passanten']
    : ['Rauch aus dem hinteren Gebäudeteil', 'Rauchmelder ausgelöst', 'Brandgeruch im Laden', 'Kundschaft steht auf der Straße', 'Brandmeldung durch Passanten'],
  plan: [
    "WWWAWWWWWAWWWW",
    "W.....W......W",
    "W.....W......B",
    "B.....W......W",
    "W.....W......W",
    "WWWoWWWWoWWWWW",
    "W........W...W",
    "B........o...B",
    "WWWWWoWWWWWWWW",
    "W........W...W",
    "W........W...B",
    "W........o...W",
    "B........WWWWW",
    "W........W...W",
    "W........o...B",
    "W........W...W",
    "WWAAWHHWAWWWWW"
  ],
  raum: [
    "              ",
    " lllll ssssss ",
    " lllll ssssss ",
    " lllll ssssss ",
    " lllll ssssss ",
    "              ",
    " ffffffff bbb ",
    " ffffffff bbb ",
    "              ",
    " vvvvvvvv ddd ",
    " vvvvvvvv ddd ",
    " vvvvvvvv ddd ",
    " vvvvvvvv     ",
    " vvvvvvvv hhh ",
    " vvvvvvvv hhh ",
    " vvvvvvvv hhh ",
    "              "
  ],
  rooms: {
    v: ['verkauf', 'Verkaufsraum', 'im Verkaufsraum', 'zum Verkaufsraum', 'fischgraet'],
    d: ['anprobed', 'Damenanprobe', 'in der Damenanprobe', 'zur Damenanprobe', 'anprobe'],
    h: ['anprobeh', 'Herrenanprobe', 'in der Herrenanprobe', 'zur Herrenanprobe', 'anprobe'],
    f: ['flur', 'Flur', 'im Flur', 'zum Flur', 'flur'],
    l: ['lager', 'Lager', 'im Lager', 'zum Lager', 'beton'],
    s: ['schneiderei', 'Schneiderei', 'in der Schneiderei', 'zur Schneiderei', 'holz'],
    b: ['buero', 'Büro', 'im Büro', 'zum Büro', 'buero']
  },
  boden: [],
  flure: ['flur'],
  // Türen der Anproben und die Tür nach hinten sind zu Beginn geschlossen
  zu: [
    [9, 11],
    [9, 14],
    [5, 8]
  ],
  // Massive Türen zu beiden Anproben: Sie schützen die Kundschaft in den Kabinen länger
  massivtuer: [
    [9, 11],
    [9, 14]
  ],
  moebel: [
    // Lager
    ['teileregal', 1, 1],
    ['kartons', 4, 1],
    ['kartons', 5, 1],
    ['kleiderstaender', 4, 3],
    ['kartons', 1, 4],
    // Schneiderei
    ['naehtisch', 7, 1],
    ['naehtisch', 10, 1],
    ['stuhl', 7, 2],
    ['stuhl', 10, 2],
    ['schaufensterpuppe2', 12, 1],
    ['buegelbrett', 10, 4],
    ['rundstaender', 7, 4],
    // Flur und Büro
    ['kaffeekueche', 1, 6],
    ['schreibtisch', 11, 6],
    ['aktenschrank', 10, 6],
    ['stuhl', 12, 7],
    // Verkaufsraum
    ['kleiderregal', 7, 9],
    ['kleiderregal', 1, 9],
    ['kassentresen', 2, 11],
    ['kleiderstaender', 6, 12],
    ['rundstaender', 1, 13],
    ['verkaufstisch', 3, 13],
    ['rundstaender', 7, 14],
    ['schaufensterpuppe', 2, 15],
    ['schaufensterpuppe2', 3, 15],
    ['schaufensterpuppe', 8, 15],
    // Anproben mit je drei Kabinen und Spiegel
    ['umkleidekabine', 10, 9],
    ['umkleidekabine', 11, 9],
    ['umkleidekabine', 12, 9],
    ['spiegel', 12, 11],
    ['umkleidekabine', 10, 13],
    ['umkleidekabine', 11, 13],
    ['umkleidekabine', 12, 13],
    ['spiegel', 12, 15]
  ],
  truck: 3,
  luefter: [6, 18],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[7, 18], [8, 18]],
  schlauchtrupp: [[7, 17], [8, 17]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [5, 17],
  start: [
    [5, 17],
    [5, 18]
  ],
  // In den Anproben bricht nie Feuer aus: Sonst blieben für die Personen zu wenige Kabinen übrig
  feuer: [
    // Verkaufsraum: Beleuchtung im Schaufenster, Kasse
    ['verkauf', [[2, 15], [3, 15]], .2],
    ['verkauf', [[2, 11], [3, 11]], .15],
    // Lager, Schneiderei (Bügeleisen, Nähmaschine), Büro
    ['lager', [[4, 1], [5, 1]], .25],
    ['schneiderei', [[10, 4], [11, 4]], .2],
    ['schneiderei', [[7, 1]], .1],
    ['buero', [[11, 6]], .1]
  ],
  personen: [
    {k: 'adult', look: 'kundin', n: 'Kundin', versteck: ['umkleidekabine'], wach: .5},
    {k: 'adult', look: 'verkaeuferin', n: 'Verkäuferin', at: brandraum => brandraum === 'verkauf' ? [[2, 3], [3, 4], [8, 3], [9, 3], [11, 7]] : [[7, 10], [2, 12], [4, 10], [1, 10]], wach: .5},
    {k: 'adult', look: 'kunde', n: 'Kunde', versteck: ['umkleidekabine'], wach: .4, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Vermisste und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} der Boutique. ${einsatz.persons.length > 2 ? 'Eine Verkäuferin, eine Kundin und ein Kunde' : 'Eine Verkäuferin und eine Kundin'} werden vermisst.${wach ? ' Jemand hat über Notruf angerufen und ist noch ansprechbar.' : ''}`,
  zugang: 'über die Ladentür',
  nbName: 'Inhaberin',
  katze: [],
  nb: brandraum => brandraum === 'verkauf'
    ? '„Im Laden war noch Kundschaft beim Anprobieren! Und meine Verkäuferin wollte gerade etwas von hinten holen.“'
    : '„Im Laden war noch Kundschaft beim Anprobieren! Und meine Verkäuferin stand eben noch im Verkaufsraum.“'
};
