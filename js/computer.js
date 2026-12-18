/* =====================================================================
   F2Y – Feuer in Pixelstadt · computer.js
   ---------------------------------------------------------------------
   Zuschauen-Modus: ein Computer-Trupp spielt einen Einsatz auf Mittel.

   botStep() entscheidet in jedem Schritt nach Vorrang:
   Luft knapp → raus; Person tragen/führen → raus; Feuer in Reichweite → löschen;
   Türen prüfen und öffnen; Räume absuchen; rufen; Katze; am Ende abmelden.
   Er benutzt dieselben Handlungen wie ein Spieler (über bDo und bGo).
   ===================================================================== */
/* ---------- Zuschauen: Computer-Trupp ---------- */
// Ausrüstung des Computer-Trupps (genau 32 kg)
const BOTKIT = {
  schlauch: 3,
  halligan: 1,
  vorhang: 0,
  wbk: 1,
  lampe: 0,
  haube: 3,
  tuch: 0,
  leine: 0,
  luefter: 1,
  rtrupp: 0
};

// Zustand: Tempo, Pause, Zeitgeber und sein aktueller Gedanke (wird angezeigt)
let BOT = {
  spd: 1,
  pause: false,
  tm: null,
  say: ''
};

// Zuschauen starten: neuer Einsatz mit BOTKIT, der Pager nimmt nach kurzer Zeit selbst an
function startWatch() {
  ac();
  S.watch = true;
  S.sim = false;
  BOT.pause = false;
  BOT.say = '';
  BOT.init = 0;
  BOT.ret = 0;
  nextLevel(true);
  S.m = makeMission(BOTKIT);
  S.m.kit = {
    ...BOTKIT
  };
  S.m.maxHose = BOTKIT.schlauch * 15;
  S.m.msgs = [];
  radioShow = true;
  S.m.lage.forEach(([t, x]) => say(t, x));
  openPager('alarm', () => show('game'))
}

// Taktgeber: führt in Abständen (je nach Tempo) den nächsten Schritt aus
function botLoop() {
  clearTimeout(BOT.tm);
  if (S.scr !== 'game' || !S.watch) return;
  BOT.tm = setTimeout(() => {
    try {
      if (!BOT.pause) botStep()
    } catch (e) {
      console.error(e)
    }
    botLoop()
  }, Math.round(650 / BOT.spd))
}

// Handlung mit dem Text label an Kachel sel ausführen, falls angeboten; why = angezeigter Gedanke
function bDo(sel, label, why) {
  const m = S.m;
  m.sel = sel;
  preview();
  const all = (sel >= 0 ? options() : []).concat(globals());
  const o = all.find(x => x.l.startsWith(label));
  if (!o) return 0;
  if (o.dis) return o.dis === 'Zu wenig AP' ? 2 : 0;
  BOT.say = why || label;
  radioShow = true;
  act(o);
  return 1
}

// Zu einer der Kacheln in goal gehen
function bGo(goal, why) {
  const m = S.m,
    set = new Set([...goal].filter(canWalk));
  if (set.has(m.tf) || !set.size) return 0;
  const r = dijkstra(m.tf, u => set.has(u));
  if (!r) return 0;
  const sim = simulate(r.path);
  if (sim.k < 1) return sim.why && sim.why.startsWith('Nicht genug AP') ? 2 : 0;
  BOT.say = why;
  m.sel = -1;
  m.prev = null;
  doMove(r.path.slice(0, sim.k));
  return 1
}

// Entscheidung für den nächsten Schritt (Vorrang siehe Kopf der Datei)
function botStep() {
  const m = S.m;
  if (!m || m.over || busy || S.scr !== 'game') return;
  {
    const need = !isOut(m.tf) && nb4(m.tf).concat(m.tf).some(n => m.smoke[n] >= 2);
    if (m.kit.wbk && m.bat > 0 && m.wbk !== need) m.wbk = need
  }
  const out = isOut(m.tf),
    fireLeft = m.fire.some(Boolean),
    persLeft = m.persons.some(p => p.st !== 'out'),
    done = !fireLeft && !persLeft,
    low = !out && (BOT.ret || m.air <= 2 * exitBar() + 45 || (BOT.idle | 0) >= 3);
  if (low) BOT.ret = 1;
  if (out) BOT.ret = 0;
  const run = x => {
    if (x === 2) {
      BOT.say = 'Runde beenden';
      endRound();
      return true
    }
    if (x === 1) BOT.idle = 0;
    return x === 1
  };
  if (m.round === 1 && !BOT.init) {
    BOT.init = 1;
    BOT.idle = 0;
    BOT.call = null
  }
  const near = i => nb4(m.tf).includes(i);
  if (m.round > 70) {
    endMission();
    return
  }
  if (out && !done && m.air < 120 && !m.t2 && m.round > 1 && m.carry < 0 && !m.fol.length) {
    if (run(bDo(-1, 'Truppwechsel', 'Truppwechsel: frische Flaschen'))) return
  }
  if (out && (done || m.air < 120 || (BOT.idle | 0) >= 3) && m.carry < 0 && !m.fol.length) {
    BOT.say = 'Einsatz beenden';
    endMission();
    return
  }
  if (!out && (m.carry >= 0 || m.fol.length || low || done)) {
    const outs = [];
    for (let i = 0; i < N; i++)
      if (isOut(i)) outs.push(i);
    if (run(bGo(outs, m.carry >= 0 || m.fol.length ? 'bringt die Person nach draußen' : low ? 'Rückzug: die Luft wird knapp' : 'Auftrag erledigt, raus'))) return;
    endRound();
    return
  }
  // Eingeschlossen ohne Strahlrohr: Mayday absetzen und warten
  if (!out && !m.nozzle && trapped()) {
    if (!m.may && run(bDo(-1, 'Funk: Mayday', 'eingeschlossen – setzt Mayday ab'))) return;
    endRound();
    return
  }
  if (!m.nozzle && m.carry < 0 && m.noz >= 0) {
    if (m.tf === m.noz || near(m.noz)) {
      if (run(bDo(-1, 'Strahlrohr aufnehmen'))) return
    } else if (run(bGo([m.noz, ...nb4(m.noz)], 'holt das Strahlrohr'))) return
  }
  const vf = [];
  for (let i = 0; i < N; i++)
    if (m.fire[i] && m.vis[i]) vf.push(i);
  vf.sort((a, b) => md(a, m.tf) - md(b, m.tf));
  // Heiße Gasflasche zuerst kühlen
  for (const n of GAS) {
    const G0 = m.gas && m.gas[n],
      t = furnTile(n);
    if (!G0 || G0.st !== 'ok' || G0.h < 1 || !m.vis[t] || !m.nozzle) continue;
    if (near(t)) {
      if (run(bDo(t, 'Gasflasche kühlen', 'kühlt die Gasflasche'))) return
    } else if (run(bGo(nb4(t), 'geht zur heißen Gasflasche'))) return
  }
  for (const f of vf)
    if (m.nozzle && reach(f)) {
      if (run(bDo(f, 'Sprühstrahl:', 'löscht mit dem Sprühstrahl'))) return
    }
  for (const p of m.persons)
    if (p.st === 'crouch' && (m.vis[p.i] || p.found)) {
      if (near(p.i)) {
        if (run(bDo(p.i, 'Person mitnehmen', 'nimmt die Person mit'))) return
      } else if (run(bGo(nb4(p.i), 'geht zur Person'))) return
    }
  for (const p of m.persons)
    if (p.st === 'lying' && (m.vis[p.i] || p.found)) {
      if (near(p.i)) {
        if (run(bDo(p.i, 'Person aufnehmen', 'nimmt die Person auf'))) return
      } else if (run(bGo(nb4(p.i), 'geht zur Person'))) return
    }
  if (vf.length && m.nozzle) {
    const goal = [];
    for (let i = 0; i < N; i++)
      if (canWalk(i) && vf.some(f => reach(f, i))) goal.push(i);
    if (run(bGo(goal, 'geht zum Feuer vor'))) return
  }
  if (fireLeft && m.nozzle && !vf.length) {
    const fr2 = new Set([m.fireRoom]);
    for (let i = 0; i < N; i++)
      if (m.fire[i] && m.seen[i] && MAP[i].room) fr2.add(MAP[i].room);
    let goal = [];
    for (const r of fr2) goal.push(...ROOMT[r].filter(i => canWalk(i) && !m.vis[i]));
    if (!goal.length)
      for (const r of fr2) goal.push(...ROOMT[r].filter(canWalk));
    if (goal.length && run(bGo(goal, 'geht in den Brandraum vor'))) return
  }
  const c = m.cat;
  if (c && c.st === 'free' && m.vis[c.i]) {
    if (near(c.i)) {
      if (run(bDo(c.i, 'Katze einfangen'))) return
    } else if (run(bGo(nb4(c.i), 'versucht die Katze zu erwischen'))) return
  }
  const unexpl = r => r && (ROOMT[r].some(i => !m.seen[i]) || (r === m.fireRoom && fireLeft) || ROOMT[r].some(i => m.fire[i] && m.seen[i]) || (m.persons.some(p => !p.found) && FURN.some((f, n) => VERSTECK[f[0]] && !m.searched.includes(n) && MAP[furnTile(n)].room === r)));
  const fireFirst = (a, b) => (MAP[b].sides.some(x => MAP[x].room === m.fireRoom) ? 1 : 0) - (MAP[a].sides.some(x => MAP[x].room === m.fireRoom) ? 1 : 0);
  const doors = DOORS.filter(i => {
    const q = MAP[i],
      d = m.doors[i];
    return !q.haus && m.seen[i] && (d.st === 'closed' || d.st === 'locked') && q.sides.some(s => unexpl(MAP[s].room))
  }).sort((a, b) => fireFirst(a, b) || md(a, m.tf) - md(b, m.tf));
  for (const s of doors) {
    const d = m.doors[s];
    if (near(s)) {
      const r = otherRoom(s);
      const lab = !d.chk ? 'Tür prüfen' : d.chk === 'heiß' && !m.cool[r] ? 'Raum durch Türspalt kühlen' : d.st === 'locked' && d.known ? (m.kit.halligan ? 'Aufbrechen mit Halligan' : 'Tür eintreten') : 'Tür öffnen';
      if (run(bDo(s, lab))) return
    } else if (run(bGo(nb4(s), 'geht zur nächsten Tür'))) return
  }
  if (m.persons.some(p => p.st === 'hidden') && BOT.shout !== m.round && m.round % 3 === 1 && !out) {
    BOT.shout = m.round;
    if (run(bDo(-1, 'Rufen', 'ruft nach Vermissten'))) return
  }
  const tgt = m.call && m.call.to >= 0 ? m.call.to : m.tf;
  if (m.call) BOT.call = m.call.to;
  const ref = BOT.call != null ? BOT.call : m.tf;
  if (m.persons.some(p => !p.found)) {
    const fs = FURN.map((f, n) => n).filter(n => VERSTECK[FURN[n][0]] && !m.searched.includes(n) && furnTiles(n).some(i => m.seen[i])).sort((a, b) => md(furnTile(a), ref) - md(furnTile(b), ref));
    for (const n of fs) {
      const ft = furnTiles(n);
      if (ft.some(near)) {
        if (run(bDo(ft.find(near), M[FURN[n][0]].n + ' durchsuchen'))) return
      } else if (run(bGo(ft.flatMap(nb4), 'durchsucht die Verstecke'))) return
    }
  }
  const fr = [];
  for (let i = 0; i < N; i++)
    if (!isOut(i) && canWalk(i) && nb4(i).some(n => !m.seen[n])) fr.push(i);
  if (fr.length && run(bGo(fr, 'erkundet das Haus'))) return;
  if (!fireLeft && m.smoke.some(Boolean)) {
    const open = WINS.some(w => m.wins[w] !== 'zu');
    if (!open) {
      for (const w of WINS) {
        if (winSpots(w).includes(m.tf)) {
          if (run(bDo(w, 'Fenster öffnen', 'öffnet ein Fenster'))) return
        }
      }
      const ws = WINS.flatMap(winSpots);
      if (run(bGo(ws, 'geht zum Fenster'))) return
    } else if (!m.fan && !m.funk) {
      if (run(bDo(-1, 'Funk: Lüfter starten', 'fordert den Lüfter an'))) return
    }
  }
  BOT.idle = (BOT.idle | 0) + 1;
  BOT.say = 'sichert und wartet';
  endRound()
}
