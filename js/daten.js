/* =====================================================================
   F2Y – Feuer in Pixelstadt · daten.js
   ---------------------------------------------------------------------
   Spielstand, Einstellungen und das Erzeugen eines Einsatzes.

   S      aktueller Zustand im Browserfenster (Bildschirm, gepackte Ausrüstung,
          laufender Einsatz S.m, letzter Bericht S.rep)
   STORE  dauerhafter Spielstand im Browser (localStorage 'innenangriff-v1'):
          Bestwert, Abzeichen, Profil, Brandschutzbudget, Gerätehaus, Leben
   DIFF   Schwierigkeitsgrade: cap = höchster erreichbarer Dienstgrad,
          rate = Euro je 100 Punkte, start = Startbudget, np = Anzahl Vermisste,
          bd = Hitze, ab der beim Öffnen eine Rauchgasexplosion droht,
          fo = Hitze, ab der ein belüfteter Brandraum durchzündet (Flashover),
          warn = Truppmann meldet den Rollover (Flammen in der Rauchschicht),
          flz = Hitze im Flur, ab der die Brandlast an Fliesenkacheln (Decke, Wände) Feuer fängt
   ITEMS  Ausrüstung mit Gewicht, Mindest- und Höchstzahl und Beschreibung
   ===================================================================== */
// Zustand der laufenden Sitzung (geht beim Neuladen verloren, außer über die Wiederherstellung in start.js)
let S = {
  scr: 'title',
  kit: {
    schlauch: 2,
    halligan: 0,
    vorhang: 1,
    wbk: 1,
    lampe: 0,
    haube: 2,
    tuch: 1,
    leine: 0,
    luefter: 1,
    rtrupp: 0
  },
  m: null,
  rep: null,
  mute: false
};

// Dauerhafter Spielstand; wird unten aus dem Browser geladen und mit saveStore() gespeichert
let STORE = {
  best: -1,
  got: [],
  v2: 1,
  prof: null,
  cash: 0,
  inv: null
};

// Gespeicherten Stand laden; alte Spielstände (ohne v2) werden auf die neue Dienstgrad-Zählung umgestellt
try {
  const v = JSON.parse(localStorage.getItem('innenangriff-v1') || 'null');
  if (v) {
    if (!v.v2) {
      v.best = v.best >= 0 ? v.best + 1 : -1;
      v.got = (v.got || []).map(k => k + 1);
      v.v2 = 1
    }
    STORE = {
      ...STORE,
      ...v
    }
  }
} catch (e) {}
if (!STORE.prof) STORE.prof = {
  name: '',
  g: 'm',
  ff: '',
  set: 0
};
if (STORE.prof.set && !STORE.prof.d) STORE.prof.set = 0;

// Schwierigkeitsgrade Leicht / Mittel / Schwer (Bedeutung der Felder siehe Kopf der Datei)
const DIFF = {
  l: {
    n: 'Leicht',
    w: 'Dorffeuerwehr',
    img: 'img/titel.webp',
    cap: 6,
    rate: 0,
    start: 0,
    np: 2,
    bd: 9,
    fo: 12,
    flz: 99,
    smk: 2,
    smg: 1,
    hf: .5,
    hpf: 1,
    warn: true
  },
  m: {
    n: 'Mittel',
    w: 'Landfeuerwehr',
    img: 'img/land.jpg',
    cap: 9,
    rate: 10,
    start: 250,
    np: 2,
    bd: 7,
    fo: 11,
    flz: 7,
    smk: 3,
    smg: 1,
    hf: .7,
    hpf: 2.2,
    warn: true
  },
  s: {
    n: 'Schwer',
    w: 'Stützpunktfeuerwehr',
    img: 'img/stadt.jpg',
    cap: 11,
    rate: 20,
    start: 0,
    np: 3,
    bd: 6,
    fo: 10,
    flz: 6,
    smk: 4,
    smg: 2,
    hf: .85,
    hpf: 3,
    warn: false
  }
};

// Ab dieser Hitze züngeln in einem belüfteten Brandraum Flammen durch die Rauchschicht (Rollover)
const ROLL = 8;
// Punkte je bar unter 50, wenn ein Trupp mit ≤ 45 bar (roter Bereich) das Haus verlässt
const RED_PEN = 30;
// Restluft-Bonus: Punkte je bar über 50 beim letzten Verlassen des Hauses (höchstens RESTMAX)
const REST_PT = 2,
  RESTMAX = 500;

// Schwellen des laufenden Einsatzes (im Brandverlauf gelten die Werte von Schwer)
const thr = () => DIFF[S.m && S.m.diff || 'm'];

// Aktueller Schwierigkeitsgrad; im Zuschauen-Modus immer Mittel, im Brandverlauf Schwer. DF() liefert seine Einstellungen.
const dKey = () => S.sim ? 's' : S.watch ? 'm' : (STORE.prof.d || 'm'),
  DF = () => DIFF[dKey()];

// Höchstzahl je Ausrüstungsteil (so viel liegt auf dem Fahrzeug)
const FULL = {
  schlauch: 4,
  halligan: 1,
  vorhang: 2,
  wbk: 1,
  lampe: 1,
  haube: 3,
  tuch: 1,
  leine: 1,
  luefter: 1,
  rtrupp: 1
};

// Kaufpreise im Gerätehaus in Euro
const PRICE = {
  schlauch: 200,
  halligan: 300,
  vorhang: 400,
  wbk: 1200,
  lampe: 80,
  haube: 60,
  tuch: 120,
  leine: 160,
  luefter: 1500,
  rtrupp: 1000
};

// Gerätehaus beim Start: nur ein C-Schlauch
const INV0 = () => ({
  schlauch: 1,
  halligan: 0,
  vorhang: 0,
  wbk: 0,
  lampe: 0,
  haube: 0,
  tuch: 0,
  leine: 0,
  luefter: 0,
  rtrupp: 0
});
if (!STORE.inv) STORE.inv = INV0();
for (const k in FULL)
  if (STORE.inv[k] == null) STORE.inv[k] = 0;
if (STORE.lives == null) STORE.lives = 3;

// Muss Ausrüstung gekauft werden? Nicht auf Leicht und nicht im Zuschauen-Modus.
const shop = () => !S.watch && dKey() !== 'l';

// Was darf eingepackt werden: Bestand im Gerätehaus oder alles
const avail = () => shop() ? {
  ...STORE.inv
} : {
  ...FULL
};

// Gepackte Ausrüstung auf das Verfügbare begrenzen (mindestens ein Schlauch)
function clampKit() {
  const a = avail();
  for (const k in FULL) S.kit[k] = Math.max(k === 'schlauch' ? 1 : 0, Math.min(S.kit[k] | 0, a[k]))
}

// Spielstand im Browser speichern
const saveStore = () => {
  try {
    localStorage.setItem('innenangriff-v1', JSON.stringify(STORE))
  } catch (e) {}
};

// Ausrüstung: [Schlüssel, Name, Gewicht kg, Minimum, Maximum, Beschreibung]
const ITEMS = [
  ['schlauch', 'C-Schlauch je 15 m', 6, 1, 4, 'Pflicht. Liegt hinter dem Trupp und zeigt den Rückweg.'],
  ['rohr', 'Hohlstrahlrohr', 2, 1, 1, 'Pflicht. Sprühstoß kühlt Rauchgase, Sprühstrahl löscht – bis 3 Felder weit in freier Sichtlinie.'],
  ['funk', 'Funkgerät', 0, 1, 1, 'Pflicht. Lagemeldungen und Drucklüfter anfordern.'],
  ['halligan', 'Halligan-Tool', 7, 0, 1, 'Bricht abgeschlossene Türen auf. Die Tür ist danach kaputt.'],
  ['vorhang', 'Rauchvorhang', 6, 0, 2, 'In eine Tür gesetzt, hält er leichten Rauch auf. Dichter Rauch sickert langsam durch wie bei einer geschlossenen Tür. Danach kontaminiert – wird ausgetauscht.'],
  ['wbk', 'Wärmebildkamera', 2, 0, 1, 'Sieht durch Rauch, zeigt Personen und Glut. Akku 12 Runden – sparsam einschalten.'],
  ['lampe', 'Taschenlampe', .5, 0, 1, 'Mehr Sicht in leichtem Rauch.'],
  ['haube', 'Fluchthaube', 1, 0, 3, 'Schützt Gerettete vor Rauch.'],
  ['tuch', 'Tragetuch', 3, 0, 1, 'Tragen kostet 2 statt 3 AP pro Feld.'],
  ['leine', 'Feuerwehrleine 10 m', 3, 0, 1, 'Sichert den Weg ohne Strahlrohr, bis 10 m.'],
  ['luefter', 'Drucklüfter', 0, 0, 1, 'Steht vor der Haustür. Per Funk starten: drückt Rauch durch offene Fenster hinaus, wenn der Weg frei ist. Ohne Abluft drückt er ihn in andere Räume.'],
  ['rtrupp', 'Zusätzlicher Trupp', 0, 0, 1, 'Steht neben der Haustür in Bereitschaft. Einmal pro Einsatz per Funk anfordern: holt eine Person, die am Schlauch oder an der Leine liegt.']
];

// Gesamtgewicht der Ausrüstung in kg (Strahlrohr und Funkgerät zählen fest 2 kg)
const weight = k => k.schlauch * 6 + 2 + k.halligan * 7 + k.vorhang * 6 + k.wbk * 2 + k.lampe * .5 + k.haube + k.tuch * 3 + k.leine * 3;

// Gewichtsgrenze des Trupps in kg
const BUD = 32;

// Zahl im deutschen Format, z. B. 16.067
const fmt = n => Math.round(n).toLocaleString('de-DE');

/* ---------- Einsatz erzeugen ---------- */
// Straßennamen für die Alarmmeldung auf dem Pager (Zusatzinfos stehen beim Einsatz)
const STR = ['Ahornweg', 'Lindenstraße', 'Am Spritzenhaus', 'Brunnengasse', 'Kastanienallee', 'Mühlweg', 'Gartenstraße', 'Birkenring', 'Am Pixelpark', 'Holunderweg', 'Rosengasse', 'Eichendorffstraße'];

/** Nächsten Einsatz zufällig wählen (nie zweimal hintereinander derselbe) und laden.
 *  keep = true: die Wahl nicht im Spielstand merken (Zuschauen). */
function nextLevel(keep) {
  const ks = Object.keys(LEVELS),
    last = STORE.lastLvl,
    pool = ks.length > 1 ? ks.filter(k => k !== last) : ks,
    // Zum Testen: index.html?lvl=werkstatt erzwingt einen Einsatz
    force = new URLSearchParams(location.search).get('lvl'),
    k = force && LEVELS[force] ? force : pick(pool);
  if (!keep) {
    STORE.lastLvl = k;
    saveStore()
  }
  useLevel(k)
}

/** Erzeugt einen neuen Einsatz mit der gepackten Ausrüstung kit.
 *  - Türen zufällig offen, zu oder abgeschlossen
 *  - Brandraum nach Wahrscheinlichkeit (FS), das Feuer brennt 4 Runden vor
 *  - Erwachsener (50 % ansprechbar), Kind in einem Versteck, auf Schwer eine ältere Person
 *  - Katze immer im Haus, aber nicht im Brandraum
 *  - Lagemeldung (m.lage) und Alarmtext für den Pager (m.alarm)
 *  Rückgabe: der Einsatz-Zustand m (wird zu S.m). */
function makeMission(kit) {
  const m = {
    ver: 1,
    round: 1,
    ap: 6,
    air: 300,
    used: 0,
    kit: {
      ...kit
    },
    maxHose: kit.schlauch * 15,
    tf: id(...LEVEL.start[0]),
    tm: id(...LEVEL.start[1]),
    hose: [id(...LEVEL.start[0])],
    nozzle: true,
    noz: -1,
    leine: [],
    leineOn: false,
    leineUsed: false,
    smoke: Array(N).fill(0),
    fire: Array(N).fill(0),
    expo: Array(N).fill(0),
    burnt: Array(N).fill(0),
    seen: Array(N).fill(0),
    vis: Array(N).fill(0),
    doors: {},
    wins: {},
    heat: {},
    cool: {},
    persons: [],
    fol: [],
    cat: null,
    carry: -1,
    searched: [],
    fan: false,
    wbk: false,
    bat: 12,
    hoodUsed: 0,
    vUsed: 0,
    vSet: 0,
    puddle: {},
    fanBad: {},
    lost: 0,
    rt: kit.rtrupp ? {
      st: 'ready',
      a: PLANE[2],
      b: PLANE[3],
      p: -1
    } : null,
    pen: {
      wasser: 0,
      halligan: 0,
      durch: 0,
      trupp2: 0,
      sich: 0
    },
    diff: dKey(),
    opened: {},
    fo: {},
    rollSaid: {},
    rollAt: {},
    fanThru: {},
    fanAcc: 0,
    puffs: [],
    dmg: {},
    tick: 0,
    msgs: [],
    warned: false,
    t2: false,
    clear: 0,
    funk: false,
    call: null,
    sel: -1,
    prev: null,
    over: false,
    retSaid: -9,
    fireRoom: '',
    lvl: LEVEL.key,
    lage: []
  };
  for (const r in RN) {
    m.heat[r] = 0;
    m.cool[r] = 0
  }
  const ZU = new Set((LEVEL.zu || []).map(([x, y]) => id(x, y)));
  DOORS.forEach(i => {
    const q = MAP[i];
    m.doors[i] = q.haus ? {
      st: 'haus'
    } : {
      st: ZU.has(i) ? 'closed' : rnd() < .45 ? 'open' : rnd() < .85 ? 'closed' : 'locked',
      v: false,
      burn: 0,
      sp: [0, 0],
      chk: '',
      known: 0
    }
  });
  WINS.forEach(i => m.wins[i] = 'zu');
  const FS = LEVEL.feuer.map(([r, t, p]) => [r, t.map(xy => id(...xy)), p]);
  let u = rnd(),
    fs = FS[0];
  for (const f of FS) {
    if (u < f[2]) {
      fs = f;
      break
    }
    u -= f[2]
  }
  m.fireRoom = fs[0];
  fs[1].forEach(i => m.fire[i] = 1);
  m.gas = {};
  GAS.forEach(n => m.gas[n] = {
    st: 'ok',
    h: 0,
    cool: 0,
    warn: 0
  });
  let ad = -1,
    awake = false;
  if (LEVEL.personen) {
    // Einsatz mit eigener Personenliste (siehe Kopf von einsaetze/efh.js)
    const used = new Set();
    for (const e of LEVEL.personen) {
      if (e.schwer && DF().np <= 2) continue;
      if (e.k === 'child') {
        const HC = FURN.map((f, n) => n).filter(n => VERSTECK[FURN[n][0]] && MAP[furnTile(n)].room !== m.fireRoom && !used.has(furnTile(n)));
        if (!HC.length) continue;
        const hn = pick(HC);
        used.add(furnTile(hn));
        m.persons.push({
          k: 'child',
          i: furnTile(hn),
          st: 'hidden',
          hp: 500,
          hood: false,
          furn: hn,
          found: false,
          n: e.n || 'Kind'
        });
        continue
      }
      const cand = e.at.map(([x, y]) => id(x, y)).filter(i => MAP[i].room !== m.fireRoom && !used.has(i) && MAP[i].f < 0);
      if (!cand.length) continue;
      const i = pick(cand),
        aw = rnd() < (e.wach ?? .5);
      used.add(i);
      m.persons.push({
        k: e.k || 'adult',
        look: e.look || '',
        n: e.n || 'Person',
        flee: !!e.flieht,
        i,
        st: aw ? 'crouch' : 'lying',
        awake: aw,
        hp: 500,
        hood: false,
        furn: -1,
        found: false
      });
      if (aw) awake = true
    }
  } else {
  const AD = LEVEL.leute.map(([x, y]) => id(x, y)).filter(i => MAP[i].room !== m.fireRoom);
  ad = pick(AD);
  awake = rnd() < .5;
  m.persons.push({
    k: 'adult',
    i: ad,
    st: awake ? 'crouch' : 'lying',
    awake,
    hp: 500,
    hood: false,
    furn: -1,
    found: false
  });
  const HID = FURN.map((f, n) => n).filter(n => VERSTECK[FURN[n][0]] && MAP[furnTile(n)].room !== m.fireRoom && MAP[furnTile(n)].room !== MAP[ad].room);
  const hn = pick(HID.length ? HID : FURN.map((f, n) => n).filter(n => VERSTECK[FURN[n][0]]));
  m.persons.push({
    k: 'child',
    i: furnTile(hn),
    st: 'hidden',
    hp: 500,
    hood: false,
    furn: hn,
    found: false
  });
  if (DF().np > 2) {
    const AD2 = AD.filter(i => MAP[i].room !== MAP[ad].room && i !== furnTile(hn));
    if (AD2.length) m.persons.push({
      k: 'senior',
      i: pick(AD2),
      st: 'lying',
      hp: 500,
      hood: false,
      furn: -1,
      found: false
    })
  }
  }
  const CT = [];
  for (const r of LEVEL.katze)
    if (r !== m.fireRoom)
      for (const i of ROOMT[r])
        if (MAP[i].f < 0 && !m.persons.some(p => p.i === i)) CT.push(i);
  m.cat = CT.length ? {
    i: pick(CT),
    st: 'free',
    ran: false,
    seen2: false
  } : null;
  const prev = S.m;
  S.m = m;
  if (!S.sim) {
    for (let k = 0; k < 4; k++) world(true);
    // Keller: Rauch staut sich, er startet eine Stufe dichter
    if (LEVEL.zaeh)
      for (let i = 0; i < N; i++)
        if (m.smoke[i]) m.smoke[i] = Math.min(3, m.smoke[i] + 1)
  }
  m.persons.forEach(p => p.hp = 500);
  m.round = 1;
  m.lage = [
    ['el', LEVEL.lage ? LEVEL.lage(m, awake) : `Lagemeldung: ${m.persons.length>2?'Drei Personen vermisst: ein Erwachsener, eine ältere Person und ein Kind.':'Zwei Personen vermisst, ein Erwachsener und ein Kind.'} Brand vermutlich ${RIN[m.fireRoom]}.${awake?' Eine Person hat über Notruf angerufen und ist noch ansprechbar.':''}`],
    ['ff', `${S.watch?'Computer-Trupp':STORE.prof.name?'Trupp '+STORE.prof.name:'Angriffstrupp'}, zum Innenangriff ${LEVEL.zugang || 'über die Haustür'} vor!`],
    ['nb', LEVEL.nb]
  ];
  m.alarm = {
    t: String(6 + Math.floor(rnd() * 17)).padStart(2, '0') + ':' + String(Math.floor(rnd() * 60)).padStart(2, '0'),
    str: pick(STR) + ' ' + (1 + Math.floor(rnd() * 40)),
    info: pick(LEVEL.info),
    stich: LEVEL.stich
  };
  S.m = prev;
  return m
}
