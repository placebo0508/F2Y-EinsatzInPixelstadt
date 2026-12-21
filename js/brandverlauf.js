/* =====================================================================
   F2Y – Feuer in Pixelstadt · brandverlauf.js
   ---------------------------------------------------------------------
   Bonus „Brandverlauf“: ein Brand ohne Feuerwehr zum Beobachten und
   Ausprobieren. Das Haus ist leer (keine Personen, keine Katze) und
   vollständig sichtbar. Es gelten dieselben Regeln wie im Einsatz auf
   Schwer (weltRunde() in regeln.js), nur ohne Trupp, Punkte und Laufbahn.

   Der Verlauf beginnt in Pause und ohne Feuer: Man tippt ein Feld an und
   legt dort das Feuer (oder lässt den Brandort zufällig wählen). Danach
   läuft er mit „Play“ oder Runde für Runde mit „+1 Runde“.

   Man kann:
   - Türen öffnen und schließen (heiß öffnen → Rauchgasexplosion)
   - Fenster öffnen und schließen
   - den Überdrucklüfter an der Haustür ein- und ausschalten
   - das Wärmebild einschalten, Tempo wählen, pausieren, einzeln vorspulen

   Die Raumliste zeigt je Raum Hitze, Rauch und ob er geschlossen oder
   belüftet ist. Am Ende steht ein kurzes Protokoll des Verlaufs.
   ===================================================================== */

// Zustand des Brandverlaufs: Tempo, Pause, Zeitgeber, Runden ohne neue Ausbreitung
let SIM = {
  spd: 1,
  pause: true,
  // wahl: der Brandort ist noch nicht gewählt
  wahl: false,
  tm: null,
  still: 0
};

// Ausrüstung für makeMission: nur der Lüfter wird gebraucht
const SIM_KIT = {
  schlauch: 1,
  halligan: 0,
  vorhang: 0,
  wbk: 0,
  lampe: 0,
  haube: 0,
  tuch: 0,
  leine: 0,
  loescher: 0,
  luefter: 1,
  rtrupp: 0
};

// Startet einen neuen Brandverlauf: neues Haus ohne Feuer und ohne Lebewesen, in Pause; der Brandort wird danach gewählt.
// Baut einen Einsatz mit makeMission, räumt Personen, Katze und Schlauch weg, parkt den Trupp in der Ecke und zeigt das Spielfeld.
function startSim() {
  audioKontext();
  clearTimeout(SIM.tm);
  ZUSTAND.watch = false;
  ZUSTAND.sim = true;
  useLevel(SIM.lvl || LEVEL.key);

  const einsatz = makeMission(SIM_KIT);
  einsatz.persons = [];
  einsatz.fol = [];
  einsatz.cat = null;
  einsatz.hose = [];
  einsatz.nozzle = false;
  einsatz.noz = -1;
  einsatz.tf = einsatz.tm = kachelNr(SPALTEN - 1, REIHEN - 1);
  einsatz.bat = 999;
  einsatz.msgs = [];
  // Den zufälligen Brandort von makeMission merken, dann das Feuer wieder löschen: der Brandort wird gewählt
  einsatz.zufallsBrand = {
    raum: einsatz.fireRoom,
    kacheln: einsatz.fire.map((feuer, kachel) => feuer ? kachel : -1).filter(kachel => kachel >= 0)
  };
  einsatz.fire.fill(0);
  einsatz.expo.fill(0);
  einsatz.fireRoom = '';
  einsatz.log = [];
  einsatz.first = {};

  ZUSTAND.m = einsatz;
  SIM.pause = true;
  SIM.wahl = true;
  SIM.still = 0;
  funkSichtbar = true;
  say('sim', 'Tippe ein Feld an, um dort das Feuer zu legen – oder „Zufälliger Brandort“. Türen, Fenster und Lüfter kannst du vorher schon einstellen.');
  show('game');
  zuschauKnoepfeBeschriften()
}

// Legt im Brandverlauf das Feuer auf die angegebenen Kacheln; der Raum gilt als Brandraum. Der Verlauf bleibt in Pause.
function simFeuerLegen(kacheln, raum) {
  const einsatz = ZUSTAND.m;
  kacheln.forEach(kachel => einsatz.fire[kachel] = 1);
  einsatz.fireRoom = raum;
  einsatz.log = [`Runde ${einsatz.round}: Brandausbruch ${RAUM_NAME_IN[raum]}`];
  einsatz.first = {};
  simErstesNotieren(einsatz);
  SIM.wahl = false;
  einsatz.sel = -1;
  neuZeichnen();
  say('sim', `Brand ${RAUM_NAME_IN[raum]}. Keine Feuerwehr vor Ort. „Play“ lässt den Brand laufen, „+1 Runde“ geht Runde für Runde. Türen und Fenster kannst du jederzeit öffnen oder schließen.`);
  simAfter()
}

// Merkt sich, wann ein Raum zum ersten Mal dicht verraucht war bzw. brannte (für das Protokoll).
// Prüft je Raum Rauch und Feuer, markiert das erste Mal in einsatz.first und schreibt eine Protokollzeile.
function simErstesNotieren(einsatz) {
  for (const raum in RAUM_NAME) {
    if (!einsatz.first['s' + raum] && RAUM_KACHELN[raum].some(kachel => einsatz.smoke[kachel] >= 2)) {
      einsatz.first['s' + raum] = 1;
      if (raum !== einsatz.fireRoom) einsatz.log.push(`Runde ${einsatz.round}: ${RAUM_NAME[raum]} dicht verraucht`)
    }

    if (!einsatz.first['f' + raum] && RAUM_KACHELN[raum].some(kachel => einsatz.fire[kachel])) {
      einsatz.first['f' + raum] = 1;
      if (raum !== einsatz.fireRoom) einsatz.log.push(`Runde ${einsatz.round}: Feuer jetzt auch ${RAUM_NAME_IN[raum]}`)
    }
  }
}

// Taktgeber des Brandverlaufs: rechnet je nach Tempo alle 1,4 / 0,7 / 0,35 Sekunden eine Runde.
// Plant sich per setTimeout immer wieder selbst ein, solange das Spielfeld im Brandverlauf offen ist; Fehler werden nur protokolliert.
function simLoop() {
  clearTimeout(SIM.tm);
  if (ZUSTAND.scr !== 'game' || !ZUSTAND.sim) return;

  SIM.tm = setTimeout(() => {
    try {
      if (!SIM.pause) simTick()
    } catch (fehler) {
      console.error(fehler)
    }
    simLoop()
  }, Math.round(1400 / SIM.spd))
}

// Rechnet im Brandverlauf eine Runde weiter; endet, wenn sich das Feuer 8 Runden lang nicht mehr ausbreitet.
// Ruft weltRunde() auf, vergleicht die Zahl brennender Kacheln mit vorher und aktualisiert danach Sicht und Anzeige.
function simTick() {
  const einsatz = ZUSTAND.m;
  if (!einsatz || einsatz.over || SIM.wahl) return;

  einsatz.batch = (einsatz.batch | 0) + 1;
  const feuerVorher = einsatz.fire.filter(Boolean).length;
  weltRunde(false);
  einsatz.round++;
  simErstesNotieren(einsatz);
  rollCheck();

  const feuerJetzt = einsatz.fire.filter(Boolean).length;
  SIM.still = feuerJetzt === feuerVorher ? SIM.still + 1 : 0;
  if (SIM.still >= 8 || einsatz.round >= 99) {
    einsatz.over = true;
    SIM.pause = true;
    zuschauKnoepfeBeschriften();
    einsatz.log.push(`Runde ${einsatz.round}: Das Feuer breitet sich nicht weiter aus.`);
    say('sim', 'Der Brand hat alles Erreichbare erfasst. Unten in der Liste steht der Verlauf. „Neues Feuer“ startet einen neuen Brand.')
  }

  calcVis();
  ui();
  draw()
}

// Bringt nach einer Handlung im Brandverlauf alles auf den neuen Stand.
// Berechnet Sicht und Rollover neu und zeichnet Bedienfeld und Spielfeld.
function simAfter() {
  calcVis();
  rollCheck();
  ui();
  draw()
}

// Öffnet im Brandverlauf eine Tür; ist der heißere Raum dahinter ungekühlt über der Schwelle, folgt eine Rauchgasexplosion (wie im Einsatz).
// Ermittelt den heißeren der beiden Türräume, setzt die Tür auf offen und löst ggf. backdraft aus.
function simOpenDoor(tuerKachel) {
  const einsatz = ZUSTAND.m,
    tuer = einsatz.doors[tuerKachel];
  const heisserRaum = MAP[tuerKachel].sides.map(seite => MAP[seite].room).filter(Boolean).sort((a, b) => einsatz.heat[b] - einsatz.heat[a])[0];

  tuer.st = 'open';
  tuer.known = 1;
  neuZeichnen();

  if (heisserRaum && einsatz.heat[heisserRaum] >= einsatzSchwellen().bd && !einsatz.cool[heisserRaum]) backdraft(heisserRaum, tuerKachel);
  simAfter()
}

// Liefert die Knöpfe für die angetippte Kachel im Brandverlauf (Türen und Fenster).
// Baut je nach Tür- bzw. Fensterzustand Einträge zum Öffnen oder Schließen.
function simOptions() {
  const einsatz = ZUSTAND.m,
    auswahl = einsatz.sel,
    optionen = [];
  if (auswahl < 0) return optionen;

  const feld = MAP[auswahl],
    knopf = (label, aktion) => optionen.push({
      l: label,
      ap: 0,
      go: true,
      note: 'sofort',
      fn: aktion
    });

  // Brandort wählen: jedes Bodenfeld im Haus (auch mit Möbeln)
  if (SIM.wahl && feld.t === 'floor' && feld.room) knopf('Feuer hier legen', () => simFeuerLegen([auswahl], feld.room));

  if (feld.t === 'door' && !feld.haus) {
    const tuer = einsatz.doors[auswahl];
    if (tuer.st === 'closed' || tuer.st === 'locked') knopf('Tür öffnen', () => simOpenDoor(auswahl));
    if (tuer.st === 'open') {
      if (einsatz.fire[auswahl]) optionen.push(aktionsKnopf('Tür schließen', 0, 1, () => {}, 'In der Tür brennt es'));
      else knopf('Tür schließen', () => {
        tuer.st = 'closed';
        tuer.v = false;
        neuZeichnen();
        simAfter()
      })
    }
  }

  if (feld.t === 'win' && einsatz.wins[auswahl] !== 'geplatzt') {
    const offen = einsatz.wins[auswahl] === 'offen';
    knopf(offen ? 'Fenster schließen' : 'Fenster öffnen', () => {
      einsatz.wins[auswahl] = offen ? 'zu' : 'offen';
      neuZeichnen();
      simAfter()
    })
  }

  return optionen
}

// Liefert die Knöpfe, die im Brandverlauf immer da sind (Lüfter, Wärmebild, Vorspulen, neues Feuer).
// Legt sie über knopf mit Beschriftung, Hinweis, Aktion und CSS-Klasse an; Vorspulen nur, solange der Brand läuft.
function simGlobals() {
  const einsatz = ZUSTAND.m,
    optionen = [],
    knopf = (label, hinweis, aktion, klasse) => optionen.push({
      l: label,
      ap: 0,
      go: true,
      note: hinweis,
      fn: aktion,
      cls: klasse
    });

  knopf(einsatz.fan ? 'Lüfter aus' : 'Lüfter starten', 'an der Haustür', () => {
    einsatz.fan ? fanOff() : fanOn();
    simAfter()
  });
  knopf(einsatz.wbk ? 'Wärmebild aus' : 'Wärmebild an', 'Ansicht', () => {
    einsatz.wbk = !einsatz.wbk;
    simAfter()
  });
  if (SIM.wahl) knopf('Zufälliger Brandort', 'wie im Einsatz', () => simFeuerLegen(einsatz.zufallsBrand.kacheln, einsatz.zufallsBrand.raum), 'pri');
  else if (!einsatz.over) knopf('+1 Runde', 'vorspulen', () => simTick());
  knopf('Neues Feuer', 'neuer Brand', () => startSim(), 'pri');

  return optionen
}

// Erzeugt den Balken für die Hitze eines Raums (12 Kästchen, ab Rollover-Grenze orange, ab Flashover rot).
// Hängt je Hitzestufe ein Kästchen mit passender CSS-Klasse an und verpackt alles in ein span.
function heatBar(hitze) {
  const flashoverAb = einsatzSchwellen().fo;
  let html = '';

  for (let stufe = 1; stufe <= 12; stufe++) html += `<i class="${stufe<=hitze?(stufe>=flashoverAb?'hr':stufe>=ROLLOVER_HITZE?'ho':'hy'):''}"></i>`;

  return `<span class="hbar">${html}</span>`
}

// Erzeugt den Infobereich im Brandverlauf: angetippte Kachel, Raumliste, Hinweis und Protokoll.
// Baut das HTML aus Infotext, einer Tabellenzeile je Raum (Hitze, Rauch, Luft, Zustand) und dem aufklappbaren Verlauf.
function simInfo() {
  const einsatz = ZUSTAND.m;
  const auswahl = einsatz.sel >= 0 ? `<p>${infoZeileText()}</p>` : SIM.wahl ? '<p><b>Tippe ein Feld an, um dort das Feuer zu legen.</b></p>' : '<p><b>Tippe eine Tür oder ein Fenster an.</b></p>';

  const zeilen = Object.keys(RAUM_NAME).map(raum => {
    const rauchMax = Math.max(...RAUM_KACHELN[raum].map(kachel => einsatz.smoke[kachel])),
      brennt = RAUM_KACHELN[raum].some(kachel => einsatz.fire[kachel]),
      zustand = einsatz.fo[raum] ? '<b class="hr-t">Flashover</b>' : rollover(raum) ? '<b class="ho-t">Rollover</b>' : brennt ? '<b class="ho-t">brennt</b>' : '';

    return `<tr><td>${RAUM_NAME[raum]}</td><td>${heatBar(Math.round(einsatz.heat[raum]))}</td><td>${['–','leicht','dicht','sehr dicht'][rauchMax]}</td><td>${closedRoom(raum)?'geschlossen':'belüftet'}</td><td>${zustand}</td></tr>`
  }).join('');

  return `${auswahl}<table class="simt"><tr><th>Raum</th><th>Hitze</th><th>Rauch</th><th>Luft</th><th></th></tr>${zeilen}</table>` +
    `<p class="simh">Vereinfachtes Modell – zeigt Zusammenhänge, keine echten Zeiten. Rauchgasexplosion beim Öffnen eines geschlossenen Raums ab Hitze ${einsatzSchwellen().bd}, Rollover ab ${ROLLOVER_HITZE}, Flashover in belüfteten Brandräumen ab ${einsatzSchwellen().fo}.</p>` +
    `<details class="simlog"${einsatz.over?' open':''}><summary>Verlauf (${einsatz.log.length})</summary>${einsatz.log.map(eintrag=>`<p>${eintrag}</p>`).join('')}</details>`
}
