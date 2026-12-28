/* =====================================================================
   F2Y – Feuer in Pixelstadt · werkzeuge/level-editor.js
   ---------------------------------------------------------------------
   Level-Editor für PC und Maus (nur Entwicklung, gehört nicht zum Spiel).
   Start: level-editor-starten.bat im Projektordner.

   Aufbau
   - L        das Level in Arbeit (reine Daten, siehe neuesLevel)
   - VERLAUF  frühere Stände für Rückgängig
   - SPIEL    window.EDITOR des eingebetteten Spiels (editor-spiel.js): Bilder, Prüfen, Messen, Spielen
   - levelText()  macht aus L die Level-Datei, vonLevel() liest eine wieder ein
   Jede Änderung läuft über aendern(); gemalt wird immer die Datei, die auch gespeichert würde.
   ===================================================================== */
const $ = id => document.getElementById(id);
const KACHEL = 16,
  MIN_BREITE = 12, MAX_BREITE = 18, MIN_HOEHE = 12, MAX_HOEHE = 20,
  ENTWURF = 'entwurf',
  SPEICHER = 'f2y-level-editor',
  // Erfolgsquote des Computer-Trupps über alle vorhandenen Einsätze (Stand Paket 1), zum Vergleichen
  VERGLEICH = { m: 39, s: 28 },
  FARBEN = ['#ff6b4a', '#4aa8ff', '#ffd800', '#7ae08a', '#d58aff', '#ff9ac0', '#5adbd0', '#c8a060', '#a0b0ff', '#e0e060'];

const TUER_ART = { holz: 'Holztür', wohnung: 'Wohnungstür', massiv: 'Massive Tür', brandschutz: 'Brandschutztür' },
  TUER_START = { zufall: 'Zufällig', zu: 'Immer geschlossen', schloss: 'Kann abgeschlossen sein' },
  PERSON_ART = { adult: 'Erwachsen', senior: 'Ältere Person', child: 'Kind' };

const MOEBEL_GRUPPEN = {
  'Wohnen': 'sofa schlafsofa sessel couchtisch tv regal kommode pflanze esstisch stuhl bank kamin kaminofen spielkiste fernsehsessel kicker musikanlage bartheke weinregal shisha',
  'Schlafen und Arbeiten': 'bett doppelbett hochbett gitterbett schrank nachttisch schreibtisch computertisch zimmertisch aktenschrank spind',
  'Küche': 'arbeitsplatte herd spuele kuehlschrank kuechentheke kochzeile kaffeekueche vorratsregal gefriertruhe pizzakartons',
  'Bad und Wäsche': 'wanne duschkabine wc wckabine waschbecken waschmaschine trockner waeschestaender waeschekorb',
  'Flur': 'garderobe schuhregal schuhbank fussmatte briefkasten spiegel kinderwagen fahrrad escooter rollator rollstuhl',
  'Keller und Technik': 'verschlag heizkessel oeltank kartons sperrmuell gasflasche schaltschrank lueftungsanlage pfeiler kassenautomat rasenmaeher',
  'Werkstatt und Garage': 'auto auto2 auto3 auto4 auto5 auto6 auto7 auto8 motorrad hebebuehne werkbank werkzeugwagen reifen oelfass schweisswagen kompressor teileregal',
  'Gastronomie': 'theke barhocker tisch2 tisch4 gastroherd edelstahl kuehlraum kisten',
  'Handel': 'kasse tiefkuehltruhe kuehlregal verkaufsregal verkaufsregal2 verkaufsregal3 obstauslage backtheke einkaufswagen pfandautomat palette saecke hubwagen baumarktregal farbregal farbmischer infotheke plattensaege holzstapel pflanzentisch',
  'Mode und Sport': 'umkleidekabine umkleidebank kleiderstaender rundstaender kleiderregal verkaufstisch kassentresen schaufensterpuppe schaufensterpuppe2 naehtisch buegelbrett laufband ergometer hantelbank hantelregal kraftstation gymnastikball empfangstheke getraenkeautomat',
  'Praxis und Pflege': 'anmeldetresen behandlungstisch optisch narkosegeraet medizinschrank roentgengeraet labortisch sterilisator tierboxen zwinger tierwaage futterregal pflegebett lifter medikamentenwagen'
};

const BODEN_NAMEN = { holz: 'Holz', kueche: 'Küchenfliesen', bad: 'Badfliesen', flur: 'Flur', laeufer: 'Läufer', teppich: 'Teppich', linoleum: 'Linoleum', treppe: 'Treppe', beton: 'Beton', halle: 'Halle', hallegelb: 'Halle mit gelber Linie', buero: 'Büro', dielen: 'Dielen', gastro: 'Gastroküche', markt: 'Markt', baumarkt: 'Baumarkt', kunstrasen: 'Kunstrasen', spaene: 'Späne', sportboden: 'Sportboden', matte: 'Matte', fischgraet: 'Fischgrät', anprobe: 'Anprobe', parkdeck: 'Parkdeck', stellplatzl: 'Stellplatz links', stellplatzr: 'Stellplatz rechts', pfeilhoch: 'Pfeil hoch', pfeilrechts: 'Pfeil rechts', pfeilrunter: 'Pfeil runter', terrakotta: 'Terrakotta', teppichblau: 'Teppich blau', nadelfilz: 'Nadelfilz', parkett: 'Parkett', praxis: 'Praxis' };

let SPIEL = null,   // Verbindung zum Spiel
  KATALOG = null,   // Möbel, Böden, Aussehen, bekannte Räume
  L = null,
  VERLAUF = [], WEITER = [],
  GESPEICHERT = '',
  PRUEFUNG = [],    // Meldungen der letzten großen Prüfung (bis zur nächsten Änderung)
  MELDUNG_FELDER = [],
  BILD = null, ZOOM = 2,
  REITER = 'grundriss',
  WERKZEUG = 'wand',
  AUSWAHL = null,   // { typ: 'tuer'|'fenster'|'raum'|'moebel', … }
  MOEBEL_ART = null, MOEBEL_SUCHE = '',
  BODEN_ART = 'teppich',
  EINSATZ = { typ: 'feuer', nr: 0 },
  NUMMER = '1',
  MAUS = null, STRICH = null, BESCHAEFTIGT = false;

/* ---------- Kleine Helfer ---------- */
// Baut ein HTML-Element: h('button', { onclick }, 'Text')
function h(art, angaben, ...inhalt) {
  const element = document.createElement(art);
  for (const [name, wert] of Object.entries(angaben || {}))
    if (name === 'class') element.className = wert;
    else if (name === 'style') element.style.cssText = wert;
    else if (/^(aria|data)-/.test(name)) element.setAttribute(name, wert);
    else element[name] = wert;
  element.append(...inhalt.flat().filter(teil => teil != null && teil !== false));
  return element
}
// Spielgrafiken gehören zum eingebetteten Fenster: Kopie für diese Seite
function kopie(vorlage) {
  const leinwand = h('canvas', { width: vorlage.width, height: vorlage.height });
  leinwand.getContext('2d').drawImage(vorlage, 0, 0);
  return leinwand
}
// Möbelbild für die Liste, so groß wie es in den Knopf passt
function moebelKnopfBild(art) {
  const bild = kopie(SPIEL.moebelBild(art)), faktor = Math.min(2, 52 / bild.width, 48 / bild.height);
  bild.style.width = bild.width * faktor + 'px';
  bild.style.height = bild.height * faktor + 'px';
  return bild
}
const schluessel = (x, y) => x + ',' + y,
  ort = text => text.split(',').map(Number),
  breite = () => L.plan[0].length,
  hoehe = () => L.plan.length,
  zeichenAn = (x, y) => (L.plan[y] || [])[x],
  istBoden = (x, y) => zeichenAn(x, y) === '.',
  istRand = (x, y) => x === 0 || y === 0 || x === breite() - 1 || y === hoehe() - 1,
  istWandartig = (x, y) => zeichenAn(x, y) != null && zeichenAn(x, y) !== '.',
  gleich = ([x1, y1], [x2, y2]) => x1 === x2 && y1 === y2,
  raumMit = id => L.raeume.find(raum => raum.id === id),
  raumAn = (x, y) => raumMit((L.raum[y] || [])[x]),
  slug = text => text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, ''),
  nachbarn = (x, y) => [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];

const moebelFelder = ([art, x, y]) => {
  const { w, h } = KATALOG.moebel[art], felder = [];
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) felder.push([x + dx, y + dy]);
  return felder
};
// Nummer des Möbels auf dem Feld (feste Möbel vor flachen wie der Fußmatte), sonst -1
function moebelAn(x, y, ausser = -1) {
  let treffer = -1;
  L.moebel.forEach((moebel, nr) => {
    if (nr === ausser || !moebelFelder(moebel).some(feld => gleich(feld, [x, y]))) return;
    if (treffer < 0 || KATALOG.moebel[L.moebel[treffer][0]].flach) treffer = nr
  });
  return treffer
}
const festesMoebelAn = (x, y, ausser) => {
  const nr = moebelAn(x, y, ausser);
  return nr >= 0 && !KATALOG.moebel[L.moebel[nr][0]].flach ? nr : -1
};
function moebelPasst(moebel, ausser = -1) {
  const felder = moebelFelder(moebel);
  return felder.every(([x, y]) => istBoden(x, y) && (KATALOG.moebel[moebel[0]].flach || festesMoebelAn(x, y, ausser) < 0)) &&
    new Set(felder.map(([x, y]) => L.raum[y][x])).size === 1
}

/* ---------- Neues Level und Räume ---------- */
function neuesLevel(spalten, reihen) {
  const plan = Array.from({ length: reihen }, (_, y) => Array.from({ length: spalten }, (_, x) => x && y && x < spalten - 1 && y < reihen - 1 ? '.' : 'W')),
    tuer = Math.floor(spalten / 2);
  plan[reihen - 1][tuer - 1] = plan[reihen - 1][tuer] = 'H';
  return {
    key: '', name: '', adresse: '', code: 'F2Y', stich: 'Wohnhausbrand, Personen vermisst',
    info: ['Rauch aus Fenster', 'Rauchmelder ausgelöst', 'Nachbar meldet Hilferufe'],
    lage: 'Lagemeldung: Brand {brandraum}. Vermisst: {vermisste}.', wach: 'Aus dem Gebäude sind Hilferufe zu hören.',
    nbName: 'Nachbarin', nb: 'Vorhin brannte drinnen noch Licht, da ist bestimmt jemand zu Hause!', nbKatze: 'Und die Katze {name} ist auch noch im Haus!', katzeName: '',
    zugang: 'über die Haustür', geschoss: '', zaeh: false,
    plan, raum: plan.map(reihe => reihe.map(zeichen => zeichen === '.' ? 'r1' : '')), belag: plan.map(reihe => reihe.map(() => '')),
    raeume: [{ id: 'r1', name: 'Wohnzimmer', in: 'im Wohnzimmer', zu: 'zum Wohnzimmer', boden: 'holz', flur: false, katze: true }],
    moebel: [], tueren: {}, schloss: { l: 0, m: 1, s: 2 }, fensterOffen: [], nummern: [],
    feuer: [], personen: [{ k: 'adult', look: '', n: 'Bewohner', wach: 50, flieht: false, schwer: false, at: [] }], tiere: [],
    strasseAuto: true, strasse: { truck: 5, start: [], vert: [], plane: [], schlauchtrupp: [], luefter: [] }
  }
}
function neuerRaum(vorlage) {
  let nr = 1;
  while (raumMit('r' + nr)) nr++;
  let zahl = L.raeume.length + 1;
  while (L.raeume.some(raum => raum.name === 'Raum ' + zahl)) zahl++;
  const raum = { id: 'r' + nr, name: 'Raum ' + zahl, in: 'in Raum ' + zahl, zu: 'zu Raum ' + zahl, boden: vorlage ? vorlage.boden : 'holz', flur: false, katze: true };
  L.raeume.push(raum);
  return raum
}
// Zusammenhängende Felder ab einem Feld, solange passt(x, y) gilt
function flaeche(x, y, passt, besucht = new Set()) {
  const felder = [[x, y]];
  besucht.add(schluessel(x, y));
  for (const [fx, fy] of felder)
    for (const [nx, ny] of nachbarn(fx, fy))
      if (!besucht.has(schluessel(nx, ny)) && istBoden(nx, ny) && passt(nx, ny)) {
        besucht.add(schluessel(nx, ny));
        felder.push([nx, ny])
      }
  return felder
}
// Bringt Räume, Fenster und Türen nach einer Änderung am Grundriss in Ordnung.
// teilen: Räume, die jetzt durch Wände zerfallen, bekommen je Teil einen eigenen Raum (erst am Ende eines Strichs)
function ordnen(teilen) {
  L.plan.forEach((reihe, y) => reihe.forEach((zeichen, x) => {
    if (zeichen !== '.') {
      L.raum[y][x] = L.belag[y][x] = ''
    }
    if (zeichen === 'A' || zeichen === 'B') reihe[x] = fensterLage(x, y)
  }));
  // Neue Bodenfelder gehören zum Nachbarraum, ohne Nachbarn zu einem neuen Raum
  for (let offen = true; offen;) {
    offen = false;
    L.plan.forEach((reihe, y) => reihe.forEach((zeichen, x) => {
      if (zeichen !== '.' || L.raum[y][x]) return;
      const nachbar = nachbarn(x, y).find(([nx, ny]) => istBoden(nx, ny) && L.raum[ny][nx]);
      if (nachbar) {
        L.raum[y][x] = L.raum[nachbar[1]][nachbar[0]];
        offen = true
      }
    }))
  }
  L.plan.forEach((reihe, y) => reihe.forEach((zeichen, x) => {
    if (zeichen === '.' && !L.raum[y][x]) {
      const raum = neuerRaum();
      flaeche(x, y, (nx, ny) => !L.raum[ny][nx]).forEach(([nx, ny]) => L.raum[ny][nx] = raum.id)
    }
  }));
  if (teilen) {
    const besucht = new Set(), teile = {};
    L.plan.forEach((reihe, y) => reihe.forEach((zeichen, x) => {
      if (zeichen !== '.' || besucht.has(schluessel(x, y))) return;
      const id = L.raum[y][x];
      (teile[id] = teile[id] || []).push(flaeche(x, y, (nx, ny) => L.raum[ny][nx] === id, besucht))
    }));
    for (const id in teile) {
      teile[id].sort((a, b) => b.length - a.length).slice(1).forEach(felder => {
        const raum = neuerRaum(raumMit(id));
        felder.forEach(([x, y]) => L.raum[y][x] = raum.id)
      })
    }
    const benutzt = new Set(L.raum.flat());
    L.raeume = L.raeume.filter(raum => benutzt.has(raum.id))
  }
  for (const stelle in L.tueren) if (zeichenAn(...ort(stelle)) !== 'o') delete L.tueren[stelle];
  L.fensterOffen = L.fensterOffen.filter(([x, y]) => 'AB'.includes(zeichenAn(x, y)));
  L.nummern = L.nummern.filter(([x, y]) => istBoden(x, y));
  if (L.strasseAuto) strasseAnordnen()
}
// Fenster in waagerechten Wänden sind A, in senkrechten B
function fensterLage(x, y) {
  if (y === 0 || y === hoehe() - 1) return 'A';
  if (x === 0 || x === breite() - 1) return 'B';
  return (istBoden(x, y - 1) || istBoden(x, y + 1)) && istWandartig(x - 1, y) && istWandartig(x + 1, y) ? 'A' : 'B'
}
const fensterInnen = (x, y) => (fensterLage(x, y) === 'A' ? [[x, y + 1], [x, y - 1]] : [[x - 1, y], [x + 1, y]]).find(([ix, iy]) => istBoden(ix, iy)),
  tuerDaten = (x, y) => L.tueren[schluessel(x, y)] || { art: 'holz', start: 'zufall', keil: false },
  istSenkrechteTuer = (x, y) => istWandartig(x, y - 1) && istWandartig(x, y + 1),
  tuerSeiten = (x, y) => istSenkrechteTuer(x, y) ? [[x - 1, y], [x + 1, y]] : [[x, y - 1], [x, y + 1]];

// Setzt ein Zeichen in den Grundriss, soweit es dort erlaubt ist
function planSetzen(x, y, zeichen) {
  if (zeichenAn(x, y) == null) return;
  const unten = y === hoehe() - 1,
    ecke = (x === 0 || x === breite() - 1) && (y === 0 || unten);
  if (ecke) zeichen = 'W';
  if (zeichen === 'o' && unten) zeichen = 'H';
  if ('HR'.includes(zeichen) && !unten) return status('Haustür und Rolltor gehören in die unterste Wand, dort ist die Straße.');
  if (zeichen === 'o' && istRand(x, y)) return status('Ins Haus geht es nur von unten, dort ist die Straße.');
  if (zeichen === '.' && istRand(x, y)) zeichen = 'W';
  L.plan[y][x] = zeichen
}

/* ---------- Straße ---------- */
const eingaenge = () => L.plan[hoehe() - 1].map((zeichen, x) => 'HR'.includes(zeichen) ? x : -1).filter(x => x >= 0);
// Ordnet Fahrzeug, Trupps und Lüfter passend zum Haupteingang an: erst der günstigste gültige Platz
function strasseAnordnen() {
  const reihe = hoehe(), alle = eingaenge(),
    haupt = alle.filter(x => L.plan[reihe - 1][x] === 'H')[0] ?? alle[0];
  const fest = (start, truck, luefter, paar) => L.strasse = {
    truck, start: [[start, reihe], [start, reihe + 1]], vert: [start, reihe],
    luefter, schlauchtrupp: paar > start ? [[paar, reihe], [paar + 1, reihe]] : [[paar + 1, reihe], [paar, reihe]],
    plane: [[paar, reihe + 1], [paar + 1, reihe + 1]]
  };
  if (haupt == null) return fest(6, 5, [7, reihe + 1], 8);
  const gruppe = [haupt];
  while (alle.includes(gruppe[gruppe.length - 1] + 1)) gruppe.push(gruppe[gruppe.length - 1] + 1);
  let bester = null;
  for (const start of gruppe)
    for (const luefter of [[start + 1, reihe + 1], [start - 1, reihe + 1], [start - 1, reihe], [start + 1, reihe]])
      for (let paar = 1; paar < breite() - 1; paar++) {
        const spalten = [start, luefter[0], paar, paar + 1],
          truck = Math.min(5, Math.min(...spalten, ...alle) - 1);
        if (truck < 1 || Math.max(...spalten) >= breite()) continue;
        if (!gruppe.some(x => Math.abs(x - luefter[0]) + luefter[1] - reihe + 1 <= 2)) continue;
        if ([paar, paar + 1].some(x => alle.includes(x) || x === start || x === luefter[0])) continue;
        const kosten = (5 - truck) * 3 + Math.min(Math.abs(paar - start), Math.abs(paar + 1 - start)) + (luefter[1] === reihe ? .5 : 0) + (start - gruppe[0]) * 2;
        if (!bester || kosten < bester.kosten) bester = { kosten, wert: [start, truck, luefter, paar] }
      }
  fest(...(bester ? bester.wert : [haupt, Math.max(0, Math.min(5, haupt - 1)), [haupt, reihe + 1], Math.min(haupt + 1, breite() - 2)]))
}

/* ---------- Größe ändern ---------- */
// Fügt am Rand eine Reihe oder Spalte ein (dazu = 1) oder nimmt eine weg (dazu = -1)
function groesseAendern(seite, dazu) {
  const quer = seite === 'links' || seite === 'rechts',
    laenge = quer ? breite() : hoehe();
  if (laenge + dazu < (quer ? MIN_BREITE : MIN_HOEHE) || laenge + dazu > (quer ? MAX_BREITE : MAX_HOEHE))
    return status(`Erlaubt sind ${MIN_BREITE}–${MAX_BREITE} Felder Breite und ${MIN_HOEHE}–${MAX_HOEHE} Felder Höhe.`);
  aendern(() => {
    const vorn = seite === 'links' || seite === 'oben',
      quelle = vorn ? 1 : laenge - 2,
      stelle = dazu > 0 && !vorn ? quelle + 1 : quelle;
    for (const name of ['plan', 'raum', 'belag']) {
      const wert = zeichen => name === 'plan' && zeichen !== '.' ? 'W' : zeichen;
      if (quer) L[name].forEach(reihe => dazu > 0 ? reihe.splice(stelle, 0, wert(reihe[quelle])) : reihe.splice(stelle, 1));
      else if (dazu > 0) L[name].splice(stelle, 0, L[name][quelle].map(wert));
      else L[name].splice(stelle, 1)
    }
    const neu = ([x, y]) => {
      const lage = quer ? x : y;
      if (dazu < 0 && lage === stelle) return null;
      const versatz = lage >= stelle ? dazu : 0;
      return quer ? [x + versatz, y] : [x, y + versatz]
    };
    const alle = liste => liste.map(neu).filter(Boolean);
    L.moebel = L.moebel.map(([art, x, y]) => {
      const felder = dazu < 0 && moebelFelder([art, x, y]).some(feld => !neu(feld)) ? null : neu([x, y]);
      return felder && [art, ...felder]
    }).filter(Boolean);
    L.tueren = Object.fromEntries(Object.entries(L.tueren).map(([stelleTuer, daten]) => [neu(ort(stelleTuer)), daten]).filter(([wo]) => wo).map(([wo, daten]) => [schluessel(...wo), daten]));
    L.fensterOffen = alle(L.fensterOffen);
    L.nummern = L.nummern.map(([x, y, text]) => neu([x, y]) && [...neu([x, y]), text]).filter(Boolean);
    L.feuer.forEach(herd => herd.felder = alle(herd.felder));
    L.personen.forEach(person => person.at = alle(person.at));
    // Auf der Straße verschwindet nichts, es rückt nur mit
    const mit = wo => neu(wo) || wo, s = L.strasse;
    L.strasse = { truck: Math.min(s.truck + (seite === 'links' ? dazu : 0), breite() - 2), start: s.start.map(mit), vert: mit(s.vert), plane: s.plane.map(mit), schlauchtrupp: s.schlauchtrupp.map(mit), luefter: mit(s.luefter) }
  })
}

/* ---------- Level-Datei schreiben ---------- */
const jsText = text => "'" + String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s*\n\s*/g, ' ') + "'",
  jsOrte = liste => '[' + liste.map(([x, y]) => `[${x}, ${y}]`).join(', ') + ']',
  jsVorlage = text => text.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${').replace(/\s*\n\s*/g, ' '),
  inAnfuehrung = text => /^„/.test(text.trim()) ? text.trim() : `„${text.trim()}“`;

// Raumschlüssel und Buchstaben für die Datei
function raumListe() {
  const vergeben = new Set(), buchstaben = [...'abcdefghijklmnopqrstuvwxyzCDEFGIJKLMNOPQSTUVXYZ'];
  return L.raeume.filter(raum => L.raum.some(reihe => reihe.includes(raum.id))).map((raum, nr) => {
    const basis = raum.key || slug(raum.name) || 'raum';
    let key = basis;
    for (let zahl = 2; vergeben.has(key); zahl++) key = basis + zahl;
    vergeben.add(key);
    return { ...raum, key, buchstabe: buchstaben[nr] }
  })
}
// Bodenausnahmen als möglichst große Rechtecke
function belagRechtecke() {
  const erledigt = new Set(), rechtecke = [],
    art = (x, y) => istBoden(x, y) && !erledigt.has(schluessel(x, y)) && L.belag[y][x] !== raumAn(x, y).boden ? L.belag[y][x] : '';
  for (let y = 0; y < hoehe(); y++)
    for (let x = 0; x < breite(); x++) {
      const belag = art(x, y);
      if (!belag) continue;
      let x1 = x, y1 = y;
      while (art(x1 + 1, y) === belag) x1++;
      const reihePasst = reihe => reihe < hoehe() && Array.from({ length: x1 - x + 1 }, (_, i) => art(x + i, reihe)).every(wert => wert === belag);
      while (reihePasst(y1 + 1)) y1++;
      for (let ry = y; ry <= y1; ry++) for (let rx = x; rx <= x1; rx++) erledigt.add(schluessel(rx, ry));
      rechtecke.push([x, y, x1, y1, belag])
    }
  return rechtecke
}
// Wahrscheinlichkeiten auf zusammen genau 1 umrechnen
function feuerAnteile() {
  const summe = L.feuer.reduce((zwischen, herd) => zwischen + herd.gewicht, 0) || 1,
    anteile = L.feuer.map(herd => Math.round(1000 * herd.gewicht / summe));
  if (anteile.length) anteile[anteile.indexOf(Math.max(...anteile))] += 1000 - anteile.reduce((a, b) => a + b, 0);
  return anteile.map(anteil => anteil / 1000)
}
// Liefert die Level-Datei. malbar = true lässt weg, was das Spiel (noch) nicht zeichnen könnte.
function levelText(key, malbar) {
  const raeume = raumListe(),
    zeichenZu = Object.fromEntries(raeume.map(raum => [raum.id, raum.buchstabe])),
    keyZu = Object.fromEntries(raeume.map(raum => [raum.id, raum.key])),
    plan = L.plan.map((reihe, y) => reihe.map((zeichen, x) => malbar && 'AB'.includes(zeichen) && !fensterInnen(x, y) ? 'W' : zeichen).join('')),
    moebel = L.moebel.filter((eintrag, nr) => !malbar || moebelPasst(eintrag, nr)),
    tueren = Object.entries(L.tueren).map(([stelle, daten]) => ({ ort: ort(stelle), ...daten })),
    mitArt = art => tueren.filter(tuer => tuer.art === art).map(tuer => tuer.ort),
    abschliessbar = tueren.filter(tuer => tuer.start === 'schloss' && tuer.art !== 'brandschutz').map(tuer => tuer.ort),
    keile = tueren.filter(tuer => tuer.keil && tuer.art === 'brandschutz').map(tuer => tuer.ort),
    zu = tueren.filter(tuer => tuer.start === 'zu' && tuer.art !== 'brandschutz').map(tuer => tuer.ort),
    anteile = feuerAnteile(),
    s = L.strasse,
    zeilen = [];
  const feld = (name, wert) => zeilen.push(`  ${name}: ${wert}`),
    liste = (name, eintraege) => feld(name, eintraege.length ? `[\n    ${eintraege.join(',\n    ')}\n  ]` : '[]'),
    wennDa = (name, orte) => orte.length && feld(name, jsOrte(orte));

  feld('key', jsText(key));
  feld('name', jsText(L.name || 'Neuer Einsatz'));
  feld('adresse', jsText(L.adresse || 'Musterstraße 1'));
  feld('stich', jsText(`${L.code || 'F2Y'} – ${L.stich}`));
  feld('info', '[' + (L.info.length ? L.info : ['Rauchentwicklung']).map(jsText).join(', ') + ']');
  liste('plan', plan.map(reihe => JSON.stringify(reihe)));
  liste('raum', L.raum.map(reihe => JSON.stringify(reihe.map(id => zeichenZu[id] || ' ').join(''))));
  feld('rooms', `{\n    ${raeume.map(raum => `${raum.buchstabe}: [${[raum.key, raum.name, raum.in, raum.zu, raum.boden].map(jsText).join(', ')}]`).join(',\n    ')}\n  }`);
  liste('boden', belagRechtecke().map(([x0, y0, x1, y1, belag]) => `[${x0}, ${y0}, ${x1}, ${y1}, ${jsText(belag)}]`));
  feld('flure', '[' + raeume.filter(raum => raum.flur).map(raum => jsText(raum.key)).join(', ') + ']');
  wennDa('zu', zu);
  wennDa('wohnungstuer', mitArt('wohnung'));
  wennDa('massivtuer', mitArt('massiv'));
  wennDa('brandschutz', mitArt('brandschutz'));
  if (abschliessbar.length) feld('abgeschlossen', `{ tueren: ${jsOrte(abschliessbar)}, l: ${L.schloss.l}, m: ${L.schloss.m}, s: ${L.schloss.s} }`);
  wennDa('keil', keile);
  wennDa('fensterOffen', L.fensterOffen);
  if (L.nummern.length) {
    feld('tuerNummern', 'true');
    feld('nummern', '[' + L.nummern.map(([x, y, text]) => `[${x}, ${y}, ${jsText(text)}]`).join(', ') + ']')
  }
  liste('moebel', moebel.map(([art, x, y]) => `[${jsText(art)}, ${x}, ${y}]`));
  feld('truck', s.truck);
  feld('luefter', `[${s.luefter.join(', ')}]`);
  feld('plane', jsOrte(s.plane));
  feld('schlauchtrupp', jsOrte(s.schlauchtrupp));
  feld('vert', `[${s.vert.join(', ')}]`);
  feld('start', jsOrte(s.start));
  liste('feuer', L.feuer.map((herd, nr) => ({ herd, anteil: anteile[nr], raum: herd.felder.length && keyZu[(L.raum[herd.felder[0][1]] || [])[herd.felder[0][0]]] })).filter(({ raum }) => raum)
    .map(({ herd, anteil, raum }) => `[${jsText(raum)}, ${jsOrte(herd.felder)}, ${anteil}${herd.nichtLeicht ? ", 'm'" : ''}]`));
  liste('personen', L.personen.map(person => {
    const angaben = [`k: ${jsText(person.k)}`, `n: ${jsText(person.n || PERSON_ART[person.k])}`];
    if (person.k !== 'child') {
      if (person.look) angaben.push(`look: ${jsText(person.look)}`);
      angaben.push(`at: ${jsOrte(person.at)}`, `wach: ${person.wach / 100}`);
      if (person.flieht) angaben.push('flieht: true');
      if (person.versteck) angaben.push(`versteck: [${person.versteck.map(jsText).join(', ')}]`)
    }
    if (person.schwer) angaben.push('schwer: true');
    return `{ ${angaben.join(', ')} }`
  }));
  const lage = jsVorlage(L.lage)
      .replace(/\{brandraum\}/g, '${RAUM_NAME_IN[einsatz.fireRoom]}').replace(/\{anzahl\}/g, '${einsatz.persons.length}')
      .replace(/\{vermisste\}/g, "${einsatz.persons.map(person => person.n).join(', ').replace(/, ([^,]*)$$/, ' und $$1')}"),
    wach = L.wach.trim() ? "${wach ? " + jsText(' ' + L.wach.trim()) + " : ''}" : '';
  feld('lage', `(einsatz, wach) => \`${lage}${wach}\``);
  if (L.zugang) feld('zugang', jsText(L.zugang));
  if (L.geschoss) feld('geschoss', jsText(L.geschoss));
  if (L.zaeh) feld('zaeh', 'true');
  feld('nbName', jsText(L.nbName || 'Nachbarin'));
  feld('nb', jsText(inAnfuehrung(L.nb)));
  feld('katze', '[' + raeume.filter(raum => raum.katze).map(raum => jsText(raum.key)).join(', ') + ']');
  if (L.katzeName) feld('katzeName', jsText(L.katzeName));
  if (L.nbKatze.trim()) feld('nbKatze', `name => \`${jsVorlage(L.nbKatze.trim()).replace(/\{name\}/g, '${name}')}\``);
  const tiere = L.tiere.filter(tier => L.moebel.some(([art]) => art === tier.moebel));
  if (tiere.length) liste('tiere', tiere.map(tier => `{ art: ${jsText(tier.art)}, name: ${jsText(tier.name)}, moebel: ${jsText(tier.moebel)} }`));
  // Nur für den Level-Editor, das Spiel beachtet es nicht
  feld('editor', `{ lage: ${jsText(L.lage)}, wach: ${jsText(L.wach)}, strasseAuto: ${L.strasseAuto} }`);

  return `/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/${key}.js
   ---------------------------------------------------------------------
   Einsatz „${(L.name || 'Neuer Einsatz').replace(/\*\//g, '')}“, gebaut mit dem Level-Editor.
   Feldbeschreibung siehe Kopf von einsaetze/efh.js.
   ===================================================================== */
LEVELS.${key} = {
${zeilen.join(',\n')}
};
`
}

/* ---------- Level-Datei lesen ---------- */
function vonLevel(level) {
  const neu = neuesLevel(12, 12),
    [code, ...rest] = level.stich.split(' – '),
    editor = level.editor || {};
  Object.assign(neu, {
    key: level.key, name: level.name, adresse: level.adresse || '', code, stich: rest.join(' – '), info: level.info, nbName: level.nbName || 'Nachbarin',
    nb: level.nb.replace(/^„([\s\S]*)“$/, '$1'), nbKatze: level.nbKatze, katzeName: level.katzeName || '', zugang: level.zugang || 'über die Haustür', geschoss: level.geschoss || '', zaeh: !!level.zaeh,
    plan: level.plan.map(reihe => [...reihe].map(zeichen => 'WABHR.'.includes(zeichen) ? zeichen : 'o')),
    belag: level.plan.map(reihe => [...reihe].map(() => '')),
    raum: level.raum.map(reihe => [...reihe].map(zeichen => level.rooms[zeichen] ? 'r_' + level.rooms[zeichen][0] : '')),
    raeume: Object.values(level.rooms).map(([key, name, textIn, textZu, boden]) => ({ id: 'r_' + key, key, name, in: textIn, zu: textZu, boden, flur: (level.flure || []).includes(key), katze: level.katze.includes(key) })),
    moebel: level.moebel.map(moebel => moebel.slice(0, 3)), fensterOffen: level.fensterOffen || [], nummern: level.nummern || [], tiere: level.tiere || [],
    strasseAuto: !!editor.strasseAuto,
    strasse: { truck: level.truck, start: level.start, vert: level.vert || level.start[0], plane: level.plane, schlauchtrupp: level.schlauchtrupp || [], luefter: level.luefter },
    feuer: level.feuer.map(([, felder, anteil, stufe]) => ({ felder, gewicht: Math.round(anteil * 1000) / 10, nichtLeicht: stufe === 'm' }))
  });
  if (editor.lage != null) neu.lage = editor.lage;
  if (editor.wach != null) neu.wach = editor.wach;
  for (const [x0, y0, x1, y1, belag] of level.boden || [])
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((neu.plan[y] || [])[x] === '.') neu.belag[y][x] = belag;
  const tuer = ([x, y]) => neu.tueren[schluessel(x, y)] = neu.tueren[schluessel(x, y)] || { art: 'holz', start: 'zufall', keil: false };
  (level.zu || []).forEach(wo => tuer(wo).start = 'zu');
  (level.wohnungstuer || []).forEach(wo => tuer(wo).art = 'wohnung');
  (level.massivtuer || []).forEach(wo => tuer(wo).art = 'massiv');
  (level.brandschutz || []).forEach(wo => tuer(wo).art = 'brandschutz');
  (level.keil || []).forEach(wo => tuer(wo).keil = true);
  if (level.abgeschlossen) {
    level.abgeschlossen.tueren.forEach(wo => tuer(wo).start = 'schloss');
    neu.schloss = { l: level.abgeschlossen.l, m: level.abgeschlossen.m, s: level.abgeschlossen.s }
  }
  const person = daten => ({ k: 'adult', look: '', n: { senior: 'ältere Person', child: 'Kind' }[daten.k] || 'Bewohner', flieht: false, schwer: false, at: [], ...daten, wach: Math.round(100 * (daten.wach ?? .5)) });
  neu.personen = level.personen ? level.personen.map(person) : [
    person({ n: 'Bewohner', at: level.leute }), person({ k: 'child', n: 'Kind' }), person({ k: 'senior', n: 'ältere Person', at: level.leute, wach: 0, schwer: true })
  ];
  return JSON.parse(JSON.stringify(neu))
}

/* ---------- Sofortprüfung ---------- */
// Findet beim Bauen laufend alles, womit das Spiel nicht zurechtkäme; die große Prüfung macht PRUEFE im Spiel
function sofortPruefen() {
  const liste = [], fehler = (text, felder = []) => liste.push({ art: 'fehler', text, felder }),
    hinweis = (text, felder = []) => liste.push({ art: 'hinweis', text, felder });
  if (!eingaenge().length) fehler('Es gibt noch keine Haustür und kein Rolltor.');
  L.plan.forEach((reihe, y) => reihe.forEach((zeichen, x) => {
    if (zeichen === 'o' && (!tuerSeiten(x, y).every(([sx, sy]) => istBoden(sx, sy)) || !istSenkrechteTuer(x, y) && !(istWandartig(x - 1, y) && istWandartig(x + 1, y)))) fehler('Eine Tür steht nicht richtig zwischen zwei Wänden.', [[x, y]]);
    if ('HR'.includes(zeichen) && !istBoden(x, y - 1)) fehler('Hinter dem Eingang ist eine Wand.', [[x, y]]);
    if ('oHR'.includes(zeichen) && nachbarn(x, y).some(([nx, ny]) => tuerSeiten(x, y).some(seite => gleich(seite, [nx, ny])) && festesMoebelAn(nx, ny) >= 0)) fehler('Ein Möbel versperrt eine Tür.', [[x, y]]);
    if ('AB'.includes(zeichen) && !fensterInnen(x, y)) fehler('Hinter einem Fenster ist kein Raum.', [[x, y]])
  }));
  L.moebel.forEach((moebel, nr) => {
    if (!moebelPasst(moebel, nr)) fehler(`${KATALOG.moebel[moebel[0]].n} steht in der Wand, in einem anderen Möbel oder in zwei Räumen.`, moebelFelder(moebel).filter(([x, y]) => zeichenAn(x, y) != null))
  });
  if (L.raeume.length > 46) fehler('Zu viele Räume.');
  if (!L.feuer.length) fehler('Es gibt noch keinen Brandherd (Reiter Einsatz).');
  L.feuer.forEach((herd, nr) => {
    if (!herd.felder.length) fehler(`Brandherd ${nr + 1} hat noch kein Feld.`);
    else if (herd.felder.some(([x, y]) => !istBoden(x, y))) fehler(`Brandherd ${nr + 1} liegt in einer Wand.`, herd.felder);
    else if (new Set(herd.felder.map(([x, y]) => L.raum[y][x])).size > 1) fehler(`Brandherd ${nr + 1} liegt in zwei Räumen.`, herd.felder);
    if (!(herd.gewicht > 0)) fehler(`Brandherd ${nr + 1} braucht eine Häufigkeit über 0.`)
  });
  if (L.feuer.length && L.feuer.every(herd => herd.nichtLeicht)) fehler('Mindestens ein Brandherd muss auch auf Leicht vorkommen.');
  const brandraeume = [...new Set(L.feuer.filter(herd => herd.felder.length).map(herd => (L.raum[herd.felder[0][1]] || [])[herd.felder[0][0]]).filter(Boolean))];
  if (L.feuer.length && brandraeume.length < 2) hinweis('Es brennt immer im selben Raum. Mit Brandherden in mehreren Räumen bleibt der Einsatz spannend.');
  if (!L.personen.some(person => !person.schwer && person.k !== 'child')) fehler('Es braucht mindestens eine erwachsene Person, die auf jeder Schwierigkeit dabei ist.');
  L.personen.forEach(person => {
    if (person.k === 'child') {
      const verstecke = L.moebel.filter(([art]) => KATALOG.moebel[art].versteck).map(([, x, y]) => (L.raum[y] || [])[x]);
      if (new Set(verstecke).size < 2) fehler('Das Kind braucht Verstecke in mindestens zwei Räumen: Bett, Doppelbett, Kleiderschrank, Badewanne oder Dusche.');
      return
    }
    if (person.versteck && !L.moebel.some(([art]) => person.versteck.includes(art))) fehler(`${person.n}: Das Versteck steht nicht mehr im Haus.`);
    const falsch = person.at.filter(([x, y]) => !istBoden(x, y) || festesMoebelAn(x, y) >= 0);
    if (falsch.length) fehler(`${person.n}: Ein Platz liegt in einer Wand oder auf einem Möbel.`, falsch);
    if (!person.at.length) return person.versteck || fehler(`${person.n || 'Person'} hat noch keinen Platz im Haus.`);
    brandraeume.forEach(id => {
      if (person.at.every(([x, y]) => (L.raum[y] || [])[x] === id)) hinweis(`${person.n}: Wenn es ${raumMit(id).in} brennt, fehlt diese Person im Einsatz. Mit einem Platz in einem anderen Raum ist sie immer dabei.`)
    })
  });
  // Bei jedem Brandraum muss jemand zu retten sein
  brandraeume.forEach(id => {
    const feste = L.personen.filter(person => person.k !== 'child' && !person.schwer && person.at.length);
    if (feste.length && feste.every(person => person.at.every(([x, y]) => (L.raum[y] || [])[x] === id))) fehler(`Wenn es ${raumMit(id).in} brennt, ist niemand zu retten. Setze einen Platz in einen anderen Raum.`)
  });
  const s = L.strasse, unter = eingaenge(), plaetze = [...s.start, ...s.schlauchtrupp, ...s.plane, s.luefter],
    aufStrasse = ([x, y]) => y >= hoehe() && y < hoehe() + 2 && x > s.truck && x < breite();
  if (unter.length && Math.min(...unter) < 3) hinweis('Der Eingang liegt sehr weit links, dort steht das Löschfahrzeug.');
  if (!plaetze.every(aufStrasse) || !aufStrasse(s.vert)) fehler('Auf der Straße liegt etwas unter dem Fahrzeug oder außerhalb.', plaetze.filter(wo => !aufStrasse(wo)));
  if (unter.some(x => x <= s.truck)) fehler('Das Löschfahrzeug versperrt einen Eingang.', unter.filter(x => x <= s.truck).map(x => [x, hoehe() - 1]));
  if (s.schlauchtrupp.some(([x, y]) => y === hoehe() && unter.includes(x))) fehler('Der Schlauchtrupp steht direkt vor einem Eingang.', s.schlauchtrupp);
  if ([...s.start, ...s.schlauchtrupp, s.luefter, s.vert].some(wo => s.plane.some(feld => gleich(feld, wo)))) fehler('Auf der Plane des Sicherheitstrupps liegt noch etwas anderes.', s.plane);
  if (unter.length && !unter.some(x => Math.abs(x - s.luefter[0]) + Math.abs(hoehe() - 1 - s.luefter[1]) <= 2)) fehler('Der Lüfter steht zu weit vom Eingang weg (höchstens 2 Felder).', [s.luefter]);
  if (!L.name.trim()) hinweis('Der Einsatz hat noch keinen Namen (Reiter Texte).');
  if (!L.adresse.trim()) hinweis('Die Adresse fehlt noch (Reiter Texte).');
  L.tiere.forEach(tier => { if (!tier.name.trim()) fehler('Ein Tier hat noch keinen Namen.') });
  return liste
}

/* ---------- Ändern, Rückgängig, Zwischenstand ---------- */
// Führt eine Änderung aus und merkt sich den Stand davor. leiste: Seitenleisten neu aufbauen (bei Texteingaben nicht)
function aendern(tun, { leiste = true, plan = false } = {}) {
  const vorher = JSON.stringify(L);
  tun();
  ordnen(plan);
  merken(vorher);
  allesZeigen(leiste)
}
function merken(vorher) {
  if (vorher === JSON.stringify(L)) return;
  VERLAUF.push(vorher);
  if (VERLAUF.length > 200) VERLAUF.shift();
  WEITER = [];
  PRUEFUNG = [];
  MELDUNG_FELDER = [];
  zwischenstand()
}
function zwischenstand() {
  try { localStorage.setItem(SPEICHER, JSON.stringify({ level: L, gespeichert: GESPEICHERT })) } catch (fehler) { status('Der Zwischenstand passt nicht in den Browser-Speicher. Bitte speichern.') }
}
function schritt(von, nach) {
  if (!von.length || STRICH) return;
  nach.push(JSON.stringify(L));
  L = JSON.parse(von.pop());
  AUSWAHL = null;
  PRUEFUNG = [];
  MELDUNG_FELDER = [];
  zwischenstand();
  allesZeigen()
}
function levelOeffnen(level, gespeichert) {
  L = level;
  VERLAUF = [];
  WEITER = [];
  PRUEFUNG = [];
  MELDUNG_FELDER = [];
  AUSWAHL = null;
  EINSATZ = { typ: 'feuer', nr: 0 };
  if (L.strasseAuto) strasseAnordnen();
  GESPEICHERT = gespeichert ? JSON.stringify(L) : '';
  zwischenstand();
  allesZeigen()
}

/* ---------- Zeichnen ---------- */
function status(text, gut) {
  $('status').textContent = text || '';
  $('status').className = gut ? 'gut' : ''
}
function allesZeigen(leiste = true) {
  bildErneuern();
  if (leiste) {
    linksZeigen();
    rechtsZeigen()
  }
  meldungenZeigen();
  kopfZeigen()
}
function kopfZeigen() {
  $('bZurueck').disabled = !VERLAUF.length;
  $('bVor').disabled = !WEITER.length;
  $('levelName').textContent = (L.name || 'Neues Level') + (JSON.stringify(L) === GESPEICHERT ? '' : ' · nicht gespeichert')
}
function bildErneuern() {
  try { BILD = SPIEL.bild(levelText(ENTWURF, true)) } catch (fehler) {
    console.error(fehler);
    status('Das Haus lässt sich gerade nicht zeichnen: ' + fehler.message)
  }
  zeichnen()
}
function zeichnen() {
  if (!BILD) return;
  const leinwand = $('plan'), rahmen = $('mitte').getBoundingClientRect(),
    spalten = breite(), reihen = hoehe() + 2;
  ZOOM = Math.max(1, Math.floor(Math.min((rahmen.width - 24) / (spalten * KACHEL), (rahmen.height - 24) / (reihen * KACHEL)) * 4) / 4);
  const feld = KACHEL * ZOOM;
  leinwand.width = spalten * feld;
  leinwand.height = reihen * feld;
  const k = leinwand.getContext('2d');
  k.imageSmoothingEnabled = false;
  k.drawImage(BILD, 0, 0, leinwand.width, leinwand.height);
  k.textAlign = 'center';
  k.textBaseline = 'middle';

  const fuellen = (x, y, farbe) => {
      k.fillStyle = farbe;
      k.fillRect(x * feld, y * feld, feld, feld)
    },
    rahmenUm = (x, y, farbe, w = 1, h = 1, dick = 2) => {
      k.strokeStyle = farbe;
      k.lineWidth = dick;
      k.strokeRect(x * feld + dick / 2, y * feld + dick / 2, w * feld - dick, h * feld - dick)
    },
    schild = (x, y, text, farbe = '#ffd800', schrift = '#0e0a18') => {
      k.font = '600 12px system-ui';
      const breit = k.measureText(text).width + 8;
      k.fillStyle = farbe;
      k.fillRect((x + .5) * feld - breit / 2, (y + .5) * feld - 8, breit, 16);
      k.fillStyle = schrift;
      k.fillText(text, (x + .5) * feld, (y + .5) * feld + 1)
    },
    grafik = (bild, x, y, w = 1, h = 1) => k.drawImage(bild, x * feld, y * feld, w * feld, h * feld);

  // Möbel, die nicht passen, hat das Spiel weggelassen: rot zeigen
  L.moebel.forEach((moebel, nr) => {
    if (moebelPasst(moebel, nr)) return;
    const [art, x, y] = moebel, { w, h } = KATALOG.moebel[art];
    grafik(SPIEL.moebelBild(art), x, y, w, h);
    k.fillStyle = 'rgba(255,40,20,.45)';
    k.fillRect(x * feld, y * feld, w * feld, h * feld)
  });

  if (REITER === 'raeume') {
    L.raeume.forEach((raum, nr) => {
      let summeX = 0, summeY = 0, anzahl = 0;
      L.raum.forEach((reihe, y) => reihe.forEach((id, x) => {
        if (id !== raum.id) return;
        k.globalAlpha = AUSWAHL && AUSWAHL.typ === 'raum' && AUSWAHL.id === id ? .6 : .32;
        fuellen(x, y, FARBEN[nr % FARBEN.length]);
        k.globalAlpha = 1;
        summeX += x;
        summeY += y;
        anzahl++
      }));
      if (anzahl) schild(summeX / anzahl, summeY / anzahl, raum.name, '#0e0a18', '#fbf6ff')
    })
  }

  k.strokeStyle = 'rgba(14,10,24,.22)';
  k.lineWidth = 1;
  k.beginPath();
  for (let x = 1; x < spalten; x++) { k.moveTo(x * feld + .5, 0); k.lineTo(x * feld + .5, leinwand.height) }
  for (let y = 1; y < reihen; y++) { k.moveTo(0, y * feld + .5); k.lineTo(leinwand.width, y * feld + .5) }
  k.stroke();

  if (REITER === 'grundriss') for (const stelle in L.tueren) {
    const daten = L.tueren[stelle];
    if (daten.start === 'schloss' && daten.art !== 'brandschutz') schild(...ort(stelle), 'Schloss');
    else if (daten.keil && daten.art === 'brandschutz') schild(...ort(stelle), 'Keil');
    else if (daten.start === 'zu' || daten.art === 'brandschutz') schild(...ort(stelle), 'zu')
  }
  if (REITER === 'einsatz') {
    L.feuer.forEach((herd, nr) => herd.felder.forEach(([x, y]) => {
      const aktiv = EINSATZ.typ === 'feuer' && EINSATZ.nr === nr;
      k.globalAlpha = aktiv ? .65 : .4;
      fuellen(x, y, '#ff5a10');
      k.globalAlpha = 1;
      if (aktiv) rahmenUm(x, y, '#ffd800');
      schild(x, y, 'F' + (nr + 1), '#ff5a10', '#ffffff')
    }));
    L.personen.forEach((person, nr) => {
      const aktiv = EINSATZ.typ === 'person' && EINSATZ.nr === nr;
      if (EINSATZ.typ === 'person' && !aktiv) return;
      person.at.forEach(([x, y]) => {
        k.globalAlpha = aktiv ? 1 : .6;
        grafik(SPIEL.personBild(person.k, person.look), x, y);
        k.globalAlpha = 1;
        if (aktiv) rahmenUm(x, y, '#ffd800')
      })
    });
    const aktiv = EINSATZ.typ === 'person' && L.personen[EINSATZ.nr];
    if (aktiv && aktiv.k === 'child') L.moebel.forEach(([art, x, y]) => {
      const { w, h, versteck } = KATALOG.moebel[art];
      if (versteck) rahmenUm(x, y, '#ffd800', w, h, 3)
    })
  }
  if (REITER === 'strasse') {
    const s = L.strasse;
    s.start.forEach((wo, nr) => grafik(SPIEL.figur(nr ? 'tm' : 'tf'), ...wo));
    strassenTeile().forEach(({ wo, name }) => {
      rahmenUm(...wo, '#ffd800');
      if (name) schild(wo[0], wo[1] + .3, name)
    });
    k.fillStyle = '#ffd800';
    k.fillRect((s.truck + 1) * feld - 3, hoehe() * feld, 6, 2 * feld)
  }
  if (AUSWAHL && AUSWAHL.typ === 'moebel' && L.moebel[AUSWAHL.nr]) {
    const [art, x, y] = L.moebel[AUSWAHL.nr];
    rahmenUm(x, y, '#ffd800', KATALOG.moebel[art].w, KATALOG.moebel[art].h, 3)
  }
  if (AUSWAHL && (AUSWAHL.typ === 'tuer' || AUSWAHL.typ === 'fenster')) rahmenUm(AUSWAHL.x, AUSWAHL.y, '#ffd800', 1, 1, 3);
  MELDUNG_FELDER.forEach(([x, y]) => {
    fuellen(x, y, 'rgba(255,40,20,.35)');
    rahmenUm(x, y, '#ff2814', 1, 1, 3)
  });

  // Vorschau unter der Maus
  if (STRICH && STRICH.rechteck && MAUS) {
    const [x0, y0, x1, y1] = rechteckAus(STRICH.von, MAUS);
    rahmenUm(x0, y0, '#ffffff', x1 - x0 + 1, y1 - y0 + 1, 3)
  } else if (MAUS && REITER === 'moebel' && MOEBEL_ART && !STRICH) {
    const moebel = [MOEBEL_ART, ...MAUS], { w, h } = KATALOG.moebel[MOEBEL_ART];
    k.globalAlpha = .7;
    grafik(SPIEL.moebelBild(MOEBEL_ART), ...MAUS, w, h);
    k.globalAlpha = 1;
    rahmenUm(...MAUS, moebelPasst(moebel) ? '#7ae08a' : '#ff2814', w, h, 3)
  } else if (MAUS) rahmenUm(...MAUS, '#ffffff', 1, 1, 1)
}

/* ---------- Maus ---------- */
const rechteckAus = ([ax, ay], [bx, by]) => [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)];
function mausFeld(ereignis) {
  const rahmen = $('plan').getBoundingClientRect(),
    x = Math.floor((ereignis.clientX - rahmen.left) / (KACHEL * ZOOM)),
    y = Math.floor((ereignis.clientY - rahmen.top) / (KACHEL * ZOOM));
  return x >= 0 && y >= 0 && x < breite() && y < hoehe() + 2 ? [x, y] : null
}
// Alle Felder zwischen zwei Mauspositionen, damit schnelle Striche keine Lücken haben
function felderZwischen([ax, ay], [bx, by]) {
  const schritte = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), felder = [];
  for (let i = 1; i <= schritte; i++) {
    const neu = [Math.round(ax + (bx - ax) * i / schritte), Math.round(ay + (by - ay) * i / schritte)],
      alt = felder[felder.length - 1] || [ax, ay];
    // Schräge Schritte als Ecke malen, sonst wäre eine Wand nicht dicht
    if (neu[0] !== alt[0] && neu[1] !== alt[1]) felder.push([neu[0], alt[1]]);
    felder.push(neu)
  }
  return felder.length ? felder : [[bx, by]]
}
const strassenTeile = () => {
  const s = L.strasse;
  return [
    { wo: s.start[0], name: 'TF', setzen: wo => { s.start[0] = wo; s.vert = wo } },
    { wo: s.start[1], name: 'TM', setzen: wo => s.start[1] = wo },
    { wo: s.luefter, name: 'Lüfter', setzen: wo => s.luefter = wo },
    ...s.schlauchtrupp.map((wo, nr) => ({ wo, name: 'S' + (nr + 1), setzen: ziel => s.schlauchtrupp[nr] = ziel })),
    { wo: s.plane[0], name: 'Plane', setzen: ([x, y]) => s.plane = [[Math.min(x, breite() - 2), y], [Math.min(x, breite() - 2) + 1, y]] }
  ]
};

const MALEN = { wand: 'W', boden: '.', fenster: 'A', tuer: 'o', haustuer: 'H', rolltor: 'R' };

// Wendet das aktuelle Werkzeug auf ein Feld an (erste = Beginn des Strichs)
function werkzeugAn([x, y], rechts, erste) {
  if (REITER === 'grundriss') {
    if (WERKZEUG === 'nummer') {
      if (!erste) return;
      L.nummern = L.nummern.filter(([nx, ny]) => nx !== x || ny !== y);
      if (!rechts && istBoden(x, y)) {
        L.nummern.push([x, y, NUMMER.slice(0, 1)]);
        if (/^[1-8]$/.test(NUMMER)) NUMMER = String(+NUMMER + 1)
      }
      return
    }
    if (rechts) return planSetzen(x, y, '.');
    if (MALEN[WERKZEUG]) planSetzen(x, y, MALEN[WERKZEUG])
  }
  if (REITER === 'raeume' && istBoden(x, y)) {
    if (WERKZEUG === 'flaeche' && AUSWAHL && AUSWAHL.typ === 'raum' && !rechts) L.raum[y][x] = AUSWAHL.id;
    if (WERKZEUG === 'belag') L.belag[y][x] = rechts ? '' : BODEN_ART
  }
  if (REITER === 'einsatz' && erste && istBoden(x, y)) {
    const ziel = EINSATZ.typ === 'feuer' ? L.feuer[EINSATZ.nr] : L.personen[EINSATZ.nr];
    if (!ziel || ziel.k === 'child') return status(ziel ? 'Das Kind versteckt sich von selbst in einem der gelb umrandeten Möbel.' : 'Lege links zuerst einen Brandherd oder eine Person an.');
    const name = EINSATZ.typ === 'feuer' ? 'felder' : 'at', da = ziel[name].some(feld => gleich(feld, [x, y]));
    if (!da && !rechts && name === 'at' && festesMoebelAn(x, y) >= 0) return status('Dort steht ein Möbel. Personen brauchen ein freies Feld.');
    ziel[name] = ziel[name].filter(feld => !gleich(feld, [x, y]));
    if (!da && !rechts) ziel[name].push([x, y])
  }
}
// Klick mit dem Werkzeug „Auswählen“: Tür, Fenster, Möbel oder Raum
function auswaehlen(x, y) {
  const zeichen = zeichenAn(x, y), nr = moebelAn(x, y);
  AUSWAHL = zeichen === 'o' ? { typ: 'tuer', x, y } : 'AB'.includes(zeichen || '-') ? { typ: 'fenster', x, y } : nr >= 0 ? { typ: 'moebel', nr } : raumAn(x, y) ? { typ: 'raum', id: L.raum[y][x] } : null
}

$('plan').onpointerdown = ereignis => {
  const feld = mausFeld(ereignis), rechts = ereignis.button === 2;
  if (!feld || BESCHAEFTIGT || ereignis.button === 1) return;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  status('');
  const [x, y] = feld;
  STRICH = { vorher: JSON.stringify(L), rechts, letztes: feld };
  $('plan').setPointerCapture(ereignis.pointerId);

  if (REITER === 'moebel') {
    const nr = moebelAn(x, y);
    if (rechts) {
      if (MOEBEL_ART && nr < 0) MOEBEL_ART = null;
      if (nr >= 0) L.moebel.splice(nr, 1);
      AUSWAHL = null
    } else if (MOEBEL_ART) {
      const neu = [MOEBEL_ART, x, y];
      if (moebelPasst(neu)) {
        L.moebel.push(neu);
        AUSWAHL = { typ: 'moebel', nr: L.moebel.length - 1 }
      } else status('Das passt hier nicht. Möbel brauchen freien Boden in einem Raum.')
    } else if (nr >= 0) {
      AUSWAHL = { typ: 'moebel', nr };
      STRICH.griff = [x - L.moebel[nr][1], y - L.moebel[nr][2]]
    } else AUSWAHL = null
  } else if (REITER === 'strasse') {
    if (!rechts && y >= hoehe()) {
      const teil = strassenTeile().findIndex(({ wo, name }) => gleich(wo, feld) || name === 'Plane' && L.strasse.plane.some(ziel => gleich(ziel, feld)));
      if (teil >= 0) STRICH.teil = teil;
      else if (Math.abs(x - L.strasse.truck) <= 1) STRICH.truck = true
    }
  } else if (WERKZEUG === 'auswahl' || REITER === 'texte' || REITER === 'raeume' && rechts && WERKZEUG !== 'belag') auswaehlen(x, y);
  else if (REITER === 'grundriss' && WERKZEUG === 'aufziehen' && !rechts) {
    if (y < hoehe()) Object.assign(STRICH, { rechteck: true, von: feld })
  } else {
    // Auf eine vorhandene Tür oder ein Fenster geklickt: auswählen statt neu setzen
    if (REITER === 'grundriss' && !rechts && (WERKZEUG === 'tuer' && zeichenAn(x, y) === 'o' || WERKZEUG === 'fenster' && 'AB'.includes(zeichenAn(x, y) || '-'))) auswaehlen(x, y);
    else werkzeugAn(feld, rechts, true);
    ordnen(false);
    if (REITER === 'grundriss' && !rechts && ['tuer', 'fenster'].includes(WERKZEUG)) auswaehlen(x, y)
  }
  bildErneuern()
};
$('plan').onpointermove = ereignis => {
  const feld = mausFeld(ereignis);
  if (JSON.stringify(feld) === JSON.stringify(MAUS)) return;
  MAUS = feld;
  if (!STRICH || !feld) return zeichnen();
  const [x, y] = feld;
  if (STRICH.griff) {
    const moebel = L.moebel[AUSWAHL.nr], { w, h } = KATALOG.moebel[moebel[0]];
    moebel[1] = Math.max(0, Math.min(breite() - w, x - STRICH.griff[0]));
    moebel[2] = Math.max(0, Math.min(hoehe() - h, y - STRICH.griff[1]))
  } else if (STRICH.teil != null && y >= hoehe()) {
    strassenTeile()[STRICH.teil].setzen(feld);
    L.strasseAuto = false
  } else if (STRICH.truck) {
    L.strasse.truck = Math.max(1, Math.min(breite() - 6, x));
    L.strasseAuto = false
  } else if (!STRICH.rechteck && WERKZEUG !== 'auswahl' && ['grundriss', 'raeume'].includes(REITER) && !['tuer', 'nummer'].includes(WERKZEUG)) {
    felderZwischen(STRICH.letztes, feld).forEach(ziel => werkzeugAn(ziel, STRICH.rechts, false));
    ordnen(false)
  }
  STRICH.letztes = feld;
  STRICH.rechteck ? zeichnen() : bildErneuern()
};
function strichEnde() {
  if (!STRICH) return;
  const strich = STRICH;
  if (strich.rechteck && strich.letztes) {
    // Raum aufziehen: außen Wände, innen Boden; vorhandene Türen und Fenster am Rand bleiben
    const [x0, y0, x1, y1] = rechteckAus(strich.von, [strich.letztes[0], Math.min(strich.letztes[1], hoehe() - 1)]);
    if (x1 - x0 < 2 || y1 - y0 < 2) status('Ziehe den Raum größer auf, mindestens 3 × 3 Felder mit Wänden.');
    else {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const rand = x === x0 || x === x1 || y === y0 || y === y1;
          if (!rand && !istRand(x, y)) L.plan[y][x] = '.';
          else if (rand && istBoden(x, y)) L.plan[y][x] = 'W'
        }
      ordnen(false);
      // Der aufgezogene Raum ist immer ein eigener Raum
      const raum = neuerRaum(raumAn(x0 + 1, y0 + 1));
      for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if (istBoden(x, y)) L.raum[y][x] = raum.id;
      AUSWAHL = { typ: 'raum', id: raum.id }
    }
  }
  STRICH = null;
  ordnen(REITER === 'grundriss' || REITER === 'raeume');
  if (AUSWAHL && AUSWAHL.typ === 'raum' && !raumMit(AUSWAHL.id)) AUSWAHL = null;
  merken(strich.vorher);
  allesZeigen()
}
$('plan').onpointerup = $('plan').onpointercancel = strichEnde;
$('plan').onpointerleave = () => {
  if (STRICH) return;
  MAUS = null;
  zeichnen()
};
$('plan').oncontextmenu = ereignis => ereignis.preventDefault();

/* ---------- Eingabefelder ---------- */
function eingabe(titel, wert, setzen, angaben = {}) {
  const feld = h(angaben.lang ? 'textarea' : 'input', { value: wert, ...angaben });
  feld.onchange = () => {
    aendern(() => setzen(feld.value, feld), { leiste: !!angaben.neu });
    // Namen links nur im Text nachziehen: Ein Neuaufbau würde den Klick schlucken, der das Feld gerade verlässt
    document.querySelectorAll('[data-name]').forEach(titelZeile => {
      const [art, wer] = titelZeile.dataset.name.split(':'),
        ziel = art === 'raum' ? raumMit(wer) : L.personen[wer];
      if (ziel) titelZeile.textContent = ziel.name || ziel.n || PERSON_ART[ziel.k]
    })
  };
  return h('label', { class: 'feld' }, h('span', {}, titel), feld)
}
function auswahlFeld(titel, werte, wert, setzen) {
  const feld = h('select', {}, Object.entries(werte).map(([schluesselWert, text]) => h('option', { value: schluesselWert, selected: schluesselWert === wert }, text)));
  feld.onchange = () => aendern(() => setzen(feld.value));
  return h('label', { class: 'feld' }, h('span', {}, titel), feld)
}
function haken(titel, wert, setzen) {
  const feld = h('input', { type: 'checkbox', checked: wert });
  feld.onchange = () => aendern(() => setzen(feld.checked));
  return h('label', { class: 'haken' }, feld, titel)
}
const zahl = (text, von, bis) => Math.max(von, Math.min(bis, parseFloat(String(text).replace(',', '.')) || 0));
function bodenWahl(aktiv, waehlen) {
  return h('div', { class: 'boeden' }, KATALOG.boeden.map(boden => h('button', { class: boden === aktiv ? 'an' : '', title: BODEN_NAMEN[boden] || boden, 'aria-label': BODEN_NAMEN[boden] || boden, onclick: () => waehlen(boden) }, kopie(SPIEL.bodenBild(boden)))))
}
const werkzeugKnoepfe = werkzeuge => h('div', { class: 'gitter2' }, Object.entries(werkzeuge).map(([name, text]) => h('button', {
  class: WERKZEUG === name ? 'an' : '',
  onclick: () => {
    WERKZEUG = name;
    linksZeigen();
    zeichnen()
  }
}, text)));

/* ---------- Linke Leiste ---------- */
const REITER_NAMEN = { grundriss: 'Grundriss', raeume: 'Räume', moebel: 'Möbel', einsatz: 'Einsatz', strasse: 'Straße', texte: 'Texte' };
function linksZeigen() {
  $('reiter').replaceChildren(...Object.entries(REITER_NAMEN).map(([name, text]) => h('button', {
    class: REITER === name ? 'an' : '',
    onclick: () => {
      REITER = name;
      WERKZEUG = { grundriss: 'wand', raeume: 'auswahl' } [name] || '';
      if (name !== 'moebel') MOEBEL_ART = null;
      AUSWAHL = null;
      status('');
      allesZeigen()
    }
  }, text)));
  const oben = $('werkzeug').scrollTop;
  $('werkzeug').replaceChildren(...SEITEN[REITER]().flat().filter(Boolean));
  $('werkzeug').scrollTop = oben
}
const SEITEN = {
  grundriss: () => [
    werkzeugKnoepfe({ auswahl: 'Auswählen', aufziehen: 'Raum aufziehen', wand: 'Wand', boden: 'Boden', tuer: 'Tür', fenster: 'Fenster', haustuer: 'Haustür', rolltor: 'Rolltor', nummer: 'Zimmernummer' }),
    WERKZEUG === 'nummer' && h('label', { class: 'feld' }, h('span', {}, 'Nächste Nummer (ein Zeichen)'), h('input', { value: NUMMER, maxLength: 1, onchange: ereignis => NUMMER = ereignis.target.value || '1' })),
    h('p', { class: 'klein' }, WERKZEUG === 'aufziehen' ? 'Mit gedrückter Maus ein Rechteck ziehen: außen Wände, innen Boden.' : 'Linke Maustaste malt, rechte macht daraus wieder Boden. Räume erkennt der Editor selbst.'),
    h('h3', {}, `Größe: ${breite()} × ${hoehe()}`),
    ...['oben', 'unten', 'links', 'rechts'].map(seite => h('div', { class: 'reihe' }, h('span', { style: 'width:60px' }, seite), h('button', { onclick: () => groesseAendern(seite, -1), 'aria-label': `${seite} kleiner` }, '−'), h('button', { onclick: () => groesseAendern(seite, 1), 'aria-label': `${seite} größer` }, '+'))),
    h('p', { class: 'klein' }, 'Gut fürs Handy: 14 breit, 14 bis 18 hoch.'),
    Object.values(L.tueren).some(tuer => tuer.start === 'schloss') && [
      h('h3', {}, 'So viele Türen sind abgeschlossen'),
      h('div', { class: 'reihe' }, [['l', 'Leicht'], ['m', 'Mittel'], ['s', 'Schwer']].map(([grad, text]) => eingabe(text, L.schloss[grad], wert => L.schloss[grad] = Math.round(zahl(wert, 0, 20)), { type: 'number', min: 0, max: 20 })))
    ]
  ],
  raeume: () => [
    werkzeugKnoepfe({ auswahl: 'Auswählen', flaeche: 'Raumfläche malen', belag: 'Belag malen' }),
    WERKZEUG === 'belag' && bodenWahl(BODEN_ART, boden => {
      BODEN_ART = boden;
      linksZeigen()
    }),
    h('p', { class: 'klein' }, WERKZEUG === 'belag' ? 'Malt einzelne Felder mit einem anderen Belag, zum Beispiel einen Teppich. Die rechte Maustaste nimmt ihn weg.' :
      WERKZEUG === 'flaeche' ? (AUSWAHL && AUSWAHL.typ === 'raum' ? `Gemalte Felder gehören dann zu „${raumMit(AUSWAHL.id).name}“. So entstehen offene Räume ohne Wand dazwischen.` : 'Wähle zuerst unten einen Raum.') : 'Klicke einen Raum an, um ihn rechts zu bearbeiten.'),
    h('h3', {}, 'Räume'),
    ...L.raeume.map((raum, nr) => h('div', {
      class: 'karte' + (AUSWAHL && AUSWAHL.id === raum.id ? ' an' : ''),
      onclick: () => {
        AUSWAHL = { typ: 'raum', id: raum.id };
        allesZeigen()
      }
    }, h('div', { class: 'kopf' }, h('span', { class: 'farbe', style: 'background:' + FARBEN[nr % FARBEN.length] }), h('b', { 'data-name': 'raum:' + raum.id }, raum.name), h('span', { class: 'klein' }, BODEN_NAMEN[raum.boden] || raum.boden)))),
    WERKZEUG === 'flaeche' && h('button', { onclick: () => aendern(() => AUSWAHL = { typ: 'raum', id: neuerRaum().id }) }, 'Neuer Raum')
  ],
  moebel: () => {
    const ergebnis = h('div'),
      fuellen = () => {
        const suche = MOEBEL_SUCHE.toLowerCase(), gezeigt = new Set(),
          gruppen = Object.entries(MOEBEL_GRUPPEN).map(([name, arten]) => [name, arten.split(' ').flatMap(art => [art, art + 'links', art + 'rechts']).filter(art => KATALOG.moebel[art])]);
        gruppen.forEach(([, arten]) => arten.forEach(art => gezeigt.add(art)));
        gruppen.push(['Sonstiges', Object.keys(KATALOG.moebel).filter(art => !gezeigt.has(art))]);
        ergebnis.replaceChildren(...gruppen.flatMap(([name, arten]) => {
          const passende = arten.filter(art => !suche || KATALOG.moebel[art].n.toLowerCase().includes(suche) || name.toLowerCase().includes(suche));
          return passende.length ? [h('h3', {}, name), h('div', { class: 'moebel' }, passende.map(art => h('button', {
            class: MOEBEL_ART === art ? 'an' : '', title: KATALOG.moebel[art].n, 'aria-label': KATALOG.moebel[art].n,
            onclick: () => {
              MOEBEL_ART = MOEBEL_ART === art ? null : art;
              AUSWAHL = null;
              fuellen();
              rechtsZeigen();
              zeichnen()
            }
          }, moebelKnopfBild(art))))] : []
        }))
      };
    fuellen();
    return [
      h('input', { placeholder: 'Möbel suchen', 'aria-label': 'Möbel suchen', value: MOEBEL_SUCHE, oninput: ereignis => { MOEBEL_SUCHE = ereignis.target.value; fuellen() } }),
      h('p', { class: 'klein', style: 'margin-top:8px' }, 'Möbel wählen und ins Haus klicken. Ohne Auswahl lassen sich Möbel verschieben. Die rechte Maustaste löscht.'),
      ergebnis
    ]
  },
  einsatz: () => {
    const waehlen = (typ, nr) => () => {
        if (EINSATZ.typ === typ && EINSATZ.nr === nr) return;
        EINSATZ = { typ, nr };
        linksZeigen();
        zeichnen()
      },
      aktiv = (typ, nr) => EINSATZ.typ === typ && EINSATZ.nr === nr,
      weg = (liste, nr) => h('button', {
        onclick: ereignis => {
          ereignis.stopPropagation();
          aendern(() => { liste.splice(nr, 1); EINSATZ.nr = Math.max(0, Math.min(EINSATZ.nr, liste.length - 1)) })
        }
      }, 'Löschen'),
      anteile = feuerAnteile(),
      boxen = [['tierboxen', 'katze', 'Katze in der Tierbox'], ['zwinger', 'hund', 'Hund im Zwinger']].filter(([moebel]) => L.moebel.some(([art]) => art === moebel));
    return [
      h('h2', {}, 'Wo kann es brennen?'),
      h('p', { class: 'klein' }, 'Bei jedem Einsatz wird einer dieser Brandherde ausgelost. Klicke auf die Felder im Haus.'),
      ...L.feuer.map((herd, nr) => h('div', { class: 'karte' + (aktiv('feuer', nr) ? ' an' : ''), onclick: waehlen('feuer', nr) },
        h('div', { class: 'kopf' }, h('span', { class: 'farbe', style: 'background:#ff5a10' }), h('b', {}, `F${nr + 1} ${herd.felder.length && raumAn(...herd.felder[0]) ? raumAn(...herd.felder[0]).name : 'noch ohne Feld'}`), h('span', { class: 'klein' }, Math.round(anteile[nr] * 100) + ' %')),
        aktiv('feuer', nr) && h('div', { class: 'inhalt' },
          eingabe('Häufigkeit im Vergleich zu den anderen', herd.gewicht, wert => herd.gewicht = zahl(wert, 1, 100), { type: 'range', min: 1, max: 100, neu: true }),
          haken('Nicht auf Leicht', herd.nichtLeicht, wert => herd.nichtLeicht = wert), weg(L.feuer, nr)))),
      h('button', { onclick: () => aendern(() => { L.feuer.push({ felder: [], gewicht: 25, nichtLeicht: false }); EINSATZ = { typ: 'feuer', nr: L.feuer.length - 1 } }) }, 'Brandherd dazu'),
      h('h2', { style: 'margin-top:20px' }, 'Wer wird vermisst?'),
      h('p', { class: 'klein' }, 'Gib jeder Person mehrere mögliche Plätze in verschiedenen Räumen.'),
      ...L.personen.map((person, nr) => h('div', { class: 'karte' + (aktiv('person', nr) ? ' an' : ''), onclick: waehlen('person', nr) },
        h('div', { class: 'kopf' }, kopie(SPIEL.personBild(person.k, person.look)), h('b', { 'data-name': 'person:' + nr }, person.n || PERSON_ART[person.k]), h('span', { class: 'klein' }, person.k === 'child' ? 'versteckt' : person.at.length === 1 ? '1 Platz' : person.at.length + ' Plätze')),
        aktiv('person', nr) && h('div', { class: 'inhalt' },
          auswahlFeld('Wer', PERSON_ART, person.k, wert => {
            if (person.n === PERSON_ART[person.k] || person.n === 'Bewohner') person.n = PERSON_ART[wert];
            person.k = wert
          }),
          eingabe('Bezeichnung in der Lagemeldung', person.n, wert => person.n = wert.trim()),
          person.k !== 'child' && [
            auswahlFeld('Aussehen', { '': 'Standard', ...KATALOG.aussehen }, person.look, wert => {
              if (wert) person.n = KATALOG.aussehen[wert];
              person.look = wert
            }),
            eingabe(`Ansprechbar in ${person.wach} % der Einsätze`, person.wach, wert => person.wach = zahl(wert, 0, 100), { type: 'range', min: 0, max: 100, step: 5, neu: true }),
            haken('Rettet sich selbst, wenn der Weg frei ist', person.flieht, wert => person.flieht = wert),
            (person.versteck || L.moebel.some(([art]) => art === 'umkleidekabine')) && haken('Steckt in einer Umkleidekabine', !!person.versteck, wert => wert ? person.versteck = ['umkleidekabine'] : delete person.versteck)
          ],
          haken('Nur auf Schwer', person.schwer, wert => person.schwer = wert), weg(L.personen, nr)))),
      h('button', { onclick: () => aendern(() => { L.personen.push({ k: 'adult', look: '', n: 'Bewohner', wach: 50, flieht: false, schwer: L.personen.filter(person => !person.schwer).length > 1, at: [] }); EINSATZ = { typ: 'person', nr: L.personen.length - 1 } }) }, 'Person dazu'),
      h('h2', { style: 'margin-top:20px' }, 'Tiere'),
      h('p', { class: 'klein' }, 'Eine frei laufende Katze kommt meistens vor, wenn sie in mindestens einem Raum sein darf (Reiter Räume).'),
      eingabe('Feste Katze, die immer da ist (leer = Zufall)', L.katzeName, wert => L.katzeName = wert.trim()),
      ...boxen.map(([moebel, art, titel]) => {
        const tier = L.tiere.find(eintrag => eintrag.moebel === moebel);
        return eingabe(titel + ' (leer = keins)', tier ? tier.name : '', wert => {
          L.tiere = L.tiere.filter(eintrag => eintrag.moebel !== moebel);
          if (wert.trim()) L.tiere.push({ art, name: wert.trim(), moebel })
        })
      })
    ]
  },
  strasse: () => [
    h('p', {}, L.strasseAuto ? 'Der Editor ordnet alles passend zum Eingang an.' : 'Du hast die Straße selbst angeordnet.'),
    h('p', { class: 'klein' }, 'Zum Ändern die gelben Felder verschieben. Die gelbe Linie neben dem Fahrzeug begrenzt dessen Platz.'),
    h('p', { class: 'klein' }, 'TF und TM: dein Trupp. S1 und S2: Schlauchtrupp. Plane: Sicherheitstrupp.'),
    !L.strasseAuto && h('button', { onclick: () => aendern(() => L.strasseAuto = true) }, 'Automatisch anordnen')
  ],
  texte: () => [
    eingabe('Name des Einsatzes', L.name, wert => L.name = wert.trim(), { placeholder: 'Einfamilienhaus am Ahornweg' }),
    eingabe('Straße und Hausnummer', L.adresse, wert => L.adresse = wert.trim(), { placeholder: 'Ahornweg 12' }),
    eingabe('Alarmstufe', L.code, wert => L.code = wert.trim(), { placeholder: 'F2Y' }),
    eingabe('Stichwort auf dem Pager', L.stich, wert => L.stich = wert.trim()),
    eingabe('Zusatzinfos, je Zeile eine (eine wird ausgelost)', L.info.join('\n'), wert => L.info = wert.split('\n').map(zeile => zeile.trim()).filter(Boolean), { lang: true, rows: 4 }),
    eingabe('Lagemeldung des Einsatzleiters', L.lage, wert => L.lage = wert.trim(), { lang: true, rows: 4 }),
    h('p', { class: 'klein' }, '{brandraum} wird zu „in der Küche“, {vermisste} zur Liste der Personen, {anzahl} zu ihrer Zahl.'),
    eingabe('Zusatz, wenn jemand ansprechbar ist', L.wach, wert => L.wach = wert.trim(), { lang: true, rows: 2 }),
    eingabe('Wer gibt vor Ort einen Hinweis?', L.nbName, wert => L.nbName = wert.trim()),
    eingabe('Was sagt diese Person?', L.nb, wert => L.nb = wert.trim(), { lang: true, rows: 3 }),
    eingabe('Zusatz, wenn die Katze erwähnt wird', L.nbKatze, wert => L.nbKatze = wert.trim(), { lang: true, rows: 2 }),
    eingabe('Weg ins Haus („Zum Innenangriff … vor!“)', L.zugang, wert => L.zugang = wert.trim()),
    eingabe('Geschoss für Funkmeldungen (leer = keins)', L.geschoss, wert => L.geschoss = wert.trim(), { placeholder: '2. OG' }),
    haken('Keller: Rauch zieht langsamer ab', L.zaeh, wert => L.zaeh = wert)
  ]
};

/* ---------- Rechte Leiste: Eigenschaften ---------- */
// Seitliche Varianten eines Möbels (sofa, sofalinks, sofarechts)
const varianten = art => {
  const basis = art.replace(/(links|rechts)$/, '');
  return [basis, basis + 'links', basis + 'rechts'].filter(name => KATALOG.moebel[name])
};
const naechsteVariante = art => varianten(art)[(varianten(art).indexOf(art) + 1) % varianten(art).length];
function drehen() {
  if (MOEBEL_ART) {
    MOEBEL_ART = naechsteVariante(MOEBEL_ART);
    linksZeigen();
    zeichnen()
  } else if (AUSWAHL && AUSWAHL.typ === 'moebel') aendern(() => L.moebel[AUSWAHL.nr][0] = naechsteVariante(L.moebel[AUSWAHL.nr][0]))
}
function moebelLoeschen() {
  if (AUSWAHL && AUSWAHL.typ === 'moebel') aendern(() => {
    L.moebel.splice(AUSWAHL.nr, 1);
    AUSWAHL = null
  })
}
function raumEigenschaften(raum) {
  const textIn = eingabe('Im Satz: „Brand …“', raum.in, wert => raum.in = wert.trim()),
    textZu = eingabe('Im Satz: „Tür …“', raum.zu, wert => raum.zu = wert.trim()),
    formen = (inForm, zuForm) => {
      raum.in = inForm;
      raum.zu = zuForm;
      textIn.querySelector('input').value = inForm;
      textZu.querySelector('input').value = zuForm
    };
  const name = eingabe('Name', raum.name, wert => {
    raum.name = wert.trim() || raum.name;
    delete raum.key;
    const bekannt = KATALOG.raeume[raum.name];
    if (bekannt) {
      raum.boden = bekannt.boden;
      formen(bekannt.in, bekannt.zu)
    } else if (/(küche|halle|garage|diele|umkleide|werkstatt|kammer|praxis|toilette|station|terrasse|kabine|dusche|bar|theke|bibliothek)$/i.test(raum.name)) formen('in der ' + raum.name, 'zur ' + raum.name);
    else formen('im ' + raum.name, 'zum ' + raum.name);
    raum.flur = raum.flur || /flur|gang|treppenraum|diele/i.test(raum.name)
  });
  name.querySelector('input').setAttribute('list', 'raumnamen');
  return [
    h('h2', {}, 'Raum'), name,
    h('datalist', { id: 'raumnamen' }, Object.keys(KATALOG.raeume).sort().map(wert => h('option', { value: wert }))),
    textIn, textZu,
    haken('Verkehrsweg (Flur, Treppenraum)', raum.flur, wert => raum.flur = wert),
    haken('Katze darf hier sein', raum.katze, wert => raum.katze = wert),
    h('h3', {}, 'Bodenbelag'), bodenWahl(raum.boden, boden => aendern(() => raum.boden = boden))
  ]
}
function rechtsZeigen() {
  const inhalt = [];
  if (AUSWAHL && AUSWAHL.typ === 'tuer' && zeichenAn(AUSWAHL.x, AUSWAHL.y) === 'o') {
    const { x, y } = AUSWAHL, daten = tuerDaten(x, y),
      setzen = neu => L.tueren[schluessel(x, y)] = { ...daten, ...neu };
    inhalt.push(h('h2', {}, 'Tür'), auswahlFeld('Art', TUER_ART, daten.art, art => setzen({ art })),
      daten.art === 'brandschutz' ? h('p', { class: 'klein' }, 'Brandschutztüren sind am Anfang immer geschlossen.') : auswahlFeld('Am Anfang', TUER_START, daten.start, start => setzen({ start })),
      daten.art === 'brandschutz' ? haken('Kann ab Mittel mit einem Keil offen stehen', daten.keil, keil => setzen({ keil })) : '',
      daten.start === 'schloss' && daten.art !== 'brandschutz' ? h('p', { class: 'klein' }, 'Wie viele dieser Türen abgeschlossen sind, stellst du links unten ein.') : '')
  } else if (AUSWAHL && AUSWAHL.typ === 'fenster' && 'AB'.includes(zeichenAn(AUSWAHL.x, AUSWAHL.y) || '-')) {
    const wo = [AUSWAHL.x, AUSWAHL.y];
    inhalt.push(h('h2', {}, 'Fenster'), haken('Steht von Anfang an offen', L.fensterOffen.some(feld => gleich(feld, wo)), wert => {
      L.fensterOffen = L.fensterOffen.filter(feld => !gleich(feld, wo));
      if (wert) L.fensterOffen.push(wo)
    }))
  } else if (AUSWAHL && AUSWAHL.typ === 'moebel' && L.moebel[AUSWAHL.nr]) {
    const [art] = L.moebel[AUSWAHL.nr], daten = KATALOG.moebel[art];
    inhalt.push(h('h2', {}, daten.n), h('p', { class: 'klein' }, `${daten.w} × ${daten.h} Felder${daten.versteck ? ', Versteck für ein Kind' : ''}`),
      h('div', { class: 'reihe' }, varianten(art).length > 1 ? h('button', { onclick: drehen }, 'Drehen (R)') : '', h('button', { onclick: moebelLoeschen }, 'Löschen (Entf)')))
  } else if (AUSWAHL && AUSWAHL.typ === 'raum' && raumMit(AUSWAHL.id)) inhalt.push(...raumEigenschaften(raumMit(AUSWAHL.id)));
  else if (MOEBEL_ART) {
    const daten = KATALOG.moebel[MOEBEL_ART];
    inhalt.push(h('h2', {}, daten.n), h('p', { class: 'klein' }, `${daten.w} × ${daten.h} Felder${daten.versteck ? ', Versteck für ein Kind' : ''}${varianten(MOEBEL_ART).length > 1 ? '. Mit R drehen.' : ''}`), h('p', { class: 'klein' }, 'Esc beendet das Setzen.'))
  } else inhalt.push(h('h2', {}, 'Eigenschaften'), h('p', { class: 'klein' }, {
    grundriss: 'Klicke mit „Auswählen“ eine Tür, ein Fenster oder einen Raum an.', raeume: 'Klicke einen Raum an.', moebel: 'Klicke ein Möbel an.',
    einsatz: 'Brandherde und Personen bearbeitest du links.', strasse: 'Hier gibt es nichts einzustellen.', texte: 'Klicke eine Tür, ein Fenster, ein Möbel oder einen Raum an.'
  } [REITER]));
  $('rechts').replaceChildren(...inhalt.filter(Boolean))
}

/* ---------- Meldungen ---------- */
function meldungenZeigen() {
  const sofort = sofortPruefen(), liste = [...sofort, ...PRUEFUNG];
  $('meldungen').replaceChildren(...liste.map(({ art, text, felder }) => h('button', {
    class: 'meldung ' + art,
    onclick: () => {
      MELDUNG_FELDER = felder;
      zeichnen();
      if (!felder.length) status('Zu dieser Meldung gibt es keine Stelle im Haus.')
    }
  }, text)));
  if (!liste.length) $('meldungen').append(h('span', { class: 'gut' }, 'Keine Fehler beim Bauen gefunden.'));
  return sofort.filter(meldung => meldung.art === 'fehler').length
}
// Vor Prüfen, Messen und Spielen muss das Level vollständig sein
function vollstaendig() {
  const anzahl = meldungenZeigen();
  if (anzahl) status(`Erst noch ${anzahl === 1 ? 'einen Fehler' : anzahl + ' Fehler'} beheben. Ein Klick auf die Meldung zeigt die Stelle.`);
  return !anzahl
}
// Kurze Pause, damit der Browser den Statustext zeigt, bevor das Spiel rechnet
const durchatmen = () => new Promise(weiter => setTimeout(weiter, 30));
async function beschaeftigt(tun) {
  if (BESCHAEFTIGT) return;
  BESCHAEFTIGT = true;
  const knoepfe = ['bNeu', 'bOeffnen', 'bPruefen', 'bMessen', 'bSpielen'].map($);
  knoepfe.forEach(knopf => knopf.disabled = true);
  try { await tun() } catch (fehler) {
    console.error(fehler);
    status('Das hat nicht geklappt: ' + fehler.message)
  } finally {
    BESCHAEFTIGT = false;
    knoepfe.forEach(knopf => knopf.disabled = false)
  }
}
const pruefen = () => vollstaendig() && beschaeftigt(async () => {
  status('Prüfe Wege, Türen, Personen und Texte …');
  await durchatmen();
  const { fehler, hinweise = [] } = SPIEL.pruefen(levelText(ENTWURF)),
    raumName = Object.fromEntries(raumListe().map(raum => [raum.key, raum.name]));
  // Koordinaten in den Meldungen werden zu anklickbaren Feldern
  const meldung = art => text => ({ art, felder: [...text.matchAll(/(\d+),(\d+)/g)].map(treffer => [+treffer[1], +treffer[2]]), text: text.replace(/^m: /, 'Auf Mittel: ').replace(/^s: /, 'Auf Schwer: ').replace(/\(Brand: (\w+)\)/, (alles, key) => `(Brand: ${raumName[key] || key})`).replace(/Raum nicht erreichbar: (\w+)/, (alles, key) => 'Raum nicht erreichbar: ' + (raumName[key] || key)) });
  // Fehlt nur manchmal eine Person, bleibt das Level spielbar (die Sofortprüfung sagt, bei welchem Brandraum)
  const fehlend = fehler.filter(text => / statt \d+ Personen/.test(text)), echte = fehler.filter(text => !fehlend.includes(text));
  PRUEFUNG = [...echte.map(meldung('fehler')), ...[...fehlend, ...hinweise].map(meldung('hinweis'))];
  meldungenZeigen();
  bildErneuern();
  status(echte.length ? `Die Prüfung hat ${echte.length === 1 ? 'einen Fehler' : echte.length + ' Fehler'} gefunden.` : 'Alles in Ordnung, das Level ist spielbar.', !echte.length)
});

/* ---------- Messen ---------- */
const messen = () => vollstaendig() && beschaeftigt(async () => {
  const LAEUFE = 60, PAKET = 4, text = levelText(ENTWURF), fenster = $('fenster'),
    inhalt = h('div'), knopf = h('button', { class: 'haupt' }, 'Abbrechen'), summen = {};
  let abbruch = false;
  knopf.onclick = () => fenster.close();
  fenster.onclose = () => abbruch = true;
  fenster.replaceChildren(h('h2', {}, 'Schwierigkeit messen'), inhalt, h('div', { class: 'fuss' }, knopf));
  const zeigen = fertig => inhalt.replaceChildren(
    h('p', {}, fertig ? 'So gut kommt der Computer-Trupp durch:' : 'Der Computer-Trupp spielt dein Level …'),
    h('table', {}, h('tr', {}, ['', 'Einsätze', 'Geschafft', 'Alle Level', 'Personen gerettet'].map(titel => h('th', {}, titel))),
      Object.entries(summen).map(([grad, s]) => h('tr', {}, h('td', {}, grad === 'm' ? 'Mittel' : 'Schwer'), h('td', {}, String(s.laeufe)), h('td', {}, Math.round(100 * s.geschafft / s.laeufe) + ' %'), h('td', {}, VERGLEICH[grad] + ' %'), h('td', {}, Math.round(100 * s.gerettet / Math.max(1, s.personen)) + ' %')))),
    ...(fertig ? [
      h('p', { style: 'margin-top:10px' }, einordnung()),
      h('p', { class: 'klein' }, '„Geschafft“ heißt: Feuer aus, alle lebend gerettet, kein Notfall. „Alle Level“ ist der Schnitt der Einsätze im Spiel. Der Wert kann um etwa 12 Punkte schwanken.')
    ] : []));
  const einordnung = () => {
    const haenger = summen.m.haenger + summen.s.haenger,
      unterschied = Object.entries(summen).reduce((summe, [grad, s]) => summe + 100 * s.geschafft / s.laeufe - VERGLEICH[grad], 0) / 2;
    return (unterschied > 15 ? 'Dein Level ist leichter als die meisten.' : unterschied < -15 ? 'Dein Level ist schwerer als die meisten.' : 'Dein Level ist etwa so schwer wie die anderen.') +
      (haenger ? ` Der Computer-Trupp blieb ${haenger}-mal hängen. Schau nach engen oder zugestellten Stellen.` : '')
  };
  fenster.showModal();
  for (const grad of ['m', 's']) {
    summen[grad] = { laeufe: 0, geschafft: 0, gerettet: 0, personen: 0, notfaelle: 0, haenger: 0 };
    while (summen[grad].laeufe < LAEUFE && !abbruch) {
      const teil = await SPIEL.messen(text, PAKET, grad);
      for (const name in teil) summen[grad][name] += teil[name];
      summen[grad].laeufe += PAKET;
      zeigen(false)
    }
  }
  bildErneuern();
  if (abbruch) return;
  zeigen(true);
  knopf.textContent = 'Schließen'
});

/* ---------- Probespielen ---------- */
let SPIEL_GRAD = 'm';
function spielenFragen() {
  if (!vollstaendig()) return;
  dialog('Probespielen', [h('p', {}, 'Auf welcher Schwierigkeit?')], [['Leicht', 'l'], ['Mittel', 'm'], ['Schwer', 's']].map(([text, grad]) => [text, () => {
    SPIEL_GRAD = grad;
    spielen()
  }]))
}
const spielen = () => beschaeftigt(async () => {
  $('spielbox').classList.add('an');
  await durchatmen();
  SPIEL.spielen(levelText(ENTWURF), SPIEL_GRAD);
  $('spiel').focus()
});
// Das Spiel frisch laden, damit nichts vom Probelauf übrig bleibt (Ton, Zeitgeber)
$('bSpielZu').onclick = () => beschaeftigt(async () => {
  $('spielbox').classList.remove('an');
  await spielLaden();
  allesZeigen()
});
$('bNochmal').onclick = () => beschaeftigt(async () => {
  await spielLaden();
  SPIEL.spielen(levelText(ENTWURF), SPIEL_GRAD)
});
$('bGroesse').onclick = () => $('bGroesse').textContent = $('spielbox').classList.toggle('handy') ? 'Volle Größe' : 'Handy-Größe';

/* ---------- Fenster, Öffnen, Speichern ---------- */
function dialog(titel, inhalt, knoepfe) {
  const fenster = $('fenster');
  fenster.onclose = null;
  fenster.replaceChildren(h('h2', {}, titel), ...inhalt, h('div', { class: 'fuss' }, knoepfe.map(([text, tun], nr) => h('button', { class: nr === knoepfe.length - 1 && knoepfe.length < 3 ? 'haupt' : '', onclick: () => { fenster.close(); if (tun) tun() } }, text)), h('button', { onclick: () => fenster.close() }, 'Abbrechen')));
  if (!fenster.open) fenster.showModal()
}
// Fragt nach, bevor ein nicht gespeichertes Level verloren geht
function sicher(tun) {
  if (JSON.stringify(L) === GESPEICHERT || !VERLAUF.length && !GESPEICHERT) return tun();
  dialog('Nicht gespeichert', [h('p', {}, `„${L.name || 'Neues Level'}“ ist noch nicht gespeichert.`)], [['Verwerfen', tun], ['Speichern', async () => await speichern() && tun()]])
}
const neu = () => sicher(() => {
  const spalten = h('input', { type: 'number', min: MIN_BREITE, max: MAX_BREITE, value: 14 }),
    reihen = h('input', { type: 'number', min: MIN_HOEHE, max: MAX_HOEHE, value: 16 });
  dialog('Neues Level', [
    h('div', { class: 'gitter2' }, h('label', { class: 'feld' }, h('span', {}, `Breite (${MIN_BREITE}–${MAX_BREITE})`), spalten), h('label', { class: 'feld' }, h('span', {}, `Höhe (${MIN_HOEHE}–${MAX_HOEHE})`), reihen)),
    h('p', { class: 'klein' }, 'Ein Feld ist ein Meter. Die Größe kannst du später ändern.')
  ], [['Anlegen', () => {
    REITER = 'grundriss';
    WERKZEUG = 'wand';
    levelOeffnen(neuesLevel(Math.round(zahl(spalten.value, MIN_BREITE, MAX_BREITE)), Math.round(zahl(reihen.value, MIN_HOEHE, MAX_HOEHE))))
  }]])
});
// Eigene Level vom Editor-Server; ohne ihn (z. B. auf GitHub) gibt es keine
async function eigeneLevel() {
  try {
    const antwort = await fetch('/editor/level');
    return antwort.ok ? await antwort.json() : null
  } catch (fehler) { return null }
}
const oeffnen = () => sicher(async () => {
  const eigene = await eigeneLevel() || [], fenster = $('fenster'),
    knopf = (text, tun) => h('button', { onclick: () => { fenster.close(); try { tun() } catch (fehler) { console.error(fehler); status('Das Level lässt sich nicht öffnen: ' + fehler.message) } } }, text);
  dialog('Level öffnen', [
    h('h3', {}, 'Deine Level'),
    h('div', { class: 'liste' }, eigene.length ? eigene.map(({ key, text }) => knopf((text.match(/^ {2}name: '(.*)',$/m) || [0, key])[1].replace(/\\(.)/g, '$1'), () => {
      SPIEL.ausfuehren(text);
      levelOeffnen(vonLevel(SPIEL.daten(key).level), true)
    })) : h('p', { class: 'klein' }, 'Noch keine gespeichert.')),
    h('h3', {}, 'Als Vorlage kopieren'),
    h('div', { class: 'liste' }, SPIEL.eingebaut.map(({ key, name }) => knopf(name, () => {
      const { level, vereinfacht } = SPIEL.daten(key), kopieLevel = vonLevel(level);
      kopieLevel.key = '';
      kopieLevel.name += ' (Kopie)';
      levelOeffnen(kopieLevel);
      if (vereinfacht.length) status('Hängt im Original vom Brandraum ab und ist hier vereinfacht, bitte prüfen: ' + vereinfacht.join(', '))
    })))
  ], [])
});
async function speichern() {
  if (document.activeElement) document.activeElement.blur();
  if (!L.name.trim()) {
    REITER = 'texte';
    AUSWAHL = null;
    allesZeigen();
    status('Gib dem Einsatz zuerst einen Namen.');
    $('werkzeug').querySelector('input').focus();
    return false
  }
  const basis = (slug(L.name).replace(/^[^a-z]+/, '') || 'level').slice(0, 24).padEnd(2, 'x'), vorhanden = await eigeneLevel();
  let key = L.key;
  if (!key) {
    key = basis === ENTWURF ? basis + '1' : basis;
    for (let nr = 2; SPIEL.istBelegt(key) || (vorhanden || []).some(level => level.key === key); nr++) key = basis + nr
  }
  const text = levelText(key), offen = sofortPruefen().filter(meldung => meldung.art === 'fehler').length;
  let datei = `${key}.js`;
  if (vorhanden) {
    try {
      const antwort = await fetch('/editor/speichern', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, text, neu: !L.key }) }),
        ergebnis = await antwort.json();
      if (!antwort.ok) throw Error(ergebnis.fehler);
      datei = ergebnis.datei
    } catch (fehler) {
      status('Nicht gespeichert: ' + fehler.message);
      return false
    }
  } else {
    // Ohne Editor-Server bleibt nur der Download
    const link = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), download: datei });
    link.click();
    URL.revokeObjectURL(link.href)
  }
  L.key = key;
  GESPEICHERT = JSON.stringify(L);
  zwischenstand();
  kopfZeigen();
  status(`${vorhanden ? 'Gespeichert' : 'Heruntergeladen'}: ${datei}${offen ? ` (noch ${offen === 1 ? 'ein Fehler' : offen + ' Fehler'} offen)` : ''}`, true);
  return true
}

/* ---------- Start ---------- */
$('bNeu').onclick = neu;
$('bOeffnen').onclick = oeffnen;
$('bSpeichern').onclick = speichern;
$('bZurueck').onclick = () => schritt(VERLAUF, WEITER);
$('bVor').onclick = () => schritt(WEITER, VERLAUF);
$('bPruefen').onclick = pruefen;
$('bMessen').onclick = messen;
$('bSpielen').onclick = spielenFragen;
window.onkeydown = ereignis => {
  if (!L || BESCHAEFTIGT || $('fenster').open || $('spielbox').classList.contains('an')) return;
  const taste = ereignis.key.toLowerCase(),
    imFeld = /^(INPUT|TEXTAREA|SELECT)$/.test(ereignis.target.tagName);
  if (ereignis.ctrlKey && taste === 's') {
    ereignis.preventDefault();
    return speichern()
  }
  if (imFeld) return;
  if (ereignis.ctrlKey && (taste === 'z' || taste === 'y')) {
    ereignis.preventDefault();
    return taste === 'y' || ereignis.shiftKey ? schritt(WEITER, VERLAUF) : schritt(VERLAUF, WEITER)
  }
  if (ereignis.ctrlKey) return;
  if (taste === 'r') drehen();
  if (taste === 'delete' || taste === 'backspace') moebelLoeschen();
  if (taste === 'escape') {
    MOEBEL_ART = null;
    AUSWAHL = null;
    MELDUNG_FELDER = [];
    allesZeigen()
  }
};
new ResizeObserver(() => L && zeichnen()).observe($('mitte'));

// Lädt das Spiel in den unsichtbaren Rahmen und wartet, bis editor-spiel.js bereit ist
async function spielLaden() {
  SPIEL = null;
  $('spiel').src = 'level-pruefer.html?editor&' + Date.now();
  for (let versuch = 0; versuch < 300; versuch++) {
    await new Promise(weiter => setTimeout(weiter, 100));
    const fenster = $('spiel').contentWindow;
    if (fenster && fenster.EDITOR && fenster.document.readyState === 'complete') {
      SPIEL = fenster.EDITOR;
      return
    }
  }
  throw Error('Das Spiel lädt nicht. Läuft der Editor-Server?')
}
(async () => {
  status('Lade das Spiel …');
  try {
    await spielLaden();
    KATALOG = SPIEL.katalog();
    let alt = null;
    try { alt = JSON.parse(localStorage.getItem(SPEICHER)) } catch (fehler) { console.warn(fehler) }
    if (alt && alt.level && alt.level.plan) {
      levelOeffnen(alt.level);
      GESPEICHERT = alt.gespeichert || '';
      zwischenstand();
      allesZeigen();
      status('Dein letzter Stand ist wieder da.')
    } else {
      levelOeffnen(neuesLevel(14, 16));
      status('Male zuerst die Wände, oder kopiere über „Öffnen“ ein vorhandenes Level.')
    }
  } catch (fehler) {
    console.error(fehler);
    status(fehler.message)
  }
})();
