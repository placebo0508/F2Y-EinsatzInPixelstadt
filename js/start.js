/* =====================================================================
   F2Y – Feuer in Pixelstadt · start.js
   ---------------------------------------------------------------------
   Bildschirmwechsel, alle Knöpfe und Eingaben (Tippen, Maus, Tastatur)
   und der Start des Spiels. Wird als letzte Datei geladen.
   ===================================================================== */
/* ---------- Bildschirme ---------- */
// Zeichenschleife des Spielbildschirms
let loop = null;

// Bildschirm wechseln: 'prof', 'title', 'pack', 'game' oder 'report'
function show(n) {
  S.scr = n;
  ['prof', 'title', 'pack', 'game', 'report'].forEach(s => $(s).classList.toggle('on', s === n));
  clearInterval(loop);
  clearTimeout(BOT.tm);
  clearTimeout(SIM.tm);
  if (n !== 'game') S.sim = false;
  if (n === 'prof') renderProf();
  if (n === 'title') renderTitle();
  if (n === 'pack') renderPack();
  if (n === 'game') {
    $('game').classList.toggle('watching', !!S.watch);
    $('game').classList.toggle('simming', !!S.sim);
    $('watchbar').classList.toggle('on', !!(S.watch || S.sim));
    $('glbl').textContent = S.sim ? 'Brandverlauf' : 'Trupp';
    wLbl();
    fit();
    calcVis();
    ui();
    draw();
    loop = setInterval(() => {
      draw();
      follow()
    }, 160);
    if (S.watch) botLoop();
    if (S.sim) simLoop()
  }
  if (n === 'report') renderReport()
}

/* ---------- Spielfeldgröße, Zoom, Umgebung ----------
   fit(): Spielfeld passt ins Fenster (Faktor s), mal Zoom ZM (1 bis 4).
   Gezoomt lässt sich der Ausschnitt (#vp) mit einem Finger verschieben, mit zwei Fingern,
   dem Mausrad oder den Knöpfen + / − zoomen. Der Ausschnitt folgt dem Truppführer.
   drawEnv(): zeichnet Garten, Gehweg und Straße im selben Pixelraster rund ums Haus,
   damit auf keinem Bildschirmformat ein leerer Hintergrund zu sehen ist. */
let ZM = 1,
  lastF = -1;
function fit() {
  const vp = $('vp'),
    w = vp.clientWidth - 12,
    h = vp.clientHeight - 12;
  if (w <= 0 || h <= 0) return;
  const s = Math.max(1, Math.min(w / W, h / H)) * ZM;
  cv.style.width = Math.floor(W * s) + 'px';
  cv.style.height = Math.floor(H * s) + 'px';
  $('bZout').disabled = ZM <= 1;
  $('bZin').disabled = ZM >= 4;
  drawEnv();
  // Ganz herausgezoomt passt alles ins Fenster: Ausschnitt zurück auf den Anfang
  if (ZM <= 1) vp.scrollLeft = vp.scrollTop = 0
}

// Zoomen um einen Punkt (Bildschirmkoordinaten); ohne Punkt um den Truppführer
function setZoom(z, cx, cy) {
  z = Math.max(1, Math.min(4, z));
  if (Math.abs(z - ZM) < .01) return;
  const vp = $('vp'),
    r = cv.getBoundingClientRect(),
    vr = vp.getBoundingClientRect();
  if (cx == null) {
    const t = S.m ? S.m.tf : 0;
    cx = r.left + (tx(t) + .5) / C * r.width;
    cy = r.top + (ty(t) + .5) / R * r.height
  }
  const fx = (cx - r.left) / r.width,
    fy = (cy - r.top) / r.height;
  ZM = z;
  fit();
  vp.scrollLeft = cv.offsetLeft + fx * cv.clientWidth - (cx - vr.left);
  vp.scrollTop = cv.offsetTop + fy * cv.clientHeight - (cy - vr.top);
  drawEnv()
}
$('bZin').onclick = () => setZoom(ZM * 1.5);
$('bZout').onclick = () => setZoom(ZM / 1.5);

// Gezoomt: Ausschnitt nachführen, wenn der Truppführer nahe an den Rand kommt
function follow() {
  const m = S.m;
  if (ZM <= 1 || !m || m.tf === lastF || PT.size) return;
  lastF = m.tf;
  const vp = $('vp'),
    p = cv.clientWidth / C,
    x = cv.offsetLeft + (tx(m.tf) + .5) * p,
    y = cv.offsetTop + (ty(m.tf) + .5) * p,
    mx = Math.min(vp.clientWidth / 3, 2.5 * p),
    my = Math.min(vp.clientHeight / 3, 2.5 * p);
  let L = vp.scrollLeft,
    Tp = vp.scrollTop;
  if (x < L + mx || x > L + vp.clientWidth - mx) L = x - vp.clientWidth / 2;
  if (y < Tp + my || y > Tp + vp.clientHeight - my) Tp = y - vp.clientHeight / 2;
  if (L !== vp.scrollLeft || Tp !== vp.scrollTop) vp.scrollTo({
    left: L,
    top: Tp,
    behavior: 'smooth'
  })
}

// Kleiner Zufall, der für jede Kachel immer gleich ausfällt
const hsh = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
};

// Baum (Krone von oben, leicht schräg) mit Mittelpunkt auf Kachel x,y
function envTree(g, X, Y, big) {
  const {
    r
  } = G(g), k = big ? 1 : 0;
  r(X + 6, Y + 11, 4, 4, '#2a5a2a');
  const rows = big ? [[5, 6], [3, 10], [2, 12], [1, 14], [1, 14], [1, 14], [2, 12], [3, 10], [5, 6]] : [[5, 6], [3, 10], [2, 12], [2, 12], [2, 12], [3, 10], [5, 6]];
  const y0 = big ? -2 : 0;
  rows.forEach(([a, w], i) => {
    r(X + a, Y + y0 + i, w, 1, K);
    r(X + a + 1, Y + y0 + i, w - 2, 1, i < 2 + k ? '#5ab85a' : i > rows.length - 3 ? '#1f6a2f' : '#3a9a44')
  });
  r(X + 5, Y + y0 + 2, 2, 1, '#8ad88a');
  r(X + 4, Y + y0 + 3, 1, 1, '#8ad88a')
}

// Busch: kleiner, runder, dunkler
function envBush(g, X, Y) {
  const {
    r
  } = G(g);
  [[5, 6], [3, 10], [2, 12], [2, 12], [2, 12], [3, 10], [5, 6]].forEach(([a, w], i) => {
    r(X + a, Y + 5 + i, w, 1, K);
    r(X + a + 1, Y + 5 + i, w - 2, 1, i < 2 ? '#4aa84f' : i > 4 ? '#1f6a2f' : '#2f7a3a')
  });
  r(X + 5, Y + 7, 2, 1, '#7ad07a')
}

// Eine Kachel der Umgebung zeichnen (x, y in Kacheln relativ zum Spielfeld)
function envTile(g, x, y, X, Y) {
  const {
    r
  } = G(g), q = hsh(x, y);
  if (y >= HR && y < R) return FLOOR.aussen(g, X / T, Y / T);
  if (y === R) {
    // Bordstein
    r(X, Y, 16, 16, '#9aa0ae');
    r(X, Y, 16, 1, '#b8bec8');
    r(X, Y + 12, 16, 4, '#c8ccd4');
    r(X, Y + 15, 16, 1, '#6a7080');
    return
  }
  if (y > R && y <= R + 3) {
    // Straße mit gestrichelter Mittellinie
    r(X, Y, 16, 16, '#4a4f5c');
    if ((x * 3 + y) % 7 === 0) r(X + 4, Y + 9, 2, 1, '#3e424e');
    if (y === R + 2 && (x & 1) === 0) r(X + 2, Y, 10, 2, '#e8e2c8');
    return
  }
  if (y === R + 4) {
    r(X, Y, 16, 16, '#9aa0ae');
    r(X, Y, 16, 4, '#c8ccd4');
    r(X, Y, 16, 1, '#6a7080');
    return
  }
  // Garten
  r(X, Y, 16, 16, '#3a9a4a');
  r(X + ((x * 7 + y * 3) & 7) + 3, Y + ((x * 5 + y * 11) & 7) + 4, 2, 1, '#6ac87a');
  r(X + ((x * 3 + y * 7) & 7) + 5, Y + ((x * 11 + y * 5) & 7) + 2, 1, 2, '#2a7a3a');
  if (q > .9) {
    r(X + 4, Y + 5, 2, 2, '#ffd800');
    r(X + 10, Y + 9, 2, 2, '#ff6b9a');
    r(X + 7, Y + 12, 2, 2, '#ffffff')
  }
}

// Umgebung zeichnen: alles außerhalb des Spielfelds, ausgerichtet am Kachelraster des Spielfelds
function drawEnv() {
  const bg = $('bg'),
    vp = $('vp');
  if (!bg || !W) return;
  // Erst schrumpfen, sonst hält die alte (gezoomte) Größe den Ausschnitt künstlich groß
  bg.style.width = bg.style.height = '0px';
  const cw = Math.max(vp.scrollWidth, vp.clientWidth),
    ch = Math.max(vp.scrollHeight, vp.clientHeight),
    dpr = Math.min(2, devicePixelRatio || 1);
  bg.style.width = cw + 'px';
  bg.style.height = ch + 'px';
  bg.width = Math.ceil(cw * dpr);
  bg.height = Math.ceil(ch * dpr);
  const p = cv.clientWidth / W,
    ox = cv.offsetLeft,
    oy = cv.offsetTop;
  if (!p) return;
  const x0 = Math.floor(-ox / p / T) - 1,
    y0 = Math.floor(-oy / p / T) - 1,
    x1 = Math.ceil((cw - ox) / p / T) + 1,
    y1 = Math.ceil((ch - oy) / p / T) + 1;
  const env = off((x1 - x0) * T, (y1 - y0) * T),
    e = env.getContext('2d');
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (x >= 0 && x < C && y >= 0 && y < R) continue;
      envTile(e, x, y, (x - x0) * T, (y - y0) * T)
    }
  // Bäume und Büsche im Garten, nicht direkt an der Hauswand
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (y >= HR || (x >= -1 && x <= C && y >= -1)) continue;
      const q = hsh(x, y, 7);
      if (q < .16) envTree(e, (x - x0) * T, (y - y0) * T, q < .07);
      else if (q < .26) envBush(e, (x - x0) * T, (y - y0) * T)
    }
  // Durchgehende Hecke neben dem Haus (von oben: dunkles Band mit hellen Blattspitzen)
  for (const x of [-1, C]) {
    const X = (x - x0) * T + (x < 0 ? 4 : 2),
      Y = (0 - y0) * T + 4,
      h = HR * T - 8;
    e.fillStyle = K;
    e.fillRect(X - 1, Y - 1, 12, h + 2);
    e.fillStyle = '#2f7a3a';
    e.fillRect(X, Y, 10, h);
    for (let k = 0; k < h; k += 3) {
      e.fillStyle = (k / 3) % 2 ? '#4aa84f' : '#1f6a2f';
      e.fillRect(X + 1 + (k * 7) % 7, Y + k, 2, 1);
      e.fillStyle = '#4aa84f';
      e.fillRect(X + 6 - (k * 5) % 5, Y + k + 1, 2, 1)
    }
  }
  const g = bg.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#3a9a4a';
  g.fillRect(0, 0, cw, ch);
  g.drawImage(env, ox + x0 * T * p, oy + y0 * T * p, env.width * p, env.height * p)
}

// Bei Größenänderung des Fensters neu anpassen
const ro = new ResizeObserver(() => {
  if (S.scr === 'game') fit()
});
ro.observe($('stage'));

/* ---------- Eingabe ---------- */
// Titel → Einsatz: neuer Einsatz, Alarm auf dem Pager, danach Gerätehaus
$('bStart').onclick = () => {
  ac();
  S.watch = false;
  S.sim = false;
  clampKit();
  nextLevel();
  S.m = makeMission(S.kit);
  openPager('alarm', () => show('pack'))
};
// Bonus-Fenster: Zuschauen und Brandverlauf
const bonusOn = v => $('bonus').classList.toggle('on', v);
$('bBonus').onclick = () => bonusOn(true);
$('bBonusX').onclick = () => bonusOn(false);
$('bonus').onclick = e => {
  if (e.target.id === 'bonus') bonusOn(false)
};
$('bWatch').onclick = () => {
  bonusOn(false);
  startWatch()
};
// Brandverlauf: erst das Gebäude wählen
$('bSim').onclick = () => {
  const P = $('simPick');
  if (P.classList.toggle('on')) {
    P.innerHTML = '<small>Welches Gebäude?</small>' + Object.values(LEVELS).map(L => `<button class="b" data-l="${L.key}">${L.name}</button>`).join('');
    P.querySelectorAll('button').forEach(b => b.onclick = () => {
      SIM.lvl = b.dataset.l;
      P.classList.remove('on');
      bonusOn(false);
      startSim()
    })
  }
};

// Pager-Tasten
$('pAcc').onclick = $('pGo').onclick = () => pagerOk();
$('pBack').onclick = () => pagerBack();
$('pOpt').onclick = () => SND.step();
$('pUp').onclick = () => lcdScroll(-1);
$('pDn').onclick = () => lcdScroll(1);
$('bPager').onclick = () => {
  if (S.m && S.m.alarm) openPager('memo')
};
addEventListener('keydown', e => {
  if (!PG) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopImmediatePropagation();
    pagerOk()
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    e.stopImmediatePropagation();
    lcdScroll(e.key === 'ArrowUp' ? -1 : 1)
  } else if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    pagerBack()
  }
}, true);

// Profil: Geschlecht, Schwierigkeitsgrad, speichern, neu beginnen
$('bProf').onclick = () => show('prof');
$('seg').onclick = e => {
  const b = e.target.closest('button');
  if (b) profSeg(b.dataset.g)
};
$('segD').onclick = e => {
  const b = e.target.closest('button');
  if (b && !b.disabled) profDiff(b.dataset.d)
};
$('bProfOk').onclick = () => {
  const fresh = !(STORE.prof.set && STORE.prof.d);
  STORE.prof = {
    name: $('inName').value.trim().slice(0, 24),
    g: profG,
    ff: $('inFF').value.trim().slice(0, 40),
    set: 1,
    d: fresh ? profD : STORE.prof.d
  };
  if (fresh) {
    STORE.cash = DIFF[profD].start;
    STORE.inv = INV0();
    S.kit = {
      schlauch: 2,
      halligan: 0,
      vorhang: 1,
      wbk: 1,
      lampe: 0,
      haube: 2,
      tuch: 1,
      leine: 0,
      luefter: 1,
      rtrupp: 0
    };
    STORE.lives = 3;
    clampKit()
  }
  saveStore();
  show('title')
};
$('bNew').onclick = () => {
  if (!newArm) {
    newArm = true;
    $('bNew').classList.add('warn');
    $('bNew').textContent = 'Wirklich? Abzeichen, Kasse und Geräte werden gelöscht';
    return
  }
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
  saveStore();
  renderProf()
};

// Steuerung im Zuschauen-Modus und im Brandverlauf: Tempo, Pause, Beenden
const wCtl = () => S.sim ? SIM : BOT;
const wLbl = () => {
  $('wSpd').textContent = 'Tempo ' + wCtl().spd + '×';
  $('wPause').textContent = wCtl().pause ? 'Weiter' : 'Pause'
};
$('wSpd').onclick = () => {
  const c = wCtl();
  c.spd = c.spd >= 4 ? 1 : c.spd * 2;
  wLbl()
};
$('wPause').onclick = () => {
  const c = wCtl();
  if (S.sim && S.m && S.m.over) return;
  c.pause = !c.pause;
  wLbl();
  ui()
};
$('wStop').onclick = () => {
  clearTimeout(BOT.tm);
  clearTimeout(SIM.tm);
  S.watch = false;
  S.sim = false;
  S.m = null;
  show('title')
};

// Gerätehaus: zurück, kaufen, packen, ausrücken
$('bBack').onclick = () => show('title');
$('items').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.buy) {
    const k = b.dataset.buy;
    if (STORE.inv[k] >= FULL[k]) return;
    if (STORE.cash < PRICE[k]) {
      SND.warn();
      b.animate([{
        transform: 'translateX(-4px)'
      }, {
        transform: 'translateX(4px)'
      }, {
        transform: 'none'
      }], {
        duration: 240
      });
      return
    }
    STORE.cash -= PRICE[k];
    STORE.inv[k]++;
    saveStore();
    {
      const it = ITEMS.find(x => x[0] === k);
      if (weight(S.kit) + it[2] <= BUD) S.kit[k]++
    }
    SND.ok();
    renderPack();
    return
  }
  const k = b.dataset.u || b.dataset.d;
  if (!k) return;
  S.kit[k] += b.dataset.u ? 1 : -1;
  renderPack()
};
$('bGo').onclick = () => {
  if (weight(S.kit) > BUD) return;
  const lage = S.m.lage;
  S.m.kit = {
    ...S.kit
  };
  S.m.rt = S.kit.rtrupp ? {
    st: 'ready',
    a: PLANE[2],
    b: PLANE[3],
    p: -1
  } : null;
  S.m.maxHose = S.kit.schlauch * 15;
  S.m.msgs = [];
  lage.forEach(([t, x]) => say(t, x));
  show('game');
  // Einweisung als Overlay; die Meldungen stehen danach im Funkverlauf, das Funkfeld bleibt zu
  $('introEL').innerHTML = `<p><b>Einsatzleiter</b></p>` + lage.filter(([t]) => t !== 'ff').map(([t, x]) => `<p>${t==='nb'?'<b>Nachbarin:</b> ':''}${x}</p>`).join('');
  $('introFF').innerHTML = `<p><b>Fahrzeugführer</b></p>` + lage.filter(([t]) => t === 'ff').map(([t, x]) => `<p>${x}</p>`).join('');
  radioShow = false;
  $('intro').classList.add('on')
};
$('bIntro').onclick = () => {
  $('intro').classList.remove('on');
  ui()
};

// Einsatzbericht: nächster Einsatz oder zum Titel
$('bAgain').onclick = () => {
  if (S.rep && S.rep.dead) {
    S.m = null;
    show('prof');
    return
  }
  if (S.rep && S.rep.watch) {
    startWatch();
    return
  }
  S.watch = false;
  clampKit();
  nextLevel();
  S.m = makeMission(S.kit);
  openPager('alarm', () => show('pack'))
};
$('bHome').onclick = () => {
  S.watch = false;
  S.m = null;
  show('title')
};

// Hilfe-Fenster „So wird gespielt“
const helpOn = v => $('help').classList.toggle('on', v);
$('bHelp1').onclick = () => helpOn(true);
$('bHelp2').onclick = () => helpOn(true);
$('bHelpX').onclick = () => helpOn(false);
$('help').onclick = e => {
  if (e.target.id === 'help') helpOn(false)
};

// Ton an/aus
const muteTxt = () => $('bMute').textContent = S.mute ? 'Ton aus' : 'Ton an';
muteTxt();
$('bMute').onclick = () => {
  S.mute = !S.mute;
  muteTxt()
};

// Funkanzeige antippen schließt sie
$('radio').onclick = () => {
  radioShow = false;
  radio()
};

// Klick auf einen Aktionsknopf
document.addEventListener('click', e => {
  const b = e.target.closest('#acts button,#glob button');
  if (!b || b.disabled) return;
  const o = CUR[+b.dataset.k];
  if (!o) return;
  ac();
  radioShow = false;
  act(o)
});

// Tippen aufs Spielfeld: Kachel auswählen bzw. dorthin gehen; darunter die Tastatur (Pfeile, Enter)
/* Zeiger auf dem Spielfeld: kurz tippen wählt ein Feld, ziehen verschiebt den gezoomten
   Ausschnitt, zwei Finger zoomen. PT: aktive Zeiger, pan/pinch: laufende Geste */
const PT = new Map(),
  VP = $('vp');
let pan = null,
  pinch = null;
const dist2 = () => {
  const [a, b] = [...PT.values()];
  return Math.hypot(a.x - b.x, a.y - b.y) || 1
};
VP.addEventListener('pointerdown', e => {
  PT.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY
  });
  try {
    VP.setPointerCapture(e.pointerId)
  } catch (_) {}
  const vp = $('vp');
  if (PT.size === 1) pan = {
    x: e.clientX,
    y: e.clientY,
    sl: vp.scrollLeft,
    st: vp.scrollTop,
    moved: false
  };
  else if (PT.size === 2) {
    pinch = {
      d: dist2(),
      z: ZM
    };
    if (pan) pan.moved = true
  }
});
VP.addEventListener('pointermove', e => {
  if (!PT.has(e.pointerId)) return;
  PT.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY
  });
  if (pinch && PT.size >= 2) {
    const [a, b] = [...PT.values()];
    setZoom(pinch.z * dist2() / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    return
  }
  if (!pan) return;
  const dx = e.clientX - pan.x,
    dy = e.clientY - pan.y;
  if (Math.hypot(dx, dy) > 8) pan.moved = true;
  if (pan.moved) {
    const vp = $('vp');
    vp.scrollLeft = pan.sl - dx;
    vp.scrollTop = pan.st - dy
  }
});
const ptrEnd = e => {
  if (!PT.has(e.pointerId)) return;
  PT.delete(e.pointerId);
  if (PT.size < 2) pinch = null;
  if (PT.size) return;
  const p = pan;
  pan = null;
  if (p && !p.moved && e.type === 'pointerup') tapAt(e)
};
VP.addEventListener('pointerup', ptrEnd);
VP.addEventListener('pointercancel', ptrEnd);
$('vp').addEventListener('wheel', e => {
  e.preventDefault();
  setZoom(ZM * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY)
}, {
  passive: false
});
// Ein Tipp aufs Spielfeld: Feld auswählen bzw. beim zweiten Tipp hingehen
function tapAt(e) {
  const m = S.m;
  if (!m || busy || (m.over && !S.sim) || S.watch) return;
  ac();
  const r = cv.getBoundingClientRect(),
    L = r.left + cv.clientLeft,
    Tp = r.top + cv.clientTop;
  const x = Math.floor((e.clientX - L) / cv.clientWidth * C),
    y = Math.floor((e.clientY - Tp) / cv.clientHeight * R);
  if (!inb(x, y)) return;
  const i = id(x, y);
  if (m.sel === i && m.prev && m.prev.k > 0) {
    const p = m.prev.path.slice(0, m.prev.k);
    radioShow = false;
    doMove(p);
    return
  }
  m.sel = i;
  if (!S.sim) preview();
  ui();
  draw()
}
addEventListener('keydown', e => {
  const m = S.m;
  if (S.scr !== 'game' || !m || busy || m.over || S.watch || S.sim) return;
  const d = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -C,
    ArrowDown: C
  } [e.key];
  if (d) {
    e.preventDefault();
    const x = tx(m.tf) + (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0),
      y = ty(m.tf) + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
    if (!inb(x, y)) return;
    const n = id(x, y);
    if (canWalk(n)) {
      const s = simulate([n]);
      if (s.k) doMove([n]);
      else {
        say('tf', s.why);
        ui()
      }
    } else {
      m.sel = n;
      preview();
      ui();
      draw()
    }
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    endRound()
  }
});

/* ---------- Start (mit Wiederherstellung nach einem Update) ---------- */
// Spielstart; nach einem Update wird der vorige Bildschirm wiederhergestellt
function start(d) {
  if (d && d.S && d.S.scr) {
    S = d.S;
    if (S.scr === 'game' && !S.m) S.scr = 'title';
    if (S.scr === 'report' && !S.rep) S.scr = 'title';
    if (S.scr === 'pack' && !S.m) S.scr = 'title'
  } else if (!STORE.prof.set) S.scr = 'prof';
  show(S.scr)
}
window.claude?.hot?.snapshot?.(() => ({
  S
}));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
