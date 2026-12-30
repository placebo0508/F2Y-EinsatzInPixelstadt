/* =====================================================================
   F2Y – Feuer in Pixelstadt · start.js
   ---------------------------------------------------------------------
   Bildschirmwechsel, alle Knöpfe und Eingaben (Tippen, Maus, Tastatur)
   und der Start des Spiels. Wird als letzte Datei geladen.
   ===================================================================== */
/* ---------- Bildschirme ---------- */
// Zeichenschleife des Spielbildschirms
let zeichenTakt = null;

// Wechselt den sichtbaren Bildschirm: 'prof', 'title', 'pack', 'game' oder 'report'.
// Schaltet die passenden Bereiche sichtbar, hält laufende Zeitgeber an und baut den neuen Bildschirm auf (im Spiel samt Zeichenschleife).
function show(bildschirm) {
  ZUSTAND.scr = bildschirm;
  ['splash', 'plaetze', 'prof', 'title', 'uniform', 'uebSel', 'pack', 'game', 'report'].forEach(elementId => $(elementId).classList.toggle('on', elementId === bildschirm));

  clearInterval(zeichenTakt);
  clearTimeout(BOT.tm);
  clearTimeout(SIM.tm);
  if (bildschirm !== 'game') ZUSTAND.sim = false;

  if (bildschirm === 'plaetze') renderPlaetze();
  if (bildschirm === 'prof') renderProf();
  if (bildschirm === 'title') renderTitle();
  if (bildschirm === 'uniform') renderUniform();
  if (bildschirm === 'uebSel') renderUebSel();
  if (bildschirm !== 'game' && bildschirm !== 'pack') $('ausb').classList.remove('on');
  if (bildschirm === 'report') $('report').scrollTop = 0;
  if (bildschirm === 'pack') packOeffnen();
  if (bildschirm === 'game') {
    $('game').classList.toggle('watching', !!ZUSTAND.watch);
    $('game').classList.toggle('simming', !!ZUSTAND.sim);
    $('watchbar').classList.toggle('on', !!(ZUSTAND.watch || ZUSTAND.sim));
    $('glbl').textContent = ZUSTAND.sim ? 'Brandverlauf' : 'Trupp';
    zuschauKnoepfeBeschriften();
    fit();
    calcVis();
    ui();
    draw();

    zeichenTakt = setInterval(() => {
      draw();
      follow()
    }, 160);
    if (ZUSTAND.watch) botLoop();
    if (ZUSTAND.sim) simLoop()
  }
  if (bildschirm === 'report') renderReport()
}

/* ---------- Spielfeldgröße, Zoom, Umgebung ----------
   fit(): Spielfeld passt ins Fenster (Faktor), mal Zoom ZOOM (1 bis 4).
   Gezoomt lässt sich der Ausschnitt (#vp) mit einem Finger verschieben, mit zwei Fingern,
   dem Mausrad oder den Knöpfen + / − zoomen. Der Ausschnitt folgt dem Truppführer.
   drawEnv(): zeichnet Garten, Gehweg und Straße im selben Pixelraster rund ums Haus,
   damit auf keinem Bildschirmformat ein leerer Hintergrund zu sehen ist. */
let ZOOM = 1,
  letzteTfKachel = -1;

// Passt die Größe des Spielfelds an das Fenster an (mal Zoomfaktor ZOOM).
// Berechnet den größten Faktor, bei dem das Spielfeld in den Ausschnitt passt, setzt die CSS-Größe und zeichnet die Umgebung neu.
function fit() {
  const ausschnitt = $('vp'),
    breite = ausschnitt.clientWidth - 12,
    hoehe = ausschnitt.clientHeight - 12;
  if (breite <= 0 || hoehe <= 0) return;

  const faktor = Math.max(1, Math.min(breite / BILD_BREITE, hoehe / BILD_HOEHE)) * ZOOM;
  SPIELFELD.style.width = Math.floor(BILD_BREITE * faktor) + 'px';
  SPIELFELD.style.height = Math.floor(BILD_HOEHE * faktor) + 'px';
  $('bZout').disabled = ZOOM <= 1;
  $('bZin').disabled = ZOOM >= 4;
  drawEnv();

  // Ganz herausgezoomt passt alles ins Fenster: Ausschnitt zurück auf den Anfang
  if (ZOOM <= 1) ausschnitt.scrollLeft = ausschnitt.scrollTop = 0
}

// Zoomt um einen Punkt (Bildschirmkoordinaten); ohne Punkt um den Truppführer.
// Merkt sich, wo der Punkt relativ im Spielfeld liegt, ändert den Zoom und scrollt so, dass der Punkt an derselben Stelle bleibt.
function setZoom(zoom, mitteX, mitteY) {
  zoom = Math.max(1, Math.min(4, zoom));
  if (Math.abs(zoom - ZOOM) < .01) return;

  const ausschnitt = $('vp'),
    spielfeldRahmen = SPIELFELD.getBoundingClientRect(),
    ausschnittRahmen = ausschnitt.getBoundingClientRect();
  if (mitteX == null) {
    const kachel = ZUSTAND.m ? ZUSTAND.m.tf : 0;
    mitteX = spielfeldRahmen.left + (kachelSpalte(kachel) + .5) / SPALTEN * spielfeldRahmen.width;
    mitteY = spielfeldRahmen.top + (kachelZeile(kachel) + .5) / REIHEN * spielfeldRahmen.height
  }

  const anteilX = (mitteX - spielfeldRahmen.left) / spielfeldRahmen.width,
    anteilY = (mitteY - spielfeldRahmen.top) / spielfeldRahmen.height;
  ZOOM = zoom;
  fit();

  ausschnitt.scrollLeft = SPIELFELD.offsetLeft + anteilX * SPIELFELD.clientWidth - (mitteX - ausschnittRahmen.left);
  ausschnitt.scrollTop = SPIELFELD.offsetTop + anteilY * SPIELFELD.clientHeight - (mitteY - ausschnittRahmen.top);
  drawEnv()
}
$('bZin').onclick = () => setZoom(ZOOM * 1.5);
$('bZout').onclick = () => setZoom(ZOOM / 1.5);

// Führt gezoomt den Ausschnitt nach, wenn der Truppführer nahe an den Rand kommt.
// Prüft, ob seine Position innerhalb eines Randstreifens liegt, und scrollt dann sanft so, dass er in der Mitte steht.
function follow() {
  const einsatz = ZUSTAND.m;
  if (ZOOM <= 1 || !einsatz || einsatz.tf === letzteTfKachel || ZEIGER.size) return;
  letzteTfKachel = einsatz.tf;

  const ausschnitt = $('vp'),
    kachelPx = SPIELFELD.clientWidth / SPALTEN,
    x = SPIELFELD.offsetLeft + (kachelSpalte(einsatz.tf) + .5) * kachelPx,
    y = SPIELFELD.offsetTop + (kachelZeile(einsatz.tf) + .5) * kachelPx,
    randX = Math.min(ausschnitt.clientWidth / 3, 2.5 * kachelPx),
    randY = Math.min(ausschnitt.clientHeight / 3, 2.5 * kachelPx);
  let links = ausschnitt.scrollLeft,
    oben = ausschnitt.scrollTop;

  if (x < links + randX || x > links + ausschnitt.clientWidth - randX) links = x - ausschnitt.clientWidth / 2;
  if (y < oben + randY || y > oben + ausschnitt.clientHeight - randY) oben = y - ausschnitt.clientHeight / 2;
  if (links !== ausschnitt.scrollLeft || oben !== ausschnitt.scrollTop) ausschnitt.scrollTo({
    left: links,
    top: oben,
    behavior: 'smooth'
  })
}

// Liefert einen kleinen Zufallswert (0 bis 1), der für jede Kachel immer gleich ausfällt.
// Mischt die Koordinaten und einen Zusatzwert mit großen Primzahlen und Bitoperationen (Hash).
const kachelZufall = (x, y, salz = 0) => {
  let wert = (x * 374761393 + y * 668265263 + salz * 2246822519) | 0;
  wert = Math.imul(wert ^ (wert >>> 13), 1274126177);
  return ((wert ^ (wert >>> 16)) >>> 0) / 4294967296
};

// Zeichnet einen Baum (Krone von oben, leicht schräg) an der Pixelposition posX, posY.
// Malt Stamm, dann die Krone Zeile für Zeile mit Umriss und je nach Höhe heller oder dunkler, zuletzt Glanzpunkte.
function envTree(kontext, posX, posY, gross) {
  const {
    rechteck
  } = zeichenHelfer(kontext), hellExtra = gross ? 1 : 0;
  rechteck(posX + 6, posY + 11, 4, 4, '#2a5a2a');

  const zeilen = gross ? [[5, 6], [3, 10], [2, 12], [1, 14], [1, 14], [1, 14], [2, 12], [3, 10], [5, 6]] : [[5, 6], [3, 10], [2, 12], [2, 12], [2, 12], [3, 10], [5, 6]];
  const versatzY = gross ? -2 : 0;
  zeilen.forEach(([einzug, breite], zeile) => {
    rechteck(posX + einzug, posY + versatzY + zeile, breite, 1, UMRISS_FARBE);
    rechteck(posX + einzug + 1, posY + versatzY + zeile, breite - 2, 1, zeile < 2 + hellExtra ? '#5ab85a' : zeile > zeilen.length - 3 ? '#1f6a2f' : '#3a9a44')
  });

  rechteck(posX + 5, posY + versatzY + 2, 2, 1, '#8ad88a');
  rechteck(posX + 4, posY + versatzY + 3, 1, 1, '#8ad88a')
}

// Zeichnet einen Busch (kleiner, runder und dunkler als ein Baum) an der Pixelposition posX, posY.
// Malt ihn Zeile für Zeile mit Umriss und Schattierung und setzt einen Glanzpunkt.
function envBush(kontext, posX, posY) {
  const {
    rechteck
  } = zeichenHelfer(kontext);
  [[5, 6], [3, 10], [2, 12], [2, 12], [2, 12], [3, 10], [5, 6]].forEach(([einzug, breite], zeile) => {
    rechteck(posX + einzug, posY + 5 + zeile, breite, 1, UMRISS_FARBE);
    rechteck(posX + einzug + 1, posY + 5 + zeile, breite - 2, 1, zeile < 2 ? '#4aa84f' : zeile > 4 ? '#1f6a2f' : '#2f7a3a')
  });
  rechteck(posX + 5, posY + 7, 2, 1, '#7ad07a')
}

// Zeichnet eine Kachel der Umgebung (x, y in Kacheln relativ zum Spielfeld, posX/posY in Pixeln).
// Entscheidet nach der Reihe, ob dort Außenfläche neben dem Fahrzeug, Bordstein, Straße, Gehweg oder Garten liegt, und malt das passende Muster.
function envTile(kontext, x, y, posX, posY) {
  const {
    rechteck
  } = zeichenHelfer(kontext), zufall = kachelZufall(x, y);
  if (y >= HAUS_REIHEN && y < REIHEN) return BOEDEN.aussen(kontext, posX / KACHEL_PX, posY / KACHEL_PX);

  if (y === REIHEN) {
    // Bordstein
    rechteck(posX, posY, 16, 16, '#9aa0ae');
    rechteck(posX, posY, 16, 1, '#b8bec8');
    rechteck(posX, posY + 12, 16, 4, '#c8ccd4');
    rechteck(posX, posY + 15, 16, 1, '#6a7080');
    return
  }

  if (y > REIHEN && y <= REIHEN + 3) {
    // Straße mit gestrichelter Mittellinie
    rechteck(posX, posY, 16, 16, '#4a4f5c');
    if ((x * 3 + y) % 7 === 0) rechteck(posX + 4, posY + 9, 2, 1, '#3e424e');
    if (y === REIHEN + 2 && (x & 1) === 0) rechteck(posX + 2, posY, 10, 2, '#e8e2c8');
    return
  }

  if (y === REIHEN + 4) {
    rechteck(posX, posY, 16, 16, '#9aa0ae');
    rechteck(posX, posY, 16, 4, '#c8ccd4');
    rechteck(posX, posY, 16, 1, '#6a7080');
    return
  }

  // Garten
  rechteck(posX, posY, 16, 16, '#3a9a4a');
  rechteck(posX + ((x * 7 + y * 3) & 7) + 3, posY + ((x * 5 + y * 11) & 7) + 4, 2, 1, '#6ac87a');
  rechteck(posX + ((x * 3 + y * 7) & 7) + 5, posY + ((x * 11 + y * 5) & 7) + 2, 1, 2, '#2a7a3a');
  if (zufall > .9) {
    rechteck(posX + 4, posY + 5, 2, 2, '#ffd800');
    rechteck(posX + 10, posY + 9, 2, 2, '#ff6b9a');
    rechteck(posX + 7, posY + 12, 2, 2, '#ffffff')
  }
}

// Zeichnet die Umgebung: alles außerhalb des Spielfelds, ausgerichtet am Kachelraster des Spielfelds.
// Malt alle sichtbaren Umgebungskacheln, Bäume, Büsche und Hecken auf eine Hilfsleinwand und überträgt sie skaliert auf den Hintergrund.
function drawEnv() {
  const hintergrund = $('bg'),
    ausschnitt = $('vp');
  if (!hintergrund || !BILD_BREITE) return;

  // Erst schrumpfen, sonst hält die alte (gezoomte) Größe den Ausschnitt künstlich groß
  hintergrund.style.width = hintergrund.style.height = '0px';
  const breite = Math.max(ausschnitt.scrollWidth, ausschnitt.clientWidth),
    hoehe = Math.max(ausschnitt.scrollHeight, ausschnitt.clientHeight),
    pixelDichte = Math.min(2, devicePixelRatio || 1);
  hintergrund.style.width = breite + 'px';
  hintergrund.style.height = hoehe + 'px';
  hintergrund.width = Math.ceil(breite * pixelDichte);
  hintergrund.height = Math.ceil(hoehe * pixelDichte);

  const massstab = SPIELFELD.clientWidth / BILD_BREITE,
    versatzX = SPIELFELD.offsetLeft,
    versatzY = SPIELFELD.offsetTop;
  if (!massstab) return;

  const x0 = Math.floor(-versatzX / massstab / KACHEL_PX) - 1,
    y0 = Math.floor(-versatzY / massstab / KACHEL_PX) - 1,
    x1 = Math.ceil((breite - versatzX) / massstab / KACHEL_PX) + 1,
    y1 = Math.ceil((hoehe - versatzY) / massstab / KACHEL_PX) + 1;
  const umgebung = leinwandNeu((x1 - x0) * KACHEL_PX, (y1 - y0) * KACHEL_PX),
    umgebungKontext = umgebung.getContext('2d');
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (x >= 0 && x < SPALTEN && y >= 0 && y < REIHEN) continue;
      envTile(umgebungKontext, x, y, (x - x0) * KACHEL_PX, (y - y0) * KACHEL_PX)
    }

  // Bäume und Büsche im Garten, nicht direkt an der Hauswand
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (y >= HAUS_REIHEN || (x >= -1 && x <= SPALTEN && y >= -1)) continue;
      const zufall = kachelZufall(x, y, 7);
      if (zufall < .16) envTree(umgebungKontext, (x - x0) * KACHEL_PX, (y - y0) * KACHEL_PX, zufall < .07);
      else if (zufall < .26) envBush(umgebungKontext, (x - x0) * KACHEL_PX, (y - y0) * KACHEL_PX)
    }

  // Durchgehende Hecke neben dem Haus (von oben: dunkles Band mit hellen Blattspitzen)
  for (const x of [-1, SPALTEN]) {
    const posX = (x - x0) * KACHEL_PX + (x < 0 ? 4 : 2),
      posY = (0 - y0) * KACHEL_PX + 4,
      heckenHoehe = HAUS_REIHEN * KACHEL_PX - 8;
    umgebungKontext.fillStyle = UMRISS_FARBE;
    umgebungKontext.fillRect(posX - 1, posY - 1, 12, heckenHoehe + 2);
    umgebungKontext.fillStyle = '#2f7a3a';
    umgebungKontext.fillRect(posX, posY, 10, heckenHoehe);
    for (let reihe = 0; reihe < heckenHoehe; reihe += 3) {
      umgebungKontext.fillStyle = (reihe / 3) % 2 ? '#4aa84f' : '#1f6a2f';
      umgebungKontext.fillRect(posX + 1 + (reihe * 7) % 7, posY + reihe, 2, 1);
      umgebungKontext.fillStyle = '#4aa84f';
      umgebungKontext.fillRect(posX + 6 - (reihe * 5) % 5, posY + reihe + 1, 2, 1)
    }
  }

  const kontext = hintergrund.getContext('2d');
  kontext.setTransform(pixelDichte, 0, 0, pixelDichte, 0, 0);
  kontext.imageSmoothingEnabled = false;
  kontext.fillStyle = '#3a9a4a';
  kontext.fillRect(0, 0, breite, hoehe);
  kontext.drawImage(umgebung, versatzX + x0 * KACHEL_PX * massstab, versatzY + y0 * KACHEL_PX * massstab, umgebung.width * massstab, umgebung.height * massstab)
}

// Bei Größenänderung des Fensters neu anpassen
const GROESSEN_BEOBACHTER = new ResizeObserver(() => {
  if (ZUSTAND.scr === 'game') fit()
});
GROESSEN_BEOBACHTER.observe($('stage'));

/* ---------- Eingabe ---------- */
// Titel → Einsatz: neuer Einsatz, Alarm auf dem Pager, danach Gerätehaus
function alarmStarten() {
  ZUSTAND.watch = false;
  ZUSTAND.sim = false;
  ZUSTAND.m = null;
  // Nach einem freien Einsatz: Leihgeräte zurück, wieder die eigene Packung
  if (ZUSTAND.leihgeraete) ZUSTAND.kit = letztePackung();
  ZUSTAND.leihgeraete = false;
  clampKit();
  nextLevel();
  ZUSTAND.m = alarmLage();
  openPager('alarm', () => show('pack'))
}
$('bStart').onclick = () => {
  audioKontext();
  alarmStarten()
};

// Freier Einsatz: ein selbst gewählter, schon freigeschalteter Einsatz. Er zählt nicht für Laufbahn, Budget und Abzeichen.
// Alle Geräte stehen als Leihgeräte bereit, Gerätehaus und gespeicherte Packung bleiben unberührt.
function freierEinsatz(key) {
  audioKontext();
  ZUSTAND.watch = false;
  ZUSTAND.sim = false;
  useLevel(key);
  ZUSTAND.m = makeMission(ZUSTAND.kit);
  ZUSTAND.m.frei = true;
  ZUSTAND.leihgeraete = true;
  clampKit();
  openPager('alarm', () => show('pack'))
}

// Blendet das Bonus-Fenster (Zuschauen und Brandverlauf) ein oder aus.
// Schaltet dazu die CSS-Klasse 'on' des Fensters.
const bonusOn = sichtbar => {
  // Aufgeklappte Gebäudelisten schließen: Beim nächsten Öffnen können andere Einsätze frei sein
  ['simPick', 'freiPick'].forEach(id => $(id).classList.remove('on'));
  $('bonus').classList.toggle('on', sichtbar)
};
$('bBonus').onclick = () => bonusOn(true);
$('bBonusX').onclick = () => bonusOn(false);
$('bonus').onclick = ereignis => {
  if (ereignis.target.id === 'bonus') bonusOn(false)
};
$('bWatch').onclick = () => {
  bonusOn(false);
  startWatch()
};

// Klappt im Bonus-Fenster eine Gebäudeauswahl auf oder zu; nach der Wahl schließt das Fenster und gewaehlt(key) läuft.
function gebaeudeWaehlen(feldId, frage, keys, gewaehlt) {
  const auswahlFeld = $(feldId),
    auf = !auswahlFeld.classList.contains('on');
  ['simPick', 'freiPick'].forEach(id => $(id).classList.remove('on'));
  if (!auf) return;
  auswahlFeld.classList.add('on');
  auswahlFeld.innerHTML = `<small>${frage}</small>` + einsaetzeNachKategorie(level => `<button class="b" data-l="${level.key}">${level.name}</button>`, keys);
  auswahlFeld.querySelectorAll('button').forEach(knopf => knopf.onclick = () => {
    auswahlFeld.classList.remove('on');
    bonusOn(false);
    gewaehlt(knopf.dataset.l)
  })
}

// Freier Einsatz und Brandverlauf: nur freigeschaltete Gebäude
$('bFrei').onclick = () => gebaeudeWaehlen('freiPick', 'Welcher Einsatz?', freieEinsaetze(SPIELSTAND.rank | 0), freierEinsatz);
$('bSim').onclick = () => gebaeudeWaehlen('simPick', 'Welches Gebäude?', freieEinsaetze(SPIELSTAND.rank | 0), key => {
  SIM.lvl = key;
  startSim()
});

// Pager-Tasten
$('pAcc').onclick = $('pGo').onclick = () => pagerOk();
$('pBack').onclick = () => pagerBack();
$('pOpt').onclick = () => GERAEUSCHE.step();
$('pUp').onclick = () => lcdScroll(-1);
$('pDn').onclick = () => lcdScroll(1);
$('bPager').onclick = () => {
  if (ZUSTAND.m && ZUSTAND.m.alarm) openPager('memo')
};

// Tastatur am Pager: Enter bestätigt, Pfeile blättern, Escape geht zurück (fängt die Tasten vor dem Spiel ab)
addEventListener('keydown', ereignis => {
  if (!offenerPager) return;

  if (ereignis.key === 'Enter') {
    ereignis.preventDefault();
    ereignis.stopImmediatePropagation();
    pagerOk()
  } else if (ereignis.key === 'ArrowUp' || ereignis.key === 'ArrowDown') {
    ereignis.preventDefault();
    ereignis.stopImmediatePropagation();
    lcdScroll(ereignis.key === 'ArrowUp' ? -1 : 1)
  } else if (ereignis.key === 'Escape') {
    ereignis.preventDefault();
    ereignis.stopImmediatePropagation();
    pagerBack()
  }
}, true);

// Profil: Geschlecht, Schwierigkeitsgrad, speichern
$('bProf').onclick = () => show('prof');
$('bUni').onclick = () => show('uniform');
$('bUniZurueck').onclick = () => show('title');
$('seg').onclick = ereignis => {
  const knopf = ereignis.target.closest('button');
  if (knopf) profSeg(knopf.dataset.g)
};
$('segD').onclick = ereignis => {
  const knopf = ereignis.target.closest('button');
  if (knopf && !knopf.disabled) profDiff(knopf.dataset.d)
};
$('bProfOk').onclick = () => {
  const neuesProfil = !(SPIELSTAND.prof.set && SPIELSTAND.prof.d);
  SPIELSTAND.prof = {
    name: $('inName').value.trim().slice(0, 24),
    g: profilGeschlecht,
    ff: $('inFF').value.trim().slice(0, 40),
    set: 1,
    d: neuesProfil ? profilGrad : SPIELSTAND.prof.d
  };

  if (neuesProfil) {
    SPIELSTAND.cash = DIFF[profilGrad].start;
    SPIELSTAND.inv = startBestand();
    ZUSTAND.kit = startGepaeck();
    clampKit()
  }

  saveStore();
  show('title');
  // Neues Profil ohne Atemschutzlehrgang: Ausbilder fragt nach Erfahrung oder Grundlehrgang
  if (neuesProfil && !uebungFertig().length) {
    $('uebFrageTxt').innerHTML = `Willkommen in der ${htmlSicher(wehrImDativ(SPIELSTAND.prof.ff))}! Hast du bereits Erfahrung oder brauchst du den Grundlehrgang?`;
    $('uebFrage').classList.add('on')
  }
};
// Neues Spiel abbrechen: zurück zur Auswahl, der zuletzt gespielte Platz bleibt geladen
$('bProfZurueck').onclick = () => {
  platzLaden(aktiverPlatz());
  show('plaetze')
};

// Speicherplätze: weiterspielen, neues Spiel beginnen, löschen (mit Rückfrage)
$('bPlaetze').onclick = () => show('plaetze');
$('bPlaetzeZurueck').onclick = () => show('title');
$('platzListe').onclick = ereignis => {
  const knopf = ereignis.target.closest('button');
  if (!knopf) return;
  const nr = +knopf.dataset.nr;

  if (knopf.dataset.tun === 'spielen') {
    if (nr !== PLATZ) platzLaden(nr);
    if (SPIELSTAND.prof.set) saveStore();
    show(SPIELSTAND.prof.set ? 'title' : 'prof')
  } else if (knopf.dataset.tun === 'neu') {
    platzLaden(nr);
    show('prof')
  } else {
    if (knopf.dataset.tun === 'loeschenJa') platzLoeschen(nr);
    renderPlaetze(knopf.dataset.tun === 'loeschen' ? nr : 0)
  }
};

// Steuerung im Zuschauen-Modus und im Brandverlauf: Tempo, Pause, Beenden
// Liefert das Steuerobjekt des laufenden Modus (SIM im Brandverlauf, sonst BOT).
// Entscheidet anhand von ZUSTAND.sim.
const zuschauSteuerung = () => ZUSTAND.sim ? SIM : BOT;

// Beschriftet die Knöpfe für Tempo und Pause passend zum aktuellen Zustand.
// Liest Tempo und Pause aus dem Steuerobjekt und setzt die Knopftexte.
const zuschauKnoepfeBeschriften = () => {
  $('wSpd').textContent = 'Tempo ' + zuschauSteuerung().spd + '×';
  $('wPause').textContent = zuschauSteuerung().pause ? (ZUSTAND.sim ? '▶ Play' : 'Weiter') : 'Pause'
};
$('wSpd').onclick = () => {
  const steuerung = zuschauSteuerung();
  steuerung.spd = steuerung.spd >= 4 ? 1 : steuerung.spd * 2;
  zuschauKnoepfeBeschriften()
};
$('wPause').onclick = () => {
  const steuerung = zuschauSteuerung();
  if (ZUSTAND.sim && ZUSTAND.m && ZUSTAND.m.over) return;
  // Im Brandverlauf erst den Brandort wählen
  if (ZUSTAND.sim && SIM.wahl) return;
  steuerung.pause = !steuerung.pause;
  zuschauKnoepfeBeschriften();
  ui()
};
$('wStop').onclick = () => {
  clearTimeout(BOT.tm);
  clearTimeout(SIM.tm);
  ZUSTAND.watch = false;
  ZUSTAND.sim = false;
  ZUSTAND.m = null;
  show('title')
};

// Gerätehaus: zurück, kaufen, packen, ausrücken
$('bBack').onclick = () => UEBUNG.aktiv ? uebungBeenden() : ZUSTAND.m && ZUSTAND.m.frei ? show('title') : absageOn(true);

// Rückfrage beim Verlassen des Gerätehauses: Der Alarm bleibt offen, oder die Nachbarwache übernimmt ihn gegen Geld (DIFF.absage)
function absageOn(sichtbar) {
  if (sichtbar) {
    const kosten = schwierigkeitsDaten().absage,
      reicht = SPIELSTAND.cash >= kosten;
    $('absageTxt').textContent = `${LEVEL.name} wartet auf euch. Nehmt ihr den Einsatz nicht an, muss die Nachbarwache anfahren – das kostet ${kosten} €.`;
    $('absageKosten').textContent = reicht ? `−${kosten} €, Budget danach: ${zahlDeutsch(SPIELSTAND.cash - kosten)} €` : `Kostet ${kosten} €, dafür reicht dein Budget nicht`;
    $('bAblehnen').disabled = !reicht
  }
  $('absage').classList.toggle('on', sichtbar)
}
$('bAbsageX').onclick = () => absageOn(false);
$('absage').onclick = ereignis => {
  if (ereignis.target.id === 'absage') absageOn(false)
};
$('bSpaeter').onclick = () => {
  absageOn(false);
  show('title')
};
$('bAblehnen').onclick = () => {
  const kosten = schwierigkeitsDaten().absage;
  if (SPIELSTAND.cash < kosten) return;
  SPIELSTAND.cash -= kosten;
  SPIELSTAND.alarm = SPIELSTAND.alarmLage = null;
  ZUSTAND.m = null;
  saveStore();
  absageOn(false);
  show('title')
};
$('items').onclick = ereignis => {
  const knopf = ereignis.target.closest('button');
  if (!knopf) return;

  // Handy: Beschreibung auf- und zuklappen (immer nur eine offen)
  if (knopf.dataset.info) {
    packOffen = packOffen === knopf.dataset.info ? '' : knopf.dataset.info;
    renderPack();
    return
  }

  if (knopf.dataset.buy) {
    const teil = knopf.dataset.buy;
    // Schutz vor Doppeltippen: Nach einem Kauf liegt an derselben Stelle oft schon der nächste Kaufknopf
    if (Date.now() - letzterKauf < 500) return;
    if (SPIELSTAND.inv[teil] >= FAHRZEUG_BELADUNG[teil]) return;
    if (SPIELSTAND.cash < PREISE[teil]) {
      GERAEUSCHE.warn();
      knopf.animate([{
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

    letzterKauf = Date.now();
    SPIELSTAND.cash -= PREISE[teil];
    SPIELSTAND.inv[teil]++;
    saveStore();
    {
      const eintrag = ITEMS.find(item => item[0] === teil);
      if (weight(ZUSTAND.kit) + eintrag[2] <= MAX_GEWICHT) ZUSTAND.kit[teil]++
    }
    GERAEUSCHE.ok();
    renderPack();
    return
  }

  const teil = knopf.dataset.u || knopf.dataset.d;
  if (!teil) return;
  ZUSTAND.kit[teil] += knopf.dataset.u ? 1 : -1;
  renderPack()
};
$('bGo').onclick = () => {
  if (UEBUNG.aktiv) return uebungAusruecken();
  if (weight(ZUSTAND.kit) > MAX_GEWICHT) return;
  GERAEUSCHE.tatuetata();
  if (!ZUSTAND.m.frei) {
    SPIELSTAND.kit = { ...ZUSTAND.kit };
    saveStore()
  }

  const lage = ZUSTAND.m.lage;
  ZUSTAND.m.kit = {
    ...ZUSTAND.kit
  };
  ZUSTAND.m.rt = schlauchtruppNeu(ZUSTAND.kit);
  ZUSTAND.m.maxHose = ZUSTAND.kit.schlauch * 15;
  ZUSTAND.m.loescherRest = ZUSTAND.kit.loescher ? LOESCHER_FUELLUNG : 0;
  ZUSTAND.m.msgs = [];
  lage.forEach(([sprecher, text]) => say(sprecher, text));
  show('game');

  // Einweisung als Overlay; die Meldungen stehen danach im Funkverlauf, das Funkfeld bleibt zu
  $('introEL').innerHTML = `<p><b>Einsatzleiter</b></p>` + lage.filter(([sprecher]) => sprecher !== 'ff').map(([sprecher, text]) => `<p>${sprecher==='nb'?`<b>${LEVEL.nbName || 'Nachbarin'}:</b> `:''}${text}</p>`).join('');
  $('introFF').innerHTML = `<p><b>Fahrzeugführer</b></p>` + lage.filter(([sprecher]) => sprecher === 'ff').map(([sprecher, text]) => `<p>${text}</p>`).join('');
  funkSichtbar = false;
  $('intro').classList.add('on')
};
$('bIntro').onclick = () => {
  $('intro').classList.remove('on');
  ui()
};

// Einsatzbericht: nächster Einsatz oder zum Titel
$('bAgain').onclick = () => {
  if (ZUSTAND.rep && ZUSTAND.rep.watch) {
    startWatch();
    return
  }

  if (ZUSTAND.rep && ZUSTAND.rep.frei) freierEinsatz(LEVEL.key);
  else alarmStarten()
};
$('bHome').onclick = () => {
  ZUSTAND.watch = false;
  ZUSTAND.m = null;
  show('title')
};

// Blendet das Hilfe-Fenster „So wird gespielt“ ein oder aus.
// Schaltet dazu die CSS-Klasse 'on' des Fensters.
const helpOn = sichtbar => $('help').classList.toggle('on', sichtbar);
$('bHelp1').onclick = () => {
  lehrgangOn(false);
  helpOn(true)
};
$('bHelp2').onclick = () => helpOn(true);
$('bHelpX').onclick = () => helpOn(false);
$('help').onclick = ereignis => {
  if (ereignis.target.id === 'help') helpOn(false)
};

// Beschriftet den Ton-Knopf passend zum Zustand (Ton an/aus).
// Setzt den Knopftext anhand von ZUSTAND.mute.
const tonKnopfBeschriften = () => $('bMute').textContent = ZUSTAND.mute ? 'Ton aus' : 'Ton an';
tonKnopfBeschriften();
$('bMute').onclick = () => {
  ZUSTAND.mute = !ZUSTAND.mute;
  tonKnopfBeschriften()
};

// Funkanzeige antippen schließt sie
$('radio').onclick = () => {
  funkSichtbar = false;
  radio()
};

// Klick auf einen Aktionsknopf
document.addEventListener('click', ereignis => {
  const knopf = ereignis.target.closest('#acts button,#glob button');
  if (!knopf || knopf.disabled) return;

  const option = AKTUELLE_AKTIONEN[+knopf.dataset.k];
  if (!option) return;

  audioKontext();
  funkSichtbar = false;
  act(option)
});

// Tippen aufs Spielfeld: Kachel auswählen bzw. dorthin gehen; darunter die Tastatur (Pfeile, Enter)
/* Zeiger auf dem Spielfeld: kurz tippen wählt ein Feld, ziehen verschiebt den gezoomten
   Ausschnitt, zwei Finger zoomen. ZEIGER: aktive Zeiger, pan/pinch: laufende Geste */
const ZEIGER = new Map(),
  AUSSCHNITT = $('vp');
let pan = null,
  pinch = null;

// Liefert den Abstand der beiden aktiven Zeiger (für das Zoomen mit zwei Fingern).
// Nimmt die ersten zwei Zeiger aus ZEIGER und berechnet ihren Abstand, mindestens 1.
const zeigerAbstand = () => {
  const [zeigerA, zeigerB] = [...ZEIGER.values()];
  return Math.hypot(zeigerA.x - zeigerB.x, zeigerA.y - zeigerB.y) || 1
};

// Zeiger gedrückt: merken; ein Finger beginnt ein Verschieben, der zweite ein Zoomen
AUSSCHNITT.addEventListener('pointerdown', ereignis => {
  ZEIGER.set(ereignis.pointerId, {
    x: ereignis.clientX,
    y: ereignis.clientY
  });
  try {
    AUSSCHNITT.setPointerCapture(ereignis.pointerId)
  } catch (fehler) {}

  const ausschnitt = $('vp');
  if (ZEIGER.size === 1) pan = {
    x: ereignis.clientX,
    y: ereignis.clientY,
    sl: ausschnitt.scrollLeft,
    st: ausschnitt.scrollTop,
    moved: false
  };
  else if (ZEIGER.size === 2) {
    pinch = {
      d: zeigerAbstand(),
      z: ZOOM
    };
    if (pan) pan.moved = true
  }
});

// Zeiger bewegt: mit zwei Fingern zoomen, mit einem den Ausschnitt verschieben (ab 8 Pixel gilt es als Ziehen)
AUSSCHNITT.addEventListener('pointermove', ereignis => {
  if (!ZEIGER.has(ereignis.pointerId)) return;
  ZEIGER.set(ereignis.pointerId, {
    x: ereignis.clientX,
    y: ereignis.clientY
  });

  if (pinch && ZEIGER.size >= 2) {
    const [zeigerA, zeigerB] = [...ZEIGER.values()];
    setZoom(pinch.z * zeigerAbstand() / pinch.d, (zeigerA.x + zeigerB.x) / 2, (zeigerA.y + zeigerB.y) / 2);
    return
  }
  if (!pan) return;

  const dx = ereignis.clientX - pan.x,
    dy = ereignis.clientY - pan.y;
  if (Math.hypot(dx, dy) > 8) pan.moved = true;
  if (pan.moved) {
    const ausschnitt = $('vp');
    ausschnitt.scrollLeft = pan.sl - dx;
    ausschnitt.scrollTop = pan.st - dy
  }
});

// Beendet eine Zeigergeste (Loslassen oder Abbruch).
// Entfernt den Zeiger, beendet Zoom bzw. Verschieben und wertet einen kurzen Tipp ohne Bewegung als Tippen aufs Spielfeld.
const zeigerEnde = ereignis => {
  if (!ZEIGER.has(ereignis.pointerId)) return;
  ZEIGER.delete(ereignis.pointerId);
  if (ZEIGER.size < 2) pinch = null;
  if (ZEIGER.size) return;

  const geste = pan;
  pan = null;
  if (geste && !geste.moved && ereignis.type === 'pointerup') tapAt(ereignis)
};
AUSSCHNITT.addEventListener('pointerup', zeigerEnde);
AUSSCHNITT.addEventListener('pointercancel', zeigerEnde);
$('vp').addEventListener('wheel', ereignis => {
  ereignis.preventDefault();
  setZoom(ZOOM * (ereignis.deltaY < 0 ? 1.2 : 1 / 1.2), ereignis.clientX, ereignis.clientY)
}, {
  passive: false
});

// Verarbeitet einen Tipp aufs Spielfeld: Feld auswählen bzw. beim zweiten Tipp auf dasselbe Feld hingehen.
// Rechnet die Bildschirmposition in eine Kachel um; ist sie schon gewählt und erreichbar, wird der Weg gegangen, sonst nur ausgewählt.
function tapAt(ereignis) {
  const einsatz = ZUSTAND.m;
  if (!einsatz || bewegungLaeuft || (einsatz.over && !ZUSTAND.sim) || ZUSTAND.watch) return;
  audioKontext();

  const rahmen = SPIELFELD.getBoundingClientRect(),
    links = rahmen.left + SPIELFELD.clientLeft,
    oben = rahmen.top + SPIELFELD.clientTop;
  const x = Math.floor((ereignis.clientX - links) / SPIELFELD.clientWidth * SPALTEN),
    y = Math.floor((ereignis.clientY - oben) / SPIELFELD.clientHeight * REIHEN);
  if (!imSpielfeld(x, y)) return;

  const kachel = kachelNr(x, y);
  if (UEBUNG.aktiv && UEBUNG.halt) return;
  // Ein Tipp aufs Spielfeld hält „Brand ablöschen“ an
  if (AUTO_LAUF && AUTO_LAUF.loeschen) AUTO_LAUF = null;
  if (einsatz.sel === kachel && einsatz.prev && einsatz.prev.k > 0 && uebungErlaubt('gehen')) {
    const weg = einsatz.prev.path.slice(0, einsatz.prev.k);
    funkSichtbar = false;
    doMove(weg);
    return
  }

  einsatz.sel = kachel;
  if (!ZUSTAND.sim) preview();
  ui();
  draw()
}

// Tastatur im Spiel: Pfeile gehen einen Schritt (oder wählen das Feld, wenn man dort nicht hingehen kann), Enter beendet die Runde
addEventListener('keydown', ereignis => {
  const einsatz = ZUSTAND.m;
  if (ZUSTAND.scr !== 'game' || !einsatz || bewegungLaeuft || einsatz.over || ZUSTAND.watch || ZUSTAND.sim) return;

  const schritt = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -SPALTEN,
    ArrowDown: SPALTEN
  } [ereignis.key];
  if (UEBUNG.aktiv && (UEBUNG.halt || (schritt && !uebungErlaubt('gehen')) || (ereignis.key === 'Enter' && !uebungErlaubt('Runde beenden')))) return;
  // Auch eine Taste hält „Brand ablöschen“ an
  if ((schritt || ereignis.key === 'Enter') && AUTO_LAUF && AUTO_LAUF.loeschen) AUTO_LAUF = null;
  if (schritt) {
    ereignis.preventDefault();
    const x = kachelSpalte(einsatz.tf) + (ereignis.key === 'ArrowLeft' ? -1 : ereignis.key === 'ArrowRight' ? 1 : 0),
      y = kachelZeile(einsatz.tf) + (ereignis.key === 'ArrowUp' ? -1 : ereignis.key === 'ArrowDown' ? 1 : 0);
    if (!imSpielfeld(x, y)) return;

    const ziel = kachelNr(x, y);
    if (canWalk(ziel)) {
      const probelauf = wegProbelauf([ziel]);
      if (probelauf.k) doMove([ziel]);
      else {
        say('tf', probelauf.why);
        ui()
      }
    } else {
      einsatz.sel = ziel;
      preview();
      ui();
      draw()
    }
  }

  if (ereignis.key === 'Enter') {
    ereignis.preventDefault();
    endRound()
  }
});

/* ---------- Start (mit Wiederherstellung nach einem Update) ---------- */
// Startet das Spiel; nach einem Update wird der vorige Bildschirm wiederhergestellt.
// Übernimmt gesicherten Zustand, wenn vorhanden (und weicht bei fehlenden Daten auf den Titel aus), sonst geht es zum Profil oder Titel.
function start(gesichert) {
  if (gesichert && gesichert.S && gesichert.S.scr) {
    ZUSTAND = gesichert.S;
    if (ZUSTAND.scr === 'game' && !ZUSTAND.m) ZUSTAND.scr = 'title';
    if (ZUSTAND.scr === 'report' && !ZUSTAND.rep) ZUSTAND.scr = 'title';
    if (ZUSTAND.scr === 'pack' && !ZUSTAND.m) ZUSTAND.scr = 'title';
    // Einsätze aus einer Version ohne Glutnester ergänzen
    if (ZUSTAND.m && !ZUSTAND.m.glut) {
      ZUSTAND.m.glut = Array(ZUSTAND.m.fire.length).fill(0);
      ZUSTAND.m.brennt = Array(ZUSTAND.m.fire.length).fill(0)
    }
    // Atemschutzlehrgang wird nach einem Update nicht fortgesetzt
    if (ZUSTAND.m && ZUSTAND.m.lvl === 'uebung') {
      ZUSTAND.m = null;
      ZUSTAND.scr = 'uebSel'
    }
  } else ZUSTAND.scr = 'splash';

  show(ZUSTAND.scr)
}

// Startbildschirm: Ein Tipp (oder eine Taste) schaltet still den Ton frei und führt ins Hauptmenü des zuletzt gespielten Platzes,
// ist der leer zur Auswahl der Speicherplätze und ganz ohne Spielstand zum Profil.
function splashWeiter() {
  if (ZUSTAND.scr !== 'splash') return;
  audioKontext();
  show(SPIELSTAND.prof.set ? 'title' : belegtePlaetze().length ? 'plaetze' : 'prof')
}
$('splash').onclick = splashWeiter;
document.addEventListener('keydown', ereignis => {
  if (ZUSTAND.scr === 'splash' && !ereignis.repeat) splashWeiter()
});
window.claude?.hot?.snapshot?.(() => ({
  S: ZUSTAND
}));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
