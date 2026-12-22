/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/baumarkt.js
   ---------------------------------------------------------------------
   Einsatz „Baumarkt“: Links unten der Eingang und die Kassenzone mit
   Infotheke, dahinter offen der Verkaufsraum mit quer stehenden Regalen
   (Werkzeug, Farben); durchzünden kann jeder Bereich nur für sich. Ein
   offener Gang führt nach hinten in die Gartenabteilung; von dort geht es
   links in den Holzzuschnitt und rechts in den Personalraum.
   Rechts unten die Warenannahme mit Rolltor (zweiter Zugang), dahinter
   das Gasflaschenlager. Die Flaschen stehen so, dass nur ein Brand, der sich
   in der Warenannahme bis zur Rückwand ausbreitet, die vorderste aufheizt.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.baumarkt = {
  key: 'baumarkt',
  name: 'Baumarkt „Hammer & Pixel“',
  adresse: 'Industriestraße 52',
  stich: 'F3Y – Brand Baumarkt, Gasflaschen, Personen vermisst',
  info: brandraum => ({
    waren: ['Rauch aus dem Rolltor', 'Feuer in der Warenannahme', 'Gasflaschen im Gebäude', 'Brandmeldeanlage ausgelöst'],
    verkauf: ['Schwarzer Rauch aus dem Eingang', 'Brandmeldeanlage ausgelöst', 'Gasflaschen im Gebäude', 'Kunden stehen auf dem Parkplatz']
  })[brandraum] || ['Rauch aus dem hinteren Gebäudeteil', 'Brandmeldeanlage ausgelöst', 'Gasflaschen im Gebäude', 'Kunden stehen auf dem Parkplatz'],
  plan: [
    "WWAWWWWAWWWAWW",
    "W.....W..W...W",
    "B.....W..W...W",
    "W.....o..o...B",
    "W.....W..W...W",
    "W.....W..W...W",
    "WWWoWWW..WWWWW",
    "W........W...B",
    "W........W...W",
    "B........W...W",
    "W........W...W",
    "W........WoWWW",
    "B........W...B",
    "W........o...W",
    "W........W...W",
    "W........W...W",
    "W........W...W",
    "WWAWWWHHWWRRRW"
  ],
  raum: [
    "              ",
    " hhhhh gg ppp ",
    " hhhhh gg ppp ",
    " hhhhh gg ppp ",
    " hhhhh gg ppp ",
    " hhhhh gg ppp ",
    "       gg     ",
    " vvvvvvvv fff ",
    " vvvvvvvv fff ",
    " vvvvvvvv fff ",
    " vvvvvvvv fff ",
    " vvvvvvvv     ",
    " kkkkkkkk www ",
    " kkkkkkkk www ",
    " kkkkkkkk www ",
    " kkkkkkkk www ",
    " kkkkkkkk www ",
    "              "
  ],
  rooms: {
    v: ['verkauf', 'Verkaufsraum', 'im Verkaufsraum', 'zum Verkaufsraum', 'baumarkt'],
    k: ['kasse', 'Kassenzone', 'in der Kassenzone', 'zur Kassenzone', 'baumarkt'],
    g: ['garten', 'Gartenabteilung', 'in der Gartenabteilung', 'zur Gartenabteilung', 'kunstrasen'],
    h: ['holz', 'Holzzuschnitt', 'im Holzzuschnitt', 'zum Holzzuschnitt', 'spaene'],
    p: ['personal', 'Personalraum', 'im Personalraum', 'zum Personalraum', 'buero'],
    w: ['waren', 'Warenannahme', 'in der Warenannahme', 'zur Warenannahme', 'halle'],
    f: ['gaslager', 'Gasflaschenlager', 'im Gasflaschenlager', 'zum Gasflaschenlager', 'beton']
  },
  // Gelbe Fahrspur vom Rolltor nach hinten
  boden: [
    [11, 12, 11, 16, 'hallegelb']
  ],
  flure: [],
  // Holzzuschnitt, Personalraum und Warenannahme sind zu Beginn geschlossen; die Tür zum Gasflaschenlager ist zufällig offen oder zu
  zu: [
    [3, 6],
    [6, 3],
    [9, 3],
    [9, 13]
  ],
  // Brandschutztür zwischen Verkaufsraum und Holzzuschnitt
  brandschutz: [
    [3, 6]
  ],
  moebel: [
    // Holzzuschnitt: Plattensäge in der Mitte, Holz an den Wänden
    ['holzstapel', 3, 1],
    ['plattensaege', 2, 3],
    ['holzstapel', 4, 5],
    // Gartenabteilung: Pflanzen links, Blumenerde
    ['pflanzentisch', 7, 1],
    ['saecke', 8, 5],
    // Personalraum
    ['kaffeekueche', 10, 1],
    ['spind', 12, 1],
    ['tisch2', 12, 4],
    ['spind', 11, 5],
    ['spind', 12, 5],
    // Verkaufsraum: Werkzeugregale, Farbenregale mit Mischmaschine, Infotheke, Kasse
    ['baumarktregal', 1, 8],
    ['baumarktregal', 3, 8],
    ['baumarktregal', 5, 8],
    ['farbregal', 1, 11],
    ['farbregal', 3, 11],
    ['farbregal', 5, 11],
    ['farbmischer', 8, 11],
    ['infotheke', 1, 14],
    ['kasse', 5, 14],
    ['einkaufswagen', 8, 15],
    // Gasflaschenlager: fünf Flaschen, die vorderste nahe der Wand zur Warenannahme
    ['gasflasche', 11, 8],
    ['gasflasche', 12, 8],
    ['gasflasche', 11, 9],
    ['gasflasche', 12, 9],
    ['gasflasche', 12, 10],
    // Warenannahme
    ['palette', 12, 14],
    ['palette', 12, 15],
    ['hubwagen', 10, 14],
    ['saecke', 12, 13]
  ],
  truck: 4,
  luefter: [7, 19],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[8, 19], [9, 19]],
  schlauchtrupp: [[9, 18], [8, 18]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 18],
  start: [
    [6, 18],
    [6, 19]
  ],
  feuer: [
    // Farbenregal, Werkzeugregal
    ['verkauf', [[1, 11], [2, 11]], .2],
    ['verkauf', [[5, 8], [6, 8]], .1],
    // Plattensäge, Holzstapel
    ['holz', [[2, 3], [3, 3]], .15],
    ['holz', [[4, 1]], .1],
    // Palette in der Warenannahme
    ['waren', [[12, 14], [12, 15]], .2],
    // Pflanzentisch, Kaffeeküche
    ['garten', [[7, 1], [7, 2]], .1],
    ['personal', [[10, 1], [11, 1]], .15]
  ],
  // Brennt es im Verkaufsraum oder in der Gartenabteilung, sind alle hinter geschlossenen Türen; sonst können Kunden noch zwischen den Regalen sein.
  personen: [
    {k: 'adult', look: 'baumarktkraft', n: 'Mitarbeiter', at: brandraum => brandraum === 'holz' ? [[10, 3], [11, 4], [11, 2]] : brandraum === 'garten' ? [[10, 13], [11, 13], [11, 14]] : [[1, 2], [4, 3], [4, 4], [2, 5]], wach: .5},
    {k: 'adult', look: 'gast', n: 'Kunde', at: brandraum => brandraum === 'verkauf' ? [[1, 1], [1, 4], [5, 2]] : brandraum === 'garten' ? [[11, 15], [10, 16], [11, 16]] : [[2, 10], [4, 9], [2, 12], [2, 13]], wach: .5},
    {k: 'adult', look: 'baumarktkraft', n: 'Lagerist', at: brandraum => brandraum === 'waren' ? [[10, 3], [11, 4], [12, 3]] : [[11, 12], [10, 13], [11, 14], [11, 16]], wach: .5, schwer: true}
  ],
  // Liefert den Text der Lagemeldung des Einsatzleiters für diesen Einsatz.
  // Setzt Brandraum, Zahl der Vermissten und – falls jemand wach ist – einen Zusatzsatz in eine Vorlage ein.
  lage: (einsatz, wach) => `Lagemeldung: Brand ${RAUM_NAME_IN[einsatz.fireRoom]} des Baumarkts, rechts hinter der Warenannahme liegt ein Gasflaschenlager. ${einsatz.persons.length > 2 ? 'Zwei Mitarbeiter und ein Kunde' : 'Ein Mitarbeiter und ein Kunde'} werden vermisst.${wach ? ' Eine Person hat per Handy angerufen und ist noch ansprechbar.' : ''}`,
  zugang: 'über den Haupteingang',
  nbName: 'Marktleiter',
  katze: [],
  nb: brandraum => brandraum === 'holz'
    ? '„Im Holzzuschnitt brennt es! Mein Kollege macht gerade Pause im Personalraum. Und ein Kunde muss noch zwischen den Regalen sein!“'
    : brandraum === 'verkauf'
      ? '„Mein Kollege hat gerade einem Kunden Bretter zugesägt. Die beiden sind noch hinten im Holzzuschnitt!“'
      : brandraum === 'garten'
        ? '„Mein Kollege hat gerade einem Kunden beim Verladen geholfen. Die beiden müssen noch in der Warenannahme sein!“'
        : '„Mein Kollege ist noch hinten im Holzzuschnitt. Und ein Kunde muss noch irgendwo zwischen den Regalen sein!“'
};
