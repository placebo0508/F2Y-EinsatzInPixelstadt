/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/mfh3.js
   ---------------------------------------------------------------------
   Einsatz „Mehrfamilienhaus am Pixelpark“: Wohnungsbrand im 3. Obergeschoss.
   Der Treppenraum liegt in der Mitte (Zugang H unten = Treppe hinunter
   zur Haustür), links und rechts je eine Wohnungstür. Links wohnt eine
   Familie: oben Kinderzimmer und große Wohnküche, unten Schlafzimmer und
   Bad. Rechts die kleinere Wohnung von Herrn Krüger mit Wohnküche,
   Schlafzimmer und Bad. Es kann in beiden Wohnungen brennen.
   Felder wie in einsaetze/efh.js beschrieben.
   ===================================================================== */
LEVELS.mfh3 = {
  key: 'mfh3',
  name: 'Mehrfamilienhaus am Pixelpark',
  adresse: 'Am Pixelpark 14',
  stich: 'F2Y – Wohnungsbrand 3. OG, Personen vermisst',
  info: ['Rauch aus Fenster 3. OG', 'Rauchmelder piept im 3. OG', 'Anrufer sieht Flammen vom Park aus', 'Bewohner stehen vor dem Haus', 'Rauch im Treppenraum'],
  plan: [
    "WWAWWWAWAWWWAWWW",
    "W...W.....W....W",
    "W...W.....W....W",
    "W...W.....W....B",
    "B...W.....W....W",
    "W...W.....W....W",
    "WWoWWWoWWWWWoWWW",
    "W......W..W....W",
    "W......w..w....W",
    "WWoWWoWW..WWoWoW",
    "W...W..W..W..W.W",
    "W...W..W..W..W.B",
    "W...W..W..W..W.W",
    "W...W..W..W..W.W",
    "WWAWWAWWHHWAWWWW"
  ],
  raum: [
    "                ",
    " ccc wwwww kkkk ",
    " ccc wwwww kkkk ",
    " ccc wwwww kkkk ",
    " ccc wwwww kkkk ",
    " ccc wwwww kkkk ",
    "                ",
    " ffffff tt dddd ",
    " ffffff tt dddd ",
    "        tt      ",
    " sss bb tt rr q ",
    " sss bb tt rr q ",
    " sss bb tt rr q ",
    " sss bb tt rr q ",
    "                "
  ],
  rooms: {
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum'],
    f: ['flur', 'Flur der linken Wohnung', 'im Flur der linken Wohnung', 'zum Flur der linken Wohnung', 'flur'],
    w: ['wohn', 'Wohnküche links', 'in der Wohnküche der linken Wohnung', 'zur Wohnküche der linken Wohnung', 'parkett'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz'],
    s: ['schlaf', 'Elternschlafzimmer', 'im Elternschlafzimmer', 'zum Elternschlafzimmer', 'holz'],
    b: ['bad', 'Bad links', 'im Bad der linken Wohnung', 'zum Bad der linken Wohnung', 'bad'],
    d: ['diele', 'Diele der rechten Wohnung', 'in der Diele der rechten Wohnung', 'zur Diele der rechten Wohnung', 'flur'],
    k: ['wohn2', 'Wohnküche rechts', 'in der Wohnküche der rechten Wohnung', 'zur Wohnküche der rechten Wohnung', 'dielen'],
    r: ['schlaf2', 'Schlafzimmer rechts', 'im Schlafzimmer der rechten Wohnung', 'zum Schlafzimmer der rechten Wohnung', 'dielen'],
    q: ['bad2', 'Bad rechts', 'im Bad der rechten Wohnung', 'zum Bad der rechten Wohnung', 'bad']
  },
  boden: [
    // Treppe hinunter zur Haustür
    [8, 12, 9, 13, 'treppe'],
    // Küchenfliesen vor den beiden Küchenzeilen, Spielteppich im Kinderzimmer
    [5, 1, 9, 2, 'kueche'],
    [11, 1, 14, 2, 'kueche'],
    [2, 3, 3, 4, 'teppich']
  ],
  flure: ['flur', 'treppenraum', 'diele'],
  // Beide Wohnungstüren, beide Wohnküchen, Kinder- und Elternschlafzimmer beginnen geschlossen
  zu: [
    [7, 8],
    [10, 8],
    [2, 6],
    [2, 9],
    [6, 6],
    [12, 6]
  ],
  // Massive Türen halten den Rauch länger in den Wohnküchen
  massivtuer: [
    [6, 6],
    [12, 6]
  ],
  // Wohnungstüren: dichter und feuerfester als Zimmertüren
  wohnungstuer: [
    [7, 8],
    [10, 8]
  ],
  moebel: [
    // Kinderzimmer
    ['bettlinks', 1, 1],
    ['gitterbett', 3, 1],
    ['spielkiste', 1, 5],
    ['kommode', 3, 5],
    // Wohnküche der Familie: Küchenzeile oben, Esstisch links, Sitzecke rechts
    ['kuehlschrank', 5, 1],
    ['spuele', 6, 1],
    ['herd', 7, 1],
    ['arbeitsplatte', 8, 1],
    ['esstisch', 5, 3],
    ['stuhl', 5, 4],
    ['tv', 8, 3],
    ['couchtisch', 9, 4],
    ['sofa', 8, 5],
    // Flur der Familie
    ['garderobe', 1, 7],
    ['kommode', 4, 7],
    // Elternschlafzimmer
    ['kommode', 1, 10],
    ['doppelbettlinks', 1, 11],
    ['nachttisch', 1, 13],
    // Bad der Familie
    ['wc', 6, 10],
    ['waschbecken', 6, 11],
    ['waschmaschine', 6, 12],
    ['wanne', 5, 13],
    // Treppenraum
    ['schuhregal', 8, 7],
    ['kinderwagen', 9, 7],
    ['fussmatte', 8, 8],
    ['fussmatte', 9, 8],
    // Wohnküche rechts
    ['kochzeile', 11, 1],
    ['kuehlschrank', 13, 1],
    ['pflanze', 14, 1],
    ['tisch2', 11, 3],
    ['couchtisch', 13, 5],
    ['sofarechts', 14, 4],
    // Diele rechts
    ['garderobe', 11, 7],
    ['kommode', 14, 7],
    // Schlafzimmer rechts: Schlafsofa statt Bett, damit das Kind nur in der eigenen Wohnung steckt
    ['kommode', 11, 10],
    ['zimmertisch', 11, 11],
    ['schlafsofa', 11, 13],
    // Bad rechts
    ['waschbecken', 14, 12],
    ['wc', 14, 13]
  ],
  truck: 5,
  luefter: [9, 16],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[10, 16], [11, 16]],
  schlauchtrupp: [[10, 15], [11, 15]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [8, 15],
  start: [
    [8, 15],
    [8, 16]
  ],
  feuer: [
    ['wohn', [[7, 1]], .2],
    ['wohn', [[8, 5], [9, 5]], .15],
    ['schlaf', [[1, 11]], .15],
    ['kind', [[1, 1]], .1],
    ['wohn2', [[12, 1]], .25],
    ['schlaf2', [[11, 13], [12, 13]], .15]
  ],
  personen: [
    {k: 'child', n: 'Kind'},
    {k: 'adult', n: 'Vater', at: [[7, 4], [6, 2], [3, 3], [3, 8], [5, 7], [3, 11], [5, 11]], wach: .85},
    {k: 'adult', look: 'gast', n: 'Herr Krüger', at: [[13, 4], [12, 2], [13, 8], [12, 11], [14, 10]], wach: .75, flieht: true},
    {k: 'senior', n: 'Großvater', at: [[4, 8], [2, 8], [7, 2], [3, 12]], wach: 0, schwer: true}
  ],
  // Lagemeldung: Der Brandraum ist bekannt; wer noch oben ist, haben die Bewohner vor dem Haus gemeldet
  lage: einsatz => {
    const vater = einsatz.persons.find(person => person.n === 'Vater'),
      mitGrossvater = einsatz.persons.some(person => person.k === 'senior'),
      mitKind = einsatz.persons.some(person => person.k === 'child');

    return `Lagemeldung: Wohnungsbrand im 3. OG, Brand vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}. Vermisst: links ein ${mitKind ? 'Vater mit Kind' : 'Bewohner'}${mitGrossvater ? ` und ${mitKind ? 'der Großvater' : 'sein Vater'}` : ''}, rechts Herr Krüger.` +
      (vater && vater.awake ? ` Der ${mitKind ? 'Vater' : 'Bewohner'} hat über Notruf angerufen und ist noch ansprechbar.` : '')
  },
  zugang: 'über den Treppenraum',
  geschoss: '3. OG',
  nbName: 'Nachbarin aus dem 2. OG',
  katze: ['wohn', 'kind', 'schlaf', 'bad', 'wohn2', 'schlaf2'],
  nb: (brandraum, mitKind) => `„${mitKind ? 'Die Mutter ist beim Spätdienst, aber Mia und ihr Vater müssen oben sein.' : 'Mia ist mit ihrer Mutter unterwegs, aber der Vater muss oben sein.'} Und Herr Krüger von rechts geht abends nie aus dem Haus!“`,
  // Satz, den die Nachbarin anhängt, wenn sie die Katze erwähnt
  nbKatze: name => `Die schwarze Katze ${name} spaziert da oben von Wohnung zu Wohnung, die ist bestimmt auch noch drin!`
};
