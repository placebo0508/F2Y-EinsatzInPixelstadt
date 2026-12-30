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
// AKTUELLE_AKTIONEN: zurzeit angezeigte Aktionen · funkSichtbar: Funkanzeige sichtbar?
let AKTUELLE_AKTIONEN = [],
  funkSichtbar = false;

// Erzeugt das HTML für einen Aktionsknopf mit Kosten (AP · bar) oder dem Grund, warum er gesperrt ist.
// Wählt als Untertitel Hinweis, Sperrgrund oder die berechneten AP- und Luftkosten und setzt daraus den Button zusammen.
function knopfHtml(aktion, nummer) {
  const kosten = aktion.note ? aktion.note : aktion.dis ? aktion.dis : (aktion.ap ? `${aktion.ap} AP · ${barText(aktion.air!=null?aktion.air:aktion.ap*(aktion.e||1)/2)} bar` : aktion.ap === 0 ? 'frei' : '');

  return `<button class="b ${aktion.cls||''}" data-k="${nummer}" ${aktion.dis?'disabled':''}><span>${aktion.l}</span><small>${kosten}</small></button>`
}

// Liefert den Text der Infozeile: was ist auf der ausgewählten Kachel? (Raum, Rauch, Tür, Person …)
// Außenwand-Kacheln des aktuellen Einsatzes (Wand, Fenster oder Haustür am Spielfeldrand oder mit einem Nachbarn draußen, auch schräg), je Grundriss einmal berechnet.
let fassadeCache = { level: null, kacheln: null };
function fassadeKachel(kachel) {
  if (fassadeCache.level !== LEVEL) {
    const kacheln = new Set();
    for (let k = 0; k < KACHEL_ANZAHL; k++) {
      const feld = MAP[k];
      if (isOut(k) || !(feld.t === 'wall' || feld.t === 'win' || (feld.t === 'door' && feld.haus))) continue;
      const x = kachelSpalte(k), y = kachelZeile(k);
      let draussen = false;
      for (let dy = -1; dy <= 1 && !draussen; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          // Außerhalb des Spielfelds oder ein Straßenfeld gilt als draußen
          if ((dx || dy) && (nx < 0 || ny < 0 || nx >= SPALTEN || ny >= KACHEL_ANZAHL / SPALTEN || isOut(kachelNr(nx, ny)))) {
            draussen = true;
            break
          }
        }
      if (draussen) kacheln.add(k)
    }
    fassadeCache = { level: LEVEL, kacheln };
  }
  return fassadeCache.kacheln.has(kachel)
}

// Zeichnet eine unerkundete Außenwand-Kachel: dunkler Grund (außen Straße/Rasen), Wandstücke nur zu anderen Außenwänden, Fenster und Haustür.
function fassadeZeichnen(kontext, kachel) {
  const x = kachelSpalte(kachel),
    y = kachelZeile(kachel),
    feld = MAP[kachel],
    verbunden = (nx, ny) => imSpielfeld(nx, ny) && ny < HAUS_REIHEN && fassadeKachel(kachelNr(nx, ny));
  kontext.fillStyle = '#0b0716';
  kontext.fillRect(x * KACHEL_PX, y * KACHEL_PX, KACHEL_PX, KACHEL_PX);
  wandUntergrund(kontext, x, y, true);
  if (feld.t === 'wall') wandStueck(kontext, x, y, verbunden);
  else if (feld.t === 'win') winDraw(kontext, x, y, ZUSTAND.m.wins[kachel], feld.vert, verbunden);
  else if (feld.t === 'door' && feld.rolltor) rolltorDraw(kontext, x, y);
  else if (feld.t === 'door') doorDraw(kontext, x, y, '', false, true)
}

// Unter diesem Zustand (in %) steht nur noch „kritisch“: Ob jemand gestorben ist, stellt erst der Arzt fest (Einsatzbericht).
const ZUSTAND_KRITISCH = 10;
const zustandText = person => person.hp / 5 < ZUSTAND_KRITISCH ? 'kritisch' : `${Math.round(person.hp / 5)} %`;

// Prüft der Reihe nach Zuschaumodus, Auswahl, Erkundung, Außenbereich, Wand, Fenster, Tür, Person, Katze und Möbel.
function infoZeileText() {
  const einsatz = ZUSTAND.m,
    kachel = einsatz.sel;

  if (ZUSTAND.watch) return `<b>Computer-Trupp:</b> ${BOT.say||'macht sich bereit'}${BOT.pause?' · <b>Pause</b>':''}`;
  if (kachel < 0) return `<b>Tippe ein Feld an.</b> Weg, Türen, Möbel, Personen oder Feuer.`;

  const feld = MAP[kachel];
  if (!einsatz.seen[kachel] && !isOut(kachel) && !fassadeKachel(kachel)) return '<b>Unerkundet.</b> Hier warst du noch nicht.';

  const rauchText = !isOut(kachel) && smokeSpace(kachel) && einsatz.vis[kachel] ? ' · ' + RAUCH_STUFEN_TEXT[einsatz.smoke[kachel]] : '';
  const feuerText = einsatz.fire[kachel] && einsatz.vis[kachel] ? ' · <b style="color:#ff7a4a">brennt</b>' : einsatz.glut[kachel] && einsatz.vis[kachel] ? ` · <b style="color:#ffb03a">Glutnest</b>${einsatz.glut[kachel] === 1 ? ', glüht stark' : ''}` : '';

  if (isOut(kachel)) return feld.t === 'truck' ? '<b>Löschfahrzeug.</b> Die B-Leitung führt zum Verteiler vor dem Eingang.' : kachel === VERTEILER_KACHEL ? '<b>Verteiler.</b> Hier beginnt euer Schlauch – ab hier zählt die Länge.' : '<b>Straße.</b> Draußen ist die Luft frei.';
  if (feld.t === 'wall') return '<b>Wand.</b>';
  if (feld.t === 'win') return `<b>Fenster</b> · ${({zu:'geschlossen',offen:'offen',geplatzt:'geplatzt'})[einsatz.wins[kachel]]}`;

  if (feld.t === 'door') {
    if (feld.haus) return feld.rolltor ? '<b>Rolltor</b> · offen' : '<b>Haustür</b> · offen';

    const tuer = einsatz.doors[kachel],
      raum = otherRoom(kachel);
    const zustand = {
      open: 'offen',
      closed: 'geschlossen',
      locked: tuer.known ? 'abgeschlossen' : 'geschlossen',
      kaputt: 'aufgebrochen',
      burnt: 'durchgebrannt'
    } [tuer.st];

    return `<b>${tuerName(kachel, raum)}</b> · ${zustand}${tuer.keil?' · mit Holzkeil offen gehalten':tuerArt(tuer).schliesst?' · schließt selbst':''}${tuer.v?' · Rauchvorhang':''}${tuer.chk?' · geprüft: '+tuer.chk:''}${einsatz.hose.includes(kachel)?' · Schlauch liegt drin':''}${rauchText}`
  }

  const person = personAt(kachel);
  if (person && (einsatz.vis[kachel] || person.st === 'follow')) return `<b>${person.k==='child'?'Kind':(person.n||'Person')+(!lebt(person)||person.st==='lying'?', bewusstlos':person.st==='crouch'?', ansprechbar':', folgt dem Trupp')}</b>${person.hood?' · mit Fluchthaube':''} · Zustand ${zustandText(person)}${rauchText}`;
  if (einsatz.cat && einsatz.cat.i === kachel && einsatz.cat.st === 'free' && einsatz.vis[kachel]) return einsatz.cat.erwaehnt ? `<b>${katzenName(einsatz.cat)}</b> · schwarze Katze, flink und verängstigt` : '<b>Katze</b> · schwarz, flink und verängstigt';

  const hund = tiereFolgen(einsatz).find(tier => tier.i === kachel);
  if (hund) return `<b>${hund.name}</b> · läuft euch nach${rauchText}`;

  if (feld.f >= 0) {
    const moebelArt = MOEBEL_LISTE[feld.f][0],
      tier = einsatz.vis[kachel] && tiereListe(einsatz).find(eintrag => eintrag.f === feld.f);
    if (tier) return `<b>${MOEBEL[moebelArt].n}</b> · ${tier.st === 'drin' ? tier.name + (tier.art === 'hund' ? ' wartet hinter dem Gitter' : ' sitzt darin') : 'leer'}${feuerText}${rauchText}`;
    return `<b>${MOEBEL[moebelArt].n}</b>${VERSTECK[moebelArt]?(einsatz.searched.includes(feld.f)?' · durchsucht':' · Versteck, kann durchsucht werden'):''}${feuerText}${rauchText}`
  }

  return `<b>${RAUM_NAME[feld.room]}</b>${feuerText}${rauchText}`
}

// Frischt den Spielbildschirm auf: Kopfzeile, Infozeile, Knöpfe, Funk und Luftanzeige.
// Schreibt die Kennwerte als HTML in die Kopfzeile, baut die Aktionsknöpfe neu und zeichnet Funk und Manometer (im Brandverlauf eine eigene, kürzere Variante).
function ui() {
  const einsatz = ZUSTAND.m;
  if (!einsatz || ZUSTAND.scr !== 'game') return;

  if (ZUSTAND.sim) {
    $('kv').innerHTML = `<span>Runde</span><b>${einsatz.round}</b><span>Lüfter</span><b>${einsatz.fan?'läuft':'aus'}</b><span>Ansicht</span><b>${einsatz.wbk?'Wärmebild':'normal'}</b><span>Ablauf</span><b>${einsatz.over?'beendet':SIM.pause?'Pause':'läuft'}</b>`;
    $('info').innerHTML = simInfo();

    const aktionen = kachelAktionen(),
      globaleAktionen = dauerAktionen();
    AKTUELLE_AKTIONEN = [...aktionen, ...globaleAktionen];
    $('acts').innerHTML = aktionen.map((aktion, nummer) => knopfHtml(aktion, nummer)).join('');
    $('glob').innerHTML = globaleAktionen.map((aktion, nummer) => knopfHtml(aktion, nummer + aktionen.length)).join('');

    radio();
    return
  }

  const anzahlPersonen = einsatz.persons.length,
    // Wie es den Übergebenen geht, stellt erst der Arzt fest: Das steht im Bericht
    gerettet = einsatz.persons.filter(person => person.st === 'out').length;
  $('kv').innerHTML = `<span>Runde</span><b>${einsatz.round}</b><span>Schlauch</span><b>${einsatz.nozzle?hoseLen()+' / '+einsatz.maxHose+' m':'abgelegt'}</b><span>Gerettet</span><b>${gerettet} / ${anzahlPersonen}</b>${einsatz.cat&&einsatz.cat.ran?`<span>Katze</span><b>${({free:'entdeckt',carried:'dabei',out:'gerettet'})[einsatz.cat.st]}</b>`:''}${einsatz.kit.loescher?`<span>Feuerlöscher</span><b>${einsatz.loescherRest} / 6</b>`:''}${einsatz.kit.wbk?`<span>Wärmebild</span><b>${einsatz.wbk?'an':'aus'} · ${einsatz.bat} R</b>`:''}${einsatz.rt?`<span>Schlauchtrupp</span><b>${einsatz.rt.st==='loeschen'&&einsatz.rt.gewartet?'wartet':({ready:'bereit',vor:'geht vor',loeschen:'löscht',in:'geht vor',carry:'rettet',home:'kommt zurück'})[einsatz.rt.st]}</b>`:''}`;
  $('pips').innerHTML = Array.from({
    length: 9
  }, (_, stelle) => `<i class="${stelle<einsatz.ap?'on':''}"></i>`).join('');
  $('apn').textContent = einsatz.ap + ' AP';
  $('info').innerHTML = infoZeileText();

  const aktionen = kachelAktionen(),
    globaleAktionen = dauerAktionen();
  AKTUELLE_AKTIONEN = [...aktionen, ...globaleAktionen];
  $('acts').innerHTML = aktionen.map((aktion, nummer) => knopfHtml(aktion, nummer)).join('');
  $('glob').innerHTML = globaleAktionen.map((aktion, nummer) => knopfHtml(aktion, nummer + aktionen.length)).join('');
  if (UEBUNG.aktiv) uebungKnoepfe();

  gauge();
  radio()
}

// Zeigt die Funkanzeige mit Bild des Sprechers und den letzten Funksprüchen.
// Sammelt bis zu drei Meldungen derselben Runde, wählt die wichtigste als Kopf und setzt Bild bzw. Pixelfigur und Text ins HTML.
function radio() {
  const einsatz = ZUSTAND.m,
    anzeige = $('radio'),
    letzte = einsatz.msgs[einsatz.msgs.length - 1];

  if (!letzte || !funkSichtbar) {
    anzeige.classList.remove('on');
    return
  }

  const meldungen = einsatz.msgs.filter(meldung => meldung.b === letzte.b).slice(-3),
    hauptMeldung = meldungen.find(meldung => meldung.t === 'warn') || meldungen.find(meldung => meldung.t === 'el' || meldung.t === 'ff' || meldung.t === 'zf' || meldung.t === 'asu') || letzte;

  const bildVon = {
    el: 'img/el.webp',
    ff: 'img/ff.webp',
    zf: 'img/zf.webp',
    asu: 'img/asu.webp',
    // Meldungen des Trupps: der Atemschutzgeräteträger aus dem Gerätehaus
    tf: 'img/trupp.webp',
    tm: 'img/trupp.webp',
    warn: ZUSTAND.sim ? null : 'img/trupp.webp'
  };
  const sprecher = {
      el: ['Einsatzleiter', FIGUREN.el],
      ff: ['Fahrzeugführer', FIGUREN.ff],
      zf: ['Zugführer', FIGUREN.zf],
      asu: ['Atemschutzüberwachung', FIGUREN.ff],
      tf: ['Truppführer', FIGUREN.tf],
      tm: ['Truppmann', FIGUREN.tf],
      warn: ['Achtung', ZUSTAND.sim ? FIGUREN.f1 : FIGUREN.tf],
      sim: ['Brandverlauf', FIGUREN.f1],
      nb: [LEVEL.nbName || 'Nachbarin', FIGUREN.kid]
    },
    wer = sprecher[hauptMeldung.t] || sprecher.tf;

  anzeige.className = 'radio on' + (meldungen.some(meldung => meldung.t === 'warn') ? ' warn' : '');
  anzeige.innerHTML = `${bildVon[hauptMeldung.t]?`<img class="av" src="${bildVon[hauptMeldung.t]}" alt="">`:'<canvas width="16" height="16"></canvas>'}<div><p style="color:var(--yel);font-size:13px">${wer[0]} · Runde ${letzte.r} <span style="float:right;color:var(--mut)">✕</span></p>${meldungen.map(meldung=>`<p>${meldung.t!==hauptMeldung.t?'<b>'+sprecher[meldung.t][0]+':</b> ':''}${meldung.x}</p>`).join('')}</div>`;

  const leinwand = anzeige.querySelector('canvas');
  if (leinwand) leinwand.getContext('2d').drawImage(wer[1], 0, 0)
}

// Zeichnet das runde Manometer der Atemluft (0–300 bar, roter Bereich ab Warnsignal).
// Malt Ziffernblatt, Skala und Zeiger auf das Canvas und schreibt den Druck als Zahl darunter.
function gauge() {
  const einsatz = ZUSTAND.m,
    leinwand = $('gauge'),
    kontext = leinwand.getContext('2d'),
    mitteX = 88,
    mitteY = 88,
    radius = 80;
  kontext.clearRect(0, 0, 176, 176);
  const winkelVon = druck => (135 + druck / 300 * 270) * Math.PI / 180;

  kontext.fillStyle = UMRISS_FARBE;
  kontext.beginPath();
  kontext.arc(mitteX, mitteY, radius + 6, 0, 7);
  kontext.fill();
  kontext.fillStyle = '#f8f1dc';
  kontext.beginPath();
  kontext.arc(mitteX, mitteY, radius, 0, 7);
  kontext.fill();

  kontext.lineWidth = 12;
  kontext.strokeStyle = '#e82a2a';
  kontext.beginPath();
  kontext.arc(mitteX, mitteY, radius - 10, winkelVon(0), winkelVon(55));
  kontext.stroke();

  kontext.strokeStyle = UMRISS_FARBE;
  kontext.lineWidth = 3;
  for (let druck = 0; druck <= 300; druck += 50) {
    const richtung = winkelVon(druck);
    kontext.beginPath();
    kontext.moveTo(mitteX + Math.cos(richtung) * (radius - 4), mitteY + Math.sin(richtung) * (radius - 4));
    kontext.lineTo(mitteX + Math.cos(richtung) * (radius - 18), mitteY + Math.sin(richtung) * (radius - 18));
    kontext.stroke()
  }

  const richtung = winkelVon(Math.max(0, einsatz.air));
  kontext.strokeStyle = '#1d1330';
  kontext.lineWidth = 5;
  kontext.lineCap = 'round';
  kontext.beginPath();
  kontext.moveTo(mitteX, mitteY);
  kontext.lineTo(mitteX + Math.cos(richtung) * (radius - 16), mitteY + Math.sin(richtung) * (radius - 16));
  kontext.stroke();
  kontext.fillStyle = UMRISS_FARBE;
  kontext.beginPath();
  kontext.arc(mitteX, mitteY, 8, 0, 7);
  kontext.fill();

  kontext.font = '700 30px "Silkscreen","Pixelify Sans",sans-serif';
  kontext.textAlign = 'center';
  kontext.fillStyle = einsatz.air <= 55 ? '#c81c1c' : UMRISS_FARBE;
  kontext.fillText(Math.max(0, Math.round(einsatz.air)), mitteX, mitteY + 48);
  kontext.font = '600 18px "Pixelify Sans",sans-serif';
  kontext.fillText('bar', mitteX, mitteY + 66)
}

/* ---------- Zeichnen ---------- */
// Zeichenfläche des Spielfelds (ohne Glätten, damit die Pixel scharf bleiben)
const SPIELFELD = $('cv'),
  SPIELFELD_KONTEXT = SPIELFELD.getContext('2d');
SPIELFELD_KONTEXT.imageSmoothingEnabled = false;

// Zwischengespeicherte Ebenen: Boden/Möbel (basisEbene), Wände (wandEbene); basisVersion = gezeichnete Version
let basisEbene = null,
  wandEbene = null,
  basisVersion = -1,
  bildZaehler = 0;

// Zeichnet ein offenes Rolltor (Werkstatt): oben die aufgerollte Walze, an den Seiten gelb-schwarze Kanten.
// Malt die Walze als Streifen und setzt die Warnkanten nur dort, wo links bzw. rechts kein weiteres Rolltor-Feld anschließt.
function rolltorDraw(kontext, x, y) {
  const {
    rechteck
  } = zeichenHelfer(kontext),
    pixelX = x * KACHEL_PX,
    pixelY = y * KACHEL_PX;

  rechteck(pixelX, pixelY, 16, 4, UMRISS_FARBE);
  rechteck(pixelX, pixelY + 1, 16, 2, '#9a9ab0');
  rechteck(pixelX, pixelY + 1, 16, 1, '#c8c8d8');

  const kanteLinks = !(MAP[kachelNr(x - 1, y)] || {}).rolltor,
    kanteRechts = !(MAP[kachelNr(x + 1, y)] || {}).rolltor;
  for (let j = 4; j < 16; j += 2) {
    if (kanteLinks) rechteck(pixelX, pixelY + j, 2, 2, (j >> 1) % 2 ? '#ffd800' : UMRISS_FARBE);
    if (kanteRechts) rechteck(pixelX + 14, pixelY + j, 2, 2, (j >> 1) % 2 ? '#ffd800' : UMRISS_FARBE)
  }
}

// Baut die untere Ebene: Rasen, Straße, Böden, Möbel, Pfützen, Brandspuren, Plane, Fahrzeug und Lüfter.
// Zeichnet alles einmal auf eine eigene Zeichenfläche, die dann bis zur nächsten Änderung (Version) wiederverwendet wird.
function buildBase(einsatz) {
  const leinwand = leinwandNeu(BILD_BREITE, BILD_HOEHE),
    kontext = leinwand.getContext('2d');
  const {
    rechteck,
    umriss
  } = zeichenHelfer(kontext);

  for (let y = HAUS_REIHEN; y < REIHEN; y++)
    for (let x = 0; x < SPALTEN; x++) BOEDEN.aussen(kontext, x, y);
  rechteck(0, HAUS_REIHEN * KACHEL_PX, BILD_BREITE, 2, '#6a7080');

  for (let kachel = 0; kachel < SPALTEN * HAUS_REIHEN; kachel++) {
    const x = kachelSpalte(kachel),
      y = kachelZeile(kachel),
      feld = MAP[kachel];
    if (feld.t === 'floor') BOEDEN[feld.fl](kontext, x, y);
    else wandUntergrund(kontext, x, y)
  }
  // Zimmernummern (LEVEL.nummern): kleines Schild auf dem Boden vor der Tür
  for (const [x, y, text] of LEVEL.nummern || []) {
    umriss(x * KACHEL_PX + 3, y * KACHEL_PX + 2, 10, 12, '#2a5ac0');
    rechteck(x * KACHEL_PX + 4, y * KACHEL_PX + 3, 8, 1, '#5a8ae8');
    kontext.fillStyle = '#ffffff';
    pixeltextSchreiben(kontext, text, x * KACHEL_PX + 6, y * KACHEL_PX + 5)
  }

  MOEBEL_LISTE.forEach(([moebelArt, x, y], nummer) => {
    if (!(einsatz.gas && einsatz.gas[nummer] && einsatz.gas[nummer].st === 'weg')) MOEBEL[moebelArt].d(kontext, x * KACHEL_PX, y * KACHEL_PX)
  });
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
    if (einsatz.burnt[kachel]) scorch(kontext, kachelSpalte(kachel), kachelZeile(kachel));
    else if (einsatz.kont && einsatz.kont[kachel]) russSchleier(kontext, kachelSpalte(kachel), kachelZeile(kachel));
  for (const kachel in einsatz.puddle || {}) puddle(kontext, kachelSpalte(+kachel), kachelZeile(+kachel), einsatz.puddle);

  if (!ZUSTAND.sim) {
    const planeX = kachelSpalte(PLANE[0]) * KACHEL_PX - 2,
      breite = 2 * KACHEL_PX + 4,
      hoehe = KACHEL_PX + 2,
      // In der untersten Reihe etwas höher legen, damit der Rand nicht abgeschnitten wird
      planeY = Math.min(kachelZeile(PLANE[0]) * KACHEL_PX + 2, REIHEN * KACHEL_PX - hoehe);
    rechteck(planeX, planeY, breite, hoehe, UMRISS_FARBE);
    rechteck(planeX + 1, planeY + 1, breite - 2, hoehe - 2, '#ffd800');
    rechteck(planeX + 1, planeY + 1, breite - 2, 1, '#fff3a0');
    rechteck(planeX + breite / 2, planeY + 1, 1, hoehe - 2, '#d8b000');
    [
      [2, 2],
      [breite - 3, 2],
      [2, hoehe - 3],
      [breite - 3, hoehe - 3]
    ].forEach(([oesenX, oesenY]) => rechteck(planeX + oesenX - 1, planeY + oesenY - 1, 2, 2, '#5a5a70'))
  }

  const fahrzeugX = 2,
    fahrzeugY = HAUS_REIHEN * KACHEL_PX;
  if (!ZUSTAND.sim) fahrzeugZeichnen(kontext, fahrzeugX, fahrzeugY);

  if (einsatz.fan) {
    const luefterX = LEVEL.luefter[0] * KACHEL_PX,
      luefterY = LEVEL.luefter[1] * KACHEL_PX + 1;
    umriss(luefterX + 1, luefterY + 1, 14, 14, '#5a5a70');
    umriss(luefterX + 3, luefterY + 3, 10, 10, '#c8c8d8');
    rechteck(luefterX + 7, luefterY + 4, 2, 8, '#5a5a70');
    rechteck(luefterX + 4, luefterY + 7, 8, 2, '#5a5a70');
    rechteck(luefterX + 7, luefterY + 7, 2, 2, '#e82a2a')
  }

  return leinwand
}

// Pixelbild des Löschfahrzeugs (eingebettet)
const LF_BILD = new Image();
LF_BILD.onload = () => {
  basisEbene = null
};
LF_BILD.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAgCAYAAACFM/9sAAAKuElEQVR4AeSZLWzcaBrHn43CE2Awi7fAoHwDDApXugEGhQUD5qTCSjdgQGGBwZxUWGAwoLDAYE46WGAwlQ4GGOTwDjBIeKS9/+95/drOZDJJ97qVVpv47+f7/Xj8ftjvnNgT/ibnk9/AE1z/ci6PJpDEnT+/MAD/l8vQIx1+NIHEp0li1raw3wSTbkT/Gel+Ah5MYOwcAdvPG7veXcFa1H8tJZiY6zT5Db58PbP6fXEcHwur5Fe9vAh+kmswjkMGna540fm+XyhmhLeqr4f0byNm1kRfdPC93xDTvJ5a8/y87z99ACfcxqCToDi9tarDQrSe3FrzO0AcZVEm9aS7U4jNP6wte7M8jldLy+WXf9oGP8kZUFxR1Xd0yGD5ufN9s5J9hHeqr4f07yLWlkZfdPC93xCTftj0s7D6WHoiTX8ngl90ELig2/L21HKB2fuP1OynxOxMaGSrO5yJHoT8ol6sKVyeZjONpsXrhfV4W9hCT32AZOydrnB7YZEGP/nInmapxxYaeZSXZpml0rlvXwa+RReveu+Vhx19xNg36Lzh3S0+/LppLCbRE5hlmU8r/Ngszl9M7fzFDNFIwI2Wv38qc1+EXCOomG9smm3s723qPvdu8h/rKGOqUZzVla0+rKwpC2vrWi6tNRpJVlVmVeVy29SWVJVZWVrTNoZsVSmdZPkm1oqvHG1VKUZXjVyaVZWsrcqujPhE8Y1iW6FRrIaQtdQNFKPCLVE9oK3VOfmbfL0cySuNSJXu17PJM7sQEFxPpyR4Aq8ur/xpStYlC8NORAJ1GqMJkbzsXqiR6c8y/Wx1P7YkHrmIzWVPu41ow8iWnKieVI1O9USBVKqvtURyJt/UEv2by+hkdBlfkMiHGGzIlEWZbHjUBY8PNk+8nL1cxdEmNsexrJoM30z1Y5f7nYv+k0iUTY1k5glE4VmFUacoKABFQF+gHlRTSCd6fbuhTxIevkg+1lq3TKNXxBZaS8mE+qERoyJUZyt4nVABWWOJXEit2lNBQTS76ewm6gWIBv9U/vJATsVTGTwgViaPcdk0wjUD8BNklrdqxAYkzV6GWSjWrrSJRiAv3y1td737oU8gysdAHya73CaXPzrcn3458/CN5K1vT4dRPl9akuWhL/O52XLpSFVBmufWSm7xUcfSPOtlbEmiZQO7kBBL/eKJMcnYU9HAJ+a87Nk8t1Tl4QdS1ZMgy7cVkiwzl+XrdslpprrM1O7Cqn+XVmrzkOjXTOvsRK9jfQJnp+dusCSQQ/efpKy1lpUdGlGpnnw1Wlcunj+zuqqs1FpTlZXzUFAsCiu1JlVA9lr2sihtqV0XrPTUizLI+KMDxEQs38y1jKl8xc67OHzwxwcelLKDgY/llt6GkjbKh861WmaYLfARTH/4k4myONWmsb69NjYQnxJYHgC78d8SM8Cu/IDbHXUmaaFkb/Q+udV6C1h3t5dbgw90G6ZJZ0e/kZ1po/D+upIOgRgooCzHLryrYot+2AE6AA+wg4GPsVfmZameaNcacn9cKQfE+ghk6iB0Otg+IK5hrvydNxLNZGDkUkShV4/ifWmBFh1FBsiBMk3wLz9WmkLfDE8uK07ZcV5ozxieQK28QZcMrm0cs4Mq+OzfY4zWL8sYa3LodaRNcndFKdXag0uapAYfkIgH0qnOYBNj4c/bwyYQxD/+Pq6LZqjBibBfsSewN3RB+O87HpQpUIsxtpt8bjdibtCtVnajZN6kmd1oUZY6XKOCvc6RHBy6O2W4zW/mot86+/cgqtrbOKpLqkHqcuUJPLzudR5DyEGOpAVD4u+LZ4zcug4qLb6BYRWJ3NfQp7Xha0r8f3zvtKbLZkhgJ4SFT+9CT61FyTpjZGgUntWVWUxc0zh/pql6pl3zqcXd94sNu2/5Lpo7GVNe1N++3s7mCfT1pbfsMZ3jnnYQC71VV5UnrFcqkWcMa5J3oNLeb4+52w4qBmb5L/lRVFV9x44MjsVhB8d88le5t7BpSJ6zw617tp7AQTvmgscwRce2p/AhPnq2kTlCfc3pEg4BuM90CDFgoUOJiJnz+z76ttG+2NpUXxJD3KyTQyw+YLAHPTs/OmIBZW8+rW3+au5AHsMTGL44pfZe3u24tH65SdyP+hyL+BKV0h+7eAhzfYlkAn7Hn/rcRxMNXunFGf+1jrQGrGytA4mA9R6/1irSSLc2Og2GuKALcZRBbAAPjl6DYA++xFM/78mL1wt9kQii6CI8gVEY6P3MUPi/pN69KG32n19t9/pXP+7ipGaIO8xpBriBRhR6B0TgKcMHlHoXBIXoGOhKNXyse5hfvF3oJXjro3Khoys/2oKqzkJAN8ZUI5u2JFqz+XLmpGiqw1t0593Jy/Tl1PgAwMaJTdNNi7jceAJrHSERdHWpwwEYQMagHZS7wLWJsexZY3Z7ehF0j9xT2af6EuEoqVosJGlX1ubDk7/3DqiNJ+j0Pqh3S17ysxT+cVAehWdZqldS+UfaxUd9pPFzLFX/5xrlxCqXEOMEfvH6XCN5yEmijTKOStZFHE9217sfNvp8QuhBtkCnYJSReFSTy1wbxhebfP7RTm+3nccDhIAk2HLxmdhtN43pLJDqm12xPKeq77GC3U9O0IUesFgfwdDy7a3OLq/t4nl3RiBl1xVxpsSujdz5CHRNf2t7DkYDzk+i54pW6lAZJzIwfJrxmQZ/EIq50UjVZfPzU0s0ojiMiL5xGkT5QapyehtPshf2mHHTxzF7btphtH+MnJPEVt2Dnb585t7zd6dOt5fXdq4DEARmEhTwmTfROcL9BKpcOtZ2Y5n167/oFCViJCCCArEdg8colqtVApuccahBrJMZpkGjeiKoM/JQ5FYNqN2X0+nGz/DQYz8E6uGU5ZCt1+khcCxPufg3aWgT/ObTFcQR18F+k1X73aCbcq776ECVRRbNtdbBU7DbGiOslpLd8zHUylRxwLeUrr/kE9cdf0j6UhknsVaygqyDTvHIdLRpGt9dkbEHqmTKBzlACVZiYl0k5y5q4zgtJDG819EG/MlLqV/d4MdgHUTuT2VwRAHUF0g/Apc6O0MB+BWN5DH1OAhF9xh4IsNzHLzRJZ04/3xlic75ELc62gr97VrixG+YhcCv9crCwg2k9I8lygudx0egICe64aSXeHxoE/ApK/3601pTV4zsxNMGpKRYWKZ2Vac7u49bq3SCXgtWkREzflDK9V5I7Am3nTYSaAS/yFXauTgmj7pDdDEZFlje89o8t0KvAYXWjIVeA6ai6CkvxlcsqhJmsrH7pXVtDo3GVNPZdU0VdNod8Zs+v7AF/nVl7IQgc9+m9/M4EqmyE9kSL6+1VLosMeNBFnolYRCh4/eTi679hdqU7iaW305MP2ntQQnTcykFZpmKt5g88naCAiAAeMDOvN5dw9ozdcCZvduqs0f16tPGlvoNd6ldfaXDTcqINijlx2Su8RHwdej33GWPK4s6/DhYXY19I49/5EVXOgSlnjTLLZvPLVsK0DH0kFMd72NPu7VvPMvYTPaBHay0EVI+/QDwfQIRAIYx0LHNxwU12tA/hOizT/Hf131rmTqWmvaMkkzf0IeQ/zL3UbTWMoL/17aBmIh7CYyGMY1v32PdsUrHft+bH7frWN1P9TtWBrZHE0hF15oa7EjwBP1ZQHsfwrfqw/8AAAD//38vuY4AAAAGSURBVAMAH8oKN2BycrQAAAAASUVORK5CYII=';

// Zeichnet das Löschfahrzeug samt Schatten und dem Schriftzug „LF 10“ auf der Fahrerkabine.
// Legt das eingebettete Pixelbild ab, malt ein rotes Schild darüber und setzt die Buchstaben Pixel für Pixel aus kleinen Mustern.
function fahrzeugZeichnen(kontext, fahrzeugX, fahrzeugY) {
  const {
    rechteck
  } = zeichenHelfer(kontext);

  rechteck(fahrzeugX + 2, fahrzeugY + 29, 78, 3, 'rgba(24,16,24,.35)');
  if (LF_BILD.complete && LF_BILD.naturalWidth) kontext.drawImage(LF_BILD, fahrzeugX, fahrzeugY);
  rechteck(fahrzeugX + 9, fahrzeugY + 11, 18, 7, '#e83c28');

  const muster = {
    L: ['1..', '1..', '1..', '1..', '111'],
    F: ['111', '1..', '11.', '1..', '1..'],
    1: ['.1.', '11.', '.1.', '.1.', '111'],
    0: ['111', '1.1', '1.1', '1.1', '111']
  };
  let schriftX = 11;
  for (const zeichen of 'LF10') {
    muster[zeichen].forEach((zeile, y) => [...zeile].forEach((pixel, x) => {
      if (pixel === '1') rechteck(fahrzeugX + schriftX + x, fahrzeugY + 12 + y, 1, 1, '#ffffff')
    }));
    schriftX += 4
  }
}

// Baut die obere Ebene: Wände, Fenster und Türen, die über Figuren und Rauch liegen.
// Geht alle Hauskacheln durch und ruft je nach Kachelart die passende Zeichenfunktion mit dem aktuellen Zustand auf.
function buildWalls(einsatz) {
  const leinwand = leinwandNeu(BILD_BREITE, BILD_HOEHE),
    kontext = leinwand.getContext('2d');

  for (let kachel = 0; kachel < SPALTEN * HAUS_REIHEN; kachel++) {
    const x = kachelSpalte(kachel),
      y = kachelZeile(kachel),
      feld = MAP[kachel];

    if (feld.t === 'wall') wandStueck(kontext, x, y);
    else if (feld.t === 'win') winDraw(kontext, x, y, einsatz.wins[kachel], feld.vert);
    else if (feld.t === 'door') {
      if (feld.rolltor) {
        rolltorDraw(kontext, x, y);
        continue
      }
      if (feld.haus) {
        doorDraw(kontext, x, y, '', false, true);
        continue
      }

      const tuer = einsatz.doors[kachel];
      const zustand = tuer.v ? 'vorhang' : tuer.st === 'open' ? 'offen' : (tuer.st === 'closed' || tuer.st === 'locked') ? 'zu' : 'kaputt';
      doorDraw(kontext, x, y, zustand, feld.vert, false, tuer.art, tuer.keil && tuer.st === 'open' && !tuer.v)
    }
  }

  return leinwand
}

// Rauch-Ebene: eigene Zeichenfläche, auf der der Rauch weich verlaufend und gerastert entsteht
// RAUCH_BREITE×RAUCH_HOEHE: Rauchraster in halben Kacheln
let RAUCH_LEINWAND, RAUCH_KONTEXT, RAUCH_BILDDATEN, RAUCH_RASTER, RAUSCHEN_X, RAUSCHEN_Y, RAUSCHEN_DIAGONAL, RAUCH_BREITE, RAUCH_HOEHE;

// Maske: wo darf Rauch erscheinen? (nur im Haus, nicht auf Wänden)
let RAUCH_MASKE = null;

// Legt nach einem Einsatzwechsel (useLevel) Spielfeldgröße und alle zwischengespeicherten Ebenen neu an.
// Erzeugt Rauch-Zeichenfläche und Rechenpuffer passend zum neuen Grundriss, verwirft alte Ebenen und passt das Canvas an.
function resetLayers() {
  RAUCH_BREITE = 2 * SPALTEN;
  RAUCH_HOEHE = 2 * HAUS_REIHEN;
  RAUCH_LEINWAND = leinwandNeu(BILD_BREITE, HAUS_REIHEN * KACHEL_PX);
  RAUCH_KONTEXT = RAUCH_LEINWAND.getContext('2d');
  RAUCH_BILDDATEN = RAUCH_KONTEXT.createImageData(BILD_BREITE, HAUS_REIHEN * KACHEL_PX);
  RAUCH_RASTER = new Float32Array(RAUCH_BREITE * RAUCH_HOEHE);
  RAUSCHEN_X = new Float32Array(BILD_BREITE);
  // Rauschen je Pixelzeile: so viele Einträge, wie das Haus hoch ist (kann höher als breit sein)
  RAUSCHEN_Y = new Float32Array(HAUS_REIHEN * KACHEL_PX);
  RAUSCHEN_DIAGONAL = new Float32Array(BILD_BREITE + HAUS_REIHEN * KACHEL_PX);

  RAUCH_MASKE = null;
  VIERTEL_BOEDEN = null;
  basisEbene = null;
  wandEbene = null;
  basisVersion = -1;

  if (SPIELFELD.width !== BILD_BREITE || SPIELFELD.height !== BILD_HOEHE) {
    SPIELFELD.width = BILD_BREITE;
    SPIELFELD.height = BILD_HOEHE;
    SPIELFELD_KONTEXT.imageSmoothingEnabled = false
  }
}
resetLayers();

// Liefert die Rauchmaske: für jeden Pixel, ob dort Rauch erscheinen darf (nur im Haus, nicht auf Wänden).
// Berechnet sie beim ersten Aufruf aus Bodenkacheln und Viertel-Quellen der Wände und hebt sie danach auf.
function smokeMask() {
  if (RAUCH_MASKE) return RAUCH_MASKE;

  const quellen = viertelBoeden();
  RAUCH_MASKE = new Uint8Array(BILD_BREITE * HAUS_REIHEN * KACHEL_PX);
  for (let pixelY = 0; pixelY < HAUS_REIHEN * KACHEL_PX; pixelY++)
    for (let pixelX = 0; pixelX < BILD_BREITE; pixelX++) {
      const kachel = kachelNr(pixelX >> 4, pixelY >> 4);
      RAUCH_MASKE[pixelY * BILD_BREITE + pixelX] = MAP[kachel].t === 'floor' || quellen[kachel][((pixelY >> 3) & 1) * 2 + ((pixelX >> 3) & 1)] >= 0 ? 1 : 0
    }

  return RAUCH_MASKE
}

// Zeichnet die Rauchschicht: Dichte je Kachel weich verlaufen lassen, Bayer-Raster, langsames Wabern.
// Füllt erst ein Raster in halben Kacheln, interpoliert dann je Pixel, addiert Wellenrauschen und setzt Pixel über die Bayer-Schwelle.
function smokeLayer(einsatz, sichtbar, zeit) {
  const quellen = viertelBoeden(),
    maske = smokeMask();
  let rauchDa = false;

  for (let rasterY = 0; rasterY < RAUCH_HOEHE; rasterY++)
    for (let rasterX = 0; rasterX < RAUCH_BREITE; rasterX++) {
      const kachel = kachelNr(rasterX >> 1, rasterY >> 1),
        feld = MAP[kachel];
      let dichte = 0;
      if (feld.t === 'floor' || (feld.t === 'door' && smokeSpace(kachel))) dichte = sichtbar[kachel] ? einsatz.smoke[kachel] : 0;
      else {
        const quelle = quellen[kachel][(rasterY & 1) * 2 + (rasterX & 1)];
        if (quelle >= 0 && sichtbar[quelle]) dichte = einsatz.smoke[quelle]
      }
      RAUCH_RASTER[rasterY * RAUCH_BREITE + rasterX] = dichte;
      if (dichte) rauchDa = true
    }

  const pixelDaten = RAUCH_BILDDATEN.data;
  pixelDaten.fill(0);

  if (rauchDa) {
    for (let x = 0; x < BILD_BREITE; x++) RAUSCHEN_X[x] = Math.sin(x * .55 + zeit * 1.7 + Math.sin(x * .13 + zeit * .6));
    for (let y = 0; y < RAUSCHEN_Y.length; y++) RAUSCHEN_Y[y] = Math.sin(y * .47 - zeit * 1.3);
    for (let stelle = 0; stelle < RAUSCHEN_DIAGONAL.length; stelle++) RAUSCHEN_DIAGONAL[stelle] = Math.sin(stelle * .23 + zeit * .9);
    const versatz = (zeit * 3) | 0;

    for (let pixelY = 0; pixelY < HAUS_REIHEN * KACHEL_PX; pixelY++) {
      const posY = Math.min(RAUCH_HOEHE - 1, Math.max(0, (pixelY - 3.5) / 8)),
        zeileOben = posY | 0,
        zeileUnten = Math.min(RAUCH_HOEHE - 1, zeileOben + 1),
        gewichtY = posY - zeileOben;

      for (let pixelX = 0; pixelX < BILD_BREITE; pixelX++) {
        const posX = Math.min(RAUCH_BREITE - 1, Math.max(0, (pixelX - 3.5) / 8)),
          spalteLinks = posX | 0,
          spalteRechts = Math.min(RAUCH_BREITE - 1, spalteLinks + 1),
          gewichtX = posX - spalteLinks;
        const obenLinks = RAUCH_RASTER[zeileOben * RAUCH_BREITE + spalteLinks],
          obenRechts = RAUCH_RASTER[zeileOben * RAUCH_BREITE + spalteRechts],
          untenLinks = RAUCH_RASTER[zeileUnten * RAUCH_BREITE + spalteLinks],
          untenRechts = RAUCH_RASTER[zeileUnten * RAUCH_BREITE + spalteRechts];
        if (!(obenLinks || obenRechts || untenLinks || untenRechts) || !maske[pixelY * BILD_BREITE + pixelX]) continue;

        const dichte = (obenLinks * (1 - gewichtX) + obenRechts * gewichtX) * (1 - gewichtY) + (untenLinks * (1 - gewichtX) + untenRechts * gewichtX) * gewichtY + (RAUSCHEN_X[pixelX] + RAUSCHEN_Y[pixelY] + RAUSCHEN_DIAGONAL[pixelX + pixelY]) * .24;
        if (BAYER_MATRIX[pixelY & 3][pixelX & 3] >= dichte * 4.3) continue;

        const byte = (pixelY * BILD_BREITE + pixelX) * 4,
          hell = (pixelX + pixelY + versatz) % 3;
        pixelDaten[byte] = hell ? 90 : 124;
        pixelDaten[byte + 1] = hell ? 90 : 124;
        pixelDaten[byte + 2] = hell ? 110 : 146;
        pixelDaten[byte + 3] = 255
      }
    }
  }

  RAUCH_KONTEXT.putImageData(RAUCH_BILDDATEN, 0, 0);
  return RAUCH_LEINWAND
}

// Farbverlauf des Wärmebilds (kalt dunkelblau → heiß weiß) als Tabelle mit 64 Stufen.
// Sucht für jede Stufe die zwei umgebenden Stützstellen und mischt deren Farben linear.
const WAERMEBILD_FARBEN = (() => {
  const stuetzstellen = [
      [0, [11, 6, 32]],
      [.25, [58, 16, 96]],
      [.45, [160, 32, 106]],
      [.62, [232, 64, 42]],
      [.8, [255, 160, 32]],
      [.92, [255, 224, 96]],
      [1, [255, 255, 255]]
    ],
    tabelle = [];

  for (let stufe = 0; stufe < 64; stufe++) {
    const anteil = stufe / 63;
    let unten = stuetzstellen[0],
      oben = stuetzstellen[stuetzstellen.length - 1];
    for (let j = 0; j < stuetzstellen.length - 1; j++)
      if (anteil >= stuetzstellen[j][0] && anteil <= stuetzstellen[j + 1][0]) {
        unten = stuetzstellen[j];
        oben = stuetzstellen[j + 1];
        break
      }
    const mischung = (anteil - unten[0]) / ((oben[0] - unten[0]) || 1);
    tabelle.push(unten[1].map((kanal, kanalNr) => Math.round(kanal + (oben[1][kanalNr] - kanal) * mischung)))
  }

  return tabelle
})();

// Liefert die Temperatur einer Kachel fürs Wärmebild (0 = kalt, 1 = Feuer).
// Feuer und Nachbarschaft zum Feuer sind fest heiß, Wände kalt, sonst zählt die Hitze des Raums.
function kachelTemperatur(kachel) {
  const einsatz = ZUSTAND.m,
    feld = MAP[kachel];

  if (einsatz.fire[kachel]) return 1;
  if (einsatz.glut[kachel]) return .85;
  if (nachbarKacheln(kachel).some(nachbar => einsatz.fire[nachbar])) return .72;
  if (feld.t === 'wall' || feld.t === 'win') return .05;

  const raum = feld.room || (feld.sides && MAP[feld.sides[0]].room);
  return .1 + (einsatz.heat[raum] || 0) / 12 * .5
}

// Legt das Wärmebild über das bereits gezeichnete Spielfeld.
// Liest die Pixel zurück und färbt jede sichtbare Kachel nach Temperatur und Helligkeit über die Farbtabelle WAERMEBILD_FARBEN um.
function waermebildZeichnen(sichtbar) {
  const bild = SPIELFELD_KONTEXT.getImageData(0, 0, BILD_BREITE, HAUS_REIHEN * KACHEL_PX),
    pixelDaten = bild.data;

  for (let kachel = 0; kachel < SPALTEN * HAUS_REIHEN; kachel++) {
    if (!sichtbar[kachel]) continue;

    const temperatur = kachelTemperatur(kachel),
      kachelX = kachelSpalte(kachel) * KACHEL_PX,
      kachelY = kachelZeile(kachel) * KACHEL_PX;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const byte = ((kachelY + y) * BILD_BREITE + kachelX + x) * 4,
          helligkeit = (pixelDaten[byte] * .3 + pixelDaten[byte + 1] * .59 + pixelDaten[byte + 2] * .11) / 255,
          farbe = WAERMEBILD_FARBEN[Math.round(Math.min(1, temperatur * .78 + helligkeit * .22) * 63)];
        pixelDaten[byte] = farbe[0];
        pixelDaten[byte + 1] = farbe[1];
        pixelDaten[byte + 2] = farbe[2]
      }
  }

  SPIELFELD_KONTEXT.putImageData(bild, 0, 0)
}

// Zeichnet eine Linie in mehreren Schichten (Schlauch, Leine, Wegvorschau).
// Fährt die Punktliste für jede Schicht (Breite, Farbe) einmal ab, von der breitesten Kontur bis zum hellen Kern.
function linieZeichnen(punkte, schichten) {
  SPIELFELD_KONTEXT.lineCap = 'round';
  SPIELFELD_KONTEXT.lineJoin = 'round';

  for (const [breite, farbe] of schichten) {
    SPIELFELD_KONTEXT.strokeStyle = farbe;
    SPIELFELD_KONTEXT.lineWidth = breite;
    SPIELFELD_KONTEXT.beginPath();
    punkte.forEach((punkt, nummer) => nummer ? SPIELFELD_KONTEXT.lineTo(punkt[0], punkt[1]) : SPIELFELD_KONTEXT.moveTo(punkt[0], punkt[1]));
    SPIELFELD_KONTEXT.stroke()
  }
}

// Zeichnet eine Figur auf eine Kachel; ein positives dy schneidet sie unten ab (z. B. beim Kriechen im Rauch).
// Rechnet die Kachel in Pixel um und zeichnet das Bild entweder ganz versetzt oder nur den oberen Teil nach unten verschoben.
function figurZeichnen(bild, kachel, dy = 0) {
  const x = kachelSpalte(kachel) * KACHEL_PX,
    y = kachelZeile(kachel) * KACHEL_PX;

  if (dy > 0) SPIELFELD_KONTEXT.drawImage(bild, 0, 0, 16, 16 - dy, x, y + dy, 16, 16 - dy);
  else SPIELFELD_KONTEXT.drawImage(bild, x, y + dy)
}

// Rollover: zeichnet flackernde Flammenpixel in der Rauchschicht belüfteter, heißer Brandräume.
// Setzt in jedem betroffenen, sichtbaren Rauchfeld bis zu vier kleine Striche, deren Lage und Farbe sich aus Kachel und Bildzähler ergeben.
function rollFlames(einsatz, sichtbar) {
  const farben = ['#ffd800', '#ff9a2a', '#e82a2a', '#ff7010'];

  for (const raum in RAUM_NAME) {
    if (!rollover(raum)) continue;

    for (const kachel of RAUM_KACHELN[raum]) {
      if (!sichtbar[kachel] || einsatz.smoke[kachel] < 2 || einsatz.fire[kachel]) continue;

      for (let flamme = 0; flamme < 4; flamme++) {
        const zufall = (kachel * 37 + flamme * 101 + (bildZaehler >> 1) * 53) % 256;
        if (zufall % 3 === 0) continue;
        SPIELFELD_KONTEXT.fillStyle = farben[(zufall >> 2) % 4];
        SPIELFELD_KONTEXT.fillRect(kachelSpalte(kachel) * KACHEL_PX + (zufall % 14) + 1, kachelZeile(kachel) * KACHEL_PX + ((zufall >> 4) % 8) + 1, 2, 1)
      }
    }
  }
}

// Zeichnet Rauchwölkchen an Türritzen: der Lüfter drückt ohne Abluft Rauch durch geschlossene Türen.
// Lässt je Tür drei kleine Wölkchen in Richtung der Zielkachel wandern, die mit der Zeit kleiner und dunkler werden.
function puffDraw(einsatz, sichtbar) {
  for (const [tuerKachel, zielKachel] of einsatz.puffs || []) {
    if (!sichtbar[tuerKachel] && !sichtbar[zielKachel]) continue;

    const startX = kachelSpalte(tuerKachel) * KACHEL_PX + 8,
      startY = kachelZeile(tuerKachel) * KACHEL_PX + 8,
      dx = kachelSpalte(zielKachel) - kachelSpalte(tuerKachel),
      dy = kachelZeile(zielKachel) - kachelZeile(tuerKachel);

    for (let wolke = 0; wolke < 3; wolke++) {
      const phase = (bildZaehler + wolke * 3) % 9,
        x = Math.round(startX + dx * (3 + phase) + (dy ? (wolke - 1) * 4 : 0)),
        y = Math.round(startY + dy * (3 + phase) - phase * .7 + (dx ? (wolke - 1) * 4 : 0)),
        groesse = phase < 6 ? 3 : 2;
      SPIELFELD_KONTEXT.fillStyle = phase < 6 ? '#7a7a90' : '#5a5a70';
      SPIELFELD_KONTEXT.fillRect(x - 1, y - 1, groesse + 1, groesse + 1);
      SPIELFELD_KONTEXT.fillStyle = phase < 3 ? '#e8e8f0' : '#c8c8d8';
      SPIELFELD_KONTEXT.fillRect(x, y, groesse - 1, groesse - 1)
    }
  }
}

// Zeichnet die Strömungspfeile des Lüfters (nur im Brandverlauf) auf jeder zweiten Kachel des Luftstroms.
// Holt den Luftstrom, dreht ein kleines Pfeilmuster in die Richtung zur Folgekachel und lässt es mit dem Bildzähler langsam wandern.
function flowDraw(einsatz) {
  const luftstrom = fanFlow();
  if (!luftstrom || !luftstrom.nx) return;

  const phase = (bildZaehler >> 3) % 4;
  // Pfeil als Pixelmuster in Blickrichtung rechts: [vor, quer]
  const pfeil = [[-4, 0], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [2, -1], [2, 1], [1, -2], [1, 2], [0, -3], [0, 3]];

  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++) {
    const ziel = luftstrom.nx[kachel];
    if (ziel < 0 || (kachelSpalte(kachel) + kachelZeile(kachel)) % 2) continue;

    const dx = kachelSpalte(ziel) - kachelSpalte(kachel),
      dy = kachelZeile(ziel) - kachelZeile(kachel),
      mitteX = kachelSpalte(kachel) * KACHEL_PX + 8 + dx * (phase - 1),
      mitteY = kachelZeile(kachel) * KACHEL_PX + 8 + dy * (phase - 1);
    // erst ein dunkler Schatten, dann der helle Pfeil (quer steht senkrecht zur Richtung)
    [['#1a3050', 1], ['#d8f6ff', 0]].forEach(([farbe, versatz]) => {
      SPIELFELD_KONTEXT.fillStyle = farbe;
      for (const [vor, quer] of pfeil) SPIELFELD_KONTEXT.fillRect(mitteX + dx * vor - dy * quer + versatz, mitteY + dy * vor + dx * quer + versatz, 1, 1)
    })
  }
}

// Zeichnet ein komplettes Bild des Spielfelds: Ebenen, Feuer, Rauch, Schlauch, Personen, Trupp, Auswahl und Vorschau.
// Baut bei Bedarf die zwischengespeicherten Ebenen neu und malt dann Schicht für Schicht von unten nach oben, zuletzt Nebel, Türmarken, Rufpfeil und Auswahlrahmen.
function draw() {
  if (ZUSTAND.scr !== 'game' || !ZUSTAND.m) return;

  const einsatz = ZUSTAND.m,
    kontext = SPIELFELD_KONTEXT,
    sichtbar = einsatz.vis,
    waermebild = einsatz.wbk && einsatz.bat > 0;
  bildZaehler++;

  if (basisVersion !== einsatz.ver || !basisEbene) {
    basisEbene = buildBase(einsatz);
    wandEbene = buildWalls(einsatz);
    basisVersion = einsatz.ver
  }
  kontext.drawImage(basisEbene, 0, 0);

  if (!ZUSTAND.sim) {
    // Blaulicht auf dem Fahrzeug
    const fahrzeugX = 2,
      fahrzeugY = HAUS_REIHEN * KACHEL_PX,
      blinkAn = bildZaehler % 4 < 2;
    kontext.fillStyle = blinkAn ? '#c8e8ff' : '#3a8aff';
    kontext.fillRect(fahrzeugX + 13, fahrzeugY + 7, 3, 3);
    kontext.fillStyle = blinkAn ? '#3a8aff' : '#c8e8ff';
    kontext.fillRect(fahrzeugX + 13, fahrzeugY + 19, 3, 3)
  }

  const mitte = kachel => [kachelSpalte(kachel) * KACHEL_PX + 8, kachelZeile(kachel) * KACHEL_PX + 8];
  if (!ZUSTAND.sim) {
    // B-Leitung vom Fahrzeug zum Verteiler vor dem Eingang (zählt nicht zur Schlauchlänge)
    const verteilerX = kachelSpalte(VERTEILER_KACHEL) * KACHEL_PX + 8,
      verteilerY = kachelZeile(VERTEILER_KACHEL) * KACHEL_PX + 8,
      leitungY = HAUS_REIHEN * KACHEL_PX + 16;
    linieZeichnen([
      [83, leitungY],
      [verteilerX, leitungY],
      [verteilerX, verteilerY]
    ], [
      [6, UMRISS_FARBE],
      [4, '#e8e0c8'],
      [1.5, '#ffffff']
    ]);

    const kastenX = kachelSpalte(VERTEILER_KACHEL) * KACHEL_PX + 3,
      kastenY = kachelZeile(VERTEILER_KACHEL) * KACHEL_PX + 5;
    kontext.fillStyle = UMRISS_FARBE;
    kontext.fillRect(kastenX, kastenY, 10, 7);
    kontext.fillStyle = '#c8c8d8';
    kontext.fillRect(kastenX + 1, kastenY + 1, 8, 5);
    kontext.fillStyle = '#e82a2a';
    kontext.fillRect(kastenX + 1, kastenY + 1, 2, 2);
    kontext.fillRect(kastenX + 4, kastenY + 1, 2, 2);
    kontext.fillRect(kastenX + 7, kastenY + 1, 2, 2)
  }

  // 2. Rohr des Schlauchtrupps: oranger Schlauch, etwas versetzt, damit er neben dem gelben zu sehen ist
  if (einsatz.rt && einsatz.rt.hose.length > 1) linieZeichnen(einsatz.rt.hose.map(kachel => mitte(kachel).map(wert => wert + 4)), [
    [5, UMRISS_FARBE],
    [3, '#ff8a1e'],
    [1, '#ffc080']
  ]);

  if (!ZUSTAND.sim) linieZeichnen([
    ...einsatz.hose.map(mitte)
  ], [
    [5, UMRISS_FARBE],
    [3, '#ffd800'],
    [1, '#fff3a0']
  ]);

  if (einsatz.leine.length > 1) {
    linieZeichnen(einsatz.leine.map(mitte), [
      [3.2, UMRISS_FARBE],
      [1.6, '#ffffff']
    ]);
    SPIELFELD_KONTEXT.setLineDash([2, 2]);
    linieZeichnen(einsatz.leine.map(mitte), [
      [1.6, '#3a8aff']
    ]);
    SPIELFELD_KONTEXT.setLineDash([])
  }

  if (!einsatz.nozzle && einsatz.noz >= 0) {
    const [x, y] = mitte(einsatz.noz);
    kontext.fillStyle = UMRISS_FARBE;
    kontext.fillRect(x - 4, y - 3, 9, 6);
    kontext.fillStyle = '#c8c8d8';
    kontext.fillRect(x - 3, y - 2, 7, 4);
    kontext.fillStyle = '#e82a2a';
    kontext.fillRect(x - 3, y - 2, 2, 4)
  }

  const flammenTakt = bildZaehler >> 1;
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
    if (einsatz.glut[kachel] && sichtbar[kachel]) glutZeichnen(kontext, kachel, flammenTakt);
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
    if (einsatz.fire[kachel] && sichtbar[kachel]) kontext.drawImage((kachel + flammenTakt) % 2 ? FIGUREN.f1 : FIGUREN.f2, kachelSpalte(kachel) * KACHEL_PX, kachelZeile(kachel) * KACHEL_PX - 1);

  if (waermebild) {
    kontext.drawImage(wandEbene, 0, 0);
    waermebildZeichnen(sichtbar)
  } else {
    kontext.drawImage(smokeLayer(einsatz, sichtbar, performance.now() / 1000), 0, 0);
    // Glut schimmert auch durch dichten Rauch
    kontext.globalAlpha = .6;
    for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++)
      if (einsatz.glut[kachel] && sichtbar[kachel] && einsatz.smoke[kachel] >= 2) glutZeichnen(kontext, kachel, flammenTakt);
    kontext.globalAlpha = 1;
    rollFlames(einsatz, sichtbar);
    kontext.drawImage(wandEbene, 0, 0)
  }
  puffDraw(einsatz, sichtbar);
  if (ZUSTAND.sim) flowDraw(einsatz);

  const bilder = waermebild ? WAERMEBILD_FIGUREN : FIGUREN,
    kriecht = kachel => !isOut(kachel) && einsatz.smoke[kachel] >= 2,
    // Atemschutznotfall: Truppführer und Truppmann liegen am Boden, bis der Sicherheitstrupp sie holt
    liegt = !!einsatz.notfall && !ZUSTAND.sim;
  einsatz.persons.forEach(person => {
    if (person.st === 'lying' && sichtbar[person.i]) figurZeichnen(waermebild ? WAERMEBILD_FIGUREN.pers : personBild(person, 'L'), person.i);
    if (person.st === 'crouch' && sichtbar[person.i]) figurZeichnen(waermebild ? WAERMEBILD_FIGUREN.adC : personBild(person, 'C'), person.i);
    // Beim Atemschutznotfall kauern mitgeführte Erwachsene neben dem liegenden Trupp und warten auf den Sicherheitstrupp
    if (person.st === 'follow' && liegt && person.k !== 'child') figurZeichnen(waermebild ? WAERMEBILD_FIGUREN.adC : personBild(person, 'C'), person.i);
    else if (person.st === 'follow') figurZeichnen(person.k === 'child' ? (waermebild ? WAERMEBILD_FIGUREN.kid : person.hood ? FIGUREN.kidH : FIGUREN.kid) : (waermebild ? WAERMEBILD_FIGUREN.adU : personBild(person, 'U')), person.i, kriecht(person.i) ? 2 : 0)
  });
  if (einsatz.cat && einsatz.cat.st === 'free' && sichtbar[einsatz.cat.i]) figurZeichnen(bilder.cat, einsatz.cat.i);
  tiereZeichnen(kontext, bilder, sichtbar, figurZeichnen);

  if (!ZUSTAND.sim) {
    // Sicherheitstrupp: wartet auf der Plane oder läuft nach einem Mayday zum Trupp
    // Beim Anlaufen blickt jeder in seine letzte Laufrichtung (st2 folgt st1 auf dessen vorigem Feld)
    const sicherheitsTrupp = einsatz.may;
    figurZeichnen(sicherheitsTrupp && sicherheitsTrupp.d ? FIGUREN.stD[sicherheitsTrupp.d] : FIGUREN.st1, sicherheitsTrupp ? sicherheitsTrupp.a : PLANE[0], -2);
    figurZeichnen(sicherheitsTrupp && sicherheitsTrupp.db ? FIGUREN.stD[sicherheitsTrupp.db] : FIGUREN.st2, sicherheitsTrupp ? sicherheitsTrupp.b : PLANE[1], -2)
  }

  if (einsatz.rt) {
    const trupp = einsatz.rt,
      bereit = trupp.st === 'ready',
      zeigen = kachel => isOut(kachel) || sichtbar[kachel],
      richtung = trupp.b !== trupp.a ? richtungVon(trupp.b, trupp.a) : 'u',
      person = trupp.st === 'carry' ? einsatz.persons[trupp.p] : null;
    if (zeigen(trupp.b)) figurZeichnen(bereit ? FIGUREN.rt2 : FIGUREN.rtD[richtung], trupp.b, kriecht(trupp.b) ? 3 : -2);
    if (zeigen(trupp.a)) {
      figurZeichnen(bereit ? FIGUREN.rt1 : FIGUREN.rtD[richtung], trupp.a, kriecht(trupp.a) ? 3 : -2);
      if (person && !trupp.fuehrt) kontext.drawImage(personBild(person, 'L'), kachelSpalte(trupp.a) * KACHEL_PX, kachelZeile(trupp.a) * KACHEL_PX - 9);
      // Geführte Person geht dicht neben dem Schlauchtrupp
      else if (person) kontext.drawImage(person.k === 'child' ? (person.hood ? FIGUREN.kidH : FIGUREN.kid) : personBild(person, 'U'), kachelSpalte(trupp.a) * KACHEL_PX + 6, kachelZeile(trupp.a) * KACHEL_PX)
    }
  }

  if (!ZUSTAND.sim) figurZeichnen(liegt ? bilder.tmL : bilder.tmD[einsatz.dM || 'u'], einsatz.tm, liegt ? 0 : kriecht(einsatz.tm) ? 3 : -2);
  if (truppmannTraegtKatze(einsatz)) {
    const x = kachelSpalte(einsatz.tm) * KACHEL_PX,
      y = kachelZeile(einsatz.tm) * KACHEL_PX;
    kontext.drawImage(bilder.cat, 4, 4, 10, 12, x + 6, y - 2, 8, 10)
  }
  if (!ZUSTAND.sim) figurZeichnen(liegt ? bilder.tfL : bilder.tfD[einsatz.dF || 'u'], einsatz.tf, liegt ? 0 : kriecht(einsatz.tf) ? 3 : -3);
  if (einsatz.carry >= 0) {
    // Getragene Person: auf den Schultern, beim Atemschutznotfall liegt sie halb über dem Truppführer
    const person = einsatz.persons[einsatz.carry];
    kontext.drawImage(waermebild ? WAERMEBILD_FIGUREN.pers : personBild(person, 'L'), kachelSpalte(einsatz.tf) * KACHEL_PX, kachelZeile(einsatz.tf) * KACHEL_PX - (liegt ? 5 : 9))
  }

  // Nebel: Unerkundetes schwarz, gerade nicht Sichtbares abgedunkelt; die Außenwände mit Fenstern und Haustür sieht man immer (von draußen)
  for (let kachel = 0; kachel < SPALTEN * HAUS_REIHEN; kachel++) {
    if (!einsatz.seen[kachel] && !fassadeKachel(kachel)) {
      kontext.fillStyle = '#0b0716';
      kontext.fillRect(kachelSpalte(kachel) * KACHEL_PX, kachelZeile(kachel) * KACHEL_PX, KACHEL_PX, KACHEL_PX)
    } else if (!einsatz.seen[kachel]) {
      // Unerkundete Außenwand neu zeichnen, ohne Böden und Innenwände dahinter zu verraten
      fassadeZeichnen(kontext, kachel);
      kontext.fillStyle = 'rgba(12,8,28,.62)';
      kontext.fillRect(kachelSpalte(kachel) * KACHEL_PX, kachelZeile(kachel) * KACHEL_PX, KACHEL_PX, KACHEL_PX)
    } else if (!sichtbar[kachel]) {
      kontext.fillStyle = 'rgba(12,8,28,.62)';
      kontext.fillRect(kachelSpalte(kachel) * KACHEL_PX, kachelZeile(kachel) * KACHEL_PX, KACHEL_PX, KACHEL_PX)
    }
  }

  // Türmarken: Ergebnis der Türkontrolle und bekannte verschlossene Türen
  for (const tuerKachel of DOORS) {
    const tuer = einsatz.doors[tuerKachel];
    if (!einsatz.seen[tuerKachel] || MAP[tuerKachel].haus) continue;

    const geschlossen = tuer.st === 'closed' || tuer.st === 'locked';
    const x = kachelSpalte(tuerKachel) * KACHEL_PX,
      y = kachelZeile(tuerKachel) * KACHEL_PX;
    if (geschlossen && tuer.chk) {
      kontext.fillStyle = UMRISS_FARBE;
      kontext.fillRect(x + 5, y - 1, 6, 6);
      kontext.fillStyle = {
        kalt: '#3a8aff',
        warm: '#ff9a2a',
        heiß: '#e82a2a'
      } [tuer.chk];
      kontext.fillRect(x + 6, y, 4, 4)
    }
    if (tuer.st === 'locked' && tuer.known) {
      kontext.fillStyle = UMRISS_FARBE;
      kontext.fillRect(x + 4, y + 10, 8, 6);
      kontext.fillStyle = '#ffd800';
      kontext.fillRect(x + 5, y + 11, 6, 4)
    }
  }

  // Rufpfeil: zeigt in dieser Runde vom Truppführer aus in die Richtung, aus der auf den Ruf geantwortet wurde
  if (einsatz.call && einsatz.call.r === einsatz.round) {
    const dx = kachelSpalte(einsatz.call.to) - kachelSpalte(einsatz.tf),
      dy = kachelZeile(einsatz.call.to) - kachelZeile(einsatz.tf);
    const [x, y] = mitte(einsatz.tf);
    kontext.fillStyle = '#ffd800';
    kontext.strokeStyle = UMRISS_FARBE;
    kontext.lineWidth = 1;
    kontext.beginPath();
    if (Math.abs(dx) >= Math.abs(dy)) {
      const vorzeichen = Math.sign(dx) || 1;
      kontext.moveTo(x + vorzeichen * 14, y);
      kontext.lineTo(x + vorzeichen * 9, y - 5);
      kontext.lineTo(x + vorzeichen * 9, y + 5)
    } else {
      const vorzeichen = Math.sign(dy) || 1;
      kontext.moveTo(x, y + vorzeichen * 14);
      kontext.lineTo(x - 5, y + vorzeichen * 9);
      kontext.lineTo(x + 5, y + vorzeichen * 9)
    }
    kontext.closePath();
    kontext.fill();
    kontext.stroke()
  }

  const vorschau = einsatz.prev;
  if (vorschau) {
    vorschau.path.forEach((wegKachel, schritt) => {
      const [x, y] = mitte(wegKachel);
      kontext.fillStyle = UMRISS_FARBE;
      kontext.fillRect(x - 2, y - 2, 5, 5);
      kontext.fillStyle = schritt < vorschau.k ? '#ffd800' : '#e82a2a';
      kontext.fillRect(x - 1, y - 1, 3, 3)
    })
  }

  if (einsatz.sel >= 0) {
    const x = kachelSpalte(einsatz.sel) * KACHEL_PX,
      y = kachelZeile(einsatz.sel) * KACHEL_PX;
    kontext.strokeStyle = bildZaehler % 4 < 2 ? '#ffd800' : '#fff6a0';
    kontext.lineWidth = 2;
    kontext.strokeRect(x + 1, y + 1, KACHEL_PX - 2, KACHEL_PX - 2)
  }
  if (UEBUNG.aktiv) uebungZeichnen(kontext)
}

/* ---------- Einsatzbericht ---------- */
// Berechnet die Wertung des Einsatzes samt Prozent der Höchstpunktzahl und Budgetabrechnung.
// Sammelt Plus- und Minuspunkte als Berichtszeilen und summiert sie. Den Dienstgrad (Laufbahn) rechnet endMission() aus.
// Gewertet werden Auftrag, Personen (500, durch den Schlauchtrupp 300), Zustand (bis 1000 je Person), Fluchthauben,
// Tiere, Feuer aus, Tempo, Restluft – abzüglich Strafen. Brennt es noch, gibt es höchstens FEUER_OFFEN_PROZENT.
// Tot geborgene Personen: Punkte und Anteil am Einsatzauftrag (lebend gerettet: 1500 Auftragsanteil)
const TOT_GEBORGEN_PUNKTE = 300,
  TOT_GEBORGEN_AUFTRAG = 500,
  KATZE_PUNKTE = 400,
  PERSON_PUNKTE = 500,
  PERSON_PUNKTE_SCHLAUCHTRUPP = 300,
  // Punkte je Person bei 100 % Zustand
  ZUSTAND_PUNKTE = 1000,
  // Der Sicherheitstrupp musste kommen, weil die Luft nicht mehr für den Rückweg reichte
  MAYDAY_LUFT_PUNKTE = 500,
  // Mehr Prozent gibt es nicht, solange es noch brennt
  FEUER_OFFEN_PROZENT = 49,
  // Abzug je Raum, den der Trupp kontaminiert hat
  KONT_PUNKTE = 300;

// Höchstens so viele Punkte nennt der Einsatzleiter im Bericht
const FAZIT_PUNKTE = 3;

// Was der Einsatzleiter anspricht: das Beste zuerst, dann das Wichtigste, das schiefging, jeweils ein kurzer Satz.
function fazitPunkte({ einsatz, gerettete, totGeborgen, imHaus, feuerAus, nurGlut, kontRaeume }) {
  const alleDa = !imHaus.length && !totGeborgen && gerettete.length > 0,
    zustand = gerettete.reduce((summe, person) => summe + person.hp, 0) / Math.max(1, gerettete.length) / 5,
    zuSpaet = (einsatz.red || []).some(druck => druck != null),
    notfall = einsatz.notfall || (einsatz.pen.sich ? 'Luft leer' : ''),
    selbst = einsatzAbz(einsatz).geloescht | 0,
    selbstGeloescht = selbst > 0 && selbst >= (einsatz.rtGeloescht | 0),
    gut = [
      [alleDa, zustand >= 80 ? 'Alle in gutem Zustand herausgeholt.' : 'Alle lebend herausgeholt.'],
      [feuerAus && selbstGeloescht && !notfall && !einsatz.pen.durch && !Object.keys(einsatz.fo || {}).length, 'Feuer sauber gelöscht.'],
      [feuerAus && isOut(einsatz.tf) && !zuSpaet && !notfall && !einsatz.pen.mayLuft, 'Luft gut eingeteilt.'],
      [feuerAus && alleDa && !notfall && !kontRaeume.length, 'Rauch gut im Griff.']
    ],
    schlecht = [
      [notfall, `Ursache des Notfalls: ${notfall}.`],
      [imHaus.length, imHaus.length === 1 ? 'Eine Person ist noch im Haus.' : `${imHaus.length} Personen sind noch im Haus.`],
      [totGeborgen, totGeborgen === 1 ? 'Für eine Person kam die Hilfe zu spät.' : `Für ${totGeborgen} Personen kam die Hilfe zu spät.`],
      [gerettete.some(person => person.hp / 5 < ZUSTAND_KRITISCH), 'Rettung im allerletzten Moment.'],
      [!feuerAus, nurGlut ? 'Glutnester nicht nachgelöscht.' : 'Das Feuer brennt noch.'],
      [einsatz.pen.durch, 'Heiße Tür ohne Kühlen geöffnet.'],
      [zuSpaet, 'Zu spät umgekehrt.'],
      [einsatz.pen.feuer, 'Am Feuer vorbeigegangen.'],
      [einsatz.pen.regel, 'Im Rauch zu weit weg vom Strahlrohr.'],
      [kontRaeume.length, 'Rauch in saubere Räume gelassen.'],
      [einsatz.pen.wasser, 'Wasser verschwendet.'],
      [einsatz.pen.halligan, 'Offene Tür aufgebrochen.']
    ],
    texte = liste => liste.filter(([gilt]) => gilt).map(([, text]) => text),
    lob = texte(gut),
    kritik = texte(schlecht);
  return [...lob.slice(0, 1), ...kritik, ...lob.slice(1)].slice(0, FAZIT_PUNKTE)
}

function score() {
  const einsatz = ZUSTAND.m,
    zeilen = [],
    eintragen = (titel, wert, punkte) => zeilen.push([titel, wert, punkte]);

  const draussen = einsatz.persons.filter(person => person.st === 'out'),
    // Gerettet zählt nur, wer lebend herauskommt (Zustand über 0 %); tot Geborgene zählen weniger
    gerettete = draussen.filter(person => Math.round(person.hp / 5) > 0),
    totGeborgen = draussen.length - gerettete.length,
    anzahlPersonen = einsatz.persons.length,
    feuerAus = !brandAktiv(einsatz),
    // Flammen aus, aber Glutnester nicht nachgelöscht
    nurGlut = !feuerAus && !einsatz.fire.some(Boolean),
    // In Einsätzen mit mehreren Tieren zählt sie bei tierPunkte() mit
    katzeGerettet = !einsatz.tiere && !!einsatz.cat && einsatz.cat.st === 'out';
  const auftragAnteil = Math.min(1, (gerettete.length * 1500 + totGeborgen * TOT_GEBORGEN_AUFTRAG + (katzeGerettet ? 250 : 0) + (feuerAus ? 500 : 0)) / (anzahlPersonen * 1500 + 500));

  // Auftrag: bis 1800 Punkte je nach erledigtem Anteil. Luftverbrauch zählt nicht mehr –
  // nur wer mit weniger als 50 bar das Haus verlässt, verliert Punkte (siehe unten).
  eintragen('Einsatzauftrag', `${Math.round(auftragAnteil*100)} % erledigt`, Math.round(1800 * auftragAnteil));
  const durchZusatzTrupp = gerettete.filter(person => person.rt).length;
  eintragen('Personen gerettet', `${gerettete.length} / ${anzahlPersonen}${durchZusatzTrupp?` (${durchZusatzTrupp} durch Schlauchtrupp)`:''}`, PERSON_PUNKTE * (gerettete.length - durchZusatzTrupp) + PERSON_PUNKTE_SCHLAUCHTRUPP * durchZusatzTrupp);
  if (totGeborgen) eintragen('Tot geborgen', `${totGeborgen} Person${totGeborgen>1?'en':''}`, TOT_GEBORGEN_PUNKTE * totGeborgen);
  if (gerettete.length) eintragen('Zustand der Geretteten', `${Math.round(gerettete.reduce((summe,person)=>summe+person.hp,0)/gerettete.length/5)} %`, Math.round(gerettete.reduce((summe, person) => summe + person.hp / 500 * ZUSTAND_PUNKTE, 0)));
  const mitHaube = gerettete.filter(person => person.hood).length;
  if (mitHaube) eintragen('Mit Fluchthaube gerettet', mitHaube, 100 * mitHaube);
  if (katzeGerettet) eintragen('Bonus: Katze gerettet', einsatz.cat.erwaehnt ? katzenName(einsatz.cat) : `${katzenName(einsatz.cat)} · Überraschung!`, KATZE_PUNKTE);
  if (einsatz.tiere) tierPunkte(eintragen);
  // Vom Schlauchtrupp gelöschte Felder zählen weniger: anteilig zwischen 500 (alles selbst) und 300 (alles von ihm)
  const anteilSchlauchtrupp = einsatz.rtGeloescht ? einsatz.rtGeloescht / (einsatz.rtGeloescht + einsatzAbz(einsatz).geloescht) : 0;
  eintragen('Brandherd gelöscht', feuerAus ? 'ja' + (anteilSchlauchtrupp ? ` (${Math.round(anteilSchlauchtrupp * 100)} % durch Schlauchtrupp)` : '') : nurGlut ? 'nein, es glimmt noch' : 'nein', feuerAus ? Math.round(FEUER_PUNKTE - (FEUER_PUNKTE - FEUER_PUNKTE_SCHLAUCHTRUPP) * anteilSchlauchtrupp) : 0);
  const allesErledigt = gerettete.length === anzahlPersonen && feuerAus;
  if (allesErledigt && einsatz.round < 25) eintragen('Schnell fertig', `${einsatz.round} Runden`, (25 - einsatz.round) * 20);
  // Restluft-Bonus nur, wenn der Auftrag erledigt ist – sonst wäre sofortiges Abbrechen am besten
  if (feuerAus && draussen.length === anzahlPersonen && isOut(einsatz.tf) && !einsatz.notfall && !einsatz.pen.sich && !einsatz.pen.mayLuft) {
    const restBonus = Math.max(0, Math.round(RESTLUFT_PUNKTE - einsatz.used));
    if (restBonus) eintragen('Restluft-Bonus', `${RESTLUFT_PUNKTE} − ${Math.round(einsatz.used)} bar veratmet`, restBonus)
  }

  // Missachtete Einsatzgrundsätze
  if (einsatz.pen.feuer) eintragen('Grundsatz: am Feuer vorbeigegangen', `${einsatz.pen.feuer} Runde${einsatz.pen.feuer>1?'n':''} Feuer in Sicht, nicht gelöscht`, -Math.min(500, 100 * einsatz.pen.feuer));
  if (einsatz.pen.regel) eintragen('Grundsatz: Abstand zu Strahlrohr, Schlauch, Leine', `${einsatz.pen.regel} Runde${einsatz.pen.regel>1?'n':''} zu weit entfernt`, -Math.min(500, 50 * einsatz.pen.regel));
  // Restdruck: je Flasche der niedrigste Druck beim Verlassen des Hauses, wenn er unter 50 bar lag
  (einsatz.red || []).forEach((druck, nummer) => {
    if (druck != null) eintragen('Grundsatz: Rückzug zu spät' + (einsatz.red.length > 1 ? ` (${nummer ? 'zweiter' : 'erster'} Trupp)` : ''), `mit ${druck} bar draußen – mindestens 50 bar sind Pflicht`, -rotStrafe(druck))
  });
  if (einsatz.pen.wasser) eintragen('Wasserschaden', `${einsatz.pen.wasser}×`, -Math.min(500, 25 * einsatz.pen.wasser));
  if (einsatz.pen.halligan) eintragen('Unnötig aufgebrochen', `${einsatz.pen.halligan}×`, -50 * einsatz.pen.halligan);
  if (einsatz.pen.durch) eintragen('Rauchgasexplosion ausgelöst', `${einsatz.pen.durch}×`, -300 * einsatz.pen.durch);
  if (einsatz.pen.sich) eintragen('Sicherheitstrupp musste retten', '', -1000);
  if (einsatz.pen.mayLuft) eintragen('Grundsatz: Luft reichte nicht für den Rückweg', 'der Sicherheitstrupp musste euch holen', -MAYDAY_LUFT_PUNKTE * einsatz.pen.mayLuft);
  if ((einsatz.pen.may | 0) > (einsatz.pen.mayLuft | 0)) eintragen('Sicherheitstrupp hat euch geholt', einsatz.may ? 'eingeschlossen, richtig gefunkt' : 'eingeschlossen', 0);
  if (einsatz.notfall && !einsatz.pen.sich) eintragen('Atemschutznotfall: Sicherheitstrupp hat euch geholt', einsatz.notfall, -1000);
  // Kontamination: Räume, in die durch den Trupp (offene Tür oder Lüfter) dichter Rauch gezogen ist
  const kontRaeume = Object.values(einsatz.kontRaum || {}),
    durchLuefter = kontRaeume.filter(ursache => ursache === KONT_LUEFTER).length;
  if (kontRaeume.length) eintragen('Kontamination', `${kontRaeume.length} ${kontRaeume.length > 1 ? 'Räume' : 'Raum'}${durchLuefter ? ` (${durchLuefter} durch den Lüfter)` : ''}`, -KONT_PUNKTE * kontRaeume.length);
  // Nicht herausgebrachte Personen: getrennt nach nie gefunden und gefunden, aber im Haus zurückgelassen
  const imHaus = einsatz.persons.filter(person => person.st !== 'out'),
    nieGefunden = imHaus.filter(person => !person.found && !['carried', 'follow', 'rt'].includes(person.st)).length,
    personenText = anzahl => `${anzahl} Person${anzahl>1?'en':''}`;
  if (nieGefunden) eintragen('Nicht gefunden', personenText(nieGefunden), 0);
  if (imHaus.length - nieGefunden) eintragen('Gefunden, noch im Haus: kritisch', personenText(imHaus.length - nieGefunden), 0);

  const hoechstwert = 1800 + RESTLUFT_HOECHSTWERT + anzahlPersonen * (PERSON_PUNKTE + ZUSTAND_PUNKTE + 100) + 500,
    // Brennt es noch, sind die Pluspunkte gedeckelt; Strafen gehen danach noch voll ab
    pluspunkte = zeilen.reduce((zwischen, zeile) => zwischen + Math.max(0, zeile[2]), 0),
    grenze = feuerAus ? Infinity : Math.floor(hoechstwert * FEUER_OFFEN_PROZENT / 100);
  if (pluspunkte > grenze) eintragen(nurGlut ? 'Glutnester nicht nachgelöscht' : 'Das Feuer brennt noch', `höchstens ${FEUER_OFFEN_PROZENT} % möglich, Strafen gehen davon ab`, grenze - pluspunkte);
  const gesamt = Math.max(0, zeilen.reduce((zwischen, zeile) => zwischen + zeile[2], 0)),
    prozent = Math.min(100, Math.round(gesamt / hoechstwert * 100));

  // Dienstgrad, den diese Wertung allein „wert wäre“ – nur für die Anzeige beim Computer-Trupp;
  // im eigenen Spiel ersetzt endMission() ihn durch den Dienstgrad aus der Laufbahn
  const dienstgrad = einsatz.notfall || einsatz.pen.sich ? 0 : dienstgradNachProzent(prozent),
    schwierigkeit = DIFF[einsatz.diff || 'm'];

  const rechnung = [
    ['Wasserschaden', einsatz.pen.wasser, 'Sprühstöße', 30],
    ['Unnötig aufgebrochene Türen', einsatz.pen.halligan, 'Türen', 80]
  ].filter(posten => posten[1] > 0).map(([titel, anzahl, einheit, preis]) => ['Schaden: ' + titel, `${anzahl} ${einheit} × ${preis} €`, anzahl * preis]);
  // Aufgegeben, ohne jemanden herauszubringen, obwohl es brennt und noch jemand drin ist: Die Nachbarwache muss anfahren
  const imStich = !!einsatz.aufgegeben && !feuerAus && !draussen.length && imHaus.length > 0;
  if (imStich) rechnung.push(['Einsatz aufgegeben', 'Nachbarwache übernimmt', schwierigkeit.absage]);
  // Freie Einsätze (selbst gewählt) bringen und kosten nichts
  const geld = schwierigkeit.rate && !einsatz.frei ? {
    earn: Math.floor(gesamt / schwierigkeit.rate),
    rate: schwierigkeit.rate,
    bill: rechnung
  } : null;

  return {
    rows: zeilen,
    total: gesamt,
    pct: prozent,
    rank: dienstgrad,
    diff: einsatz.diff || 'm',
    money: geld,
    // Für die Laufbahn: Feuer aus, Personen noch im Haus (weder gerettet noch tot geborgen), Atemschutznotfall
    feuerAus,
    nurGlut,
    imHaus: imHaus.length,
    lebend: gerettete.length,
    mayLuft: !!einsatz.pen.mayLuft,
    imStich,
    punkte: fazitPunkte({ einsatz, gerettete, totGeborgen, imHaus, feuerAus, nurGlut, kontRaeume }),
    notfall: einsatz.notfall || (einsatz.pen.sich ? 'Luft leer' : null),
    hoods: einsatz.hoodUsed,
    // Nur durchgebrannte Rauchvorhänge werden ersetzt
    curtains: Math.min(einsatz.kit.vorhang | 0, einsatz.vBurnt | 0),
    rounds: einsatz.round,
    hose: Math.max(einsatz.hoseMax | 0, hoseLen()),
    fail: !!einsatz.pen.sich
  }
}

// Beendet den Einsatz: Wertung, Laufbahn (Beförderung), Brandschutzbudget, verbrauchte Ausrüstung, Spielstand speichern.
// Holt die Wertung, rechnet die Laufbahn weiter, trägt Bestwerte und Budget ein, speichert und zeigt den Bericht.
// Anteil des Budgets, den ein Atemschutznotfall kostet (Klinik und Ersatzausrüstung), und Mindestbetrag in Euro;
// EXPLOSION_BUDGET_ANTEIL: Versicherungsselbstbeteiligung nach einer Rauchgasexplosion
const NOTFALL_BUDGET_ANTEIL = .25,
  EXPLOSION_BUDGET_ANTEIL = .8,
  NOTFALL_BUDGET_MIN = 100;

// Trägt den Bestwert je Einsatz in Prozent ein (Einsätze mit Atemschutznotfall zählen nicht).
function bestwertEintragen(einsatz, bericht) {
  SPIELSTAND.bestPct = SPIELSTAND.bestPct || {};
  const bisher = SPIELSTAND.bestPct[einsatz.lvl];
  bericht.newBest = !bericht.notfall && (bisher == null || bericht.pct > bisher);
  if (bericht.newBest) SPIELSTAND.bestPct[einsatz.lvl] = bericht.pct
}

function endMission() {
  const einsatz = ZUSTAND.m;
  // Im Atemschutzlehrgang: Station abbrechen, kein Bericht
  if (UEBUNG.aktiv) return uebungEinsatzEnde();
  if (einsatz.over) return;

  einsatz.over = true;
  bewegungLaeuft = false;
  const bericht = score();
  bericht.watch = !!ZUSTAND.watch;
  bericht.frei = !!einsatz.frei;

  if (bericht.frei && !bericht.watch) bestwertEintragen(einsatz, bericht);
  else if (!bericht.watch) {
    // Der Alarm ist abgearbeitet, der nächste wird neu gezogen
    SPIELSTAND.alarm = SPIELSTAND.alarmLage = null;
    // Laufbahn: höchstens eine Stufe befördern, nie zurückstufen
    const laufbahn = laufbahnWerten({
      rank: SPIELSTAND.rank,
      lauf: SPIELSTAND.lauf
    }, bericht);
    // Mit der Beförderung freigespielte Einsätze (der Bericht nennt keine Namen, das bleibt eine Überraschung)
    const vorher = freieEinsaetze(SPIELSTAND.rank | 0);
    laufbahn.neueEinsaetze = freieEinsaetze(laufbahn.rank).filter(key => !vorher.includes(key));
    SPIELSTAND.rank = laufbahn.rank;
    SPIELSTAND.lauf = laufbahn.lauf;
    bericht.lauf = laufbahn;
    bericht.rank = laufbahn.rank;
    if (!SPIELSTAND.got.includes(bericht.rank)) SPIELSTAND.got.push(bericht.rank);

    // Abzeichen (bleiben auch beim Neubeginn erhalten)
    bericht.abzeichenNeu = abzeichenAuswerten(einsatz, bericht);

    bestwertEintragen(einsatz, bericht);

    if (bericht.money) {
      const geld = bericht.money,
        kosten = geld.bill.reduce((summe, posten) => summe + posten[2], 0);
      geld.before = SPIELSTAND.cash;
      SPIELSTAND.cash = Math.max(0, SPIELSTAND.cash + geld.earn - kosten);
      // Rauchgasexplosion: 80 % des Budgets; andere Atemschutznotfälle: 25 %, mindestens 100 €, aber nie unter 0 €
      if (bericht.notfall) {
        geld.notfall = bericht.notfall === EXPLOSION ? Math.round(SPIELSTAND.cash * EXPLOSION_BUDGET_ANTEIL) : Math.min(SPIELSTAND.cash, Math.max(NOTFALL_BUDGET_MIN, Math.round(SPIELSTAND.cash * NOTFALL_BUDGET_ANTEIL)));
        SPIELSTAND.cash -= geld.notfall
      }
      geld.after = SPIELSTAND.cash;
      SPIELSTAND.inv.haube = Math.max(0, SPIELSTAND.inv.haube - bericht.hoods);
      SPIELSTAND.inv.vorhang = Math.max(0, SPIELSTAND.inv.vorhang - bericht.curtains);
      clampKit()
    }
  }
  if (!bericht.watch) saveStore();

  ZUSTAND.rep = bericht;
  show('report')
}

// „zum“ oder „zur“ passend zum Geschlecht im Profil (divers: „zum/zur“).
const zumZur = () => SPIELSTAND.prof.g === 'w' ? 'zur' : SPIELSTAND.prof.g === 'd' ? 'zum/zur' : 'zum';

// HTML-Abschnitt „Laufbahn“ für den Einsatzbericht: zählt der Einsatz, Beförderung, freigespielte Einsätze, nächstes Ziel.
function laufbahnBerichtHtml(bericht) {
  const laufbahn = bericht.lauf;
  if (!laufbahn) return '';
  let text;
  if (laufbahn.notfall) text = `<p class="dead"><b>Atemschutznotfall</b></p><p class="meta">${htmlSicher(bericht.notfall)}: Der Sicherheitstrupp musste euch herausholen. Dieser Einsatz zählt nicht für die Beförderung.</p>`;
  else if (laufbahn.befoerdert) text = `<p class="nb">Befördert ${zumZur()} ${rankName(laufbahn.rank)}!</p>${laufbahn.neueEinsaetze.length ? '<p><b>Neue Einsätze freigeschaltet!</b></p>' : ''}`;
  else if (laufbahn.ziel == null) text = '<p>Höchster Dienstgrad – mehr geht nicht.</p>';
  else if (laufbahn.zaehlt) text = `<p>Zählt für die Beförderung ✓ (${laufbahn.gezaehlt} / ${LAUFBAHN[laufbahn.ziel].einsaetze})</p>`;
  else text = `<p>Zählt nicht für die Beförderung: ${laufbahn.grund}.</p>`;
  return `<h3>Laufbahn</h3>${text}${SPIELSTAND.rank < HOECHSTER_DIENSTGRAD ? `<p class="meta">${laufbahnMenuText()}</p>` : ''}`
}

// Zeigt den Einsatzbericht an: Einsatzleiter mit Fazit, Wertungstabelle, Budget, Abzeichen und Sammlung.
// Wählt das Fazit nach Prozent, baut die Tabellen als HTML, malt das Abzeichen auf einen Strahlenkranz und füllt die Abzeichen-Sammlung.
function renderReport() {
  const bericht = ZUSTAND.rep;
  if (!bericht) return;

  const fazit = bericht.watch ? 'So sieht ein Einsatz aus. Schaut genau hin, gleich seid ihr dran.' : bericht.notfall ? 'Atemschutznotfall! Gut, dass der Sicherheitstrupp bereitstand.' : bericht.mayLuft ? 'Eure Luft hat nicht für den Rückweg gereicht, der Sicherheitstrupp musste euch holen.' : bericht.imStich ? 'Ihr habt abgebrochen, die Nachbarwache musste übernehmen.' : bericht.pct >= 80 ? 'Saubere Arbeit, Trupp!' : bericht.pct >= 55 ? 'Ordentlich gemacht.' : 'Das üben wir noch.',
    punkteHtml = bericht.watch || !(bericht.punkte || []).length ? '' : `<ul class="fazit">${bericht.punkte.map(punkt => `<li>${punkt}</li>`).join('')}</ul>`;
  $('paper').innerHTML = `<h2>Einsatzbericht</h2><div class="lgm"><img src="img/el.webp" alt="Einsatzleiter"><div class="bub"><p><b>Einsatzleiter</b></p><p>${fazit}</p>${punkteHtml}</div></div><p class="meta">${bericht.watch?'Computer-Trupp':htmlSicher(truppfuehrerWort()+(SPIELSTAND.prof.name?' '+SPIELSTAND.prof.name:''))}${!bericht.watch&&SPIELSTAND.prof.ff?' · '+htmlSicher(SPIELSTAND.prof.ff):''}<br>${LEVEL.name} · ${bericht.rounds} ${bericht.rounds === 1 ? 'Runde' : 'Runden'} · ${bericht.hose} m Schlauch verlegt${bericht.notfall&&!bericht.watch?' · Atemschutznotfall':bericht.fail?' · Sicherheitstrupp':''}</p><table>${(bericht.watch?bericht.rows.filter(zeile=>zeile[1]!==""&&zeile[1]!=null&&!/^(Bonus|Luftwertung|Versto)/.test(zeile[0])).map(([titel,wert])=>[titel,wert,0]):bericht.rows).map(([titel,wert,punkte])=>`<tr><td>${titel}</td><td>${wert}</td><td class="${punkte>0?'p':punkte<0?'n':''}">${punkte?(punkte>0?'+':'−')+zahlDeutsch(Math.abs(punkte)):''}</td></tr>`).join('')}${bericht.watch?'':`<tr class="sum"><td>Punkte</td><td></td><td>${zahlDeutsch(bericht.total)} (${bericht.pct} %)</td></tr>`}</table>${bericht.watch?'':laufbahnBerichtHtml(bericht)}${!bericht.watch&&bericht.money?`<h3>Brandschutzbudget</h3><table><tr><td>Budget vorher</td><td></td><td>${zahlDeutsch(bericht.money.before)}&nbsp;€</td></tr><tr><td>Punkte umgetauscht</td><td>${zahlDeutsch(bericht.total)} Punkte, 1 € je ${bericht.money.rate}</td><td class="p">+${zahlDeutsch(bericht.money.earn)}&nbsp;€</td></tr>${bericht.money.bill.map(([titel,wert,betrag])=>`<tr><td>${titel}</td><td>${wert}</td><td class="n">−${zahlDeutsch(betrag)}&nbsp;€</td></tr>`).join('')}${bericht.money.notfall?`<tr>${bericht.notfall===EXPLOSION?'<td>Rauchgasexplosion: Versicherungsselbstbeteiligung</td><td>80 % des Budgets</td>':`<td>Atemschutznotfall: Klinik und Ersatzausrüstung</td><td>25 % des Budgets, mind. ${NOTFALL_BUDGET_MIN} €</td>`}<td class="n">−${zahlDeutsch(bericht.money.notfall)}&nbsp;€</td></tr>`:''}<tr class="sum"><td>Budget jetzt</td><td></td><td>${zahlDeutsch(bericht.money.after)}&nbsp;€</td></tr></table>${bericht.hoods||bericht.curtains?`<p class="meta">Ausgetauscht: ${[bericht.curtains?bericht.curtains+(bericht.curtains>1?' Rauchvorhänge':' Rauchvorhang')+' (durchgebrannt)':'',bericht.hoods?bericht.hoods+' Fluchthaube'+(bericht.hoods>1?'n':''):''].filter(Boolean).join(', ')}</p>`:''}`:''}${bericht.watch?'<p class="meta">Nur zugeschaut: keine Punkte, keine Boni, kein Dienstgrad.</p>':''}${bericht.frei?'<p class="meta">Freier Einsatz: zählt nicht für Laufbahn, Budget und Abzeichen.</p>':''}${abzeichenBerichtHtml(bericht.abzeichenNeu)}`;
  abzeichenBerichtMalen(bericht.abzeichenNeu);
  // Dienstgrad-Tafel (Abzeichen, Name, Übersicht) nur bei einer Beförderung; der Hinweis auf einen Bestwert (nb) bleibt immer
  const laufbahn = bericht.lauf || {},
    befoerdert = !bericht.watch && !!laufbahn.befoerdert;
  ['awh', 'bcv', 'rk', 'collLbl', 'coll'].forEach(elementId => $(elementId).style.display = befoerdert ? '' : 'none');
  $('nb').style.display = bericht.watch ? 'none' : '';

  // Abzeichen groß auf einem Strahlenkranz mit vier Funkelsternen
  const leinwand = $('bcv'),
    kontext = leinwand.getContext('2d');
  kontext.imageSmoothingEnabled = false;
  kontext.clearRect(0, 0, 160, 120);
  for (let strahl = 0; strahl < 16; strahl++) {
    const winkel = strahl / 16 * Math.PI * 2;
    kontext.fillStyle = strahl % 2 ? '#3a2a5e' : '#46346e';
    kontext.beginPath();
    kontext.moveTo(80, 60);
    kontext.lineTo(80 + Math.cos(winkel) * 110, 60 + Math.sin(winkel) * 110);
    kontext.lineTo(80 + Math.cos(winkel + Math.PI / 16) * 110, 60 + Math.sin(winkel + Math.PI / 16) * 110);
    kontext.fill()
  }
  const abzeichen = zeichneAbzeichen(bericht.rank);
  kontext.drawImage(abzeichen, 0, 0, abzeichen.width, abzeichen.height, 80 - abzeichen.width * 1.5, 60 - abzeichen.height * 1.5, abzeichen.width * 3, abzeichen.height * 3);
  [
    [24, 22],
    [134, 26],
    [30, 98],
    [130, 94]
  ].forEach(([x, y]) => {
    kontext.fillStyle = '#fffbe0';
    kontext.fillRect(x - 1, y - 5, 2, 10);
    kontext.fillRect(x - 5, y - 1, 10, 2)
  });

  $('awh').textContent = SPIELSTAND.prof.name ? 'Dienstgrad verliehen an ' + SPIELSTAND.prof.name : 'Dienstgrad verliehen';
  $('rk').textContent = rankName(bericht.rank);
  $('nb').innerHTML = bericht.newBest ? '<span class="nb">Neuer Bestwert für dieses Haus!</span>' : '';

  $('coll').innerHTML = DIENSTGRADE.map((rang, stufe) => `<div class="${SPIELSTAND.got.includes(stufe)?'yes':'no'}${stufe===bericht.rank?' cur':''}"><canvas data-b="${stufe}"></canvas><span>${rankName(stufe)}</span></div>`).join('');
  $('coll').querySelectorAll('canvas').forEach(abzeichenLeinwand => {
    const abzeichenBild = zeichneAbzeichen(+abzeichenLeinwand.dataset.b);
    abzeichenLeinwand.width = abzeichenBild.width;
    abzeichenLeinwand.height = abzeichenBild.height;
    abzeichenLeinwand.getContext('2d').drawImage(abzeichenBild, 0, 0)
  });

  $('bAgain').textContent = bericht.watch ? 'Nochmal zuschauen' : bericht.frei ? 'Nochmal spielen' : 'Nächster Einsatz';
  leinwand.classList.remove('pop');
  void leinwand.offsetWidth;
  leinwand.classList.add('pop')
}

/* ---------- Titel und Packen ---------- */
// Entschärft Text für HTML (Namen aus dem Profil).
// Ersetzt die Zeichen & < > " durch ihre HTML-Entitäten.
const htmlSicher = text => String(text).replace(/[&<>"]/g, zeichen => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
})[zeichen]);

// Liefert das Wort „Truppführer“ passend zum Geschlecht (Standard: aus dem Profil).
// Wählt je nach Kennbuchstabe m, w oder d die männliche, weibliche oder gegenderte Form.
const truppfuehrerWort = geschlecht => {
  geschlecht = geschlecht || SPIELSTAND.prof.g;
  return geschlecht === 'w' ? 'Truppführerin' : geschlecht === 'd' ? 'Truppführer:in' : 'Truppführer'
};

// Füllt den Titelbildschirm: Dienstgrad, Abzeichen, nächste Beförderung, Feuerwehr und Budget.
// Liest Profil und Spielstand und schreibt die Werte in die Elemente; das Abzeichen wird doppelt so groß gezeichnet.
function renderTitle() {
  const profil = SPIELSTAND.prof,
    dienstgrad = SPIELSTAND.rank | 0,
    schwierigkeit = DIFF[profil.d || 'm'];

  $('bgT').src = schwierigkeit.img;
  $('tdiff').textContent = `${schwierigkeit.w} · ${schwierigkeit.n}${schwierigkeit.rate?' · Brandschutzbudget '+zahlDeutsch(SPIELSTAND.cash)+' €':''}`;
  $('tlauf').textContent = laufbahnMenuText();
  $('bestTxt').textContent = LEVELS[SPIELSTAND.alarm] ? 'Offener Alarm: ' + LEVELS[SPIELSTAND.alarm].name : 'Warten auf Alarm';

  {
    const abzeichen = zeichneAbzeichen(dienstgrad),
      leinwand = $('tbadge');
    leinwand.width = abzeichen.width * 2;
    leinwand.height = abzeichen.height * 2;
    const kontext = leinwand.getContext('2d');
    kontext.imageSmoothingEnabled = false;
    kontext.drawImage(abzeichen, 0, 0, leinwand.width, leinwand.height);
    $('trk').textContent = rankName(dienstgrad)
  }

  $('uniTxt').textContent = 'Abzeichen: ' + abzeichenAnzahl();
  $('uebTxt').textContent = `${uebungFertig().length} von ${STATIONEN.length}`;
  $('uebTxt2').textContent = `Stationen: ${uebungFertig().length} von ${STATIONEN.length}`;
  $('who').innerHTML = profil.name || profil.ff ? `<b>${htmlSicher(profil.name||'')}</b>${profil.ff?' · '+htmlSicher(profil.ff):''}` : ''
}

// Füllt die Auswahl der Speicherplätze: je Platz eine Karte mit den wichtigsten Werten und den Knöpfen.
// loeschNr = Platz, für den gerade die Rückfrage zum Löschen offen ist (0 = keiner).
function renderPlaetze(loeschNr = 0) {
  const knopf = (nr, tun, text, art = '') => `<button class="b c ${art}" data-nr="${nr}" data-tun="${tun}">${text}</button>`;

  $('platzListe').innerHTML = Array.from({ length: PLATZ_ANZAHL }, (_, index) => {
    const nr = index + 1,
      stand = nr === PLATZ && SPIELSTAND.prof.set ? SPIELSTAND : platzLesen(nr);
    if (!stand) return `<div class="platz leer"><div class="platzNr">${nr}</div><div><b>Leer</b></div><div class="platzKn">${knopf(nr, 'neu', 'Neues Spiel')}</div></div>`;

    const profil = stand.prof,
      abzeichen = Object.keys(stand.abz && stand.abz.got || {}).length,
      wer = [profil.name || 'Ohne Namen', profil.ff].filter(Boolean).map(htmlSicher).join(' · '),
      werte = profil.set ? `${DIFF[profil.d].n} · ${rankName(stand.rank | 0, profil.g)}<br>${zahlDeutsch(stand.cash)} € · Abzeichen: ${abzeichen}` : 'Profil noch nicht fertig';
    return `<div class="platz${nr === PLATZ ? ' aktiv' : ''}"><div class="platzNr">${nr}</div><div><b>${wer}</b><small>${werte}</small></div><div class="platzKn">${loeschNr === nr
      ? `<p>Diesen Spielstand endgültig löschen? Das lässt sich nicht rückgängig machen.</p>${knopf(nr, 'loeschenJa', 'Ja, löschen', 'gefahr')}${knopf(nr, 'abbrechen', 'Abbrechen')}`
      : `${knopf(nr, 'spielen', 'Weiterspielen', 'pri')}${knopf(nr, 'loeschen', 'Löschen')}`}</div></div>`
  }).join('');
  $('bPlaetzeZurueck').style.display = SPIELSTAND.prof.set ? '' : 'none'
}

// Im Profil gewählter Schwierigkeitsgrad
let profilGrad = 'm';

// Füllt den Profilbildschirm mit Name, Feuerwehr, Geschlecht und Schwierigkeitsgrad.
// Überträgt die Profilwerte in die Eingabefelder und sperrt die anderen Grade, sobald ein Spiel mit festem Grad läuft.
function renderProf() {
  const profil = SPIELSTAND.prof;
  $('inName').value = profil.name || '';
  $('inFF').value = profil.ff || '';
  profSeg(profil.g || 'm');
  profDiff(profil.set && profil.d ? profil.d : (profil.d || 'm'));

  const gesperrt = !!(profil.set && profil.d);
  $('segD').querySelectorAll('button').forEach(knopf => knopf.disabled = gesperrt && knopf.dataset.d !== profilGrad);
  $('bProfZurueck').style.display = !gesperrt && belegtePlaetze().length ? '' : 'none';
  $('bestFeld').style.display = gesperrt ? '' : 'none';
  if (gesperrt) $('dEx').textContent += ' Der Grad ist fest. Für einen anderen Grad: im Hauptmenü „Spielstand wechseln“ und ein neues Spiel beginnen.';

  // Bestwerte je freigeschaltetem Einsatz im Profil: beste Wertung in Prozent (ältere Spielstände: früherer Dienstgrad).
  // Noch gesperrte Einsätze stehen nur dabei, wenn ein älterer Spielstand dort schon einen Bestwert hat.
  const bestProzent = SPIELSTAND.bestPct || {},
    bestDienstgrad = SPIELSTAND.bestBy || {},
    sichtbar = [...freieEinsaetze(SPIELSTAND.rank | 0), ...Object.keys({ ...bestProzent, ...bestDienstgrad })];
  $('bestList').innerHTML = einsaetzeNachKategorie(einsatzDaten => `<span>${einsatzDaten.name}</span><b>${bestProzent[einsatzDaten.key]!=null?bestProzent[einsatzDaten.key]+' %':bestDienstgrad[einsatzDaten.key]!=null?rankName(bestDienstgrad[einsatzDaten.key]):'–'}</b>`, sichtbar)
}

// Wählt im Profil einen Schwierigkeitsgrad aus (l, m oder s).
// Merkt den Grad, markiert den passenden Knopf, tauscht das Hintergrundbild und zeigt die Erklärung zum Grad.
function profDiff(grad) {
  profilGrad = grad;
  const schwierigkeit = DIFF[grad];

  $('segD').querySelectorAll('button').forEach(knopf => knopf.classList.toggle('on', knopf.dataset.d === grad));
  $('bgP').src = schwierigkeit.img;
  $('dEx').textContent = `${schwierigkeit.w}: ` + (grad === 'l' ? 'stabile Türen und Fenster, Hinweise vom Truppmann, 600 € Startbudget, 1 € je 10 Punkte. Alle Dienstgrade erreichbar.' : grad === 'm' ? 'normale Türen und Fenster, keine Hinweise, 400 € Startbudget, 1 € je 10 Punkte. Alle Dienstgrade erreichbar.' : 'schwache Türen und Fenster, keine Hinweise, oft drei Vermisste, Rauch schadet Personen mehr, ' + DIFF.s.start + ' € Startbudget, 1 € je ' + DIFF.s.rate + ' Punkte. Alle Dienstgrade erreichbar.')
}

// Im Profil gewähltes Geschlecht (m/w/d)
let profilGeschlecht = 'm';

// Wählt im Profil das Geschlecht (m/w/d) aus.
// Merkt die Auswahl, markiert den passenden Knopf und zeigt Beispiel-Dienstgrad und Funktionsbezeichnung in dieser Form.
function profSeg(geschlecht) {
  profilGeschlecht = geschlecht;
  $('seg').querySelectorAll('button').forEach(knopf => knopf.classList.toggle('on', knopf.dataset.g === geschlecht));
  $('gEx').textContent = 'Zum Beispiel: ' + rankName(5, geschlecht) + ', ' + truppfuehrerWort(geschlecht)
}

/* Gerätehaus auf dem Handy: eine Zeile je Gerät, Beschreibung auf Tippen,
   Geräteträger, Gewicht und Knöpfe in einer festen Leiste unten */
const PACK_HANDY = matchMedia('(max-width:620px)');
// Kurze Namen für die schmalen Zeilen
const PACK_NAME = { schlauch: 'C-Schlauch', leine: 'Feuerwehrleine', loescher: 'Feuerlöscher', rtrupp: 'Schlauchtrupp' };
let packOffen = '', // Gerät mit aufgeklappter Beschreibung
  packVorhanden = [], // beim Öffnen vorhandene Geräte: Gekauftes bleibt bis zum nächsten Öffnen an seinem Platz
  letzterKauf = 0;

PACK_HANDY.addEventListener('change', () => {
  if (ZUSTAND.scr === 'pack') renderPack()
});

// Öffnet das Gerätehaus: teilt die Geräte in „Im Gerätehaus“ und „Kaufen“ ein und zeigt den Anfang der Liste.
function packOeffnen() {
  const vorhanden = verfuegbareTeile();
  packOffen = '';
  packVorhanden = Object.keys(vorhanden).filter(teil => vorhanden[teil] > 0);
  renderPack();
  $('pack').scrollTop = 0
}

// Setzt Geräteträger, Gewicht und Knöpfe auf dem Handy in die Leiste unten, sonst an ihren alten Platz.
function packAnordnen(handy) {
  const traeger = $('packTraeger'),
    knoepfe = $('packKnoepfe'),
    rahmen = $('packH').parentNode;
  $('pack').classList.toggle('handy', handy);
  if (handy) {
    $('packGewicht').appendChild(knoepfe);
    rahmen.appendChild(traeger)
  } else {
    $('items').parentNode.insertBefore(traeger, $('items'));
    rahmen.appendChild(knoepfe)
  }
}

// HTML der Geräteliste fürs Handy.
function packListeHandy(ausruestung, vorhanden, gewicht, kaufenMoeglich) {
  const zeile = ([geraet, name, kg, minimum, maximum, beschreibung]) => {
    const anzahl = ausruestung[geraet],
      imBestand = vorhanden[geraet],
      zuTeuer = SPIELSTAND.cash < PREISE[geraet],
      preis = zahlDeutsch(PREISE[geraet]) + ' €',
      kaufbar = kaufenMoeglich && imBestand < maximum,
      offen = packOffen === geraet,
      titel = PACK_NAME[geraet] || name,
      einheit = kg ? `${String(kg).replace('.', ',')} kg${geraet === 'schlauch' ? ' je 15 m' : ''}` : 'ohne Gewicht';
    // Alles Vorhandene eingepackt: Das Plus kauft eins dazu
    const plus = kaufbar && anzahl >= imBestand ?
      `<button class="plusk${zuTeuer ? ' poor' : ''}" data-buy="${geraet}"${zuTeuer ? ' disabled' : ''} aria-label="${titel} nachkaufen, ${preis}">+<small>${preis}</small></button>` :
      `<button data-u="${geraet}" ${anzahl < Math.min(maximum, imBestand) && gewicht + kg <= MAX_GEWICHT ? '' : 'disabled'} aria-label="${titel}: mehr">+</button>`;
    const rechts = imBestand || !kaufenMoeglich ?
      `<div class="q"><button data-d="${geraet}" ${anzahl <= minimum ? 'disabled' : ''} aria-label="${titel}: weniger">−</button><span>${anzahl}${kaufenMoeglich ? '/' + imBestand : ''}</span>${plus}</div>` :
      `<button class="b c buy${zuTeuer ? ' poor' : ''}" data-buy="${geraet}"${zuTeuer ? ' disabled' : ''} aria-label="${titel} kaufen, ${preis}">${preis}</button>`;
    return `<div class="it"><button class="info" data-info="${geraet}" aria-expanded="${offen}"><canvas class="ic" width="16" height="16" data-ic="${geraet}"></canvas><span><b>${titel.replace('Wärmebild', 'Wärmebild\u00AD')}</b><span class="u">${einheit}<i class="frage">?</i></span></span></button>${rechts}${offen ? `<div class="txt">${beschreibung}${geraet === 'haube' && kaufenMoeglich ? ' Wird beim Einsatz verbraucht.' : ''}</div>` : ''}</div>`
  };
  const teile = ITEMS.filter(([geraet]) => geraet !== 'rohr' && geraet !== 'funk'),
    kaufen = teile.filter(([geraet]) => !packVorhanden.includes(geraet)).sort((a, b) => PREISE[a[0]] - PREISE[b[0]]);
  return `<div class="gr">Im Gerätehaus</div>${teile.filter(([geraet]) => packVorhanden.includes(geraet)).map(zeile).join('')}<div class="it fest"><canvas class="ic" width="16" height="16" data-ic="rohr"></canvas><canvas class="ic" width="16" height="16" data-ic="funk"></canvas><div><b>Strahlrohr und Funk</b><span class="u">2 kg · immer dabei</span></div></div>${kaufen.length ? `<div class="gr">Kaufen</div>${kaufen.map(zeile).join('')}` : ''}`
}

// Füllt das Gerätehaus: Alarmzeile, Gewicht des Atemschutzgeräteträgers, Ausrüstung packen und kaufen.
// Berechnet das gepackte Gewicht, baut für jedes Gerät eine Zeile mit Menge, Plus/Minus- und Kaufknopf und sperrt den Start bei Übergewicht.
function renderPack() {
  clampKit();
  const handy = PACK_HANDY.matches,
    ausruestung = ZUSTAND.kit,
    einsatz = ZUSTAND.m,
    vorhanden = verfuegbareTeile(),
    kaufenMoeglich = mussKaufen(),
    schwierigkeit = schwierigkeitsDaten();

  packAnordnen(handy);
  const alleDa = einsatz.frei ? 'Leihgeräte: Alles steht bereit.' : 'Alle Geräte sind vorhanden.';
  if (handy) $('kasse').innerHTML = kaufenMoeglich ? `<small style="color:var(--mut)">Brandschutzbudget</small><b>${zahlDeutsch(SPIELSTAND.cash)}&nbsp;€</b>` : `<div>${alleDa}</div>`;
  else $('kasse').innerHTML = kaufenMoeglich ? `<div><small style="color:var(--mut)">Gerätehaus der ${schwierigkeit.w}</small><div>Geräte kaufen, dann packen</div></div><div style="text-align:right"><small style="color:var(--mut)">Brandschutzbudget</small><br><b>${zahlDeutsch(SPIELSTAND.cash)}&nbsp;€</b></div>` : `<div><small style="color:var(--mut)">Gerätehaus der ${schwierigkeit.w}</small><div>${alleDa}</div></div>`;
  // Nur die Alarmzeile: die Lagemeldung kommt erst beim Einsatzbeginn
  $('packH').textContent = einsatz.frei ? 'Freier Einsatz' : 'Gerätehaus';
  $('alz').innerHTML = `<small>Alarm ${einsatz.alarm.t} Uhr</small><b>${LEVEL.stich}</b><small>${einsatz.alarm.str} · ${einsatz.alarm.info}</small>`;

  const gewicht = weight(ausruestung);
  $('wtTxt').textContent = `${String(gewicht).replace('.',',')} kg gepackt`;
  $('wt').classList.toggle('over', gewicht > MAX_GEWICHT);
  $('wt').firstElementChild.style.width = Math.min(100, gewicht / MAX_GEWICHT * 100) + '%';

  $('items').innerHTML = handy ? packListeHandy(ausruestung, vorhanden, gewicht, kaufenMoeglich) : ITEMS.map(([geraet, name, kg, minimum, maximum, beschreibung]) => {
    const pflicht = geraet === 'rohr' || geraet === 'funk';
    const anzahl = pflicht ? 1 : ausruestung[geraet],
      imBestand = pflicht ? 1 : vorhanden[geraet];
    const mehrMoeglich = !pflicht && anzahl < Math.min(maximum, imBestand) && gewicht + kg <= MAX_GEWICHT;
    const zuTeuer = SPIELSTAND.cash < PREISE[geraet],
      einheit = kg ? `${String(kg).replace('.',',')} kg ${geraet==='schlauch'?'je 15 m':'je Stück'}` : geraet === 'luefter' ? 'steht vor der Tür' : geraet === 'rtrupp' ? 'neben der Haustür' : 'ohne Gewicht';
    const kaufKnopf = kaufenMoeglich && !pflicht && imBestand < maximum ? `<button class="b buy${zuTeuer?' poor':''}" data-buy="${geraet}"${zuTeuer?' disabled':''}>${imBestand?'Noch eins kaufen':'Kaufen'} · ${zahlDeutsch(PREISE[geraet])} €${SPIELSTAND.cash<PREISE[geraet]?` – noch ${zahlDeutsch(PREISE[geraet]-SPIELSTAND.cash)} € sparen`:''}</button>` : '';

    return `<div class="it${!pflicht&&!imBestand?' off':''}"><canvas class="ic" width="16" height="16" data-ic="${geraet}"></canvas><div><b>${name} <span class="u">· ${einheit}</span></b><small>${beschreibung}</small>${kaufenMoeglich&&!pflicht?`<div class="own">im Gerätehaus: ${imBestand}${geraet==='schlauch'?' × 15 m':''}${geraet==='haube'?' (wird verbraucht)':''}</div>`:''}${kaufKnopf}</div><div class="q">${pflicht?'<span style="font-size:14px;color:var(--mut)">Pflicht</span>':`<button data-d="${geraet}" ${anzahl<=minimum?'disabled':''} aria-label="weniger">−</button><span>${anzahl}</span><button data-u="${geraet}" ${mehrMoeglich?'':'disabled'} aria-label="mehr">+</button>`}</div><span class="kg">${String(kg*anzahl).replace('.',',')} kg</span></div>`
  }).join('');
  $('items').querySelectorAll('canvas.ic').forEach(leinwand => leinwand.getContext('2d').drawImage(ICON[leinwand.dataset.ic], 0, 0));

  $('bGo').disabled = gewicht > MAX_GEWICHT
}

/* ---------- Pager ---------- */
// Offener Pager: {mode: 'alarm' oder 'memo', done: was nach Akzeptieren passiert}
let offenerPager = null;

// Liefert den Feuerwehrnamen kurz fürs Display (z. B. „FF Hettenhain“).
// Kürzt „Freiwillige Feuerwehr“ zu „FF“ und „Feuerwehr“ zu „FW“, nimmt sonst „FF Pixelstadt“ und begrenzt auf 20 Zeichen.
const feuerwehrKurz = () => {
  let feuerwehr = (SPIELSTAND.prof.ff || '').trim().replace(/^Freiwillige\s+Feuerwehr\s*/i, 'FF ').replace(/^Feuerwehr\s*/i, 'FW ');
  return (ZUSTAND.watch || !feuerwehr ? 'FF Pixelstadt' : feuerwehr).slice(0, 20)
};

// Pixelschrift 5×7 fürs Pager-Display: je Zeichen 5 Spalten als Bitmuster
const PIXELSCHRIFT = {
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

// Display-Maße: LCD_BREITE×LCD_HOEHE Pixel, LCD_TEXTBREITE = Textbreite, LCD_ZEILEN = sichtbare Zeilen; LCD_INHALT = Display-Inhalt
const LCD_BREITE = 124,
  LCD_HOEHE = 70,
  LCD_TEXTBREITE = 106,
  LCD_ZEILEN = 6,
  LCD_UMBRUCHBREITE = LCD_TEXTBREITE - 7;
let LCD_INHALT = {
  rows: [],
  top: 0,
  n: 0,
  inv: false,
  mid: 'Akzeptieren',
  ff: ''
};

// Liefert die Breite eines Textes in Display-Pixeln.
// Rechnet sechs Pixel je Zeichen (fünf Spalten plus Abstand), ohne Abstand nach dem letzten.
const textBreite = text => text.length * 6 - 1;

// Schreibt Text in der 5×7-Pixelschrift ins Display (gedreht = um 90° gegen den Uhrzeigersinn, fett = doppelt breit).
// Liest für jedes Zeichen die Bitmuster der fünf Spalten und setzt jeden gesetzten Bit als einzelnen Pixel.
function pixeltextSchreiben(kontext, text, startX, startY, gedreht, fett) {
  for (let stelle = 0; stelle < text.length; stelle++) {
    const muster = PIXELSCHRIFT[text[stelle]] || PIXELSCHRIFT['?'];
    for (let spalte = 0; spalte < 5; spalte++)
      for (let bit = 0; bit < 8; bit++)
        if (muster[spalte] >> bit & 1)
          for (let dicke = 0; dicke <= (fett ? 1 : 0); dicke++) {
            if (gedreht) kontext.fillRect(startX + bit, startY - (stelle * 6 + spalte + dicke), 1, 1);
            else kontext.fillRect(startX + stelle * 6 + spalte + dicke, startY + bit, 1, 1)
          }
  }
}

// Kleine 3×5-Schrift für die Tastenbeschriftung
const KLEINSCHRIFT = {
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

// Schreibt Text in der kleinen 3×5-Schrift, immer gedreht (für die seitliche Tastenbeschriftung).
// Setzt für jedes Zeichen die Bits seiner drei Spalten als einzelne Pixel nach oben laufend.
function kleintextSchreiben(kontext, text, startX, startY) {
  for (let stelle = 0; stelle < text.length; stelle++) {
    const muster = KLEINSCHRIFT[text[stelle]] || [0, 0, 0];
    for (let spalte = 0; spalte < 3; spalte++)
      for (let bit = 0; bit < 6; bit++)
        if (muster[spalte] >> bit & 1) kontext.fillRect(startX + bit, startY - (stelle * 4 + spalte), 1, 1)
  }
}

// Bricht einen Text für das Display in Zeilen der gegebenen Pixelbreite um.
// Hängt Wort für Wort an die aktuelle Zeile an, beginnt bei Überlauf eine neue und trennt zu lange Wörter mit Bindestrich.
function lcdWrap(text, breite) {
  const zeilen = [];
  let aktuell = '';

  for (let wort of text.split(' ')) {
    while (textBreite(wort) > breite) {
      const zeichenAnzahl = Math.floor((breite + 1) / 6);
      if (aktuell) {
        zeilen.push(aktuell);
        aktuell = ''
      }
      zeilen.push(wort.slice(0, zeichenAnzahl - 1) + '-');
      wort = wort.slice(zeichenAnzahl - 1)
    }

    const versuch = aktuell ? aktuell + ' ' + wort : wort;
    if (textBreite(versuch) <= breite) aktuell = versuch;
    else {
      zeilen.push(aktuell);
      aktuell = wort
    }
  }

  if (aktuell) zeilen.push(aktuell);
  return zeilen
}

// Bricht alle Textzeilen der Meldung für das Display um.
// Ruft für jede Zeile lcdWrap mit der Textbreite LCD_UMBRUCHBREITE auf und hängt die Teilzeilen hintereinander.
function lcdRows(texte) {
  const zeilen = [];
  texte.forEach(text => lcdWrap(text, LCD_UMBRUCHBREITE).forEach(zeile => zeilen.push(zeile)));
  return zeilen
}

// Zeichnet ein abgerundetes Rechteck in Pixeloptik.
// Füllt es Zeile für Zeile und rückt die Zeilen in den Ecken nach der Kreisformel ein.
function rundesRechteck(kontext, x, y, breite, hoehe, radius, farbe) {
  kontext.fillStyle = farbe;
  for (let j = 0; j < hoehe; j++) {
    const dy = j < radius ? radius - j - .5 : j >= hoehe - radius ? j - (hoehe - radius) + .5 : 0,
      einzug = dy ? Math.round(radius - Math.sqrt(Math.max(0, radius * radius - dy * dy))) : 0;
    kontext.fillRect(x + einzug, y + j, breite - 2 * einzug, 1)
  }
}

// Zeichnet das Pager-Gehäuse mit Displayrahmen und Tasten.
// Setzt Gehäuse, Kanten und Glanzlichter aus Rechtecken zusammen und zeichnet links zwei Pfeiltasten, rechts zwei ovale und eine runde Taste.
function pagerGehaeuse(kontext) {
  const rechteck = (x, y, breite, hoehe, farbe) => {
      kontext.fillStyle = farbe;
      kontext.fillRect(x, y, breite, hoehe)
    },
    tastenFarbe = '#3a3b40',
    tastenGlanz = '#5c5d63',
    symbolFarbe = '#c8c8d0';

  // Gehäuse mit Kanten, Öse und Displayrahmen
  kontext.clearRect(0, 0, 240, 150);
  rundesRechteck(kontext, 0, 4, 240, 146, 22, UMRISS_FARBE);
  rundesRechteck(kontext, 1, 5, 238, 144, 21, '#8e9197');
  rechteck(18, 7, 204, 2, '#b5b8bd');
  rechteck(4, 26, 2, 100, '#a3a6ab');
  rechteck(18, 145, 204, 3, '#686b70');
  rechteck(234, 26, 2, 100, '#73767b');
  rechteck(113, 0, 14, 8, UMRISS_FARBE);
  rechteck(114, 0, 12, 7, '#f2f2f2');
  rundesRechteck(kontext, 10, 22, 220, 108, 12, UMRISS_FARBE);
  rundesRechteck(kontext, 11, 23, 218, 106, 11, '#19191d');
  rechteck(22, 24, 196, 1, '#2c2c32');
  rechteck(62, 34, 132, 78, '#2a2e24');

  // Pfeiltaste links (nach oben oder unten)
  const pfeilTaste = (obenY, aufwaerts) => {
    rundesRechteck(kontext, 20, obenY, 32, 28, 7, UMRISS_FARBE);
    rundesRechteck(kontext, 21, obenY + 1, 30, 26, 6, tastenFarbe);
    rechteck(26, obenY + 2, 20, 1, tastenGlanz);
    for (let stufe = 0; stufe < 8; stufe++) {
      const zeileY = aufwaerts ? obenY + 10 + stufe : obenY + 17 - stufe;
      rechteck(36 - stufe, zeileY, 2 * stufe, 1, symbolFarbe)
    }
  };
  pfeilTaste(42, true);
  pfeilTaste(82, false);

  // Ovale Taste rechts
  const ovalTaste = obenY => {
    rundesRechteck(kontext, 199, obenY, 28, 15, 7, UMRISS_FARBE);
    rundesRechteck(kontext, 200, obenY + 1, 26, 13, 6, tastenFarbe);
    rechteck(204, obenY + 2, 18, 1, tastenGlanz);
    rechteck(207, obenY + 6, 12, 3, symbolFarbe)
  };
  ovalTaste(36);
  ovalTaste(101);

  rundesRechteck(kontext, 199, 61, 28, 28, 14, UMRISS_FARBE);
  rundesRechteck(kontext, 200, 62, 26, 26, 13, tastenFarbe);
  rechteck(207, 63, 12, 1, tastenGlanz);
  rechteck(211, 73, 4, 4, symbolFarbe)
}

// Zeichnet den Display-Inhalt des Pagers (grünliches Nokia-Display, Kopfzeile, Text, Tastenbeschriftung).
// Malt alles schwarz auf einen unsichtbaren Puffer, färbt ihn dann pixelweise in Display-Farben um und setzt ihn ins gezeichnete Gehäuse.
function lcdRender() {
  const leinwand = $('pdc');
  if (!leinwand) return;

  const kontext = leinwand.getContext('2d'),
    puffer = leinwandNeu(LCD_BREITE, LCD_HOEHE),
    pufferKontext = puffer.getContext('2d'),
    fuellen = (x, y, breite, hoehe) => pufferKontext.fillRect(x, y, breite, hoehe);
  pufferKontext.fillStyle = '#000';

  // Kopfzeile: Empfangsbalken, Akku, Briefsymbol und Feuerwehrname
  fuellen(1, 6, 1, 2);
  fuellen(3, 4, 1, 4);
  fuellen(5, 2, 1, 6);
  fuellen(9, 2, 8, 1);
  fuellen(9, 7, 8, 1);
  fuellen(9, 2, 1, 6);
  fuellen(16, 2, 1, 6);
  fuellen(11, 4, 3, 2);
  fuellen(17, 4, 1, 2);
  fuellen(21, 2, 9, 1);
  fuellen(21, 7, 9, 1);
  fuellen(21, 2, 1, 6);
  fuellen(29, 2, 1, 6);
  fuellen(23, 3, 1, 1);
  fuellen(24, 4, 1, 1);
  fuellen(25, 5, 1, 1);
  fuellen(26, 4, 1, 1);
  fuellen(27, 3, 1, 1);
  const feuerwehr = LCD_INHALT.ff.slice(0, Math.floor((LCD_TEXTBREITE - 34) / 6));
  pixeltextSchreiben(pufferKontext, feuerwehr, LCD_TEXTBREITE - 1 - textBreite(feuerwehr), 1);
  fuellen(0, 10, LCD_TEXTBREITE, 1);

  // Textzeilen und Blätterpfeile
  LCD_INHALT.rows.slice(0, LCD_INHALT.n).slice(LCD_INHALT.top, LCD_INHALT.top + LCD_ZEILEN).forEach((zeile, nummer) => pixeltextSchreiben(pufferKontext, zeile, 1, 12 + nummer * 9));
  if (LCD_INHALT.top > 0) {
    fuellen(LCD_TEXTBREITE - 5, 14, 5, 1);
    fuellen(LCD_TEXTBREITE - 4, 13, 3, 1);
    fuellen(LCD_TEXTBREITE - 3, 12, 1, 1)
  }
  if (LCD_INHALT.top + LCD_ZEILEN < LCD_INHALT.n) {
    fuellen(LCD_TEXTBREITE - 5, 66, 5, 1);
    fuellen(LCD_TEXTBREITE - 4, 67, 3, 1);
    fuellen(LCD_TEXTBREITE - 3, 68, 1, 1)
  }

  // Tastenbeschriftung am rechten Rand
  fuellen(LCD_TEXTBREITE, 0, 1, LCD_HOEHE);
  kleintextSchreiben(pufferKontext, 'Zurück', LCD_TEXTBREITE + 2, 24);
  kleintextSchreiben(pufferKontext, 'Option', LCD_TEXTBREITE + 2, LCD_HOEHE - 3);
  pixeltextSchreiben(pufferKontext, LCD_INHALT.mid, LCD_TEXTBREITE + 9, Math.round(LCD_HOEHE / 2 + textBreite(LCD_INHALT.mid) / 2), 1, 1);

  // Umfärben in Display-Farben (bei inv vertauscht)
  const quellDaten = pufferKontext.getImageData(0, 0, LCD_BREITE, LCD_HOEHE).data,
    bild = kontext.createImageData(LCD_BREITE, LCD_HOEHE),
    zielDaten = bild.data,
    vordergrund = LCD_INHALT.inv ? [179, 195, 154] : [29, 38, 22],
    hintergrund = LCD_INHALT.inv ? [29, 38, 22] : [179, 195, 154];
  for (let i = 0; i < quellDaten.length; i += 4) {
    const gesetzt = quellDaten[i + 3] > 110,
      farbe = gesetzt ? vordergrund : hintergrund;
    zielDaten[i] = farbe[0];
    zielDaten[i + 1] = farbe[1];
    zielDaten[i + 2] = farbe[2];
    zielDaten[i + 3] = 255
  }

  pagerGehaeuse(kontext);
  kontext.putImageData(bild, 66, 38)
}

// Passt die Größe des Pagers an den Bildschirm an.
// Auf großen Bildschirmen in ganzzahligen Schritten (scharfe Pixel), auf dem Handy stufenlos und so groß, dass nur der äußere Gehäuserand über den Rand ragt.
function pagerFit() {
  let faktor = Math.min(innerWidth * .96 / 240, innerHeight * .7 / 150, 3.4);
  faktor = faktor >= 2 ? Math.floor(faktor) : Math.max(1, Math.min(innerWidth / (240 * .92), innerHeight * .7 / 150));

  document.querySelector('.pdev').style.width = (240 * faktor) + 'px'
}

// Blättert im Display um die angegebene Zahl Zeilen.
// Begrenzt die neue oberste Zeile auf den gültigen Bereich und zeichnet nur bei einer Änderung neu (mit Klickton).
function lcdScroll(schritt) {
  if (!offenerPager) return;

  const maxOben = Math.max(0, LCD_INHALT.n - LCD_ZEILEN);
  const neuOben = Math.max(0, Math.min(maxOben, LCD_INHALT.top + schritt));
  if (neuOben !== LCD_INHALT.top) {
    LCD_INHALT.top = neuOben;
    lcdRender();
    GERAEUSCHE.step()
  }
}

// Öffnet den Pager: 'alarm' beim Einsatzbeginn, 'memo' aus dem Nachrichtenspeicher.
// Stellt die Alarmmeldung zusammen, wartet auf die Schriften und lässt dann (im Alarm nach Blinken und Ton) die Zeilen nacheinander erscheinen.
function openPager(modus, danach) {
  const einsatz = ZUSTAND.m,
    alarm = einsatz.alarm;
  if (offenerPager) clearTimeout(offenerPager.tm);
  offenerPager = {
    mode: modus,
    done: danach
  };
  const pager = offenerPager;

  $('pGo').textContent = modus === 'alarm' ? 'Akzeptieren' : 'Schließen';
  // Stichwort „F2Y – Wohnhausbrand, Personen vermisst“ → Code und Text
  const [code, stichwortText] = (alarm.stich || LEVELS.efh.stich).split(' – ');
  const zeilen = [`${alarm.t} Alarm ${code}`, stichwortText.replace(/,/g, ''), `Pixelstadt ${alarm.str}`, `${alarm.info} / ${einsatz.persons.length} Pers. vermisst`];
  $('pTx').textContent = zeilen.join(' ');
  $('pgr').classList.add('on');

  document.fonts.ready.then(() => {
    if (offenerPager !== pager) return;

    pagerFit();
    LCD_INHALT = {
      rows: lcdRows(zeilen),
      top: 0,
      n: 0,
      inv: false,
      mid: modus === 'alarm' ? 'Akzeptieren' : 'Nächste',
      ff: feuerwehrKurz()
    };

    // Zeigt die nächste Zeile an (im Alarm mit Verzögerung wie ein Fernschreiber, sonst alle sofort).
    // Erhöht die Zeilenzahl, scrollt mit und plant den nächsten Schritt; am Ende springt das Display an den Anfang zurück.
    const naechsteZeile = () => {
      if (offenerPager !== pager) return;

      if (LCD_INHALT.n >= LCD_INHALT.rows.length) {
        if (LCD_INHALT.top) {
          pager.tm = spaeter(() => {
            if (offenerPager === pager) {
              LCD_INHALT.top = 0;
              lcdRender()
            }
          }, 500)
        }
        if (modus === 'alarm' && ZUSTAND.watch) pager.tm = setTimeout(pagerOk, 1800);
        return
      }

      LCD_INHALT.n++;
      if (LCD_INHALT.n > LCD_INHALT.top + LCD_ZEILEN) LCD_INHALT.top = LCD_INHALT.n - LCD_ZEILEN;
      lcdRender();
      if (modus === 'alarm') pager.tm = spaeter(naechsteZeile, 220);
      else naechsteZeile()
    };

    // Springt bei einer gespeicherten Nachricht nach dem Anzeigen sofort an den Anfang zurück.
    // Prüft, ob alle Zeilen da sind und kein Alarm läuft, und zeichnet dann ab der ersten Zeile neu.
    const zumAnfang = () => {
      if (LCD_INHALT.n >= LCD_INHALT.rows.length && modus !== 'alarm') {
        LCD_INHALT.top = 0;
        lcdRender()
      }
    };

    if (modus === 'alarm') {
      audioKontext();
      GERAEUSCHE.pager();
      let blinkZaehler = 0;

      // Lässt das Display beim Alarm dreimal invertiert aufblinken und startet danach die Zeilenausgabe.
      // Wechselt die Invertierung alle 180 ms, bis sechs Wechsel erreicht sind.
      const blinken = () => {
        if (offenerPager !== pager) return;
        LCD_INHALT.inv = !LCD_INHALT.inv;
        lcdRender();
        if (++blinkZaehler < 6) pager.tm = spaeter(blinken, 180);
        else {
          LCD_INHALT.inv = false;
          naechsteZeile()
        }
      };
      blinken()
    } else {
      naechsteZeile();
      zumAnfang()
    }
  })
}

// Akzeptieren bzw. Nächste: schließt den Pager und macht mit dem Spiel weiter.
// Stoppt laufende Zeitgeber, blendet den Pager aus und ruft die hinterlegte Folgeaktion auf.
function pagerOk() {
  if (!offenerPager) return;

  clearTimeout(offenerPager.tm);
  const danach = offenerPager.done;
  offenerPager = null;
  $('pgr').classList.remove('on');
  if (danach) danach()
}

// Zurück-Taste: bricht im Alarm ab und kehrt zum Titel zurück, sonst wird der Pager nur geschlossen.
// Bei einer Nachricht genügt pagerOk; im Alarm werden Zeitgeber, Zuschaumodus und Einsatz verworfen.
function pagerBack() {
  if (!offenerPager) return;

  if (offenerPager.mode !== 'alarm') {
    pagerOk();
    return
  }

  clearTimeout(offenerPager.tm);
  offenerPager = null;
  $('pgr').classList.remove('on');
  ZUSTAND.watch = false;
  ZUSTAND.m = null;
  show('title')
}
