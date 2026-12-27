/* =====================================================================
   F2Y – Feuer in Pixelstadt · schlauchtrupp.js
   ---------------------------------------------------------------------
   Der gekaufte Schlauchtrupp wartet neben dem Eingang. Per Funk beim
   Fahrzeugführer nachgefordert, übernimmt er einen von zwei Aufträgen:

   - Brandbekämpfung mit 2. Rohr: Er geht mit eigenem (orangem) Schlauch auf
     das gewählte Feld, löscht von dort und von den vier Feldern daneben alles,
     was er erreicht, wartet noch eine Runde und geht zurück.
   - Menschenrettung: Er holt eine liegende Person oder nimmt dem Trupp eine
     getragene oder geführte ab und bringt sie hinaus (300 statt 500 Punkte).

   Er hat 6 AP je Runde und ist beliebig oft einsetzbar, aber erst wieder,
   wenn er zurück neben dem Eingang steht. Er nimmt nur bekannte Felder und
   Türen, die der Trupp schon einmal geöffnet hat.

   einsatz.rt: { st, a, b, p, ziel, hose[], fuehrt, gewartet, stuck }
     st  ready bereit · vor geht zum Löschfeld · loeschen löscht · in geht zur Person
         carry bringt sie raus · home geht zurück
     a, b  Felder der beiden Einsatzkräfte · p Nummer der Person · ziel Löschfeld
   ===================================================================== */
const SCHLAUCHTRUPP_AP = 6,
  // Nach dem Abgeben einer Person gilt die Abstandsregel für den eigenen Trupp so viele Runden nicht
  ABGABE_SCHONFRIST = 3,
  // Punkte für den gelöschten Brand: alles selbst gelöscht bzw. alles vom Schlauchtrupp gelöscht
  FEUER_PUNKTE = 500,
  FEUER_PUNKTE_SCHLAUCHTRUPP = 300;

// Der Schlauchtrupp zu Beginn eines Einsatzes (null, wenn er nicht dabei ist).
const schlauchtruppNeu = kit => kit.rtrupp && SCHLAUCHTRUPP_PLATZ.length ? {
  st: 'ready',
  a: SCHLAUCHTRUPP_PLATZ[0],
  b: SCHLAUCHTRUPP_PLATZ[1],
  p: -1,
  ziel: -1,
  hose: []
} : null;

// Raumname mit Richtung für den Einsatzbefehl: „in der Küche“ → „in die Küche“, „im Büro“ → „ins Büro“.
function raumWohin(raum) {
  const wo = RAUM_NAME_IN[raum];
  if (!wo) return 'ins Gebäude';
  const mehrzahl = wo.match(/^in den (?:(\S+)en )?(Verschläge|Toilette)n$/);
  if (mehrzahl) return `in die ${mehrzahl[1] ? mehrzahl[1] + 'en ' : ''}${mehrzahl[2] === 'Toilette' ? 'Toiletten' : mehrzahl[2]}`;
  return wo
    .replace(/^auf dem (\S+)en Parkdeck/, 'auf das $1e Parkdeck')
    .replace(/^in der (offene)n /, 'in die $1 ')
    .replace(/^in der /, 'in die ')
    .replace(/^im (?=\S*(bad|büro|zimmer|lager|foyer|apartment)\b)/i, 'ins ')
    .replace(/^im /, 'in den ')
}

/* ---------- Nachfordern ---------- */
// Warum der Schlauchtrupp gerade nicht nachgefordert werden kann; leer, wenn es geht.
function nachfordernSperre() {
  const einsatz = ZUSTAND.m,
    { st } = einsatz.rt;
  if (st !== 'ready') return st === 'home' ? 'Noch auf dem Rückweg' : 'Hat schon einen Auftrag';
  if (einsatz.funk) return 'Nur ein Funkspruch pro Runde';
  return einsatz.ap < 1 ? 'Zu wenig AP' : ''
}

// Funkspruch des Trupps und Befehl des Fahrzeugführers.
function nachfordernFunk(auftrag, mittel, raum) {
  const einsatz = ZUSTAND.m;
  einsatz.funk = true;
  say('tf', `„Fahrzeugführer von ${truppName()}: Schlauchtrupp zur ${auftrag} nachfordern${RAUM_NAME[raum] ? ', ' + RAUM_NAME[raum] : ''}. Kommen!“`);
  say('ff', `„Verstanden. Schlauchtrupp zur ${auftrag}${mittel} ${raumWohin(raum)} vor!“`)
}

// Schlauchtrupp zur Brandbekämpfung auf ein Feld schicken.
function schlauchtruppLoeschen(kachel) {
  const einsatz = ZUSTAND.m;
  Object.assign(einsatz.rt, { st: 'vor', ziel: kachel, p: -1, hose: [VERTEILER_KACHEL], gewartet: false, stuck: 0 });
  nachfordernFunk('Brandbekämpfung', ' mit 2. Rohr', MAP[kachel].room || nachbarRaum(kachel))
}

// Schlauchtrupp zu einer Person schicken.
function schlauchtruppRetten(personNr) {
  const einsatz = ZUSTAND.m;
  Object.assign(einsatz.rt, { st: 'in', ziel: -1, p: personNr, hose: [], fuehrt: false, stuck: 0 });
  const ort = personOrt(einsatz.persons[personNr]);
  nachfordernFunk('Menschenrettung', '', MAP[ort].room || nachbarRaum(ort))
}

// Raum neben einer Tür (Türfelder gehören selbst zu keinem Raum).
const nachbarRaum = kachel => nachbarKacheln(kachel).map(nachbar => MAP[nachbar].room).find(Boolean);

// Feld, auf dem eine Person ist; Getragene sind beim Truppführer.
const personOrt = person => person.st === 'carried' ? ZUSTAND.m.tf : person.i;

// Knopf: auf das angetippte Feld zur Brandbekämpfung nachfordern (nur sichtbare, freie Felder im Haus); sonst null.
function loeschKnopf(kachel) {
  const einsatz = ZUSTAND.m;
  if (!einsatz.rt || !einsatz.vis[kachel] || isOut(kachel) || !walkable(kachel) || !brandAktiv(einsatz)) return null;
  return {
    l: 'Funk: Schlauchtrupp zur Brandbekämpfung',
    ap: 1,
    fn: () => schlauchtruppLoeschen(kachel),
    dis: nachfordernSperre() || (schlauchtruppWeg(kachel) ? '' : 'Kein freier Weg vom Eingang hierher')
  }
}

// Knopf: eine Person holen (nur am Schlauch oder an der Leine) oder dem Trupp abnehmen lassen.
function rettungsKnopf(personNr, text) {
  const einsatz = ZUSTAND.m,
    person = einsatz.persons[personNr],
    ort = personOrt(person),
    beimTrupp = person.st === 'carried' || person.st === 'follow';
  return {
    l: text,
    ap: 1,
    fn: () => schlauchtruppRetten(personNr),
    dis: nachfordernSperre() || (!beimTrupp && lineDist(ort, einsatz.hose, einsatz.leine) > 1 ? 'Person muss am Schlauch oder an der Leine sein' : schlauchtruppWeg(ort) ? '' : 'Kein freier Weg vom Eingang hierher')
  }
}

/* ---------- Weg ---------- */
// Tür, die der Trupp schon einmal geöffnet hat und die wieder zu ist: Der Schlauchtrupp darf sie öffnen.
const tuerWiederAuf = kachel => MAP[kachel].t === 'door' && !MAP[kachel].haus && ZUSTAND.m.doors[kachel].st === 'closed' && !!ZUSTAND.m.doors[kachel].trupp;

// Darf der Schlauchtrupp dieses Feld nehmen? Mit durchFeuer zählen auch brennende Felder (er löscht sie dann erst).
function schlauchtruppFrei(kachel, durchFeuer) {
  const einsatz = ZUSTAND.m;
  if (canWalk(kachel) || (tuerWiederAuf(kachel) && !einsatz.fire[kachel])) return true;
  return durchFeuer && !!einsatz.fire[kachel] && !!einsatz.seen[kachel] && ((MAP[kachel].t === 'floor' && MAP[kachel].f < 0) || (MAP[kachel].t === 'door' && doorOpen(kachel)))
}

// Kürzester Weg des Schlauchtrupps zu einem Feld (Kachelliste, leer wenn er dort steht) oder null.
const schlauchtruppWeg = (ziel, durchFeuer) => ZUSTAND.m.rt.a === ziel ? [] : breitensuche(ZUSTAND.m.rt.a, kachel => kachel === ziel, kachel => schlauchtruppFrei(kachel, durchFeuer));

/* ---------- Löschen ---------- */
// Das Löschfeld und die vier Felder daneben, auf denen er stehen kann.
const loeschFelder = () => {
  const { ziel } = ZUSTAND.m.rt;
  return ziel < 0 ? [] : [ziel, ...nachbarKacheln(ziel).filter(kachel => walkable(kachel) && !isOut(kachel))]
};

// Übernimmt der Schlauchtrupp dieses Feuer gerade? Dann darf der Trupp daran vorbeigehen.
function feuerUebernommen(kachel) {
  const { rt } = ZUSTAND.m;
  return !!rt && (rt.st === 'vor' || rt.st === 'loeschen') && loeschFelder().some(feld => feld === kachel || reach(kachel, feld))
}

// Was er von einem Feld aus als Nächstes löscht: Glut, die gleich wieder aufflammt, sonst das nächste Feuer, sonst das nächste Glutnest, oder -1.
const feuerVon = feld => {
  const { fire, glut } = ZUSTAND.m,
    eilig = naechstesVon(feld, glut.map(runden => runden === 1));
  if (eilig >= 0) return eilig;
  const feuer = naechstesVon(feld, fire);
  return feuer >= 0 ? feuer : naechstesVon(feld, glut)
};

function naechstesVon(feld, fire) {
  if (fire[feld]) return feld;
  let bestes = -1;
  fire.forEach((brennt, kachel) => {
    if (brennt && reach(kachel, feld) && (bestes < 0 || kachelAbstand(kachel, feld) < kachelAbstand(bestes, feld))) bestes = kachel
  });
  return bestes
}

/* ---------- Eine Runde ---------- */
// Bewegt den Schlauchtrupp am Rundenende mit 6 AP weiter.
function schlauchtruppRunde() {
  const einsatz = ZUSTAND.m,
    trupp = einsatz.rt;
  if (!trupp || trupp.st === 'ready') return;
  let ap = SCHLAUCHTRUPP_AP;
  const mitRohr = trupp.hose.length > 0;

  // AP für eine Handlung abziehen; false, wenn sie in dieser Runde nicht mehr reichen
  const zahlen = kosten => {
    if (kosten > ap) return false;
    ap -= kosten;
    return true
  };

  const loeschen = kachel => {
    if (!zahlen(2)) return false;
    // Glutnester löscht er wie der Trupp bis zu 3 auf einmal nach
    (einsatz.glut[kachel] ? glutFelder(kachel, trupp.a) : [kachel]).forEach(feld => extinguish(feld, true));
    return true
  };

  // Ein Feld auf das Ziel zugehen. Feuer im Weg löscht er mit dem 2. Rohr. Liefert false, wenn für diese Runde Schluss ist.
  const gehen = ziel => {
    const weg = schlauchtruppWeg(ziel) || (mitRohr ? schlauchtruppWeg(ziel, true) : null);
    if (!weg) {
      if (!trupp.stuck) say('ff', 'Der Schlauchtrupp kommt nicht weiter, sein Weg ist versperrt.');
      trupp.stuck = 1;
      return false
    }
    trupp.stuck = 0;
    const naechste = weg[0];
    if (einsatz.fire[naechste]) return loeschen(naechste);

    if (tuerWiederAuf(naechste)) {
      if (!zahlen(1)) return false;
      const hier = MAP[trupp.a].room;
      MAP[naechste].sides.map(seite => MAP[seite].room).filter(raum => raum && raum !== hier).forEach(raum => {
        // Vor dem Öffnen kühlt er heiße Räume durch den Türspalt, damit nichts durchzündet
        if (einsatz.heat[raum] >= BRAND.bd) {
          einsatz.cool[raum] = 2;
          einsatz.heat[raum] = Math.max(0, einsatz.heat[raum] - 3)
        }
      });
      einsatz.doors[naechste].st = 'open';
      neuZeichnen();
      return true
    }

    const traegt = trupp.st === 'carry' && !trupp.fuehrt;
    if (!zahlen(traegt ? 3 : !isOut(naechste) && einsatz.smoke[naechste] >= 2 ? 2 : 1)) return false;
    trupp.b = trupp.a;
    trupp.a = naechste;
    if (mitRohr) trupp.hose = leitungNachziehen(trupp.hose, naechste);
    if (trupp.st === 'carry') einsatz.persons[trupp.p].i = naechste;
    return true
  };

  // Eine Person übernehmen: aufheben oder dem eigenen Trupp abnehmen.
  const uebernehmen = person => {
    if (!zahlen(1)) return false;
    const vomTrupp = person.st === 'carried' || person.st === 'follow';
    // Wer noch laufen kann, wird geführt, sonst getragen
    trupp.fuehrt = person.st === 'follow' || person.st === 'crouch';
    if (person.st === 'carried') einsatz.carry = -1;
    einsatz.fol = einsatz.fol.filter(nr => nr !== trupp.p);
    person.st = 'rt';
    person.i = trupp.a;
    trupp.st = 'carry';
    let zusatz = '';
    if (vomTrupp && !einsatz.nozzle && !isOut(einsatz.tf) && lineDist(einsatz.tf, [...einsatz.hose, einsatz.noz], einsatz.leine) > 1) {
      einsatz.schonfrist = einsatz.round + ABGABE_SCHONFRIST;
      zusatz = ` Kommt in den nächsten ${ABGABE_SCHONFRIST} Runden zurück an Schlauch oder Leine.`
    }
    say('ff', `Der Schlauchtrupp hat ${person.k === 'child' ? 'das Kind' : 'die Person'} übernommen und bringt ${person.k === 'child' ? 'es' : 'sie'} raus.${zusatz}`);
    if (vomTrupp && AUTO_LAUF) AUTO_LAUF.stop = true;
    return true
  };

  for (let i = 0; i < 60 && ap > 0; i++) {
    if (trupp.st === 'vor') {
      if (trupp.a === trupp.ziel) trupp.st = 'loeschen';
      else if (!gehen(trupp.ziel)) break
    } else if (trupp.st === 'loeschen') {
      const feuer = feuerVon(trupp.a);
      if (feuer >= 0) {
        trupp.gewartet = false;
        if (!loeschen(feuer)) break;
        continue
      }
      const besser = loeschFelder().find(feld => feld !== trupp.a && feuerVon(feld) >= 0 && schlauchtruppWeg(feld));
      if (besser != null) {
        trupp.gewartet = false;
        if (!gehen(besser)) break
      } else if (!trupp.gewartet) {
        // Nichts mehr in Reichweite: eine Runde stehen bleiben, falls etwas wieder aufflammt
        trupp.gewartet = true;
        break
      } else {
        trupp.st = 'home';
        if (brandAktiv(einsatz)) say('ff', 'Schlauchtrupp: Mehr erreichen wir hier nicht, wir kommen zurück. Es brennt oder glimmt noch.')
      }
    } else if (trupp.st === 'in') {
      const person = einsatz.persons[trupp.p];
      if (!['lying', 'crouch', 'carried', 'follow'].includes(person.st)) {
        trupp.st = 'home';
        continue
      }
      const ort = personOrt(person);
      if (trupp.a === ort || nachbarKacheln(ort).includes(trupp.a)) {
        if (!uebernehmen(person)) break
      } else if (!gehen(ort)) break
    } else if (trupp.st === 'carry') {
      if (isOut(trupp.a)) {
        const person = einsatz.persons[trupp.p];
        person.st = 'out';
        person.rt = true;
        trupp.st = 'home';
        say('ff', lebt(person) ? 'Der Schlauchtrupp hat die Person dem Rettungsdienst übergeben.' : 'Der Schlauchtrupp hat die Person hinausgebracht. Sie zeigt keine Lebenszeichen mehr.');
        if (lebt(person)) GERAEUSCHE.ok();
        rescue()
      } else {
        const ausgang = breitensuche(trupp.a, isOut, kachel => schlauchtruppFrei(kachel));
        if (!gehen(ausgang ? ausgang[ausgang.length - 1] : SCHLAUCHTRUPP_PLATZ[0])) break
      }
    } else {
      if (trupp.a !== SCHLAUCHTRUPP_PLATZ[0]) {
        // Mit dem 2. Rohr geht er im Haus am eigenen Schlauch zurück und holt ihn dabei ein
        // (versperrt dort etwas den Weg, geht er ab da auf dem kürzesten Weg hinaus)
        const zurueck = trupp.hose.length > 2 && !isOut(trupp.a) && !MAP[trupp.a].haus ? trupp.hose[trupp.hose.length - 2] : -1;
        if (zurueck >= 0 && !schlauchtruppFrei(zurueck)) trupp.direkt = true;
        if (!gehen(zurueck >= 0 && !trupp.direkt ? zurueck : SCHLAUCHTRUPP_PLATZ[0])) break;
        continue
      }
      Object.assign(trupp, { st: 'ready', b: SCHLAUCHTRUPP_PLATZ[1], p: -1, ziel: -1, hose: [], fuehrt: false, direkt: false });
      say('ff', 'Schlauchtrupp wieder einsatzbereit.');
      break
    }
  }
}
