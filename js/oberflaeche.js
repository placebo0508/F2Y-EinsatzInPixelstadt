/* =====================================================================
   F2Y – Feuer in Pixelstadt · oberflaeche.js
   ---------------------------------------------------------------------
   Alles, was man sieht – außer den Grafiken selbst (sprites.js).

   - Spielbildschirm: Aktionsknöpfe, Infozeile, Funkanzeige, Luftanzeige
   - Zeichnen des Spielfelds: Haus, Fahrzeug, Rauch, Wärmebild, Figuren
   - Einsatzbericht mit Wertung (score) und Dienstgrad
   - Titel, Profil, Gerätehaus (Packen und Kaufen)
   - Pager mit Nokia-Display: eigene 5×7-Pixelschrift, Zeilenumbruch, Blättern
   ===================================================================== */
/* ---------- Oberfläche Spiel ---------- */
// CUR: zurzeit angezeigte Aktionen · radioShow: Funkanzeige sichtbar?
let CUR = [],
  radioShow = false;

// HTML für einen Aktionsknopf mit Kosten (AP · bar) oder dem Grund, warum er gesperrt ist
function btn(o, k) {
  const cost = o.note ? o.note : o.dis ? o.dis : (o.ap ? `${o.ap} AP · ${bar(o.air!=null?o.air:o.ap*(o.e||1)/2)} bar` : o.ap === 0 ? 'frei' : '');
  return `<button class="b ${o.cls||''}" data-k="${k}" ${o.dis?'disabled':''}><span>${o.l}</span><small>${cost}</small></button>`
}

// Text der Infozeile: was ist auf der ausgewählten Kachel? (Raum, Rauch, Tür, Person …)
function infoTxt() {
  const m = S.m,
    s = m.sel;
  if (S.watch) return `<b>Computer-Trupp:</b> ${BOT.say||'macht sich bereit'}${BOT.pause?' · <b>Pause</b>':''}`;
  if (s < 0) return `<b>Tippe ein Feld an.</b> Weg, Türen, Möbel, Personen oder Feuer.`;
  const q = MAP[s];
  if (!m.seen[s] && !isOut(s)) return '<b>Unerkundet.</b> Hier warst du noch nicht.';
  const sm = !isOut(s) && smokeSpace(s) && m.vis[s] ? ' · ' + SMN[m.smoke[s]] : '';
  const fire = m.fire[s] && m.vis[s] ? ' · <b style="color:#ff7a4a">brennt</b>' : '';
  if (isOut(s)) return q.t === 'truck' ? '<b>Löschfahrzeug.</b> Die B-Leitung führt zum Verteiler vor dem Eingang.' : s === VERT ? '<b>Verteiler.</b> Hier beginnt euer Schlauch – ab hier zählt die Länge.' : '<b>Straße.</b> Draußen ist die Luft frei.';
  if (q.t === 'wall') return '<b>Wand.</b>';
  if (q.t === 'win') return `<b>Fenster</b> · ${({zu:'geschlossen',offen:'offen',geplatzt:'geplatzt'})[m.wins[s]]}`;
  if (q.t === 'door') {
    if (q.haus) return q.rolltor ? '<b>Rolltor</b> · offen' : '<b>Haustür</b> · offen';
    const d = m.doors[s],
      r = otherRoom(s);
    const st = {
      open: 'offen',
      closed: 'geschlossen',
      locked: d.known ? 'abgeschlossen' : 'geschlossen',
      kaputt: 'aufgebrochen',
      burnt: 'durchgebrannt'
    } [d.st];
    return `<b>Tür ${r?RZU[r]:''}</b> · ${st}${d.v?' · Rauchvorhang':''}${d.chk?' · geprüft: '+d.chk:''}${m.hose.includes(s)?' · Schlauch liegt drin':''}${sm}`
  }
  const p = personAt(s);
  if (p && m.vis[s]) return `<b>${p.k==='child'?'Kind':(p.n||'Person')+(p.st==='lying'?', bewusstlos':p.st==='crouch'?', ansprechbar':', folgt dem Trupp')}</b>${p.hood?' · mit Fluchthaube':''} · Zustand ${Math.round(p.hp/5)} %${sm}`;
  if (m.cat && m.cat.i === s && m.cat.st === 'free' && m.vis[s]) return '<b>Katze</b> · flink und verängstigt';
  if (q.f >= 0) {
    const k = FURN[q.f][0];
    return `<b>${M[k].n}</b>${VERSTECK[k]?(m.searched.includes(q.f)?' · durchsucht':' · Versteck, kann durchsucht werden'):''}${fire}${sm}`
  }
  return `<b>${RN[q.room]}</b>${fire}${sm}`
}

// Spielbildschirm auffrischen: Kopfzeile, Infozeile, Knöpfe, Funk, Luftanzeige
function ui() {
  const m = S.m;
  if (!m || S.scr !== 'game') return;
  if (S.sim) {
    $('kv').innerHTML = `<span>Runde</span><b>${m.round}</b><span>Lüfter</span><b>${m.fan?'läuft':'aus'}</b><span>Ansicht</span><b>${m.wbk?'Wärmebild':'normal'}</b><span>Ablauf</span><b>${m.over?'beendet':SIM.pause?'Pause':'läuft'}</b>`;
    $('info').innerHTML = simInfo();
    const ops = options(),
      gl = globals();
    CUR = [...ops, ...gl];
    $('acts').innerHTML = ops.map((o, k) => btn(o, k)).join('');
    $('glob').innerHTML = gl.map((o, k) => btn(o, k + ops.length)).join('');
    radio();
    return
  }
  const N0 = m.persons.length,
    sv = m.persons.filter(p => p.st === 'out').length;
  $('kv').innerHTML = `<span>Runde</span><b>${m.round}</b><span>Schlauch</span><b>${m.nozzle?hoseLen()+' / '+m.maxHose+' m':'abgelegt'}</b><span>Gerettet</span><b>${sv} / ${N0}</b>${m.cat&&m.cat.ran?`<span>Katze</span><b>${({free:'entdeckt',carried:'dabei',out:'gerettet'})[m.cat.st]}</b>`:''}${m.kit.wbk?`<span>Wärmebild</span><b>${m.wbk?'an':'aus'} · ${m.bat} R</b>`:''}${m.rt?`<span>Zus. Trupp</span><b>${({ready:'bereit',in:'geht vor',carry:'rettet',home:'kommt zurück',used:'war im Einsatz'})[m.rt.st]}</b>`:''}${S.watch?'':`<span>Leben</span><b>${livesHtml(STORE.lives)}</b>`}`;
  $('pips').innerHTML = Array.from({
    length: 9
  }, (_, k) => `<i class="${k<m.ap?'on':''}"></i>`).join('');
  $('apn').textContent = m.ap + ' AP';
  $('info').innerHTML = infoTxt();
  const ops = options(),
    gl = globals();
  CUR = [...ops, ...gl];
  $('acts').innerHTML = ops.map((o, k) => btn(o, k)).join('');
  $('glob').innerHTML = gl.map((o, k) => btn(o, k + ops.length)).join('');
  gauge();
  radio()
}

// Funkanzeige mit Bild des Sprechers und dem letzten Funkspruch
function radio() {
  const m = S.m,
    el = $('radio'),
    last = m.msgs[m.msgs.length - 1];
  if (!last || !radioShow) {
    el.classList.remove('on');
    return
  }
  const set = m.msgs.filter(x => x.b === last.b).slice(-3),
    lead = set.find(x => x.t === 'warn') || set.find(x => x.t === 'el' || x.t === 'ff' || x.t === 'zf' || x.t === 'asu') || last;
  const AV = {
    el: 'img/el.webp',
    ff: 'img/ff.webp',
    zf: 'img/zf.webp',
    asu: 'img/asu.webp',
    // Meldungen des Trupps: der Atemschutzgeräteträger aus dem Gerätehaus
    tf: 'img/trupp.webp',
    tm: 'img/trupp.webp',
    warn: S.sim ? null : 'img/trupp.webp'
  };
  const WHO = {
      el: ['Einsatzleiter', SP.el],
      ff: ['Fahrzeugführer', SP.ff],
      zf: ['Zugführer', SP.zf],
      asu: ['Atemschutzüberwachung', SP.ff],
      tf: ['Truppführer', SP.tf],
      tm: ['Truppmann', SP.tf],
      warn: ['Achtung', S.sim ? SP.f1 : SP.tf],
      sim: ['Brandverlauf', SP.f1],
      nb: [LEVEL.nbName || 'Nachbarin', SP.kid]
    },
    who = WHO[lead.t] || WHO.tf;
  el.className = 'radio on' + (set.some(x => x.t === 'warn') ? ' warn' : '');
  el.innerHTML = `${AV[lead.t]?`<img class="av" src="${AV[lead.t]}" alt="">`:'<canvas width="16" height="16"></canvas>'}<div><p style="color:var(--yel);font-size:13px">${who[0]} · Runde ${last.r} <span style="float:right;color:var(--mut)">✕</span></p>${set.map(x=>`<p>${x.t!==lead.t?'<b>'+WHO[x.t][0]+':</b> ':''}${x.x}</p>`).join('')}</div>`;
  const cv = el.querySelector('canvas');
  if (cv) cv.getContext('2d').drawImage(who[1], 0, 0)
}

// Rundes Manometer der Atemluft (0–300 bar, roter Bereich ab Warnsignal)
function gauge() {
  const m = S.m,
    c = $('gauge'),
    g = c.getContext('2d'),
    cx = 88,
    cy = 88,
    R0 = 80;
  g.clearRect(0, 0, 176, 176);
  const ang = v => (135 + v / 300 * 270) * Math.PI / 180;
  g.fillStyle = K;
  g.beginPath();
  g.arc(cx, cy, R0 + 6, 0, 7);
  g.fill();
  g.fillStyle = '#f8f1dc';
  g.beginPath();
  g.arc(cx, cy, R0, 0, 7);
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = '#e82a2a';
  g.beginPath();
  g.arc(cx, cy, R0 - 10, ang(0), ang(55));
  g.stroke();
  g.strokeStyle = K;
  g.lineWidth = 3;
  for (let v = 0; v <= 300; v += 50) {
    const a = ang(v);
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (R0 - 4), cy + Math.sin(a) * (R0 - 4));
    g.lineTo(cx + Math.cos(a) * (R0 - 18), cy + Math.sin(a) * (R0 - 18));
    g.stroke()
  }
  const ex = Math.min(300, 2 * exitBar() + 10);
  if (!isOut(m.tf)) {
    const a = ang(ex);
    g.strokeStyle = '#e8b000';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (R0 - 2), cy + Math.sin(a) * (R0 - 2));
    g.lineTo(cx + Math.cos(a) * (R0 - 24), cy + Math.sin(a) * (R0 - 24));
    g.stroke()
  }
  const a = ang(Math.max(0, m.air));
  g.strokeStyle = '#1d1330';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(a) * (R0 - 16), cy + Math.sin(a) * (R0 - 16));
  g.stroke();
  g.fillStyle = K;
  g.beginPath();
  g.arc(cx, cy, 8, 0, 7);
  g.fill();
  g.font = '700 30px "Silkscreen","Pixelify Sans",sans-serif';
  g.textAlign = 'center';
  g.fillStyle = m.air <= 55 ? '#c81c1c' : K;
  g.fillText(Math.max(0, Math.round(m.air)), cx, cy + 48);
  g.font = '600 18px "Pixelify Sans",sans-serif';
  g.fillText('bar', cx, cy + 66)
}

/* ---------- Zeichnen ---------- */
// Zeichenfläche des Spielfelds (ohne Glätten, damit die Pixel scharf bleiben)
const cv = $('cv'),
  ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

// Zwischengespeicherte Ebenen: Boden/Möbel (base), Wände (wallsC); baseVer = gezeichnete Version
let base = null,
  wallsC = null,
  baseVer = -1,
  frame = 0;

// Offenes Rolltor (Werkstatt): oben die aufgerollte Walze, an den Seiten gelb-schwarze Kanten
function rolltorDraw(g, x, y) {
  const {
    r
  } = G(g),
    X = x * T,
    Y = y * T;
  r(X, Y, 16, 4, K);
  r(X, Y + 1, 16, 2, '#9a9ab0');
  r(X, Y + 1, 16, 1, '#c8c8d8');
  const L = !(MAP[id(x - 1, y)] || {}).rolltor,
    Rt = !(MAP[id(x + 1, y)] || {}).rolltor;
  for (let j = 4; j < 16; j += 2) {
    if (L) r(X, Y + j, 2, 2, (j >> 1) % 2 ? '#ffd800' : K);
    if (Rt) r(X + 14, Y + j, 2, 2, (j >> 1) % 2 ? '#ffd800' : K)
  }
}

// Untere Ebene: Rasen, Straße, Böden, Möbel, Pfützen, Brandspuren, Fenster und Türen
function buildBase(m) {
  const c = off(W, H),
    g = c.getContext('2d');
  const {
    r,
    ol
  } = G(g);
  for (let y = HR; y < R; y++)
    for (let x = 0; x < C; x++) FLOOR.aussen(g, x, y);
  r(0, HR * T, W, 2, '#6a7080');
  for (let i = 0; i < C * HR; i++) {
    const x = tx(i),
      y = ty(i),
      q = MAP[i];
    if (q.t === 'floor') FLOOR[q.fl](g, x, y);
    else wallBg(g, x, y)
  }
  FURN.forEach(([k, x, y], n) => {
    if (!(m.gas && m.gas[n] && m.gas[n].st === 'weg')) M[k].d(g, x * T, y * T)
  });
  for (let i = 0; i < N; i++)
    if (m.burnt[i]) scorch(g, tx(i), ty(i));
  for (const i in m.puddle || {}) puddle(g, tx(+i), ty(+i), m.puddle);
  if (!S.sim) {
    const X = tx(PLANE[0]) * T - 2,
      Y = ty(PLANE[0]) * T + 2,
      w = 2 * T + 4,
      h = T + 2;
    r(X, Y, w, h, K);
    r(X + 1, Y + 1, w - 2, h - 2, '#ffd800');
    r(X + 1, Y + 1, w - 2, 1, '#fff3a0');
    r(X + w / 2, Y + 1, 1, h - 2, '#d8b000');
    [
      [2, 2],
      [w - 3, 2],
      [2, h - 3],
      [w - 3, h - 3]
    ].forEach(([a, b]) => r(X + a - 1, Y + b - 1, 2, 2, '#5a5a70'))
  }
  const TX = 2,
    TY = HR * T;
  if (!S.sim) truck(g, TX, TY);
  if (m.fan) {
    const fx = LEVEL.luefter[0] * T,
      fy = LEVEL.luefter[1] * T + 1;
    ol(fx + 1, fy + 1, 14, 14, '#5a5a70');
    ol(fx + 3, fy + 3, 10, 10, '#c8c8d8');
    r(fx + 7, fy + 4, 2, 8, '#5a5a70');
    r(fx + 4, fy + 7, 8, 2, '#5a5a70');
    r(fx + 7, fy + 7, 2, 2, '#e82a2a')
  }
  return c
}

// Pixelbild des Löschfahrzeugs (eingebettet)
const LFIMG = new Image();
LFIMG.onload = () => {
  base = null
};
LFIMG.src = 'data:image/png;base64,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';

// Löschfahrzeug mit Schriftzug „LF 10“ auf der Fahrerkabine
function truck(g, TX, TY) {
  const {
    r
  } = G(g);
  r(TX + 2, TY + 29, 78, 3, 'rgba(24,16,24,.35)');
  if (LFIMG.complete && LFIMG.naturalWidth) g.drawImage(LFIMG, TX, TY);
  r(TX + 9, TY + 11, 18, 7, '#e83c28');
  const F = {
    L: ['1..', '1..', '1..', '1..', '111'],
    F: ['111', '1..', '11.', '1..', '1..'],
    1: ['.1.', '11.', '.1.', '.1.', '111'],
    0: ['111', '1.1', '1.1', '1.1', '111']
  };
  let fx = 11;
  for (const ch of 'LF10') {
    F[ch].forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '1') r(TX + fx + x, TY + 12 + y, 1, 1, '#ffffff')
    }));
    fx += 4
  }
}

// Obere Ebene: Wände und hohe Möbel
function buildWalls(m) {
  const c = off(W, H),
    g = c.getContext('2d');
  for (let i = 0; i < C * HR; i++) {
    const x = tx(i),
      y = ty(i),
      q = MAP[i];
    if (q.t === 'wall') strip(g, x, y);
    else if (q.t === 'win') winDraw(g, x, y, m.wins[i], q.vert);
    else if (q.t === 'door') {
      if (q.rolltor) {
        rolltorDraw(g, x, y);
        continue
      }
      if (q.haus) {
        doorDraw(g, x, y, '', false, true);
        continue
      }
      const d = m.doors[i];
      const st = d.v ? 'vorhang' : d.st === 'open' ? 'offen' : (d.st === 'closed' || d.st === 'locked') ? 'zu' : 'kaputt';
      doorDraw(g, x, y, st, q.vert)
    }
  }
  return c
}

// Rauch-Ebene: eigene Zeichenfläche, auf der der Rauch weich verlaufend und gerastert entsteht
// SW×SH: Rauchraster in halben Kacheln
let SC, SCX, SID, CV, NA, NQ, NC, SW, SH;

// Maske: wo darf Rauch erscheinen? (nur im Haus, nicht auf Wänden)
let SMASK = null;

/** Nach einem Einsatzwechsel (useLevel): Spielfeldgröße und alle
 *  zwischengespeicherten Ebenen passend zum neuen Grundriss neu anlegen. */
function resetLayers() {
  SW = 2 * C;
  SH = 2 * HR;
  SC = off(W, HR * T);
  SCX = SC.getContext('2d');
  SID = SCX.createImageData(W, HR * T);
  CV = new Float32Array(SW * SH);
  NA = new Float32Array(W);
  NQ = new Float32Array(W);
  NC = new Float32Array(2 * W);
  SMASK = null;
  QS = null;
  base = null;
  wallsC = null;
  baseVer = -1;
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
    ctx.imageSmoothingEnabled = false
  }
}
resetLayers();

// Rauchmaske einmalig berechnen
function smokeMask() {
  if (SMASK) return SMASK;
  const qs = quadSrc();
  SMASK = new Uint8Array(W * HR * T);
  for (let py = 0; py < HR * T; py++)
    for (let px = 0; px < W; px++) {
      const i = id(px >> 4, py >> 4);
      SMASK[py * W + px] = MAP[i].t === 'floor' || qs[i][((py >> 3) & 1) * 2 + ((px >> 3) & 1)] >= 0 ? 1 : 0
    }
  return SMASK
}

// Rauch zeichnen: Dichte je Kachel weich verlaufen lassen, Bayer-Raster, langsames Wabern
function smokeLayer(m, V, t) {
  const qs = quadSrc(),
    MK = smokeMask();
  let anyS = false;
  for (let cy = 0; cy < SH; cy++)
    for (let cx = 0; cx < SW; cx++) {
      const i = id(cx >> 1, cy >> 1),
        q = MAP[i];
      let v = 0;
      if (q.t === 'floor' || (q.t === 'door' && smokeSpace(i))) v = V[i] ? m.smoke[i] : 0;
      else {
        const s = qs[i][(cy & 1) * 2 + (cx & 1)];
        if (s >= 0 && V[s]) v = m.smoke[s]
      }
      CV[cy * SW + cx] = v;
      if (v) anyS = true
    }
  const d = SID.data;
  d.fill(0);
  if (anyS) {
    for (let x = 0; x < W; x++) {
      NA[x] = Math.sin(x * .55 + t * 1.7 + Math.sin(x * .13 + t * .6));
      NQ[x] = Math.sin(x * .47 - t * 1.3)
    }
    for (let k = 0; k < 2 * W; k++) NC[k] = Math.sin(k * .23 + t * .9);
    const sh = (t * 3) | 0;
    for (let py = 0; py < HR * T; py++) {
      const fy = Math.min(SH - 1, Math.max(0, (py - 3.5) / 8)),
        y0 = fy | 0,
        y1 = Math.min(SH - 1, y0 + 1),
        wy = fy - y0;
      for (let px = 0; px < W; px++) {
        const fx = Math.min(SW - 1, Math.max(0, (px - 3.5) / 8)),
          x0 = fx | 0,
          x1 = Math.min(SW - 1, x0 + 1),
          wx = fx - x0;
        const a = CV[y0 * SW + x0],
          b = CV[y0 * SW + x1],
          c = CV[y1 * SW + x0],
          e = CV[y1 * SW + x1];
        if (!(a || b || c || e) || !MK[py * W + px]) continue;
        const v = (a * (1 - wx) + b * wx) * (1 - wy) + (c * (1 - wx) + e * wx) * wy + (NA[px] + NQ[py] + NC[px + py]) * .24;
        if (BY[py & 3][px & 3] >= v * 4.3) continue;
        const k = (py * W + px) * 4,
          lt = (px + py + sh) % 3;
        d[k] = lt ? 90 : 124;
        d[k + 1] = lt ? 90 : 124;
        d[k + 2] = lt ? 110 : 146;
        d[k + 3] = 255
      }
    }
  }
  SCX.putImageData(SID, 0, 0);
  return SC
}

// Farbverlauf des Wärmebilds (kalt dunkelblau → heiß weiß)
const LUT = (() => {
  const st = [
      [0, [11, 6, 32]],
      [.25, [58, 16, 96]],
      [.45, [160, 32, 106]],
      [.62, [232, 64, 42]],
      [.8, [255, 160, 32]],
      [.92, [255, 224, 96]],
      [1, [255, 255, 255]]
    ],
    o = [];
  for (let k = 0; k < 64; k++) {
    const v = k / 63;
    let a = st[0],
      b = st[st.length - 1];
    for (let j = 0; j < st.length - 1; j++)
      if (v >= st[j][0] && v <= st[j + 1][0]) {
        a = st[j];
        b = st[j + 1];
        break
      } const t = (v - a[0]) / ((b[0] - a[0]) || 1);
    o.push(a[1].map((c, i) => Math.round(c + (b[1][i] - c) * t)))
  }
  return o
})();

// Temperatur einer Kachel fürs Wärmebild (Feuer, Nähe zum Feuer, Raumhitze)
function tileTemp(i) {
  const m = S.m,
    q = MAP[i];
  if (m.fire[i]) return 1;
  if (nb4(i).some(n => m.fire[n])) return .72;
  if (q.t === 'wall' || q.t === 'win') return .05;
  const r = q.room || (q.sides && MAP[q.sides[0]].room);
  return .1 + (m.heat[r] || 0) / 12 * .5
}

// Wärmebild über das Spielfeld legen
function thermal(V) {
  const img = ctx.getImageData(0, 0, W, HR * T),
    d = img.data;
  for (let i = 0; i < C * HR; i++) {
    if (!V[i]) continue;
    const t = tileTemp(i),
      x0 = tx(i) * T,
      y0 = ty(i) * T;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const k = ((y0 + y) * W + x0 + x) * 4,
          L = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255,
          c = LUT[Math.round(Math.min(1, t * .78 + L * .22) * 63)];
        d[k] = c[0];
        d[k + 1] = c[1];
        d[k + 2] = c[2]
      }
  }
  ctx.putImageData(img, 0, 0)
}

// Linie in mehreren Schichten zeichnen (Schlauch, Leine, Wegvorschau)
function line(pts, styles) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [w, c] of styles) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.stroke()
  }
}

// Figur auf Kachel i zeichnen; dy schneidet unten ab
function spr(img, i, dy = 0) {
  const x = tx(i) * T,
    y = ty(i) * T;
  if (dy > 0) ctx.drawImage(img, 0, 0, 16, 16 - dy, x, y + dy, 16, 16 - dy);
  else ctx.drawImage(img, x, y + dy)
}

// Rollover: flackernde Flammenpixel in der Rauchschicht belüfteter, heißer Brandräume
function rollFlames(m, V) {
  const COL = ['#ffd800', '#ff9a2a', '#e82a2a', '#ff7010'];
  for (const r in RN) {
    if (!rollover(r)) continue;
    for (const i of ROOMT[r]) {
      if (!V[i] || m.smoke[i] < 2 || m.fire[i]) continue;
      for (let k = 0; k < 4; k++) {
        const h = (i * 37 + k * 101 + (frame >> 1) * 53) % 256;
        if (h % 3 === 0) continue;
        ctx.fillStyle = COL[(h >> 2) % 4];
        ctx.fillRect(tx(i) * T + (h % 14) + 1, ty(i) * T + ((h >> 4) % 8) + 1, 2, 1)
      }
    }
  }
}

// Rauchwölkchen an Türritzen: der Lüfter drückt ohne Abluft Rauch durch geschlossene Türen
function puffDraw(m, V) {
  for (const [d, t] of m.puffs || []) {
    if (!V[d] && !V[t]) continue;
    const x0 = tx(d) * T + 8,
      y0 = ty(d) * T + 8,
      dx = tx(t) - tx(d),
      dy = ty(t) - ty(d);
    for (let k = 0; k < 3; k++) {
      const ph = (frame + k * 3) % 9,
        x = Math.round(x0 + dx * (3 + ph) + (dy ? (k - 1) * 4 : 0)),
        y = Math.round(y0 + dy * (3 + ph) - ph * .7 + (dx ? (k - 1) * 4 : 0)),
        s = ph < 6 ? 3 : 2;
      ctx.fillStyle = ph < 6 ? '#7a7a90' : '#5a5a70';
      ctx.fillRect(x - 1, y - 1, s + 1, s + 1);
      ctx.fillStyle = ph < 3 ? '#e8e8f0' : '#c8c8d8';
      ctx.fillRect(x, y, s - 1, s - 1)
    }
  }
}

/** Strömungspfeile des Lüfters (nur im Brandverlauf): kleine helle Pfeile auf jeder zweiten
 *  Kachel des Luftstroms, die langsam in Strömungsrichtung wandern. */
function flowDraw(m) {
  const F = fanFlow();
  if (!F || !F.nx) return;
  const ph = (frame >> 3) % 4;
  // Pfeil als Pixelmuster in Blickrichtung rechts: [vor, quer]
  const P = [[-4, 0], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [2, -1], [2, 1], [1, -2], [1, 2], [0, -3], [0, 3]];
  for (let i = 0; i < N; i++) {
    const t = F.nx[i];
    if (t < 0 || (tx(i) + ty(i)) % 2) continue;
    const dx = tx(t) - tx(i),
      dy = ty(t) - ty(i),
      cx = tx(i) * T + 8 + dx * (ph - 1),
      cy = ty(i) * T + 8 + dy * (ph - 1);
    // erst ein dunkler Schatten, dann der helle Pfeil (px/py steht quer zur Richtung)
    [['#1a3050', 1], ['#d8f6ff', 0]].forEach(([c, o]) => {
      ctx.fillStyle = c;
      for (const [a, b] of P) ctx.fillRect(cx + dx * a - dy * b + o, cy + dy * a + dx * b + o, 1, 1)
    })
  }
}

// Ein Bild zeichnen: Ebenen, Feuer, Rauch, Schlauch, Personen, Trupp, Auswahl und Vorschau
function draw() {
  if (S.scr !== 'game' || !S.m) return;
  const m = S.m,
    g = ctx,
    V = m.vis,
    th = m.wbk && m.bat > 0;
  frame++;
  if (baseVer !== m.ver || !base) {
    base = buildBase(m);
    wallsC = buildWalls(m);
    baseVer = m.ver
  }
  g.drawImage(base, 0, 0);
  if (!S.sim) {
    const TX = 2,
      TY = HR * T,
      on = frame % 4 < 2;
    g.fillStyle = on ? '#c8e8ff' : '#3a8aff';
    g.fillRect(TX + 13, TY + 7, 3, 3);
    g.fillStyle = on ? '#3a8aff' : '#c8e8ff';
    g.fillRect(TX + 13, TY + 19, 3, 3)
  }
  const ctr = i => [tx(i) * T + 8, ty(i) * T + 8];
  if (!S.sim) {
    // B-Leitung vom Fahrzeug zum Verteiler vor dem Eingang (zählt nicht zur Schlauchlänge)
    const vx = tx(VERT) * T + 8,
      vy = ty(VERT) * T + 8,
      y0 = HR * T + 16;
    line([
      [83, y0],
      [vx, y0],
      [vx, vy]
    ], [
      [6, K],
      [4, '#e8e0c8'],
      [1.5, '#ffffff']
    ]);
    const X = tx(VERT) * T + 3,
      Y = ty(VERT) * T + 5;
    g.fillStyle = K;
    g.fillRect(X, Y, 10, 7);
    g.fillStyle = '#c8c8d8';
    g.fillRect(X + 1, Y + 1, 8, 5);
    g.fillStyle = '#e82a2a';
    g.fillRect(X + 1, Y + 1, 2, 2);
    g.fillRect(X + 4, Y + 1, 2, 2);
    g.fillRect(X + 7, Y + 1, 2, 2)
  }
  if (!S.sim) line([
    ...m.hose.map(ctr)
  ], [
    [5, K],
    [3, '#ffd800'],
    [1, '#fff3a0']
  ]);
  if (m.leine.length > 1) {
    line(m.leine.map(ctr), [
      [3.2, K],
      [1.6, '#ffffff']
    ]);
    ctx.setLineDash([2, 2]);
    line(m.leine.map(ctr), [
      [1.6, '#3a8aff']
    ]);
    ctx.setLineDash([])
  }
  if (!m.nozzle && m.noz >= 0) {
    const [x, y] = ctr(m.noz);
    g.fillStyle = K;
    g.fillRect(x - 4, y - 3, 9, 6);
    g.fillStyle = '#c8c8d8';
    g.fillRect(x - 3, y - 2, 7, 4);
    g.fillStyle = '#e82a2a';
    g.fillRect(x - 3, y - 2, 2, 4)
  }
  const fi = frame >> 1;
  for (let i = 0; i < N; i++)
    if (m.fire[i] && V[i]) g.drawImage((i + fi) % 2 ? SP.f1 : SP.f2, tx(i) * T, ty(i) * T - 1);
  if (th) {
    g.drawImage(wallsC, 0, 0);
    thermal(V)
  } else {
    g.drawImage(smokeLayer(m, V, performance.now() / 1000), 0, 0);
    rollFlames(m, V);
    g.drawImage(wallsC, 0, 0)
  }
  puffDraw(m, V);
  if (S.sim) flowDraw(m);
  const P = th ? TS : SP,
    crawl = i => !isOut(i) && m.smoke[i] >= 2;
  m.persons.forEach(p => {
    if (p.st === 'lying' && V[p.i]) spr(th ? TS.pers : persSpr(p, 'L'), p.i);
    if (p.st === 'crouch' && V[p.i]) spr(th ? TS.adC : persSpr(p, 'C'), p.i);
    if (p.st === 'follow') spr(p.k === 'child' ? (th ? TS.kid : p.hood ? SP.kidH : SP.kid) : (th ? TS.adU : persSpr(p, 'U')), p.i, crawl(p.i) ? 2 : 0)
  });
  if (m.cat && m.cat.st === 'free' && V[m.cat.i]) spr(P.cat, m.cat.i);
  if (!S.sim) {
    // Sicherheitstrupp: wartet auf der Plane oder läuft nach einem Mayday zum Trupp
    spr(SP.st1, m.may ? m.may.a : PLANE[0], -2);
    spr(SP.st2, m.may ? m.may.b : PLANE[1], -2)
  }
  if (m.rt) {
    const t = m.rt,
      sh = i => isOut(i) || V[i];
    const rd = t.b != null && t.b !== t.a && !(t.a === PLANE[2] && t.b === PLANE[3]) ? dirOf(t.b, t.a) : 'u';
    if (sh(t.b)) spr(t.b === PLANE[3] ? SP.rt2 : SP.rtD[rd], t.b, crawl(t.b) ? 3 : -2);
    if (sh(t.a)) {
      spr(t.a === PLANE[2] ? SP.rt1 : SP.rtD[rd], t.a, crawl(t.a) ? 3 : -2);
      if (t.st === 'carry') {
        const p = m.persons[t.p];
        g.drawImage(persSpr(p, 'L'), tx(t.a) * T, ty(t.a) * T - 9)
      }
    }
  }
  if (!S.sim) spr(P.tmD[m.dM || 'u'], m.tm, crawl(m.tm) ? 3 : -2);
  if (m.cat && m.cat.st === 'carried') {
    const x = tx(m.tm) * T,
      y = ty(m.tm) * T;
    g.drawImage(P.cat, 4, 4, 10, 12, x + 6, y - 2, 8, 10)
  }
  if (!S.sim) spr(P.tfD[m.dF || 'u'], m.tf, crawl(m.tf) ? 3 : -3);
  if (m.carry >= 0) {
    const p = m.persons[m.carry];
    g.drawImage(th ? TS.pers : persSpr(p, 'L'), tx(m.tf) * T, ty(m.tf) * T - 9)
  }
  for (let i = 0; i < C * HR; i++) {
    if (!m.seen[i]) {
      g.fillStyle = '#0b0716';
      g.fillRect(tx(i) * T, ty(i) * T, T, T)
    } else if (!V[i]) {
      g.fillStyle = 'rgba(12,8,28,.62)';
      g.fillRect(tx(i) * T, ty(i) * T, T, T)
    }
  }
  for (const i of DOORS) {
    const d = m.doors[i];
    if (!m.seen[i] || MAP[i].haus) continue;
    const closed = d.st === 'closed' || d.st === 'locked';
    const x = tx(i) * T,
      y = ty(i) * T;
    if (closed && d.chk) {
      g.fillStyle = K;
      g.fillRect(x + 5, y - 1, 6, 6);
      g.fillStyle = {
        kalt: '#3a8aff',
        warm: '#ff9a2a',
        heiß: '#e82a2a'
      } [d.chk];
      g.fillRect(x + 6, y, 4, 4)
    }
    if (d.st === 'locked' && d.known) {
      g.fillStyle = K;
      g.fillRect(x + 4, y + 10, 8, 6);
      g.fillStyle = '#ffd800';
      g.fillRect(x + 5, y + 11, 6, 4)
    }
  }
  if (m.call && m.call.r === m.round) {
    const dx = tx(m.call.to) - tx(m.tf),
      dy = ty(m.call.to) - ty(m.tf);
    const [x, y] = ctr(m.tf);
    g.fillStyle = '#ffd800';
    g.strokeStyle = K;
    g.lineWidth = 1;
    g.beginPath();
    if (Math.abs(dx) >= Math.abs(dy)) {
      const s = Math.sign(dx) || 1;
      g.moveTo(x + s * 14, y);
      g.lineTo(x + s * 9, y - 5);
      g.lineTo(x + s * 9, y + 5)
    } else {
      const s = Math.sign(dy) || 1;
      g.moveTo(x, y + s * 14);
      g.lineTo(x - 5, y + s * 9);
      g.lineTo(x + 5, y + s * 9)
    }
    g.closePath();
    g.fill();
    g.stroke()
  }
  const pv = m.prev;
  if (pv) {
    pv.path.forEach((n, k) => {
      const [x, y] = ctr(n);
      g.fillStyle = K;
      g.fillRect(x - 2, y - 2, 5, 5);
      g.fillStyle = k < pv.k ? '#ffd800' : '#e82a2a';
      g.fillRect(x - 1, y - 1, 3, 3)
    })
  }
  if (m.sel >= 0) {
    const x = tx(m.sel) * T,
      y = ty(m.sel) * T;
    g.strokeStyle = frame % 4 < 2 ? '#ffd800' : '#fff6a0';
    g.lineWidth = 2;
    g.strokeRect(x + 1, y + 1, T - 2, T - 2)
  }
}

/* ---------- Einsatzbericht ---------- */
/** Wertung des Einsatzes: Luft × Aufgaben, Personen (1000, durch zusätzlichen Trupp 600),
 *  Zustand, Fluchthauben, Katze, Feuer aus, rauchfreie Räume, Tempo – abzüglich Strafen.
 *  Liefert Punkte, Prozent der Höchstpunktzahl und den erreichten Dienstgrad. */
function score() {
  const m = S.m,
    rows = [],
    add = (a, b, p) => rows.push([a, b, p]);
  const out = m.persons.filter(p => p.st === 'out'),
    Np = m.persons.length,
    fireOut = !m.fire.some(Boolean),
    catOut = !!m.cat && m.cat.st === 'out';
  const clean0 = fireOut ? Object.keys(RN).filter(r => ROOMT[r].every(i => !m.smoke[i])).length : 0;
  const task = Math.min(1, (out.length * 1500 + (catOut ? 250 : 0) + (fireOut ? 500 : 0) + clean0 * 100) / (Np * 1500 + 500 + Object.keys(RN).length * 100));
  // Auftrag: bis 1800 Punkte je nach erledigtem Anteil. Luftverbrauch zählt nicht mehr –
  // nur wer im roten Bereich (≤ 45 bar) das Haus verlässt, verliert Punkte (siehe unten).
  add('Einsatzauftrag', `${Math.round(task*100)} % erledigt`, Math.round(1800 * task));
  // Restluft-Bonus: Druck beim letzten Verlassen des Hauses, nur wenn der Trupp draußen ist
  if (isOut(m.tf) && m.lastAir != null && !m.may) {
    const rb = Math.min(RESTMAX, Math.max(0, m.lastAir - 50) * REST_PT);
    if (rb) add('Restluft-Bonus', `${m.lastAir} bar beim Verlassen × ${Math.round(task*100)} % erledigt`, Math.round(rb * task))
  }
  const rtn = out.filter(p => p.rt).length;
  add('Personen gerettet', `${out.length} / ${Np}${rtn?` (${rtn} durch zus. Trupp)`:''}`, 1000 * (out.length - rtn) + 600 * rtn);
  if (out.length) add('Zustand der Geretteten', `${Math.round(out.reduce((s,p)=>s+p.hp,0)/out.length/5)} %`, out.reduce((s, p) => s + Math.round(p.hp), 0));
  const hd = out.filter(p => p.hood).length;
  if (hd) add('Mit Fluchthaube gerettet', hd, 100 * hd);
  if (catOut) add('Bonus: Katze gerettet', 'Überraschung!', 250);
  add('Brandherd gelöscht', fireOut ? 'ja' : 'nein', fireOut ? 500 : 0);
  const clean = clean0;
  add('Rauchfreie Räume', fireOut ? `${clean} / ${Object.keys(RN).length}` : 'zählt erst, wenn das Feuer aus ist', 100 * clean);
  const all = out.length === Np && fireOut;
  if (all && m.round < 25) add('Schnell fertig', `${m.round} Runden`, (25 - m.round) * 20);
  // Missachtete Einsatzgrundsätze
  if (m.pen.feuer) add('Grundsatz: am Feuer vorbeigegangen', `${m.pen.feuer} Runde${m.pen.feuer>1?'n':''} Feuer in Sicht, nicht gelöscht`, -Math.min(500, 100 * m.pen.feuer));
  if (m.pen.regel) add('Grundsatz: Abstand zu Strahlrohr, Schlauch, Leine', `${m.pen.regel} Runde${m.pen.regel>1?'n':''} zu weit entfernt`, -Math.min(500, 50 * m.pen.regel));
  // Restdruck: je Flasche der niedrigste Druck beim Verlassen des Hauses, wenn er ≤ 45 bar war
  (m.red || []).forEach((b, k) => {
    if (b != null) add('Grundsatz: Rückzug zu spät' + (m.red.length > 1 ? ` (${k ? 'zweiter' : 'erster'} Trupp)` : ''), `mit ${b} bar draußen – Restdruckwarner pfeift bei 50 bar`, -RED_PEN * (50 - b))
  });
  if (m.pen.wasser) add('Wasserschaden', `${m.pen.wasser}×`, -Math.min(500, 25 * m.pen.wasser));
  if (m.pen.halligan) add('Unnötig aufgebrochen', `${m.pen.halligan}×`, -50 * m.pen.halligan);
  if (m.pen.durch) add('Rauchgasexplosion ausgelöst', `${m.pen.durch}×`, -300 * m.pen.durch);
  if (m.pen.trupp2) add('Zweiter Trupp nötig', '', -200);
  if (m.pen.sich) add('Sicherheitstrupp musste retten', '', -1000);
  if (m.pen.may) add('Mayday: Sicherheitstrupp hat euch geholt', '', -1000);
  const nFan = Object.keys(m.fanBad || {}).length;
  if (nFan) add('Falsche Lüftungstaktik', `${nFan} Raum${nFan>1?'e':''} vom Lüfter verraucht`, -100 * nFan);
  const nDmg = Object.keys(m.dmg).length;
  if (m.diff === 'l' && nDmg) add('Unnötig verraucht', `${nDmg} Felder durch geöffnete Türen`, -Math.min(500, 10 * nDmg));
  const crit = m.persons.filter(p => p.st !== 'out').length;
  if (crit) add('Noch im Haus: kritisch', `${crit} Person${crit>1?'en':''}`, 0);
  const total = Math.max(0, rows.reduce((s, r) => s + r[2], 0)),
    max = 1800 + RESTMAX + Np * 1600 + 500 + Object.keys(RN).length * 100,
    pct = Math.min(100, Math.round(total / max * 100));
  let rank = 0;
  for (let k = 0; k < TOP; k++)
    if (pct >= TH[k]) rank = k;
  if (pct >= TH[TOP] && out.length === Np && fireOut) rank = TOP;
  if (m.pen.sich) rank = 0;
  const full = rank,
    D = DIFF[m.diff || 'm'];
  rank = Math.min(rank, D.cap);
  const bill = [
    ['Unnötig verraucht', nDmg, 'Felder', 10],
    ['Wasserschaden', m.pen.wasser, 'Sprühstöße', 30],
    ['Unnötig aufgebrochene Türen', m.pen.halligan, 'Türen', 80]
  ].filter(b => b[1] > 0).map(([a, n, u, e]) => [a, `${n} ${u} × ${e} €`, n * e]);
  const money = D.rate ? {
    earn: Math.floor(total / D.rate),
    rate: D.rate,
    bill
  } : null;
  return {
    rows,
    total,
    pct,
    rank,
    full,
    diff: m.diff || 'm',
    money,
    lost: m.lost | 0,
    dead: false,
    hoods: m.hoodUsed,
    curtains: Math.min(m.kit.vorhang | 0, m.vSet | 0),
    rounds: m.round,
    hose: Math.max(m.hoseMax | 0, hoseLen()),
    fail: !!m.pen.sich
  }
}

// Einsatz beenden: Wertung, Beförderung, Brandschutzbudget, verbrauchte Ausrüstung, Spielstand speichern
function endMission() {
  const m = S.m;
  if (m.over) return;
  m.over = true;
  busy = false;
  const rep = score();
  rep.watch = !!S.watch;
  if (!rep.watch && m.dead) {
    rep.dead = true;
    STORE.best = -1;
    STORE.got = [];
    STORE.cash = 0;
    STORE.inv = INV0();
    STORE.lives = 3;
    STORE.prof = {
      ...STORE.prof,
      set: 0,
      d: ''
    };
    saveStore()
  } else if (!rep.watch) {
    const prevBest = STORE.best;
    rep.newBest = rep.rank > prevBest;
    if (rep.newBest) STORE.best = rep.rank;
    // Bestwert je Einsatz
    STORE.bestBy = STORE.bestBy || {};
    const pb = STORE.bestBy[m.lvl];
    rep.lvlBest = pb == null || rep.rank > pb;
    if (rep.lvlBest) STORE.bestBy[m.lvl] = rep.rank;
    if (!STORE.got.includes(rep.rank)) STORE.got.push(rep.rank);
    if (rep.money) {
      const mo = rep.money,
        b = mo.bill.reduce((a, x) => a + x[2], 0);
      mo.before = STORE.cash;
      STORE.cash = Math.max(0, STORE.cash + mo.earn - b);
      mo.after = STORE.cash;
      STORE.inv.haube = Math.max(0, STORE.inv.haube - rep.hoods);
      STORE.inv.vorhang = Math.max(0, STORE.inv.vorhang - rep.curtains);
      clampKit()
    }
    saveStore()
  }
  S.rep = rep;
  show('report')
}

// Einsatzbericht anzeigen (Einsatzleiter mit Fazit, Wertung, Abzeichen, Budget)
function renderReport() {
  const r = S.rep;
  if (!r) return;
  const faz = r.dead ? 'Das war euer letzter Einsatz. Atemschutz ist kein Spiel – wir fangen noch mal von vorne an.' : r.watch ? 'So sieht ein Einsatz aus. Schaut genau hin, gleich seid ihr dran.' : r.pct >= 80 ? 'Saubere Arbeit, Trupp! So stelle ich mir einen Innenangriff vor.' : r.pct >= 55 ? 'Ordentlich gemacht. Ein paar Punkte besprechen wir noch auf der Wache.' : 'Das war knapp. Nachbesprechung auf der Wache – das üben wir noch.';
  $('paper').innerHTML = `<h2>Einsatzbericht</h2><div class="lgm"><img src="img/el.webp" alt="Einsatzleiter"><div class="bub"><p><b>Einsatzleiter</b></p><p>${faz}</p></div></div><p class="meta">${r.watch?'Computer-Trupp':esc(tfWord()+(STORE.prof.name?' '+STORE.prof.name:''))}${!r.watch&&STORE.prof.ff?' · '+esc(STORE.prof.ff):''}<br>${LEVEL.name} · ${r.rounds} Runden · ${r.hose} m Schlauch verlegt${r.fail?' · Sicherheitstrupp':''}${r.lost?` · ${r.lost} Leben verloren`:''}</p>${r.dead?'<h3 class="dead">Dienst beendet</h3><p>Alle drei Leben sind verbraucht. Das Spiel beginnt von vorn: Abzeichen, Budget und Geräte sind weg. Name, Geschlecht und Feuerwehr bleiben eingetragen.</p>':''}<table>${(r.watch?r.rows.filter(x=>x[1]!==""&&x[1]!=null&&!/^(Bonus|Luftwertung|Versto)/.test(x[0])).map(([a,b])=>[a,b,0]):r.rows).map(([a,b,p])=>`<tr><td>${a}</td><td>${b}</td><td class="${p>0?'p':p<0?'n':''}">${p?(p>0?'+':'−')+fmt(Math.abs(p)):''}</td></tr>`).join('')}${r.watch?'':`<tr class="sum"><td>Punkte</td><td></td><td>${fmt(r.total)} (${r.pct} %)</td></tr>`}</table>${!r.watch&&!r.dead&&r.money?`<h3>Brandschutzbudget</h3><table><tr><td>Budget vorher</td><td></td><td>${fmt(r.money.before)} €</td></tr><tr><td>Punkte umgetauscht</td><td>${fmt(r.total)} Punkte, 1 € je ${r.money.rate}</td><td class="p">+${fmt(r.money.earn)} €</td></tr>${r.money.bill.map(([a,b,c])=>`<tr><td>Schaden: ${a}</td><td>${b}</td><td class="n">−${fmt(c)} €</td></tr>`).join('')}<tr class="sum"><td>Budget jetzt</td><td></td><td>${fmt(r.money.after)} €</td></tr></table>${r.hoods||r.curtains?`<p class="meta">Ausgetauscht: ${[r.curtains?r.curtains+(r.curtains>1?' Rauchvorhänge':' Rauchvorhang')+' (kontaminiert)':'',r.hoods?r.hoods+' Fluchthaube'+(r.hoods>1?'n':''):''].filter(Boolean).join(', ')}</p>`:''}`:''}${!r.watch&&!r.dead&&r.full>r.rank?`<p class="hint">Beförderungen begrenzt.</p>`:''}${r.watch?'<p class="meta">Nur zugeschaut: keine Punkte, keine Boni, kein Dienstgrad.</p>':''}`;
  ['awh', 'bcv', 'rk', 'nb', 'collLbl', 'coll'].forEach(k => $(k).style.display = r.watch || r.dead ? 'none' : '');
  $('bHome').style.display = r.dead ? 'none' : '';
  const c = $('bcv'),
    g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 160, 120);
  for (let a = 0; a < 16; a++) {
    const an = a / 16 * Math.PI * 2;
    g.fillStyle = a % 2 ? '#3a2a5e' : '#46346e';
    g.beginPath();
    g.moveTo(80, 60);
    g.lineTo(80 + Math.cos(an) * 110, 60 + Math.sin(an) * 110);
    g.lineTo(80 + Math.cos(an + Math.PI / 16) * 110, 60 + Math.sin(an + Math.PI / 16) * 110);
    g.fill()
  }
  const b = badge(r.rank);
  g.drawImage(b, 0, 0, b.width, b.height, 80 - b.width * 1.5, 60 - b.height * 1.5, b.width * 3, b.height * 3);
  [
    [24, 22],
    [134, 26],
    [30, 98],
    [130, 94]
  ].forEach(([x, y]) => {
    g.fillStyle = '#fffbe0';
    g.fillRect(x - 1, y - 5, 2, 10);
    g.fillRect(x - 5, y - 1, 10, 2)
  });
  $('awh').textContent = r.watch ? 'Dienstgrad des Computer-Trupps' : STORE.prof.name ? 'Dienstgrad verliehen an ' + STORE.prof.name : 'Dienstgrad verliehen';
  $('rk').textContent = r.watch ? RANKS[r.rank][0] : rankName(r.rank);
  $('nb').innerHTML = r.newBest ? '<span class="nb">Neuer Bestwert für dieses Haus!</span>' : '';
  $('coll').innerHTML = RANKS.map((x, k) => `<div class="${STORE.got.includes(k)?'yes':'no'}${k===r.rank?' cur':''}"><canvas data-b="${k}"></canvas><span>${rankName(k)}</span></div>`).join('');
  $('coll').querySelectorAll('canvas').forEach(c => {
    const b = badge(+c.dataset.b);
    c.width = b.width;
    c.height = b.height;
    c.getContext('2d').drawImage(b, 0, 0)
  });
  $('bAgain').textContent = r.dead ? 'Neu beginnen' : r.watch ? 'Nochmal zuschauen' : 'Nochmal';
  c.classList.remove('pop');
  void c.offsetWidth;
  c.classList.add('pop')
}

/* ---------- Titel und Packen ---------- */
// Text für HTML entschärfen (Namen aus dem Profil)
const esc = t => String(t).replace(/[&<>"]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
})[c]);

// „Truppführer“ passend zum Geschlecht im Profil
const tfWord = g => {
  g = g || STORE.prof.g;
  return g === 'w' ? 'Truppführerin' : g === 'd' ? 'Truppführer:in' : 'Truppführer'
};

// Titelbildschirm: Dienstgrad, Abzeichen, Leben, Feuerwehr, Budget
function renderTitle() {
  const P = STORE.prof,
    rk = Math.max(0, STORE.best),
    D = DIFF[P.d || 'm'];
  $('bgT').src = D.img;
  $('tdiff').textContent = `${D.w} · ${D.n}${D.cap<TOP?' · Beförderungen begrenzt':''}${D.rate?' · Brandschutzbudget '+fmt(STORE.cash)+' €':''}`;
  $('tlives').innerHTML = livesHtml(STORE.lives);
  $('bestTxt').textContent = 'Warten auf Alarm' + (STORE.best >= 0 ? ' · Bestwert: ' + rankName(STORE.best) : '');
  // Bestwerte je Einsatz im Profil
  const bb = STORE.bestBy || {};
  $('bestList').innerHTML = Object.values(LEVELS).map(L => `<span>${L.name}</span><b>${bb[L.key]!=null?rankName(bb[L.key]):'–'}</b>`).join('')
  {
    const b = badge(rk),
      c = $('tbadge');
    c.width = b.width * 2;
    c.height = b.height * 2;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(b, 0, 0, c.width, c.height);
    $('trk').textContent = rankName(rk)
  }
  $('who').innerHTML = P.name || P.ff ? `<b>${esc(P.name||'')}</b>${P.ff?' · '+esc(P.ff):''}` : ''
}

// Im Profil gewählter Schwierigkeitsgrad; newArm = „Neu beginnen“ wurde einmal angetippt
let profD = 'm',
  newArm = false;

// Profilbildschirm füllen
function renderProf() {
  const P = STORE.prof;
  $('inName').value = P.name || '';
  $('inFF').value = P.ff || '';
  profSeg(P.g || 'm');
  profDiff(P.set && P.d ? P.d : (P.d || 'm'));
  const lock = !!(P.set && P.d);
  $('segD').querySelectorAll('button').forEach(b => b.disabled = lock && b.dataset.d !== profD);
  $('bNew').style.display = lock ? '' : 'none';
  newArm = false;
  $('bNew').classList.remove('warn');
  $('bNew').textContent = 'Neues Spiel';
  if (lock) $('dEx').textContent += ' Der Grad ist fest. Für einen anderen Grad: „Neues Spiel“.'
}

// Schwierigkeitsgrad im Profil wählen
function profDiff(d) {
  profD = d;
  const D = DIFF[d];
  $('segD').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.d === d));
  $('bgP').src = D.img;
  $('dEx').textContent = `${D.w}: ` + (d === 'l' ? 'langsamere Ausbreitung, alle Geräte vorhanden, Beförderungen begrenzt.' : d === 'm' ? 'Geräte kaufen, 250 € Startbudget, 1 € je 10 Punkte, Beförderungen begrenzt.' : 'drei Vermisste, kein Startbudget, 1 € je 20 Punkte.')
}

// Im Profil gewähltes Geschlecht (m/w/d)
let profG = 'm';

function profSeg(g) {
  profG = g;
  $('seg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.g === g));
  $('gEx').textContent = 'Zum Beispiel: ' + rankName(5, g) + ', ' + tfWord(g)
}

// Gerätehaus: Lagemeldung, Atemschutzgeräteträger mit Gewicht, Ausrüstung packen und kaufen
function renderPack() {
  clampKit();
  const k = S.kit,
    m = S.m,
    a = avail(),
    sh = shop(),
    D = DF();
  $('kasse').innerHTML = sh ? `<div><small style="color:var(--mut)">Gerätehaus der ${D.w}</small><div>Geräte kaufen, dann packen</div></div><div style="text-align:right"><small style="color:var(--mut)">Brandschutzbudget</small><br><b>${fmt(STORE.cash)} €</b></div>` : `<div><small style="color:var(--mut)">Gerätehaus der ${D.w}</small><div>Alle Geräte sind vorhanden.</div></div>`;
  // Nur die Alarmzeile: die Lagemeldung kommt erst beim Einsatzbeginn
  $('packH').textContent = 'Gerätehaus';
  $('alz').innerHTML = `<small>Alarm ${m.alarm.t} Uhr</small><b>${LEVEL.stich}</b><small>${m.alarm.str} · ${m.alarm.info}</small>`;
  const w = weight(k);
  $('wtTxt').textContent = `${String(w).replace('.',',')} kg gepackt`;
  $('wt').classList.toggle('over', w > BUD);
  $('wt').firstElementChild.style.width = Math.min(100, w / BUD * 100) + '%';
  $('items').innerHTML = ITEMS.map(([key, n, kg, mn, mx, ds]) => {
    const fixed = key === 'rohr' || key === 'funk';
    const v = fixed ? 1 : k[key],
      own = fixed ? 1 : a[key];
    const can = !fixed && v < Math.min(mx, own) && w + kg <= BUD;
    const poor = STORE.cash < PRICE[key],
      unit = kg ? `${String(kg).replace('.',',')} kg ${key==='schlauch'?'je 15 m':'je Stück'}` : key === 'luefter' ? 'steht vor der Tür' : key === 'rtrupp' ? 'neben der Haustür' : 'ohne Gewicht';
    const buy = sh && !fixed && own < mx ? `<button class="b buy${poor?' poor':''}" data-buy="${key}"${poor?' disabled':''}>${own?'Noch eins kaufen':'Kaufen'} · ${fmt(PRICE[key])} €${STORE.cash<PRICE[key]?` – noch ${fmt(PRICE[key]-STORE.cash)} € sparen`:''}</button>` : '';
    return `<div class="it${!fixed&&!own?' off':''}"><canvas class="ic" width="16" height="16" data-ic="${key}"></canvas><div><b>${n} <span class="u">· ${unit}</span></b><small>${ds}</small>${sh&&!fixed?`<div class="own">im Gerätehaus: ${own}${key==='schlauch'?' × 15 m':''}${key==='haube'||key==='vorhang'?' (wird verbraucht)':''}</div>`:''}${buy}</div><div class="q">${fixed?'<span style="font-size:14px;color:var(--mut)">Pflicht</span>':`<button data-d="${key}" ${v<=mn?'disabled':''} aria-label="weniger">−</button><span>${v}</span><button data-u="${key}" ${can?'':'disabled'} aria-label="mehr">+</button>`}</div><span class="kg">${String(kg*v).replace('.',',')} kg</span></div>`
  }).join('');
  $('items').querySelectorAll('canvas.ic').forEach(c => c.getContext('2d').drawImage(ICON[c.dataset.ic], 0, 0));
  $('bGo').disabled = w > BUD
}

/* ---------- Pager ---------- */
// Offener Pager: {mode: 'alarm' oder 'memo', done: was nach Akzeptieren passiert}
let PG = null;

// Feuerwehrname kurz fürs Display (z. B. „FF Hettenhain“)
const ffShort = () => {
  let f = (STORE.prof.ff || '').trim().replace(/^Freiwillige\s+Feuerwehr\s*/i, 'FF ').replace(/^Feuerwehr\s*/i, 'FW ');
  return (S.watch || !f ? 'FF Pixelstadt' : f).slice(0, 20)
};

// Pixelschrift 5×7 fürs Pager-Display: je Zeichen 5 Spalten als Bitmuster
const FNT = {
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
  '!': [0x00, 0x00, 0x5F, 0x00, 0x00],
  '#': [0x14, 0x7F, 0x14, 0x7F, 0x14],
  '%': [0x23, 0x13, 0x08, 0x64, 0x62],
  "'": [0x00, 0x08, 0x07, 0x03, 0x00],
  '(': [0x00, 0x1C, 0x22, 0x41, 0x00],
  ')': [0x00, 0x41, 0x22, 0x1C, 0x00],
  '+': [0x08, 0x08, 0x3E, 0x08, 0x08],
  ',': [0x00, 0x80, 0x70, 0x30, 0x00],
  '-': [0x08, 0x08, 0x08, 0x08, 0x08],
  '.': [0x00, 0x00, 0x60, 0x60, 0x00],
  '/': [0x20, 0x10, 0x08, 0x04, 0x02],
  '0': [0x3E, 0x51, 0x49, 0x45, 0x3E],
  '1': [0x00, 0x42, 0x7F, 0x40, 0x00],
  '2': [0x72, 0x49, 0x49, 0x49, 0x46],
  '3': [0x21, 0x41, 0x49, 0x4D, 0x33],
  '4': [0x18, 0x14, 0x12, 0x7F, 0x10],
  '5': [0x27, 0x45, 0x45, 0x45, 0x39],
  '6': [0x3C, 0x4A, 0x49, 0x49, 0x31],
  '7': [0x41, 0x21, 0x11, 0x09, 0x07],
  '8': [0x36, 0x49, 0x49, 0x49, 0x36],
  '9': [0x46, 0x49, 0x49, 0x29, 0x1E],
  ':': [0x00, 0x00, 0x14, 0x00, 0x00],
  '?': [0x02, 0x01, 0x59, 0x09, 0x06],
  'A': [0x7C, 0x12, 0x11, 0x12, 0x7C],
  'B': [0x7F, 0x49, 0x49, 0x49, 0x36],
  'C': [0x3E, 0x41, 0x41, 0x41, 0x22],
  'D': [0x7F, 0x41, 0x41, 0x41, 0x3E],
  'E': [0x7F, 0x49, 0x49, 0x49, 0x41],
  'F': [0x7F, 0x09, 0x09, 0x09, 0x01],
  'G': [0x3E, 0x41, 0x41, 0x51, 0x73],
  'H': [0x7F, 0x08, 0x08, 0x08, 0x7F],
  'I': [0x00, 0x41, 0x7F, 0x41, 0x00],
  'J': [0x20, 0x40, 0x41, 0x3F, 0x01],
  'K': [0x7F, 0x08, 0x14, 0x22, 0x41],
  'L': [0x7F, 0x40, 0x40, 0x40, 0x40],
  'M': [0x7F, 0x02, 0x1C, 0x02, 0x7F],
  'N': [0x7F, 0x04, 0x08, 0x10, 0x7F],
  'O': [0x3E, 0x41, 0x41, 0x41, 0x3E],
  'P': [0x7F, 0x09, 0x09, 0x09, 0x06],
  'Q': [0x3E, 0x41, 0x51, 0x21, 0x5E],
  'R': [0x7F, 0x09, 0x19, 0x29, 0x46],
  'S': [0x26, 0x49, 0x49, 0x49, 0x32],
  'T': [0x03, 0x01, 0x7F, 0x01, 0x03],
  'U': [0x3F, 0x40, 0x40, 0x40, 0x3F],
  'V': [0x1F, 0x20, 0x40, 0x20, 0x1F],
  'W': [0x3F, 0x40, 0x38, 0x40, 0x3F],
  'X': [0x63, 0x14, 0x08, 0x14, 0x63],
  'Y': [0x03, 0x04, 0x78, 0x04, 0x03],
  'Z': [0x61, 0x59, 0x49, 0x4D, 0x43],
  'a': [0x20, 0x54, 0x54, 0x78, 0x40],
  'b': [0x7F, 0x28, 0x44, 0x44, 0x38],
  'c': [0x38, 0x44, 0x44, 0x44, 0x28],
  'd': [0x38, 0x44, 0x44, 0x28, 0x7F],
  'e': [0x38, 0x54, 0x54, 0x54, 0x18],
  'f': [0x00, 0x08, 0x7E, 0x09, 0x02],
  'g': [0x18, 0xA4, 0xA4, 0x9C, 0x78],
  'h': [0x7F, 0x08, 0x04, 0x04, 0x78],
  'i': [0x00, 0x44, 0x7D, 0x40, 0x00],
  'j': [0x20, 0x40, 0x40, 0x3D, 0x00],
  'k': [0x7F, 0x10, 0x28, 0x44, 0x00],
  'l': [0x00, 0x41, 0x7F, 0x40, 0x00],
  'm': [0x7C, 0x04, 0x78, 0x04, 0x78],
  'n': [0x7C, 0x08, 0x04, 0x04, 0x78],
  'o': [0x38, 0x44, 0x44, 0x44, 0x38],
  'p': [0xFC, 0x18, 0x24, 0x24, 0x18],
  'q': [0x18, 0x24, 0x24, 0x18, 0xFC],
  'r': [0x7C, 0x08, 0x04, 0x04, 0x08],
  's': [0x48, 0x54, 0x54, 0x54, 0x24],
  't': [0x04, 0x04, 0x3F, 0x44, 0x24],
  'u': [0x3C, 0x40, 0x40, 0x20, 0x7C],
  'v': [0x1C, 0x20, 0x40, 0x20, 0x1C],
  'w': [0x3C, 0x40, 0x30, 0x40, 0x3C],
  'x': [0x44, 0x28, 0x10, 0x28, 0x44],
  'y': [0x4C, 0x90, 0x90, 0x90, 0x7C],
  'z': [0x44, 0x64, 0x54, 0x4C, 0x44],
  'ä': [0x20, 0x55, 0x54, 0x79, 0x40],
  'ö': [0x38, 0x45, 0x44, 0x45, 0x38],
  'ü': [0x3C, 0x41, 0x40, 0x21, 0x7C],
  'Ä': [0x7D, 0x12, 0x11, 0x12, 0x7D],
  'Ö': [0x3D, 0x42, 0x42, 0x42, 0x3D],
  'Ü': [0x3D, 0x40, 0x40, 0x40, 0x3D],
  'ß': [0x7E, 0x01, 0x49, 0x4E, 0x30],
  '–': [0x08, 0x08, 0x08, 0x08, 0x08]
};

// Display-Maße: LCDW×LCDH Pixel, MW = Textbreite, LROWS = sichtbare Zeilen; LCD = Display-Inhalt
const LCDW = 124,
  LCDH = 70,
  MW = 106,
  LROWS = 6,
  TW = MW - 7;
let LCD = {
  rows: [],
  top: 0,
  n: 0,
  inv: false,
  mid: 'Akzeptieren',
  ff: ''
};

// Breite eines Textes in Display-Pixeln
const fw = t => t.length * 6 - 1;

// Text in Pixelschrift ins Display schreiben (rot = gedreht, bold = fett)
function fstr(x, t, px, py, rot, bold) {
  for (let k = 0; k < t.length; k++) {
    const g = FNT[t[k]] || FNT['?'];
    for (let c = 0; c < 5; c++)
      for (let b = 0; b < 8; b++)
        if (g[c] >> b & 1)
          for (let e = 0; e <= (bold ? 1 : 0); e++) {
            if (rot) x.fillRect(px + b, py - (k * 6 + c + e), 1, 1);
            else x.fillRect(px + k * 6 + c + e, py + b, 1, 1)
          }
  }
}

// Kleine 3×5-Schrift für die Tastenbeschriftung
const FSM = {
  Z: [25, 21, 19],
  u: [28, 16, 28],
  r: [28, 4, 4],
  'ü': [29, 16, 29],
  c: [28, 20, 20],
  k: [31, 8, 20],
  O: [31, 17, 31],
  p: [60, 20, 28],
  t: [2, 31, 18],
  i: [0, 29, 0],
  o: [28, 20, 28],
  n: [28, 4, 24]
};

// Text in der kleinen Schrift schreiben
function fsm(x, t, px, py) {
  for (let k = 0; k < t.length; k++) {
    const g = FSM[t[k]] || [0, 0, 0];
    for (let c = 0; c < 3; c++)
      for (let b = 0; b < 6; b++)
        if (g[c] >> b & 1) x.fillRect(px + b, py - (k * 4 + c), 1, 1)
  }
}

// Zeilenumbruch fürs Display; zu lange Wörter werden mit Bindestrich getrennt
function lcdWrap(t, w) {
  const out = [];
  let cur = '';
  for (let wd of t.split(' ')) {
    while (fw(wd) > w) {
      const n = Math.floor((w + 1) / 6);
      if (cur) {
        out.push(cur);
        cur = ''
      }
      out.push(wd.slice(0, n - 1) + '-');
      wd = wd.slice(n - 1)
    }
    const tr = cur ? cur + ' ' + wd : wd;
    if (fw(tr) <= w) cur = tr;
    else {
      out.push(cur);
      cur = wd
    }
  }
  if (cur) out.push(cur);
  return out
}

// Alle Textzeilen umbrechen
function lcdRows(L) {
  const rows = [];
  L.forEach(t => lcdWrap(t, TW).forEach(r => rows.push(r)));
  return rows
}

// Abgerundetes Rechteck in Pixeloptik
function rr(g, x, y, w, h, rad, c) {
  g.fillStyle = c;
  for (let j = 0; j < h; j++) {
    const dy = j < rad ? rad - j - .5 : j >= h - rad ? j - (h - rad) + .5 : 0,
      cut = dy ? Math.round(rad - Math.sqrt(Math.max(0, rad * rad - dy * dy))) : 0;
    g.fillRect(x + cut, y + j, w - 2 * cut, 1)
  }
}

// Das Pager-Gehäuse mit Tasten zeichnen
function pagerDev(g) {
  const r = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h)
    },
    BT = '#3a3b40',
    BH = '#5c5d63',
    SY = '#c8c8d0';
  g.clearRect(0, 0, 240, 150);
  rr(g, 0, 4, 240, 146, 22, K);
  rr(g, 1, 5, 238, 144, 21, '#8e9197');
  r(18, 7, 204, 2, '#b5b8bd');
  r(4, 26, 2, 100, '#a3a6ab');
  r(18, 145, 204, 3, '#686b70');
  r(234, 26, 2, 100, '#73767b');
  r(113, 0, 14, 8, K);
  r(114, 0, 12, 7, '#f2f2f2');
  rr(g, 10, 22, 220, 108, 12, K);
  rr(g, 11, 23, 218, 106, 11, '#19191d');
  r(22, 24, 196, 1, '#2c2c32');
  r(62, 34, 132, 78, '#2a2e24');
  const tri = (cy, up) => {
    rr(g, 20, cy, 32, 28, 7, K);
    rr(g, 21, cy + 1, 30, 26, 6, BT);
    r(26, cy + 2, 20, 1, BH);
    for (let t = 0; t < 8; t++) {
      const yy = up ? cy + 10 + t : cy + 17 - t;
      r(36 - t, yy, 2 * t, 1, SY)
    }
  };
  tri(42, true);
  tri(82, false);
  const ov = cy => {
    rr(g, 199, cy, 28, 15, 7, K);
    rr(g, 200, cy + 1, 26, 13, 6, BT);
    r(204, cy + 2, 18, 1, BH);
    r(207, cy + 6, 12, 3, SY)
  };
  ov(36);
  ov(101);
  rr(g, 199, 61, 28, 28, 14, K);
  rr(g, 200, 62, 26, 26, 13, BT);
  r(207, 63, 12, 1, BH);
  r(211, 73, 4, 4, SY)
}

// Display-Inhalt zeichnen (grünliches Nokia-Display, Kopfzeile, Text, Tastenbeschriftung)
function lcdRender() {
  const c = $('pdc');
  if (!c) return;
  const g = c.getContext('2d'),
    o = off(LCDW, LCDH),
    x = o.getContext('2d'),
    px = (a, b, w, h) => x.fillRect(a, b, w, h);
  x.fillStyle = '#000';
  px(1, 6, 1, 2);
  px(3, 4, 1, 4);
  px(5, 2, 1, 6);
  px(9, 2, 8, 1);
  px(9, 7, 8, 1);
  px(9, 2, 1, 6);
  px(16, 2, 1, 6);
  px(11, 4, 3, 2);
  px(17, 4, 1, 2);
  px(21, 2, 9, 1);
  px(21, 7, 9, 1);
  px(21, 2, 1, 6);
  px(29, 2, 1, 6);
  px(23, 3, 1, 1);
  px(24, 4, 1, 1);
  px(25, 5, 1, 1);
  px(26, 4, 1, 1);
  px(27, 3, 1, 1);
  const ff = LCD.ff.slice(0, Math.floor((MW - 34) / 6));
  fstr(x, ff, MW - 1 - fw(ff), 1);
  px(0, 10, MW, 1);
  LCD.rows.slice(0, LCD.n).slice(LCD.top, LCD.top + LROWS).forEach((t, k) => fstr(x, t, 1, 12 + k * 9));
  if (LCD.top > 0) {
    px(MW - 5, 14, 5, 1);
    px(MW - 4, 13, 3, 1);
    px(MW - 3, 12, 1, 1)
  }
  if (LCD.top + LROWS < LCD.n) {
    px(MW - 5, 66, 5, 1);
    px(MW - 4, 67, 3, 1);
    px(MW - 3, 68, 1, 1)
  }
  px(MW, 0, 1, LCDH);
  fsm(x, 'Zurück', MW + 2, 24);
  fsm(x, 'Option', MW + 2, LCDH - 3);
  fstr(x, LCD.mid, MW + 9, Math.round(LCDH / 2 + fw(LCD.mid) / 2), 1, 1);
  const d = x.getImageData(0, 0, LCDW, LCDH).data,
    im = g.createImageData(LCDW, LCDH),
    D = im.data,
    fg = LCD.inv ? [179, 195, 154] : [29, 38, 22],
    bg = LCD.inv ? [29, 38, 22] : [179, 195, 154];
  for (let i = 0; i < d.length; i += 4) {
    const on = d[i + 3] > 110,
      col = on ? fg : bg;
    D[i] = col[0];
    D[i + 1] = col[1];
    D[i + 2] = col[2];
    D[i + 3] = 255
  }
  pagerDev(g);
  g.putImageData(im, 66, 38)
}

// Pager vergrößern: auf großen Bildschirmen in ganzzahligen Schritten (scharfe Pixel),
// auf dem Handy stufenlos und so groß, dass nur der äußere Gehäuserand über den Rand ragt
function pagerFit() {
  let k = Math.min(innerWidth * .96 / 240, innerHeight * .7 / 150, 3.4);
  k = k >= 2 ? Math.floor(k) : Math.max(1, Math.min(innerWidth / (240 * .92), innerHeight * .7 / 150));
  document.querySelector('.pdev').style.width = (240 * k) + 'px'
}

// Im Display blättern
function lcdScroll(d) {
  if (!PG) return;
  const mx = Math.max(0, LCD.n - LROWS);
  const t = Math.max(0, Math.min(mx, LCD.top + d));
  if (t !== LCD.top) {
    LCD.top = t;
    lcdRender();
    SND.step()
  }
}

// Pager öffnen: 'alarm' beim Einsatzbeginn, 'memo' aus dem Nachrichtenspeicher
function openPager(mode, done) {
  const m = S.m,
    a = m.alarm;
  if (PG) clearTimeout(PG.tm);
  PG = {
    mode,
    done
  };
  const P = PG;
  $('pGo').textContent = mode === 'alarm' ? 'Akzeptieren' : 'Schließen';
  // Stichwort „F2Y – Wohnhausbrand, Personen vermisst“ → Code und Text
  const [code, txt] = (a.stich || LEVELS.efh.stich).split(' – ');
  const L = [`${a.t} Alarm ${code}`, txt.replace(/,/g, ''), `Pixelstadt ${a.str}`, `${a.info} / ${m.persons.length} Pers. vermisst`];
  $('pTx').textContent = L.join(' ');
  $('pgr').classList.add('on');
  document.fonts.ready.then(() => {
    if (PG !== P) return;
    pagerFit();
    LCD = {
      rows: lcdRows(L),
      top: 0,
      n: 0,
      inv: false,
      mid: mode === 'alarm' ? 'Akzeptieren' : 'Nächste',
      ff: ffShort()
    };
    const typeL = () => {
      if (PG !== P) return;
      if (LCD.n >= LCD.rows.length) {
        if (LCD.top) {
          P.tm = later(() => {
            if (PG === P) {
              LCD.top = 0;
              lcdRender()
            }
          }, 500)
        }
        if (mode === 'alarm' && S.watch) P.tm = setTimeout(pagerOk, 1800);
        return
      }
      LCD.n++;
      if (LCD.n > LCD.top + LROWS) LCD.top = LCD.n - LROWS;
      lcdRender();
      if (mode === 'alarm') P.tm = later(typeL, 220);
      else typeL()
    };
    const done2 = () => {
      if (LCD.n >= LCD.rows.length && mode !== 'alarm') {
        LCD.top = 0;
        lcdRender()
      }
    };
    if (mode === 'alarm') {
      ac();
      SND.pager();
      let k = 0;
      const fl = () => {
        if (PG !== P) return;
        LCD.inv = !LCD.inv;
        lcdRender();
        if (++k < 6) P.tm = later(fl, 180);
        else {
          LCD.inv = false;
          typeL()
        }
      };
      fl()
    } else {
      typeL();
      done2()
    }
  })
}

// Akzeptieren bzw. Nächste: Pager schließen und weiter
function pagerOk() {
  if (!PG) return;
  clearTimeout(PG.tm);
  const d = PG.done;
  PG = null;
  $('pgr').classList.remove('on');
  if (d) d()
}

// Zurück: im Alarm zum Titel, sonst schließen
function pagerBack() {
  if (!PG) return;
  if (PG.mode !== 'alarm') {
    pagerOk();
    return
  }
  clearTimeout(PG.tm);
  PG = null;
  $('pgr').classList.remove('on');
  S.watch = false;
  S.m = null;
  show('title')
}
