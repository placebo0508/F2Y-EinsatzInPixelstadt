/* =====================================================================
   F2Y – Feuer in Pixelstadt · haus.js
   ---------------------------------------------------------------------
   Das Einsatzobjekt: Grundriss, Räume, Möbel, Türen und Fenster.
   Die Daten jedes Einsatzes stehen in js/einsaetze/*.js (LEVELS).
   useLevel(key) baut daraus die gemeinsamen Tabellen, mit denen der Rest
   des Spiels arbeitet:

     LEVEL  der aktuelle Einsatz (Daten aus LEVELS)
     MAP    für jede Kachel {t: Typ, ch, room, fl: Boden, f: Möbelnummer oder -1}
     DOORS, WINS        alle Türen und Fenster (Kachelnummern)
     RAUM_KACHELN, RAUM_TUEREN, RAUM_FENSTER   je Raum: Kacheln, Türen, Fenster
     RAUM_ZONE                                 je Raum: alle ohne Tür verbundenen Räume (mit ihm selbst)
     RAUM_NAME, RAUM_NAME_IN, RAUM_NAME_ZU        Raumnamen: „Küche“, „in der Küche“, „zur Küche“
     RAUM_BODEN                 Bodenbelag je Raum
     MOEBEL_LISTE                Möbel [Art, x, y]
     VERKEHRSWEGE                Verkehrswege (Flure, Treppenräume)
     PLANE, PLANE_SET        Sicherheitstrupp auf der gelben Plane (nicht begehbar)
     SCHLAUCHTRUPP_PLATZ     Wartefelder des Schlauchtrupps neben dem Eingang (begehbar)
     HAUS_ZUGAENGE                alle Zugänge von draußen (Haustür H, Rolltor R; immer offen)
     LUEFTER_ZUGAENGE                 Zugang am Lüfter (dort bläst der Lüfter hinein)
     GASFLASCHEN                 Möbelnummern der Gasflaschen (Propan, Schweißwagen)

   Größe: SPALTEN × REIHEN Kacheln (sprites.js), davon HAUS_REIHEN Reihen Gebäude und
   darunter immer zwei Reihen Straße mit dem Löschfahrzeug.
   ===================================================================== */

// Möbel, in denen sich das Kind verstecken kann, mit Text beim Durchsuchen
const VERSTECK = {
  bett: 'Unter dem Bett',
  doppelbett: 'Unter dem Doppelbett',
  schrank: 'Im Kleiderschrank',
  // Seitlich stehende Varianten (objekte.js)
  bettlinks: 'Unter dem Bett',
  bettrechts: 'Unter dem Bett',
  doppelbettlinks: 'Unter dem Doppelbett',
  doppelbettrechts: 'Unter dem Doppelbett',
  schranklinks: 'Im Kleiderschrank',
  schrankrechts: 'Im Kleiderschrank',
  wanne: 'In der Badewanne',
  dusche: 'In der Dusche',
  umkleidekabine: 'In der Umkleidekabine'
};

// Verstecke, in denen nur Erwachsene sein können (personen.versteck in den Einsatzdateien), nie ein Kind
const NUR_ERWACHSENE = {
  umkleidekabine: 1
};

// Hohe Möbel, die beim Zeichnen über die Kachel darüber ragen
const HOHE_MOEBEL = {
  schrank: 1,
  schranklinks: 1,
  schrankrechts: 1,
  regal: 1,
  kuehlschrank: 1
};

// Flache Dinge, über die man gehen kann (zählen nicht als Möbel)
const FLACH = {
  fussmatte: 1
};

// Rauchstufen 0–3 als Text
const RAUCH_STUFEN_TEXT = ['rauchfrei', 'leichter Rauch', 'dichter Rauch', 'sehr dichter Rauch'];

// Umrechnung Kachelnummer ↔ Koordinaten: kachelNr(x,y) → Nummer, kachelSpalte/kachelZeile → x/y, imSpielfeld = innerhalb des Spielfelds?
// Die Kacheln sind zeilenweise durchnummeriert, daher genügen Multiplikation, Rest und ganzzahlige Division mit der Breite C.
const kachelNr = (x, y) => y * SPALTEN + x,
  kachelSpalte = kachel => kachel % SPALTEN,
  kachelZeile = kachel => (kachel / SPALTEN) | 0,
  imSpielfeld = (x, y) => x >= 0 && y >= 0 && x < SPALTEN && y < REIHEN;

// Liefert den Manhattan-Abstand zweier Kacheln.
// Addiert die Beträge der Differenzen in x- und y-Richtung.
const kachelAbstand = (kachelA, kachelB) => Math.abs(kachelSpalte(kachelA) - kachelSpalte(kachelB)) + Math.abs(kachelZeile(kachelA) - kachelZeile(kachelB));

// Tabellen des aktuellen Einsatzes (werden von useLevel neu gefüllt)
let LEVEL = null,
  NACHBAR_TABELLE = [],
  MAP = [],
  DOORS = [],
  WINS = [],
  RAUM_KACHELN = {},
  RAUM_TUEREN = {},
  RAUM_ZONE = {},
  RAUM_FENSTER = {},
  RAUM_NAME = {},
  RAUM_NAME_IN = {},
  RAUM_NAME_ZU = {},
  RAUM_BODEN = {},
  MOEBEL_LISTE = [],
  VERKEHRSWEGE = new Set(),
  PLANE = [],
  VERTEILER_KACHEL = -1,
  PLANE_SET = new Set(),
  SCHLAUCHTRUPP_PLATZ = [],
  HAUS_ZUGAENGE = [],
  LUEFTER_ZUGAENGE = [],
  GASFLASCHEN = [];

// Möbel, die als Gasflasche gelten (Regel „Gasflasche“ in regeln.js)
const GASFLASCHEN_ARTEN = {
  gasflasche: 'Propangasflasche',
  schweisswagen: 'Gasflaschen am Schweißwagen'
};

// Liefert die (bis zu) vier direkten Nachbarn einer Kachel.
// Schlägt sie in der von useLevel vorberechneten Tabelle NACHBAR_TABELLE nach.
const nachbarKacheln = kachel => NACHBAR_TABELLE[kachel];

// Prüft, ob an (x,y) eine Wand oder ein Fenster ist.
// Schaut innerhalb des Spielfelds den Kacheltyp in MAP nach.
const istWandOderFenster = (x, y) => imSpielfeld(x, y) && (MAP[kachelNr(x, y)].t === 'wall' || MAP[kachelNr(x, y)].t === 'win');

// Prüft, ob die Kachel draußen liegt (Straße oder Fahrzeug).
// Vergleicht dazu den Kacheltyp in MAP.
const isOut = kachel => MAP[kachel].t === 'out' || MAP[kachel].t === 'truck';

// Liefert alle Kacheln, die ein Möbelstück belegt.
// Läuft über Breite und Höhe der Möbelart (MOEBEL) ab der linken oberen Ecke.
const alleMoebelKacheln = moebelNr => {
  const [art, x, y] = MOEBEL_LISTE[moebelNr], kacheln = [];
  for (let dy = 0; dy < MOEBEL[art].h; dy++)
    for (let dx = 0; dx < MOEBEL[art].w; dx++) kacheln.push(kachelNr(x + dx, y + dy));

  return kacheln
};

// Liefert die erste (linke obere) Kachel eines Möbelstücks.
// Rechnet die gespeicherten Koordinaten in eine Kachelnummer um.
const ersteMoebelKachel = moebelNr => kachelNr(MOEBEL_LISTE[moebelNr][1], MOEBEL_LISTE[moebelNr][2]);

// Lädt einen Einsatz: setzt die Spielfeldgröße und baut alle Tabellen (MAP, Räume, Türen, Fenster …) neu auf.
// Liest Grundriss, Raumplan und Möbel aus LEVELS und leitet daraus Kacheldaten, Nachbarn und Raumlisten ab.
// Danach müssen gezwischenspeicherte Zeichenebenen neu entstehen (resetLayers).
// Einsätze, die nicht zufällig gewählt werden (Übungsanlage, siehe uebung.js)
const SONDER_LEVELS = {};

function useLevel(key) {
  const levelDaten = LEVELS[key] || SONDER_LEVELS[key] || LEVELS.efh;
  LEVEL = levelDaten;
  HAUS_REIHEN = levelDaten.plan.length;
  SPALTEN = levelDaten.plan[0].length;
  REIHEN = HAUS_REIHEN + 2;
  BILD_BREITE = SPALTEN * KACHEL_PX;
  BILD_HOEHE = REIHEN * KACHEL_PX;
  KACHEL_ANZAHL = SPALTEN * REIHEN;

  // Nachbarn
  NACHBAR_TABELLE = [];
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++) {
    const x = kachelSpalte(kachel),
      y = kachelZeile(kachel),
      nachbarn = [];
    if (x > 0) nachbarn.push(kachel - 1);
    if (x < SPALTEN - 1) nachbarn.push(kachel + 1);
    if (y > 0) nachbarn.push(kachel - SPALTEN);
    if (y < REIHEN - 1) nachbarn.push(kachel + SPALTEN);
    NACHBAR_TABELLE.push(nachbarn)
  }

  // Räume und Namen
  RAUM_NAME = {};
  RAUM_NAME_IN = {};
  RAUM_NAME_ZU = {};
  RAUM_BODEN = {};
  for (const kuerzel in levelDaten.rooms) {
    const [raum, raumName, textIn, textZu, bodenBelag] = levelDaten.rooms[kuerzel];
    RAUM_NAME[raum] = raumName;
    RAUM_NAME_IN[raum] = textIn;
    RAUM_NAME_ZU[raum] = textZu;
    RAUM_BODEN[raum] = bodenBelag
  }
  VERKEHRSWEGE = new Set(levelDaten.flure || []);
  MOEBEL_LISTE = levelDaten.moebel;

  // MAP aus Grundriss, Raumplan und Bodenausnahmen
  MAP = [];
  for (let y = 0; y < REIHEN; y++)
    for (let x = 0; x < SPALTEN; x++) {
      let typ, zeichen = '';
      if (y >= HAUS_REIHEN) typ = x <= levelDaten.truck ? 'truck' : 'out';
      else {
        zeichen = levelDaten.plan[y][x];
        typ = zeichen === '.' ? 'floor' : zeichen === 'W' ? 'wall' : (zeichen === 'A' || zeichen === 'B') ? 'win' : 'door'
      }

      const raum = typ === 'floor' ? levelDaten.rooms[levelDaten.raum[y][x]][0] : null;
      let boden = raum ? RAUM_BODEN[raum] : null;
      if (raum)
        for (const [x0, y0, x1, y1, belag] of levelDaten.boden || [])
          if (x >= x0 && x <= x1 && y >= y0 && y <= y1) boden = belag;

      MAP.push({
        t: typ,
        ch: zeichen,
        room: raum,
        fl: boden,
        f: -1
      })
    }
  MOEBEL_LISTE.forEach(([art, x, y], moebelNr) => {
    if (FLACH[art]) return;
    for (let dy = 0; dy < MOEBEL[art].h; dy++)
      for (let dx = 0; dx < MOEBEL[art].w; dx++) MAP[kachelNr(x + dx, y + dy)].f = moebelNr
  });

  // Räume ohne Tür dazwischen (z. B. offene Küche am Wohnzimmer) bilden zusammen eine Zone
  RAUM_ZONE = {};
  for (const raum in RAUM_NAME) RAUM_ZONE[raum] = [raum];
  MAP.forEach((feld, kachel) => {
    if (!feld.room) return;
    for (const nachbar of nachbarKacheln(kachel)) {
      const anderer = MAP[nachbar].room;
      if (!anderer || RAUM_ZONE[feld.room].includes(anderer)) continue;
      const zone = RAUM_ZONE[feld.room].concat(RAUM_ZONE[anderer]);
      zone.forEach(raum => RAUM_ZONE[raum] = zone)
    }
  });

  // Türen und Fenster sammeln; je Raum Kacheln, Türen, Fenster
  DOORS = [];
  WINS = [];
  RAUM_KACHELN = {};
  RAUM_TUEREN = {};
  RAUM_FENSTER = {};
  for (const raum in RAUM_NAME) {
    RAUM_KACHELN[raum] = [];
    RAUM_TUEREN[raum] = [];
    RAUM_FENSTER[raum] = []
  }
  MAP.forEach((feld, kachel) => {
    const x = kachelSpalte(kachel),
      y = kachelZeile(kachel);
    if (feld.room) RAUM_KACHELN[feld.room].push(kachel);

    if (feld.t === 'door') {
      const senkrecht = istWandOderFenster(x, y - 1) && istWandOderFenster(x, y + 1) && y < HAUS_REIHEN - 1;
      feld.vert = senkrecht;
      feld.haus = feld.ch === 'H' || feld.ch === 'R';
      feld.rolltor = feld.ch === 'R';
      feld.sides = senkrecht ? [kachelNr(x - 1, y), kachelNr(x + 1, y)] : [kachelNr(x, y - 1), kachelNr(x, y + 1)];
      DOORS.push(kachel);
      feld.sides.forEach(seite => {
        const raum = MAP[seite].room;
        if (raum && !RAUM_TUEREN[raum].includes(kachel)) RAUM_TUEREN[raum].push(kachel)
      })
    }

    if (feld.t === 'win') {
      const senkrecht = feld.ch === 'B';
      const kandidaten = senkrecht ? [
        [x - 1, y],
        [x + 1, y]
      ] : [
        [x, y + 1],
        [x, y - 1]
      ];
      const innen = kandidaten.find(([innenX, innenY]) => imSpielfeld(innenX, innenY) && MAP[kachelNr(innenX, innenY)].t === 'floor');
      feld.vert = senkrecht;
      feld.ins = kachelNr(innen[0], innen[1]);
      feld.wroom = MAP[feld.ins].room;
      WINS.push(kachel);
      RAUM_FENSTER[feld.wroom].push(kachel)
    }
  });
  HAUS_ZUGAENGE = DOORS.filter(kachel => MAP[kachel].haus);

  // Der Lüfter bläst nur in den Zugang direkt vor ihm (Abstand höchstens 2)
  const luefter = kachelNr(levelDaten.luefter[0], levelDaten.luefter[1]);
  LUEFTER_ZUGAENGE = HAUS_ZUGAENGE.filter(kachel => kachelAbstand(kachel, luefter) <= 2);
  if (!LUEFTER_ZUGAENGE.length) LUEFTER_ZUGAENGE = HAUS_ZUGAENGE.slice();

  GASFLASCHEN = MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => GASFLASCHEN_ARTEN[MOEBEL_LISTE[moebelNr][0]]);
  PLANE = levelDaten.plane.map(([x, y]) => kachelNr(x, y));
  VERTEILER_KACHEL = kachelNr(...(levelDaten.vert || levelDaten.start[0]));
  PLANE_SET = new Set(PLANE);
  SCHLAUCHTRUPP_PLATZ = (levelDaten.schlauchtrupp || []).map(([x, y]) => kachelNr(x, y));

  if (typeof resetLayers === 'function') resetLayers()
}
useLevel('efh');
