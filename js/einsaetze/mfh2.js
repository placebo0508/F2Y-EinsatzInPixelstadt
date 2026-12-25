/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/mfh2.js
   ---------------------------------------------------------------------
   Einsatz „Mehrparteienhaus“: Wohnungsbrand im 1. OG eines Hauses mit
   Kleinwohnungen. Rechts unten der schmale Treppenraum (Zugang H = Treppe
   hinunter zur Haustür), von dort ein schmaler Flur quer durchs Geschoss. Davon gehen
   vier kleine Wohnungen (je Wohnraum und Bad) und der Hauswirtschaftsraum
   mit Waschmaschinen ab. Die Wohnungstüren beginnen geschlossen; welche
   Wohnung brennt, muss der Trupp selbst herausfinden.
   Zählt für die Einsatzmedaille Mehrfamilienhaus (siehe abzeichen.js).
   Aufbau der Felder: siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.mfh2 = {
  key: 'mfh2',
  name: 'Mehrparteienhaus in der Brunnengasse',
  adresse: 'Brunnengasse 9',
  stich: 'F2Y – Wohnungsbrand 1. OG, Personen vermisst',
  info: ['Rauch aus Fenster 1. OG', 'Rauchmelder im Flur', 'Mehrere Anrufer', 'Bewohner auf der Straße', 'Brandgeruch im Treppenhaus'],
  plan: [
    "WWWAWWWAWAWWWW",
    "W.W.W.W...W..W",
    "W.o.W.o...W..W",
    "WWW.WWW...W..W",
    "B...W.....W..W",
    "W...W.....W..W",
    "WWoWWWoWWWWoWW",
    "B............W",
    "WWoWWWoWWWWWoW",
    "W...W......W.W",
    "B...W......W.W",
    "WWW.WWW....W.W",
    "W.o.W.o....W.B",
    "W.W.W.W....W.W",
    "WWWAWWWWAWWWHW"
  ],
  raum: [
    "              ",
    " p a q bbb hh ",
    " p a q bbb hh ",
    "   a   bbb hh ",
    " aaa bbbbb hh ",
    " aaa bbbbb hh ",
    "              ",
    " ffffffffffff ",
    "              ",
    " ccc dddddd t ",
    " ccc dddddd t ",
    "   c   dddd t ",
    " r c s dddd t ",
    " r c s dddd t ",
    "              "
  ],
  rooms: {
    a: ['whg1', 'Wohnung 1', 'in Wohnung 1', 'zu Wohnung 1', 'holz'],
    b: ['whg2', 'Wohnung 2', 'in Wohnung 2', 'zu Wohnung 2', 'holz'],
    c: ['whg3', 'Wohnung 3', 'in Wohnung 3', 'zu Wohnung 3', 'holz'],
    d: ['whg4', 'Wohnung 4', 'in Wohnung 4', 'zu Wohnung 4', 'holz'],
    p: ['bad1', 'Bad Wohnung 1', 'im Bad von Wohnung 1', 'zum Bad von Wohnung 1', 'bad'],
    q: ['bad2', 'Bad Wohnung 2', 'im Bad von Wohnung 2', 'zum Bad von Wohnung 2', 'bad'],
    r: ['bad3', 'Bad Wohnung 3', 'im Bad von Wohnung 3', 'zum Bad von Wohnung 3', 'bad'],
    s: ['bad4', 'Bad Wohnung 4', 'im Bad von Wohnung 4', 'zum Bad von Wohnung 4', 'bad'],
    h: ['hwr', 'Hauswirtschaftsraum', 'im Hauswirtschaftsraum', 'zum Hauswirtschaftsraum', 'bad'],
    f: ['flur', 'Flur', 'im Flur', 'zum Flur', 'flur'],
    t: ['treppenraum', 'Treppenraum', 'im Treppenraum', 'zum Treppenraum', 'linoleum']
  },
  boden: [
    // Treppe hinunter zur Haustür
    [12, 12, 12, 13, 'treppe'],
    // Teppich in Wohnung 4
    [5, 9, 8, 10, 'teppich']
  ],
  flure: ['flur', 'treppenraum'],
  // Wohnungstüren: dichter und feuerfester als Zimmertüren, beginnen geschlossen
  wohnungstuer: [
    [2, 6],
    [6, 6],
    [2, 8],
    [6, 8]
  ],
  // Brandschutztür zum Hauswirtschaftsraum: schließt selbst, hält Feuer und Rauch lange zurück
  brandschutz: [
    [11, 6]
  ],
  moebel: [
    // Wohnung 1
    ['wc', 1, 1],
    ['herd', 3, 1],
    ['bettlinks', 1, 4],
    ['sessel', 1, 5],
    // Wohnung 2 (etwas größer)
    ['wc', 5, 1],
    ['herd', 8, 1],
    ['spuele', 9, 1],
    ['couchtisch', 8, 5],
    ['bett', 5, 4],
    ['sofarechts', 9, 4],
    // Hauswirtschaftsraum
    ['waschmaschine', 11, 1],
    ['waschmaschine', 12, 1],
    ['waschmaschine', 12, 2],
    ['trockner', 12, 3],
    ['trockner', 12, 4],
    // Wohnung 3
    ['bettlinks', 1, 10],
    ['sessel', 1, 9],
    ['herd', 3, 13],
    ['wc', 1, 13],
    // Wohnung 4 (Familie, etwas größer)
    ['stuhl', 5, 9],
    ['sessel', 5, 10],
    ['doppelbettrechts', 9, 9],
    ['bett', 10, 11],
    ['spielkiste', 10, 13],
    ['herd', 7, 13],
    ['spuele', 8, 13],
    ['wc', 5, 13]
  ],
  truck: 5,
  luefter: [13, 16],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[10, 16], [11, 16]],
  schlauchtrupp: [[11, 15], [10, 15]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [12, 15],
  start: [
    [12, 15],
    [12, 16]
  ],
  feuer: [
    ['whg1', [[1, 4]], .25],
    ['whg2', [[8, 1]], .2],
    ['whg3', [[1, 10], [2, 10]], .2],
    ['whg4', [[7, 13]], .15],
    ['hwr', [[12, 3]], .2]
  ],
  personen: [
    {k: 'child', n: 'Kind'},
    {k: 'adult', n: 'Bewohner', at: [[3, 3], [7, 3], [3, 10], [7, 11], [3, 4], [8, 4]], wach: .4},
    {k: 'adult', look: 'nachbar', n: 'Nachbar', at: [[7, 5], [3, 12], [8, 12], [11, 3]], wach: .8, flieht: true},
    {k: 'senior', n: 'Älterer Bewohner', at: [[2, 5], [6, 4], [7, 9], [3, 11]], wach: 0, schwer: true}
  ],
  // Lagemeldung: Brandwohnung ist unklar, nur die Zahl der Vermissten ist bekannt
  lage: (einsatz) => {
    const anzahl = einsatz.persons.length;
    return `Lagemeldung: Wohnungsbrand im 1. OG, mehrere Wohneinheiten, Brandwohnung unklar. Nach Angaben der Nachbarn werden ${anzahl} Personen vermisst${einsatz.persons.some(person => person.k === 'child') ? ', darunter ein Kind' : ''}.`
  },
  zugang: 'über den Treppenraum',
  geschoss: '1. OG',
  nbName: 'Nachbarin aus dem Erdgeschoss',
  katze: ['whg1', 'whg2', 'whg3', 'whg4'],
  nb: (brandraum, mitKind) => `„Oben wohnen lauter Leute in kleinen Wohnungen, ich weiß gar nicht, wer zu Hause ist! ${mitKind ? 'Die Familie hinten links hat einen kleinen Jungen.' : 'Die Familie hinten links ist im Urlaub.'}“`,
  // Satz, den die Nachbarin anhängt, wenn sie die Katze erwähnt
  nbKatze: name => `Und eine schwarze Katze, ${name}, streunt da oben auch immer herum!`
};
