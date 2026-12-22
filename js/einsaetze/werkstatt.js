/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/werkstatt.js
   ---------------------------------------------------------------------
   Einsatz „Kfz-Werkstatt“: hochformatig (passt gut aufs Handy).
   Unten an der Straße die große Halle mit breitem Rolltor (Hauptzugang)
   und kleiner Personaltür, darin Hebebühne, Autos, Werkbank, Reifen,
   Ölfass und der Schweißwagen mit Gasflaschen.
   Hinten (oben) über einen Gang: Büro mit Fenster, fensterloses
   Ersatzteillager, fensterloser Sozialraum, Umkleide mit WC.
   Die große Halle verteilt Rauch langsamer, das Rolltor ist ein großer
   Abzug. Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.werkstatt = {
  key: 'werkstatt',
  name: 'Kfz-Werkstatt „Schrauber-Schorsch“',
  adresse: 'Industriestraße 17',
  stich: 'F3Y – Brand Kfz-Werkstatt, Gasflaschen, Personen vermisst',
  info: brandraum => brandraum === 'halle'
    ? ['Schwarzer Rauch aus dem Rolltor', 'Knallgeräusche aus der Halle', 'Gasflaschen im Gebäude', 'Zwei Mitarbeiter nicht erreichbar', 'Brandmeldung durch Kunden']
    : ['Rauch aus dem hinteren Gebäudeteil', 'Halle noch rauchfrei', 'Gasflaschen im Gebäude', 'Zwei Mitarbeiter nicht erreichbar', 'Brandmeldung durch Kunden'],
  plan: [
    "WWWWAWWWWWWWWW",
    "W....W..W....W",
    "B....o..o....W",
    "W....W..W....W",
    "WWWWWW..WWWWWW",
    "W....W..W....W",
    "W....o..o....W",
    "W....W..W....W",
    "WWWWWWWoWWWWWW",
    "W............W",
    "W............W",
    "W............W",
    "B............B",
    "W............B",
    "W............W",
    "W............W",
    "W............W",
    "WWWWWRRRRWWHWW"
  ],
  raum: [
    "              ",
    " bbbb gg wwww ",
    " bbbb gg wwww ",
    " bbbb gg wwww ",
    "      gg      ",
    " ssss gg llll ",
    " ssss gg llll ",
    " ssss gg llll ",
    "              ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    " hhhhhhhhhhhh ",
    "              "
  ],
  rooms: {
    h: ['halle', 'Werkstatthalle', 'in der Halle', 'zur Halle', 'halle'],
    g: ['gang', 'Gang', 'im Gang', 'zum Gang', 'buero'],
    b: ['buero', 'Büro', 'im Büro', 'zum Büro', 'buero'],
    l: ['lager', 'Ersatzteillager', 'im Ersatzteillager', 'zum Ersatzteillager', 'beton'],
    s: ['sozial', 'Sozialraum', 'im Sozialraum', 'zum Sozialraum', 'buero'],
    w: ['wc', 'Umkleide mit WC', 'in der Umkleide', 'zur Umkleide', 'bad']
  },
  // Gelbe Fahrspur vom Rolltor nach hinten
  boden: [
    [4, 9, 4, 16, 'hallegelb'],
    [9, 9, 9, 16, 'hallegelb']
  ],
  flure: ['gang'],
  // Brandschutztür Halle–Gang sowie Lager- und Sozialraumtür sind zu Beginn geschlossen
  zu: [
    [7, 8],
    [5, 6],
    [8, 6]
  ],
  // Brandschutztüren (T30): rauchdicht, schließen selbst, halten lange gegen Feuer (siehe weltRunde in regeln.js)
  brandschutz: [
    [7, 8]
  ],
  moebel: [
    // Büro
    ['aktenschrank', 1, 1],
    ['schreibtisch', 2, 1],
    ['stuhl', 2, 2],
    ['aktenschrank', 1, 3],
    ['pflanze', 4, 3],
    // Umkleide mit WC
    ['spind', 9, 1],
    ['spind', 10, 1],
    ['waschbecken', 11, 1],
    ['wc', 12, 1],
    ['spind', 12, 3],
    // Ersatzteillager (fensterlos)
    ['teileregal', 9, 5],
    ['kartons', 11, 5],
    ['kartons', 12, 5],
    ['kartons', 12, 6],
    ['teileregal', 11, 7],
    // Sozialraum (fensterlos)
    ['kaffeekueche', 1, 5],
    ['kuehlschrank', 3, 5],
    ['stuhl', 1, 6],
    ['esstisch', 1, 7],
    // Halle links: Hebebühne, Kundenauto, Ölfass (Fenster links bleibt frei), Regal an der Rückwand
    ['hebebuehne', 1, 9],
    ['werkzeugwagen', 3, 11],
    ['teileregal', 5, 9],
    ['auto2', 1, 13],
    ['reifen', 3, 15],
    ['oelfass', 1, 16],
    ['reifen', 2, 16],
    // Halle rechts: Auto, Werkbank, Kompressor, Schweißwagen, Reifen
    ['reifen', 10, 11],
    ['auto3', 11, 9],
    ['werkbank', 10, 14],
    ['kompressor', 12, 14],
    ['schweisswagen', 12, 15],
    ['reifen', 10, 16],
    ['reifen', 12, 16]
  ],
  truck: 3,
  luefter: [6, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[12, 19], [13, 19]],
  schlauchtrupp: [[9, 18], [10, 18]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [5, 18],
  start: [
    [5, 18],
    [5, 19]
  ],
  // Werkbank und Reifen rechts liegen höchstens 2 Felder vom Schweißwagen entfernt
  feuer: [
    // links: Kundenauto, Hebebühne, Ölfass
    ['halle', [[1, 14], [2, 14]], .15],
    ['halle', [[1, 10], [2, 10]], .1],
    ['halle', [[1, 16], [2, 16]], .1],
    // rechts: Werkbank, Auto, Reifen
    ['halle', [[10, 14], [11, 14]], .15],
    ['halle', [[11, 10], [12, 10]], .1],
    ['halle', [[10, 16]], .1],
    // hinten: Kartons, Schreibtisch, Kaffeeküche
    ['lager', [[12, 5], [12, 6]], .1],
    ['buero', [[2, 1], [3, 1]], .1],
    ['sozial', [[1, 5], [2, 5]], .1]
  ],
  // Brennt es hinten, liegt niemand im Brandraum (regelt daten.js) oder im Gang: Dort überlebt man nur wenige Runden.
  // Fallen durch den Brandraum die üblichen Plätze weg, kommen Büro und Umkleide dazu.
  personen: [
    {k: 'adult', look: 'mech', n: 'Mechaniker', at: brandraum => brandraum === 'lager' ? [[2, 3], [3, 3], [10, 2], [11, 2]] : [[10, 6], [11, 6], [9, 7], [2, 3]]},
    {k: 'adult', look: 'azubi', n: 'Azubi', at: brandraum => brandraum === 'sozial' ? [[2, 3], [3, 3], [10, 2], [10, 3]] : [[2, 6], [3, 6], [4, 7]], wach: .6},
    {k: 'adult', look: 'gast', n: 'Kunde', at: brandraum => brandraum === 'halle' ? [[6, 3], [7, 4], [6, 5]] : [[3, 13], [8, 11]], schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Zahl der Vermissten und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]}, Gasflaschen am Schweißwagen. ${einsatz.persons.length > 2 ? 'Zwei Mitarbeiter und ein Kunde' : 'Zwei Mitarbeiter'} werden vermisst.${wach ? ' Einer hat per Handy angerufen und ist noch ansprechbar.' : ''}`,
  zugang: 'über das Rolltor',
  nbName: 'Werkstattmeister',
  katze: [],
  nb: brandraum => brandraum === 'halle'
    ? '„Hinten sind noch zwei Kollegen – der Azubi ist bestimmt im Sozialraum! Und am Schweißwagen in der Halle stehen Gasflaschen!“'
    : brandraum === 'sozial'
      ? '„Es brennt hinten, und da sind noch zwei Kollegen! Der Azubi war eben noch in der Umkleide oder im Büro. Und am Schweißwagen in der Halle stehen Gasflaschen!“'
      : '„Es brennt hinten, und da sind noch zwei Kollegen! Der Azubi ist bestimmt im Sozialraum. Und am Schweißwagen in der Halle stehen Gasflaschen!“'
};
