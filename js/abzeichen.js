// Abzeichen (Bandschnallen): Liste und Pixelzeichnung.
// Bandschnalle 26 x 12 Pixel, Emblem in der Mitte. Bänder echter
// hessischer Abzeichen sind nachgebaut, alle anderen sind ausgedacht.

const SPANGE_B = 26, SPANGE_H = 12;

// Feste Farben der Embleme. m / M / d sind die Metallfarben der Stufe.
const SPANGE_FARBEN = {
  k: '#1a1420', w: '#f4f2ec', r: '#d02828', R: '#8a1414', y: '#f0c020', o: '#f08020',
  b: '#2848c0', B: '#6890f0', g: '#30b040', z: '#2a2632', e: '#f0d030', p: '#f090a0',
  G: '#9a98a8', n: '#7a4a1e', N: '#b87c3c', S: '#e8ecf0', s: '#a8aeb8',
};

const METALLE = {
  eisen:  { m: '#6c6a74', M: '#9c9aa4', d: '#44424c', name: 'Eisern' },
  bronze: { m: '#b0743a', M: '#dca066', d: '#704418', name: 'Bronze' },
  silber: { m: '#b4bac4', M: '#f0f2f6', d: '#787e8a', name: 'Silber' },
  gold:   { m: '#d8a828', M: '#f8e070', d: '#8a6410', name: 'Gold' },
};

// Purpur für das Band des Obermufti
const PURPUR = '#5c1f8a';

// Bänder: Streifen von links nach rechts [Farbe, Breite], zusammen SPANGE_B.
// Die Farbe 'm' ist die Metallfarbe der Stufe.
const BAENDER = {
  retten:   [['#c82424', 8], ['#f2f0ea', 10], ['#c82424', 8]],
  loeschen: [['#2440a8', 8], ['#c82424', 10], ['#2440a8', 8]],
  luft:     [['#2a56b8', 6], ['#f2f0ea', 14], ['#2a56b8', 6]],
  einsatz:  [['#f07a18', 7], ['#2440a8', 12], ['#f07a18', 7]],
  bestatter: [['#34343c', 8], ['#8a8a94', 10], ['#34343c', 8]],
  grundaus: [['#8a8a94', 8], ['#c82424', 10], ['#8a8a94', 8]],
  dienst:   [['#e0b030', 2], ['#c82424', 4], ['#e0b030', 2], ['#c82424', 10], ['#e0b030', 2], ['#c82424', 4], ['#e0b030', 2]],
  // Nachbauten echter Bandschnallen
  leistung: [['#d02424', 4], ['#4a36b8', 18], ['#d02424', 4]],
  rettung:  [['#f08a18', 2], ['#f2f0ea', 4], ['#f08a18', 14], ['#f2f0ea', 4], ['#f08a18', 2]],
  // Leistungsspange der Deutschen Jugendfeuerwehr
  jugend:   [['#d02424', 4], ['#2444c8', 18], ['#d02424', 4]],
  ehren:    [['m', 1], ['#d02424', 9], ['#f2f0ea', 6], ['#d02424', 9], ['m', 1]],
  // Obermufti: Purpur mit doppelten Kanten in der Metallfarbe
  obermufti: [['m', 1], [PURPUR, 2], ['m', 1], [PURPUR, 18], ['m', 1], [PURPUR, 2], ['m', 1]],
};

const EMBLEME = {
  // Hermelinkrone mit rotem Samt und Reichsapfel (Obermufti), 12 x 10
  krone: [
    '.....kk.....',
    '....kMMk....',
    '.k...kk...k.',
    'kMk.kMdk.kMk',
    'kMmkRrrRkmdk',
    'kMmmmmmmmmdk',
    'kmrmmbbmmrdk',
    'kwwkwwwwkwwk',
    'kwwwwkkwwwwk',
    'kkkkkkkkkkkk'],
  maske: [
    '.kkkkk.',
    'kGGGGGk',
    'kGBBBGk',
    'kGBBBGk',
    '.kGzGk.',
    '..kzk..',
    '..kkk..'],
  // Ritterschild mit rotem Kreuz (Unverwundbar), Schildfläche in der Metallfarbe der Stufe
  ritterschild: [
    'kkkkkkk',
    'kMMrmdk',
    'kMMrmdk',
    'krrrrrk',
    'kMMrmdk',
    'kMMrmdk',
    '.kMrdk.',
    '.kMrdk.',
    '..kdk..',
    '...k...'],
  // Rotes Plus (Ersthelfer): 8 Pixel breit, damit es genau mittig auf dem weißen Mittelstreifen sitzt
  kreuz: [
    '..kkkk..',
    '..krrk..',
    'kkkrrkkk',
    'krrrrrrk',
    'krrrrrrk',
    'kkkrrkkk',
    '..krrk..',
    '..kkkk..'],
  jugendflamme: [
    '.......kkk.......',
    'kk....ksrsk....kk',
    'kSSkk.ksrsk.kkSSk',
    '.ksSSSkSSSkSSSsk.',
    '..kkssksbsksskk..',
    '....kkkssskkk....',
    '.......kkk.......'],
  herz: [
    '.kk.kk.',
    'krrkrrk',
    'kwrrrrk',
    'krrrrrk',
    '.krrrk.',
    '..krk..',
    '...k...'],
  katze: [
    'z.....z',
    'zz...zz',
    'zzzzzzz',
    'zezzzez',
    'zzzpzzz',
    '.zzzzz.',
    '..zzz..'],
  haube: [
    '..kkk..',
    '.kyyyk.',
    'kyyyyyk',
    'kyBBByk',
    'kyBBByk',
    'kyyyyyk',
    '.kkkkk.'],
  flamme: [
    '...k...',
    '..kok..',
    '.kook..',
    '.koyok.',
    'koyyyok',
    'koyyyok',
    '.koyok.',
    '..kkk..'],
  loescher: [
    '.kkk.',
    '..k.k',
    '.kkkk',
    'krrrk',
    'krwrk',
    'krrrk',
    'krrrk',
    '.kkk.'],
  vorhang: [
    'kkkkkkk',
    'kGwGwGk',
    'kGwGwGk',
    'kGwGwGk',
    'kGwGwGk',
    'kGwGwGk',
    'kkkkkkk'],
  tuer: [
    'kkkkkk',
    'ksSSsk',
    'ksSSsk',
    'ksSSsk',
    'ksSkkk',
    'ksSSsk',
    'ksSSsk',
    'kkkkkk'],
  manoVoll: [
    '..kkk..',
    '.kwwwk.',
    'kwwwwwk',
    'kwwkggk',
    'kwwwwwk',
    '.kwwwk.',
    '..kkk..'],
  manoSicher: [
    '..kkk..',
    '.kwywk.',
    'kwwywwk',
    'kwwkwwk',
    'kwwwwwk',
    '.kwwwk.',
    '..kkk..'],
  manoLeer: [
    '..kkk..',
    '.kwwwk.',
    'kwwwwwk',
    'kwwkwwk',
    'kwrwwwk',
    '.krwwk.',
    '..kkk..'],
  fluegel: [
    '...yyy...',
    'kk.....kk',
    'kwk...kwk',
    'kwwkkkwwk',
    '.kwwkwwk.',
    '..kk.kk..'],
  // Blitz in der Metallfarbe der Stufe (Quickie)
  blitz: [
    '.....kkkk',
    '....kMmk.',
    '...kMmk..',
    '..kMmkkk.',
    '.kMMMmdk.',
    '.kkkMdk..',
    '...kmk...',
    '..kdk....',
    '..kk.....'],
  balken: [
    'kkkkkkk',
    'kSSSSSk',
    'kkkkkkk',
    'kSSSSSk',
    'kkkkkkk',
    'kSSSSSk',
    'kkkkkkk'],
  tropfen: [
    '..k..',
    '.kBk.',
    '.kBk.',
    'kBBBk',
    'kwBBk',
    'kBBbk',
    '.kkk.'],
  rucksack: [
    '..kkk..',
    '.kk.kk.',
    'kNNNNNk',
    'kNnnnNk',
    'kNNNNNk',
    'kNnNnNk',
    'kNNNNNk',
    '.kkkkk.'],
  // Maschinenpistole (Rettungsrambo), 14 Pixel breit
  mp5: [
    '..k.....kk....',
    '.kzkkkkkzzk...',
    'kGzzzzzzzzzkkk',
    '.kzszszzzzzzzk',
    '..kkkkkzkkzkkk',
    '......kzk.kzk.',
    '.....kzk..kzk.',
    '.....kk...kk..'],
  eimer: [
    '..kkk..',
    '.k...k.',
    'kkkkkkk',
    'krrrrRk',
    'krwrrRk',
    '.krrRk.',
    '.krrRk.',
    '..kkk..'],
  totenkopf: [
    '..kkkkk..',
    '.kwwwwwk.',
    'kwwwwwwwk',
    'kwkkwkkwk',
    'kwkkwkkwk',
    'kwwwkwwwk',
    '.kwwwwwk.',
    '..kwkwk..',
    '..kkkkk..'],
  // Embleme in der Metallfarbe der Stufe
  kranz: [
    '..kkk..',
    '.kmMmk.',
    'kmdbdmk',
    'kmbrbmk',
    'kmbwbmk',
    'kmdbdmk',
    '.kmMmk.',
    '..kkk..'],
  medaille: [
    '..kkk..',
    '.kMMmk.',
    'kMMmmdk',
    'kMmmmdk',
    'kmmmddk',
    '.kmddk.',
    '..kkk..'],
  eiche: [
    'k.......k',
    'kmk...kmk',
    '.kMk.kMk.',
    '..kmkmk..',
    '...kmk...',
    '....k....'],
  hantel: [
    'kk.....kk',
    'kmk...kmk',
    'kMkkkkkMk',
    'kmMMMMMmk',
    'kMkkkkkMk',
    'kmk...kmk',
    'kk.....kk'],
  haken: [
    'kkkkkkk',
    'kMmmmmk',
    'kMmmmkk',
    'kkmmkmk',
    'kmkkmmk',
    '.kmmmk.',
    '..kmk..',
    '...k...'],
  helm: [
    '..kkkkk..',
    '.kMMmmdk.',
    'kMmmmmmdk',
    'kmmmmmmdk',
    'kkkkkkkkk',
    '.kyyyyyk.',
    '..kkkkk..'],
  efh: [
    '...k...',
    '..kMk..',
    '.kMmmk.',
    'kMmmmdk',
    '.kmkmk.',
    '.kmkmk.',
    '.kkkkk.'],
  mfh: [
    'kkkkkk',
    'kMkmdk',
    'kMmmdk',
    'kMkmdk',
    'kMmmdk',
    'kMkmdk',
    'kkkkkk'],
  keller: [
    'kkkkkkk',
    'kMk....',
    'kMmk...',
    'kMmmk..',
    'kMmmmk.',
    'kMmmmdk',
    'kkkkkkk'],
  krug: [
    'kwwwwk..',
    'kMmmdkk.',
    'kMmmdk.k',
    'kMmmdk.k',
    'kMmmdkk.',
    'kMmmdk..',
    'kkkkkk..'],
  schluessel: [
    'kk.kk..',
    'kmkmk..',
    '.kMmk..',
    '..kMmk.',
    '...kMmk',
    '....kmk',
    '.....k.'],
};

// stufen: Schwellen für Eisern, Bronze, Silber, Gold (Zähler siehe STUFEN_ZAEHLER). mal: im Bericht „3× …“ statt „3 …“.
// anzahl, zaehler: Abzeichen ohne Stufen, das es erst ab dieser Zahl gibt (Zähler in abzeichenStand().z).
// metall: feste Metallfarbe für Abzeichen ohne Stufen (sonst Silber).
// Einsatzmedaillen: Bronze / Silber / Gold = jeder Einsatz der Kategorie geschafft auf Leicht / Mittel / Schwer.
// Eine höhere Stufe zählt für die niedrigeren mit.
const ABZEICHEN = [
  { id: 'obermufti', name: 'Obermufti', band: 'obermufti', emblem: 'krone', metall: 'gold', text: 'Stadtbrandinspektor geworden – sei der König der Feuerwehr' },
  { id: 'grundausbildung', name: 'Atemschutz-Grundausbildung', band: 'grundaus', emblem: 'maske', text: 'Alle 12 Stationen des Atemschutzlehrgangs geschafft' },
  { id: 'ersthelfer', name: 'Ersthelfer', band: 'retten', emblem: 'kreuz', text: 'Erste bewusstlose Person mit mehr als 0 % nach draußen gebracht' },
  { id: 'jugendflamme', name: 'Leistungsspange', band: 'jugend', emblem: 'jugendflamme', text: '10 Kinder gefunden und gerettet', anzahl: 10, zaehler: 'kinder' },
  { id: 'tiere', name: 'Dosenöffner', band: 'retten', emblem: 'katze', text: 'Gnöm und Stöpsel gerettet' },
  { id: 'dosenoeffner', name: 'Ein Herz für Tiere', band: 'retten', emblem: 'herz', text: '15 Tiere gerettet', anzahl: 15, zaehler: 'tiere' },
  { id: 'gummifutt', name: 'Gummifutt', band: 'retten', emblem: 'haube', text: 'Alle Personen eines Einsatzes mit Fluchthaube gerettet' },
  { id: 'nachwuchs', name: 'Nachwuchstalent', band: 'loeschen', emblem: 'flamme', text: '3 Brände gelöscht', anzahl: 3, zaehler: 'braende' },
  { id: 'brandschutzhelfer', name: 'Brandschutzhelfer', band: 'loeschen', emblem: 'loescher', text: 'Einen Brand nur mit dem Feuerlöscher gelöscht' },
  { id: 'vorhang', name: 'Vorhang zu', band: 'loeschen', emblem: 'vorhang', text: 'Ein Rauchvorhang mit Rauch davor hält bis zum Einsatzende' },
  { id: 'vb', name: 'VB-Sachverständiger', band: 'loeschen', emblem: 'tuer', text: '3 Einsätze geschafft, bei denen eine Brandschutztür den Rauch bis zum Schluss aufgehalten hat. Durchgehen ist erlaubt, solange kein Rauch mitkommt.', anzahl: 3, zaehler: 'vb' },
  { id: 'lowperformer', name: 'Low Performer', band: 'luft', emblem: 'manoVoll', text: 'Truppwechsel, bei dem der erste Trupp noch mehr als 150 bar hat' },
  { id: 'nummersicher', name: 'Punktlandung', band: 'luft', emblem: 'manoSicher', text: 'Mit 50 bis 60 bar aus dem Haus gekommen' },
  { id: 'letztesloch', name: 'Aus dem letzten Loch', band: 'luft', emblem: 'manoLeer', text: 'Mit weniger als 5 bar draußen, ohne Sicherheitstrupp' },
  { id: 'nassgeschwitzt', name: 'Nassgeschwitzt', band: 'luft', emblem: 'tropfen', text: 'Mit weniger als 60 bar wieder ins Haus gegangen und danach noch jemanden gerettet oder den Brand gelöscht' },
  { id: 'packesel', name: 'Rettungsrambo', band: 'dienst', emblem: 'mp5', text: 'Mehr als 6 Ausrüstungsteile zusätzlich zur Pflichtausrüstung mitgenommen, alle gerettet und den Brand gelöscht' },
  { id: 'dorf', name: 'Dorffeuerwehrmann', band: 'dienst', emblem: 'eimer', text: '3 Einsätze nur mit der Pflichtausrüstung (1 C-Schlauch, Hohlstrahlrohr, Funkgerät), alle Personen lebend gerettet und den Brand gelöscht – „mir ham ja nix“', anzahl: 3, zaehler: 'dorf' },
  { id: 'bestatter', name: 'Bestatter', band: 'bestatter', emblem: 'totenkopf', text: 'In 5 Einsätzen nur Tote aus dem Haus geholt. Der Tod nennt dich schon ‚Bro‘.', anzahl: 5, zaehler: 'bestatter' },
  { id: 'schutzengel', name: 'Schutzengel', band: 'luft', emblem: 'fluegel', text: 'Nach einem Mayday vom Sicherheitstrupp gerettet worden' },
  { id: 'mehrnicht', name: 'Mehr ist nicht drin', band: 'dienst', emblem: 'balken', text: 'Den höchsten Dienstgrad der Freiwilligen Feuerwehr erreicht' },

  { id: 'leistung', name: 'Feuerwehr-Leistungsabzeichen', band: 'leistung', emblem: 'kranz', text: 'Einsätze gespielt', stufen: [25, 50, 100, 200] },
  { id: 'rettung', name: 'Rettungsmedaille', band: 'rettung', emblem: 'medaille', text: 'Personen gerettet', stufen: [25, 75, 150, 300] },
  { id: 'ehren', name: 'Brandschutzehrenzeichen', band: 'ehren', emblem: 'eiche', text: 'Brände gelöscht', stufen: [10, 30, 75, 150] },
  { id: 'fitness', name: 'Feuerwehr-Fitnessabzeichen', band: 'retten', emblem: 'hantel', text: 'Felder mit einer Person getragen', stufen: [100, 300, 800, 1600] },
  { id: 'regelfest', name: 'Regelfest', band: 'luft', emblem: 'haken', text: 'Einsätze am Stück ohne Regelverstoß', stufen: [5, 10, 20, 40] },
  { id: 'unverwundbar', name: 'Unverwundbar', band: 'luft', emblem: 'ritterschild', text: 'Einsätze am Stück ohne Atemschutznotfall', stufen: [5, 10, 20, 40] },
  { id: 'quickie', name: 'Quickie', band: 'dienst', emblem: 'blitz', text: 'Alles innerhalb der Rundengrenze erledigt, je nach Gebäude 18 bis 30 Runden', stufen: [3, 8, 15, 30], mal: true },
  { id: 'em_efh', name: 'Einsatzmedaille Einfamilienhaus', band: 'einsatz', emblem: 'efh', text: 'Jeden Einsatz dieser Art geschafft (alle gerettet, Brand gelöscht, mindestens 80 %)', schwer: true },
  { id: 'em_mfh', name: 'Einsatzmedaille Mehrfamilienhaus', band: 'einsatz', emblem: 'mfh', text: 'Jeden Einsatz dieser Art geschafft (alle gerettet, Brand gelöscht, mindestens 80 %)', schwer: true },
  { id: 'em_keller', name: 'Einsatzmedaille Keller und Tiefgarage', band: 'einsatz', emblem: 'keller', text: 'Jeden Einsatz dieser Art geschafft (alle gerettet, Brand gelöscht, mindestens 80 %)', schwer: true },
  { id: 'em_gaststaette', name: 'Einsatzmedaille Gaststätte und Freizeit', band: 'einsatz', emblem: 'krug', text: 'Jeden Einsatz dieser Art geschafft (alle gerettet, Brand gelöscht, mindestens 80 %)', schwer: true },
  { id: 'em_werkstatt', name: 'Einsatzmedaille Gewerbe', band: 'einsatz', emblem: 'schluessel', text: 'Jeden Einsatz dieser Art geschafft (alle gerettet, Brand gelöscht, mindestens 80 %)', schwer: true },
];

// Zeichnet eine Bandschnalle. stufe: 'eisen' | 'bronze' | 'silber' | 'gold'
// (bei Abzeichen ohne Stufen egal). grau: noch nicht erreicht.
function spangeZeichnen(kontext, abzeichen, stufe, x, y, px, grau) {
  const metall = METALLE[stufe] || METALLE.silber;
  const farbe = zeichen => metall[zeichen] || SPANGE_FARBEN[zeichen] || zeichen;
  const setzen = (sx, sy, f) => {
    if (grau) {
      const n = parseInt(f.slice(1), 16), h = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .45 + 30 | 0;
      f = `rgb(${h},${h},${h + 6})`;
    }
    kontext.fillStyle = f;
    kontext.fillRect(x + sx * px, y + sy * px, px, px);
  };
  let sx = 0;
  for (const [f, breite] of BAENDER[abzeichen.band]) {
    const basis = farbe(f);
    for (let i = 0; i < breite; i++, sx++) {
      for (let sy = 0; sy < SPANGE_H; sy++) {
        // Ripsband: jede zweite Zeile etwas dunkler, oben und unten Schatten
        let c = basis;
        if (sy === 0 || sy === SPANGE_H - 1) c = abdunkeln(basis, .55);
        else if (sy % 2) c = abdunkeln(basis, .86);
        setzen(sx, sy, c);
      }
    }
  }
  const bild = EMBLEME[abzeichen.emblem];
  const ox = (SPANGE_B - bild[0].length) >> 1, oy = (SPANGE_H - bild.length) >> 1;
  bild.forEach((zeile, ey) => [...zeile].forEach((z, ex) => {
    if (z !== '.') setzen(ox + ex, oy + ey, farbe(z));
  }));
}

function abdunkeln(hex, faktor) {
  const n = parseInt(hex.slice(1), 16);
  const k = v => Math.round(v * faktor).toString(16).padStart(2, '0');
  return '#' + k(n >> 16) + k((n >> 8) & 255) + k(n & 255);
}

// Rangfolge an der Uniform: das wertigste Abzeichen zuerst.
const RANGFOLGE = ['obermufti', 'ehren', 'rettung', 'leistung', 'jugendflamme', 'grundausbildung', 'mehrnicht', 'unverwundbar', 'regelfest',
  'em_gaststaette', 'em_werkstatt', 'em_mfh', 'em_keller', 'em_efh', 'fitness',
  'quickie', 'dosenoeffner', 'brandschutzhelfer', 'gummifutt', 'tiere', 'vorhang', 'packesel', 'dorf',
  'nummersicher', 'lowperformer', 'bestatter', 'schutzengel', 'vb', 'ersthelfer', 'nachwuchs',
  'letztesloch', 'nassgeschwitzt'];

// Abzeichen für Leichtsinn: stehen ganz hinten an der Spange und tragen einen Hinweis
const LEICHTSINN = new Set(['letztesloch', 'nassgeschwitzt']);
const leichtsinnHinweis = id => LEICHTSINN.has(id) ? '<em class="leichtsinn">Leichtsinn – nicht nachmachen!</em>' : '';
const SPANGEN_JE_REIHE = 4;

// Ordnet erreichte Abzeichen ([{id, stufe}]) nach Rang und teilt sie in Reihen zu 4.
// Die letzte, nicht volle Reihe wird später mittig gesetzt, wie an der Uniform üblich.
function uniformReihen(erreicht) {
  const sortiert = [...erreicht].sort((a, b) => RANGFOLGE.indexOf(a.id) - RANGFOLGE.indexOf(b.id));
  const reihen = [];
  for (let i = 0; i < sortiert.length; i += SPANGEN_JE_REIHE) reihen.push(sortiert.slice(i, i + SPANGEN_JE_REIHE));
  return reihen;
}

/* ---------- Abzeichen im Spiel: Zählen, Prüfen, Speichern ---------- */
// Gespeichert in SPIELSTAND.abz; bleibt erhalten, wenn der Dienst neu beginnt.
//   got   { id: { stufe, am } } erreichte Abzeichen (stufe null bei Abzeichen ohne Stufen)
//   z     Zähler über alle Einsätze
//   katzen  Namen der bisher geretteten Katzen
//   em    { Kurzname des Einsatzes: höchste geschaffte Stufe 'l' | 'm' | 's' } für die Einsatzmedaillen

const STUFEN = ['eisen', 'bronze', 'silber', 'gold'];
const QUICKIE_RUNDEN = {
  efh: 20, efh2: 22, efh3: 22, efhgarage: 24,
  mfh: 28, mfh2: 30, mfh3: 28, mfh4: 30,
  keller: 18, keller2: 22, parkhaus: 24,
  gaststaette: 30, fitness: 28,
  werkstatt: 24, supermarkt: 28, baumarkt: 28, boutique: 24, tierarzt: 30, seniorenheim: 30, studenten: 30
};
// Kategorien der Einsätze: Jede gehört zu einer Einsatzmedaille (id aus ABZEICHEN) und nennt die Kurznamen (key) ihrer Einsätze.
// Danach sind auch die Bestwerte im Profil und die Gebäudewahl im Brandverlauf sortiert.
const EINSATZ_KATEGORIEN = [
  { id: 'em_efh', name: 'Einfamilienhäuser', einsaetze: ['efh', 'efh2', 'efh3', 'efhgarage'] },
  { id: 'em_mfh', name: 'Mehrfamilienhäuser', einsaetze: ['mfh', 'mfh2', 'mfh3', 'mfh4', 'seniorenheim', 'studenten'] },
  { id: 'em_keller', name: 'Keller und Tiefgarage', einsaetze: ['keller', 'keller2', 'parkhaus'] },
  { id: 'em_gaststaette', name: 'Gaststätte und Freizeit', einsaetze: ['gaststaette', 'fitness'] },
  { id: 'em_werkstatt', name: 'Gewerbe', einsaetze: ['werkstatt', 'supermarkt', 'baumarkt', 'boutique', 'tierarzt'] },
];
// Kurzname des Einsatzes → Einsatzmedaille
const EINSATZ_MEDAILLE = Object.fromEntries(EINSATZ_KATEGORIEN.flatMap(({ id, einsaetze }) => einsaetze.map(key => [key, id])));

// Baut eine nach Kategorien gegliederte HTML-Liste der Einsätze; eintrag(level) liefert das HTML je Einsatz, nur (Kurznamen) begrenzt die Auswahl.
const einsaetzeNachKategorie = (eintrag, nur) => EINSATZ_KATEGORIEN.map(({ name, einsaetze }) => {
  const levels = einsaetze.filter(key => !nur || nur.includes(key)).map(key => LEVELS[key]).filter(Boolean);
  return levels.length ? `<div class="kat">${name}</div>` + levels.map(eintrag).join('') : ''
}).join('');
const GRAD_STUFE = { l: 'bronze', m: 'silber', s: 'gold' },
  GRADE = ['l', 'm', 's'];

// Zählt für eine Einsatzmedaille, wie viele Einsätze der Kategorie auf dieser Stufe (oder höher) geschafft sind.
function medailleStand(id, grad) {
  const { em } = abzeichenStand(),
    einsaetze = EINSATZ_KATEGORIEN.find(kategorie => kategorie.id === id).einsaetze;
  return { geschafft: einsaetze.filter(key => GRADE.indexOf(em[key]) >= GRADE.indexOf(grad)).length, alle: einsaetze.length }
}

// Liefert den Abzeichen-Spielstand und legt ihn bei Bedarf an.
function abzeichenStand() {
  const stand = SPIELSTAND.abz = SPIELSTAND.abz || {};
  stand.got = stand.got || {};
  stand.z = { einsaetze: 0, gerettet: 0, braende: 0, getragen: 0, serieRegel: 0, serieLeben: 0, kinder: 0, quickie: 0, dorf: 0, vb: 0, bestatter: 0, ...(stand.z || {}) };
  // Der Quickie hatte früher keine Stufen: Wer ihn schon hat, beginnt bei Eisern mit einem gezählten Einsatz
  if (stand.got.quickie && !stand.got.quickie.stufe) {
    stand.got.quickie.stufe = 'eisen';
    stand.z.quickie = Math.max(1, stand.z.quickie)
  }
  stand.katzen = stand.katzen || [];
  stand.z.tiere = stand.z.tiere ?? stand.katzen.length;
  stand.em = stand.em || {};
  return stand
}

// Liefert die Abzeichen-Zähler des laufenden Einsatzes (ältere Einsätze kennen sie noch nicht).
function einsatzAbz(einsatz) {
  return einsatz.abz = einsatz.abz || { getragen: 0, geloescht: 0, mitLoescher: 0, wechselLuft: null, nummersicher: false, letztesLoch: false, nass: null, nassGeschafft: false }
}

// Ein Schritt des Truppführers: getragene Felder, Verlassen und Betreten des Hauses.
function abzeichenSchritt(einsatz, von, nach) {
  const abz = einsatzAbz(einsatz),
    luft = Math.round(einsatz.air);
  if (einsatz.carry >= 0) abz.getragen++;
  if (!isOut(von) && isOut(nach) && !einsatz.may) {
    if (luft >= 50 && luft <= 60) abz.nummersicher = true;
    if (luft < 5) abz.letztesLoch = true
  }
  // Mit wenig Luft wieder hinein: Stand merken, denn danach muss noch etwas gelingen
  if (isOut(von) && !isOut(nach) && luft < 60 && !abz.nass) abz.nass = { gerettet: lebendDraussen(einsatz), geloescht: abz.geloescht }
}

// Anzahl der lebend (über 0 %) nach draußen gebrachten Personen
const lebendDraussen = einsatz => einsatz.persons.filter(person => person.st === 'out' && Math.round(person.hp / 5) > 0).length;

// Nassgeschwitzt: Ist seit dem Wiederbetreten mit wenig Luft jemand gerettet oder der Brand gelöscht worden?
// Zählt nur aus eigener Kraft, nicht bei Mayday oder Atemschutznotfall.
function nassPruefen(einsatz) {
  const abz = einsatzAbz(einsatz);
  if (!abz.nass || einsatz.may || einsatz.rettung || einsatz.pen.may || einsatz.pen.sich) return;
  if (lebendDraussen(einsatz) > abz.nass.gerettet || (abz.geloescht > abz.nass.geloescht && !brandAktiv(einsatz))) abz.nassGeschafft = true
}

// Merkt sich an jeder Tür mit Rauchvorhang, ob Rauch davor stand; ein abgebauter Vorhang beginnt von vorn.
function vorhangPruefen(einsatz) {
  for (const kachel in einsatz.doors) {
    const tuer = einsatz.doors[kachel];
    if (!tuer.v) tuer.vRauch = false;
    else if ((MAP[kachel].sides || []).some(seite => einsatz.smoke[seite] > 0)) tuer.vRauch = true
  }
}

// So viele Runden muss dichter Rauch an der Brandschutztür stehen, damit sie für den VB-Sachverständigen zählt
const VB_RAUCHRUNDEN = 5;

// Merkt sich, ob an einer Brandschutztür Rauch auf beiden Seiten war. Öffnen und Durchgehen ist erlaubt.
function brandschutzPruefen(einsatz) {
  for (const kachel in einsatz.doors) {
    const tuer = einsatz.doors[kachel];
    if (tuer.art !== 'brandschutz') continue;
    const seiten = MAP[kachel].sides || [];
    if (seiten.length === 2 && seiten.every(seite => einsatz.smoke[seite] > 0)) tuer.rauchDurch = 1
  }
}

// Jede Runde: Zwischenstände der Abzeichen, die vom Verlauf abhängen.
function abzeichenRunde(einsatz) {
  if (!einsatz.doors) return;
  nassPruefen(einsatz);
  vorhangPruefen(einsatz);
  brandschutzPruefen(einsatz)
}

// Wertet am Einsatzende alle Abzeichen aus. Liefert die neu erreichten (auch höhere Stufen) als [{ id, stufe }].
function abzeichenAuswerten(einsatz, bericht) {
  const stand = abzeichenStand(),
    z = stand.z,
    abz = einsatzAbz(einsatz),
    neu = [];
  const geben = (id, stufe = null) => {
    const bisher = stand.got[id];
    if (bisher && (stufe == null || STUFEN.indexOf(bisher.stufe) >= STUFEN.indexOf(stufe))) return;
    stand.got[id] = { stufe, am: new Date().toISOString().slice(0, 10) };
    neu.push({ id, stufe })
  };
  const stufeNachZahl = (id, wert) => {
    const schwellen = ABZEICHEN.find(a => a.id === id).stufen;
    let stufe = null;
    schwellen.forEach((schwelle, i) => { if (wert >= schwelle) stufe = STUFEN[i] });
    if (stufe) geben(id, stufe)
  };

  const gerettete = einsatz.persons.filter(person => person.st === 'out'),
    // Lebend gerettet: Zustand über 0 % (wer tot hinausgebracht wird, zählt nicht als Rettung)
    lebend = gerettete.filter(person => Math.round(person.hp / 5) > 0),
    alleRaus = lebend.length === einsatz.persons.length,
    feuerAus = !brandAktiv(einsatz),
    geloescht = feuerAus && abz.geloescht > 0,
    // Regelverstoß auch bei Atemschutznotfall (der Trupp verlässt das Haus dann nicht selbst, einsatz.red bleibt leer)
    // und wenn der Sicherheitstrupp kommen musste, weil die Luft nicht mehr für den Rückweg reichte
    verstoss = !!(einsatz.pen.feuer || einsatz.pen.regel || bericht.notfall || einsatz.pen.sich || einsatz.pen.mayLuft || (einsatz.red || []).some(druck => druck != null)),
    extraTeile = Object.keys(FAHRZEUG_BELADUNG).reduce((summe, teil) => summe + (einsatz.kit[teil] | 0), 0) - 1;

  if (!bericht.notfall) nassPruefen(einsatz);
  vorhangPruefen(einsatz);
  brandschutzPruefen(einsatz);

  // Zähler über alle Einsätze
  z.einsaetze++;
  z.gerettet += lebend.length;
  z.kinder += lebend.filter(person => person.k === 'child').length;
  if (geloescht) z.braende++;
  z.getragen += abz.getragen;
  z.serieRegel = verstoss ? 0 : z.serieRegel + 1;
  // serieLeben (Name aus der Zeit mit Leben): Einsätze am Stück ohne Atemschutznotfall
  z.serieLeben = bericht.notfall ? 0 : z.serieLeben + 1;
  const katzenDraussen = [einsatz.cat, ...tiereListe(einsatz).filter(tier => tier.art === 'katze')].filter(katze => katze && katze.st === 'out');
  // Alle Tiere zählen, auch Hunde wie Winnie
  z.tiere += alleTiere(einsatz).filter(tier => tier.st === 'out').length;
  for (const { name } of katzenDraussen)
    if (name && !stand.katzen.includes(name)) stand.katzen.push(name);

  // Abzeichen ohne Stufen
  if (gerettete.some(person => !person.awake && person.hp > 0)) geben('ersthelfer');
  if (z.kinder >= abzeichenDaten('jugendflamme').anzahl) geben('jugendflamme');
  if (['Gnöm', 'Stöpsel'].every(name => stand.katzen.includes(name))) geben('tiere');
  if (z.tiere >= abzeichenDaten('dosenoeffner').anzahl) geben('dosenoeffner');
  if (lebend.length && alleRaus && lebend.every(person => person.hood)) geben('gummifutt');
  if (z.braende >= abzeichenDaten('nachwuchs').anzahl) geben('nachwuchs');
  if (geloescht && abz.mitLoescher === abz.geloescht) geben('brandschutzhelfer');
  if (Object.values(einsatz.doors).some(tuer => tuer.v && tuer.vRauch)) geben('vorhang');
  if (alleRaus && geloescht && Object.values(einsatz.doors).some(tuer => tuer.art === 'brandschutz' && tuer.rauchRunden >= VB_RAUCHRUNDEN && !tuer.rauchDurch)) z.vb++;
  if (z.vb >= abzeichenDaten('vb').anzahl) geben('vb');
  if (abz.wechselLuft != null && abz.wechselLuft > 150) geben('lowperformer');
  if (abz.nummersicher) geben('nummersicher');
  if (abz.letztesLoch && !einsatz.pen.sich) geben('letztesloch');
  if (abz.nassGeschafft) geben('nassgeschwitzt');
  // Bestatter: Es zählen nur Einsätze mit mindestens zwei Erwachsenen, die alle tot geborgen wurden; Kinder bleiben außen vor
  const erwachsene = einsatz.persons.filter(person => person.k !== 'child');
  if (erwachsene.length >= 2 && erwachsene.every(person => person.st === 'out' && Math.round(person.hp / 5) === 0)) z.bestatter++;
  if (z.bestatter >= abzeichenDaten('bestatter').anzahl) geben('bestatter');
  if (einsatz.pen.may && !(einsatz.aufgegeben && !einsatz.may)) geben('schutzengel');
  if (alleRaus && feuerAus && einsatz.round <= (QUICKIE_RUNDEN[einsatz.lvl] || 0)) z.quickie++;
  if (bericht.rank >= DIENSTGRADE.findIndex(grad => grad[0] === 'Hauptbrandmeister')) geben('mehrnicht');
  // Obermufti: beim Aufstieg zum Stadtbrandinspektor
  if (bericht.rank >= HOECHSTER_DIENSTGRAD) geben('obermufti');
  if (extraTeile > 6 && alleRaus && geloescht) geben('packesel');
  if (extraTeile === 0 && alleRaus && geloescht) z.dorf++;
  if (z.dorf >= abzeichenDaten('dorf').anzahl) geben('dorf');

  // Abzeichen mit Stufen
  stufeNachZahl('leistung', z.einsaetze);
  stufeNachZahl('rettung', z.gerettet);
  stufeNachZahl('ehren', z.braende);
  stufeNachZahl('fitness', z.getragen);
  stufeNachZahl('regelfest', z.serieRegel);
  stufeNachZahl('unverwundbar', z.serieLeben);
  stufeNachZahl('quickie', z.quickie);
  const medaille = EINSATZ_MEDAILLE[einsatz.lvl];
  if (alleRaus && feuerAus && bericht.pct >= 80 && medaille) {
    const grad = einsatz.diff || 'm';
    if (GRADE.indexOf(grad) > GRADE.indexOf(stand.em[einsatz.lvl])) stand.em[einsatz.lvl] = grad;
    // Nur die höchste neu erreichte Stufe vergeben
    const erreicht = GRADE.filter(stufe => { const { geschafft, alle } = medailleStand(medaille, stufe); return geschafft === alle }).pop();
    if (erreicht) geben(medaille, GRAD_STUFE[erreicht])
  }

  return neu
}

/* ---------- Anzeige: Titel, Uniform, Einsatzbericht ---------- */
// Offizielle Abzeichen sind immer mit Bedingung zu sehen; alle anderen sind geheim, bis man sie hat.
const OFFIZIELL = new Set(['ehren', 'rettung', 'leistung', 'jugendflamme', 'grundausbildung', 'fitness',
  'em_gaststaette', 'em_werkstatt', 'em_mfh', 'em_keller', 'em_efh']);
// Zähler, an dem man den Fortschritt der Abzeichen mit Stufen abliest
const STUFEN_ZAEHLER = { leistung: 'einsaetze', rettung: 'gerettet', ehren: 'braende', fitness: 'getragen', regelfest: 'serieRegel', unverwundbar: 'serieLeben', quickie: 'quickie' };

const abzeichenDaten = id => ABZEICHEN.find(a => a.id === id);
const datumDeutsch = iso => iso ? iso.split('-').reverse().join('.') : '';

// Zeichnet eine Spange auf eine neue Leinwand (für Listen und die Uniform).
function spangeLeinwand(id, stufe, px, grau) {
  const leinwand = document.createElement('canvas');
  leinwand.width = SPANGE_B * px;
  leinwand.height = SPANGE_H * px;
  leinwand.className = 'spange';
  spangeZeichnen(leinwand.getContext('2d'), abzeichenDaten(id), stufe || abzeichenDaten(id).metall || 'silber', 0, 0, px, grau);
  return leinwand
}

// Anzahl der erreichten Abzeichen (Stufen zählen nicht extra).
const abzeichenAnzahl = () => Object.keys(abzeichenStand().got).length;

// Name mit Stufe, z. B. „Rettungsmedaille in Silber“.
const abzeichenTitel = (id, stufe) => abzeichenDaten(id).name + (stufe ? ' in ' + METALLE[stufe].name : '');

// Fortschritt eines offiziellen Abzeichens als kurzer Text.
function abzeichenFortschritt(a, erreicht) {
  if (a.schwer) {
    const grad = GRADE[erreicht ? GRADE.findIndex(stufe => GRAD_STUFE[stufe] === erreicht.stufe) + 1 : 0];
    if (!grad) return `${a.text} · höchste Stufe erreicht`;
    const { geschafft, alle } = medailleStand(a.id, grad);
    return `${a.text}: ${geschafft} / ${alle} auf ${({ l: 'Leicht', m: 'Mittel', s: 'Schwer' })[grad]} bis ${METALLE[GRAD_STUFE[grad]].name}`
  }
  const wert = abzeichenStand().z[STUFEN_ZAEHLER[a.id]] | 0,
    // Erreichte Stufen bleiben, auch wenn die Schwellen später angehoben wurden
    hat = erreicht ? STUFEN.indexOf(erreicht.stufe) : -1,
    naechste = a.stufen.findIndex((schwelle, i) => i > hat && wert < schwelle);
  return naechste < 0 ? `${a.text}: ${wert} · höchste Stufe erreicht` : `${a.text}: ${wert} / ${a.stufen[naechste]} bis ${METALLE[STUFEN[naechste]].name}`
}

// Füllt den Bildschirm „Uniform“: Ordensspange, offizielle Abzeichen, entdeckte geheime Abzeichen.
function renderUniform() {
  const stand = abzeichenStand(),
    erreicht = Object.entries(stand.got).map(([id, eintrag]) => ({ id, stufe: eintrag.stufe }));
  $('uniWer').textContent = [SPIELSTAND.prof.name, rankName(SPIELSTAND.rank | 0), SPIELSTAND.prof.ff].filter(Boolean).join(' · ');

  const spange = $('uniSpange');
  spange.innerHTML = erreicht.length ? '' : '<p class="leer">Noch keine Abzeichen – ab in den Einsatz!</p>';
  for (const reihe of uniformReihen(erreicht)) {
    const zeile = document.createElement('div');
    zeile.className = 'reihe';
    reihe.forEach(({ id, stufe }) => zeile.appendChild(spangeLeinwand(id, stufe, 3)));
    spange.appendChild(zeile)
  }

  const eintrag = (a, erreichtEintrag, text) => {
    const div = document.createElement('div');
    div.className = 'abz' + (erreichtEintrag ? '' : ' fehlt');
    div.appendChild(spangeLeinwand(a.id, erreichtEintrag ? erreichtEintrag.stufe : 'silber', 2, !erreichtEintrag));
    div.insertAdjacentHTML('beforeend', `<div><b>${erreichtEintrag ? abzeichenTitel(a.id, erreichtEintrag.stufe) : a.name}</b><small>${text}${erreichtEintrag ? ' · seit ' + datumDeutsch(erreichtEintrag.am) : ''}</small>${leichtsinnHinweis(a.id)}</div>`);
    return div
  };
  // Erst alle erreichten Abzeichen (offizielle und geheime) in der Rangfolge, dann die offenen offiziellen
  const mitText = (a, erreichtEintrag) => a.anzahl && !erreichtEintrag ? `${a.text}: ${stand.z[a.zaehler] | 0} / ${a.anzahl}` : a.stufen || a.schwer ? abzeichenFortschritt(a, erreichtEintrag) : a.text;
  const erreichtIds = RANGFOLGE.filter(id => stand.got[id]),
    offenIds = RANGFOLGE.filter(id => OFFIZIELL.has(id) && !stand.got[id]);
  $('uniErreichtLbl').textContent = `Erreicht: ${erreichtIds.length}`;
  $('uniErreichtLbl').style.display = erreichtIds.length ? '' : 'none';
  $('uniOffenLbl').style.display = offenIds.length ? '' : 'none';
  const fuellen = (elementId, ids) => {
    const liste = $(elementId);
    liste.innerHTML = '';
    ids.forEach(id => liste.appendChild(eintrag(abzeichenDaten(id), stand.got[id], mitText(abzeichenDaten(id), stand.got[id]))))
  };
  fuellen('uniErreicht', erreichtIds);
  fuellen('uniOffen', offenIds)
}

// HTML-Abschnitt „Abzeichen erhalten“ für den Einsatzbericht; die Spangen malt abzeichenBerichtMalen().
function abzeichenBerichtHtml(neu) {
  if (!neu || !neu.length) return '';
  return `<h3>Abzeichen erhalten</h3><div class="abzNeu">${neu.map(({ id, stufe }, i) => {
    const a = abzeichenDaten(id),
      // Voraussetzung der erreichten Stufe, z. B. „30 Personen gerettet“ oder „… auf Mittel“
      text = a.stufen && stufe ? `${a.stufen[STUFEN.indexOf(stufe)]}${a.mal ? '×' : ''} ${a.text}` :
        a.schwer && stufe ? `${a.text} auf ${({ bronze: 'Leicht', silber: 'Mittel', gold: 'Schwer' })[stufe]}` : a.text;
    return `<div class="abz"><span data-abz="${i}"></span><div><b>${abzeichenTitel(id, stufe)}</b><small>${text}</small>${leichtsinnHinweis(id)}</div></div>`
  }).join('')}</div>`
}

function abzeichenBerichtMalen(neu) {
  if (!neu || !neu.length) return;
  document.querySelectorAll('#paper [data-abz]').forEach(platz => {
    const { id, stufe } = neu[+platz.dataset.abz];
    platz.replaceWith(spangeLeinwand(id, stufe, 3))
  });
  setTimeout(() => GERAEUSCHE.fanfare(), 400)
}
