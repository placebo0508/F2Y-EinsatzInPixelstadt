/* =====================================================================
   F2Y – Feuer in Pixelstadt · daten.js
   ---------------------------------------------------------------------
   Spielstand, Einstellungen und das Erzeugen eines Einsatzes.

   ZUSTAND aktueller Zustand im Browserfenster (Bildschirm, gepackte Ausrüstung,
          laufender Einsatz ZUSTAND.m, letzter Bericht ZUSTAND.rep)
   SPIELSTAND  dauerhafter Spielstand des laufenden Speicherplatzes (PLATZ 1 bis 3, siehe „Speicherplätze“):
          Dienstgrad (rank) und Laufbahn-Zähler (lauf), Abzeichen, Profil,
          Brandschutzbudget, Gerätehaus
   DIFF   Schwierigkeitsgrade: rate = Punkte je 1 € (z. B. 10 = 1 € je 10 Punkte), start = Startbudget,
          np = Anzahl Vermisste höchstens, absage = Kosten in €, wenn ein Alarm nicht angenommen wird, hpf = Faktor für den Gesundheitsverlust von Personen im Rauch,
          ohnmacht = so viel verlieren Bewusstlose jede Runde auch ohne Rauch (500 = 100 %),
          fenster = Runden mit Hitze ab FENSTER_HITZE, bis ein Fenster platzt,
          warn = Hinweise des Truppmanns (Rollover, Gasflasche, Lüfter ohne Abluft) – nur auf Leicht.
          Die Bausubstanz (Türen) steht je Grad in TUER_WERTE (regeln.js).
   BRAND  Feuer und Rauch verhalten sich auf allen Graden (auch Brandverlauf und Zuschauen) gleich:
          bd = Hitze, ab der beim Öffnen eines luftarmen Raums eine Rauchgasexplosion droht (explosionsGefahr in regeln.js),
          fo = Hitze, ab der ein belüfteter Brandraum durchzündet (Flashover),
          flz = Hitze im Flur, ab der die Brandlast an Fliesenkacheln (Decke, Wände) Feuer fängt,
          smk = Rauchschritte je Runde, smg = Rauchzuwachs je Schritt, hf = Aufheizen je Runde,
          gas = Hitzestufe, ab der eine Gasflasche explodiert
   ITEMS  Ausrüstung mit Gewicht, Mindest- und Höchstzahl und Beschreibung
   ===================================================================== */
// Ausrüstung, die zu Beginn eingepackt ist (wird auf den Bestand begrenzt)
function startGepaeck() {
  return {
    schlauch: 2,
    halligan: 0,
    vorhang: 1,
    wbk: 1,
    lampe: 0,
    haube: 2,
    tuch: 1,
    leine: 0,
    loescher: 0,
    luefter: 1,
    rtrupp: 0
  }
}

// Zustand der laufenden Sitzung (geht beim Neuladen verloren, außer über die Wiederherstellung in start.js)
let ZUSTAND = {
  scr: 'title',
  kit: startGepaeck(),
  m: null,
  rep: null,
  mute: false
};

// Dauerhafter Spielstand des laufenden Speicherplatzes; platzLaden() füllt ihn, saveStore() speichert ihn
let SPIELSTAND;

// Schwierigkeitsgrade Leicht / Mittel / Schwer (Bedeutung der Felder siehe Kopf der Datei)
const DIFF = {
  l: {
    n: 'Leicht',
    w: 'Dorffeuerwehr',
    img: 'img/titel.webp',
    rate: 10,
    start: 600,
    absage: 150,
    np: 2,
    hpf: 1,
    ohnmacht: 0,
    fenster: 9,
    warn: true
  },
  m: {
    n: 'Mittel',
    w: 'Landfeuerwehr',
    img: 'img/land.jpg',
    rate: 10,
    start: 400,
    absage: 150,
    np: 2,
    hpf: 1.5,
    ohnmacht: 2.5,
    fenster: 7,
    warn: false
  },
  s: {
    n: 'Schwer',
    w: 'Stützpunktfeuerwehr',
    img: 'img/stadt.jpg',
    rate: 15,
    start: 350,
    absage: 100,
    np: 3,
    hpf: 1.75,
    ohnmacht: 3.75,
    fenster: 6,
    warn: false
  }
};

// Feuer und Rauch: auf allen Schwierigkeitsgraden gleich (Bedeutung der Felder siehe Kopf der Datei)
const BRAND = {
  bd: 7,
  fo: 11,
  flz: 7,
  smk: 3,
  smg: 1,
  hf: .7,
  gas: 6
};
// Ab dieser Hitze im Raum beginnen die Fenster zu leiden (wie lange sie halten: DIFF.fenster)
const FENSTER_HITZE = 9;

// Ab dieser Hitze züngeln in einem belüfteten Brandraum Flammen durch die Rauchschicht (Rollover)
const ROLLOVER_HITZE = 8;
// Strafe, wenn ein Trupp mit weniger als 50 bar das Haus verlässt: Sie steigt mit jedem bar
// unter 50 an – das 1. bar kostet ROT_STRAFE_ANSTIEG Punkte, das 2. doppelt so viel, das 3. dreimal …,
// höchstens ROT_STRAFE_MAX (49 bar: −1, 45 bar: −15, 40 bar: −55, 30 bar: −210, 20 bar: −465, darunter −500)
const ROT_STRAFE_ANSTIEG = 1,
  ROT_STRAFE_MAX = 500;
const rotStrafe = druck => {
  const unter = Math.max(0, 50 - druck);
  return Math.min(ROT_STRAFE_MAX, ROT_STRAFE_ANSTIEG * unter * (unter + 1) / 2)
};
// Restluft-Bonus: Beide Trupps haben zusammen 600 bar, jedes veratmete bar kostet einen Punkt.
// Ganz ohne Luft geht es nicht, deshalb zählen für 100 % der Wertung nur RESTLUFT_HOECHSTWERT Punkte.
const RESTLUFT_PUNKTE = 600,
  RESTLUFT_HOECHSTWERT = 400;

// Liefert die Einstellungen des Schwierigkeitsgrads des laufenden Einsatzes (DIFF), ersatzweise Mittel.
const einsatzSchwellen = () => DIFF[ZUSTAND.m && ZUSTAND.m.diff || 'm'];

// schwierigkeitsKey() liefert den aktuellen Schwierigkeitsgrad, schwierigkeitsDaten() dessen Einstellungen aus DIFF.
// Im Zuschauen-Modus und im Brandverlauf gilt immer Mittel, sonst die Wahl im Profil.
const schwierigkeitsKey = () => ZUSTAND.sim || ZUSTAND.watch ? 'm' : (SPIELSTAND.prof.d || 'm'),
  schwierigkeitsDaten = () => DIFF[schwierigkeitsKey()];

// Höchstzahl je Ausrüstungsteil. Schläuche und Fluchthauben haben keine feste Grenze, da zählt nur das Gewicht (MAX_GEWICHT).
const FAHRZEUG_BELADUNG = {
  schlauch: Infinity,
  halligan: 1,
  vorhang: 2,
  wbk: 1,
  lampe: 1,
  haube: Infinity,
  tuch: 1,
  leine: 1,
  loescher: 1,
  luefter: 1,
  rtrupp: 1
};

// Kaufpreise im Gerätehaus in Euro
const PREISE = {
  schlauch: 200,
  halligan: 300,
  vorhang: 400,
  wbk: 800,
  lampe: 50,
  haube: 80,
  tuch: 120,
  leine: 60,
  loescher: 150,
  luefter: 1000,
  rtrupp: 1000
};

// Liefert den Bestand des Gerätehauses beim Start: nur ein C-Schlauch.
// Erzeugt dazu bei jedem Aufruf ein neues Objekt mit allen Ausrüstungsteilen.
const startBestand = () => ({
  schlauch: 1,
  halligan: 0,
  vorhang: 0,
  wbk: 0,
  lampe: 0,
  haube: 0,
  tuch: 0,
  leine: 0,
  loescher: 0,
  luefter: 0,
  rtrupp: 0
});

// Prüft, ob Ausrüstung gekauft werden muss (auf allen Graden, aber nicht im Zuschauen-Modus, im Lehrgang und im freien Einsatz: Dort gibt es Leihgeräte).
const mussKaufen = () => !ZUSTAND.watch && !UEBUNG.aktiv && !(ZUSTAND.m && ZUSTAND.m.frei);

// Laufender Atemschutzlehrgang (uebung.js): {aktiv, nr, schritt, halt, …}
let UEBUNG = {
  aktiv: false
};

// Liefert, wie viel von jedem Teil eingepackt werden darf.
// Gibt je nach mussKaufen() eine Kopie des Gerätehaus-Bestands oder der vollen Fahrzeugbeladung zurück.
const verfuegbareTeile = () => mussKaufen() ? {
  ...SPIELSTAND.inv
} : {
  ...FAHRZEUG_BELADUNG
};

// Zuletzt ausgerückte Packung aus dem Spielstand, sonst das Startgepäck; clampKit() begrenzt sie auf den Bestand.
const letztePackung = () => ({ ...startGepaeck(), ...SPIELSTAND.kit });

// Begrenzt die gepackte Ausrüstung auf das Verfügbare (mindestens ein Schlauch).
// Klemmt jedes Teil zwischen Mindestzahl und verfügbarer Anzahl ein.
function clampKit() {
  const verfuegbar = verfuegbareTeile();
  for (const teil in FAHRZEUG_BELADUNG) ZUSTAND.kit[teil] = Math.max(teil === 'schlauch' ? 1 : 0, Math.min(ZUSTAND.kit[teil] | 0, verfuegbar[teil]))
}

// Liefert den Namen der Katze (ältere Spielstände kennen noch keinen Namen).
const katzenName = katze => katze.name || 'Die Katze';

/* ---------- Speicherplätze ----------
   Drei unabhängige Spielstände: 'f2y-platz1' bis 'f2y-platz3', 'f2y-aktiv' merkt sich den zuletzt gespielten.
   Der frühere einzige Spielstand ('innenangriff-v1') wird einmalig zu Platz 1. */
const PLATZ_ANZAHL = 3,
  ALTER_SCHLUESSEL = 'innenangriff-v1',
  AKTIV_SCHLUESSEL = 'f2y-aktiv',
  platzSchluessel = nr => 'f2y-platz' + nr;

// Nummer des Speicherplatzes (1 bis 3), auf dem gerade gespielt wird
let PLATZ = 1;

// Liefert einen vollständigen Spielstand: Startwerte, darüber das Gespeicherte (null = neues Spiel).
// Stellt ältere Spielstände auf den heutigen Aufbau um.
function standVorbereiten(gespeichert) {
  const alt = {
    ...(gespeichert || {})
  };

  if (gespeichert) {
    // Alte Spielstände (ohne v2): neue Dienstgrad-Zählung
    if (!alt.v2) {
      alt.best = alt.best >= 0 ? alt.best + 1 : -1;
      alt.got = (alt.got || []).map(stufe => stufe + 1)
    }
    // Laufbahn: alte Spielstände übernehmen ihren bisherigen Dienstgrad (bester Einsatz) als Startpunkt;
    // Leben gibt es nicht mehr (Atemschutznotfall statt Lebensverlust)
    if (alt.rank == null) {
      alt.rank = Math.max(0, alt.best ?? -1);
      alt.lauf = 0
    }
    delete alt.best;
    delete alt.lives
  }

  const stand = {
    rank: 0,
    lauf: 0,
    got: [],
    cash: 0,
    ...alt,
    v2: 1
  };
  stand.prof = {
    name: '',
    g: 'm',
    ff: '',
    set: 0,
    ...(alt.prof || {})
  };
  if (!stand.prof.d) stand.prof.set = 0;
  stand.inv = {
    ...startBestand(),
    ...(alt.inv || {})
  };

  // Umstellung: Die Dorffeuerwehr (Leicht) hatte früher alle Geräte und kein Budget. Bestehende
  // Leicht-Spielstände bekommen einmalig die Grundausstattung und das Startbudget.
  if (!stand.leichtBudget) {
    if (stand.prof.set && stand.prof.d === 'l') {
      stand.inv = startBestand();
      stand.cash = DIFF.l.start
    }
    stand.leichtBudget = 1
  }
  return stand
}

// Liest einen Speicherplatz; null, wenn er leer oder nicht lesbar ist.
function platzLesen(nr) {
  try {
    const gespeichert = JSON.parse(localStorage.getItem(platzSchluessel(nr)) || 'null');
    return gespeichert ? standVorbereiten(gespeichert) : null
  } catch (fehler) {
    return null
  }
}

// Liefert die Nummern aller belegten Speicherplätze.
const belegtePlaetze = () => Array.from({ length: PLATZ_ANZAHL }, (_, index) => index + 1).filter(nr => platzLesen(nr));

// Liefert den zuletzt gespielten Speicherplatz.
function aktiverPlatz() {
  try {
    const nr = +localStorage.getItem(AKTIV_SCHLUESSEL);
    return nr >= 1 && nr <= PLATZ_ANZAHL ? nr : 1
  } catch (fehler) {
    return 1
  }
}

// Macht einen Speicherplatz zum laufenden Spiel; ein leerer Platz ergibt ein neues Spiel.
// Gespeichert wird dabei nichts: Ein neues Spiel belegt den Platz erst mit dem fertigen Profil.
function platzLaden(nr) {
  PLATZ = nr;
  SPIELSTAND = platzLesen(nr) || standVorbereiten(null);
  ZUSTAND.kit = letztePackung();
  ZUSTAND.m = null;
  ZUSTAND.rep = null;
  ZUSTAND.watch = false
}

// Löscht einen Speicherplatz endgültig (Platz 1 samt dem früheren Einzelspielstand).
function platzLoeschen(nr) {
  try {
    localStorage.removeItem(platzSchluessel(nr));
    if (nr === 1) localStorage.removeItem(ALTER_SCHLUESSEL)
  } catch (fehler) {}
  if (nr === PLATZ) platzLaden(nr)
}

// Speichert das laufende Spiel auf seinem Speicherplatz und merkt sich den Platz als zuletzt gespielt.
// Ignoriert Fehler (z. B. privater Modus).
const saveStore = () => {
  try {
    localStorage.setItem(platzSchluessel(PLATZ), JSON.stringify(SPIELSTAND));
    localStorage.setItem(AKTIV_SCHLUESSEL, PLATZ)
  } catch (fehler) {}
};

// Einmalig: früheren Einzelspielstand auf Platz 1 übernehmen (das Original bleibt als Sicherung liegen)
try {
  const alt = localStorage.getItem(ALTER_SCHLUESSEL);
  if (alt && !localStorage.getItem(AKTIV_SCHLUESSEL)) {
    if (!localStorage.getItem(platzSchluessel(1))) localStorage.setItem(platzSchluessel(1), alt);
    localStorage.setItem(AKTIV_SCHLUESSEL, 1)
  }
} catch (fehler) {}
platzLaden(aktiverPlatz());

// Ausrüstung: [Schlüssel, Name, Gewicht kg, Minimum, Maximum, Beschreibung]
const ITEMS = [
  ['schlauch', 'C-Schlauch je 15 m', 6, 1, Infinity, 'Pflicht. Liegt hinter dem Trupp und zeigt den Rückweg.'],
  ['rohr', 'Hohlstrahlrohr', 2, 1, 1, 'Pflicht. Sprühstoß kühlt Rauchgase, Sprühstrahl löscht – bis 3 Felder weit in freier Sichtlinie.'],
  ['funk', 'Funkgerät', 0, 1, 1, 'Pflicht. Lagemeldungen und Drucklüfter anfordern.'],
  ['halligan', 'Halligan-Tool', 7, 0, 1, 'Bricht abgeschlossene Türen auf. Die Tür ist danach kaputt. Ist es dahinter heiß, hält der Trupp sie erst noch zu.'],
  ['vorhang', 'Rauchvorhang', 6, 0, 2, 'In eine Tür gesetzt, hält er leichten Rauch auf. Dichter Rauch sickert langsam durch wie bei einer geschlossenen Tür. Direktem Feuer hält er nicht lange stand und muss dann ersetzt werden.'],
  ['wbk', 'Wärmebildkamera', 2, 0, 1, 'Sieht durch Rauch, zeigt Personen und Glut. Akku 12 Runden – sparsam einschalten.'],
  ['lampe', 'Taschenlampe', .5, 0, 1, 'Mehr Sicht in leichtem Rauch.'],
  ['haube', 'Fluchthaube', 1, 0, Infinity, 'Schützt Gerettete vor Rauch, in sehr dichtem Rauch nur zum Teil. Gegen Hitze hilft sie nicht.'],
  ['tuch', 'Tragetuch', 3, 0, 1, 'Macht das Tragen leichter: Jedes Feld kostet weniger AP.'],
  ['leine', 'Feuerwehrleine 30 m', 3, 0, 1, 'Am abgelegten Strahlrohr oder an einer Tür angeschlagen, sichert sie den Weg im Rauch bis 30 m. Lässt sich am Anschlagpunkt wieder einholen.'],
  ['loescher', 'Feuerlöscher (Schaum, 9 l)', 12, 0, 1, 'Löscht ohne Schlauch bis 2 Felder weit, 6 Mal pro Einsatz. Kühlt keine Rauchgase. Ohne Strahlrohr gilt weiter: Leine anschlagen.'],
  ['luefter', 'Drucklüfter', 0, 0, 1, 'Steht vor der Haustür. Per Funk starten: drückt Rauch durch offene Fenster hinaus, wenn der Weg frei ist. Ohne Abluft drückt er ihn in andere Räume. Erst starten, wenn das Feuer unter Kontrolle ist – sonst facht er es an.'],
  ['rtrupp', 'Atemschutzgeräte für Schlauchtrupp', 0, 0, 1, 'Der Schlauchtrupp steht damit neben der Haustür in Bereitschaft. Per Funk nachfordern, so oft du willst: Er löscht mit einem 2. Rohr oder bringt eine Person hinaus. Neu einsetzbar, sobald er zurück ist.']
];

// Berechnet das Gesamtgewicht einer Ausrüstung in kg (Strahlrohr und Funkgerät zählen fest 2 kg).
// Multipliziert die Anzahl jedes Teils mit seinem Gewicht und summiert.
const weight = ausruestung => ausruestung.schlauch * 6 + 2 + ausruestung.halligan * 7 + ausruestung.vorhang * 6 + ausruestung.wbk * 2 + ausruestung.lampe * .5 + ausruestung.haube + ausruestung.tuch * 3 + ausruestung.leine * 3 + (ausruestung.loescher | 0) * 12;

// Gewichtsgrenze des Trupps in kg
const MAX_GEWICHT = 32;

// Formatiert eine Zahl im deutschen Format, z. B. 16.067.
// Rundet sie und nutzt toLocaleString mit 'de-DE'.
const zahlDeutsch = zahl => Math.round(zahl).toLocaleString('de-DE');

// So viele Felder löscht ein voller Feuerlöscher
const LOESCHER_FUELLUNG = 6;

/* ---------- Offener Alarm ----------
   Die ausgeloste Lage wird mitgespeichert (SPIELSTAND.alarmLage), bis der Einsatz gewertet oder abgelehnt ist:
   Neu laden oder zur Wache zurückgehen bringt dieselbe Lage wieder. */
// Passt eine gespeicherte Lage noch zu Einsatz, Grad und Grundriss (der sich mit einem Update ändern kann)?
function lagePasst(lage) {
  const gleich = (a, b) => a.length === b.length && a.every(eintrag => b.includes(eintrag));
  return !!lage && !!lage.doors && !!lage.wins && !!lage.heat && !!lage.gas && lage.lvl === LEVEL.key && lage.diff === schwierigkeitsKey() && Array.isArray(lage.glut) && lage.glut.length === KACHEL_ANZAHL &&
    gleich(Object.keys(lage.doors), DOORS.map(String)) && gleich(Object.keys(lage.wins), WINS.map(String)) && gleich(Object.keys(lage.heat), Object.keys(RAUM_NAME)) &&
    gleich(Object.keys(lage.gas), GASFLASCHEN.map(String))
}

// Liefert die Lage des offenen Alarms; ist keine passende gespeichert, wird sie neu ausgelost und gespeichert.
function alarmLage() {
  if (!lagePasst(SPIELSTAND.alarmLage)) {
    SPIELSTAND.alarmLage = JSON.parse(JSON.stringify(makeMission(ZUSTAND.kit)));
    saveStore()
  }
  return JSON.parse(JSON.stringify(SPIELSTAND.alarmLage))
}

/* ---------- Einsatz erzeugen ---------- */
// Noch nicht gewertete Einsätze kommen so viel häufiger vor als bekannte
const NEU_GEWICHT = 3;

// Wählt den nächsten Einsatz zufällig (nie zweimal hintereinander derselbe) und lädt ihn.
// Zieht aus den Einsätzen, die mit dem Dienstgrad frei sind (EINSATZPOOL in dienstgrade.js), neue bevorzugt.
// Ein offener Alarm (SPIELSTAND.alarm) bleibt bestehen, bis er gefahren oder abgelehnt ist: Neu würfeln geht nicht.
// keep = true: die Wahl nicht im Spielstand merken (Zuschauen).
function nextLevel(keep) {
  const frei = freieEinsaetze(SPIELSTAND.rank | 0),
    geschafft = SPIELSTAND.bestPct || {},
    auswahl = frei.filter(kandidat => kandidat !== SPIELSTAND.lastLvl)
      .flatMap(kandidat => Array(kandidat in geschafft ? 1 : NEU_GEWICHT).fill(kandidat)),
    // Zum Testen: index.html?lvl=werkstatt erzwingt einen Einsatz
    erzwungen = new URLSearchParams(location.search).get('lvl'),
    gewaehlt = erzwungen && LEVELS[erzwungen] ? erzwungen : !keep && LEVELS[SPIELSTAND.alarm] ? SPIELSTAND.alarm : zufallsElement(auswahl);

  if (!keep) {
    SPIELSTAND.lastLvl = SPIELSTAND.alarm = gewaehlt;
    saveStore()
  }

  useLevel(gewaehlt)
}

// Wahrscheinlichkeit, dass in einem Wohnhaus auch ein Kind vermisst wird
const KIND_CHANCE = .5;
// Wahrscheinlichkeit der zusätzlichen Person auf Schwer
const DRITTE_CHANCE = .6;

// Liefert eine Angabe aus der Einsatzdatei; ist sie eine Funktion, hängt sie vom Brandraum ab
// (nb und info zusätzlich davon, ob ein Kind dabei ist).
const jeBrandraum = (angabe, brandraum, mitKind) => typeof angabe === 'function' ? angabe(brandraum, mitKind) : angabe;

// Erzeugt einen neuen Einsatz mit der gepackten Ausrüstung kit.
// Legt den Einsatz-Zustand an, verteilt Türzustände, Feuer, Personen und Katze, lässt das Feuer vorbrennen und schreibt Lage- und Alarmmeldung.
//  - Türen zufällig offen, zu oder abgeschlossen
//  - Brandraum nach Wahrscheinlichkeit (LEVEL.feuer), das Feuer brennt 4 Runden vor
//  - Erwachsener (50 % ansprechbar), Kind in einem Versteck, auf Schwer oft eine ältere Person
//  - Katze immer im Haus, aber nicht im Brandraum
//  - Lagemeldung (lage) und Alarmtext für den Pager (alarm)
// Rückgabe: der Einsatz-Zustand (wird zu ZUSTAND.m).
function makeMission(kit) {
  const einsatz = {
    ver: 1,
    round: 1,
    ap: 6,
    air: 300,
    used: 0,
    kit: {
      ...kit
    },
    maxHose: kit.schlauch * 15,
    tf: kachelNr(...LEVEL.start[0]),
    tm: kachelNr(...LEVEL.start[1]),
    hose: [kachelNr(...LEVEL.start[0])],
    nozzle: true,
    noz: -1,
    leine: [],
    leineOn: false,
    leineUsed: false,
    smoke: Array(KACHEL_ANZAHL).fill(0),
    fire: Array(KACHEL_ANZAHL).fill(0),
    expo: Array(KACHEL_ANZAHL).fill(0),
    burnt: Array(KACHEL_ANZAHL).fill(0),
    // Glutnester: Runden, bis es dort wieder aufflammt (0 = keins); brennt: so viele Runden brennt das Feld schon
    glut: Array(KACHEL_ANZAHL).fill(0),
    brennt: Array(KACHEL_ANZAHL).fill(0),
    seen: Array(KACHEL_ANZAHL).fill(0),
    vis: Array(KACHEL_ANZAHL).fill(0),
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
    vBurnt: 0,
    // Feuerlöscher: verbleibende Löschvorgänge in diesem Einsatz
    loescherRest: kit.loescher ? LOESCHER_FUELLUNG : 0,
    vSet: 0,
    puddle: {},
    fanBad: {},
    // Atemschutznotfall: Grund (z. B. „Flashover“), sonst null
    notfall: null,
    rt: schlauchtruppNeu(kit),
    // Vom Schlauchtrupp gelöschte Felder (für die Punkte)
    rtGeloescht: 0,
    pen: {
      wasser: 0,
      halligan: 0,
      durch: 0,
      sich: 0
    },
    diff: schwierigkeitsKey(),
    fo: {},
    rollSaid: {},
    rollAt: {},
    fanThru: {},
    fanAcc: 0,
    puffs: [],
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

  for (const raum in RAUM_NAME) {
    einsatz.heat[raum] = 0;
    einsatz.cool[raum] = 0
  }

  // Türen: in LEVEL.zu genannte sind immer zu, die übrigen zufällig offen, zu oder abgeschlossen
  const immerZu = new Set((LEVEL.zu || []).map(([x, y]) => kachelNr(x, y))),
    kachelSet = liste => new Set((liste || []).map(([x, y]) => kachelNr(x, y))),
    brandschutzTueren = kachelSet(LEVEL.brandschutz),
    wohnungsTueren = kachelSet(LEVEL.wohnungstuer),
    massiveTueren = kachelSet(LEVEL.massivtuer);
  DOORS.forEach(tuerKachel => {
    const feld = MAP[tuerKachel];
    einsatz.doors[tuerKachel] = feld.haus ? {
      st: 'haus'
    } : {
      st: immerZu.has(tuerKachel) || brandschutzTueren.has(tuerKachel) ? 'closed' : zufallsZahl() < .45 ? 'open' : zufallsZahl() < .85 ? 'closed' : 'locked',
      // Türart (TUER_ARTEN in regeln.js); rauchRunden zählt die Runden mit dichtem Rauch an der Tür
      art: brandschutzTueren.has(tuerKachel) ? 'brandschutz' : wohnungsTueren.has(tuerKachel) ? 'wohnung' : massiveTueren.has(tuerKachel) ? 'massiv' : 'holz',
      rauchRunden: 0,
      v: false,
      burn: 0,
      sp: [0, 0],
      chk: '',
      known: 0
    }
  });
  // LEVEL.abgeschlossen: alle genannten Türen sind zu, eine feste Anzahl je Stufe zufällig abgeschlossen
  if (LEVEL.abgeschlossen) {
    const tueren = LEVEL.abgeschlossen.tueren.map(([x, y]) => einsatz.doors[kachelNr(x, y)]);
    tueren.forEach(tuer => tuer.st = 'closed');
    for (let anzahl = LEVEL.abgeschlossen[schwierigkeitsKey()]; anzahl > 0 && tueren.length; anzahl--) tueren.splice(Math.floor(zufallsZahl() * tueren.length), 1)[0].st = 'locked'
  }
  // LEVEL.keil: Ab Mittel hält ein Holzkeil eine dieser Brandschutztüren offen, bis jemand sie schließt
  if (LEVEL.keil && schwierigkeitsKey() !== 'l') {
    const tuer = einsatz.doors[kachelNr(...zufallsElement(LEVEL.keil))];
    tuer.st = 'open';
    tuer.keil = true
  }
  // Fenster beginnen geschlossen, außer sie stehen in LEVEL.fensterOffen (z. B. offene Brüstungen im Parkhaus)
  const offeneFenster = kachelSet(LEVEL.fensterOffen);
  WINS.forEach(fensterKachel => einsatz.wins[fensterKachel] = offeneFenster.has(fensterKachel) ? 'offen' : 'zu');

  // Brandraum nach Wahrscheinlichkeit auswählen und anzünden
  // Ein viertes Feld 'm' heißt: erst ab Mittel, nicht auf Leicht
  const brandOrte = LEVEL.feuer.filter(eintrag => eintrag[3] !== 'm' || schwierigkeitsKey() !== 'l').map(([raum, kacheln, wahrscheinlichkeit]) => [raum, kacheln.map(koordinaten => kachelNr(...koordinaten)), wahrscheinlichkeit]);
  let zufall = zufallsZahl() * brandOrte.reduce((summe, ort) => summe + ort[2], 0),
    brand = brandOrte[0];
  for (const kandidat of brandOrte) {
    if (zufall < kandidat[2]) {
      brand = kandidat;
      break
    }
    zufall -= kandidat[2]
  }
  einsatz.fireRoom = brand[0];
  brand[1].forEach(kachel => einsatz.fire[kachel] = 1);

  einsatz.gas = {};
  GASFLASCHEN.forEach(moebelNr => einsatz.gas[moebelNr] = {
    st: 'ok',
    h: 0,
    cool: 0,
    warn: 0
  });

  // Personen verteilen
  let erwachsenenKachel = -1,
    awake = false;
  const mitKind = zufallsZahl() < KIND_CHANCE,
    // Auf Schwer wird in gut der Hälfte der Einsätze eine zusätzliche Person vermisst
    mitDritter = schwierigkeitsDaten().np > 2 && zufallsZahl() < DRITTE_CHANCE;
  if (LEVEL.personen) {
    // Einsatz mit eigener Personenliste (siehe Kopf von einsaetze/efh.js)
    const belegt = new Set();
    for (const eintrag of LEVEL.personen) {
      if (eintrag.schwer && !mitDritter) continue;

      if (eintrag.k === 'child') {
        if (!mitKind) continue;
        const verstecke = MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => VERSTECK[MOEBEL_LISTE[moebelNr][0]] && !NUR_ERWACHSENE[MOEBEL_LISTE[moebelNr][0]] && MAP[ersteMoebelKachel(moebelNr)].room !== einsatz.fireRoom && !belegt.has(ersteMoebelKachel(moebelNr)));
        if (!verstecke.length) continue;

        const versteck = zufallsElement(verstecke);
        belegt.add(ersteMoebelKachel(versteck));
        einsatz.persons.push({
          k: 'child',
          i: ersteMoebelKachel(versteck),
          st: 'hidden',
          hp: 500,
          hood: false,
          furn: versteck,
          found: false,
          n: eintrag.n || 'Kind'
        });
        continue
      }

      // Erwachsene in einem Möbel (z. B. Umkleidekabine): erst beim Durchsuchen zu finden
      if (eintrag.versteck) {
        const verstecke = MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => eintrag.versteck.includes(MOEBEL_LISTE[moebelNr][0]) && MAP[ersteMoebelKachel(moebelNr)].room !== einsatz.fireRoom && !belegt.has(ersteMoebelKachel(moebelNr)));
        if (verstecke.length) {
          const versteck = zufallsElement(verstecke),
            wach = zufallsZahl() < (eintrag.wach ?? .5);
          belegt.add(ersteMoebelKachel(versteck));
          einsatz.persons.push({
            k: eintrag.k || 'adult',
            look: eintrag.look || '',
            n: eintrag.n || 'Person',
            flee: false,
            i: ersteMoebelKachel(versteck),
            st: 'hidden',
            awake: wach,
            hp: 500,
            hood: false,
            furn: versteck,
            found: false
          });
          if (wach) awake = true;
          continue
        }
        if (!eintrag.at) continue
      }

      const kandidaten = jeBrandraum(eintrag.at, einsatz.fireRoom).map(([x, y]) => kachelNr(x, y)).filter(kachel => MAP[kachel].room !== einsatz.fireRoom && !belegt.has(kachel) && MAP[kachel].f < 0);
      if (!kandidaten.length) continue;

      const personKachel = zufallsElement(kandidaten),
        ansprechbar = zufallsZahl() < (eintrag.wach ?? .5);
      belegt.add(personKachel);
      einsatz.persons.push({
        k: eintrag.k || 'adult',
        look: eintrag.look || '',
        n: eintrag.n || 'Person',
        flee: !!eintrag.flieht,
        i: personKachel,
        st: ansprechbar ? 'crouch' : 'lying',
        awake: ansprechbar,
        hp: 500,
        hood: false,
        furn: -1,
        found: false
      });
      if (ansprechbar) awake = true
    }
  } else {
    const orte = LEVEL.leute.map(([x, y]) => kachelNr(x, y)).filter(kachel => MAP[kachel].room !== einsatz.fireRoom);
    erwachsenenKachel = zufallsElement(orte);
    awake = zufallsZahl() < .5;
    einsatz.persons.push({
      k: 'adult',
      i: erwachsenenKachel,
      st: awake ? 'crouch' : 'lying',
      awake,
      hp: 500,
      hood: false,
      furn: -1,
      found: false
    });

    const verstecke = MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => VERSTECK[MOEBEL_LISTE[moebelNr][0]] && MAP[ersteMoebelKachel(moebelNr)].room !== einsatz.fireRoom && MAP[ersteMoebelKachel(moebelNr)].room !== MAP[erwachsenenKachel].room);
    const versteck = zufallsElement(verstecke.length ? verstecke : MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => VERSTECK[MOEBEL_LISTE[moebelNr][0]]));
    if (mitKind) einsatz.persons.push({
      k: 'child',
      i: ersteMoebelKachel(versteck),
      st: 'hidden',
      hp: 500,
      hood: false,
      furn: versteck,
      found: false
    });

    if (mitDritter) {
      const orteSenior = orte.filter(kachel => MAP[kachel].room !== MAP[erwachsenenKachel].room && kachel !== ersteMoebelKachel(versteck));
      if (orteSenior.length) einsatz.persons.push({
        k: 'senior',
        i: zufallsElement(orteSenior),
        st: 'lying',
        hp: 500,
        hood: false,
        furn: -1,
        found: false
      })
    }
  }

  // Katze in einen Raum ohne Feuer setzen: nur in Einsätzen mit Katzenräumen, dort in 75 % der Fälle.
  // Sie heißt Gnöm oder Stöpsel; der Nachbar erwähnt sie in der Hälfte der Fälle.
  const katzenKacheln = [];
  for (const raum of LEVEL.katze)
    if (raum !== einsatz.fireRoom)
      for (const kachel of RAUM_KACHELN[raum])
        if (MAP[kachel].f < 0 && !einsatz.persons.some(person => person.i === kachel)) katzenKacheln.push(kachel);
  // LEVEL.katzeName: Diese Katze ist immer da und bekannt; weitere Tiere stehen in LEVEL.tiere (tiere.js).
  einsatz.tiere = ZUSTAND.sim ? null : tiereAnlegen();
  einsatz.cat = katzenKacheln.length && (LEVEL.katzeName || zufallsZahl() < .75) ? {
    i: zufallsElement(katzenKacheln),
    st: 'free',
    ran: false,
    seen2: false,
    name: LEVEL.katzeName || (zufallsZahl() < .5 ? 'Gnöm' : 'Stöpsel'),
    erwaehnt: !!LEVEL.katzeName || zufallsZahl() < .5
  } : null;

  // Feuer 4 Runden vorbrennen lassen
  const vorherigerEinsatz = ZUSTAND.m;
  ZUSTAND.m = einsatz;
  if (!ZUSTAND.sim) {
    for (let runde = 0; runde < 4; runde++) weltRunde(true);
    // Keller: Rauch staut sich, er startet eine Stufe dichter
    if (LEVEL.zaeh)
      for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
        if (einsatz.smoke[kachel]) einsatz.smoke[kachel] = Math.min(3, einsatz.smoke[kachel] + 1)
  }
  einsatz.persons.forEach(person => person.hp = 500);
  einsatz.round = 1;

  // Meldungen und Pager-Text
  const kindDabei = einsatz.persons.some(person => person.k === 'child'),
    vermisste = ['ein Erwachsener', ...(einsatz.persons.some(person => person.k === 'senior') ? ['eine ältere Person'] : []), ...(kindDabei ? ['ein Kind'] : [])];
  const nachbarSatz = jeBrandraum(LEVEL.nb, einsatz.fireRoom, kindDabei);
  einsatz.lage = [
    ['el', LEVEL.lage ? LEVEL.lage(einsatz, awake) : `Lagemeldung: ${['', 'Eine Person', 'Zwei Personen', 'Drei Personen'][vermisste.length]} vermisst: ${vermisste.join(', ').replace(/, ([^,]*)$/, ' und $1')}. Brand vermutlich ${RAUM_NAME_IN[einsatz.fireRoom]}.${awake?' Eine Person hat über Notruf angerufen und ist noch ansprechbar.':''}`],
    ['ff', `${truppName()}, zum Innenangriff ${LEVEL.zugang || 'über die Haustür'} vor!`],
    ['nb', einsatz.cat && einsatz.cat.erwaehnt && LEVEL.nbKatze ? nachbarSatz.replace(/“$/, ' ' + LEVEL.nbKatze(einsatz.cat.name) + '“') : nachbarSatz]
  ];
  einsatz.alarm = {
    t: String(6 + Math.floor(zufallsZahl() * 17)).padStart(2, '0') + ':' + String(Math.floor(zufallsZahl() * 60)).padStart(2, '0'),
    str: LEVEL.adresse || LEVEL.name,
    info: zufallsElement(jeBrandraum(LEVEL.info, einsatz.fireRoom, kindDabei)),
    stich: LEVEL.stich
  };
  ZUSTAND.m = vorherigerEinsatz;

  return einsatz
}
