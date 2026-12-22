/* =====================================================================
   F2Y – Feuer in Pixelstadt · werkzeuge/handspiel.js
   ---------------------------------------------------------------------
   Einsätze von Hand per Text spielen (nur Entwicklung, gehört nicht zum Spiel).
   Aufruf im Browser: werkzeuge/level-pruefer.html, dann
     await START('<key>', 'm')   Einsatz beginnen (l, m, s), dritter Wert: Ausrüstung kaufen, z. B. {halligan:1}, vierter: Budget (sonst Startbudget)
     SICHT()                     Lage: Karte, Werte, Funk, Knöpfe – nur, was ein Spieler sehen kann
     await TIPP(x, y)            Feld antippen: Infozeile und Knöpfe dazu
     await KNOPF(nr)             Knopf mit dieser Nummer drücken, danach neue Lage
     await GEH(x, y)             Feld antippen und hingehen
     await RUNDE()               Runde beenden
     PROTOKOLL()                 alle bisher gespielten Einsätze mit Bericht
   ===================================================================== */
const HAND = { gelesen: 0, start: 0, zuege: 0, key: '', grad: '' };

// Kurze Wartezeiten des Spiels überspringen, damit es auch im Hintergrund-Tab flüssig läuft
{
  const altesTimeout = window.setTimeout.bind(window);
  window.setTimeout = (funktion, zeit, ...rest) => {
    if (typeof funktion !== 'function' || zeit > 600) return altesTimeout(funktion, zeit, ...rest);
    const kanal = new MessageChannel();
    kanal.port1.onmessage = () => funktion(...rest);
    kanal.port2.postMessage(0);
    return 0
  }
}

const handText = html => {
  const feld = document.createElement('div');
  feld.innerHTML = html;
  return feld.textContent.replace(/\s+/g, ' ').trim()
};

// Wartet, bis Bewegung, automatisches Laufen und Rettungsablauf zu Ende sind
async function handWarten() {
  const ende = Date.now() + 20000;
  while (Date.now() < ende) {
    await new Promise(weiter => {
      const kanal = new MessageChannel();
      kanal.port1.onmessage = weiter;
      kanal.port2.postMessage(0)
    });
    const einsatz = ZUSTAND.m;
    if (ZUSTAND.scr === 'report' || !einsatz) return;
    if (!bewegungLaeuft && !AUTO_LAUF && !einsatz.rettung) return
  }
  return 'HÄNGT: Das Spiel ist nach 20 Sekunden noch beschäftigt'
}

// Ein Kartenfeld in zwei Zeichen: Inhalt und Rauchstufe (~ = gerade nicht in Sicht)
function handFeld(kachel) {
  const einsatz = ZUSTAND.m,
    feld = MAP[kachel],
    draussen = isOut(kachel),
    sicht = einsatz.vis[kachel],
    ende = draussen ? ' ' : !sicht ? '~' : smokeSpace(kachel) && einsatz.smoke[kachel] ? einsatz.smoke[kachel] : ' ';
  if (kachel === einsatz.tf) return 'T' + ende;
  if (kachel === einsatz.tm) return 'M' + ende;
  if (einsatz.rt && kachel === einsatz.rt.a && (draussen || sicht)) return 'S' + ende; // Schlauchtrupp
  if (!einsatz.seen[kachel] && !draussen && !fassadeKachel(kachel)) return '??';
  const person = personAt(kachel);
  if (person && (sicht || draussen) && person.st !== 'out') return 'P' + ende;
  if (sicht && einsatz.cat && einsatz.cat.st === 'free' && einsatz.cat.i === kachel) return 'K' + ende;
  if (sicht && einsatz.fire[kachel]) return 'X' + ende;
  if (feld.t === 'wall') return '##';
  if (feld.t === 'win') return (einsatz.wins[kachel] === 'zu' ? 'f' : 'F') + ende;
  if (feld.t === 'door') {
    if (feld.haus) return 'H ';
    const tuer = einsatz.doors[kachel];
    return (tuer.st === 'closed' ? 'D' : tuer.st === 'locked' ? (tuer.known ? 'L' : 'D') : '/') + ende
  }
  if (draussen) return kachel === VERTEILER_KACHEL ? 'V ' : canWalk(kachel) ? ', ' : '  ';
  if (feld.f >= 0) return (VERSTECK[MOEBEL_LISTE[feld.f][0]] ? (einsatz.searched.includes(feld.f) ? 'w' : 'v') : canWalk(kachel) ? '.' : 'm') + ende;
  return (einsatz.hose.includes(kachel) ? 's' : '.') + ende
}

function handKnoepfe() {
  return [...document.querySelectorAll('#acts button,#glob button')].map(knopf => `${knopf.dataset.k}${knopf.disabled ? ' (gesperrt)' : ''}: ${handText(knopf.innerHTML.replace('<small>', ' – '))}`)
}

function SICHT(hinweis) {
  const einsatz = ZUSTAND.m;
  if (ZUSTAND.scr === 'report') return handBericht();
  const kopf = '    ' + Array.from({ length: SPALTEN }, (_, x) => String(x).padEnd(2)).join(' ');
  const karte = [kopf];
  for (let y = 0; y < REIHEN; y++) {
    const zeile = Array.from({ length: SPALTEN }, (_, x) => handFeld(kachelNr(x, y))).join(' ');
    if (zeile.trim()) karte.push(String(y).padStart(2) + '  ' + zeile)
  }
  // Funk seit der letzten Ausgabe (über die Rundennummer hinweg gemerkt)
  const neu = einsatz.msgs.filter(meldung => !meldung.gelesen);
  neu.forEach(meldung => meldung.gelesen = 1);
  return [
    ...(hinweis ? ['!! ' + hinweis] : []),
    handText($('kv').innerHTML.replace(/<\/b>/g, '</b> | ')) + ` ${$('apn').textContent} | Luft ${Math.round(einsatz.air)} bar | Trupp ${kachelSpalte(einsatz.tf)},${kachelZeile(einsatz.tf)}`,
    ...neu.map(meldung => `Funk[${meldung.t}] ${handText(meldung.x)}`),
    ...karte,
    'Info: ' + handText($('info').innerHTML),
    ...handKnoepfe()
  ].join('\n')
}

function handBericht() {
  const bericht = ZUSTAND.rep,
    einsatz = ZUSTAND.m;
  if (!HAND.fertig) {
    HAND.fertig = {
      key: HAND.key,
      grad: HAND.grad,
      budget: HAND.budget,
      ausruestung: Object.entries(einsatz.kit).filter(teil => teil[1]).map(teil => teil.join(' ')).join(', '),
      brand: einsatz.fireRoom,
      runden: bericht.rounds,
      gerettet: einsatz.persons.filter(person => person.st === 'out' && person.hp > 0).length + '/' + einsatz.persons.length,
      prozent: bericht.pct,
      punkte: bericht.total,
      feuerAus: bericht.feuerAus,
      notfall: bericht.notfall,
      mayday: bericht.mayday,
      zeilen: bericht.rows.map(zeile => zeile.join(' | ')),
      zuege: HAND.zuege,
      minuten: +((Date.now() - HAND.start) / 60000).toFixed(1)
    };
    localStorage.setItem('hand-' + Date.now() + '-' + HAND.key + '-' + HAND.grad, JSON.stringify(HAND.fertig))
  }
  return 'EINSATZ BEENDET\n' + JSON.stringify(HAND.fertig, null, 1)
}

async function START(key, grad = 'm', ausruestung = {}, budget = DIFF[grad].start) {
  useLevel(key);
  SPIELSTAND.prof.d = grad;
  ZUSTAND.watch = ZUSTAND.sim = false;
  bewegungLaeuft = false;
  // Wie ein neuer Spieler: Startbestand und Startbudget, Fehlendes wird davon gekauft
  SPIELSTAND.inv = startBestand();
  SPIELSTAND.cash = budget;
  ZUSTAND.kit = { ...startGepaeck(), ...ausruestung };
  for (const teil in ausruestung)
    while (ZUSTAND.kit[teil] > verfuegbareTeile()[teil] && SPIELSTAND.cash >= PREISE[teil]) {
      SPIELSTAND.cash -= PREISE[teil];
      SPIELSTAND.inv[teil] = (SPIELSTAND.inv[teil] | 0) + 1
    }
  clampKit();
  ZUSTAND.m = null;
  ZUSTAND.m = makeMission(ZUSTAND.kit);
  Object.assign(HAND, { key, grad, budget, start: Date.now(), zuege: 0, fertig: null });
  show('pack');
  const gewicht = weight(ZUSTAND.kit);
  $('bGo').click();
  $('bIntro').click();
  await handWarten();
  return `${LEVEL.name}, ${LEVEL.adresse} · Grad ${DIFF[grad].n}\nAusrüstung (${gewicht} von ${MAX_GEWICHT} kg, Restbudget ${SPIELSTAND.cash} €): ${JSON.stringify(ZUSTAND.kit)}\n\n` + SICHT()
}

async function TIPP(x, y) {
  if (ZUSTAND.scr !== 'game') return SICHT();
  const einsatz = ZUSTAND.m;
  einsatz.sel = kachelNr(x, y);
  preview();
  ui();
  draw();
  return `Feld ${x},${y} · Info: ${handText($('info').innerHTML)}\n` + handKnoepfe().join('\n')
}

async function KNOPF(nr) {
  const knopf = document.querySelector(`#acts button[data-k="${nr}"],#glob button[data-k="${nr}"]`);
  if (!knopf) return 'Diesen Knopf gibt es gerade nicht.\n' + SICHT();
  if (knopf.disabled) return 'Der Knopf ist gesperrt: ' + handText(knopf.innerHTML);
  HAND.zuege++;
  knopf.click();
  return SICHT(await handWarten())
}

async function GEH(x, y) {
  await TIPP(x, y);
  const knopf = [...document.querySelectorAll('#acts button')].find(eintrag => /Hierhin gehen|^Gehen/.test(eintrag.textContent) && !eintrag.disabled);
  return knopf ? KNOPF(knopf.dataset.k) : `Dorthin geht es nicht.\nInfo: ${handText($('info').innerHTML)}\n` + handKnoepfe().join('\n')
}

async function RUNDE() {
  const knopf = [...document.querySelectorAll('#glob button')].find(eintrag => /Runde beenden/.test(eintrag.textContent));
  return knopf ? KNOPF(knopf.dataset.k) : SICHT('Kein Knopf „Runde beenden“')
}

function PROTOKOLL() {
  return Object.keys(localStorage).filter(name => name.startsWith('pruefer-hand-')).sort().map(name => {
    const eintrag = JSON.parse(localStorage.getItem(name.slice(8)));
    return { zeit: name.slice(13, 26), ...eintrag }
  })
}
