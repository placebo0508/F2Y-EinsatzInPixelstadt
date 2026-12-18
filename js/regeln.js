/* =====================================================================
   F2Y – Feuer in Pixelstadt · regeln.js
   ---------------------------------------------------------------------
   Die Spielregeln: Begehbarkeit, Kosten der Schritte, Ausbreitung von
   Feuer, Hitze und Rauch, Sicht, Wegsuche und Atemluft.

   Der laufende Einsatz liegt in S.m. Wichtige Felder:
     tf / tm          Kachel von Truppführer und Truppmann
     ap, air          Aktionspunkte der Runde, Luft in bar
     fire[], smoke[]  Feuer (0/1) und Rauchstufe (0–3) je Kachel
     heat{}           Hitze je Raum (0–12; ab 6 droht die Rauchgasexplosion)
     hose[], leine[]  Schlauch- und Leinenweg; nozzle = Strahlrohr in der Hand
     seen[], vis[]    bereits gesehene und gerade sichtbare Kacheln
   ===================================================================== */
/* ---------- Regeln: Hilfsfunktionen ---------- */
// Ist die Tür passierbar (offen, aufgebrochen, verbrannt oder Haustür)?
const doorOpen = i => {
  const d = S.m.doors[i];
  return !!d && (d.st === 'open' || d.st === 'kaputt' || d.st === 'burnt' || d.st === 'haus')
};

// Kann man diese Kachel betreten? (Boden ohne Möbel, offene Tür, Straße außer der Plane)
function walkable(i) {
  const q = MAP[i],
    m = S.m;
  if (q.t === 'out') return !PLSET.has(i);
  if (q.t === 'floor') return q.f < 0 && !m.fire[i];
  if (q.t === 'door') return doorOpen(i) && !m.fire[i];
  return false
}

// Liegt hier eine bewusstlose Person?
const lyingAt = i => S.m.persons.some(p => p.st === 'lying' && p.i === i);

// Person (liegend, folgend oder kauernd) auf dieser Kachel
const personAt = i => S.m.persons.find(p => (p.st === 'lying' || p.st === 'follow' || p.st === 'crouch') && p.i === i);

// Begehbar, schon gesehen (oder draußen) und keine liegende Person im Weg
const canWalk = i => walkable(i) && (S.m.seen[i] || isOut(i)) && !lyingAt(i);

// Kann sich Rauch auf dieser Kachel ausbreiten?
const smokeSpace = i => {
  const q = MAP[i];
  if (q.t === 'floor' || q.t === 'out') return true;
  if (q.t === 'door') return doorOpen(i) && !S.m.doors[i].v;
  return false
};

// Kann sich Feuer auf dieser Kachel ausbreiten?
const fireSpace = i => {
  const q = MAP[i];
  return q.t === 'floor' || (q.t === 'door' && !q.haus && doorOpen(i))
};

// Wie schwer fängt die Kachel Feuer? (Möbel und Teppich schneller, Verbranntes gar nicht mehr)
function need(i) {
  const q = MAP[i],
    m = S.m;
  if (m.burnt[i]) return 99;
  if (q.t === 'door') return 2;
  if (q.f >= 0 || q.fl === 'teppich' || q.fl === 'laeufer') return 1;
  if (q.fl === 'holz') return 2;
  // Fliesen in Fluren und Treppenräumen (CORR): erst bei großer Hitze fängt die Brandlast an Decke und Wänden Feuer
  if (CORR.has(q.room) && m.heat[q.room] >= thr().flz) return 3;
  return 99
}

// Ist der Raum ganz geschlossen (alle Türen und Fenster zu)?
const closedRoom = r => RDOORS[r].every(i => {
  const s = S.m.doors[i].st;
  return s === 'closed' || s === 'locked'
}) && RWINS[r].every(w => S.m.wins[w] === 'zu');

/** Überdrucklüfter: Luftstrom von der Haustür zu den offenen Fenstern.
 *  null = Lüfter aus. { press } = keine Abluftöffnung, Stauung (press = Abstand zur Haustür).
 *  Sonst { path, nx, k }:
 *    path – 1 für jede Kachel im Luftstrom: alle Räume, durch die die Luft von der Haustür
 *           zu einem offenen Fenster zieht (Sackgassen-Räume ohne Fenster gehören nicht dazu)
 *    nx   – je Kachel die Nachbarkachel, zu der die Luft strömt (Richtung Fenster), sonst -1
 *    k    – Zahl der offenen Fenster; die Kraft des Lüfters teilt sich auf. */
function fanFlow() {
  const m = S.m;
  if (!m.fan) return null;
  const dist = Array(N).fill(-1),
    prev = Array(N).fill(-1),
    q = [...FAN];
  q.forEach(i => dist[i] = 0);
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    for (const n of nb4(u))
      if (dist[n] < 0 && !isOut(n) && smokeSpace(n)) {
        dist[n] = dist[u] + 1;
        prev[n] = u;
        q.push(n)
      }
  }
  const open = WINS.filter(w => m.wins[w] !== 'zu' && dist[MAP[w].ins] >= 0);
  if (!open.length) return {
    press: dist
  };
  // Räume auf den Wegen Haustür → Fenster; der Luftstrom füllt jeweils den ganzen Raum
  const rooms = new Set(),
    path = Array(N).fill(0);
  for (const w of open) {
    rooms.add(MAP[w].wroom);
    for (let v = MAP[w].ins; v >= 0; v = prev[v]) {
      path[v] = 1;
      if (MAP[v].room) rooms.add(MAP[v].room)
    }
  }
  for (let i = 0; i < N; i++)
    if (dist[i] >= 0 && rooms.has(MAP[i].room)) path[i] = 1;
  // Abstand zum nächsten offenen Fenster innerhalb des Luftstroms → Strömungsrichtung
  const wd = Array(N).fill(-1),
    nx = Array(N).fill(-1),
    q2 = [];
  for (const w of open) {
    const i = MAP[w].ins;
    if (wd[i] < 0) {
      wd[i] = 0;
      q2.push(i)
    }
  }
  for (let h = 0; h < q2.length; h++) {
    const u = q2[h];
    for (const n of nb4(u))
      if (path[n] && wd[n] < 0) {
        wd[n] = wd[u] + 1;
        nx[n] = u;
        q2.push(n)
      }
  }
  return {
    path,
    nx,
    k: open.length
  }
}

/** Rauchtransport durch den Lüfter: Jede Kachel im Luftstrom übernimmt den Rauch der Kacheln,
 *  die in sie hineinströmen. Kacheln ohne Zustrom (an der Haustür) bekommen Frischluft,
 *  am Fenster tritt der Rauch aus. Gibt die Räume zurück, die dabei neu Rauch bekommen haben. */
function fanPush(FF) {
  const sm = S.m.smoke,
    old = sm.slice(),
    inflow = Array(N).fill(0),
    hasIn = Array(N).fill(false);
  for (let i = 0; i < N; i++) {
    const t = FF.nx[i];
    if (t < 0) continue;
    hasIn[t] = true;
    inflow[t] = Math.max(inflow[t], old[i])
  }
  const got = new Set();
  for (let i = 0; i < N; i++) {
    if (!FF.path[i]) continue;
    sm[i] = hasIn[i] ? inflow[i] : 0;
    if (sm[i] && !old[i] && MAP[i].room) got.add(MAP[i].room)
  }
  return got
}

// Rollover: Brennt es im Raum, ist er belüftet und heiß genug, züngeln Flammen durch die Rauchschicht.
// Nicht in Fluren (CORR): dort wandert das Feuer Kachel für Kachel weiter (kein Flashover).
const rollover = r => !CORR.has(r) && S.m.heat[r] >= ROLL && !closedRoom(r) && ROOMT[r].some(i => S.m.fire[i]) && !S.m.fo[r];

// Hat der Raum Abluft (offenes Fenster oder liegt am Lüfterweg)?
const ventRoom = (r, FR) => RWINS[r].some(w => S.m.wins[w] !== 'zu') || (FR && ROOMT[r].some(i => FR[i]));

// Ausgelegte Schlauchlänge in Kacheln
const hoseLen = () => S.m.hose.length - 1;

// Grund-Luftverbrauch durchs Gewicht: je volle 12,5 kg 1 bar mehr pro Runde
const breathBase = () => Math.floor(weight(S.m.kit) / 12.5);

// Zahl als bar-Angabe mit Komma
const bar = n => String(Math.round(n * 10) / 10).replace('.', ',');

// Kosten eines Schritts auf Kachel n: [Aktionspunkte, Luft]. Tragen und dichter Rauch kosten mehr.
function stepCost(n) {
  const m = S.m;
  if (m.carry >= 0) return [m.kit.tuch ? 2 : 3, 3];
  if (!isOut(n) && m.smoke[n] >= 2) return [2, 2];
  return [1, 1]
}

// Raum auf der anderen Seite der Tür s (vom Truppführer aus gesehen)
function otherRoom(s) {
  const q = MAP[s],
    m = S.m;
  if (!q.sides) return null;
  const here = MAP[m.tf].room;
  const [a, b] = q.sides.map(i => MAP[i].room);
  if (here && a === here) return b;
  if (here && b === here) return a;
  return md(q.sides[0], m.tf) <= md(q.sides[1], m.tf) ? b : a
}

// Funkrufname des Trupps: „Angriffstrupp <Name>“ (Computer-Trupp im Zuschauen-Modus)
const truppName = () => S.watch ? 'Computer-Trupp' : 'Angriffstrupp' + (STORE.prof.name ? ' ' + STORE.prof.name : '');

// Funkspruch oder Meldung. t: tf = Trupp, ff = Fahrzeugführer, zf = Zugführer, el = Einsatzleiter, asu = Atemschutzüberwachung, warn = Warnung, nb = Nachbar
function say(t, x) {
  const m = S.m;
  if (!m) return;
  if (S.sim && t !== 'warn') t = 'sim';
  if (typeof AUTO !== 'undefined' && AUTO && (t !== 'tf' || /gefunden|Katze|Kind|ruft|weint|maunzt|nicht genug|reicht/i.test(x))) AUTO.stop = true;
  m.msgs.push({
    t,
    x,
    r: m.round,
    b: m.batch | 0
  });
  if (m.msgs.length > 40) m.msgs.shift();
  radioShow = true;
  if (t === 'el' || t === 'ff' || t === 'zf' || t === 'asu') SND.radio();
  if (t === 'warn') SND.warn()
}

// Zeichen-Version erhöhen: das Spielfeld wird beim nächsten Bild neu aufgebaut
const bump = () => S.m.ver++;

/* ---------- Welt: Feuer, Hitze, Rauch ---------- */
/** Eine Runde der Welt: Feuer breitet sich aus, Räume heizen auf oder kühlen ab,
 *  Rauch zieht durch offene Türen, über den Lüfter und aus Fenstern, Fenster platzen
 *  bei großer Hitze, Personen verlieren im Rauch Zustand.
 *  silent = true beim Vorbrennen vor Einsatzbeginn (keine Meldungen). */
function world(silent) {
  const m = S.m,
    sm = m.smoke,
    FF = fanFlow(),
    FR = FF && FF.path || null,
    easy = m.diff === 'l',
    // Gegen den Luftstrom des Lüfters breitet sich Rauch nicht aus (n strömt in i hinein)
    against = (i, n) => FF && FF.nx && FF.nx[n] === i;
  m.tick = (m.tick | 0) + 1;
  m.puffs = [];
  const fires = [];
  if (!easy || m.tick % 2 === 0)
    for (let i = 0; i < N; i++)
      if (m.fire[i]) fires.push(i);
  const hit = new Set(),
    nf = [];
  for (const f of fires)
    for (const n of nb4(f)) {
      const q = MAP[n];
      if (q.t === 'door' && !q.haus && !doorOpen(n)) {
        hit.add(n);
        continue
      }
      if (!fireSpace(n) || m.fire[n] || m.burnt[n] || n === m.tf || n === m.tm) continue;
      m.expo[n]++;
      const r = q.room || MAP[f].room;
      let nd = need(n);
      if (r && closedRoom(r)) nd++;
      if (r && ventRoom(r, FR)) nd--;
      // Der Lüfter treibt das Feuer zur Abluftöffnung hin und drückt es von der Haustür weg
      if (FF && FF.nx) {
        if (FF.nx[f] === n) nd--;
        else if (FF.nx[n] === f) nd++
      }
      if (m.expo[n] >= Math.max(1, nd)) nf.push(n)
    }
  hit.forEach(n => {
    const d = m.doors[n];
    d.burn++;
    if (d.burn >= 7) {
      d.st = 'burnt';
      d.v = false;
      bump();
      if (!silent) say('ff', 'Achtung: Eine Tür ist durchgebrannt! Das Feuer frisst sich weiter.')
    }
  });
  nf.forEach(n => m.fire[n] = 1);
  // Hitze zieht durch offene Türen in kühlere Nachbarräume (meist in den Flur)
  const h0 = Object.assign({}, m.heat),
    hin = {};
  for (const i of DOORS) {
    const q = MAP[i];
    if (q.haus || !doorOpen(i)) continue;
    const [a, b] = q.sides.map(s => MAP[s].room);
    if (!a || !b || a === b) continue;
    const [hot, cold] = h0[a] >= h0[b] ? [a, b] : [b, a];
    hin[cold] = Math.max(hin[cold] || 0, (h0[hot] - h0[cold]) * .35)
  }
  for (const r in RN) {
    const n = ROOMT[r].filter(i => m.fire[i]).length,
      cl = closedRoom(r);
    if (hin[r]) m.heat[r] = Math.min(12, m.heat[r] + hin[r]);
    m.heat[r] = Math.max(0, Math.min(12, m.heat[r] + (n ? thr().hf * (cl ? 1 : .5) * Math.min(3, 1 + n / 3) : -1)));
    if (m.cool[r] > 0) m.cool[r]--;
    // Flashover erst, wenn der Rollover schon mindestens zwei ganze Runden sichtbar war (Vorwarnung)
    if (rollover(r)) {
      if (m.rollAt[r] == null) m.rollAt[r] = m.tick
    } else if (!n || cl) delete m.rollAt[r];
    if (m.heat[r] >= thr().fo && !CORR.has(r) && !m.fo[r] && !cl && n && m.rollAt[r] != null && m.tick - m.rollAt[r] >= 3) flashoverRoom(r, silent);
    if (m.heat[r] >= 9) RWINS[r].forEach(w => {
      if (m.wins[w] === 'zu') {
        m.wins[w] = 'geplatzt';
        bump();
        if (!silent) {
          say('ff', `Fenster ${RIN[r]} ist geplatzt! Das Feuer bekommt frische Luft.`);
          SND.boom()
        }
      }
    })
  }
  const fr = new Set();
  let any = false;
  for (let i = 0; i < N; i++)
    if (m.fire[i]) {
      any = true;
      if (MAP[i].room) fr.add(MAP[i].room)
    }
  for (let i = 0; i < N; i++)
    if (m.fire[i]) {
      sm[i] = 3;
      for (const n of nb4(i))
        if (smokeSpace(n) && !isOut(n)) sm[n] = 3
    }
  // Rauch wandert je Runde höchstens smk Felder, aus dem Brandraum hinaus nur smk − 1
  const smk = thr().smk;
  for (let s = 0; s < smk; s++) {
    const add = [];
    for (let i = 0; i < N; i++)
      if (sm[i] > 0 && smokeSpace(i))
        for (const n of nb4(i))
          if (sm[n] === 0 && !isOut(n) && smokeSpace(n) && !against(i, n) && (s < smk - 1 || (fr.has(MAP[i].room) && MAP[n].room === MAP[i].room))) add.push(n);
    add.forEach(n => sm[n] = fr.has(MAP[n].room) ? 2 : 1)
  }
  if (any) {
    const old = sm.slice();
    for (let i = 0; i < N; i++) {
      if (!old[i] || isOut(i)) continue;
      const r = MAP[i].room;
      if (r && fr.has(r)) {
        sm[i] = Math.min(3, old[i] + thr().smg);
        continue
      }
      let mx = 0;
      for (const n of nb4(i))
        if (smokeSpace(n) && !against(n, i)) mx = Math.max(mx, old[n]);
      if (mx > old[i]) sm[i] = Math.min(3, old[i] + 1)
    }
  }
  for (const i of DOORS) {
    const q = MAP[i];
    if (q.haus) continue;
    const d = m.doors[i];
    if (doorOpen(i) && !d.v) continue;
    [
      [0, 1],
      [1, 0]
    ].forEach(([a, b]) => {
      const p = q.sides[a],
        t = q.sides[b];
      if (isOut(t)) return;
      if (sm[p] >= 2) {
        d.sp[a]++;
        if (d.sp[a] >= (easy ? 3 : 2)) {
          d.sp[a] = 0;
          sm[t] = Math.min(3, sm[t] + 1)
        }
      }
    })
  }
  if (FF && FF.press) {
    const D = FF.press;
    for (const i of DOORS) {
      const q = MAP[i];
      if (q.haus) continue;
      const d = m.doors[i];
      if (doorOpen(i) && !d.v) continue;
      q.sides.forEach((p, a) => {
        const t = q.sides[1 - a];
        if (isOut(t) || D[p] < 0 || D[t] >= 0 || !sm[p]) return;
        const r = MAP[t].room;
        if (r && r !== m.fireRoom && ROOMT[r].every(j => !sm[j])) {
          m.opened[r] = 1;
          if (!m.fanBad[r]) {
            m.fanBad[r] = 1;
            if (!silent) say(S.sim ? 'sim' : 'ff', S.sim ? `Keine Abluftöffnung – der Lüfter drückt Rauch durch die Türritzen. Jetzt ist es auch ${RIN[r]} verraucht.` : `Rauch ${RIN[r]}! Ohne Abluft drückt der Lüfter ihn durch die Türen – falsche Taktik.`)
          }
        }
        sm[t] = Math.min(3, sm[t] + 1);
        m.puffs.push([i, t])
      })
    }
  }
  const pre = sm.slice();
  WINS.forEach(w => {
    if (m.wins[w] === 'zu') return;
    const ins = MAP[w].ins;
    for (const i of ROOMT[MAP[w].wroom])
      if (md(i, ins) <= 2 && sm[i]) sm[i]--
  });
  if (FR) {
    // Kraft des Lüfters: 2 Felder pro Runde, geteilt durch die Zahl der offenen Fenster
    m.fanAcc = (m.fanAcc || 0) + 2 / FF.k;
    const clean = {};
    for (const r in RN) clean[r] = ROOMT[r].every(i => !sm[i]);
    while (m.fanAcc >= 1) {
      m.fanAcc--;
      for (const r of fanPush(FF)) {
        if (!clean[r] || r === m.fireRoom || m.fanThru[r]) continue;
        m.fanThru[r] = 1;
        m.opened[r] = 1;
        if (!silent) say('ff', S.sim ? `Der Lüfter zieht den Rauch ${RIN[r]} zum Fenster hinaus – dort ist es jetzt auch verraucht.` : `Rauch ${RIN[r]}! Der Lüfter zieht ihn auf dem Weg zum offenen Fenster dort hindurch.`)
      }
    }
  }
  for (const i of HAUS)
    if (sm[i]) sm[i]--;
  if (!any) {
    m.clear++;
    if (m.clear % 5 === 0)
      for (let i = 0; i < N; i++)
        if (sm[i]) sm[i]--
  }
  // Keller (LEVEL.zaeh): Rauch zieht nur jede zweite Runde ab
  if (LEVEL.zaeh && m.tick % 2)
    for (let i = 0; i < N; i++)
      if (sm[i] < pre[i]) sm[i] = pre[i];
  for (let i = 0; i < N; i++)
    if (isOut(i) || !smokeSpace(i)) sm[i] = 0;
  if (!silent)
    for (const r in m.opened)
      for (const i of ROOMT[r])
        if (sm[i] >= 2) m.dmg[i] = 1;
  m.persons.forEach(p => {
    if (p.st === 'out' || p.hood) return;
    const at = p.st === 'carried' ? m.tf : p.st === 'hidden' ? furnTile(p.furn) : p.i;
    if (at == null) return;
    // Im Rauch verlieren Personen je nach Schwierigkeit schneller Gesundheit (hpf)
    let d = ([0, 5, 20, 35][sm[at]] || 0) * thr().hpf;
    if (m.fire[at] || nb4(at).some(n => m.fire[n])) d += 40;
    p.hp = Math.max(0, p.hp - d);
    if (!silent && (p.st === 'crouch' || (p.st === 'follow' && p.k !== 'child')) && p.hp < 250) {
      const k = m.persons.indexOf(p);
      m.fol = m.fol.filter(x => x !== k);
      p.st = 'lying';
      if (p.found) say('warn', 'Die Person bricht zusammen! Jetzt muss sie getragen werden.')
    }
  });
  if (!silent) {
    gasCheck();
    selfRescue()
  }
  const c = m.cat;
  if (c && c.st === 'free' && (m.fire[c.i] || (!m.vis[c.i] && rnd() < .12))) {
    const cs = ROOMT[MAP[c.i].room].filter(i => walkable(i) && !personAt(i) && !m.fire[i]);
    if (cs.length) c.i = pick(cs)
  }
}

/* ---------- Gasflaschen ----------
   Steht Feuer höchstens 2 Felder neben einer Gasflasche, heizt sie sich auf (h).
   Leicht/Mittel: der Truppmann warnt. Kühlen (Sprühstoß) setzt h zurück und schützt
   3 Runden, Hinaustragen entfernt sie. Explosion ab h 6 (Mittel) bzw. 4 (Schwer),
   auf Leicht nie: Feuer ringsum, wer daneben steht, verliert ein Leben. */
const GASMAX = {
  l: 99,
  m: 6,
  s: 4
};
const gasTile = n => furnTile(n);
const gasHot = n => {
  const m = S.m,
    t = gasTile(n);
  for (let i = 0; i < N; i++)
    if (m.fire[i] && Math.max(Math.abs(tx(i) - tx(t)), Math.abs(ty(i) - ty(t))) <= 2) return true;
  return false
};
function gasCheck() {
  const m = S.m;
  if (!m.gas) return;
  for (const n of GAS) {
    const G0 = m.gas[n];
    if (!G0 || G0.st !== 'ok') continue;
    if (G0.cool > 0) {
      G0.cool--;
      G0.h = 0;
      continue
    }
    if (gasHot(n)) G0.h++;
    else G0.h = Math.max(0, G0.h - 1);
    if (G0.h && !G0.warn && m.diff !== 's') {
      G0.warn = 1;
      say(S.sim ? 'sim' : 'tm', S.sim ? `${GASK[FURN[n][0]]} im Brandbereich – sie heizt sich auf.` : `Gasflasche im Brandbereich! ${GASK[FURN[n][0]]} heizt sich auf!`)
    }
    if (G0.h >= GASMAX[m.diff]) gasBoom(n)
  }
}
function gasBoom(n) {
  const m = S.m,
    t = gasTile(n),
    near = i => Math.max(Math.abs(tx(i) - tx(t)), Math.abs(ty(i) - ty(t)));
  m.gas[n].st = 'boom';
  for (let i = 0; i < N; i++)
    if (near(i) <= 2 && !isOut(i)) {
      if (fireSpace(i) && !m.burnt[i] && i !== m.tf && i !== m.tm) m.fire[i] = 1;
      if (smokeSpace(i)) m.smoke[i] = 3
    }
  m.persons.forEach(p => {
    if ((p.st === 'lying' || p.st === 'crouch' || p.st === 'follow') && near(p.i) <= 1) p.hp = Math.max(0, p.hp - 300)
  });
  say('warn', `Gasflasche explodiert (${GASK[FURN[n][0]]})! Das Feuer breitet sich schlagartig aus.`);
  if (typeof SND !== 'undefined' && SND.boom) SND.boom();
  if (!S.sim && (near(m.tf) <= 1 || near(m.tm) <= 1)) loseLife();
  bump()
}

/* ---------- Selbstrettung ----------
   Personen mit p.flee (z. B. Gäste) gehen selbst hinaus, solange sie ansprechbar
   sind und ein Weg ohne Feuer und ohne sehr dichten Rauch frei ist: 2 Felder pro Runde. */
function selfRescue() {
  const m = S.m;
  m.persons.forEach((p, k) => {
    if (!p.flee || p.st !== 'crouch' || p.hp < 250 || m.fol.includes(k)) return;
    const ok = i => (isOut(i) || walkable(i)) && !m.fire[i] && (isOut(i) || m.smoke[i] < 3) && i !== m.tf && i !== m.tm && !personAt(i) && !(m.cat && m.cat.i === i && m.cat.st === 'free');
    const path = bfs(p.i, i => isOut(i), ok);
    if (!path || !path.length) return;
    p.i = path[Math.min(1, path.length - 1)];
    if (isOut(p.i)) {
      p.st = 'out';
      p.self = 1;
      say('ff', `${p.n || 'Eine Person'} hat sich selbst ins Freie gerettet.`)
    }
  })
}

/* ---------- Sicht ---------- */
// Versperrt die Kachel die Sicht? (Wände, geschlossene Türen, Fahrzeug)
function blocksSight(i) {
  const q = MAP[i];
  if (q.t === 'wall' || q.t === 'win' || q.t === 'truck') return true;
  if (q.t === 'door') return !doorOpen(i) || !!S.m.doors[i].v;
  if (q.f >= 0 && TALL[FURN[q.f][0]]) return true;
  return false
}

// Sichtkosten: Rauch begrenzt die Sichtweite; mit Wärmebildkamera sieht man durch Rauch
function sCost(n) {
  const m = S.m;
  if (isOut(n)) return 0;
  if (m.wbk && m.bat > 0) return 0;
  const lv = m.smoke[n];
  return [0, m.kit.lampe ? .3 : .6, 4.5, 7][lv]
}

// Sicht berechnen: welche Kacheln sieht der Trupp gerade (vis), welche hat er schon gesehen (seen)?
function calcVis() {
  if (S.sim) {
    S.m.vis = Array(N).fill(1);
    S.m.seen = Array(N).fill(1);
    return
  }
  const m = S.m,
    v = Array(N).fill(0),
    dist = Array(N).fill(99),
    open = [m.tf];
  dist[m.tf] = 0;
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++)
      if (dist[open[k]] < dist[open[bi]]) bi = k;
    const u = open.splice(bi, 1)[0];
    if (v[u]) continue;
    v[u] = 1;
    if (u !== m.tf && blocksSight(u)) continue;
    for (const n of nb4(u)) {
      const nd = dist[u] + 1 + sCost(n);
      if (nd <= 6.5 && nd < dist[n]) {
        dist[n] = nd;
        open.push(n)
      }
    }
  }
  for (const n of nb4(m.tf)) v[n] = 1;
  {
    const x = tx(m.tf),
      y = ty(m.tf);
    for (const [dx, dy] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ]) {
      if (!inb(x + dx, y + dy)) continue;
      const a = id(x + dx, y),
        b = id(x, y + dy);
      if (!blocksSight(a) || !blocksSight(b)) v[id(x + dx, y + dy)] = 1
    }
  } {
    const d2 = Array(N).fill(99),
      q = [m.tf];
    d2[m.tf] = 0;
    while (q.length) {
      const u = q.shift();
      if (u !== m.tf && blocksSight(u)) continue;
      for (const n of nb4(u))
        if (d2[n] > d2[u] + 1 && d2[u] < 4) {
          d2[n] = d2[u] + 1;
          q.push(n)
        }
    }
    for (let i = 0; i < N; i++)
      if (m.fire[i] && d2[i] <= 4) v[i] = 1
  }
  for (let i = 0; i < N; i++) {
    if (isOut(i)) v[i] = 1;
    if (v[i]) m.seen[i] = 1
  }
  m.vis = v;
  m.persons.forEach(p => {
    if ((p.st === 'lying' || p.st === 'crouch') && v[p.i] && !p.found) {
      p.found = true;
      say('tf', p.st === 'crouch' ? 'Person gefunden! Sie kauert in der Ecke und ist ansprechbar – nehmt sie mit.' : 'Person gefunden! Bewusstlos – sie muss getragen werden.');
      SND.ok()
    }
  })
}

// Wird die Katze sichtbar, erschrickt sie und läuft einmal weg
function catCheck() {
  const m = S.m,
    c = m.cat;
  if (!c || c.st !== 'free' || !m.vis[c.i]) return;
  if (!c.ran) {
    c.ran = true;
    const cs = [];
    for (const r of LEVEL.katze)
      if (r !== MAP[c.i].room)
        for (const i of ROOMT[r])
          if (walkable(i) && !m.vis[i] && !m.fire[i] && !personAt(i)) cs.push(i);
    if (cs.length) {
      c.i = pick(cs);
      say('tf', 'Nanu – eine Katze! Sie flitzt mit einem Fauchen davon …');
      SND.cat()
    }
  } else if (!c.seen2) {
    c.seen2 = true;
    say('tf', 'Da sitzt die Katze und duckt sich. Schnell einfangen!')
  }
}

/* ---------- Wege ---------- */
// Kürzester Weg (nach Aktionspunkten) von from zu einer Kachel, für die goal(u) wahr ist
function dijkstra(from, goal) {
  const dist = Array(N).fill(1e9),
    prev = Array(N).fill(-1),
    done = Array(N).fill(0);
  dist[from] = 0;
  for (;;) {
    let u = -1,
      b = 1e9;
    for (let i = 0; i < N; i++)
      if (!done[i] && dist[i] < b) {
        b = dist[i];
        u = i
      } if (u < 0) return null;
    if (goal(u) && u !== from) {
      const p = [];
      for (let v = u; v !== from; v = prev[v]) p.unshift(v);
      return {
        path: p,
        cost: dist[u]
      }
    }
    done[u] = 1;
    for (const n of nb4(u)) {
      if (!canWalk(n)) continue;
      const c = stepCost(n)[0];
      if (dist[u] + c < dist[n]) {
        dist[n] = dist[u] + c;
        prev[n] = u
      }
    }
  }
}

// Weg vom Truppführer zur Kachel to
const findPath = to => {
  const r = dijkstra(S.m.tf, u => u === to);
  return r && r.path
};

// Wie viel Luft braucht der Rückweg nach draußen? (für die Rückzugswarnung)
function exitBar() {
  const m = S.m;
  if (isOut(m.tf)) return 0;
  const r = dijkstra(m.tf, u => isOut(u));
  if (!r) return 0;
  return r.cost * 1.5 + Math.ceil(r.cost / 6) * (2 + breathBase())
}

// Abstand der Kachel n zu Schlauch oder Leine (Abstandsregel: höchstens 4 Felder)
function lineDist(n, hose, lei) {
  const goal = new Set([...hose, ...lei]);
  if (goal.has(n)) return 0;
  let fr = [n];
  const seen = new Set(fr);
  for (let d = 1; d <= 5; d++) {
    const nx = [];
    for (const u of fr)
      for (const v of nb4(u)) {
        if (seen.has(v)) continue;
        seen.add(v);
        if (goal.has(v)) return d;
        if (walkable(v) || MAP[v].t === 'floor') nx.push(v)
      }
    fr = nx
  }
  return 9
}

// Probelauf eines Weges: reichen AP und Schlauch? Liefert Kosten und ggf. den Grund für ein Nein
function simulate(path) {
  const m = S.m;
  let ap = m.ap,
    air = 0,
    k = 0,
    why = '';
  const hose = m.hose.slice(),
    lei = m.leine.slice();
  for (const n of path) {
    const [c, base] = stepCost(n);
    let eff = base;
    if (c > ap) {
      why = 'Nicht genug AP für den ganzen Weg';
      break
    }
    if (m.nozzle) {
      if (hose.length >= 2 && n === hose[hose.length - 2]) {
        hose.pop();
        eff = 3
      } else {
        if (hose.length - 1 >= m.maxHose) {
          why = `Schlauch zu Ende (${m.maxHose} m)`;
          break
        }
        hose.push(n);
        const L = hose.length - 1;
        eff = Math.min(3, base + (L >= 45 ? 2 : L > 15 ? 1 : 0))
      }
    } else if (!isOut(n) && m.leineOn) {
      if (lei.length >= 2 && n === lei[lei.length - 2]) lei.pop();
      else if (lei.length - 1 < 10) lei.push(n)
    }
    ap -= c;
    air += c * eff / 2;
    k++
  }
  return {
    k,
    ap: m.ap - ap,
    air,
    why
  }
}

// Einen Schritt gehen und dabei die Blickrichtung von Truppführer (dF) und Truppmann (dM) merken
function stepTo(n) {
  const m = S.m,
    a0 = m.tf,
    b0 = m.tm;
  stepTo0(n);
  if (m.tf !== a0) m.dF = dirOf(a0, m.tf);
  if (m.tm !== b0) m.dM = dirOf(b0, m.tm)
}

// Einen Schritt gehen: AP und Luft abziehen, Truppmann folgt, Schlauch bzw. Leine verlängern
function stepTo0(n) {
  const m = S.m,
    from = m.tf,
    [c, base] = stepCost(n);
  let eff = base;
  if (m.nozzle) {
    if (m.hose.length >= 2 && n === m.hose[m.hose.length - 2]) {
      m.hose.pop();
      eff = 3;
      if (hoseLen() < m.maxHose) m.hoseEnd = false
    } else {
      m.hose.push(n);
      const L = hoseLen();
      m.hoseMax = Math.max(m.hoseMax | 0, L);
      eff = Math.min(3, base + (L >= 45 ? 2 : L > 15 ? 1 : 0));
      // Truppmann (zieht den Schlauch nach) meldet einmal, wenn die ganze Schlauchlänge verlegt ist
      if (L >= m.maxHose && !m.hoseEnd) {
        m.hoseEnd = true;
        say('tm', `„Schlauch ist zu Ende – alle ${m.maxHose} m verlegt. Mit dem Strahlrohr reicht es nicht weiter.“`)
      }
    }
  } else if (m.leineOn && !isOut(n)) {
    if (m.leine.length >= 2 && n === m.leine[m.leine.length - 2]) m.leine.pop();
    else if (m.leine.length - 1 < 10) m.leine.push(n)
  }
  m.ap -= c;
  airUse(c * eff / 2);
  if (n === m.tm) m.tm = from;
  else {
    let prev = from;
    const t = m.tm;
    m.tm = prev;
    prev = t;
    for (const k of m.fol) {
      const p = m.persons[k],
        q = p.i;
      p.i = prev;
      prev = q
    }
  }
  m.tf = n;
  if (!isOut(from) && isOut(n)) m.lastAir = Math.max(0, Math.round(m.air));
  // Verlässt der Trupp im roten Bereich das Haus, wird der Restdruck je Flasche notiert
  if (!isOut(from) && isOut(n) && !m.may && m.air <= 45) {
    const k = m.t2 ? 1 : 0,
      b = Math.max(0, Math.round(m.air));
    m.red = m.red || [];
    if (m.red[k] == null || b < m.red[k]) {
      m.red[k] = b;
      say('zf', `„Mit ${b} bar raus? Der Restdruckwarner pfeift bei 50 bar!“ (−${RED_PEN * (50 - b)} Punkte)`)
    }
  }
}

// Rettet der Trupp gerade jemanden (tragen oder führen)?
const saving = () => S.m.carry >= 0 || S.m.fol.length > 0;

/** Verstößt der Trupp gegen die Abstandsregel?
 *  Mit Person (tragen oder führen) nie. Ohne Person und ohne Strahlrohr nur, wenn er
 *  mehr als 4 Felder vom Strahlrohr UND mehr als 1 Feld von Schlauch oder Leine weg ist –
 *  am Schlauch entlang zurück zum Strahlrohr ist also immer erlaubt. */
const offLine = () => {
  const m = S.m;
  if (m.nozzle || isOut(m.tf) || saving() || m.may) return false;
  return lineDist(m.tf, m.noz >= 0 ? [m.noz] : [], []) > 4 && lineDist(m.tf, m.hose, m.leine) > 1
};

// Warnung bei Verstoß gegen die Abstandsregel (einmal je Verstoß)
function lineCheck() {
  const m = S.m,
    o = offLine();
  if (o && !m.offWas) say('warn', 'Mehr als 4 Felder vom Strahlrohr entfernt und nicht am Schlauch oder an der Leine – Verstoß gegen die Einsatzregeln! (−100 Punkte je Runde)');
  m.offWas = o
}

// Luft verbrauchen: vom Vorrat abziehen und im Verbrauch zählen
function airUse(b) {
  const m = S.m;
  m.air -= b;
  m.used += b
}
