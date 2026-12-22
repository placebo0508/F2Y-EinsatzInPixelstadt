/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/supermarkt.js
   ---------------------------------------------------------------------
   Einsatz „Supermarkt“: Unten der Eingang mit Kassenzone, dahinter offen
   der Verkaufsraum mit Kühlregal und drei langen, frei stehenden Regalen,
   um die man ringsherum gehen kann; die Gänge dazwischen sind zwei Felder breit. Hinten links das Lager, von dort geht
   es weiter zur kleinen Toilette; hinten rechts das Büro.
   Kassenzone, Kühlabteilung (links) und Verkaufsraum (rechts) sind ohne Wand
   verbunden: Rauch und Feuer ziehen frei hindurch, durchzünden kann jeder
   Bereich nur für sich. Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.supermarkt = {
  key: 'supermarkt',
  name: 'Supermarkt „Pixelkauf“',
  adresse: 'Lindenstraße 44',
  stich: 'F3Y – Brand Supermarkt, Personen vermisst',
  info: brandraum => ['verkauf', 'kuehl', 'kasse'].includes(brandraum)
    ? ['Rauch aus dem Eingang', 'Brandmeldeanlage ausgelöst', 'Feuerschein hinter den Schaufenstern', 'Kunden stehen auf dem Parkplatz', 'Personal meldet Vermisste']
    : ['Rauch aus dem hinteren Gebäudeteil', 'Brandmeldeanlage ausgelöst', 'Kunden stehen auf dem Parkplatz', 'Personal meldet Vermisste'],
  plan: [
    "WWAWWWWWAWWAWW",
    "W.....W..W...W",
    "B.....o..W...B",
    "W.....W..W...W",
    "WWWoWWWWWWWoWW",
    "W............W",
    "W............B",
    "W............W",
    "W............W",
    "W............B",
    "W............W",
    "W............W",
    "W............B",
    "W............W",
    "W............W",
    "W............W",
    "WWAWWWHHWWAWWW"
  ],
  raum: [
    "              ",
    " lllll tt bbb ",
    " lllll tt bbb ",
    " lllll tt bbb ",
    "              ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " ccccccvvvvvv ",
    " kkkkkkkkkkkk ",
    " kkkkkkkkkkkk ",
    " kkkkkkkkkkkk ",
    " kkkkkkkkkkkk ",
    "              "
  ],
  rooms: {
    v: ['verkauf', 'Verkaufsraum', 'im Verkaufsraum', 'zum Verkaufsraum', 'markt'],
    c: ['kuehl', 'Kühlabteilung', 'in der Kühlabteilung', 'zur Kühlabteilung', 'markt'],
    k: ['kasse', 'Kassenzone', 'in der Kassenzone', 'zur Kassenzone', 'flur'],
    l: ['lager', 'Lager', 'im Lager', 'zum Lager', 'beton'],
    t: ['wc', 'Toilette', 'in der Toilette', 'zur Toilette', 'bad'],
    b: ['buero', 'Büro', 'im Büro', 'zum Büro', 'buero']
  },
  boden: [],
  flure: [],
  // Die Türen zu den hinteren Räumen sind zu Beginn geschlossen
  zu: [
    [3, 4],
    [6, 2],
    [11, 4]
  ],
  // Massive Türen zu Lager und Büro
  massivtuer: [
    [3, 4],
    [11, 4]
  ],
  moebel: [
    // Lager: Kartons, Paletten, Getränke (Fenster bleiben frei)
    ['teileregal', 4, 1],
    ['kartons', 1, 1],
    ['palette', 1, 3],
    ['kisten', 5, 3],
    // Toilette
    ['wckabine', 7, 1],
    ['waschbecken', 8, 3],
    // Büro
    ['schreibtisch', 11, 1],
    ['aktenschrank', 10, 1],
    ['stuhl', 11, 2],
    // Verkaufsraum: Tiefkühltruhe und Kühlregal links, drei lange Regale stehen frei
    ['tiefkuehltruhe', 1, 5],
    ['kuehlregal', 1, 6],
    ['verkaufsregal', 4, 6],
    ['verkaufsregal2', 7, 6],
    ['verkaufsregal3', 10, 6],
    // Kassenzone: drei Kassen, Einkaufswagen, Leergutautomat, Obst, Backtheke
    ['kasse', 4, 12],
    ['kasse', 7, 12],
    ['kasse', 10, 12],
    ['pfandautomat', 1, 12],
    ['einkaufswagen', 1, 14],
    ['obstauslage', 3, 15],
    ['backtheke', 11, 15]
  ],
  truck: 4,
  luefter: [7, 18],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[8, 18], [9, 18]],
  schlauchtrupp: [[8, 17], [9, 17]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 17],
  start: [
    [6, 17],
    [6, 18]
  ],
  feuer: [
    // Kühlregal, Tiefkühltruhe, Regal rechts
    ['kuehl', [[1, 9], [1, 10]], .15],
    ['kuehl', [[1, 5], [2, 5]], .1],
    ['verkauf', [[10, 9]], .15],
    // Lager: Kartons, Palette
    ['lager', [[1, 1]], .15],
    ['lager', [[1, 3]], .15],
    // Backtheke, Leergutautomat, Schreibtisch
    ['kasse', [[11, 15], [12, 15]], .1],
    ['kasse', [[1, 12]], .1],
    ['buero', [[11, 1], [12, 1]], .1]
  ],
  // Brennt es vorn, sind alle in den hinteren Räumen, der Mitarbeiter möglichst weit weg vom Feuer; brennt es hinten, können Kunden noch im Verkaufsraum sein.
  personen: [
    {k: 'adult', look: 'marktkraft', n: 'Mitarbeiter', at: brandraum => brandraum === 'lager' || brandraum === 'kuehl' ? [[10, 3], [12, 2], [12, 3]] : [[2, 2], [3, 2], [4, 3], [2, 1]], wach: .5},
    {k: 'adult', look: 'gast', n: 'Kunde', at: brandraum => ['verkauf', 'kuehl', 'kasse'].includes(brandraum) ? [[8, 1], [8, 2], [7, 3]] : [[8, 2], [9, 10], [12, 9], [3, 10]], wach: .5},
    {k: 'senior', n: 'ältere Kundin', at: brandraum => ['verkauf', 'kuehl', 'kasse'].includes(brandraum) ? [[10, 3], [12, 3], [12, 2]] : [[6, 11], [11, 11], [2, 11]], wach: 0, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Zahl der Vermissten und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} des Supermarkts. ${einsatz.persons.length > 2 ? 'Ein Mitarbeiter, ein Kunde und eine ältere Kundin' : 'Ein Mitarbeiter und ein Kunde'} werden vermisst.${wach ? ' Eine Person hat per Handy angerufen und ist noch ansprechbar.' : ''}`,
  zugang: 'über den Haupteingang',
  nbName: 'Marktleiterin',
  katze: [],
  nb: brandraum => brandraum === 'lager'
    ? '„Im Lager brennt es! Mein Kollege wollte gerade ins Büro. Und ein Kunde fehlt auch noch!“'
    : brandraum === 'buero'
      ? '„Aus dem Büro kam plötzlich Rauch! Mein Kollege räumt hinten im Lager Ware ein. Und ein Kunde fehlt auch noch!“'
      : brandraum === 'kuehl'
        ? '„Mein Kollege macht hinten im Büro die Abrechnung. Und ein Kunde hat nach der Toilette gefragt – der ist noch nicht wieder rausgekommen!“'
        : '„Mein Kollege räumt hinten im Lager Ware ein. Und ein Kunde hat nach der Toilette gefragt – der ist noch nicht wieder rausgekommen!“'
};
