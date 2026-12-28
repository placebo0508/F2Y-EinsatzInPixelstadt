/* =====================================================================
   F2Y – Feuer in Pixelstadt · aktionen.js
   ---------------------------------------------------------------------
   Alles, was der Trupp tun kann, und der Ablauf einer Runde.

   - Einzelne Handlungen: rufen, durchsuchen, tragen, führen, Türen,
     löschen, Leine, Lüfter, Katze, Truppwechsel (Schlauchtrupp: schlauchtrupp.js)
   - endRound(): Runde beenden, Welt weiterrechnen, Luft prüfen
   - doMove() / autoGo(): Laufen (auch automatisch über mehrere Runden)
   - kachelAktionen() / dauerAktionen(): welche Knöpfe gerade angeboten werden
   ===================================================================== */
/* ---------- Aktionen ---------- */
// Rufen: wache Personen antworten mit Richtung, das versteckte Kind wimmert, die Katze maunzt.
// Geht alle Personen und die Katze durch und meldet für jede, die sich bemerkbar macht, eine grobe Richtung im Funk.
function shout() {
  const einsatz = ZUSTAND.m;
  let geantwortet = false;

  // Grobe Richtung von einer Kachel zur anderen als Text („von rechts oben“, „ganz nah“).
  // Vergleicht die Koordinaten und wählt links/rechts und oben/unten erst ab 2 Feldern Abstand.
  const richtung = (von, nach) => {
    const dx = kachelSpalte(nach) - kachelSpalte(von),
      dy = kachelZeile(nach) - kachelZeile(von);
    if (Math.abs(dx) + Math.abs(dy) <= 1) return 'ganz nah';

    const waagerecht = dx > 1 ? 'rechts' : dx < -1 ? 'links' : '',
      senkrecht = dy > 1 ? 'unten' : dy < -1 ? 'oben' : '';
    // Schräg nebenan: in keiner Richtung 2 Felder entfernt
    return waagerecht || senkrecht ? 'von ' + [waagerecht, senkrecht].filter(Boolean).join(' ') : 'ganz nah'
  };

  for (const person of einsatz.persons)
    if (person.st === 'hidden') {
      const versteck = ersteMoebelKachel(person.furn);
      if (person.k !== 'child') {
        // Erwachsene in einem Versteck (Umkleidekabine) antworten nur, wenn sie wach sind
        if (!person.awake || person.hp < 250) continue;
        say('tf', `„Hilfe! Ich bin ${VERSTECK[MOEBEL_LISTE[person.furn][0]].replace(/^I/, 'i')}!“ – ruft eine Person, ungefähr ${richtung(einsatz.tf,versteck)}.`);
        einsatz.call = {
          to: versteck,
          r: einsatz.round
        };
        geantwortet = true;
        continue
      }
      if (!lebt(person)) continue;
      say('tf', `„Feuerwehr! Ist hier jemand?“ – Ein Kind weint leise, ungefähr ${richtung(einsatz.tf,versteck)}.`);
      einsatz.call = {
        to: versteck,
        r: einsatz.round
      };
      geantwortet = true
    }

  for (const person of einsatz.persons)
    if (person.st === 'crouch' && !einsatz.vis[person.i]) {
      // Ansprechbare Erwachsene rufen, in welchem Raum sie sind; Kinder nicht
      const raum = MAP[person.i].room;
      if (person.k !== 'child' && raum && RAUM_NAME_IN[raum]) say('tf', `„Hilfe! Ich bin ${RAUM_NAME_IN[raum]}!“ – ruft eine Person, ungefähr ${richtung(einsatz.tf,person.i)}.`);
      else say('tf', `„Hilfe! Hier!“ – Eine Person ruft, ungefähr ${richtung(einsatz.tf,person.i)}.`);
      geantwortet = true
    }

  if (einsatz.cat && einsatz.cat.st === 'free') {
    say('tf', `Miau! Irgendwo maunzt eine Katze, ungefähr ${richtung(einsatz.tf,einsatz.cat.i)}.`);
    geantwortet = true
  }

  if (tiereAntworten(richtung)) geantwortet = true;

  if (!geantwortet) say('tf', '„Feuerwehr! Ist hier jemand?“ – Keine Antwort.')
}

// Ein Möbelstück durchsuchen, ob sich dort jemand versteckt (Kind oder Erwachsener in einer Umkleidekabine).
// Merkt das Möbel als durchsucht und stellt ein gefundenes Kind auf das nächste freie Nachbarfeld, von wo es dem Trupp folgt.
function search(moebel) {
  const einsatz = ZUSTAND.m,
    moebelArt = MOEBEL_LISTE[moebel][0];
  einsatz.searched.push(moebel);

  const person = einsatz.persons.find(kandidat => kandidat.st === 'hidden' && kandidat.furn === moebel);
  if (person) {
    const plaetze = [...new Set(alleMoebelKacheln(moebel).flatMap(nachbarKacheln))].filter(kachel => canWalk(kachel) && kachel !== einsatz.tf && !personAt(kachel)).sort((a, b) => kachelAbstand(a, einsatz.tf) - kachelAbstand(b, einsatz.tf));
    person.i = plaetze[0] ?? einsatz.tm;
    person.found = true;

    // Bewusstlose Erwachsene liegen danach neben dem Versteck und müssen getragen werden; Kinder gehen immer mit
    if (person.k !== 'child' && (!person.awake || person.hp < 250)) {
      person.st = 'lying';
      say('tf', `${VERSTECK[moebelArt]} liegt eine Person, bewusstlos! Der Trupp zieht sie heraus.`);
      GERAEUSCHE.ok();
      return
    }
    person.st = 'follow';
    einsatz.fol.push(einsatz.persons.indexOf(person));

    say('tf', person.k === 'child' ? `${VERSTECK[moebelArt]} kauert ein Kind! Es hält sich am Trupp fest und folgt.` : `${VERSTECK[moebelArt]} kauert eine Person! Sie hält sich am Trupp fest und folgt.`);
    GERAEUSCHE.ok()
  } else say('tf', `${VERSTECK[moebelArt]}: niemand.`)
}

// Eine liegende Person aufnehmen und tragen.
// Legt ein gehaltenes Strahlrohr am eigenen Standort ab, setzt die Person auf „getragen“ und merkt sie sich als Last.
function pickUp(person) {
  const einsatz = ZUSTAND.m;
  if (einsatz.nozzle) {
    einsatz.nozzle = false;
    einsatz.noz = einsatz.tf;
    say('tf', 'Strahlrohr abgelegt.')
  }

  say('tf', 'Funk an den Fahrzeugführer: „Person gefunden, bringen sie ins Freie.“');
  person.st = 'carried';
  einsatz.carry = einsatz.persons.indexOf(person)
}

// Eine ansprechbare Person mitnehmen, sodass sie dem Trupp folgt.
// Setzt ihren Zustand auf „folgt“ und trägt sie in die Liste der geführten Personen ein.
function lead(person) {
  const einsatz = ZUSTAND.m;
  person.st = 'follow';
  einsatz.fol.push(einsatz.persons.indexOf(person));
  say('tf', '„Wir bringen Sie raus. Halten Sie sich an mir fest!“ Die Person folgt dem Trupp.')
}

// Die getragene Person auf einer Kachel ablegen.
// Setzt Position und Zustand „liegt“ der Person und löscht die Last des Trupps.
function putDown(kachel) {
  const einsatz = ZUSTAND.m,
    person = einsatz.persons[einsatz.carry];
  person.i = kachel;
  person.st = 'lying';
  einsatz.carry = -1
}

// Einer Person eine Fluchthaube überziehen, damit sie im Rauch kaum noch Zustand verliert.
// Zählt die verbrauchten Hauben hoch und markiert die Person als geschützt.
function fluchthaubeAufsetzen(person) {
  const einsatz = ZUSTAND.m;
  einsatz.hoodUsed++;
  person.hood = true;
  say('tf', `Fluchthaube sitzt. ${person.k === 'child' ? 'Das Kind' : 'Die Person'} ist vor Rauch geschützt, aber nicht vor der Hitze.`)
}

// Knopf „Fluchthaube überziehen“ (leere Liste, wenn die Person schon eine trägt oder keine eingepackt ist).
const haubenKnopf = person => {
  const { kit, hoodUsed } = ZUSTAND.m;
  return person.hood || !kit.haube ? [] : [aktionsKnopf('Fluchthaube überziehen', 2, 2, () => fluchthaubeAufsetzen(person), hoodUsed < kit.haube ? '' : 'Keine Fluchthaube mehr übrig')]
};

// Eine Tür prüfen (Handrücken oder Wärmebild), ob sie kalt, warm oder heiß ist.
// Liest die Hitze des Raums hinter der Tür und merkt das Ergebnis an der Tür. Wer sie anfasst, merkt auch, ob sie abgeschlossen ist.
function checkDoor(kachel) {
  const einsatz = ZUSTAND.m,
    raum = otherRoom(kachel),
    hitze = einsatz.heat[raum] || 0,
    ergebnis = hitze >= BRAND.bd ? 'heiß' : hitze >= 2 ? 'warm' : 'kalt',
    zu = einsatz.doors[kachel].st === 'locked';
  if (zu) einsatz.doors[kachel].known = 1;
  einsatz.doors[kachel].chk = ergebnis;
  einsatz.doors[kachel].chkRunde = einsatz.round;
  say('tf', `${tuerName(kachel, raum)} ist ${ergebnis}${zu ? ' und abgeschlossen' : ''}.`)
}

// Atemschutznotfall (nicht im Zuschauen-Modus, im Brandverlauf und im Atemschutzlehrgang):
// leere Flasche, Rauchgasexplosion, Flashover mit dem Trupp im Raum oder Gasflasche direkt daneben.
// Merkt den Grund im Einsatz, funkt Mayday und startet den Rettungsablauf (rettungStarten): Der Trupp liegt am Boden,
// die Runden laufen von selbst weiter und der Sicherheitstrupp läuft sichtbar von der Plane zum Trupp; erst dann endet der Einsatz.
// Liefert immer false: Der Aufrufer beendet den Einsatz NICHT selbst (endMission ruft der Rettungsablauf).
// Die Folgen (Budgetverlust, der Einsatz zählt nicht für die Beförderung) rechnet endMission() aus.
function atemschutzNotfall(grund) {
  const einsatz = ZUSTAND.m;
  if (ZUSTAND.watch || ZUSTAND.sim || UEBUNG.aktiv || einsatz.over || einsatz.notfall) return false;

  einsatz.notfall = grund;
  if (einsatz.log) einsatz.log.push(`Runde ${einsatz.round}: Atemschutznotfall (${grund})`);
  say('warn', `MAYDAY, MAYDAY, MAYDAY – hier ${truppName()}, Atemschutznotfall! Mayday – kommen!`);
  say('zf', 'Verstanden! Sicherheitstrupp geht zur Rettung vor und holt euch raus.');
  rettungStarten();
  return false
}

/* ---------- Rettung nach einem Atemschutznotfall ----------
   Truppführer und Truppmann liegen am Boden (Grafik in draw()). Eingaben sind gesperrt (bewegungLaeuft).
   Die Welt rechnet Runde für Runde weiter (Feuer, Rauch, Personen), ohne Luftverbrauch, Regelprüfung oder neue Notfälle.
   Der Sicherheitstrupp läuft je Runde 4 Felder (Feld für Feld sichtbar) zum Trupp. Ist er da, endet der Einsatz. */
// RETTUNG_LESEZEIT_MS: so lange steht der Mayday-Funkspruch, bevor die erste Runde läuft
// RETTUNG_RUNDE_MS: Pause je Runde · SICHERHEITSTRUPP_SCHRITT_MS: Pause je Feld des Sicherheitstrupps
// RETTUNG_MAX_RUNDEN: Sicherheitsnetz – spätestens dann endet der Einsatz auch ohne Ankunft
const RETTUNG_LESEZEIT_MS = 2500,
  RETTUNG_RUNDE_MS = 800,
  SICHERHEITSTRUPP_SCHRITT_MS = 140,
  RETTUNG_MAX_RUNDEN = 15;

// Den Rettungsablauf beginnen: Eingaben sperren, Sicherheitstrupp auf der Plane bereitstellen (oder dort weitermachen,
// wo er nach einem früheren Mayday schon steht) und die erste Runde einplanen.
function rettungStarten() {
  const einsatz = ZUSTAND.m;
  einsatz.rettung = {
    runde: 0,
    still: 0
  };
  if (!einsatz.may) einsatz.may = {
    a: PLANE[0],
    b: PLANE[1]
  };
  if (AUTO_LAUF) AUTO_LAUF.stop = true;
  bewegungLaeuft = true;
  einsatz.sel = -1;
  einsatz.prev = null;
  ui();
  draw();
  spaeter(() => rettungsRunde(einsatz), RETTUNG_LESEZEIT_MS)
}

// Eine Runde des Rettungsablaufs: Welt weiterrechnen, Runde zählen, Sicherheitstrupp 4 Felder laufen lassen, nächste Runde einplanen.
// Bricht ab, wenn inzwischen ein anderer Einsatz läuft oder dieser beendet ist.
function rettungsRunde(einsatz) {
  if (ZUSTAND.m !== einsatz || einsatz.over) {
    if (!(ZUSTAND.m && ZUSTAND.m.rettung)) bewegungLaeuft = false;
    return
  }
  const rettung = einsatz.rettung;
  bewegungLaeuft = true;
  rettung.runde++;

  weltRunde(false);
  schlauchtruppRunde();
  if (einsatz.over || ZUSTAND.m !== einsatz) return;
  einsatz.round++;
  calcVis();
  GERAEUSCHE.round();
  // Funkfeld zu, damit es Trupp und Sicherheitstrupp nicht verdeckt (Meldungen stehen weiter im Funkverlauf)
  funkSichtbar = false;
  ui();
  draw();

  const vorher = einsatz.may.a;
  sicherheitsTruppBewegen(4, () => {
    if (ZUSTAND.m !== einsatz || einsatz.over) return;
    rettung.still = einsatz.may.a === vorher ? rettung.still + 1 : 0;
    // Sicherheitsnetz: kein Weg zum Trupp oder zu viele Runden – der Sicherheitstrupp erreicht ihn auf anderem Weg
    if (rettung.runde >= RETTUNG_MAX_RUNDEN || rettung.still >= 2) {
      say('zf', 'Sicherheitstrupp hat den Trupp über einen anderen Weg erreicht und bringt ihn raus.');
      rettungBeenden(einsatz);
      return
    }
    spaeter(() => rettungsRunde(einsatz), RETTUNG_RUNDE_MS)
  })
}

// Den Rettungsablauf abschließen: kurz stehen lassen, dann den Einsatz beenden (Bericht mit Atemschutznotfall).
function rettungBeenden(einsatz) {
  GERAEUSCHE.ok();
  ui();
  draw();
  spaeter(() => {
    if (ZUSTAND.m === einsatz && !einsatz.over) endMission()
  }, 1200)
}

// Rauchgasexplosion (Backdraft) in einem Raum beim Öffnen einer Tür auslösen.
// Setzt Feuer, Hitze und Rauch im Raum und vor der Tür, wirft den Trupp per Breitensuche auf ein sicheres Feld zurück und löst einen Atemschutznotfall aus.
function backdraft(raum, tuerKachel) {
  const einsatz = ZUSTAND.m;
  einsatz.pen.durch++;
  if (einsatz.log) einsatz.log.push(`Runde ${einsatz.round}: Rauchgasexplosion ${RAUM_NAME_IN[raum]}`);

  for (const kachel of RAUM_KACHELN[raum])
    if (zuendSchwelle(kachel) < 9 && kachel !== einsatz.tf && kachel !== einsatz.tm) einsatz.fire[kachel] = 1;
  einsatz.heat[raum] = 5;
  einsatz.smoke[tuerKachel] = 3;
  MAP[tuerKachel].sides.forEach(nachbar => {
    if (!isOut(nachbar)) einsatz.smoke[nachbar] = 3
  });

  if (ZUSTAND.sim) {
    if (fireSpace(tuerKachel)) einsatz.fire[tuerKachel] = 1;
    const vorDerTuer = MAP[tuerKachel].sides.find(nachbar => MAP[nachbar].room !== raum);
    if (vorDerTuer != null && fireSpace(vorDerTuer)) einsatz.fire[vorDerTuer] = 1;
    neuZeichnen();
    say('warn', `RAUCHGASEXPLOSION ${RAUM_NAME_IN[raum].toUpperCase()}! Mit dem Öffnen strömt Sauerstoff in die heißen Brandgase – eine Feuerwalze schlägt aus der Tür.`);
    GERAEUSCHE.boom();
    flashStage();
    return
  }

  airUse(15);
  const vorDerTuer = MAP[tuerKachel].sides.find(nachbar => MAP[nachbar].room !== raum),
    gefahr = new Set([tuerKachel, vorDerTuer, ...RAUM_KACHELN[raum]]),
    besucht = new Set([einsatz.tf]),
    warteschlange = [
      [einsatz.tf, []]
    ];
  let fluchtweg = null;

  for (let i = 0; i < warteschlange.length; i++) {
    const [aktuell, weg] = warteschlange[i];
    if (weg.length && !gefahr.has(aktuell) && schachbrettAbstand(aktuell, tuerKachel) >= 2 && !personAt(aktuell) && !nachbarKacheln(aktuell).some(nachbar => einsatz.fire[nachbar] || nachbar === vorDerTuer)) {
      fluchtweg = weg;
      break
    }
    for (const nachbar of nachbarKacheln(aktuell))
      if (!besucht.has(nachbar) && walkable(nachbar) && !gefahr.has(nachbar) && !lyingAt(nachbar)) {
        besucht.add(nachbar);
        warteschlange.push([nachbar, [...weg, nachbar]])
      }
  }

  if (fluchtweg) {
    const apVorher = einsatz.ap,
      luftVorher = einsatz.air,
      verbrauchtVorher = einsatz.used;
    for (const schritt of fluchtweg) stepTo(schritt);
    einsatz.ap = apVorher;
    einsatz.air = luftVorher;
    einsatz.used = verbrauchtVorher
  }

  if (fireSpace(tuerKachel)) einsatz.fire[tuerKachel] = 1;
  if (fluchtweg && vorDerTuer != null && fireSpace(vorDerTuer) && vorDerTuer !== einsatz.tf && vorDerTuer !== einsatz.tm) einsatz.fire[vorDerTuer] = 1;
  neuZeichnen();

  say('warn', 'RAUCHGASEXPLOSION! Eine Feuerwalze schlägt aus der Tür und wirft den Trupp zurück!');
  say('zf', 'Zugführer an alle: Rauchgasexplosion im Gebäude! Sicherheitstrupp bereithalten, Lage wird neu beurteilt.');
  GERAEUSCHE.boom();
  flashStage();
  atemschutzNotfall(EXPLOSION)
}

// Das Spielfeld kurz aufblitzen lassen (Explosion, Flashover).
// Entfernt die CSS-Klasse, erzwingt ein Neuzeichnen und setzt die Klasse wieder, damit die Animation neu startet.
function flashStage() {
  const buehne = $('stage');
  buehne.classList.remove('flash');
  void buehne.offsetWidth;
  buehne.classList.add('flash')
}

// Flashover in einem Raum auslösen: alles Brennbare im Raum zündet gleichzeitig.
// Lässt den Trupp vorher bis zu 2 Felder zurückweichen, zündet Raum und Türbereiche und löst einen Atemschutznotfall aus, wenn danach noch jemand im Raum steht.
// Steht der Trupp im Raum oder in einer seiner Türen, wird er wie bei der Rauchgasexplosion aus dem Raum gedrängt.
function flashoverRoom(raum, still) {
  const einsatz = ZUSTAND.m;
  einsatz.fo[raum] = 1;

  // Prüft, ob eine Kachel zum Raum gehört oder eine Tür des Raums ist.
  // Vergleicht den Raum der Kachel bzw. bei Türen die Räume ihrer beiden Seiten.
  const imRaum = kachel => MAP[kachel].room === raum || (MAP[kachel].t === 'door' && MAP[kachel].sides && MAP[kachel].sides.some(seite => MAP[seite].room === raum));
  // Liegt der Trupp nach einem Atemschutznotfall schon am Boden, weicht er nicht mehr aus
  const betroffen = !still && !ZUSTAND.sim && !einsatz.rettung && (imRaum(einsatz.tf) || imRaum(einsatz.tm));

  // Erst weicht der Trupp automatisch höchstens 2 Felder zurück (alle AP weg), dann zündet der Raum.
  // Steht danach noch jemand vom Trupp im Raum, steht er im Feuer: Atemschutznotfall.
  if (betroffen) {
    const rueckzug = (breitensuche(einsatz.tf, kachel => !imRaum(kachel) && walkable(kachel) && !lyingAt(kachel), kachel => walkable(kachel) && !lyingAt(kachel)) || []).slice(0, 2);
    if (rueckzug.length) {
      const apVorher = einsatz.ap,
        luftVorher = einsatz.air,
        verbrauchtVorher = einsatz.used;
      for (const schritt of rueckzug) stepTo(schritt);
      einsatz.air = luftVorher;
      einsatz.used = verbrauchtVorher
    }
    einsatz.ap = 0
  }

  for (const kachel of RAUM_KACHELN[raum])
    if (zuendSchwelle(kachel) < 9 && !einsatz.burnt[kachel] && kachel !== einsatz.tf && kachel !== einsatz.tm) einsatz.fire[kachel] = 1;

  // Flammen schlagen durch offene Türen 1–2 Felder hinaus
  for (const tuer of RAUM_TUEREN[raum]) {
    if (MAP[tuer].haus || !doorOpen(tuer)) continue;
    const innen = MAP[tuer].sides.find(seite => MAP[seite].room === raum),
      aussen = MAP[tuer].sides.find(seite => seite !== innen);
    const weiter = aussen + (aussen - innen) / 2; // innen, Tür, aussen und weiter liegen auf einer Linie
    for (const kachel of [tuer, aussen, weiter])
      if (kachel != null && fireSpace(kachel) && !einsatz.burnt[kachel] && kachel !== einsatz.tf && kachel !== einsatz.tm && !isOut(kachel)) einsatz.fire[kachel] = 1
  }

  neuZeichnen();
  if (einsatz.log) einsatz.log.push(`Runde ${einsatz.round + 1}: Flashover ${RAUM_NAME_IN[raum]}`);
  if (still) return;

  GERAEUSCHE.boom();
  flashStage();
  if (ZUSTAND.sim) {
    say('warn', `FLASHOVER ${RAUM_NAME_IN[raum].toUpperCase()}! Die Hitze hat alles Brennbare im Raum gleichzeitig entzündet.`);
    return
  }

  if (betroffen) {
    einsatz.pen.fo = (einsatz.pen.fo | 0) + 1;
    say('zf', 'Zugführer an alle: Flashover im Gebäude! Sicherheitstrupp bereithalten.');

    // Prüft, ob eine Kachel im Raum selbst liegt (nicht nur auf der Türschwelle) und damit im Feuer steht.
    // Vergleicht nur den Raum der Kachel.
    const imFeuer = kachel => MAP[kachel].room === raum;
    if (imFeuer(einsatz.tf) || imFeuer(einsatz.tm)) {
      [einsatz.tf, einsatz.tm].forEach(standort => { if (imFeuer(standort) && fireSpace(standort)) einsatz.fire[standort] = 1 });
      say('warn', `FLASHOVER ${RAUM_NAME_IN[raum].toUpperCase()}! Der Trupp konnte nicht weit genug zurückweichen und steht im Feuer!`);
      atemschutzNotfall('Flashover')
    } else say('warn', `FLASHOVER ${RAUM_NAME_IN[raum].toUpperCase()}! Der Trupp weicht im letzten Moment 2 Felder zurück – alle Kraft dieser Runde ist verbraucht.`)
  } else say('ff', `Flashover ${RAUM_NAME_IN[raum]}! Der Raum brennt jetzt vollständig.`)
}

// Rollover melden: Flammen in der Rauchschicht eines belüfteten Brandraums ab Hitze ROLLOVER_HITZE.
// Prüft jeden Raum und lässt nur auf Leicht (DIFF.warn) den Truppmann einmal je Raum warnen, sobald der Trupp den Raum sieht.
function rollCheck() {
  const einsatz = ZUSTAND.m;
  for (const raum in RAUM_NAME) {
    if (!rollover(raum) || einsatz.rollSaid[raum]) continue;

    if (ZUSTAND.sim) {
      einsatz.rollSaid[raum] = 1;
      if (einsatz.log) einsatz.log.push(`Runde ${einsatz.round}: Rollover ${RAUM_NAME_IN[raum]}`);
      say('warn', `Rollover ${RAUM_NAME_IN[raum]}: Flammen züngeln durch die Rauchschicht – ein Flashover steht bevor.`);
      continue
    }

    // Der Truppmann warnt erst eine Runde vor dem frühesten Flashover (Rollover ist dann 2 Runden sichtbar)
    if (!einsatzSchwellen().warn || !RAUM_KACHELN[raum].some(kachel => einsatz.vis[kachel]) || einsatz.rollAt[raum] == null || einsatz.tick - einsatz.rollAt[raum] < 2) continue;
    einsatz.rollSaid[raum] = 1;
    say('tm', `„Flammen in der Rauchschicht ${RAUM_NAME_IN[raum]} – da kann's gleich durchzünden!“`)
  }
}

// Eine Tür öffnen; abgeschlossen gibt es einen Hinweis auf Halligan oder Eintreten, heiß und ungekühlt eine Rauchgasexplosion.
// Prüft den Türzustand, öffnet sonst die Tür und löst bei heißem, ungekühltem Raum dahinter den Backdraft aus.
function openDoor(kachel) {
  const einsatz = ZUSTAND.m,
    tuer = einsatz.doors[kachel];
  if (tuer.st === 'locked') {
    tuer.known = 1;
    say('tf', einsatz.kit.halligan ? 'Abgeschlossen! Das Halligan-Tool hilft.' : 'Abgeschlossen! Ohne Halligan-Tool bleibt nur Eintreten.');
    return
  }

  const raum = otherRoom(kachel);
  // Vom Trupp geöffnet: Rauch, der hier hindurchzieht, gilt als Kontamination
  tuer.trupp = 1;
  tuer.st = 'open';
  neuZeichnen();
  if (explosionsGefahr(raum)) backdraft(raum, kachel)
}

// Eine Tür mit dem Halligan-Tool aufbrechen oder eintreten; die Tür ist danach kaputt.
// Zerstört die Tür, gibt Punktabzug, wenn sie gar nicht abgeschlossen war, und löst bei heißem Raum den Backdraft aus.
// Ist eine abgeschlossene Tür heiß, bricht nur das Schloss: Der Trupp hält sie zu und kann erst durch den Türspalt kühlen.
function halligan(kachel, eintreten) {
  const einsatz = ZUSTAND.m,
    tuer = einsatz.doors[kachel],
    warAbgeschlossen = tuer.st === 'locked',
    raum = otherRoom(kachel);
  if (warAbgeschlossen && einsatz.heat[raum] >= BRAND.bd && !einsatz.cool[raum]) {
    tuer.st = 'closed';
    tuer.chk = 'heiß';
    tuer.chkRunde = einsatz.round;
    neuZeichnen();
    say('tf', 'Das Schloss ist auf, aber die Tür ist heiß! Wir halten sie noch zu.');
    return
  }

  tuer.trupp = 1;
  tuer.st = 'kaputt';
  neuZeichnen();

  if (!warAbgeschlossen) {
    einsatz.pen.halligan++;
    say('tf', 'Krachend auf – dabei war die Tür gar nicht abgeschlossen. Jetzt ist sie kaputt.')
  } else say('tf', eintreten ? 'Mit voller Wucht eingetreten! Die Tür hängt in Fetzen.' : 'Tür mit dem Halligan aufgebrochen.');

  if (explosionsGefahr(raum)) backdraft(raum, kachel)
}

// Grund liefern, warum sich eine Tür nicht schließen lässt (kaputt, Schlauch oder Leine liegt drin, jemand steht drin).
// Prüft die Hindernisse der Reihe nach und gibt einen leeren Text zurück, wenn die Tür frei ist.
function schliessenGrund(kachel) {
  const einsatz = ZUSTAND.m,
    tuer = einsatz.doors[kachel];
  if (tuer.st !== 'open') return 'Tür ist zerstört';
  if (einsatz.hose.includes(kachel) || (einsatz.rt && einsatz.rt.hose.includes(kachel))) return 'Der Schlauch liegt in der Tür';
  if (einsatz.leine.includes(kachel)) return 'Die Leine liegt in der Tür';
  if (einsatz.rt && einsatz.rt.st !== 'ready' && (einsatz.rt.a === kachel || einsatz.rt.b === kachel)) return 'Die Tür ist nicht frei';
  if (einsatz.persons.some(person => person.i === kachel && person.st !== 'out' && person.st !== 'hidden' && person.st !== 'carried') || tiereFolgen(einsatz).some(tier => tier.i === kachel) || einsatz.fire[kachel] || einsatz.glut[kachel]) return 'Die Tür ist nicht frei';

  return ''
}

// Durch den Türspalt kühlen. Stellt sich die Tür dabei als abgeschlossen heraus, bricht der Trupp ab;
// AP und Luft sind dann verloren, denn vorbereitet hat er sich ja schon.
function tuerspaltKuehlen(kachel) {
  const tuer = ZUSTAND.m.doors[kachel];
  if (tuer.st !== 'locked') return spray(otherRoom(kachel), true);
  tuer.known = 1;
  say('tf', 'Abgeschlossen! Durch diese Tür kommen wir mit dem Strahlrohr nicht. Kühlen abgebrochen.')
}

// Einen Sprühstoß in einen Raum geben, der die Rauchgase kühlt und die Hitze senkt.
// Kühlt den Raum und senkt die Hitze um 3; ohne Feuer und Hitze (und nicht von der Tür aus) entstehen nur Pfützen und Punktabzug.
// vonTuer = von außen an die Tür, kachel = angezielte Kachel (sonst eine zufällige im Raum)
function spray(raum, vonTuer, kachel) {
  const einsatz = ZUSTAND.m;
  if (!raum) return;

  const brennt = RAUM_KACHELN[raum].some(raumKachel => einsatz.fire[raumKachel]),
    hitze = einsatz.heat[raum];
  einsatz.cool[raum] = 2;
  einsatz.heat[raum] = Math.max(0, hitze - 3);
  GERAEUSCHE.hiss();

  if (!brennt && hitze < 1 && !vonTuer) {
    einsatz.pen.wasser++;
    einsatz.puddle = einsatz.puddle || {};
    const zielKachel = kachel ?? zufallsElement(RAUM_KACHELN[raum]);
    [zielKachel, ...nachbarKacheln(zielKachel)].forEach((pfuetzenKachel, nummer) => {
      if (MAP[pfuetzenKachel].t === 'floor' && MAP[pfuetzenKachel].room === raum && (nummer === 0 || zufallsZahl() < .45)) einsatz.puddle[pfuetzenKachel] = 1
    });
    neuZeichnen();
    say('tf', 'Wasser ohne Feuer und Hitze – das gibt nur Wasserschaden.')
  } else say('tf', 'Wir haben die Rauchgase abgekühlt.')
}

// Das Feuer auf einer Kachel löschen (hinterlässt Pfütze und Brandspuren). Hat es dort schon länger gebrannt, bleibt ein Glutnest;
// ein vorhandenes Glutnest geht aus.
// Setzt Feuer und Brandbelastung der Kachel zurück, senkt die Raumhitze um 1 und lobt, wenn nirgends mehr Feuer ist.
// vomSchlauchtrupp: zählt nicht als eigenes Löschen (Punkte, Abzeichen, Grundsatz „am Feuer nicht vorbeigehen“).
function extinguish(kachel, vomSchlauchtrupp) {
  const einsatz = ZUSTAND.m;
  if (vomSchlauchtrupp) einsatz.rtGeloescht++;
  else {
    einsatz.ext = einsatz.round;
    if (einsatz.fire[kachel] || einsatz.glut[kachel]) einsatzAbz(einsatz).geloescht++
  }
  einsatz.glut[kachel] = einsatz.fire[kachel] && einsatz.brennt[kachel] > GLUT_AB ? glutDauer() : 0;
  einsatz.fire[kachel] = 0;
  einsatz.brennt[kachel] = 0;
  einsatz.burnt[kachel] = 1;
  einsatz.expo[kachel] = 0;
  neuZeichnen();
  GERAEUSCHE.hiss();

  const raum = MAP[kachel].room;
  if (raum) einsatz.heat[raum] = Math.max(0, einsatz.heat[raum] - 1);

  if (!brandAktiv(einsatz)) {
    say('ff', 'Feuer aus! Sehr gut.');
    GERAEUSCHE.ok()
  } else if (einsatz.glut[kachel] && raum && !vomSchlauchtrupp && !RAUM_KACHELN[raum].some(feld => einsatz.fire[feld])) say('tm', 'Flammen sind unten, aber es glimmt noch. Nachlöschen!')
}

// Die Glutnester, die ein Sprühstrahl auf dieses Glutnest mit ablöscht: höchstens LOESCH_FELDER in Reichweite,
// zuerst die, die am ehesten wieder aufflammen. Das eigene Feld geht auch.
// von: Standort, ohne Angabe der Truppführer (der Schlauchtrupp gibt seinen an).
const inReichweite = (kachel, von = ZUSTAND.m.tf) => kachel === von || reach(kachel, von);

function glutFelder(kachel, von) {
  const einsatz = ZUSTAND.m,
    andere = [];
  einsatz.glut.forEach((runden, feld) => {
    if (runden && feld !== kachel && (von != null || einsatz.vis[feld]) && inReichweite(feld, von)) andere.push(feld)
  });
  andere.sort((a, b) => einsatz.glut[a] - einsatz.glut[b]);
  return [kachel, ...andere].slice(0, LOESCH_FELDER)
}

/* ---------- Brand ablöschen ----------
   Löscht vom Standort aus über mehrere Runden alles in Reichweite: kühlen, Flammen niederschlagen, nachlöschen.
   Nutzt AUTO_LAUF wie das automatische Laufen (loeschen = true) und hält bei denselben Warnungen an. */
// Felder in Reichweite, die brennen (liste = fire) oder glimmen (liste = glut)
const loeschbar = liste => {
  const einsatz = ZUSTAND.m,
    felder = [];
  liste.forEach((wert, kachel) => {
    if (wert && einsatz.vis[kachel] && inReichweite(kachel)) felder.push(kachel)
  });
  return felder
};

// Geschätzte AP für alles in Reichweite: Strahlen auf Flammen, Nachlöschen und Kühlen (hält 2 Runden)
function abloeschenAp() {
  const einsatz = ZUSTAND.m,
    feuer = loeschbar(einsatz.fire),
    glut = loeschbar(einsatz.glut).length + feuer.filter(kachel => einsatz.brennt[kachel] > GLUT_AB).length,
    strahlen = Math.ceil(feuer.length / LOESCH_FELDER) + Math.ceil(glut / LOESCH_FELDER);
  return { strahlen, ap: strahlen * 2 + (feuer.length > 1 ? Math.ceil(feuer.length / (2 * LOESCH_FELDER)) : 0) }
}

// Knopf „Brand ablöschen“, wenn dafür mehr als ein Strahl nötig ist; sonst null.
function abloeschenKnopf() {
  const { strahlen, ap } = abloeschenAp();
  if (strahlen < 2) return null;
  const runden = 1 + Math.ceil(Math.max(0, ap - ZUSTAND.m.ap) / 6);
  return {
    l: `Brand ablöschen (ca. ${runden === 1 ? '1 Runde' : runden + ' Runden'})`,
    go: 1,
    fn: () => {
      AUTO_LAUF = { path: [ZUSTAND.m.tf], stop: false, idle: 0, loeschen: true };
      abloeschenSchritt(AUTO_LAUF)
    }
  }
}

// Eine Handlung beim Ablöschen ausführen und die nächste einplanen; reichen die AP nicht, die Runde beenden.
// lauf: der Ablauf, zu dem dieser Schritt gehört. Wurde er angehalten oder neu gestartet, verfällt der Schritt.
function abloeschenSchritt(lauf) {
  const einsatz = ZUSTAND.m,
    ende = () => {
      AUTO_LAUF = null;
      ui()
    };
  if (!lauf || AUTO_LAUF !== lauf) return;
  if (!einsatz || einsatz.over || einsatz.rettung || AUTO_LAUF.stop || ZUSTAND.scr !== 'game' || !einsatz.nozzle) return ende();
  if (bewegungLaeuft) return ende();
  if (luftKnapp(einsatz)) {
    say('tf', `Nur noch ${Math.round(einsatz.air)} bar – Ablöschen gestoppt.`);
    return ende()
  }

  const feuer = loeschbar(einsatz.fire),
    glut = loeschbar(einsatz.glut).sort((a, b) => einsatz.glut[a] - einsatz.glut[b]);
  if (!feuer.length && !glut.length) {
    if (brandAktiv(einsatz)) say('tf', 'Mehr erreichen wir von hier nicht. Es brennt oder glimmt noch.');
    return ende()
  }

  let ap = 2,
    belastung = 2,
    fn;
  // Glut, die gleich wieder aufflammt, geht vor; sonst erst die Flammen
  if (!feuer.length || (glut.length && einsatz.glut[glut[0]] <= 1)) fn = () => glutFelder(glut[0]).forEach(kachel => extinguish(kachel));
  else {
    const kuehlbar = feuer.find(kachel => MAP[kachel].room && !einsatz.cool[MAP[kachel].room] && strahlFelder(kachel, true).length > 1);
    if (kuehlbar != null) {
      ap = 1;
      fn = () => spray(MAP[kuehlbar].room, false, kuehlbar)
    } else {
      const ziel = feuer.map(kachel => strahlFelder(kachel)).sort((a, b) => b.length - a.length)[0];
      fn = () => ziel.forEach(kachel => extinguish(kachel))
    }
  }

  if (einsatz.ap < ap) {
    if (++lauf.idle > 12) return ende();
    endRound()
  } else act({ ap, e: belastung, fn, auto: true });
  if (AUTO_LAUF === lauf && !lauf.stop) spaeter(() => abloeschenSchritt(lauf), 450);
  else if (AUTO_LAUF === lauf) ende()
}

// So viele zusammenhängende Feuerfelder löscht ein Sprühstrahl, wenn die Rauchgase im Raum frisch gekühlt sind
const LOESCH_FELDER = 3;

// Die Felder, die ein Sprühstrahl auf diese Kachel löscht: ungekühlt nur sie selbst, im gekühlten Raum auch
// angrenzende Feuerfelder in Reichweite. gekuehlt = true rechnet so, als wäre der Raum schon gekühlt.
function strahlFelder(kachel, gekuehlt) {
  const einsatz = ZUSTAND.m,
    raum = MAP[kachel].room,
    felder = [kachel];
  if (!raum || !(gekuehlt || einsatz.cool[raum])) return felder;
  for (let i = 0; i < felder.length; i++)
    for (const nachbar of nachbarKacheln(felder[i]))
      if (felder.length < LOESCH_FELDER && einsatz.fire[nachbar] && einsatz.vis[nachbar] && MAP[nachbar].room === raum && !felder.includes(nachbar) && reach(nachbar)) felder.push(nachbar);
  return felder
}

// Ein Feuerfeld mit dem Feuerlöscher löschen (ohne Schlauch, 6 Löschvorgänge pro Einsatz).
// Zieht einen Löschvorgang ab, löscht wie mit dem Strahlrohr und lässt den Truppmann melden, wenn der Löscher leer ist.
function loescherBenutzen(kachel) {
  const einsatz = ZUSTAND.m;
  einsatz.loescherRest--;
  if (einsatz.fire[kachel] || einsatz.glut[kachel]) einsatzAbz(einsatz).mitLoescher++;
  extinguish(kachel);
  if (einsatz.loescherRest <= 0) say('tm', 'Feuerlöscher ist leer.')
}

// Prüfen, ob der Löschstrahl von einer Kachel (Standard: Truppführer) bis zur Zielkachel reicht.
// Verlangt höchstens weite Felder Abstand (Strahlrohr 3, Feuerlöscher 2) und tastet die Linie dazwischen in feinen Schritten auf sichtversperrende Kacheln ab.
function reach(ziel, von, weite = 3) {
  const standort = von ?? ZUSTAND.m.tf;
  const x0 = kachelSpalte(standort),
    y0 = kachelZeile(standort),
    x1 = kachelSpalte(ziel),
    y1 = kachelZeile(ziel);
  if (Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) > weite || ziel === standort) return false;

  const schritte = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 4;
  for (let i = 1; i < schritte; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / schritte),
      y = Math.round(y0 + (y1 - y0) * i / schritte),
      kachel = kachelNr(x, y);
    if (kachel === standort || kachel === ziel) continue;
    if (blocksSight(kachel)) return false
  }

  return true
}

// Die Leine am abgelegten Strahlrohr oder an einer Tür anschlagen, um danach bis LEINE_LAENGE weiter zu suchen.
// Beginnt ihren Verlauf am Anschlagpunkt (und am Standort, falls verschieden).
function tieLeine(tuerKachel) {
  const einsatz = ZUSTAND.m,
    anker = tuerKachel ?? einsatz.noz;
  einsatz.leineOn = true;
  einsatz.leineUsed = true;
  einsatz.leine = [anker];
  if (einsatz.tf !== anker) einsatz.leine.push(einsatz.tf);
  if (tuerKachel != null) say('tf', 'Leine an der Tür angeschlagen.');
  else say('tf', `Leine am Schlauchende angeschlagen. Jetzt bis zu ${LEINE_LAENGE} m weitersuchen.`)
}

// Die Leine am Anschlagpunkt wieder einholen; danach kann sie neu angeschlagen werden.
function leineEinholen() {
  const einsatz = ZUSTAND.m;
  einsatz.leineOn = false;
  einsatz.leine = [];
  neuZeichnen();
  say('tf', 'Leine eingeholt.')
}

// Das Strahlrohr wieder aufnehmen (und eine angeschlagene Leine einholen).
// Verlängert den Schlauch bis zum Standort, nimmt das Rohr in die Hand und leert den Leinenverlauf.
function pickNozzle() {
  const einsatz = ZUSTAND.m;
  einsatz.hose = leitungNachziehen(einsatz.hose, einsatz.tf);
  if (hoseLen() < einsatz.maxHose) einsatz.hoseEnd = false;
  einsatz.nozzle = true;
  einsatz.noz = -1;

  if (einsatz.leineOn) {
    einsatz.leineOn = false;
    einsatz.leine = [];
    say('tf', 'Strahlrohr wieder in der Hand, Leine eingeholt.')
  }
}

// Das abgelegte Strahlrohr am Schlauch zu sich heranziehen, wenn es zu weit weg oder im Feuer liegt.
// Der Schlauch reicht danach nur noch bis zum Trupp; aufgenommen wird es wie sonst auch.
function strahlrohrHeranziehen() {
  const einsatz = ZUSTAND.m;
  // Nur das Schlauchende hinter der nächstgelegenen Stelle wird eingezogen, der Rest bleibt liegen
  let stelle = einsatz.hose.length - 1;
  while (stelle > 0 && einsatz.hose[stelle] !== einsatz.tf && !nachbarKacheln(einsatz.hose[stelle]).includes(einsatz.tf)) stelle--;
  einsatz.hose = einsatz.hose.slice(0, stelle + 1);
  pickNozzle();
  say('tm', '„Ich ziehe das Strahlrohr am Schlauch heran … hab es!“')
}

// So viel Schlauch hinter sich erreicht der Trupp beim Geradeziehen (in m, eine Schlauchlänge)
const GERADE_REICHWEITE = 15;

// Der Schlauchverlauf nach dem Geradeziehen: nur das Stück in Reichweite wird gerade, der Rest bleibt liegen.
function schlauchGerade() {
  const schlauch = ZUSTAND.m.hose,
    ab = Math.max(0, schlauch.length - 1 - GERADE_REICHWEITE);
  return [...schlauch.slice(0, ab), ...leitungStraffen(schlauch.slice(ab))]
}

// Schlaufen herausziehen, die nirgends hängen (z. B. nach Zickzack im freien Raum); der Trupp bleibt dabei stehen.
function schlauchGeradeZiehen() {
  const einsatz = ZUSTAND.m,
    vorher = hoseLen();
  einsatz.hose = schlauchGerade();
  einsatz.geradeRunde = einsatz.round;
  if (hoseLen() < einsatz.maxHose) einsatz.hoseEnd = false;
  neuZeichnen();
  say('tm', `„Puh, ist der schwer! ${vorher - hoseLen()} m Schlauch zurückgeholt.“`)
}

// Knopf zum Geradeziehen: einmal pro Runde und nur, wenn es sich lohnt (ab 4 m, am Schlauchende schon ab 2 m).
// Mit Wasser gefüllt ist das Schwerstarbeit: 1 AP je 3 m und 2 bar je AP (Belastung 4).
function geradeZiehenKnopf() {
  const einsatz = ZUSTAND.m;
  if (!einsatz.nozzle || einsatz.geradeRunde === einsatz.round) return [];
  // Im Lehrgang nur dort, wo es geübt wird, und in der Abschlussübung
  if (UEBUNG.aktiv && !uebungStation().geradeZiehen && !uebungStation().abschluss) return [];
  const gewinn = einsatz.hose.length - schlauchGerade().length;
  return gewinn >= (hoseLen() >= einsatz.maxHose ? 2 : 4) ? [{
    ...aktionsKnopf(`Schlauch gerade ziehen (−${gewinn} m)`, Math.ceil(gewinn / 3), 4, schlauchGeradeZiehen),
    cls: 'wide'
  }] : []
}

// Knopf zum Aufnehmen des Strahlrohrs; vom Nachbarfeld aus nur, wenn der Schlauch so weit reicht.
const strahlrohrKnopf = () => aktionsKnopf('Strahlrohr aufnehmen', 1, 1, pickNozzle, leitungNachziehen(ZUSTAND.m.hose, ZUSTAND.m.tf).length - 1 > ZUSTAND.m.maxHose ? 'Schlauch zu Ende – geh auf das Feld mit dem Strahlrohr' : '');

// Die Katze einfangen, damit der Truppmann sie trägt.
// Setzt den Zustand der Katze auf „getragen“ und spielt das Miauen ab.
function catchCat() {
  ZUSTAND.m.cat.st = 'carried';
  GERAEUSCHE.cat();
  const katze = ZUSTAND.m.cat;
  // Hat der Nachbar sie nicht erwähnt, steht der Name auf dem Halsband
  if (katze.erwaehnt || !katze.name) say('tf', `${katzenName(katze)} eingefangen! Der Truppmann hält sie fest.`);
  else say('tf', `Katze eingefangen! „${katze.name}“ steht auf dem Halsband. Der Truppmann hält sie fest.`)
}

// Per Funk den Überdrucklüfter starten (wirkt nur mit Abluftöffnung).
// Schaltet den Lüfter ein, berechnet den Luftstrom und meldet, ob es eine Abluftöffnung gibt und wie viele Fenster offen sind.
function fanOn() {
  const einsatz = ZUSTAND.m;
  einsatz.funk = true;
  einsatz.fan = true;
  neuZeichnen();

  const luftstrom = fanFlow();
  if (ZUSTAND.sim) {
    if (luftstrom.press) say('sim', 'Lüfter läuft – aber es gibt keine freie Abluftöffnung! Er drückt den Rauch durch die Türen in die anderen Räume.');
    else say('sim', `Überdrucklüfter läuft.${luftstrom.k>1?` ${luftstrom.k} Fenster offen – die Kraft teilt sich auf.`:''} Liegt der Brandraum am Luftweg, facht er das Feuer an.`);
    return
  }
  // Der Fahrzeugführer sieht von draußen nur, ob überhaupt ein Fenster offen oder geplatzt ist –
  // nicht, ob der Weg im Haus frei ist. Das muss der Trupp selbst bemerken.
  // Den Hinweis gibt es nur auf Leicht (DIFF.warn).
  if (einsatzSchwellen().warn && WINS.every(fenster => einsatz.wins[fenster] === 'zu')) say('warn', 'Lüfter läuft – aber ich sehe keine offene Abluftöffnung!');
  else say('ff', 'Überdrucklüfter läuft!')
}

// Per Funk den Überdrucklüfter ausschalten.
// Verbraucht den Funkspruch der Runde, schaltet den Lüfter ab und bestätigt es.
function fanOff() {
  const einsatz = ZUSTAND.m;
  einsatz.funk = true;
  einsatz.fan = false;
  neuZeichnen();
  say(ZUSTAND.sim ? 'sim' : 'ff', ZUSTAND.sim ? 'Lüfter aus.' : 'Verstanden, Lüfter aus.')
}

// Eine Person dem Rettungsdienst übergeben und melden; Lob gibt es nur, wenn sie noch lebt.
function personGerettet(person) {
  say('ff', !lebt(person) ? `${person.k === 'child' ? 'Das Kind' : 'Die Person'} ist bewusstlos beim Rettungsdienst. Der Notarzt übernimmt.` : person.k === 'child' && person.st === 'follow' ? 'Das Kind ist draußen und in Sicherheit!' : 'Person ist beim Rettungsdienst. Gut gemacht!');
  if (lebt(person)) GERAEUSCHE.ok();
  person.st = 'out'
}

// Draußen getragene und geführte Personen sowie die Katze übergeben und das Einsatzende prüfen.
// Sobald der Truppführer im Freien steht, sind alle gerettet, die er trägt oder die ihm folgen: Sie sind direkt hinter ihm.
function rescue() {
  const einsatz = ZUSTAND.m;
  if (isOut(einsatz.tf)) {
    if (einsatz.carry >= 0) personGerettet(einsatz.persons[einsatz.carry]);
    einsatz.carry = -1;
    einsatz.fol.forEach(index => personGerettet(einsatz.persons[index]));
    einsatz.fol = []
  }

  if (einsatz.cat && einsatz.cat.st === 'carried' && (isOut(einsatz.tm) || isOut(einsatz.tf))) {
    einsatz.cat.st = 'out';
    say('ff', `${katzenName(einsatz.cat)} ist in Sicherheit – die ${LEVEL.tiere ? LEVEL.nbName : 'Nachbarin'} weint vor Glück. Bonus!`);
    GERAEUSCHE.cat()
  }
  tiereRetten();

  if (!einsatz.allSaid && einsatz.persons.every(person => person.st === 'out') && !truppmannTraegtKatze(einsatz) && !tiereFolgen(einsatz).length && !brandAktiv(einsatz) && isOut(einsatz.tf)) {
    einsatz.allSaid = true;
    const tiereDrin = einsatz.tiere ? alleTiere(einsatz).filter(tier => tier.st !== 'out') : [];
    if (tiereDrin.length) say('ff', `Feuer aus, alle Personen sind draußen. Drinnen ${tiereDrin.length > 1 ? 'sind' : 'ist'} noch ${namenListe(tiereDrin)}. Holt ihr ${tiereDrin.length > 1 ? 'sie' : 'das Tier'}, gibt es Bonuspunkte. Sonst: Einsatz beenden.`);
    else say('ff', 'Alle Ziele erreicht! Meldet euch ab: Einsatz beenden.')
  }
}

// Druck, bei dem die Atemschutzüberwachung zum Rückweg ruft: so, dass der Trupp mit 55 bar draußen ankommt.
const RUECKZUG_ANKUNFT = 55;
const rueckzugSchwelle = rueckwegBar => rueckwegBar + RUECKZUG_ANKUNFT;

// Luft für den Rückweg nach draußen, so wie sie wirklich verbraucht wird.
// Mit Strahlrohr geht es am Schlauch zurück (Schlauch einholen: Luftfaktor 3), sonst den kürzesten Weg.
// Je Schritt AP × Luftfaktor / 2, dazu jedes Rundenende im Gebäude (2 bar plus Gewicht); die AP dieser Runde zählen mit.
// ohneRohr = true rechnet den kürzesten Weg ohne Strahlrohr.
function rueckwegLuftGenau(ohneRohr) {
  const einsatz = ZUSTAND.m;
  if (isOut(einsatz.tf)) return 0;
  let weg;
  const mitRohr = einsatz.nozzle && !ohneRohr;
  if (mitRohr && einsatz.hose.length >= 2) {
    weg = [];
    for (let i = einsatz.hose.length - 2; i >= 0; i--) {
      weg.push(einsatz.hose[i]);
      if (isOut(einsatz.hose[i])) break
    }
  } else {
    const rueckweg = dijkstra(einsatz.tf, kachel => isOut(kachel));
    // Versperrt nur eine geschlossene Tür den Weg, zählt der Weg durch sie hindurch
    weg = rueckweg ? rueckweg.path : fluchtweg() || []
  }
  let apSumme = 0,
    luft = 0;
  for (const kachel of weg) {
    const [ap, faktor] = stepCost(kachel);
    apSumme += ap;
    luft += ap * (mitRohr ? 3 : faktor) / 2
  }
  return luft + Math.ceil(Math.max(0, apSumme - einsatz.ap) / 6) * (2 + breathBase())
}

// Reicht die Luft auf dem kürzesten Weg ohne Strahlrohr nicht mehr sicher nach draußen? Dann lässt sich Mayday funken.
// MAYDAY_RESERVE: so viel bar darüber, sonst wäre die Flasche leer, bevor der Sicherheitstrupp da ist.
const MAYDAY_RESERVE = 10;
const luftReichtNicht = () => !isOut(ZUSTAND.m.tf) && ZUSTAND.m.air <= rueckwegLuftGenau(true) + MAYDAY_RESERVE;

// Den Luftvorrat prüfen: Warnsignal bei 55 bar, Rückzugsgrenze, bei 0 bar rettet der Sicherheitstrupp.
// Vergleicht den Druck mit den Grenzen, gibt die passenden Meldungen und liefert true, wenn der Einsatz dadurch endet.
function checkAir() {
  const einsatz = ZUSTAND.m;
  // Während der Rettung nach einem Atemschutznotfall zählt die Luft nicht mehr
  if (einsatz.rettung) return true;
  if (einsatz.air <= 55 && !einsatz.warned) {
    einsatz.warned = true;
    say('warn', einsatz.may ? 'Warnsignal! Nur noch 55 bar. Hilfe ist unterwegs!' : isOut(einsatz.tf) ? 'Warnsignal! Nur noch 55 bar – nicht mehr hinein!' : 'Warnsignal! Nur noch 55 bar – sofort zurück!')
  }

  if (einsatz.air <= 0) {
    einsatz.air = 0;
    if (!isOut(einsatz.tf)) {
      einsatz.pen.sich = 1;
      say('warn', 'Luft leer! Der Sicherheitstrupp holt euch raus.');
      atemschutzNotfall('Luft leer');
      return true
    }
  }

  rueckzugPruefen();
  return false
}

// Die Atemschutzüberwachung ruft zum Rückweg, sobald die Luft gerade noch reicht, um mit 55 bar draußen zu sein.
// Läuft nach jeder Handlung und nach jedem einzelnen Schritt; liefert true, wenn sie sich gerade gemeldet hat.
// Sie meldet sich schon jetzt, wenn ein weiterer Schritt (bzw. das nächste Rundenende) unter 55 bar führen würde.
function rueckzugPruefen() {
  const einsatz = ZUSTAND.m;
  if (isOut(einsatz.tf) || einsatz.round - einsatz.retSaid < 3) return false;
  const naechsterVerlust = einsatz.ap < 1 ? 2 + breathBase() : 2.5;
  if (einsatz.air - naechsterVerlust > rueckzugSchwelle(rueckwegLuftGenau())) return false;
  einsatz.retSaid = einsatz.round;
  // Nach einem Mayday holt der Sicherheitstrupp den Trupp: kein Ruf zum Rückweg mehr
  say('asu', einsatz.may ? `„${truppName()}, Hilfe ist unterwegs!“` : `„${truppName()}, euer Atemluftvorrat geht zur Neige. Rückweg antreten!“`);
  return true
}

// Den Luftverbrauch für das Rundenende berechnen.
// Rechnet 1 bar beim Verschnaufen (≥ 3 AP übrig), sonst 2, plus den Grundverbrauch durch Gewicht.
function luftProRunde() {
  const einsatz = ZUSTAND.m;
  return (einsatz.ap >= 3 ? 1 : 2) + breathBase()
}

// Den Einsatzgrundsatz „am Feuer nicht vorbeigehen“ am Rundenende prüfen.
// Sucht ein sichtbares Feuer in höchstens 3 Feldern; beim ersten Mal gibt es den Funkspruch, danach Punktabzug je Runde.
/* Einsatzgrundsatz: Bei der Menschenrettung wird ein gefundenes Feuer bekämpft, man geht nicht daran vorbei.
   Verstoß: Am Rundenende ist ein Feuerfeld sichtbar und höchstens 3 Felder entfernt, und der Trupp hat in
   dieser Runde nicht gelöscht. Die erste solche Runde ist frei (Funkspruch „Feuer gefunden“), danach −100 je Runde.
   Mit dem Strahlrohr in der Hand zählt nur Feuer, das der Strahl von hier aus auch erreicht.
   Ausnahmen: Person wird getragen oder geführt, Trupp eingeschlossen oder Mayday,
   und Feuer, das der nachgeforderte Schlauchtrupp übernommen hat (feuerUebernommen). */
function fireRule() {
  const einsatz = ZUSTAND.m;
  const zaehlt = (brennt, kachel) => brennt && einsatz.vis[kachel] && kachelAbstand(kachel, einsatz.tf) <= 3 && !feuerUebernommen(kachel);
  const feuerNah = !isOut(einsatz.tf) && !einsatz.may && einsatz.carry < 0 && !einsatz.fol.length &&
    einsatz.fire.some(zaehlt) && !trapped();
  if (!feuerNah || einsatz.ext === einsatz.round) {
    if (!feuerNah) einsatz.fireWarn = 0;
    return
  }

  if (!einsatz.fireWarn) {
    einsatz.fireWarn = 1;
    const feuerKachel = einsatz.fire.findIndex(zaehlt),
      feuerRaum = MAP[feuerKachel].room;
    say('tf', `Funk an den Fahrzeugführer: „Feuer gefunden${feuerRaum && RAUM_NAME_IN[feuerRaum] ? ' ' + RAUM_NAME_IN[feuerRaum] : ''}.“`);
    return
  }

  // Feuer in Sicht, aber der Strahl kommt noch nicht hin (z. B. erst den Schlauch nachziehen): kein Verstoß
  if (einsatz.nozzle && !einsatz.fire.some((brennt, kachel) => zaehlt(brennt, kachel) && inReichweite(kachel))) return;

  einsatz.pen.feuer = (einsatz.pen.feuer | 0) + 1;
  say('warn', 'Am Feuer vorbeigegangen – Verstoß gegen die Einsatzgrundsätze!')
}

// Die Runde beenden: Regelverstöße zählen, Luft verbrauchen, Welt weiterrechnen und die nächste Runde vorbereiten.
// Nimmt übrige AP (höchstens 3) mit, leert den Kamera-Akku, bewegt Schlauchtrupp und Sicherheitstrupp und zählt die Runde hoch.
function endRound() {
  const einsatz = ZUSTAND.m;
  if (bewegungLaeuft || einsatz.over) return;
  // Eine offene Rückfrage „Wirklich abbrechen?“ gilt nur in ihrer Runde
  einsatz.quitArm = null;

  if (offLine()) einsatz.pen.regel = (einsatz.pen.regel | 0) + 1;
  fireRule();

  const restAp = einsatz.ap;
  airUse((restAp >= 3 ? 1 : 2) + breathBase());
  einsatz.ap = 6 + Math.min(3, restAp);

  if (einsatz.wbk) {
    einsatz.bat--;
    if (einsatz.bat <= 0) {
      einsatz.bat = 0;
      einsatz.wbk = false;
      say('tf', 'Akku der Wärmebildkamera ist leer.')
    }
  }

  weltRunde(false);
  // Atemschutznotfall in dieser Runde (z. B. Gasflasche, Flashover): ab jetzt übernimmt der Rettungsablauf
  if (einsatz.over || einsatz.rettung) return;
  schlauchtruppRunde();

  // Die Runde abschließen (nach dem Laufen des Sicherheitstrupps).
  const rundeAbschliessen = () => {
    if (einsatz.over || einsatz.rettung || ZUSTAND.m !== einsatz) return;
    einsatz.round++;
    einsatz.funk = false;
    einsatz.call = null;
    GERAEUSCHE.round();
    after()
  };

  // Nach einem Mayday läuft der Sicherheitstrupp sichtbar Feld für Feld; so lange sind Eingaben gesperrt
  if (einsatz.may) {
    if (AUTO_LAUF) AUTO_LAUF.stop = true;
    bewegungLaeuft = true;
    sicherheitsTruppBewegen(4, () => {
      if (!einsatz.rettung) bewegungLaeuft = false;
      rundeAbschliessen()
    })
  } else rundeAbschliessen()
}

// Einen Weg von einer Startkachel zur nächsten Kachel finden, die eine Zielbedingung erfüllt.
// Einfache Breitensuche nur über erlaubte Kacheln; liefert die Kachelliste ohne Start oder null, wenn kein Weg existiert.
function breitensuche(von, istZiel, istFrei) {
  const vorgaenger = new Map([
      [von, -1]
    ]),
    warteschlange = [von];

  for (let i = 0; i < warteschlange.length; i++) {
    const aktuell = warteschlange[i];
    if (aktuell !== von && istZiel(aktuell)) {
      const weg = [];
      for (let schritt = aktuell; schritt !== von; schritt = vorgaenger.get(schritt)) weg.unshift(schritt);
      return weg
    }
    for (const nachbar of nachbarKacheln(aktuell))
      if (!vorgaenger.has(nachbar) && istFrei(nachbar)) {
        vorgaenger.set(nachbar, aktuell);
        warteschlange.push(nachbar)
      }
  }

  return null
}

/* ---------- Eingeschlossen ----------
   Der Trupp ist eingeschlossen, wenn kein Weg ohne Feuer nach draußen führt
   (geschlossene Türen zählen als passierbar, man kann sie öffnen). Dann gibt es:
   - „Durch die Flammen gehen“: auf ein angrenzendes Feuerfeld, 3 AP und 10 bar;
     getragene und geführte Personen verlieren dabei Gesundheit.
   - „Funk: Mayday“ (auch, wenn die Luft nicht mehr für den Rückweg reicht): Der Sicherheitstrupp läuft von der
     Plane los (4 Felder je Runde, löscht dabei die Flammen auf seinem Weg, kann nicht eingeschlossen oder verletzt
     werden). Bis er da ist, muss der Trupp durchhalten (Luft!). Dann bringt er ihn und alle Mitgeführten hinaus,
     der Einsatz ist beendet und wird gewertet (truppGerettet).
     Eingeschlossen zu sein kostet nichts. Reichte die Luft nicht, war das ein Fehler des Truppführers:
     −MAYDAY_LUFT_PUNKTE, und der Einsatz zählt nicht für die Beförderung. Wer nicht funkt und ohne Luft liegen bleibt, hat einen Atemschutznotfall. */
// Der kürzeste feuerfreie Weg nach draußen (Breitensuche), bei dem Türen im Haus als passierbar gelten; null, wenn es keinen gibt.
function fluchtweg() {
  const einsatz = ZUSTAND.m;

  // Prüft, ob eine Kachel auf dem Weg nach draußen betreten werden darf.
  // Erlaubt draußen, sowie feuerfreie begehbare Kacheln und Türen im Haus.
  const passierbar = kachel => isOut(kachel) || (!einsatz.fire[kachel] && (walkable(kachel) || (MAP[kachel].t === 'door' && !MAP[kachel].haus)));
  return breitensuche(einsatz.tf, isOut, passierbar)
}

// Prüfen, ob der Trupp eingeschlossen ist.
const trapped = () => !isOut(ZUSTAND.m.tf) && !fluchtweg();

// Durch die Flammen auf ein angrenzendes Feuerfeld gehen, wenn der Trupp eingeschlossen ist.
// Macht den Schritt, berechnet den Luftverbrauch auf genau 10 bar und zieht getragenen und geführten Personen Gesundheit ab.
function fireWalk(ziel) {
  const einsatz = ZUSTAND.m,
    kosten = stepCost(ziel)[0];
  const luftVorher = einsatz.air,
    verbrauchtVorher = einsatz.used;
  einsatz.ap += kosten;
  stepTo(ziel);

  // genau 10 bar, egal wie verraucht
  einsatz.air = luftVorher;
  einsatz.used = verbrauchtVorher;
  airUse(10);

  if (einsatz.carry >= 0) personVerletzen(einsatz.persons[einsatz.carry], 100);
  einsatz.fol.forEach(index => personVerletzen(einsatz.persons[index], 100));

  GERAEUSCHE.hiss();
  say('tf', 'Wir gehen durch die Flammen! Das kostet Kraft und Luft.');
  calcVis();
  rescue();
  neuZeichnen()
}

// Per Funk Mayday rufen, damit der Sicherheitstrupp den Trupp holt (grund: 'eingeschlossen' oder MAYDAY_LUFT).
// Setzt den Sicherheitstrupp auf die Plane, meldet den Standort mit Geschoss und Raum und prüft sofort, ob er schon da ist.
const MAYDAY_LUFT = 'Luft reicht nicht';

function mayday(grund) {
  const einsatz = ZUSTAND.m;
  einsatz.funk = true;
  einsatz.may = {
    a: PLANE[0],
    b: PLANE[1],
    grund
  };

  // Standort: Raum des Truppführers (auf einer Türschwelle der angrenzende Raum), im MFH mit Geschoss
  const raum = MAP[einsatz.tf].room || (nachbarKacheln(einsatz.tf).map(nachbar => MAP[nachbar].room).find(Boolean)),
    standort = [LEVEL.geschoss, raum && RAUM_NAME_IN[raum]].filter(Boolean).join(', ');
  say('warn', `MAYDAY, MAYDAY, MAYDAY – hier ${truppName()}${standort ? ', ' + standort : ''}, ${grund === MAYDAY_LUFT ? 'unsere Luft reicht nicht für den Rückweg' : 'eingeschlossen'}! Mayday – kommen!`);
  say('zf', 'Verstanden! Sicherheitstrupp geht zur Rettung vor. Hilfe ist unterwegs!');
  sicherheitsTruppBewegen(0)
}

// Den Sicherheitstrupp zum Trupp laufen lassen (0 Felder = nur prüfen, ob er schon da ist); fertig wird danach aufgerufen.
// Geht Feld für Feld per Breitensuche mit kurzer Pause je Feld (sichtbar), löscht Feuer und öffnet Türen auf dem Weg.
// Steht er neben dem Trupp, übernimmt truppGerettet() (fertig wird dann nicht mehr aufgerufen).
// Nach einem selbst gerufenen Mayday zählen mitgeführte Personen als gerettet; nach einem Atemschutznotfall (einsatz.rettung) nicht.
function sicherheitsTruppBewegen(felder = 4, fertig) {
  const einsatz = ZUSTAND.m,
    trupp = einsatz && einsatz.may,
    weiter = () => {
      if (fertig) fertig()
    };
  if (!trupp || einsatz.over) return weiter();

  // Prüft, ob eine Kachel direkt neben Truppführer oder Truppmann liegt (oder der Truppmann darauf steht).
  // Vergleicht mit den Nachbarfeldern beider Truppmitglieder.
  const nebenTrupp = kachel => nachbarKacheln(einsatz.tf).includes(kachel) || kachel === einsatz.tm || nachbarKacheln(einsatz.tm).includes(kachel),
    // Prüft, ob der Sicherheitstrupp eine Kachel betreten kann.
    // Erlaubt draußen, Böden ohne Möbel und Türen.
    begehbar = kachel => isOut(kachel) || (MAP[kachel].t === 'floor' && MAP[kachel].f < 0) || (MAP[kachel].t === 'door'),
    pause = ZUSTAND.watch ? Math.round(SICHERHEITSTRUPP_SCHRITT_MS / BOT.spd) : SICHERHEITSTRUPP_SCHRITT_MS;
  let gelaufen = 0;

  // Prüft auf Ankunft und geht sonst ein Feld weiter; plant sich bis zu felder-mal selbst neu ein.
  const schritt = () => {
    if (ZUSTAND.m !== einsatz || einsatz.over) return;
    if (nebenTrupp(trupp.a)) {
      angekommen();
      return
    }
    if (gelaufen >= felder) return weiter();

    const weg = breitensuche(trupp.a, nebenTrupp, begehbar);
    if (!weg) return weiter();
    gelaufen++;
    trupp.db = trupp.d;
    trupp.d = richtungVon(trupp.a, weg[0]);
    trupp.b = trupp.a;
    trupp.a = weg[0];

    // Der Sicherheitstrupp löscht die Flammen auf seinem Weg; ihm selbst passiert nichts
    if (einsatz.fire[trupp.a]) extinguish(trupp.a);
    if (MAP[trupp.a].t === 'door' && MAP[trupp.a].room == null && !doorOpen(trupp.a) && !MAP[trupp.a].haus) {
      einsatz.doors[trupp.a].st = 'open';
      neuZeichnen()
    }
    GERAEUSCHE.step();
    draw();
    spaeter(schritt, pause)
  };

  // Der Sicherheitstrupp steht beim Trupp: Meldung und Einsatzende.
  const angekommen = () => {
    if (einsatz.rettung) {
      say('zf', 'Sicherheitstrupp hat den Trupp erreicht und bringt ihn raus.');
      rettungBeenden(einsatz);
      return
    }
    truppGerettet()
  };

  schritt()
}

// Nach einem Mayday steht der Sicherheitstrupp beim Trupp: Er bringt ihn und alle Mitgeführten hinaus.
// Damit ist der Einsatz sofort beendet und wird gewertet.
function truppGerettet() {
  const einsatz = ZUSTAND.m,
    durchLuft = einsatz.may.grund === MAYDAY_LUFT;
  einsatz.pen.may = (einsatz.pen.may | 0) + 1;
  if (durchLuft) einsatz.pen.mayLuft = (einsatz.pen.mayLuft | 0) + 1;
  GERAEUSCHE.ok();

  // Mitgetragene und Geführte sind mit dem Trupp draußen
  if (einsatz.carry >= 0) einsatz.persons[einsatz.carry].st = 'out';
  einsatz.carry = -1;
  einsatz.fol.forEach(index => einsatz.persons[index].st = 'out');
  einsatz.fol = [];
  alleTiere(einsatz).filter(tier => tier.st === 'follow' || tier.st === 'carried').forEach(tier => tier.st = 'out');
  say('zf', 'Sicherheitstrupp ist bei euch und bringt euch raus. Der Einsatz ist für euch beendet.');
  endMission()
}

// Der Spieler beendet den Einsatz oder bricht ihn im Haus ab. Beim Abbruch zählt, wie der Trupp hinausgekommen wäre:
//  - Luft reicht für den Rückweg nicht: wie ein Mayday wegen Luftmangel
//  - gerade eingeschlossen: wie ein Mayday ohne Punktabzug
//  - sonst zählt der Druck, mit dem er draußen angekommen wäre (unter 50 bar gibt es den üblichen Abzug)
// Wer gerade getragen oder geführt wird, ist beim Abbruch nicht gerettet; deshalb zählt der Rückweg ohne Traglast.
function einsatzAufgeben() {
  const einsatz = ZUSTAND.m;
  einsatz.aufgegeben = true;
  if (UEBUNG.aktiv || isOut(einsatz.tf)) return endMission();

  einsatz.carry = -1;
  const durchLuft = !!einsatz.may && einsatz.may.grund === MAYDAY_LUFT,
    eingeschlossen = !durchLuft && trapped(),
    restDruck = Math.round(einsatz.air - rueckwegLuftGenau(true));
  if (eingeschlossen || durchLuft || restDruck <= 0) {
    einsatz.pen.may = (einsatz.pen.may | 0) + 1;
    if (!eingeschlossen) einsatz.pen.mayLuft = (einsatz.pen.mayLuft | 0) + 1
  } else if (restDruck < 50) restdruckMerken(restDruck);
  endMission()
}

// Hat sich der Trupp nach einem Mayday selbst ins Freie gerettet, rückt der Sicherheitstrupp wieder ab.
function maydayAufheben() {
  const einsatz = ZUSTAND.m;
  if (!einsatz.may || einsatz.rettung || !isOut(einsatz.tf)) return;
  einsatz.may = null;
  say('zf', 'Ihr seid selbst herausgekommen. Mayday aufgehoben, Sicherheitstrupp rückt wieder ab.')
}

// Truppwechsel bei leerer Luft: ein zweiter Trupp übernimmt mit vollen Flaschen (kostet 1 Runde, aber keine Punkte).
// Rechnet die Welt eine Runde weiter und setzt Luft, AP und Warnungen auf die Werte eines frischen Trupps.
function swapTrupp() {
  const einsatz = ZUSTAND.m;
  einsatz.t2 = true;
  weltRunde(false);

  einsatz.round += 1;
  einsatzAbz(einsatz).wechselLuft = Math.round(einsatz.air);
  // Der frische Trupp hat volle Flaschen: Nassgeschwitzt gilt nur für den alten
  nassPruefen(einsatz);
  einsatzAbz(einsatz).nass = null;
  einsatz.air = 300;
  einsatz.ap = 6;
  einsatz.warned = false;
  einsatz.retSaid = -9;
  say('zf', 'Zweiter Trupp übernimmt mit vollen Flaschen. Drinnen ist eine Runde vergangen.')
}

// Eine angebotene Handlung (aus kachelAktionen() oder dauerAktionen()) ausführen.
// Lässt Lauf-Handlungen direkt laufen, prüft sonst die AP, zieht AP und Luft ab, führt die Handlung aus und frischt danach alles auf.
function act(knopf) {
  const einsatz = ZUSTAND.m;
  if (bewegungLaeuft || (einsatz.over && !ZUSTAND.sim) || (UEBUNG.aktiv && UEBUNG.halt)) return;
  // Jeder Knopfdruck hält ein laufendes „Brand ablöschen“ an
  if (AUTO_LAUF && AUTO_LAUF.loeschen && !knopf.auto) AUTO_LAUF = null;
  einsatz.batch = (einsatz.batch | 0) + 1;

  if (knopf.go) {
    knopf.fn();
    return
  }

  if (knopf.ap > einsatz.ap) {
    say('tf', 'Dafür reichen die AP nicht mehr. Runde beenden?');
    ui();
    return
  }

  einsatz.ap -= knopf.ap || 0;
  if (knopf.ap) airUse(knopf.ap * (knopf.e || 1) / 2);
  knopf.fn();
  after()
}

// Nach jeder Handlung den Spielzustand nachführen und die Anzeige auffrischen.
// Prüft der Reihe nach Sicht, Rollover, Katze, Rettung, Abstandsregel und Luft und zeichnet dann Vorschau, Knöpfe und Spielfeld neu.
function after() {
  const einsatz = ZUSTAND.m;
  if (!einsatz || einsatz.over) return;
  if (ZUSTAND.sim) return simAfter();
  // Während der Rettung nach einem Atemschutznotfall nur anzeigen, nichts mehr prüfen
  if (einsatz.rettung) {
    ui();
    draw();
    return
  }

  calcVis();
  rollCheck();
  catCheck();
  rescue();
  maydayAufheben();
  lineCheck();
  if (checkAir()) return;

  preview();
  ui();
  draw();
  if (UEBUNG.aktiv) uebungPruefen()
}

// bewegungLaeuft: gerade läuft eine Bewegung – Eingaben werden so lange ignoriert
let bewegungLaeuft = false;

// Eine Funktion verzögert ausführen (sofort, wenn das Fenster im Hintergrund ist).
// Ruft setTimeout mit der gewünschten Verzögerung bzw. 0 bei verstecktem Fenster auf.
const spaeter = (funktion, verzoegerung) => setTimeout(funktion, document.hidden ? 0 : verzoegerung);

// Einen Weg Schritt für Schritt mit kurzer Pause je Schritt abgehen; fertig wird am Ende aufgerufen.
// Sperrt Eingaben, prüft jeden Schritt vorab per wegProbelauf() und geht ihn dann, bis der Weg zu Ende ist oder etwas dagegen spricht.
function doMove(weg, fertig) {
  const einsatz = ZUSTAND.m;
  bewegungLaeuft = true;
  einsatz.batch = (einsatz.batch | 0) + 1;
  einsatz.sel = -1;
  einsatz.prev = null;
  let position = 0;

  // Die Bewegung abschließen.
  // Gibt die Eingaben frei, frischt den Zustand auf und ruft den Abschluss-Callback.
  const beenden = () => {
    // Beim Atemschutznotfall bleiben Eingaben gesperrt, der Rettungsablauf gibt sie erst mit endMission frei
    if (!einsatz.rettung) bewegungLaeuft = false;
    after();
    if (fertig) fertig()
  };

  // Den nächsten Schritt des Wegs gehen.
  // Bricht bei Wegende, Einsatzende oder unmöglichem Schritt ab, sonst geht er den Schritt, frischt alles auf und plant sich selbst neu ein.
  const naechsterSchritt = () => {
    if (position >= weg.length || einsatz.over || einsatz.rettung || (AUTO_LAUF && AUTO_LAUF.stop)) {
      beenden();
      return
    }

    const kachel = weg[position++],
      simulation = wegProbelauf([kachel]);
    if (simulation.k < 1) {
      if (simulation.why) say('tf', simulation.why);
      beenden();
      return
    }

    stepTo(kachel);
    calcVis();
    catCheck();
    rescue();
    lineCheck();
    GERAEUSCHE.step();
    draw();
    ui();

    // Funkspruch „Rückweg antreten“ unterbricht den Laufweg
    if (rueckzugPruefen()) {
      if (AUTO_LAUF) AUTO_LAUF.stop = true;
      beenden();
      return
    }

    if (einsatz.air <= 0 && !isOut(einsatz.tf)) {
      beenden();
      return
    }
    spaeter(naechsterSchritt, ZUSTAND.watch ? Math.round(120 / BOT.spd) : 120)
  };

  naechsterSchritt()
}

// Automatisches Weiterlaufen über mehrere Runden (null = aus)
var AUTO_LAUF = null;

// Prüfen, ob ein Weg automatisch gelaufen werden darf.
// Erlaubt es auch beim Tragen und Führen und in jedem Rauch; Feuer auf dem Weg oder knappe Luft verhindern es.
const autoErlaubt = weg => {
  const einsatz = ZUSTAND.m;
  return !luftKnapp(einsatz) && weg.every(kachel => !einsatz.fire[kachel])
};

// Unter 50 bar läuft der Trupp nicht mehr von selbst weiter: Jede Runde entscheidet der Spieler neu
// (z. B. eine getragene Person ablegen, um den Trupp zu retten).
const luftKnapp = einsatz => Math.round(einsatz.air) < 50;

// Beendet das automatische Laufen bei knapper Luft mit einer Meldung. Liefert true, wenn angehalten wurde.
function autoLuftStopp(einsatz) {
  if (!luftKnapp(einsatz)) return false;
  say('tf', `Nur noch ${Math.round(einsatz.air)} bar – automatisches Laufen gestoppt.`);
  AUTO_LAUF = null;
  ui();
  return true
}

// Entscheidet, ob eine Meldung das automatische Laufen anhält.
// Halten: Funde und Rufe (Truppführer), Gefahren (Warnungen). Luftwarnungen nur, wenn der Weg nicht nach draußen führt.
// Auch wenn Fahrzeugführer oder Truppmann melden, dass sich das Feuer den Weg freimacht (GEFAHR_FUNK), hält der Trupp an.
// Nicht halten: ihre übrigen Meldungen und die von Zugführer, Einsatzleiter und Nachbar.
const GEFAHR_FUNK = /durchgebrannt|geplatzt|Flashover/;
function autoStopp(art, text) {
  const nachDraussen = !!AUTO_LAUF && isOut(AUTO_LAUF.path[AUTO_LAUF.path.length - 1]);
  // „Feuer gefunden im …“ hält das Ablöschen nicht an: Das Feuer ist ja gerade in Arbeit
  if (art === 'tf' && AUTO_LAUF && AUTO_LAUF.loeschen && /Feuer gefunden/.test(text)) return false;
  if (art === 'tf') return /gefunden|Katze|Kind|ruft|weint|maunzt|nicht genug|reicht/i.test(text);
  if (art === 'warn') return !(nachDraussen && /55 bar/.test(text)) && !/Am Feuer vorbei/.test(text) && !(AUTO_LAUF && AUTO_LAUF.loeschen && /Glutnest/.test(text));
  if (art === 'asu') return !nachDraussen;
  // Beim Ablöschen ist das Feuer schon in Arbeit: Dort unterbricht nur ein Flashover
  if (art === 'ff' || art === 'tm') return AUTO_LAUF && AUTO_LAUF.loeschen ? /Flashover/.test(text) : GEFAHR_FUNK.test(text);
  return false
}

// Schätzen, wie viele Runden ein Weg dauert, wenn in dieser Runde schritteJetzt Schritte möglich sind.
// Zählt diese Runde als 1 und teilt die AP-Kosten der restlichen Felder (1, im dichten Rauch 2) durch 6 AP je Runde.
const autoRunden = (weg, schritteJetzt) => 1 + Math.ceil(weg.slice(schritteJetzt).reduce((summe, kachel) => summe + stepCost(kachel)[0], 0) / 6);

// Automatisches Laufen über mehrere Runden starten.
// Meldet die geschätzte Rundenzahl, legt den Weg in AUTO_LAUF ab und startet den ersten Abschnitt.
function autoGo(weg, schritteJetzt) {
  const einsatz = ZUSTAND.m;
  say('tf', `Längerer Weg: etwa ${autoRunden(weg,schritteJetzt)} Runden. Der Trupp läuft automatisch weiter.`);
  AUTO_LAUF = {
    path: weg.slice(),
    stop: false,
    idle: 0
  };
  autoStep()
}

// Einen Abschnitt des automatischen Laufens ausführen; stoppt bei Funksprüchen und Entdeckungen.
// Bestimmt den Restweg ab dem Standort, läuft so weit, wie die AP dieser Runde reichen, beendet die Runde und plant den nächsten Abschnitt ein.
function autoStep() {
  const einsatz = ZUSTAND.m;
  if (!AUTO_LAUF || AUTO_LAUF.loeschen) return;

  if (einsatz.over || AUTO_LAUF.stop || ZUSTAND.scr !== 'game') {
    AUTO_LAUF = null;
    ui();
    return
  }

  const position = AUTO_LAUF.path.indexOf(einsatz.tf),
    restWeg = AUTO_LAUF.path.slice(position + 1);
  if (!restWeg.length) {
    AUTO_LAUF = null;
    ui();
    return
  }

  if (autoLuftStopp(einsatz)) return;

  if (!autoErlaubt(restWeg)) {
    say('tf', 'Vor uns brennt es – automatisches Laufen gestoppt.');
    AUTO_LAUF = null;
    ui();
    return
  }

  const probe = wegProbelauf(restWeg),
    schritte = probe.k;
  if (schritte < 1) {
    // Mit vollen AP der Runde kein Schritt möglich: der Weg ist versperrt – sofort aufhören und den Grund nennen
    if (einsatz.ap >= 6 || ++AUTO_LAUF.idle > 1) {
      say('tf', `${probe.why || 'Weg versperrt'} – automatisches Laufen gestoppt.`);
      AUTO_LAUF = null;
      ui();
      return
    }
    endRound();
    if (AUTO_LAUF && !AUTO_LAUF.stop) spaeter(autoStep, 450);
    else {
      AUTO_LAUF = null;
      ui()
    }
    return
  }

  AUTO_LAUF.idle = 0;
  doMove(restWeg.slice(0, schritte), () => {
    if (!AUTO_LAUF) return;
    if (AUTO_LAUF.stop || einsatz.over || einsatz.tf === AUTO_LAUF.path[AUTO_LAUF.path.length - 1]) {
      AUTO_LAUF = null;
      ui();
      return
    }
    // Vor dem Rundenende anhalten, damit die übrigen AP noch nutzbar sind
    if (autoLuftStopp(einsatz)) return;
    endRound();
    if (AUTO_LAUF && !AUTO_LAUF.stop) spaeter(autoStep, 450);
    else {
      AUTO_LAUF = null;
      ui()
    }
  })
}

// Die Vorschau für die angetippte Kachel berechnen: Weg, Kosten und Gründe für ein Nein.
// Sucht den Weg zur ausgewählten Kachel, simuliert ihn und legt das Ergebnis in einsatz.prev ab.
function preview() {
  const einsatz = ZUSTAND.m;
  einsatz.prev = null;
  const kachel = einsatz.sel;
  if (kachel < 0 || !canWalk(kachel) || kachel === einsatz.tf) return;

  const weg = findPath(kachel);
  if (weg) {
    const simulation = wegProbelauf(weg);
    einsatz.prev = {
      path: weg,
      ...simulation
    }
  }
}

/* ---------- Optionen ---------- */
// Einen Aktionsknopf als Objekt bauen.
// Übernimmt Text (l), AP-Kosten (ap), Belastung (e), Ausführung (fn) und Sperrgrund (dis) und sperrt automatisch bei zu wenig AP.
// belastung ist der Faktor für den Luftverbrauch der Handlung (siehe act()).
function aktionsKnopf(text, ap, belastung, ausfuehren, sperrGrund) {
  return {
    l: text,
    ap,
    e: belastung,
    fn: ausfuehren,
    dis: sperrGrund || (ap > ZUSTAND.m.ap ? 'Zu wenig AP' : '')
  }
}

// Einen Lauf-Knopf zu einem Feld neben einer der angegebenen Kacheln bauen.
// Sammelt alle Nachbarfelder und überlässt die Wegsuche hingehenKnopf().
const hingehenNeben = kacheln => hingehenKnopf(kacheln.flatMap(nachbarKacheln));

// Den Schachbrett-Abstand zweier Kacheln berechnen (diagonal zählt 1).
// Nimmt den größeren der beiden Koordinatenabstände.
const schachbrettAbstand = (kachel1, kachel2) => Math.max(Math.abs(kachelSpalte(kachel1) - kachelSpalte(kachel2)), Math.abs(kachelZeile(kachel1) - kachelZeile(kachel2)));

// Die Kacheln bestimmen, von denen aus sich ein Fenster öffnen lässt.
// Nimmt die begehbaren Nachbarfelder und, wenn vor dem Fenster innen ein Möbel steht oder das Feld davor
// ringsum zugestellt ist, alle Raumkacheln im Umkreis von 2 Feldern.
function fensterStandorte(fenster) {
  const feld = MAP[fenster],
    plaetze = nachbarKacheln(fenster).filter(canWalk);
  if (MAP[feld.ins].f >= 0 || !nachbarKacheln(feld.ins).some(walkable))
    for (const kachel of RAUM_KACHELN[feld.wroom])
      if (schachbrettAbstand(kachel, fenster) <= 2 && canWalk(kachel)) plaetze.push(kachel);

  return plaetze
}

// Einen „Hierhin gehen“-Knopf für den kürzesten Weg zu einer der angegebenen Kacheln bauen
// (für Ziele, die man nicht selbst betreten kann, z. B. Türen, Möbel, Fenster, Feuer).
// hin: 1 markiert ihn, damit kachelAktionen() ihn weglässt, wenn es schon den normalen Geh-Knopf gibt.
// Sucht per dijkstra() den Weg, simuliert ihn und liefert einen Knopf mit Kosten oder Sperrgrund (null, wenn man schon dort steht).
function hingehenKnopf(kacheln) {
  const einsatz = ZUSTAND.m,
    zielMenge = new Set(kacheln.filter(canWalk));
  if (zielMenge.has(einsatz.tf)) return null;

  const ergebnis = dijkstra(einsatz.tf, kachel => zielMenge.has(kachel));
  if (!ergebnis) return {
    l: 'Hierhin gehen',
    hin: 1,
    dis: 'Kein bekannter Weg'
  };

  const simulation = wegProbelauf(ergebnis.path);
  return {
    l: simulation.k && simulation.k < ergebnis.path.length ? `Gehen (${simulation.k} von ${ergebnis.path.length} Feldern)` : 'Hierhin gehen',
    hin: 1,
    ap: simulation.ap,
    air: simulation.air,
    go: 1,
    dis: simulation.k ? '' : simulation.why,
    fn: () => doMove(ergebnis.path.slice(0, simulation.k))
  }
}

// Die Handlungen für die ausgewählte Kachel zusammenstellen (Tür, Fenster, Person, Möbel, Feuer, Laufen …).
// Prüft nacheinander, was auf der Kachel ist, und legt für jede passende Handlung einen Knopf oder einen „Hierhin gehen“-Knopf an.
function kachelAktionen() {
  if (ZUSTAND.sim) return simOptions();

  const einsatz = ZUSTAND.m,
    kachel = einsatz.sel,
    knoepfe = [];
  if (kachel < 0) return knoepfe;

  const feld = MAP[kachel],
    nebenan = nachbarKacheln(einsatz.tf).includes(kachel),
    bekannt = einsatz.seen[kachel] || isOut(kachel),
    sichtbar = einsatz.vis[kachel];
  if (!bekannt) return knoepfe;

  // Einen Knopf nur dann anhängen, wenn es ihn gibt.
  // Überspringt null (z. B. von hingehenKnopf(), wenn man schon dort steht) und
  // einen zweiten Geh-Knopf, wenn man das Feld selbst betreten kann: Es gibt nur eine Art hinzugehen.
  const laufKnopfDa = canWalk(kachel) && kachel !== einsatz.tf;
  const hinzufuegen = knopf => {
    if (knopf && !(knopf.hin && laufKnopfDa)) knoepfe.push(knopf)
  };

  // Laufen
  if (canWalk(kachel) && kachel !== einsatz.tf) {
    const vorschau = einsatz.prev;
    // Ist der Schlauch zu Ende, hilft auch die nächste Runde nicht: dann nur so weit gehen, wie er reicht
    if (vorschau && vorschau.k < vorschau.path.length && !/^Schlauch zu Ende/.test(vorschau.why) && autoErlaubt(vorschau.path) && !ZUSTAND.watch) knoepfe.push({
      l: `Hierhin gehen (${autoRunden(vorschau.path,vorschau.k)} Runden)`,
      ap: vorschau.ap,
      air: vorschau.air,
      go: 1,
      cls: 'yel',
      fn: () => autoGo(vorschau.path, vorschau.k),
      dis: ''
    });
    else if (vorschau && vorschau.k > 0) knoepfe.push({
      l: vorschau.k < vorschau.path.length ? `Gehen (${vorschau.k} von ${vorschau.path.length} Feldern)` : 'Hierhin gehen',
      ap: vorschau.ap,
      air: vorschau.air,
      go: 1,
      cls: 'yel',
      fn: () => doMove(vorschau.path.slice(0, vorschau.k)),
      dis: ''
    });
    else knoepfe.push({
      l: 'Hierhin gehen',
      dis: vorschau ? vorschau.why : 'Kein bekannter Weg'
    })
  }

  // Personen
  const person = personAt(kachel);
  // Personen und Katze erreicht man auch, wenn man auf demselben Feld steht
  const erreichbar = nebenan || kachel === einsatz.tf;
  // Wer dem Trupp folgt, hält sich an ihm fest: auch im dichten Rauch und hinter dem Truppmann zu greifen
  if (person && person.st === 'follow' && kachelAbstand(kachel, einsatz.tf) <= 3) knoepfe.push(...haubenKnopf(person));
  if (person && sichtbar) {
    if (person.st === 'lying') {
      if (erreichbar) {
        knoepfe.push(aktionsKnopf('Person aufnehmen und tragen', 1, 3, () => pickUp(person), einsatz.carry >= 0 ? 'Du trägst schon jemanden' : ''), ...haubenKnopf(person))
      } else hinzufuegen(hingehenNeben([kachel]))
    } else if (person.st === 'crouch') {
      if (erreichbar) {
        knoepfe.push(aktionsKnopf('Person mitnehmen', 1, 1, () => lead(person)), ...haubenKnopf(person))
      } else hinzufuegen(hingehenNeben([kachel]))
    }

    if (einsatz.rt && (person.st === 'lying' || person.st === 'crouch')) knoepfe.push(rettungsKnopf(einsatz.persons.indexOf(person), 'Funk: Schlauchtrupp zur Menschenrettung'))
  }

  if (einsatz.carry >= 0 && !person && nebenan && canWalk(kachel) && kachel !== einsatz.tm && !isOut(kachel)) knoepfe.push(aktionsKnopf('Person hier ablegen', 1, 1, () => putDown(kachel)));

  // Eingeschlossen: durch die Flammen auf ein angrenzendes Feuerfeld
  if (einsatz.fire[kachel] && nebenan && (feld.t === 'floor' && feld.f < 0 || feld.t === 'door') && trapped()) knoepfe.push(aktionsKnopf('Durch die Flammen gehen (10 bar)', 3, 0, () => fireWalk(kachel)));

  // Gasflasche kühlen oder hinaustragen
  if (feld.f >= 0 && einsatz.gas && einsatz.gas[feld.f] && einsatz.gas[feld.f].st === 'ok' && sichtbar) {
    const moebel = feld.f,
      gasflasche = einsatz.gas[moebel];
    if (!nebenan) hinzufuegen(hingehenNeben([kachel]));
    else {
      knoepfe.push(aktionsKnopf('Gasflasche kühlen (Sprühstoß)', 1, 2, () => {
        gasflasche.h = 0;
        gasflasche.cool = 3;
        GERAEUSCHE.hiss();
        say('tf', 'Gasflasche gekühlt. Sie bleibt eine Weile kalt.');
        neuZeichnen()
      }, einsatz.nozzle ? '' : 'Erst das Strahlrohr nehmen'));
      knoepfe.push(aktionsKnopf('Gasflasche hinaustragen (schwer)', 4, 4, () => {
        gasflasche.st = 'weg';
        MAP[kachel].f = -1;
        say('tf', 'Gasflasche ist draußen in Sicherheit.');
        neuZeichnen()
      }, einsatz.carry >= 0 ? 'Du trägst schon jemanden' : gasflasche.h >= 2 ? 'Zu heiß – erst kühlen' : ''))
    }
  }

  // Tiere in Box und Zwinger
  if (feld.f >= 0 && sichtbar) tierKnoepfe(feld.f, nebenan).forEach(hinzufuegen);

  // Katze
  if (einsatz.cat && einsatz.cat.st === 'free' && einsatz.cat.i === kachel && sichtbar) {
    if (erreichbar) knoepfe.push(aktionsKnopf('Katze einfangen', 1, 1, catchCat, truppmannTraegtKatze(einsatz) ? TRAEGT_SCHON : ''));
    else hinzufuegen(hingehenNeben([kachel]))
  }

  // Leine an einer Tür anschlagen (auch an der Haustür), nur ohne Strahlrohr in der Hand
  if (feld.t === 'door' && einsatz.kit.leine && !einsatz.leineOn && !einsatz.nozzle && (kachel === einsatz.tf || nebenan)) knoepfe.push(aktionsKnopf('Leine an der Tür anschlagen', 2, 1, () => tieLeine(kachel)));

  // Türen
  if (feld.t === 'door' && !feld.haus) {
    const tuer = einsatz.doors[kachel];
    if (kachel === einsatz.tf) knoepfe.push({
      l: 'Du stehst in der Tür',
      dis: 'Erst heraustreten'
    });
    else if (!nebenan) hinzufuegen(hingehenNeben([kachel]));
    else {
      const geschlossen = tuer.st === 'closed' || tuer.st === 'locked',
        raum = otherRoom(kachel);

      if (geschlossen) {
        knoepfe.push(aktionsKnopf('Tür prüfen', 1, 1, () => checkDoor(kachel)));
        // Ist sie bekanntermaßen abgeschlossen, hilft nur noch Aufbrechen oder Eintreten
        if (!(tuer.st === 'locked' && tuer.known)) knoepfe.push(aktionsKnopf('Tür öffnen', 1, 1, () => openDoor(kachel)));
        if (einsatz.kit.halligan) knoepfe.push(aktionsKnopf('Aufbrechen mit Halligan', 2, 3, () => halligan(kachel)));
        else if (tuer.st === 'locked' && tuer.known) knoepfe.push(aktionsKnopf('Tür eintreten', 4, 3, () => halligan(kachel, true)));
        // Durch eine abgeschlossene Tür kommt kein Strahlrohr
        if (einsatz.nozzle && !(tuer.st === 'locked' && tuer.known)) knoepfe.push(aktionsKnopf('Raum durch Türspalt kühlen', 3, 2, () => tuerspaltKuehlen(kachel)))
      } else {
        if (tuer.st === 'open') knoepfe.push(aktionsKnopf('Tür schließen', 1, 1, () => {
          if (einsatz.tm === kachel) {
            const platz = nachbarKacheln(einsatz.tf).find(nachbar => walkable(nachbar) && MAP[nachbar].t !== 'door' && !personAt(nachbar) && nachbar !== kachel);
            if (platz != null) einsatz.tm = platz
          }
          tuer.st = 'closed';
          if (tuer.keil) say('tf', 'Holzkeil weggetreten, die Brandschutztür ist zu.');
          tuer.keil = false;
          einsatz.smoke[kachel] = 0;
          neuZeichnen()
        }, schliessenGrund(kachel)));
        if (einsatz.nozzle && raum) knoepfe.push(aktionsKnopf('Sprühstoß in den Raum', 1, 2, () => spray(raum)))
      }

      if (tuer.v) knoepfe.push(aktionsKnopf('Rauchvorhang abbauen', 2, 1, () => {
        tuer.v = false;
        tuer.vBrand = 0;
        einsatz.vUsed--;
        neuZeichnen();
        say('tf', 'Rauchvorhang abgebaut. Er kann woanders neu gesetzt werden.')
      }));
      // Verfügbar sind die mitgebrachten Vorhänge ohne die gesetzten und die durchgebrannten
      else if (einsatz.vUsed + (einsatz.vBurnt | 0) < einsatz.kit.vorhang) knoepfe.push(aktionsKnopf('Rauchvorhang setzen', 2, 2, () => {
        tuer.v = true;
        tuer.vBrand = 0;
        einsatz.vUsed++;
        einsatz.vSet++;
        einsatz.smoke[kachel] = 0;
        neuZeichnen();
        say('tf', 'Rauchvorhang sitzt. Der hält den Rauch auf, nur dichter sickert langsam durch.')
      }))
    }
  }

  // Fenster
  if (feld.t === 'win') {
    const fensterZustand = einsatz.wins[kachel];
    if (!fensterStandorte(kachel).includes(einsatz.tf)) hinzufuegen(hingehenKnopf(fensterStandorte(kachel)));
    else if (fensterZustand === 'zu') knoepfe.push(aktionsKnopf('Fenster öffnen', 1, 1, () => {
      einsatz.wins[kachel] = 'offen';
      neuZeichnen();
      say('tf', 'Fenster offen: Rauch zieht ab – aber das Feuer bekommt Luft.')
    }));
    else if (fensterZustand === 'offen') knoepfe.push(aktionsKnopf('Fenster schließen', 1, 1, () => {
      einsatz.wins[kachel] = 'zu';
      neuZeichnen()
    }))
  }

  // Möbel durchsuchen
  if (feld.f >= 0) {
    const moebel = feld.f,
      moebelArt = MOEBEL_LISTE[moebel][0];
    if (VERSTECK[moebelArt]) {
      if (einsatz.searched.includes(moebel)) knoepfe.push({
        l: `${MOEBEL[moebelArt].n}: schon durchsucht`,
        dis: 'Niemand drin'
      });
      else {
        const moebelKacheln = alleMoebelKacheln(moebel);
        if (moebelKacheln.some(teil => nachbarKacheln(einsatz.tf).includes(teil))) knoepfe.push(aktionsKnopf(`${MOEBEL[moebelArt].n} durchsuchen`, 1, 2, () => search(moebel)));
        else hinzufuegen(hingehenNeben(moebelKacheln))
      }
    }
  }

  // Feuerlöscher: nur ohne Strahlrohr in der Hand, bis 2 Felder in freier Sichtlinie
  if ((einsatz.fire[kachel] || einsatz.glut[kachel]) && sichtbar && einsatz.kit.loescher && !einsatz.nozzle) {
    if (einsatz.loescherRest <= 0) knoepfe.push({
      l: 'Feuerlöscher',
      dis: 'Der Feuerlöscher ist leer'
    });
    else if (kachel === einsatz.tf || reach(kachel, undefined, 2)) knoepfe.push(aktionsKnopf(`Feuerlöscher: Feld löschen (${einsatz.loescherRest} / 6)`, 2, 2, () => loescherBenutzen(kachel)));
    else knoepfe.push({
      l: 'Feuerlöscher',
      dis: 'Höchstens 2 Felder in freier Sichtlinie'
    })
  }

  // Löschen und Kühlen
  if (einsatz.fire[kachel] && sichtbar) {
    if (!einsatz.nozzle) knoepfe.push({
      l: 'Sprühstrahl',
      dis: 'Strahlrohr liegt nicht in der Hand'
    });
    else if (reach(kachel)) {
      const felder = strahlFelder(kachel);
      hinzufuegen(abloeschenKnopf());
      knoepfe.push(aktionsKnopf(felder.length > 1 ? `Sprühstrahl: ${felder.length} Felder löschen` : 'Sprühstrahl: Feld löschen', 2, 2, () => felder.forEach(feuerKachel => extinguish(feuerKachel))));
      // Erst kühlen lohnt sich: Danach löscht der Strahl mehrere Felder auf einmal
      if (feld.room && !einsatz.cool[feld.room] && strahlFelder(kachel, true).length > 1) knoepfe.push(aktionsKnopf('Sprühstoß: Raum kühlen', 1, 2, () => spray(feld.room, false, kachel)))
    } else {
      knoepfe.push({
        l: 'Sprühstrahl',
        dis: 'Höchstens 3 Felder in freier Sichtlinie'
      });
      hinzufuegen(hingehenNeben([kachel]))
    }
  } else if (einsatz.glut[kachel] && sichtbar) {
    // Glutnest: nachlöschen, solange es noch nicht wieder aufflammt
    if (!einsatz.nozzle) knoepfe.push({
      l: 'Nachlöschen',
      dis: 'Strahlrohr liegt nicht in der Hand'
    });
    else if (inReichweite(kachel)) {
      const felder = glutFelder(kachel);
      hinzufuegen(abloeschenKnopf());
      knoepfe.push(aktionsKnopf(felder.length > 1 ? `Nachlöschen: ${felder.length} Glutnester` : 'Nachlöschen: Glutnest', 2, 2, () => felder.forEach(glutKachel => extinguish(glutKachel))))
    } else knoepfe.push({
      l: 'Nachlöschen',
      dis: 'Höchstens 3 Felder in freier Sichtlinie'
    })
  } else if (einsatz.nozzle && feld.t === 'floor' && sichtbar && kachel !== einsatz.tf && reach(kachel)) knoepfe.push(aktionsKnopf('Sprühstoß: Raum kühlen', 1, 2, () => spray(feld.room, false, kachel)));

  hinzufuegen(loeschKnopf(kachel));

  if (!einsatz.nozzle && kachel === einsatz.noz && (nebenan || kachel === einsatz.tf)) knoepfe.push(strahlrohrKnopf());

  return knoepfe
}

// Die Handlungen zusammenstellen, die immer gehen: rufen, Wärmebild, Strahlrohr, Funk, Runde und Einsatz beenden.
// Legt je nach Ausrüstung und Lage die Knöpfe an; „Einsatz beenden“ erst nach einer Rückfrage, wenn noch jemand im Haus ist (zweites Antippen).
function dauerAktionen() {
  if (ZUSTAND.sim) return simGlobals();

  const einsatz = ZUSTAND.m,
    knoepfe = [],
    draussen = isOut(einsatz.tf);
  if (UEBUNG.aktiv) knoepfe.push(...uebungZusatzKnoepfe());

  // Getragene und geführte Personen an den Schlauchtrupp abgeben
  if (einsatz.rt && !draussen && !einsatz.may)(einsatz.carry >= 0 ? [einsatz.carry] : []).concat(einsatz.fol).forEach((personNr, stelle, alle) => {
    const { k, n } = einsatz.persons[personNr];
    knoepfe.push({
      ...rettungsKnopf(personNr, 'Funk: Schlauchtrupp zur Menschenrettung'),
      cls: 'wide',
      ...(alle.length > 1 ? { l: `Funk: Schlauchtrupp übernimmt ${k === 'child' ? 'Kind' : n || 'Person'}` } : {})
    })
  });

  knoepfe.push(aktionsKnopf('Rufen', 1, 1, shout));

  // Mayday: eingeschlossen, oder die Luft reicht nicht mehr für den Rückweg
  const maydayGrund = einsatz.may || draussen ? '' : trapped() ? 'eingeschlossen' : !UEBUNG.aktiv && luftReichtNicht() ? MAYDAY_LUFT : '';
  if (maydayGrund) knoepfe.push({
    l: 'Funk: Mayday',
    ap: 1,
    fn: () => mayday(maydayGrund),
    dis: einsatz.ap < 1 ? 'Zu wenig AP' : '',
    note: 'Einsatz endet',
    cls: 'yel wide'
  });
  else if (einsatz.may) knoepfe.push({
    l: 'Mayday: Sicherheitstrupp kommt',
    dis: 'Hilfe ist unterwegs'
  });

  if (einsatz.kit.wbk) knoepfe.push({
    l: einsatz.wbk ? 'Wärmebild aus' : 'Wärmebild an',
    // Einschalten kostet 1 AP, Ausschalten nichts
    ap: einsatz.wbk ? 0 : 1,
    fn: () => {
      einsatz.wbk = !einsatz.wbk
    },
    dis: einsatz.bat <= 0 ? 'Akku leer' : !einsatz.wbk && einsatz.ap < 1 ? 'Zu wenig AP' : ''
  });

  if (einsatz.nozzle) knoepfe.push({
    l: 'Strahlrohr ablegen',
    ap: 0,
    fn: () => {
      einsatz.nozzle = false;
      einsatz.noz = einsatz.tf;
      say('tf', 'Strahlrohr abgelegt. Im Rauch höchstens 3 Felder davon entfernen oder an der Leine bleiben.')
    },
    dis: ''
  });
  else if (einsatz.tf === einsatz.noz || nachbarKacheln(einsatz.tf).includes(einsatz.noz)) knoepfe.push(strahlrohrKnopf());
  else if (einsatz.noz >= 0 && einsatz.carry < 0 && !UEBUNG.aktiv && lineDist(einsatz.tf, einsatz.hose, []) <= 1) knoepfe.push(aktionsKnopf('Strahlrohr heranziehen', 2, 3, strahlrohrHeranziehen));

  knoepfe.push(...geradeZiehenKnopf());

  if (einsatz.kit.leine && !einsatz.leineOn && !einsatz.nozzle && (einsatz.tf === einsatz.noz || nachbarKacheln(einsatz.tf).includes(einsatz.noz))) knoepfe.push(aktionsKnopf('Leine anschlagen', 2, 1, () => tieLeine()));
  // Am Anschlagpunkt (Strahlrohr oder Tür) lässt sich die Leine wieder einholen
  if (einsatz.leineOn && einsatz.leine.length && (einsatz.tf === einsatz.leine[0] || nachbarKacheln(einsatz.tf).includes(einsatz.leine[0]))) knoepfe.push(aktionsKnopf('Leine einholen', 2, 1, leineEinholen));

  if (einsatz.kit.luefter) knoepfe.push(einsatz.fan ? {
    l: 'Funk: Lüfter aus',
    ap: 1,
    fn: fanOff,
    dis: einsatz.funk ? 'Nur ein Funkspruch pro Runde' : einsatz.ap < 1 ? 'Zu wenig AP' : ''
  } : {
    l: 'Funk: Lüfter starten',
    ap: 1,
    fn: fanOn,
    dis: einsatz.funk ? 'Nur ein Funkspruch pro Runde' : einsatz.ap < 1 ? 'Zu wenig AP' : ''
  });

  if (draussen && (einsatz.round > 1 || einsatz.used > 3)) {
    if (!einsatz.t2 && einsatz.round > 1) knoepfe.push({
      l: 'Truppwechsel',
      ap: 0,
      fn: swapTrupp,
      cls: 'wide',
      note: '1 Runde'
    })
  }

  knoepfe.push({
    l: 'Runde beenden',
    ap: 0,
    fn: endRound,
    cls: 'pri wide',
    note: `${Math.min(3,einsatz.ap)} AP mit · −${luftProRunde()} bar${einsatz.ap>=3?' · verschnaufen':''}`,
    raw: 1
  });

  // Immer ganz unten: Einsatz beenden, im Haus „Einsatz abbrechen“ und erst nach einer Rückfrage (zweites Antippen).
  // Ebenso, wenn der Trupp zwar draußen ist, der Schlauchtrupp aber noch nicht oder es drinnen noch brennt oder glimmt.
  // schlauchtruppDrin: Er ist noch im Haus oder hat noch jemanden dabei
  const schlauchtruppDrin = !!einsatz.rt && einsatz.rt.st !== 'ready' && (!isOut(einsatz.rt.a) || einsatz.rt.st === 'carry'),
    sofortEnde = draussen && !schlauchtruppDrin && !brandAktiv(einsatz),
    werDrin = !draussen ? 'Trupp ist noch im Haus' : schlauchtruppDrin ? 'Schlauchtrupp ist noch im Haus' : einsatz.fire.some(Boolean) ? 'Drinnen brennt es noch' : 'Drinnen glimmt es noch';
  const rueckfrageAktiv = !sofortEnde && einsatz.quitArm != null && einsatz.quitArm === einsatz.batch;
  knoepfe.push({
    l: draussen ? (rueckfrageAktiv ? 'Wirklich beenden?' : 'Einsatz beenden') : rueckfrageAktiv ? 'Wirklich abbrechen?' : 'Einsatz abbrechen',
    ap: 0,
    go: 1,
    fn: () => {
      if (sofortEnde || rueckfrageAktiv) return einsatzAufgeben();
      einsatz.quitArm = einsatz.batch;
      ui()
    },
    cls: 'yel wide',
    note: sofortEnde ? 'Bericht' : rueckfrageAktiv ? 'Nochmal tippen' : werDrin
  });

  return knoepfe
}
