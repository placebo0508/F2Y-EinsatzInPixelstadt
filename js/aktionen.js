/* =====================================================================
   F2Y – Feuer in Pixelstadt · aktionen.js
   ---------------------------------------------------------------------
   Alles, was der Trupp tun kann, und der Ablauf einer Runde.

   - Einzelne Handlungen: rufen, durchsuchen, tragen, führen, Türen,
     löschen, Leine, Lüfter, Katze, zusätzlicher Trupp, Truppwechsel
   - endRound(): Runde beenden, Welt weiterrechnen, Luft prüfen
   - doMove() / autoGo(): Laufen (auch automatisch über mehrere Runden)
   - options() / globals(): welche Knöpfe gerade angeboten werden
   ===================================================================== */
/* ---------- Aktionen ---------- */
// Rufen: wache Personen antworten mit Richtung, das versteckte Kind wimmert, die Katze maunzt
function shout() {
  const m = S.m;
  let any = false;
  const dirT = (a, b) => {
    const dx = tx(b) - tx(a),
      dy = ty(b) - ty(a);
    if (Math.abs(dx) + Math.abs(dy) <= 1) return 'ganz nah';
    const h = dx > 1 ? 'rechts' : dx < -1 ? 'links' : '',
      v = dy > 1 ? 'unten' : dy < -1 ? 'oben' : '';
    return 'von ' + [h, v].filter(Boolean).join(' ')
  };
  for (const p of m.persons)
    if (p.st === 'hidden') {
      const at = furnTile(p.furn);
      say('tf', `„Feuerwehr! Ist hier jemand?“ – Ein Kind weint leise, ungefähr ${dirT(m.tf,at)}.`);
      m.call = {
        to: at,
        r: m.round
      };
      any = true
    }
  for (const p of m.persons)
    if (p.st === 'crouch' && !m.vis[p.i]) {
      // Ansprechbare Erwachsene rufen, in welchem Raum sie sind; Kinder nicht
      const r = MAP[p.i].room;
      if (p.k !== 'child' && r && RIN[r]) say('tf', `„Hilfe! Ich bin ${RIN[r]}!“ – ruft eine Person, ungefähr ${dirT(m.tf,p.i)}.`);
      else say('tf', `„Hilfe! Hier!“ – Eine Person ruft, ungefähr ${dirT(m.tf,p.i)}.`);
      any = true
    }
  if (m.cat && m.cat.st === 'free') {
    say('tf', `Miau! Irgendwo maunzt eine Katze, ungefähr ${dirT(m.tf,m.cat.i)}.`);
    any = true
  }
  if (!any) say('tf', '„Feuerwehr! Ist hier jemand?“ – Keine Antwort.')
}

// Möbelstück n durchsuchen (Versteck des Kindes?)
function search(n) {
  const m = S.m,
    k = FURN[n][0];
  m.searched.push(n);
  const p = m.persons.find(p => p.st === 'hidden' && p.furn === n);
  if (p) {
    const spots = [...new Set(furnTiles(n).flatMap(nb4))].filter(i => canWalk(i) && i !== m.tf && !personAt(i)).sort((a, b) => md(a, m.tf) - md(b, m.tf));
    p.i = spots[0] ?? m.tm;
    p.st = 'follow';
    p.found = true;
    m.fol.push(m.persons.indexOf(p));
    say('tf', `${VERSTECK[k]} kauert ein Kind! Es hält sich am Trupp fest und folgt.`);
    SND.ok()
  } else say('tf', `${VERSTECK[k]}: niemand.`)
}

// Person aufnehmen und tragen; das Strahlrohr wird dafür abgelegt
function pickUp(p) {
  const m = S.m;
  if (m.nozzle) {
    m.nozzle = false;
    m.noz = m.tf;
    say('tf', 'Strahlrohr abgelegt.')
  }
  say('tf', 'Funk an den Fahrzeugführer: „Person gefunden, bringen sie ins Freie.“');
  p.st = 'carried';
  m.carry = m.persons.indexOf(p)
}

// Ansprechbare Person mitnehmen: sie folgt dem Trupp
function lead(p) {
  const m = S.m;
  p.st = 'follow';
  m.fol.push(m.persons.indexOf(p));
  say('tf', '„Wir bringen Sie raus. Halten Sie sich an mir fest!“ Die Person folgt dem Trupp.')
}

// Getragene Person auf Kachel s ablegen
function putDown(s) {
  const m = S.m,
    p = m.persons[m.carry];
  p.i = s;
  p.st = 'lying';
  m.carry = -1
}

// Fluchthaube überziehen: die Person verliert im Rauch kaum noch Zustand
function hood(p) {
  const m = S.m;
  m.hoodUsed++;
  p.hood = true;
  say('tf', 'Fluchthaube sitzt. Jetzt atmet die Person keinen Rauch mehr.')
}

// Tür prüfen (Handrücken oder Wärmebild): kalt, warm oder heiß
function checkDoor(s) {
  const m = S.m,
    r = otherRoom(s),
    h = m.heat[r] || 0,
    res = h >= thr().bd ? 'heiß' : h >= 2 ? 'warm' : 'kalt';
  m.doors[s].chk = res;
  say('tf', `${m.wbk?'Wärmebild':'Handrücken an die Tür'}: Tür ${RZU[r]} ist ${res}.${res==='heiß'?' Gefahr einer Rauchgasexplosion – erst den Raum durch den Türspalt kühlen!':''}`)
}

// Ein Leben verlieren (nicht im Zuschauen-Modus und nicht im Brandverlauf)
function loseLife() {
  const m = S.m;
  if (S.watch || S.sim) return;
  m.lost++;
  STORE.lives = Math.max(0, (STORE.lives ?? 3) - 1);
  saveStore();
  say('warn', STORE.lives ? `Ein Leben verloren – noch ${STORE.lives}.` : 'Das letzte Leben ist verloren!');
  if (!STORE.lives) m.dead = true
}

// Rauchgasexplosion (Backdraft) in Raum r über Tür s: Feuer im Raum und vor der Tür, Trupp wird zurückgeworfen, ein Leben weg
function backdraft(r, s) {
  const m = S.m;
  m.pen.durch++;
  if (m.log) m.log.push(`Runde ${m.round}: Rauchgasexplosion ${RIN[r]}`);
  for (const i of ROOMT[r])
    if (need(i) < 9 && i !== m.tf && i !== m.tm) m.fire[i] = 1;
  m.heat[r] = 5;
  m.smoke[s] = 3;
  MAP[s].sides.forEach(i => {
    if (!isOut(i)) m.smoke[i] = 3
  });
  if (S.sim) {
    if (fireSpace(s)) m.fire[s] = 1;
    const f0 = MAP[s].sides.find(i => MAP[i].room !== r);
    if (f0 != null && fireSpace(f0)) m.fire[f0] = 1;
    bump();
    say('warn', `RAUCHGASEXPLOSION ${RIN[r].toUpperCase()}! Mit dem Öffnen strömt Sauerstoff in die heißen Brandgase – eine Feuerwalze schlägt aus der Tür.`);
    SND.boom();
    flashStage();
    return
  }
  airUse(15);
  const f0 = MAP[s].sides.find(i => MAP[i].room !== r),
    bad = new Set([s, f0, ...ROOMT[r]]),
    seen = new Set([m.tf]),
    q = [
      [m.tf, []]
    ];
  let dest = null;
  for (let h = 0; h < q.length; h++) {
    const [u, p] = q[h];
    if (p.length && !bad.has(u) && cheb(u, s) >= 2 && !personAt(u) && !nb4(u).some(n => m.fire[n] || n === f0)) {
      dest = p;
      break
    }
    for (const n of nb4(u))
      if (!seen.has(n) && walkable(n) && !bad.has(n) && !lyingAt(n)) {
        seen.add(n);
        q.push([n, [...p, n]])
      }
  }
  if (dest) {
    const ap = m.ap,
      air = m.air,
      used = m.used;
    for (const n of dest) stepTo(n);
    m.ap = ap;
    m.air = air;
    m.used = used
  }
  if (fireSpace(s)) m.fire[s] = 1;
  if (dest && f0 != null && fireSpace(f0) && f0 !== m.tf && f0 !== m.tm) m.fire[f0] = 1;
  bump();
  say('warn', 'RAUCHGASEXPLOSION! Eine Feuerwalze schlägt aus der Tür und wirft den Trupp zurück (−15 bar).');
  say('zf', 'Zugführer an alle: Rauchgasexplosion im Gebäude! Sicherheitstrupp bereithalten, Lage wird neu beurteilt.');
  SND.boom();
  flashStage();
  loseLife();
  if (m.dead) endMission()
}

// Spielfeld kurz aufblitzen lassen (Explosion, Flashover)
function flashStage() {
  const st = $('stage');
  st.classList.remove('flash');
  void st.offsetWidth;
  st.classList.add('flash')
}

/** Flashover in Raum r: alles Brennbare im Raum zündet gleichzeitig.
 *  Steht der Trupp im Raum oder in einer seiner Türen, kostet das ein Leben,
 *  und er wird wie bei der Rauchgasexplosion aus dem Raum gedrängt. */
function flashoverRoom(r, silent) {
  const m = S.m;
  m.fo[r] = 1;
  const inRoom = i => MAP[i].room === r || (MAP[i].t === 'door' && MAP[i].sides && MAP[i].sides.some(x => MAP[x].room === r));
  const hurt = !silent && !S.sim && (inRoom(m.tf) || inRoom(m.tm));
  // Erst weicht der Trupp automatisch höchstens 2 Felder zurück (alle AP weg), dann zündet der Raum.
  // Steht danach noch jemand vom Trupp im Raum, steht er im Feuer: das kostet ein Leben.
  if (hurt) {
    const out = (bfs(m.tf, u => !inRoom(u) && walkable(u) && !lyingAt(u), u => walkable(u) && !lyingAt(u)) || []).slice(0, 2);
    if (out.length) {
      const ap = m.ap,
        air = m.air,
        used = m.used;
      for (const n of out) stepTo(n);
      m.air = air;
      m.used = used
    }
    m.ap = 0
  }
  for (const i of ROOMT[r])
    if (need(i) < 9 && !m.burnt[i] && i !== m.tf && i !== m.tm) m.fire[i] = 1;
  // Flammen schlagen durch offene Türen 1–2 Felder hinaus
  for (const d of RDOORS[r]) {
    if (MAP[d].haus || !doorOpen(d)) continue;
    const ins = MAP[d].sides.find(s => MAP[s].room === r),
      out = MAP[d].sides.find(s => s !== ins);
    const far = out + (out - ins) / 2; // ins, Tür, out und far liegen auf einer Linie
    for (const t of [d, out, far])
      if (t != null && fireSpace(t) && !m.burnt[t] && t !== m.tf && t !== m.tm && !isOut(t)) m.fire[t] = 1
  }
  bump();
  if (m.log) m.log.push(`Runde ${m.round + 1}: Flashover ${RIN[r]}`);
  if (silent) return;
  SND.boom();
  flashStage();
  if (S.sim) {
    say('warn', `FLASHOVER ${RIN[r].toUpperCase()}! Die Hitze hat alles Brennbare im Raum gleichzeitig entzündet.`);
    return
  }
  if (hurt) {
    m.pen.fo = (m.pen.fo | 0) + 1;
    say('zf', 'Zugführer an alle: Flashover im Gebäude! Sicherheitstrupp bereithalten.');
    // wer noch im Raum steht (nicht nur auf der Türschwelle), steht im Feuer
    const inFire = i => MAP[i].room === r;
    if (inFire(m.tf) || inFire(m.tm)) {
      [m.tf, m.tm].forEach(i => { if (inFire(i) && fireSpace(i)) m.fire[i] = 1 });
      say('warn', `FLASHOVER ${RIN[r].toUpperCase()}! Der Trupp konnte nicht weit genug zurückweichen und steht im Feuer!`);
      loseLife();
      if (m.dead) endMission()
    } else say('warn', `FLASHOVER ${RIN[r].toUpperCase()}! Der Trupp weicht im letzten Moment 2 Felder zurück – alle Kraft dieser Runde ist verbraucht.`)
  } else say('ff', `Flashover ${RIN[r]}! Der Raum brennt jetzt vollständig.`)
}

/** Rollover prüfen: Flammen in der Rauchschicht eines belüfteten Brandraums ab Hitze ROLL.
 *  Auf Leicht und Mittel meldet der Truppmann es einmal je Raum, sobald der Trupp den Raum sieht. */
function rollCheck() {
  const m = S.m;
  for (const r in RN) {
    if (!rollover(r) || m.rollSaid[r]) continue;
    if (S.sim) {
      m.rollSaid[r] = 1;
      if (m.log) m.log.push(`Runde ${m.round}: Rollover ${RIN[r]}`);
      say('warn', `Rollover ${RIN[r]}: Flammen züngeln durch die Rauchschicht – ein Flashover steht bevor.`);
      continue
    }
    // Der Truppmann warnt erst eine Runde vor dem frühesten Flashover (Rollover ist dann 2 Runden sichtbar)
    if (!thr().warn || !ROOMT[r].some(i => m.vis[i]) || m.rollAt[r] == null || m.tick - m.rollAt[r] < 2) continue;
    m.rollSaid[r] = 1;
    say('tm', `„Flammen in der Rauchschicht ${RIN[r]} – da kann's gleich durchzünden!“`)
  }
}

// Beim Öffnen einer Tür: beide Seiten als gesehen markieren
function markOpen(s) {
  const m = S.m,
    q = MAP[s];
  if (!q.sides) return;
  const [a, b] = q.sides;
  for (const [p, t] of [
      [a, b],
      [b, a]
    ]) {
    if (isOut(p) || isOut(t)) continue;
    const r = MAP[t].room;
    if (!r || r === m.fireRoom || m.opened[r] || MAP[p].room === r) continue;
    if (m.smoke[p] > 0 && ROOMT[r].every(i => !m.smoke[i])) m.opened[r] = 1
  }
}

// Tür öffnen. Abgeschlossen: Hinweis auf Halligan oder Eintreten. Heiß und ungekühlt: Rauchgasexplosion.
function openDoor(s) {
  const m = S.m,
    d = m.doors[s];
  if (d.st === 'locked') {
    d.known = 1;
    say('tf', m.kit.halligan ? 'Abgeschlossen! Das Halligan-Tool hilft.' : 'Abgeschlossen! Ohne Halligan-Tool bleibt nur Eintreten (4 AP).');
    return
  }
  const r = otherRoom(s);
  markOpen(s);
  d.st = 'open';
  bump();
  if (r && m.heat[r] >= thr().bd && !m.cool[r]) backdraft(r, s)
}

// Tür mit dem Halligan-Tool aufbrechen oder eintreten (kick); die Tür ist danach kaputt
function halligan(s, kick) {
  const m = S.m,
    d = m.doors[s],
    was = d.st === 'locked',
    r = otherRoom(s);
  markOpen(s);
  d.st = 'kaputt';
  bump();
  if (!was) {
    m.pen.halligan++;
    say('tf', 'Krachend auf – dabei war die Tür gar nicht abgeschlossen. Jetzt ist sie kaputt.')
  } else say('tf', kick ? 'Mit voller Wucht eingetreten! Die Tür hängt in Fetzen.' : 'Tür mit dem Halligan aufgebrochen.');
  if (r && m.heat[r] >= thr().bd && !m.cool[r]) backdraft(r, s)
}

// Warum lässt sich die Tür nicht schließen? (kaputt, Schlauch liegt drin, jemand steht drin)
function closeBlock(s) {
  const m = S.m,
    d = m.doors[s];
  if (d.st !== 'open') return 'Tür ist zerstört';
  if (m.hose.includes(s)) return 'Der Schlauch liegt in der Tür';
  if (m.persons.some(p => p.i === s && p.st !== 'out' && p.st !== 'hidden' && p.st !== 'carried') || m.fire[s]) return 'Die Tür ist nicht frei';
  return ''
}

// Sprühstoß in Raum r: kühlt die Rauchgase und senkt die Hitze; atDoor = von außen an die Tür
function spray(r, atDoor, tile) {
  const m = S.m;
  if (!r) return;
  const fire = ROOMT[r].some(i => m.fire[i]),
    h = m.heat[r];
  m.cool[r] = 2;
  m.heat[r] = Math.max(0, h - 3);
  SND.hiss();
  if (!fire && h < 1 && !atDoor) {
    m.pen.wasser++;
    m.puddle = m.puddle || {};
    const t = tile ?? pick(ROOMT[r]);
    [t, ...nb4(t)].forEach((i, k) => {
      if (MAP[i].t === 'floor' && MAP[i].room === r && (k === 0 || rnd() < .45)) m.puddle[i] = 1
    });
    bump();
    say('tf', 'Wasser ohne Feuer und Hitze – das gibt nur Wasserschaden.')
  } else say('tf', 'Wir haben die Rauchgase abgekühlt.')
}

// Feuer auf Kachel s löschen (hinterlässt Pfütze und Brandspuren)
function extinguish(s) {
  const m = S.m;
  m.ext = m.round;
  m.fire[s] = 0;
  m.burnt[s] = 1;
  m.expo[s] = 0;
  bump();
  SND.hiss();
  const r = MAP[s].room;
  if (r) m.heat[r] = Math.max(0, m.heat[r] - 1);
  if (!m.fire.some(Boolean)) {
    say('ff', 'Feuer aus! Sehr gut.');
    SND.ok()
  }
}

// Reicht der Strahl von from bis s? (Abstand und freie Sichtlinie)
function reach(s, from) {
  const f = from ?? S.m.tf;
  const x0 = tx(f),
    y0 = ty(f),
    x1 = tx(s),
    y1 = ty(s);
  if (Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 3 || s === f) return false;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 4;
  for (let k = 1; k < n; k++) {
    const x = Math.round(x0 + (x1 - x0) * k / n),
      y = Math.round(y0 + (y1 - y0) * k / n),
      i = id(x, y);
    if (i === f || i === s) continue;
    if (blocksSight(i)) return false
  }
  return true
}

// Leine am abgelegten Strahlrohr anschlagen: danach bis 10 m weiter suchen
function tieLeine() {
  const m = S.m;
  m.leineOn = true;
  m.leineUsed = true;
  m.leine = [m.noz];
  if (m.tf !== m.noz) m.leine.push(m.tf);
  say('tf', 'Leine am Schlauchende angeschlagen. Jetzt bis zu 10 m weitersuchen.')
}

// Strahlrohr wieder aufnehmen (und Leine einholen)
function pickNozzle() {
  const m = S.m;
  if (m.tf !== m.noz) m.hose.push(m.tf);
  m.nozzle = true;
  m.noz = -1;
  if (m.leineOn) {
    m.leineOn = false;
    m.leine = [];
    say('tf', 'Strahlrohr wieder in der Hand, Leine eingeholt.')
  }
}

// Katze einfangen: der Truppmann trägt sie
function catchCat() {
  S.m.cat.st = 'carried';
  SND.cat();
  say('tf', 'Katze eingefangen! Der Truppmann hält sie fest.')
}

// Funk: Überdrucklüfter starten (wirkt nur mit Abluftöffnung)
function fanOn() {
  const m = S.m;
  m.funk = true;
  m.fan = true;
  bump();
  const F = fanFlow();
  if (F.press) say(S.sim ? 'sim' : 'warn', 'Lüfter läuft – aber es gibt keine freie Abluftöffnung! Er drückt den Rauch durch die Türen in die anderen Räume.');
  else if (S.sim) say('sim', `Überdrucklüfter läuft.${F.k>1?` ${F.k} Fenster offen – die Kraft teilt sich auf.`:''} Liegt der Brandraum am Luftweg, facht er das Feuer an.`);
  else say('ff', `Überdrucklüfter läuft!${F.k>1?` ${F.k} Fenster offen – die Kraft teilt sich auf.`:''}`)
}

// Funk: Überdrucklüfter aus
function fanOff() {
  const m = S.m;
  m.funk = true;
  m.fan = false;
  bump();
  say(S.sim ? 'sim' : 'ff', S.sim ? 'Lüfter aus.' : 'Verstanden, Lüfter aus.')
}

// Draußen: getragene und geführte Personen sowie die Katze übergeben; Einsatzende prüfen
function rescue() {
  const m = S.m;
  if (m.carry >= 0 && isOut(m.tf)) {
    m.persons[m.carry].st = 'out';
    m.carry = -1;
    say('ff', 'Person ist beim Rettungsdienst. Gut gemacht!');
    SND.ok()
  }
  m.fol = m.fol.filter(k => {
    const p = m.persons[k];
    if (isOut(p.i) || (isOut(m.tf) && md(p.i, m.tf) <= 2)) {
      p.st = 'out';
      say('ff', p.k === 'child' ? 'Das Kind ist draußen und in Sicherheit!' : 'Person ist beim Rettungsdienst. Gut gemacht!');
      SND.ok();
      return false
    }
    return true
  });
  if (m.cat && m.cat.st === 'carried' && (isOut(m.tm) || isOut(m.tf))) {
    m.cat.st = 'out';
    say('ff', 'Die Katze ist in Sicherheit – die Nachbarin weint vor Glück. Bonus!');
    SND.cat()
  }
  if (!m.allSaid && m.persons.every(p => p.st === 'out') && (!m.cat || m.cat.st !== 'carried') && !m.fire.some(Boolean) && isOut(m.tf)) {
    m.allSaid = true;
    say('ff', 'Alle Ziele erreicht! Meldet euch ab: Einsatz beenden.')
  }
}

// Luft prüfen: Warnsignal bei 55 bar, Rückzugsgrenze, bei 0 bar rettet der Sicherheitstrupp
function checkAir() {
  const m = S.m;
  if (m.air <= 55 && !m.warned) {
    m.warned = true;
    say('warn', 'Warnsignal! Nur noch 55 bar – sofort zurück!')
  }
  if (m.air <= 0) {
    m.air = 0;
    if (!isOut(m.tf)) {
      m.pen.sich = 1;
      say('warn', 'Luft leer! Der Sicherheitstrupp holt euch raus.');
      loseLife();
      endMission();
      return true
    }
  }
  const ex = exitBar();
  if (!isOut(m.tf) && m.air <= 2 * ex + 10 && m.round - m.retSaid >= 3) {
    m.retSaid = m.round;
    say('asu', `„${truppName()}, euer Atemluftvorrat geht zur Neige. Rückweg antreten!“`)
  }
  return false
}

// Luftverbrauch pro Runde: 1 bar beim Verschnaufen (≥ 3 AP übrig), sonst 2, plus Gewicht
function breath() {
  const m = S.m;
  return (m.ap >= 3 ? 1 : 2) + breathBase()
}

/** Runde beenden: Regelverstöße zählen, Luft verbrauchen, Welt weiterrechnen,
 *  zusätzlichen Trupp bewegen, übrige AP (höchstens 3) in die nächste Runde mitnehmen. */
/* Einsatzgrundsatz: Bei der Menschenrettung wird ein gefundenes Feuer bekämpft, man geht nicht daran vorbei.
   Verstoß: Am Rundenende ist ein Feuerfeld sichtbar und höchstens 3 Felder entfernt, und der Trupp hat in
   dieser Runde nicht gelöscht. Die erste solche Runde ist frei (Funkspruch „Feuer gefunden“), danach −100 je Runde.
   Ausnahmen: Person wird getragen oder geführt, Trupp eingeschlossen oder Mayday. */
function fireRule() {
  const m = S.m;
  const near = !isOut(m.tf) && !m.may && m.carry < 0 && !m.fol.length &&
    m.fire.some((f, i) => f && m.vis[i] && md(i, m.tf) <= 3) && !trapped();
  if (!near || m.ext === m.round) {
    if (!near) m.fireWarn = 0;
    return
  }
  if (!m.fireWarn) {
    m.fireWarn = 1;
    const fi = m.fire.findIndex((f, i) => f && m.vis[i] && md(i, m.tf) <= 3),
      fr = MAP[fi].room;
    say('tf', `Funk an den Fahrzeugführer: „Feuer gefunden${fr && RIN[fr] ? ' ' + RIN[fr] : ''}.“`);
    return
  }
  m.pen.feuer = (m.pen.feuer | 0) + 1;
  say('warn', 'Am Feuer vorbeigegangen – Verstoß gegen die Einsatzgrundsätze! (−100 Punkte je Runde)')
}
function endRound() {
  const m = S.m;
  if (busy || m.over) return;
  if (offLine()) m.pen.regel = (m.pen.regel | 0) + 1;
  fireRule();
  const left = m.ap;
  airUse((left >= 3 ? 1 : 2) + breathBase());
  m.ap = 6 + Math.min(3, left);
  if (m.wbk) {
    m.bat--;
    if (m.bat <= 0) {
      m.bat = 0;
      m.wbk = false;
      say('tf', 'Akku der Wärmebildkamera ist leer.')
    }
  }
  world(false);
  rtMove();
  mayMove();
  if (m.over) return;
  m.round++;
  m.funk = false;
  m.call = null;
  SND.round();
  after()
}

// Einfache Breitensuche: Weg von from zu einer Kachel mit goal(u), nur über Kacheln mit ok(u)
function bfs(from, goal, ok) {
  const prev = new Map([
      [from, -1]
    ]),
    q = [from];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    if (u !== from && goal(u)) {
      const p = [];
      for (let v = u; v !== from; v = prev.get(v)) p.unshift(v);
      return p
    }
    for (const n of nb4(u))
      if (!prev.has(n) && ok(n)) {
        prev.set(n, u);
        q.push(n)
      }
  }
  return null
}

/* ---------- Eingeschlossen ----------
   Der Trupp ist eingeschlossen, wenn kein Weg ohne Feuer nach draußen führt
   (geschlossene Türen zählen als passierbar, man kann sie öffnen). Dann gibt es:
   - „Durch die Flammen gehen“: auf ein angrenzendes Feuerfeld, 3 AP und 10 bar;
     getragene und geführte Personen verlieren dabei Gesundheit.
   - „Funk: Mayday“: Der Sicherheitstrupp läuft von der Plane los (4 Felder je Runde,
     löscht dabei die Flammen auf seinem Weg, kann nicht eingeschlossen oder verletzt werden).
     Bis er da ist, muss der Trupp durchhalten (Luft!). Steht er neben dem Trupp, ist der Einsatz beendet; mitgeführte
     Personen gelten als gerettet. −1000 Punkte, aber kein Leben verloren. */
function trapped() {
  const m = S.m;
  if (isOut(m.tf)) return false;
  const ok = i => isOut(i) || (!m.fire[i] && (walkable(i) || (MAP[i].t === 'door' && !MAP[i].haus)));
  return !bfs(m.tf, isOut, ok)
}
function fireWalk(s) {
  const m = S.m,
    c = stepCost(s)[0];
  const a0 = m.air,
    u0 = m.used;
  m.ap += c;
  stepTo(s);
  // genau 10 bar, egal wie verraucht
  m.air = a0;
  m.used = u0;
  airUse(10);
  const hurt = p => p.hp = Math.max(0, p.hp - 100);
  if (m.carry >= 0) hurt(m.persons[m.carry]);
  m.fol.forEach(k => hurt(m.persons[k]));
  SND.hiss();
  say('tf', 'Wir gehen durch die Flammen! Das kostet Kraft und Luft.');
  calcVis();
  rescue();
  bump()
}
function mayday() {
  const m = S.m;
  m.funk = true;
  m.may = {
    a: PLANE[0],
    b: PLANE[1]
  };
  // Standort: Raum des Truppführers (auf einer Türschwelle der angrenzende Raum), im MFH mit Geschoss
  const rm = MAP[m.tf].room || (nb4(m.tf).map(v => MAP[v].room).find(Boolean)),
    wo = [LEVEL.geschoss, rm && RIN[rm]].filter(Boolean).join(', ');
  say('warn', `MAYDAY, MAYDAY, MAYDAY – hier ${truppName()}${wo ? ', ' + wo : ''}, eingeschlossen! Mayday – kommen!`);
  say('zf', 'Verstanden! Sicherheitstrupp geht zur Rettung vor. Bleibt, wo ihr seid.');
  mayMove(0)
}
// Sicherheitstrupp läuft zum eingeschlossenen Trupp (ap Felder; 0 = nur prüfen, ob er schon da ist)
function mayMove(ap = 4) {
  const m = S.m,
    t = m.may;
  if (!t || m.over) return;
  const near = u => nb4(m.tf).includes(u) || u === m.tm || nb4(m.tm).includes(u),
    ok = i => isOut(i) || (MAP[i].t === 'floor' && MAP[i].f < 0) || (MAP[i].t === 'door');
  for (let g = 0; g <= ap; g++) {
    if (near(t.a)) {
      if (m.carry >= 0) {
        m.persons[m.carry].st = 'out';
        m.carry = -1
      }
      m.fol.forEach(k => m.persons[k].st = 'out');
      m.fol = [];
      m.pen.may = 1;
      say('zf', 'Sicherheitstrupp ist bei euch und bringt euch raus. Der Einsatz ist für euch beendet.');
      SND.ok();
      endMission();
      return
    }
    if (g === ap) break;
    const path = bfs(t.a, near, ok);
    if (!path) break;
    t.b = t.a;
    t.a = path[0];
    // Der Sicherheitstrupp löscht die Flammen auf seinem Weg; ihm selbst passiert nichts
    if (m.fire[t.a]) extinguish(t.a);
    if (MAP[t.a].t === 'door' && MAP[t.a].room == null && !doorOpen(t.a) && !MAP[t.a].haus) {
      m.doors[t.a].st = 'open';
      bump()
    }
  }
}

// Funk: zusätzlichen Trupp für Person k anfordern
function rtCall(k) {
  const m = S.m;
  m.funk = true;
  m.rt.st = 'in';
  m.rt.p = k;
  say('zf', 'Zusätzlicher Trupp geht vor – er folgt dem Schlauch zur Person.')
}

// Zusätzlicher Trupp: geht am Schlauch zur Person und trägt sie hinaus (6 AP pro Runde)
function rtMove() {
  const m = S.m,
    t = m.rt;
  if (!t || t.st === 'ready' || t.st === 'used') return;
  let ap = 6;
  const line = new Set([...m.hose, ...m.leine]),
    ok = i => (isOut(i) || (line.has(i) && walkable(i))) && !lyingAt(i),
    P = t.p >= 0 ? m.persons[t.p] : null;
  for (let g = 0; g < 40; g++) {
    let goal;
    const carry = t.st === 'carry';
    if (t.st === 'in') {
      if (!P || P.st !== 'lying') {
        t.st = 'home';
        continue
      }
      if (nb4(P.i).includes(t.a)) {
        if (ap < 1) break;
        ap--;
        P.st = 'rt';
        P.i = t.a;
        t.st = 'carry';
        say('zf', 'Der zusätzliche Trupp hat die Person aufgenommen und bringt sie raus.');
        continue
      }
      goal = u => nb4(P.i).includes(u)
    } else if (t.st === 'carry') {
      if (isOut(t.a)) {
        P.st = 'out';
        P.rt = true;
        t.st = 'home';
        t.done = 1;
        say('zf', 'Der zusätzliche Trupp hat die Person dem Rettungsdienst übergeben.');
        SND.ok();
        rescue();
        continue
      }
      goal = isOut
    } else {
      if (t.a === PLANE[2]) {
        t.b = PLANE[3];
        t.st = t.done ? 'used' : 'ready';
        break
      }
      goal = u => u === PLANE[2]
    }
    const path = bfs(t.a, goal, ok);
    if (!path) {
      if (!t.stuck) {
        t.stuck = 1;
        say('zf', 'Der zusätzliche Trupp kommt nicht weiter – der Weg am Schlauch ist versperrt.')
      }
      break
    }
    t.stuck = 0;
    const n = path[0],
      c = carry ? 3 : (!isOut(n) && m.smoke[n] >= 2 ? 2 : 1);
    if (c > ap) break;
    ap -= c;
    t.b = t.a;
    t.a = n;
    if (carry) P.i = n
  }
}

// Truppwechsel bei leerer Luft: ein zweiter Trupp übernimmt mit vollen Flaschen (kostet 1 Runde und Punkte)
function swapTrupp() {
  const m = S.m;
  m.t2 = true;
  m.pen.trupp2 = 1;
  world(false);
  m.round += 1;
  m.air = 300;
  m.ap = 6;
  m.warned = false;
  m.retSaid = -9;
  say('zf', 'Zweiter Trupp übernimmt mit vollen Flaschen. Drinnen ist eine Runde vergangen.')
}

// Eine angebotene Handlung o ausführen (aus options() oder globals())
function act(o) {
  const m = S.m;
  if (busy || (m.over && !S.sim)) return;
  m.batch = (m.batch | 0) + 1;
  if (o.go) {
    o.fn();
    return
  }
  if (o.ap > m.ap) {
    say('tf', 'Dafür reichen die AP nicht mehr. Runde beenden?');
    ui();
    return
  }
  m.ap -= o.ap || 0;
  if (o.ap) airUse(o.ap * (o.e || 1) / 2);
  o.fn();
  after()
}

// Nach jeder Handlung: Sicht, Katze, Rettung, Abstandsregel und Luft prüfen, Anzeige auffrischen
function after() {
  const m = S.m;
  if (!m || m.over) return;
  if (S.sim) return simAfter();
  calcVis();
  rollCheck();
  catCheck();
  rescue();
  lineCheck();
  if (checkAir()) return;
  preview();
  ui();
  draw()
}

// busy: gerade läuft eine Bewegung – Eingaben werden so lange ignoriert
let busy = false;

// Verzögert ausführen (sofort, wenn das Fenster im Hintergrund ist)
const later = (f, ms) => setTimeout(f, document.hidden ? 0 : ms);

// Weg Schritt für Schritt abgehen (mit kurzer Pause je Schritt); done wird am Ende aufgerufen
function doMove(path, done) {
  const m = S.m;
  busy = true;
  m.batch = (m.batch | 0) + 1;
  m.sel = -1;
  m.prev = null;
  let k = 0;
  const fin = () => {
    busy = false;
    after();
    if (done) done()
  };
  const tick = () => {
    if (k >= path.length || m.over || (AUTO && AUTO.stop)) {
      fin();
      return
    }
    const n = path[k++],
      sim = simulate([n]);
    if (sim.k < 1) {
      if (sim.why) say('tf', sim.why);
      fin();
      return
    }
    stepTo(n);
    calcVis();
    catCheck();
    rescue();
    lineCheck();
    SND.step();
    draw();
    ui();
    if (m.air <= 0 && !isOut(m.tf)) {
      fin();
      return
    }
    later(tick, S.watch ? Math.round(120 / BOT.spd) : 120)
  };
  tick()
}

// Automatisches Weiterlaufen über mehrere Runden (null = aus)
var AUTO = null;

// Darf automatisch gelaufen werden? Nur ohne Last, ohne Feuer und ohne dichten Rauch auf dem Weg
// Automatisch laufen geht in leichtem und dichtem Rauch, nicht in sehr dichtem Rauch und nicht durch Feuer
const autoOK = path => {
  const m = S.m;
  return m.carry < 0 && path.every(n => !m.fire[n] && !(m.smoke[n] >= 3))
};

// Wie viele Runden dauert ein Weg der Länge len, wenn in dieser Runde k Schritte möglich sind?
// (k = Schritte dieser Runde; danach zählt jedes Feld seine AP: 1, im dichten Rauch 2)
const autoRounds = (path, k) => 1 + Math.ceil(path.slice(k).reduce((s, n) => s + stepCost(n)[0], 0) / 6);

// Automatisches Laufen starten (mit Hinweis, wie viele Runden es dauert)
function autoGo(path, k) {
  const m = S.m;
  say('tf', `Längerer Weg: etwa ${autoRounds(path,k)} Runden. Der Trupp läuft automatisch weiter.`);
  AUTO = {
    path: path.slice(),
    stop: false,
    idle: 0
  };
  autoStep()
}

// Ein Abschnitt des automatischen Laufens; stoppt bei Funksprüchen und Entdeckungen
function autoStep() {
  const m = S.m;
  if (!AUTO) return;
  if (m.over || AUTO.stop || S.scr !== 'game') {
    AUTO = null;
    ui();
    return
  }
  const at = AUTO.path.indexOf(m.tf),
    rem = AUTO.path.slice(at + 1);
  if (!rem.length) {
    AUTO = null;
    ui();
    return
  }
  if (!autoOK(rem)) {
    say('tf', 'Vor uns sehr dichter Rauch oder Feuer – automatisches Laufen gestoppt.');
    AUTO = null;
    ui();
    return
  }
  const k = simulate(rem).k;
  if (k < 1) {
    if (++AUTO.idle > 1) {
      AUTO = null;
      ui();
      return
    }
    endRound();
    if (AUTO && !AUTO.stop) later(autoStep, 450);
    else {
      AUTO = null;
      ui()
    }
    return
  }
  AUTO.idle = 0;
  doMove(rem.slice(0, k), () => {
    if (!AUTO) return;
    if (AUTO.stop || m.over || m.tf === AUTO.path[AUTO.path.length - 1]) {
      AUTO = null;
      ui();
      return
    }
    endRound();
    if (AUTO && !AUTO.stop) later(autoStep, 450);
    else {
      AUTO = null;
      ui()
    }
  })
}

// Vorschau für die angetippte Kachel: Weg, Kosten und Gründe für ein Nein
function preview() {
  const m = S.m;
  m.prev = null;
  const s = m.sel;
  if (s < 0 || !canWalk(s) || s === m.tf) return;
  const p = findPath(s);
  if (p) {
    const sim = simulate(p);
    m.prev = {
      path: p,
      ...sim
    }
  }
}

/* ---------- Optionen ---------- */
// Baustein für einen Aktionsknopf: l = Text, ap = Kosten, e = Bild, fn = Ausführung, dis = Grund für gesperrt
function A(l, ap, e, fn, dis) {
  return {
    l,
    ap,
    e,
    fn,
    dis: dis || (ap > S.m.ap ? 'Zu wenig AP' : '')
  }
}

// Zu einer Kachel neben einer der tiles gehen
const goNear = tiles => goSet(tiles.flatMap(nb4));

// Schachbrett-Abstand zweier Kacheln (diagonal zählt 1)
const cheb = (a, b) => Math.max(Math.abs(tx(a) - tx(b)), Math.abs(ty(a) - ty(b)));

// Von wo aus lässt sich das Fenster w öffnen?
function winSpots(w) {
  const q = MAP[w],
    o = nb4(w).filter(canWalk);
  if (MAP[q.ins].f >= 0)
    for (const i of ROOMT[q.wroom])
      if (cheb(i, w) <= 2 && canWalk(i)) o.push(i);
  return o
}

// Kürzester Weg zu einer der Kacheln in arr
function goSet(arr) {
  const m = S.m,
    set = new Set(arr.filter(canWalk));
  if (set.has(m.tf)) return null;
  const r = dijkstra(m.tf, u => set.has(u));
  if (!r) return {
    l: 'Hingehen',
    dis: 'Kein bekannter Weg'
  };
  const sim = simulate(r.path);
  return {
    l: sim.k && sim.k < r.path.length ? `Hingehen (${sim.k} von ${r.path.length} Feldern)` : 'Hingehen',
    ap: sim.ap,
    air: sim.air,
    go: 1,
    dis: sim.k ? '' : sim.why,
    fn: () => doMove(r.path.slice(0, sim.k))
  }
}

// Handlungen für die ausgewählte Kachel (Tür, Fenster, Person, Möbel, Feuer, Laufen …)
function options() {
  if (S.sim) return simOptions();
  const m = S.m,
    s = m.sel,
    o = [];
  if (s < 0) return o;
  const q = MAP[s],
    adj = nb4(m.tf).includes(s),
    seen = m.seen[s] || isOut(s),
    vis = m.vis[s];
  if (!seen) return o;
  const push = x => {
    if (x) o.push(x)
  };
  if (canWalk(s) && s !== m.tf) {
    const pv = m.prev;
    if (pv && pv.k < pv.path.length && autoOK(pv.path) && !S.watch) o.push({
      l: `Hierhin gehen (${autoRounds(pv.path,pv.k)} Runden)`,
      ap: pv.ap,
      air: pv.air,
      go: 1,
      cls: 'yel',
      fn: () => autoGo(pv.path, pv.k),
      dis: ''
    });
    else if (pv && pv.k > 0) o.push({
      l: pv.k < pv.path.length ? `Gehen (${pv.k} von ${pv.path.length} Feldern)` : 'Hierhin gehen',
      ap: pv.ap,
      air: pv.air,
      go: 1,
      cls: 'yel',
      fn: () => doMove(pv.path.slice(0, pv.k)),
      dis: ''
    });
    else o.push({
      l: 'Hierhin gehen',
      dis: pv ? pv.why : 'Kein bekannter Weg'
    })
  }
  const p = personAt(s);
  if (p && vis) {
    if (p.st === 'lying') {
      if (adj) {
        o.push(A('Person aufnehmen und tragen', 1, 3, () => pickUp(p), m.carry >= 0 ? 'Du trägst schon jemanden' : ''));
        if (!p.hood && m.hoodUsed < m.kit.haube) o.push(A('Fluchthaube überziehen', 2, 2, () => hood(p)))
      } else push(goNear([s]))
    } else if (p.st === 'crouch') {
      if (adj) {
        o.push(A('Person mitnehmen', 1, 1, () => lead(p)));
        if (!p.hood && m.hoodUsed < m.kit.haube) o.push(A('Fluchthaube überziehen', 2, 2, () => hood(p)))
      } else push(goNear([s]))
    } else if (p.st === 'follow' && adj && !p.hood && m.hoodUsed < m.kit.haube) o.push(A('Fluchthaube überziehen', 2, 2, () => hood(p)));
    if (m.rt && p.st === 'lying') {
      const L = 'Funk: Zusätzlichen Trupp anfordern';
      if (m.rt.st !== 'ready') o.push({
        l: L,
        dis: m.rt.st === 'used' ? 'War schon im Einsatz' : 'Ist schon unterwegs'
      });
      else if (lineDist(s, m.hose, m.leine) > 1) o.push({
        l: L,
        dis: 'Person muss am Schlauch oder an der Leine liegen'
      });
      else o.push({
        l: L,
        ap: 0,
        fn: () => rtCall(m.persons.indexOf(p)),
        dis: m.funk ? 'Nur ein Funkspruch pro Runde' : ''
      })
    }
  }
  if (m.carry >= 0 && !p && adj && canWalk(s) && s !== m.tm && !isOut(s)) o.push(A('Person hier ablegen', 1, 1, () => putDown(s)));
  // Eingeschlossen: durch die Flammen auf ein angrenzendes Feuerfeld
  if (m.fire[s] && adj && (q.t === 'floor' && q.f < 0 || q.t === 'door') && trapped()) o.push(A('Durch die Flammen gehen (10 bar)', 3, 0, () => fireWalk(s)));
  // Gasflasche kühlen oder hinaustragen
  if (q.f >= 0 && m.gas && m.gas[q.f] && m.gas[q.f].st === 'ok' && vis) {
    const n = q.f,
      G0 = m.gas[n];
    if (!adj) push(goNear([s]));
    else {
      o.push(A('Gasflasche kühlen (Sprühstoß)', 1, 2, () => {
        G0.h = 0;
        G0.cool = 3;
        SND.hiss();
        say('tf', 'Gasflasche gekühlt. Sie bleibt ein paar Runden kalt.');
        bump()
      }, m.nozzle ? '' : 'Erst das Strahlrohr nehmen'));
      o.push(A('Gasflasche hinaustragen (schwer)', 4, 4, () => {
        G0.st = 'weg';
        MAP[s].f = -1;
        say('tf', 'Gasflasche ist draußen in Sicherheit.');
        bump()
      }, m.carry >= 0 ? 'Du trägst schon jemanden' : G0.h >= 2 ? 'Zu heiß – erst kühlen' : ''))
    }
  }
  if (m.cat && m.cat.st === 'free' && m.cat.i === s && vis) {
    if (adj) o.push(A('Katze einfangen', 1, 1, catchCat));
    else push(goNear([s]))
  }
  if (q.t === 'door' && !q.haus) {
    const d = m.doors[s];
    if (s === m.tf) o.push({
      l: 'Du stehst in der Tür',
      dis: 'Erst heraustreten'
    });
    else if (!adj) push(goNear([s]));
    else {
      const closed = d.st === 'closed' || d.st === 'locked',
        r = otherRoom(s);
      if (closed) {
        o.push(A('Tür prüfen', 1, 1, () => checkDoor(s)));
        o.push(A('Tür öffnen', 1, 1, () => openDoor(s)));
        if (m.kit.halligan) o.push(A('Aufbrechen mit Halligan', 2, 3, () => halligan(s)));
        else if (d.st === 'locked' && d.known) o.push(A('Tür eintreten', 4, 3, () => halligan(s, true)));
        if (m.nozzle) o.push(A('Raum durch Türspalt kühlen', 1, 2, () => spray(r, true)))
      } else {
        if (d.st === 'open') o.push(A('Tür schließen', 1, 1, () => {
          if (m.tm === s) {
            const f = nb4(m.tf).find(i => walkable(i) && MAP[i].t !== 'door' && !personAt(i) && i !== s);
            if (f != null) m.tm = f
          }
          d.st = 'closed';
          m.smoke[s] = 0;
          bump()
        }, closeBlock(s)));
        if (m.nozzle && r) o.push(A('Sprühstoß in den Raum', 1, 2, () => spray(r)))
      }
      if (d.v) o.push(A('Rauchvorhang abbauen', 1, 1, () => {
        d.v = false;
        m.vUsed--;
        bump();
        say('tf', 'Rauchvorhang abgebaut. Er kann neu gesetzt werden, muss nach dem Einsatz aber ausgetauscht werden.')
      }));
      else if (m.vUsed < m.kit.vorhang) o.push(A('Rauchvorhang setzen', 2, 2, () => {
        d.v = true;
        m.vUsed++;
        m.vSet++;
        m.smoke[s] = 0;
        bump();
        say('tf', 'Rauchvorhang sitzt. Hier kommt kein Rauch mehr durch.')
      }))
    }
  }
  if (q.t === 'win') {
    const st = m.wins[s];
    if (!winSpots(s).includes(m.tf)) push(goSet(winSpots(s)));
    else if (st === 'zu') o.push(A('Fenster öffnen', 1, 1, () => {
      m.wins[s] = 'offen';
      bump();
      say('tf', 'Fenster offen: Rauch zieht ab – aber das Feuer bekommt Luft.')
    }));
    else if (st === 'offen') o.push(A('Fenster schließen', 1, 1, () => {
      m.wins[s] = 'zu';
      bump()
    }))
  }
  if (q.f >= 0) {
    const n = q.f,
      k = FURN[n][0];
    if (VERSTECK[k]) {
      if (m.searched.includes(n)) o.push({
        l: `${M[k].n}: schon durchsucht`,
        dis: 'Niemand drin'
      });
      else {
        const ft = furnTiles(n);
        if (ft.some(i => nb4(m.tf).includes(i))) o.push(A(`${M[k].n} durchsuchen`, 1, 2, () => search(n)));
        else push(goNear(ft))
      }
    }
  }
  if (m.fire[s] && vis) {
    if (!m.nozzle) o.push({
      l: 'Sprühstrahl',
      dis: 'Strahlrohr liegt nicht in der Hand'
    });
    else if (reach(s)) {
      o.push(A('Sprühstrahl: Feld löschen', 2, 2, () => extinguish(s)))
    } else {
      o.push({
        l: 'Sprühstrahl',
        dis: 'Höchstens 3 Felder in freier Sichtlinie'
      });
      push(goNear([s]))
    }
  } else if (m.nozzle && q.t === 'floor' && vis && s !== m.tf && reach(s)) o.push(A('Sprühstoß: Raum kühlen', 1, 2, () => spray(q.room, false, s)));
  if (!m.nozzle && s === m.noz && (adj || s === m.tf)) o.push(A('Strahlrohr aufnehmen', 1, 1, pickNozzle));
  return o
}

// Handlungen, die immer gehen: rufen, Wärmebild, Strahlrohr, Funk, Runde beenden
function globals() {
  if (S.sim) return simGlobals();
  const m = S.m,
    o = [],
    out = isOut(m.tf);
  o.push(A('Rufen', 1, 1, shout));
  if (!m.may && trapped()) o.push({
    l: 'Funk: Mayday',
    ap: 0,
    fn: mayday,
    dis: '',
    cls: 'yel wide',
    note: 'Sicherheitstrupp holt euch'
  });
  else if (m.may) o.push({
    l: 'Mayday: Sicherheitstrupp kommt',
    dis: 'Bleibt, wo ihr seid'
  });
  if (m.kit.wbk) o.push({
    l: m.wbk ? 'Wärmebild aus' : 'Wärmebild an',
    ap: 0,
    fn: () => {
      m.wbk = !m.wbk
    },
    dis: m.bat <= 0 ? 'Akku leer' : ''
  });
  if (m.nozzle) o.push({
    l: 'Strahlrohr ablegen',
    ap: 0,
    fn: () => {
      m.nozzle = false;
      m.noz = m.tf;
      say('tf', 'Strahlrohr abgelegt. Höchstens 4 Felder davon oder von der Leine entfernen.')
    },
    dis: ''
  });
  else if (m.tf === m.noz || nb4(m.tf).includes(m.noz)) o.push(A('Strahlrohr aufnehmen', 1, 1, pickNozzle));
  if (m.kit.leine && !m.leineUsed && !m.nozzle && (m.tf === m.noz || nb4(m.tf).includes(m.noz))) o.push(A('Leine anschlagen', 1, 1, tieLeine));
  if (m.kit.luefter) o.push(m.fan ? {
    l: 'Funk: Lüfter aus',
    ap: 0,
    fn: fanOff,
    dis: m.funk ? 'Nur ein Funkspruch pro Runde' : ''
  } : {
    l: 'Funk: Lüfter starten',
    ap: 0,
    fn: fanOn,
    dis: m.funk ? 'Nur ein Funkspruch pro Runde' : ''
  });
  if (out && (m.round > 1 || m.used > 3)) {
    if (!m.t2 && m.round > 1) o.push({
      l: 'Truppwechsel',
      ap: 0,
      fn: swapTrupp,
      cls: 'wide',
      note: '1 Runde · −200'
    })
  }
  o.push({
    l: 'Runde beenden',
    ap: 0,
    fn: endRound,
    cls: 'pri wide',
    note: `${Math.min(3,m.ap)} AP mit · −${breath()} bar${m.ap>=3?' · verschnaufen':''}`,
    raw: 1
  });
  // Immer ganz unten: Einsatz beenden. Im Haus erst nach einer Rückfrage (zweites Antippen).
  const arm = !out && m.quitArm != null && m.quitArm === m.batch;
  o.push({
    l: arm ? 'Wirklich beenden?' : 'Einsatz beenden',
    ap: 0,
    go: 1,
    fn: () => {
      if (out || arm) return endMission();
      m.quitArm = m.batch;
      ui()
    },
    cls: 'yel wide',
    note: out ? 'Bericht' : arm ? 'Nochmal tippen · Trupp ist noch im Haus' : 'Abbruch · Trupp ist noch im Haus'
  });
  return o
}
