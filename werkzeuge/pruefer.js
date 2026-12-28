/* =====================================================================
   F2Y – Feuer in Pixelstadt · werkzeuge/pruefer.js
   ---------------------------------------------------------------------
   Prüft Einsätze automatisch (nur Entwicklung, gehört nicht zum Spiel).
   Aufruf im Browser: werkzeuge/level-pruefer.html?lvl=<key>, dann
     PRUEFE('<key>')          Grundriss, Möbel, Wege, Fenster, Brand, Personen
     await BOTLAUF('<key>', 6, 'm')  Computer-Trupp spielt mehrere Einsätze
     await SCHWIERIGKEIT('<key>')    Kennzahlen für die Einstufung leicht bis extrem
     ZEIGE('<key>')           Grundriss ohne Rauch und Feuer anzeigen
   ===================================================================== */
const xy = kachel => kachelSpalte(kachel) + ',' + kachelZeile(kachel);

// Alle vom Start aus erreichbaren Kacheln mit Weglänge (alle Türen offen, kein Feuer)
function pruefWege() {
  const einsatz = ZUSTAND.m,
    weite = new Map([[einsatz.tf, 0]]),
    schlange = [einsatz.tf];
  for (const kachel of schlange)
    for (const nachbar of nachbarKacheln(kachel))
      if (!weite.has(nachbar) && canWalk(nachbar)) {
        weite.set(nachbar, weite.get(kachel) + 1);
        schlange.push(nachbar)
      }
  return weite
}

// Einsatz ohne Rauch und Feuer mit offenen Türen, alles gesehen
function pruefEinsatz() {
  ZUSTAND.m = null;
  const einsatz = ZUSTAND.m = makeMission(ZUSTAND.kit);
  einsatz.fire.fill(0);
  einsatz.smoke.fill(0);
  einsatz.persons = [];
  einsatz.cat = null;
  MAP.forEach((feld, kachel) => einsatz.seen[kachel] = 1);
  Object.values(einsatz.doors).forEach(tuer => {
    if (tuer.st !== 'haus') tuer.st = 'open'
  });
  return einsatz
}

function PRUEFE(key) {
  const daten = LEVELS[key],
    fehler = [],
    hinweise = [],
    werte = {};
  if (!daten) return { fehler: ['LEVELS.' + key + ' fehlt (Datei nicht geladen oder Syntaxfehler – Konsole ansehen)'] };
  if (daten.key !== key) fehler.push('key passt nicht zum Eintrag');

  // Grundriss und Raumplan
  const breite = daten.plan[0].length,
    hoehe = daten.plan.length;
  if (breite < 12 || breite > 18 || hoehe < 12 || hoehe > 20) fehler.push(`Größe ${breite}×${hoehe}: erlaubt 12–18 breit, 12–20 hoch`);
  if (daten.raum.length !== hoehe) fehler.push('plan und raum haben verschieden viele Reihen');
  daten.plan.forEach((reihe, y) => {
    if (reihe.length !== breite || (daten.raum[y] || '').length !== breite) fehler.push(`Reihe ${y}: falsche Länge (plan ${reihe.length}, raum ${(daten.raum[y] || '').length}, soll ${breite})`);
    [...reihe].forEach((zeichen, x) => {
      const raum = (daten.raum[y] || '')[x];
      if (zeichen === '.' && !daten.rooms[raum]) fehler.push(`Boden ${x},${y} ohne gültigen Raum („${raum}“)`);
      if (zeichen !== '.' && raum && raum !== ' ') fehler.push(`Raumplan ${x},${y} = „${raum}“, dort ist aber kein Boden`);
      if ((x === 0 || y === 0 || x === breite - 1 || y === hoehe - 1) && zeichen === '.') fehler.push(`Boden am Rand ${x},${y}`)
    })
  });
  const buchstaben = new Set(daten.raum.join('').replace(/ /g, ''));
  for (const kuerzel in daten.rooms) {
    if (!buchstaben.has(kuerzel)) fehler.push(`Raum „${kuerzel}“ kommt im Raumplan nicht vor`);
    if (daten.rooms[kuerzel].length !== 5) fehler.push(`Raum „${kuerzel}“ braucht 5 Angaben`);
    else if (!BOEDEN[daten.rooms[kuerzel][4]]) fehler.push(`Boden „${daten.rooms[kuerzel][4]}“ gibt es nicht`)
  }
  for (const feld of daten.boden || []) if (!BOEDEN[feld[4]]) fehler.push(`Boden „${feld[4]}“ gibt es nicht`);

  // Möbel
  const belegt = {};
  daten.moebel.forEach(([art, x, y]) => {
    if (!MOEBEL[art]) return fehler.push(`Möbel „${art}“ gibt es nicht`);
    if (FLACH[art]) return;
    const raeume = new Set();
    for (let dy = 0; dy < MOEBEL[art].h; dy++)
      for (let dx = 0; dx < MOEBEL[art].w; dx++) {
        const ort = (x + dx) + ',' + (y + dy);
        if ((daten.plan[y + dy] || '')[x + dx] !== '.') fehler.push(`${art} (${x},${y}) steht auf ${ort} nicht auf Boden`);
        if (belegt[ort]) fehler.push(`${art} und ${belegt[ort]} überschneiden sich auf ${ort}`);
        belegt[ort] = art;
        raeume.add((daten.raum[y + dy] || '')[x + dx])
      }
    if (raeume.size > 1) fehler.push(`${art} (${x},${y}) reicht über zwei Räume`)
  });
  if (fehler.length) return { fehler };

  useLevel(key);
  pruefEinsatz();
  const wege = pruefWege();

  // Wege, Türen, Fenster
  const abgeschnitten = MAP.map((feld, kachel) => kachel).filter(kachel => MAP[kachel].t === 'floor' && MAP[kachel].f < 0 && !wege.has(kachel));
  if (abgeschnitten.length) (abgeschnitten.length > 2 ? fehler : hinweise).push('nicht erreichbare freie Felder: ' + abgeschnitten.map(xy).join(' '));
  for (const raum in RAUM_NAME) if (!RAUM_KACHELN[raum].some(kachel => wege.has(kachel))) fehler.push('Raum nicht erreichbar: ' + raum);
  DOORS.forEach(tuer => {
    if (!wege.has(tuer)) fehler.push('Tür nicht erreichbar: ' + xy(tuer));
    if (MAP[tuer].sides.some(seite => MAP[seite].f >= 0)) fehler.push('Möbel direkt an der Tür ' + xy(tuer));
    if (MAP[tuer].sides.some(seite => MAP[seite].t === 'wall' || MAP[seite].t === 'win')) fehler.push('Tür führt gegen eine Wand: ' + xy(tuer))
  });
  if (!HAUS_ZUGAENGE.length) fehler.push('kein Zugang (H oder R)');
  if (!WINS.length) hinweise.push('kein Fenster: der Lüfter hat keine Abluft');
  WINS.forEach(fenster => {
    if (!fensterStandorte(fenster).some(kachel => wege.has(kachel) && !isOut(kachel))) fehler.push('Fenster nicht bedienbar: ' + xy(fenster))
  });
  MOEBEL_LISTE.forEach(([art], nr) => {
    if (VERSTECK[art] && !alleMoebelKacheln(nr).some(kachel => nachbarKacheln(kachel).some(nachbar => wege.has(nachbar)))) fehler.push(`Versteck ${art} ${xy(ersteMoebelKachel(nr))} nicht erreichbar`)
  });

  // Straße
  const draussen = (name, [x, y]) => {
    if (!imSpielfeld(x, y) || MAP[kachelNr(x, y)].t !== 'out') fehler.push(`${name} ${x},${y} liegt nicht auf der Straße`)
  };
  daten.start.forEach(ort => draussen('start', ort));
  daten.plane.forEach(ort => draussen('plane', ort));
  if (daten.plane.length !== 2) fehler.push('plane braucht genau 2 Felder (Sicherheitstrupp)');
  if ((daten.schlauchtrupp || []).length !== 2) fehler.push('schlauchtrupp braucht 2 Wartefelder');
  else daten.schlauchtrupp.forEach(ort => {
    draussen('schlauchtrupp', ort);
    if (PLANE_SET.has(kachelNr(...ort))) fehler.push(`Schlauchtrupp ${ort} steht auf der Plane`);
    if (nachbarKacheln(kachelNr(...ort)).some(nachbar => MAP[nachbar].t === 'door' && MAP[nachbar].haus)) fehler.push(`Schlauchtrupp ${ort} versperrt einen Zugang`)
  });
  // Jeder Zugang muss vom Start aus auf der Straße erreichbar sein (die Plane versperrt den Weg)
  {
    const strasse = new Set([kachelNr(...daten.start[0])]);
    for (const kachel of strasse)
      for (const nachbar of nachbarKacheln(kachel))
        if (isOut(nachbar) && MAP[nachbar].t === 'out' && !PLANE_SET.has(nachbar)) strasse.add(nachbar);
    MAP.forEach((feld, kachel) => {
      if (feld.t === 'door' && feld.haus && !nachbarKacheln(kachel).some(nachbar => strasse.has(nachbar))) fehler.push(`Zugang ${xy(kachel)} ist von der Straße aus versperrt`)
    })
  }
  draussen('vert', daten.vert);
  draussen('luefter', daten.luefter);
  if (daten.start.concat([daten.vert]).some(([x, y]) => PLANE_SET.has(kachelNr(x, y)))) fehler.push('Start oder Verteiler auf der Plane');
  if (!HAUS_ZUGAENGE.some(tuer => kachelAbstand(tuer, kachelNr(...daten.luefter)) <= 2)) fehler.push('Lüfter weiter als 2 Felder vom Zugang');
  werte.weitestesFeld = Math.max(...wege.values());
  if (werte.weitestesFeld > 45) fehler.push(`weitester Weg ${werte.weitestesFeld} Felder: höchstens 45 (60 m Schlauch)`);

  // Brand
  const summe = daten.feuer.reduce((zwischen, eintrag) => zwischen + eintrag[2], 0);
  if (Math.abs(summe - 1) > .001) fehler.push('Brandwahrscheinlichkeiten ergeben ' + summe.toFixed(3) + ' statt 1');
  daten.feuer.forEach(([raum, felder]) => felder.forEach(([x, y]) => {
    if (MAP[kachelNr(x, y)].room !== raum) fehler.push(`Brandherd ${x},${y} liegt nicht im Raum ${raum}`)
  }));
  for (const raum of daten.katze || []) if (!RAUM_NAME[raum]) fehler.push('katze: Raum gibt es nicht: ' + raum);
  for (const raum of daten.flure || []) if (!RAUM_NAME[raum]) fehler.push('flure: Raum gibt es nicht: ' + raum);

  // Personen: viele ausgeloste Einsätze, dazu der Zustand der schwächsten Person ohne Eingreifen
  const altGrad = SPIELSTAND.prof.d;
  werte.personen = {};
  werte.schwaechstePerson = {};
  for (const grad of ['m', 's']) {
    SPIELSTAND.prof.d = grad;
    const soll = daten.personen ? daten.personen.filter(person => grad === 's' || !person.schwer).length : grad === 's' ? 3 : 2,
      zahlen = {},
      probleme = {},
      verlauf = {};
    for (let nr = 0; nr < 400; nr++) {
      ZUSTAND.m = null;
      const einsatz = makeMission(ZUSTAND.kit);
      zahlen[einsatz.persons.length] = (zahlen[einsatz.persons.length] || 0) + 1;
      const merke = text => probleme[text] = (probleme[text] || 0) + 1;
      // Ein Kind ist in Wohnhäusern nur manchmal dabei (KIND_CHANCE)
      const ohneKind = (!daten.personen || daten.personen.some(person => person.k === 'child')) && !einsatz.persons.some(person => person.k === 'child');
      // Die Personen nur für Schwer sind nicht immer dabei (DRITTE_CHANCE)
      const nurSchwer = grad !== 's' ? 0 : daten.personen ? daten.personen.filter(person => person.schwer).length : 1,
        fehlen = soll - ohneKind - einsatz.persons.length;
      if (fehlen && fehlen !== nurSchwer) merke(`${einsatz.persons.length} statt ${soll} Personen (Brand: ${einsatz.fireRoom})`);
      const orte = new Set();
      einsatz.persons.forEach(person => {
        if (orte.has(person.i)) merke('zwei Personen auf ' + xy(person.i));
        orte.add(person.i);
        if (MAP[person.i].room === einsatz.fireRoom) merke('Person im Brandraum ' + xy(person.i));
        if (person.st !== 'hidden' && !wege.has(person.i)) merke('Person nicht erreichbar ' + xy(person.i));
        if (einsatz.fire[person.i]) merke('Person steht im Feuer ' + xy(person.i))
      });
      if (nr < 150) {
        ZUSTAND.m = einsatz;
        const eintrag = verlauf[einsatz.fireRoom] = verlauf[einsatz.fireRoom] || { n: 0, r: [0, 0, 0] };
        eintrag.n++;
        for (let runde = 1; runde <= 14; runde++) {
          weltRunde(true);
          if (runde === 6 || runde === 10 || runde === 14) eintrag.r[(runde - 6) / 4] += Math.min(...einsatz.persons.map(person => person.hp / 5))
        }
      }
    }
    werte.personen[grad] = zahlen;
    for (const text in probleme) fehler.push(`${grad}: ${text} (${probleme[text]}×)`);
    werte.schwaechstePerson[grad] = Object.fromEntries(Object.entries(verlauf).map(([raum, { n, r }]) => [raum, `nach 6/10/14 Runden ${r.map(wert => Math.round(wert / n)).join('/')} % (${n}×)`]))
  }
  SPIELSTAND.prof.d = altGrad;

  // Texte
  ZUSTAND.m = null;
  const probe = makeMission(ZUSTAND.kit);
  werte.texte = [probe.alarm.stich, probe.alarm.info, ...probe.lage.map(zeile => zeile[1])];
  if (werte.texte.some(text => typeof text !== 'string' || /undefined|null|\bSie\b/.test(text))) hinweise.push('Texte prüfen (undefined oder Sie-Form?)');
  return { ok: !fehler.length, fehler, hinweise, werte }
}

// Lässt den Computer-Trupp anzahl Einsätze ohne Wartezeit spielen und fasst die Ergebnisse zusammen.
// mehr: zusätzliche Ausrüstung, z. B. { rtrupp: 1 }
async function BOTLAUF(key, anzahl = 6, grad = 'm', mehr = {}) {
  // Zeichnen kostet fast die ganze Rechenzeit und wird beim Messen nicht gebraucht
  const altesDraw = window.draw,
    altesTimeout = window.setTimeout,
    kanal = new MessageChannel(),
    warteschlange = [];
  kanal.port1.onmessage = () => {
    const funktion = warteschlange.shift();
    if (funktion) funktion()
  };
  window.draw = () => {};
  window.setTimeout = funktion => {
    warteschlange.push(funktion);
    kanal.port2.postMessage(0);
    return 0
  };
  const altGrad = SPIELSTAND.prof.d,
    ergebnisse = [];
  SPIELSTAND.prof.d = grad;
  try {
    for (let nr = 0; nr < anzahl; nr++) {
      useLevel(key);
      // Nicht als „Zuschauen“ starten, sonst gilt immer Mittel
      ZUSTAND.watch = ZUSTAND.sim = false;
      BOT.pause = true;
      BOT.init = BOT.ret = BOT.idle = 0;
      BOT.call = BOT.shout = null;
      ZUSTAND.m = null;
      const einsatz = ZUSTAND.m = makeMission({ ...BOT_AUSRUESTUNG, ...mehr });
      einsatz.maxHose = BOT_AUSRUESTUNG.schlauch * 15;
      ZUSTAND.scr = 'game';
      for (let schritt = 0; schritt < 4000 && !einsatz.over && !einsatz.rettung && einsatz.round < 70; schritt++) {
        if (!bewegungLaeuft) botStep();
        await new Promise(weiter => {
          const pause = new MessageChannel();
          pause.port1.onmessage = weiter;
          pause.port2.postMessage(0)
        })
      }
      ergebnisse.push({
        brand: einsatz.fireRoom,
        runden: einsatz.round,
        gerettet: einsatz.persons.filter(person => person.st === 'out' && person.hp > 0).length + '/' + einsatz.persons.length,
        feuerAus: !brandAktiv(einsatz),
        notfall: einsatz.notfall || (einsatz.rettung ? 'ja' : ''),
        fertig: !!einsatz.over,
        punkte: score().total,
        zusatz: { ...einsatz.pen, rt: einsatz.persons.filter(person => person.rt).length, geloescht: einsatz.rtGeloescht },
        ...(einsatz.over || einsatz.rettung ? {} : { haengt: { trupp: xy(einsatz.tf), draussen: isOut(einsatz.tf), sagt: BOT.say, luft: Math.round(einsatz.air), rohr: einsatz.nozzle, traegt: einsatz.carry, folgt: einsatz.fol.length, schlauch: hoseLen(), eingeschlossen: trapped(), may: !!einsatz.may, wege: nachbarKacheln(einsatz.tf).filter(canWalk).map(xy).join(' ') } })
      });
      einsatz.over = true;
      bewegungLaeuft = false
    }
  } finally {
    window.setTimeout = altesTimeout;
    window.draw = altesDraw;
    SPIELSTAND.prof.d = altGrad;
    ZUSTAND.watch = false;
    ZUSTAND.m = null;
    show('title')
  }
  return ergebnisse
}

// Zeigt den Grundriss ohne Rauch und Feuer, z. B. für einen Screenshot
function ZEIGE(key) {
  useLevel(key);
  ZUSTAND.watch = ZUSTAND.sim = false;
  const einsatz = pruefEinsatz();
  einsatz.msgs = [];
  funkSichtbar = false;
  show('game');
  // Alles sichtbar halten, solange nur geschaut wird
  window.calcVis = () => {};
  if (einsatz.vis && einsatz.vis.fill) einsatz.vis.fill(1);
  else MAP.forEach((feld, kachel) => einsatz.vis[kachel] = 1);
  einsatz.ver++;
  draw();
  return LEVEL.name
}

// Misst die Schwierigkeit eines Einsatzes je Grad ('m', 's'):
//   zustand  Zustand der schwächsten Person in % nach 10 Runden ohne Eingreifen (Mittel aus 200 Einsätzen)
//   bot      vom Computer-Trupp gerettete Personen in % (aus laeufe Einsätzen)
async function SCHWIERIGKEIT(key, laeufe = 20) {
  const ergebnis = { key },
    altGrad = SPIELSTAND.prof.d;
  for (const grad of ['m', 's']) {
    useLevel(key);
    SPIELSTAND.prof.d = grad;
    ZUSTAND.watch = ZUSTAND.sim = false;
    let summe = 0;
    for (let nr = 0; nr < 200; nr++) {
      ZUSTAND.m = null;
      const einsatz = ZUSTAND.m = makeMission(ZUSTAND.kit);
      for (let runde = 1; runde <= 10; runde++) weltRunde(true);
      summe += Math.min(...einsatz.persons.map(person => person.hp / 5))
    }
    const berichte = await BOTLAUF(key, laeufe, grad),
      zahl = stelle => berichte.reduce((zwischen, bericht) => zwischen + +bericht.gerettet.split('/')[stelle], 0);
    ergebnis[grad] = {
      zustand: Math.round(summe / 200),
      bot: Math.round(100 * zahl(0) / zahl(1)),
      notfaelle: berichte.filter(bericht => bericht.notfall).length,
      haenger: berichte.filter(bericht => !bericht.fertig && !bericht.notfall).length
    }
  }
  SPIELSTAND.prof.d = altGrad;
  return ergebnis
}

// Lässt den Computer-Trupp mehrere Level spielen und sammelt je Level und Grad eine Zeile in window.R
// (für Läufe in mehreren Tabs gleichzeitig). mehr: zusätzliche Ausrüstung, z. B. { rtrupp: 1 }
async function REIHE(liste, anzahl = 5, mehr = {}, grade = ['m', 's']) {
  window.R = [];
  for (const key of liste)
    for (const grad of grade) {
      const berichte = await BOTLAUF(key, anzahl, grad, mehr),
        zahl = werte => berichte.reduce((zwischen, bericht) => zwischen + +werte(bericht), 0);
      window.R.push({
        key,
        grad,
        n: anzahl,
        gerettet: zahl(b => b.gerettet.split('/')[0]),
        personen: zahl(b => b.gerettet.split('/')[1]),
        feuerAus: zahl(b => b.feuerAus),
        punkte: Math.round(zahl(b => b.punkte) / anzahl),
        runden: Math.round(zahl(b => b.runden) / anzahl),
        notfaelle: zahl(b => !!b.notfall),
        vomSchlauchtrupp: zahl(b => b.zusatz.rt),
        geloescht: zahl(b => b.zusatz.geloescht),
        haenger: berichte.filter(b => b.haengt).map(b => b.haengt)
      })
    }
  window.R.push('fertig')
}
