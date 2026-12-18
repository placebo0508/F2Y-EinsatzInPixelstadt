/* =====================================================================
   F2Y – Feuer in Pixelstadt · brandverlauf.js
   ---------------------------------------------------------------------
   Bonus „Brandverlauf“: ein Brand ohne Feuerwehr zum Beobachten und
   Ausprobieren. Das Haus ist leer (keine Personen, keine Katze) und
   vollständig sichtbar. Es gelten dieselben Regeln wie im Einsatz auf
   Schwer (world() in regeln.js), nur ohne Trupp, Punkte und Leben.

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
  pause: false,
  tm: null,
  still: 0
};

// Ausrüstung für makeMission: nur der Lüfter wird gebraucht
const SIMKIT = {
  schlauch: 1,
  halligan: 0,
  vorhang: 0,
  wbk: 0,
  lampe: 0,
  haube: 0,
  tuch: 0,
  leine: 0,
  luefter: 1,
  rtrupp: 0
};

// Brandverlauf starten: neues Haus, Feuer in einem zufälligen Raum, keine Lebewesen
function startSim() {
  ac();
  clearTimeout(SIM.tm);
  S.watch = false;
  S.sim = true;
  useLevel(SIM.lvl || LEVEL.key);
  const m = makeMission(SIMKIT);
  m.persons = [];
  m.fol = [];
  m.cat = null;
  m.hose = [];
  m.nozzle = false;
  m.noz = -1;
  m.tf = m.tm = id(C - 1, R - 1);
  m.bat = 999;
  m.msgs = [];
  m.log = [`Runde 1: Brandausbruch ${RIN[m.fireRoom]}`];
  m.first = {};
  simNote(m);
  S.m = m;
  SIM.pause = false;
  SIM.still = 0;
  radioShow = true;
  say('sim', `Brand ${RIN[m.fireRoom]}. Keine Feuerwehr vor Ort – beobachte, wie sich Feuer und Rauch ausbreiten. Tippe Türen und Fenster an, um sie zu öffnen oder zu schließen.`);
  show('game')
}

// Merkt sich, wann ein Raum zum ersten Mal verraucht war bzw. brannte (für das Protokoll)
function simNote(m) {
  for (const r in RN) {
    if (!m.first['s' + r] && ROOMT[r].some(i => m.smoke[i] >= 2)) {
      m.first['s' + r] = 1;
      if (r !== m.fireRoom) m.log.push(`Runde ${m.round}: ${RN[r]} dicht verraucht`)
    }
    if (!m.first['f' + r] && ROOMT[r].some(i => m.fire[i])) {
      m.first['f' + r] = 1;
      if (r !== m.fireRoom) m.log.push(`Runde ${m.round}: Feuer jetzt auch ${RIN[r]}`)
    }
  }
}

// Taktgeber: eine Runde je nach Tempo alle 1,4 / 0,7 / 0,35 Sekunden
function simLoop() {
  clearTimeout(SIM.tm);
  if (S.scr !== 'game' || !S.sim) return;
  SIM.tm = setTimeout(() => {
    try {
      if (!SIM.pause) simTick()
    } catch (e) {
      console.error(e)
    }
    simLoop()
  }, Math.round(1400 / SIM.spd))
}

// Eine Runde weiterrechnen; endet, wenn sich das Feuer 8 Runden lang nicht mehr ausbreitet
function simTick() {
  const m = S.m;
  if (!m || m.over) return;
  m.batch = (m.batch | 0) + 1;
  const before = m.fire.filter(Boolean).length;
  world(false);
  m.round++;
  simNote(m);
  rollCheck();
  const now = m.fire.filter(Boolean).length;
  SIM.still = now === before ? SIM.still + 1 : 0;
  if (SIM.still >= 8 || m.round >= 99) {
    m.over = true;
    SIM.pause = true;
    wLbl();
    m.log.push(`Runde ${m.round}: Das Feuer breitet sich nicht weiter aus.`);
    say('sim', 'Der Brand hat alles Erreichbare erfasst. Unten in der Liste steht der Verlauf. „Neues Feuer“ startet einen neuen Brand.')
  }
  calcVis();
  ui();
  draw()
}

// Nach einer Handlung im Brandverlauf: Sicht, Rollover, Anzeige
function simAfter() {
  calcVis();
  rollCheck();
  ui();
  draw()
}

// Tür im Brandverlauf öffnen; ist der heißere Raum dahinter ungekühlt über der Schwelle → Rauchgasexplosion (wie im Einsatz)
function simOpenDoor(s) {
  const m = S.m,
    d = m.doors[s];
  const hot = MAP[s].sides.map(i => MAP[i].room).filter(Boolean).sort((a, b) => m.heat[b] - m.heat[a])[0];
  d.st = 'open';
  d.known = 1;
  bump();
  if (hot && m.heat[hot] >= thr().bd && !m.cool[hot]) backdraft(hot, s);
  simAfter()
}

// Handlungen für die angetippte Kachel im Brandverlauf (Türen und Fenster)
function simOptions() {
  const m = S.m,
    s = m.sel,
    o = [];
  if (s < 0) return o;
  const q = MAP[s],
    go = (l, fn) => o.push({
      l,
      ap: 0,
      go: true,
      note: 'sofort',
      fn
    });
  if (q.t === 'door' && !q.haus) {
    const d = m.doors[s];
    if (d.st === 'closed' || d.st === 'locked') go('Tür öffnen', () => simOpenDoor(s));
    if (d.st === 'open') {
      if (m.fire[s]) o.push(A('Tür schließen', 0, 1, () => {}, 'In der Tür brennt es'));
      else go('Tür schließen', () => {
        d.st = 'closed';
        d.v = false;
        bump();
        simAfter()
      })
    }
  }
  if (q.t === 'win' && m.wins[s] !== 'geplatzt') {
    const open = m.wins[s] === 'offen';
    go(open ? 'Fenster schließen' : 'Fenster öffnen', () => {
      m.wins[s] = open ? 'zu' : 'offen';
      bump();
      simAfter()
    })
  }
  return o
}

// Knöpfe, die im Brandverlauf immer da sind
function simGlobals() {
  const m = S.m,
    o = [],
    go = (l, note, fn, cls) => o.push({
      l,
      ap: 0,
      go: true,
      note,
      fn,
      cls
    });
  go(m.fan ? 'Lüfter aus' : 'Lüfter starten', 'an der Haustür', () => {
    m.fan ? fanOff() : fanOn();
    simAfter()
  });
  go(m.wbk ? 'Wärmebild aus' : 'Wärmebild an', 'Ansicht', () => {
    m.wbk = !m.wbk;
    simAfter()
  });
  if (!m.over) go('+1 Runde', 'vorspulen', () => simTick());
  go('Neues Feuer', 'neuer Brand', () => startSim(), 'pri');
  return o
}

// Wortbalken für die Hitze eines Raums (12 Kästchen, ab Rollover-Grenze orange, ab Flashover rot)
function heatBar(h) {
  const fo = thr().fo;
  let s = '';
  for (let k = 1; k <= 12; k++) s += `<i class="${k<=h?(k>=fo?'hr':k>=ROLL?'ho':'hy'):''}"></i>`;
  return `<span class="hbar">${s}</span>`
}

// Infobereich im Brandverlauf: angetippte Kachel, Raumliste, Hinweis und Protokoll
function simInfo() {
  const m = S.m;
  const sel = m.sel >= 0 ? `<p>${infoTxt()}</p>` : '<p><b>Tippe eine Tür oder ein Fenster an.</b></p>';
  const rows = Object.keys(RN).map(r => {
    const mx = Math.max(...ROOMT[r].map(i => m.smoke[i])),
      fire = ROOMT[r].some(i => m.fire[i]),
      st = m.fo[r] ? '<b class="hr-t">Flashover</b>' : rollover(r) ? '<b class="ho-t">Rollover</b>' : fire ? '<b class="ho-t">brennt</b>' : '';
    return `<tr><td>${RN[r]}</td><td>${heatBar(Math.round(m.heat[r]))}</td><td>${['–','leicht','dicht','sehr dicht'][mx]}</td><td>${closedRoom(r)?'geschlossen':'belüftet'}</td><td>${st}</td></tr>`
  }).join('');
  return `${sel}<table class="simt"><tr><th>Raum</th><th>Hitze</th><th>Rauch</th><th>Luft</th><th></th></tr>${rows}</table>` +
    `<p class="simh">Vereinfachtes Modell – zeigt Zusammenhänge, keine echten Zeiten. Rauchgasexplosion beim Öffnen eines geschlossenen Raums ab Hitze ${thr().bd}, Rollover ab ${ROLL}, Flashover in belüfteten Brandräumen ab ${thr().fo}.</p>` +
    `<details class="simlog"${m.over?' open':''}><summary>Verlauf (${m.log.length})</summary>${m.log.map(x=>`<p>${x}</p>`).join('')}</details>`
}
