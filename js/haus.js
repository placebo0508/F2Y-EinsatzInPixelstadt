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
     ROOMT, RDOORS, RWINS   je Raum: Kacheln, Türen, Fenster
     RN, RIN, RZU        Raumnamen: „Küche“, „in der Küche“, „zur Küche“
     FLR                 Bodenbelag je Raum
     FURN                Möbel [Art, x, y]
     CORR                Verkehrswege (Flure, Treppenräume)
     PLANE, PLSET        Wartepunkte auf der gelben Plane
     HAUS                alle Zugänge von draußen (Haustür H, Rolltor R; immer offen)
     FAN                 Zugang am Lüfter (dort bläst der Lüfter hinein)
     GAS                 Möbelnummern der Gasflaschen (Propan, Schweißwagen)

   Größe: C × R Kacheln (sprites.js), davon HR Reihen Gebäude und
   darunter immer zwei Reihen Straße mit dem Löschfahrzeug.
   ===================================================================== */

// Möbel, in denen sich das Kind verstecken kann, mit Text beim Durchsuchen
const VERSTECK = {
  bett: 'Unter dem Bett',
  doppelbett: 'Unter dem Doppelbett',
  schrank: 'Im Kleiderschrank',
  wanne: 'In der Badewanne',
  dusche: 'In der Dusche'
};

// Hohe Möbel, die beim Zeichnen über die Kachel darüber ragen
const TALL = {
  schrank: 1,
  regal: 1,
  kuehlschrank: 1
};

// Flache Dinge, über die man gehen kann (zählen nicht als Möbel)
const FLACH = {
  fussmatte: 1
};

// Rauchstufen 0–3 als Text
const SMN = ['rauchfrei', 'leichter Rauch', 'dichter Rauch', 'sehr dichter Rauch'];

// Kachelnummer ↔ Koordinaten: id(x,y) → Nummer, tx/ty → x/y, inb = innerhalb des Spielfelds?
const id = (x, y) => y * C + x,
  tx = i => i % C,
  ty = i => (i / C) | 0,
  inb = (x, y) => x >= 0 && y >= 0 && x < C && y < R;

// Manhattan-Abstand zweier Kacheln
const md = (a, b) => Math.abs(tx(a) - tx(b)) + Math.abs(ty(a) - ty(b));

// Tabellen des aktuellen Einsatzes (werden von useLevel neu gefüllt)
let LEVEL = null,
  NB = [],
  MAP = [],
  DOORS = [],
  WINS = [],
  ROOMT = {},
  RDOORS = {},
  RWINS = {},
  RN = {},
  RIN = {},
  RZU = {},
  FLR = {},
  FURN = [],
  CORR = new Set(),
  PLANE = [],
  VERT = -1,
  PLSET = new Set(),
  HAUS = [],
  FAN = [],
  GAS = [];

// Möbel, die als Gasflasche gelten (Regel „Gasflasche“ in regeln.js)
const GASK = {
  gasflasche: 'Propangasflasche',
  schweisswagen: 'Gasflaschen am Schweißwagen'
};

// Die vier direkten Nachbarn einer Kachel
const nb4 = i => NB[i];

// Wand oder Fenster an (x,y)?
const isWallT = (x, y) => inb(x, y) && (MAP[id(x, y)].t === 'wall' || MAP[id(x, y)].t === 'win');

// Liegt die Kachel draußen (Straße oder Fahrzeug)?
const isOut = i => MAP[i].t === 'out' || MAP[i].t === 'truck';

// Alle Kacheln eines Möbelstücks; furnTile = seine erste Kachel
const furnTiles = n => {
  const [k, x, y] = FURN[n], o = [];
  for (let b = 0; b < M[k].h; b++)
    for (let a = 0; a < M[k].w; a++) o.push(id(x + a, y + b));
  return o
};
const furnTile = n => id(FURN[n][1], FURN[n][2]);

/** Einsatz key laden: Spielfeldgröße setzen und alle Tabellen neu aufbauen.
 *  Danach müssen gezwischenspeicherte Zeichenebenen neu entstehen (resetLayers). */
function useLevel(key) {
  const L = LEVELS[key] || LEVELS.efh;
  LEVEL = L;
  HR = L.plan.length;
  C = L.plan[0].length;
  R = HR + 2;
  W = C * T;
  H = R * T;
  N = C * R;
  // Nachbarn
  NB = [];
  for (let i = 0; i < N; i++) {
    const x = tx(i),
      y = ty(i),
      o = [];
    if (x > 0) o.push(i - 1);
    if (x < C - 1) o.push(i + 1);
    if (y > 0) o.push(i - C);
    if (y < R - 1) o.push(i + C);
    NB.push(o)
  }
  // Räume und Namen
  RN = {};
  RIN = {};
  RZU = {};
  FLR = {};
  for (const k in L.rooms) {
    const [r, n, i, z, f] = L.rooms[k];
    RN[r] = n;
    RIN[r] = i;
    RZU[r] = z;
    FLR[r] = f
  }
  CORR = new Set(L.flure || []);
  FURN = L.moebel;
  // MAP aus Grundriss, Raumplan und Bodenausnahmen
  MAP = [];
  for (let y = 0; y < R; y++)
    for (let x = 0; x < C; x++) {
      let t, ch = '';
      if (y >= HR) t = x <= L.truck ? 'truck' : 'out';
      else {
        ch = L.plan[y][x];
        t = ch === '.' ? 'floor' : ch === 'W' ? 'wall' : (ch === 'A' || ch === 'B') ? 'win' : 'door'
      }
      const room = t === 'floor' ? L.rooms[L.raum[y][x]][0] : null;
      let fl = room ? FLR[room] : null;
      if (room)
        for (const [x0, y0, x1, y1, b] of L.boden || [])
          if (x >= x0 && x <= x1 && y >= y0 && y <= y1) fl = b;
      MAP.push({
        t,
        ch,
        room,
        fl,
        f: -1
      })
    }
  FURN.forEach(([k, x, y], n) => {
    if (FLACH[k]) return;
    for (let b = 0; b < M[k].h; b++)
      for (let a = 0; a < M[k].w; a++) MAP[id(x + a, y + b)].f = n
  });
  // Türen und Fenster sammeln; je Raum Kacheln, Türen, Fenster
  DOORS = [];
  WINS = [];
  ROOMT = {};
  RDOORS = {};
  RWINS = {};
  for (const r in RN) {
    ROOMT[r] = [];
    RDOORS[r] = [];
    RWINS[r] = []
  }
  MAP.forEach((q, i) => {
    const x = tx(i),
      y = ty(i);
    if (q.room) ROOMT[q.room].push(i);
    if (q.t === 'door') {
      const vert = isWallT(x, y - 1) && isWallT(x, y + 1) && y < HR - 1;
      q.vert = vert;
      q.haus = q.ch === 'H' || q.ch === 'R';
      q.rolltor = q.ch === 'R';
      q.sides = vert ? [id(x - 1, y), id(x + 1, y)] : [id(x, y - 1), id(x, y + 1)];
      DOORS.push(i);
      q.sides.forEach(s => {
        const r = MAP[s].room;
        if (r && !RDOORS[r].includes(i)) RDOORS[r].push(i)
      })
    }
    if (q.t === 'win') {
      const vert = q.ch === 'B';
      const cand = vert ? [
        [x - 1, y],
        [x + 1, y]
      ] : [
        [x, y + 1],
        [x, y - 1]
      ];
      const c = cand.find(([a, b]) => inb(a, b) && MAP[id(a, b)].t === 'floor');
      q.vert = vert;
      q.ins = id(c[0], c[1]);
      q.wroom = MAP[q.ins].room;
      WINS.push(i);
      RWINS[q.wroom].push(i)
    }
  });
  HAUS = DOORS.filter(i => MAP[i].haus);
  // Der Lüfter bläst nur in den Zugang direkt vor ihm (Abstand höchstens 2)
  const lf = id(L.luefter[0], L.luefter[1]);
  FAN = HAUS.filter(i => md(i, lf) <= 2);
  if (!FAN.length) FAN = HAUS.slice();
  GAS = FURN.map((f, n) => n).filter(n => GASK[FURN[n][0]]);
  PLANE = L.plane.map(([x, y]) => id(x, y));
  VERT = id(...(L.vert || L.start[0]));
  PLSET = new Set(PLANE);
  if (typeof resetLayers === 'function') resetLayers()
}
useLevel('efh');
