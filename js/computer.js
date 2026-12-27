/* =====================================================================
   F2Y – Feuer in Pixelstadt · computer.js
   ---------------------------------------------------------------------
   Zuschauen-Modus: ein Computer-Trupp spielt einen Einsatz auf Mittel.

   botStep() entscheidet in jedem Schritt nach Vorrang:
   Luft knapp → raus; Person tragen/führen → raus; Feuer in Reichweite → löschen;
   Türen prüfen und öffnen; Räume absuchen; rufen; Katze; am Ende abmelden.
   Er benutzt dieselben Handlungen wie ein Spieler (über botHandle und botGehe).
   ===================================================================== */
/* ---------- Zuschauen: Computer-Trupp ---------- */
// Ausrüstung des Computer-Trupps (genau 32 kg)
const BOT_AUSRUESTUNG = {
  schlauch: 3,
  halligan: 1,
  vorhang: 0,
  wbk: 1,
  lampe: 0,
  haube: 3,
  tuch: 0,
  leine: 0,
  loescher: 0,
  luefter: 1,
  rtrupp: 0
};

// Zustand: Tempo, Pause, Zeitgeber und sein aktueller Gedanke (wird angezeigt)
let BOT = {
  spd: 1,
  pause: false,
  tm: null,
  say: '',
  geoeffnet: {}
};

// Startet den Zuschauen-Modus mit einem Computer-Trupp und der festen Ausrüstung BOT_AUSRUESTUNG.
// Setzt den Zustand zurück, legt einen neuen Einsatz an, spielt die Lagemeldung ein und öffnet den Pager, der nach kurzer Zeit selbst annimmt.
function startWatch() {
  audioKontext();
  ZUSTAND.watch = true;
  ZUSTAND.sim = false;
  BOT.pause = false;
  BOT.say = '';
  BOT.init = 0;
  BOT.ret = 0;

  nextLevel(true);
  ZUSTAND.m = makeMission(BOT_AUSRUESTUNG);
  ZUSTAND.m.kit = {
    ...BOT_AUSRUESTUNG
  };
  ZUSTAND.m.maxHose = BOT_AUSRUESTUNG.schlauch * 15;
  ZUSTAND.m.msgs = [];

  funkSichtbar = true;
  ZUSTAND.m.lage.forEach(([sprecher, text]) => say(sprecher, text));
  openPager('alarm', () => show('game'))
}

// Taktgeber des Computer-Trupps: führt in Abständen (je nach Tempo) den nächsten Schritt aus.
// Plant sich per setTimeout immer wieder selbst neu ein, solange das Spiel im Zuschauen-Modus läuft.
function botLoop() {
  clearTimeout(BOT.tm);
  if (ZUSTAND.scr !== 'game' || !ZUSTAND.watch) return;

  BOT.tm = setTimeout(() => {
    try {
      if (!BOT.pause) botStep()
    } catch (fehler) {
      console.error(fehler)
    }
    botLoop()
  }, Math.round(650 / BOT.spd))
}

// Führt eine Handlung mit dem Text label an einer Kachel aus, falls sie gerade angeboten wird; gedanke = angezeigter Gedanke.
// Sucht die Handlung in den Angeboten wie beim Spieler und löst sie aus.
// Rückgabe: 1 = ausgeführt, 2 = zu wenig AP, 0 = nicht möglich.
function botHandle(kachel, label, gedanke) {
  const einsatz = ZUSTAND.m;
  einsatz.sel = kachel;
  preview();

  const angebote = (kachel >= 0 ? kachelAktionen() : []).concat(dauerAktionen());
  const option = angebote.find(angebot => angebot.l.startsWith(label));
  if (!option) return 0;
  if (option.dis) return option.dis === 'Zu wenig AP' ? 2 : 0;

  BOT.say = gedanke || label;
  funkSichtbar = true;
  act(option);
  return 1
}

// Reicht der Schlauch für den ganzen Weg? Zieht ihn dazu probeweise Feld für Feld nach.
function schlauchReicht(weg) {
  const einsatz = ZUSTAND.m;
  let schlauch = einsatz.hose;
  return weg.every(kachel => {
    const neu = leitungNachziehen(schlauch, kachel),
      passt = neu.length - 1 <= einsatz.maxHose || neu.length <= schlauch.length;
    schlauch = neu;
    return passt
  })
}

// Findet den Weg des Computer-Trupps zu einer Kachel, für die istZiel(kachel) wahr ist; liefert { path } oder null.
// Nimmt den kürzesten Weg. Reicht mit Strahlrohr der Schlauch dafür nicht, geht es erst am Schlauch zurück
// und von der ersten passenden Stelle aus weiter. Gibt es auch so keinen Weg, bleibt es beim kürzesten.
function truppWeg(istZiel) {
  const einsatz = ZUSTAND.m,
    kuerzester = dijkstra(einsatz.tf, istZiel);
  if (!kuerzester || !einsatz.nozzle || schlauchReicht(kuerzester.path)) return kuerzester;

  const zurueck = [];
  for (let i = einsatz.hose.length - 2; i >= 0; i--) {
    const kachel = einsatz.hose[i];
    if (!canWalk(kachel)) break;
    zurueck.push(kachel);
    if (istZiel(kachel)) return { path: zurueck };
    const rest = dijkstra(kachel, istZiel);
    // Kein Feld doppelt: Das automatische Laufen findet seine Stelle über die Kachelnummer
    if (rest && !rest.path.some(feld => zurueck.includes(feld)) && schlauchReicht([...zurueck, ...rest.path])) return { path: [...zurueck, ...rest.path] }
  }
  return kuerzester
}

// Lässt den Trupp zu einer der angegebenen Kacheln gehen (so weit die AP reichen).
// Sucht mit dijkstra den kürzesten Weg, probiert ihn mit wegProbelauf durch und geht den machbaren Teil.
// Rückgabe: 1 = gegangen, 2 = zu wenig AP, 0 = nicht möglich oder schon da.
function botGehe(ziele, gedanke) {
  const einsatz = ZUSTAND.m,
    zielMenge = new Set([...ziele].filter(canWalk));
  BOT.schlauchEnde = false;
  if (zielMenge.has(einsatz.tf) || !zielMenge.size) return 0;

  const weg = truppWeg(kachel => zielMenge.has(kachel));
  if (!weg) return 0;

  const probelauf = wegProbelauf(weg.path);
  // Merken, wenn nur der Schlauch zu kurz ist (siehe Rückweg in botStep)
  BOT.schlauchEnde = probelauf.k < 1 && !!probelauf.why && probelauf.why.startsWith('Schlauch zu Ende');
  if (probelauf.k < 1) return probelauf.why && probelauf.why.startsWith('Nicht genug AP') ? 2 : 0;

  BOT.say = gedanke;
  einsatz.sel = -1;
  einsatz.prev = null;
  doMove(weg.path.slice(0, probelauf.k));
  return 1
}

// Erste geschlossene Innentür auf dem Weg nach draußen (feuerfrei gerechnet), -1 wenn keine im Weg ist.
function tuerImRueckweg() {
  const einsatz = ZUSTAND.m,
    istZu = kachel => MAP[kachel].t === 'door' && !MAP[kachel].haus && einsatz.doors[kachel].st === 'closed',
    weg = breitensuche(einsatz.tf, isOut, kachel => !einsatz.fire[kachel] && (canWalk(kachel) || istZu(kachel)));
  return (weg || []).find(istZu) ?? -1
}

// Entscheidet und führt den nächsten Schritt des Computer-Trupps aus (Vorrang siehe Kopf der Datei).
// Prüft die Ziele der Reihe nach und führt das erste aus, das gelingt; sonst wartet er und beendet die Runde.
function botStep() {
  const einsatz = ZUSTAND.m;
  if (!einsatz || einsatz.over || bewegungLaeuft || ZUSTAND.scr !== 'game') return;

  {
    const wbkNoetig = !isOut(einsatz.tf) && nachbarKacheln(einsatz.tf).concat(einsatz.tf).some(kachel => einsatz.smoke[kachel] >= 2);
    if (einsatz.kit.wbk && einsatz.bat > 0 && einsatz.wbk !== wbkNoetig) einsatz.wbk = wbkNoetig
  }

  const draussen = isOut(einsatz.tf),
    feuerUebrig = brandAktiv(einsatz),
    personenUebrig = einsatz.persons.some(person => person.st !== 'out'),
    fertig = !feuerUebrig && !personenUebrig,
    rueckzug = !draussen && (BOT.ret || einsatz.air <= 2 * rueckwegLuft() + 45 || (BOT.idle | 0) >= 3);
  if (rueckzug) BOT.ret = 1;
  if (draussen) BOT.ret = 0;

  // Wertet das Ergebnis von botHandle/botGehe aus: true heißt „Schritt erledigt, aufhören“.
  // Bei zu wenig AP wird die Runde beendet, bei Erfolg der Leerlauf-Zähler zurückgesetzt.
  const ausfuehren = ergebnis => {
    if (ergebnis === 2) {
      BOT.say = 'Runde beenden';
      endRound();
      return true
    }
    if (ergebnis === 1) BOT.idle = 0;
    return ergebnis === 1
  };

  if (einsatz.round === 1 && !BOT.init) {
    BOT.init = 1;
    BOT.idle = 0;
    BOT.call = null;
    // Wie oft welche Tür schon geöffnet wurde
    BOT.geoeffnet = {}
  }

  // Prüft, ob eine Kachel direkt neben dem Truppführer liegt.
  // Schaut in der Nachbarliste seiner Kachel nach.
  const istNachbar = kachel => nachbarKacheln(einsatz.tf).includes(kachel);

  if (einsatz.round > 70) {
    endMission();
    return
  }

  if (draussen && !fertig && einsatz.air < 120 && !einsatz.t2 && einsatz.round > 1 && einsatz.carry < 0 && !einsatz.fol.length && !tiereFolgen(einsatz).length) {
    if (ausfuehren(botHandle(-1, 'Truppwechsel', 'Truppwechsel: frische Flaschen'))) return
  }

  if (draussen && (fertig || einsatz.air < 120 || (BOT.idle | 0) >= 3) && einsatz.carry < 0 && !einsatz.fol.length && !tiereFolgen(einsatz).length) {
    BOT.say = 'Einsatz beenden';
    endMission();
    return
  }

  // Draußen warten, bis auch die geführten Personen und Hunde im Freien sind
  if (draussen && (einsatz.fol.length || tiereFolgen(einsatz).length)) {
    BOT.say = einsatz.fol.length ? 'wartet auf die geführte Person' : 'wartet auf den Hund';
    endRound();
    return
  }

  // Eingeschlossen ohne Strahlrohr, oder mit Strahlrohr seit 3 Runden ohne Feuer in Reichweite: Mayday absetzen und warten
  if (!draussen && (!einsatz.nozzle || einsatz.may || (BOT.idle | 0) >= 3) && trapped()) {
    if (!einsatz.may && ausfuehren(botHandle(-1, 'Funk: Mayday', 'eingeschlossen – setzt Mayday ab'))) return;
    endRound();
    return
  }

  // Vom Feuer eingeschlossen, aber mit Strahlrohr: erst den Weg freilöschen (weiter unten), dann zurück
  const freiloeschen = !draussen && einsatz.nozzle && trapped();

  // Schlauchtrupp dabei: Personen nur abgeben, wenn noch jemand zu suchen und der Weg nach draußen weit ist.
  // Selbst hinaustragen bringt mehr Punkte und geht schneller.
  const nochZuSuchen = einsatz.persons.some(person => ['hidden', 'lying', 'crouch'].includes(person.st));
  if (einsatz.rt && !draussen && rettetGerade() && nochZuSuchen && (breitensuche(einsatz.tf, isOut, canWalk) || []).length > 5 && ausfuehren(botHandle(-1, 'Funk: Schlauchtrupp', 'gibt die Person an den Schlauchtrupp ab'))) return;

  if (!draussen && !freiloeschen && (einsatz.carry >= 0 || einsatz.fol.length || rueckzug || fertig)) {
    const ausgaenge = [];
    for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
      if (isOut(kachel)) ausgaenge.push(kachel);
    if (ausfuehren(botGehe(ausgaenge, einsatz.carry >= 0 || einsatz.fol.length ? 'bringt die Person nach draußen' : rueckzug ? 'Rückzug: die Luft wird knapp' : 'Auftrag erledigt, raus'))) return;
    // Auf einem anderen Weg zurück kann der Schlauch zu Ende sein: ohne Strahlrohr weiter nach draußen
    if (BOT.schlauchEnde && ausfuehren(botHandle(-1, 'Strahlrohr ablegen', 'Schlauch zu Ende, lässt das Strahlrohr liegen'))) return;
    // Ist hinter dem Trupp eine Tür zugefallen: hingehen und wieder öffnen
    const zuTuer = tuerImRueckweg();
    if (zuTuer >= 0) {
      if (istNachbar(zuTuer)) {
        if (ausfuehren(botHandle(zuTuer, 'Tür öffnen', 'öffnet die zugefallene Tür'))) return
      } else if (ausfuehren(botGehe(nachbarKacheln(zuTuer), 'geht zur zugefallenen Tür'))) return
    }
    endRound();
    return
  }

  if (!einsatz.nozzle && einsatz.carry < 0 && einsatz.noz >= 0) {
    if (einsatz.tf === einsatz.noz || istNachbar(einsatz.noz)) {
      if (ausfuehren(botHandle(-1, 'Strahlrohr aufnehmen'))) return
    } else if (ausfuehren(botGehe([einsatz.noz, ...nachbarKacheln(einsatz.noz)], 'holt das Strahlrohr'))) return
  }

  const sichtbaresFeuer = [];
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
    if (einsatz.fire[kachel] && einsatz.vis[kachel]) sichtbaresFeuer.push(kachel);
  sichtbaresFeuer.sort((a, b) => kachelAbstand(a, einsatz.tf) - kachelAbstand(b, einsatz.tf));

  // Heiße Gasflasche zuerst kühlen
  for (const moebelNr of GASFLASCHEN) {
    const flasche = einsatz.gas && einsatz.gas[moebelNr],
      flaschenKachel = ersteMoebelKachel(moebelNr);
    if (!flasche || flasche.st !== 'ok' || flasche.h < 1 || !einsatz.vis[flaschenKachel] || !einsatz.nozzle) continue;
    if (istNachbar(flaschenKachel)) {
      if (ausfuehren(botHandle(flaschenKachel, 'Gasflasche kühlen', 'kühlt die Gasflasche'))) return
    } else if (ausfuehren(botGehe(nachbarKacheln(flaschenKachel), 'geht zur heißen Gasflasche'))) return
  }

  // Sind noch Personen zu finden, hilft der Schlauchtrupp beim Löschen. Bis er da ist, löscht der Trupp selbst weiter
  // (sonst verraucht das Haus während des Anmarschs), danach überlässt er ihm das Feuer und sucht.
  if (einsatz.rt) {
    if (nochZuSuchen && !draussen && sichtbaresFeuer.length > 2 && einsatz.rt.st === 'ready' && ausfuehren(botHandle(einsatz.tf, 'Funk: Schlauchtrupp zur Brand', 'fordert den Schlauchtrupp zum Löschen nach'))) return;
    if (nochZuSuchen && einsatz.rt.st === 'loeschen' && !trapped())
      for (let i = sichtbaresFeuer.length - 1; i >= 0; i--)
        if (feuerUebernommen(sichtbaresFeuer[i])) sichtbaresFeuer.splice(i, 1)
  }

  for (const feuerKachel of sichtbaresFeuer)
    if (einsatz.nozzle && reach(feuerKachel)) {
      // Mehrere Feuerfelder: erst kühlen, dann löscht der Strahl bis zu 3 auf einmal
      if (strahlFelder(feuerKachel, true).length > 1 && !einsatz.cool[MAP[feuerKachel].room] && ausfuehren(botHandle(feuerKachel, 'Sprühstoß: Raum', 'kühlt die Rauchgase'))) return;
      if (ausfuehren(botHandle(feuerKachel, 'Sprühstrahl:', 'löscht mit dem Sprühstrahl'))) return
    }

  // Keine Flammen mehr in Reichweite: Glutnester nachlöschen
  const sichtbareGlut = [];
  einsatz.glut.forEach((runden, kachel) => {
    if (runden && einsatz.vis[kachel]) sichtbareGlut.push(kachel)
  });
  for (const glutKachel of sichtbareGlut)
    if (einsatz.nozzle && inReichweite(glutKachel) && ausfuehren(botHandle(glutKachel, 'Nachlöschen', 'löscht Glutnester nach'))) return;

  for (const person of einsatz.persons)
    if (person.st === 'crouch' && (einsatz.vis[person.i] || person.found)) {
      if (istNachbar(person.i)) {
        if (ausfuehren(botHandle(person.i, 'Person mitnehmen', 'nimmt die Person mit'))) return
      } else if (ausfuehren(botGehe(nachbarKacheln(person.i), 'geht zur Person'))) return
    }

  for (const person of einsatz.persons)
    if (person.st === 'lying' && (einsatz.vis[person.i] || person.found)) {
      if (istNachbar(person.i)) {
        if (ausfuehren(botHandle(person.i, 'Person aufnehmen', 'nimmt die Person auf'))) return
      } else if (ausfuehren(botGehe(nachbarKacheln(person.i), 'geht zur Person'))) return
    }

  if ((sichtbaresFeuer.length || sichtbareGlut.length) && einsatz.nozzle) {
    const standorte = [];
    for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
      if (canWalk(kachel) && (sichtbaresFeuer.length ? sichtbaresFeuer : sichtbareGlut).some(feuerKachel => reach(feuerKachel, kachel))) standorte.push(kachel);
    if (ausfuehren(botGehe(standorte, 'geht zum Feuer vor'))) return
  }

  if (feuerUebrig && einsatz.nozzle && !sichtbaresFeuer.length && !sichtbareGlut.length) {
    const brandRaeume = new Set([einsatz.fireRoom]);
    for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
      if ((einsatz.fire[kachel] || einsatz.glut[kachel]) && einsatz.seen[kachel] && MAP[kachel].room) brandRaeume.add(MAP[kachel].room);

    let ziele = [];
    for (const raum of brandRaeume) ziele.push(...RAUM_KACHELN[raum].filter(kachel => canWalk(kachel) && !einsatz.vis[kachel]));
    if (!ziele.length)
      for (const raum of brandRaeume) ziele.push(...RAUM_KACHELN[raum].filter(canWalk));
    if (ziele.length && ausfuehren(botGehe(ziele, 'geht in den Brandraum vor'))) return
  }

  // Tiere in Box und Zwinger mitnehmen, wenn er ohnehin davorsteht
  for (const tier of tiereListe(einsatz)) {
    if (tier.st !== 'drin' || !einsatz.vis[tier.i] || (tier.art === 'katze' && truppmannTraegtKatze(einsatz))) continue;
    const plaetze = alleMoebelKacheln(tier.f),
      davor = plaetze.find(istNachbar);
    if (davor != null) {
      if (ausfuehren(botHandle(davor, tier.art === 'hund' ? 'Zwinger öffnen' : `${tier.name} aus der Box holen`))) return
    } else if (ausfuehren(botGehe(plaetze.flatMap(nachbarKacheln), 'holt ein Tier'))) return
  }

  const katze = einsatz.cat;
  if (katze && katze.st === 'free' && einsatz.vis[katze.i] && !truppmannTraegtKatze(einsatz)) {
    if (istNachbar(katze.i)) {
      if (ausfuehren(botHandle(katze.i, 'Katze einfangen'))) return
    } else if (ausfuehren(botGehe(nachbarKacheln(katze.i), 'versucht die Katze zu erwischen'))) return
  }

  // Prüft, ob es in einem Raum noch etwas zu tun gibt (Ungesehenes, Feuer oder undurchsuchte Verstecke).
  // Verknüpft die einzelnen Bedingungen mit „oder“.
  const unerforscht = raum => raum && (RAUM_KACHELN[raum].some(kachel => !einsatz.seen[kachel]) || (raum === einsatz.fireRoom && feuerUebrig) || RAUM_KACHELN[raum].some(kachel => einsatz.fire[kachel] && einsatz.seen[kachel]) || (einsatz.persons.some(person => !person.found) && MOEBEL_LISTE.some((moebel, moebelNr) => VERSTECK[moebel[0]] && !einsatz.searched.includes(moebelNr) && MAP[ersteMoebelKachel(moebelNr)].room === raum)));

  // Sortierhilfe: Türen, die an den Brandraum grenzen, kommen zuerst.
  // Vergleicht, ob eine der beiden Seiten der Türen im Brandraum liegt.
  const fireFirst = (a, b) => (MAP[b].sides.some(seite => MAP[seite].room === einsatz.fireRoom) ? 1 : 0) - (MAP[a].sides.some(seite => MAP[seite].room === einsatz.fireRoom) ? 1 : 0);

  // Es zählt nur, was hinter der Tür zu tun ist, nicht im eigenen Raum. Selbstschließende Türen öffnet er
  // höchstens zweimal, sonst steht er bis zum Schluss davor und öffnet sie immer wieder.
  const eigenerRaum = MAP[einsatz.tf].room;
  const tueren = DOORS.filter(tuerKachel => {
    const feld = MAP[tuerKachel],
      tuer = einsatz.doors[tuerKachel];
    return !feld.haus && einsatz.seen[tuerKachel] && (tuer.st === 'closed' || tuer.st === 'locked') && (BOT.geoeffnet[tuerKachel] | 0) < 2 && feld.sides.some(seite => MAP[seite].room !== eigenerRaum && unerforscht(MAP[seite].room))
  }).sort((a, b) => fireFirst(a, b) || kachelAbstand(a, einsatz.tf) - kachelAbstand(b, einsatz.tf));
  for (const tuerKachel of tueren) {
    const tuer = einsatz.doors[tuerKachel];
    if (istNachbar(tuerKachel)) {
      const raum = otherRoom(tuerKachel);
      // Warm kann eine Runde später schon heiß sein: dann vor dem Öffnen noch einmal prüfen
      const veraltet = tuer.chk === 'warm' && tuer.chkRunde !== einsatz.round;
      const handlung = !tuer.chk || veraltet ? 'Tür prüfen' : tuer.st === 'locked' && tuer.known ? (einsatz.kit.halligan ? 'Aufbrechen mit Halligan' : 'Tür eintreten') : tuer.chk === 'heiß' && !einsatz.cool[raum] ? 'Raum durch Türspalt kühlen' : 'Tür öffnen';
      const ergebnis = botHandle(tuerKachel, handlung);
      if (ergebnis === 1 && handlung === 'Tür öffnen') BOT.geoeffnet[tuerKachel] = (BOT.geoeffnet[tuerKachel] | 0) + 1;
      if (ausfuehren(ergebnis)) return
    } else if (ausfuehren(botGehe(nachbarKacheln(tuerKachel), 'geht zur nächsten Tür'))) return
  }

  if (einsatz.persons.some(person => person.st === 'hidden') && BOT.shout !== einsatz.round && einsatz.round % 3 === 1 && !draussen) {
    BOT.shout = einsatz.round;
    if (ausfuehren(botHandle(-1, 'Rufen', 'ruft nach Vermissten'))) return
  }

  const rufZiel = einsatz.call && einsatz.call.to >= 0 ? einsatz.call.to : einsatz.tf;
  if (einsatz.call) BOT.call = einsatz.call.to;
  const bezugsKachel = BOT.call != null ? BOT.call : einsatz.tf;
  if (einsatz.persons.some(person => !person.found)) {
    const verstecke = MOEBEL_LISTE.map((moebel, moebelNr) => moebelNr).filter(moebelNr => VERSTECK[MOEBEL_LISTE[moebelNr][0]] && !einsatz.searched.includes(moebelNr) && alleMoebelKacheln(moebelNr).some(kachel => einsatz.seen[kachel])).sort((a, b) => kachelAbstand(ersteMoebelKachel(a), bezugsKachel) - kachelAbstand(ersteMoebelKachel(b), bezugsKachel));
    for (const moebelNr of verstecke) {
      const moebelKacheln = alleMoebelKacheln(moebelNr);
      if (moebelKacheln.some(istNachbar)) {
        if (ausfuehren(botHandle(moebelKacheln.find(istNachbar), MOEBEL[MOEBEL_LISTE[moebelNr][0]].n + ' durchsuchen'))) return
      } else if (ausfuehren(botGehe(moebelKacheln.flatMap(nachbarKacheln), 'durchsucht die Verstecke'))) return
    }
  }

  const grenzKacheln = [];
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
    if (!isOut(kachel) && canWalk(kachel) && nachbarKacheln(kachel).some(nachbar => !einsatz.seen[nachbar])) grenzKacheln.push(kachel);
  if (grenzKacheln.length && ausfuehren(botGehe(grenzKacheln, 'erkundet das Haus'))) return;

  if (!feuerUebrig && einsatz.smoke.some(Boolean)) {
    const fensterOffen = WINS.some(fenster => einsatz.wins[fenster] !== 'zu');
    if (!fensterOffen) {
      for (const fenster of WINS) {
        if (fensterStandorte(fenster).includes(einsatz.tf)) {
          if (ausfuehren(botHandle(fenster, 'Fenster öffnen', 'öffnet ein Fenster'))) return
        }
      }
      const fensterPlaetze = WINS.flatMap(fensterStandorte);
      if (ausfuehren(botGehe(fensterPlaetze, 'geht zum Fenster'))) return
    } else if (!einsatz.fan && !einsatz.funk) {
      if (ausfuehren(botHandle(-1, 'Funk: Lüfter starten', 'fordert den Lüfter an'))) return
    }
  }

  BOT.idle = (BOT.idle | 0) + 1;
  BOT.say = 'sichert und wartet';
  endRound()
}
