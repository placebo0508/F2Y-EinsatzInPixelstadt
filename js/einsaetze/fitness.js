/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/fitness.js
   ---------------------------------------------------------------------
   Einsatz „Fitnessstudio“: Vorne an der Straße das Foyer mit Empfangstheke
   und Getränkeautomat, dahinter der große Trainingsraum mit Laufbändern,
   Hantelbänken und Kraftstation. Links am Gang Umkleiden und Duschen:
   vorne die der Herren, hinten die der Damen, dazwischen der Personalraum
   mit Waschmaschine und Trockner. Der Gang endet an einem Fenster und hat
   eine zweite Tür zum Trainingsraum.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.fitness = {
  key: 'fitness',
  name: 'Fitnessstudio „Pixel-Pump“',
  adresse: 'Eichendorffstraße 19',
  stich: 'F3Y – Brand Fitnessstudio, Personen vermisst',
  info: brandraum => brandraum === 'training'
    ? ['Rauch aus dem Trainingsraum', 'Feuerschein im Trainingsraum', 'Brandmeldeanlage ausgelöst', 'Mitglieder stehen auf der Straße', 'Noch Personen in den Umkleiden']
    : brandraum === 'foyer'
      ? ['Rauch aus dem Eingang', 'Feuerschein im Foyer', 'Brandmeldeanlage ausgelöst', 'Mitglieder kommen nicht mehr heraus', 'Brandmeldung durch Passanten']
      : ['Rauch aus Seitenfenster', 'Brandmeldeanlage ausgelöst', 'Mitglieder stehen auf der Straße', 'Brandgeruch im ganzen Studio', 'Noch Personen im Gebäude'],
  plan: [
    "WWAWWWAWWAWWAWW",
    "W....W.W......W",
    "W....W.W......B",
    "WWWoWW.o......W",
    "W....W.W......W",
    "W....o.W......B",
    "W....W.W......W",
    "WWWWWW.W......W",
    "W....W.W......B",
    "B....o.W......W",
    "WWWWWW.W......W",
    "W....W.WWoWWWWW",
    "B....o........W",
    "W....W........W",
    "WWWoWW........B",
    "B....W........W",
    "W....W........W",
    "WWWWWWWHHWWAWWW"
  ],
  raum: [
    "               ",
    " eeee g tttttt ",
    " eeee g tttttt ",
    "      g tttttt ",
    " dddd g tttttt ",
    " dddd g tttttt ",
    " dddd g tttttt ",
    "      g tttttt ",
    " pppp g tttttt ",
    " pppp g tttttt ",
    "      g tttttt ",
    " hhhh g        ",
    " hhhh ffffffff ",
    " hhhh ffffffff ",
    "      ffffffff ",
    " iiii ffffffff ",
    " iiii ffffffff ",
    "               "
  ],
  rooms: {
    t: ['training', 'Trainingsraum', 'im Trainingsraum', 'zum Trainingsraum', 'sportboden'],
    f: ['foyer', 'Foyer', 'im Foyer', 'zum Foyer', 'buero'],
    g: ['gang', 'Gang', 'im Gang', 'zum Gang', 'flur'],
    d: ['damen', 'Damenumkleide', 'in der Damenumkleide', 'zur Damenumkleide', 'flur'],
    e: ['duschend', 'Damendusche', 'in der Damendusche', 'zur Damendusche', 'bad'],
    h: ['herren', 'Herrenumkleide', 'in der Herrenumkleide', 'zur Herrenumkleide', 'flur'],
    i: ['duschenh', 'Herrendusche', 'in der Herrendusche', 'zur Herrendusche', 'bad'],
    p: ['personal', 'Personalraum', 'im Personalraum', 'zum Personalraum', 'buero']
  },
  // Gymnastikmatten hinten rechts im Trainingsraum
  boden: [
    [11, 9, 13, 10, 'matte']
  ],
  flure: ['gang'],
  // Türen zu Umkleiden und Duschen und die Tür vom Gang in den Trainingsraum sind zu Beginn geschlossen
  zu: [
    [5, 5],
    [7, 3],
    [5, 12],
    [3, 3],
    [3, 14]
  ],
  moebel: [
    // Damendusche und Damenumkleide
    ['duschkabine', 1, 1],
    ['duschkabine', 3, 1],
    ['duschkabine', 4, 1],
    ['spind', 1, 4],
    ['spind', 2, 4],
    ['spind', 4, 4],
    ['umkleidebank', 1, 6],
    // Personalraum: Handtücher werden hier gewaschen
    ['schreibtisch', 1, 8],
    ['waschmaschine', 3, 8],
    ['trockner', 4, 8],
    ['stuhl', 1, 9],
    // Herrenumkleide und Herrendusche
    ['spind', 1, 11],
    ['spind', 2, 11],
    ['spind', 3, 11],
    ['spind', 4, 11],
    ['umkleidebank', 1, 13],
    ['duschkabine', 1, 15],
    ['duschkabine', 2, 15],
    ['duschkabine', 4, 15],
    // Trainingsraum: hinten Hantelbänke und Kraftstation, in der Mitte Laufbänder, vorne Ergometer und Matten
    ['hantelbank', 8, 1],
    ['hantelbank', 10, 1],
    ['kraftstation', 12, 1],
    ['hantelregal', 12, 4],
    ['laufband', 8, 5],
    ['laufband', 10, 5],
    ['laufband', 11, 5],
    ['ergometer', 8, 8],
    ['ergometer', 10, 8],
    ['ergometer', 11, 8],
    ['gymnastikball', 13, 10],
    // Foyer: Theke, Getränkeautomat, Wartesofa
    ['getraenkeautomat', 13, 12],
    ['empfangstheke', 11, 13],
    ['pflanze', 6, 16],
    ['sofa', 12, 16]
  ],
  truck: 5,
  luefter: [8, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[9, 19], [10, 19]],
  schlauchtrupp: [[9, 18], [10, 18]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [7, 18],
  start: [
    [7, 18],
    [7, 19]
  ],
  feuer: [
    // Trainingsraum: Motor eines Laufbands, Ergometer, Matten
    ['training', [[10, 5], [10, 6]], .25],
    ['training', [[11, 8]], .1],
    ['training', [[12, 9], [13, 9]], .1],
    // Trockner im Personalraum, Automat im Foyer, Akku im Spind
    ['personal', [[4, 8], [3, 8]], .25],
    ['foyer', [[13, 12]], .15],
    ['herren', [[1, 11], [2, 11]], .15]
  ],
  personen: [
    {k: 'adult', look: 'sportlerin', n: 'Sportlerin', at: [[1, 5], [3, 6], [2, 2], [4, 2]], wach: .6},
    {k: 'adult', look: 'trainer', n: 'Trainer', at: brandraum => brandraum === 'training' ? [[2, 9], [3, 9], [2, 12]] : [[9, 4], [12, 9], [9, 7], [11, 3]], wach: .5},
    {k: 'adult', look: 'sportler', n: 'Sportler', at: brandraum => brandraum === 'herren' ? [[13, 6], [9, 6], [11, 4]] : [[2, 12], [3, 16], [1, 16], [3, 13]], wach: .5, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Vermisste und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} des Fitnessstudios. ${einsatz.persons.length > 2 ? 'Der Trainer und zwei Mitglieder' : 'Der Trainer und eine Sportlerin'} werden vermisst.${wach ? ' Jemand hat per Handy angerufen und ist noch ansprechbar.' : ''}`,
  zugang: 'über den Haupteingang',
  nbName: 'Studioleiterin',
  katze: [],
  nb: brandraum => brandraum === 'training'
    ? '„Eine Sportlerin wollte noch duschen, die Damenumkleide liegt ganz hinten am Gang! Und unser Trainer ist auch nicht herausgekommen.“'
    : '„Eine Sportlerin wollte noch duschen, die Damenumkleide liegt ganz hinten am Gang! Und unser Trainer war eben noch bei den Geräten.“'
};
