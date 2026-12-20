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

// Bänder: Streifen von links nach rechts [Farbe, Breite], zusammen SPANGE_B.
// Die Farbe 'm' ist die Metallfarbe der Stufe.
const BAENDER = {
  retten:   [['#c82424', 8], ['#f2f0ea', 10], ['#c82424', 8]],
  loeschen: [['#2440a8', 8], ['#c82424', 10], ['#2440a8', 8]],
  luft:     [['#2a56b8', 6], ['#f2f0ea', 14], ['#2a56b8', 6]],
  einsatz:  [['#f07a18', 7], ['#2440a8', 12], ['#f07a18', 7]],
  dienst:   [['#e0b030', 2], ['#c82424', 4], ['#e0b030', 2], ['#c82424', 10], ['#e0b030', 2], ['#c82424', 4], ['#e0b030', 2]],
  // Nachbauten echter Bandschnallen
  leistung: [['#d02424', 4], ['#4a36b8', 18], ['#d02424', 4]],
  rettung:  [['#f08a18', 2], ['#f2f0ea', 4], ['#f08a18', 14], ['#f2f0ea', 4], ['#f08a18', 2]],
  // Leistungsspange der Deutschen Jugendfeuerwehr
  jugend:   [['#d02424', 4], ['#2444c8', 18], ['#d02424', 4]],
  ehren:    [['m', 1], ['#d02424', 9], ['#f2f0ea', 6], ['#d02424', 9], ['m', 1]],
};

const EMBLEME = {
  kreuz: [
    '..kkk..',
    '.kwrwk.',
    'kwwrwwk',
    'krrrrrk',
    'kwwrwwk',
    '.kwrwk.',
    '..kkk..'],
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
  uhr: [
    '..kkk..',
    '...k...',
    '.kkkkk.',
    'kwwkwwk',
    'kwwkkwk',
    'kwwwwwk',
    '.kkkkk.'],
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
  eimer: [
    '..kkk..',
    '.k...k.',
    'kkkkkkk',
    'krrrrRk',
    'krwrrRk',
    '.krrRk.',
    '.krrRk.',
    '..kkk..'],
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

// stufen: Schwellen für Eisern, Bronze, Silber, Gold (gezählt wird `zaehlt`).
// Einsatzmedaillen: Bronze / Silber / Gold = geschafft auf Leicht / Mittel / Schwer.
const ABZEICHEN = [
  { id: 'ersthelfer', name: 'Ersthelfer', band: 'retten', emblem: 'kreuz', text: 'Erste bewusstlose Person mit mehr als 0 % nach draußen gebracht' },
  { id: 'jugendflamme', name: 'Leistungsspange', band: 'jugend', emblem: 'jugendflamme', text: 'Ein verstecktes Kind gefunden und gerettet' },
  { id: 'tiere', name: 'Ein Herz für Tiere', band: 'retten', emblem: 'herz', text: 'Eine Katze gerettet' },
  { id: 'dosenoeffner', name: 'Dosenöffner', band: 'retten', emblem: 'katze', text: 'Beide Katzen gerettet, Gnöm und Stöpsel' },
  { id: 'gummifutt', name: 'Gummifutt', band: 'retten', emblem: 'haube', text: 'Alle Geretteten eines Einsatzes mit Fluchthaube' },
  { id: 'nachwuchs', name: 'Nachwuchstalent', band: 'loeschen', emblem: 'flamme', text: 'Den ersten Brand gelöscht' },
  { id: 'brandschutzhelfer', name: 'Brandschutzhelfer', band: 'loeschen', emblem: 'loescher', text: 'Einen Brand nur mit dem Feuerlöscher gelöscht' },
  { id: 'vorhang', name: 'Vorhang zu', band: 'loeschen', emblem: 'vorhang', text: 'Ein Rauchvorhang hält bis zum Einsatzende' },
  { id: 'vb', name: 'VB-Sachverständiger', band: 'loeschen', emblem: 'tuer', text: 'Eine Brandschutztür bleibt den ganzen Einsatz zu, dahinter bleibt es rauchfrei' },
  { id: 'lowperformer', name: 'Low Performer', band: 'luft', emblem: 'manoVoll', text: 'Truppwechsel, bei dem der erste Trupp noch mehr als 150 bar hat' },
  { id: 'nummersicher', name: 'Auf Nummer sicher', band: 'luft', emblem: 'manoSicher', text: 'Mit 50 bis 60 bar draußen, ohne Warnsignal' },
  { id: 'letztesloch', name: 'Auf dem letzten Loch', band: 'luft', emblem: 'manoLeer', text: 'Mit weniger als 5 bar draußen, ohne Sicherheitstrupp' },
  { id: 'nassgeschwitzt', name: 'Nassgeschwitzt', band: 'luft', emblem: 'tropfen', text: 'Mit weniger als 60 bar wieder ins Haus gegangen' },
  { id: 'packesel', name: 'Packesel', band: 'dienst', emblem: 'rucksack', text: 'Mehr als 6 Ausrüstungsteile zusätzlich zur Pflichtausrüstung mitgenommen' },
  { id: 'dorf', name: 'Dorffeuerwehrmann', band: 'dienst', emblem: 'eimer', text: 'Nur mit der Pflichtausrüstung in den Einsatz gegangen (1 C-Schlauch, Hohlstrahlrohr, Funkgerät) – „mir ham ja nix“' },
  { id: 'schutzengel', name: 'Schutzengel', band: 'luft', emblem: 'fluegel', text: 'Nach einem Mayday vom Sicherheitstrupp gerettet worden' },
  { id: 'quickie', name: 'Quickie', band: 'dienst', emblem: 'uhr', text: 'Alles erledigt innerhalb der Rundengrenze: EFH 20, Keller 18, Werkstatt 24, MFH 28, Gaststätte 30' },
  { id: 'mehrnicht', name: 'Mehr ist nicht drin', band: 'dienst', emblem: 'balken', text: 'Den höchsten Dienstgrad der Freiwilligen Feuerwehr erreicht' },

  { id: 'leistung', name: 'Feuerwehr-Leistungsabzeichen', band: 'leistung', emblem: 'kranz', text: 'Einsätze gespielt', stufen: [10, 25, 50, 100] },
  { id: 'rettung', name: 'Rettungsmedaille', band: 'rettung', emblem: 'medaille', text: 'Personen gerettet', stufen: [5, 15, 30, 50] },
  { id: 'ehren', name: 'Brandschutzehrenzeichen', band: 'ehren', emblem: 'eiche', text: 'Brände gelöscht', stufen: [5, 10, 25, 50] },
  { id: 'fitness', name: 'Feuerwehr-Fitnessabzeichen', band: 'retten', emblem: 'hantel', text: 'Felder mit einer Person getragen', stufen: [25, 75, 150, 300] },
  { id: 'regelfest', name: 'Regelfest', band: 'luft', emblem: 'haken', text: 'Einsätze am Stück ohne Regelverstoß', stufen: [3, 5, 10, 20] },
  { id: 'unverwundbar', name: 'Unverwundbar', band: 'luft', emblem: 'helm', text: 'Einsätze am Stück ohne Lebensverlust', stufen: [3, 5, 10, 20] },
  { id: 'em_efh', name: 'Einsatzmedaille Einfamilienhaus', band: 'einsatz', emblem: 'efh', text: 'Alle gerettet und den Brand gelöscht', schwer: true },
  { id: 'em_mfh', name: 'Einsatzmedaille Mehrfamilienhaus', band: 'einsatz', emblem: 'mfh', text: 'Alle gerettet und den Brand gelöscht', schwer: true },
  { id: 'em_keller', name: 'Einsatzmedaille Kellerbrand', band: 'einsatz', emblem: 'keller', text: 'Alle gerettet und den Brand gelöscht', schwer: true },
  { id: 'em_gaststaette', name: 'Einsatzmedaille Gaststätte', band: 'einsatz', emblem: 'krug', text: 'Alle gerettet und den Brand gelöscht', schwer: true },
  { id: 'em_werkstatt', name: 'Einsatzmedaille Werkstatt', band: 'einsatz', emblem: 'schluessel', text: 'Alle gerettet und den Brand gelöscht', schwer: true },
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
const RANGFOLGE = ['ehren', 'rettung', 'leistung', 'jugendflamme', 'mehrnicht', 'unverwundbar', 'regelfest',
  'em_gaststaette', 'em_werkstatt', 'em_mfh', 'em_keller', 'em_efh', 'fitness',
  'quickie', 'dosenoeffner', 'brandschutzhelfer', 'gummifutt', 'tiere', 'vorhang', 'packesel', 'dorf',
  'nummersicher', 'lowperformer', 'letztesloch', 'nassgeschwitzt', 'schutzengel', 'vb', 'ersthelfer', 'nachwuchs'];
const SPANGEN_JE_REIHE = 4;

// Ordnet erreichte Abzeichen ([{id, stufe}]) nach Rang und teilt sie in Reihen zu 4.
// Die letzte, nicht volle Reihe wird später mittig gesetzt, wie an der Uniform üblich.
function uniformReihen(erreicht) {
  const sortiert = [...erreicht].sort((a, b) => RANGFOLGE.indexOf(a.id) - RANGFOLGE.indexOf(b.id));
  const reihen = [];
  for (let i = 0; i < sortiert.length; i += SPANGEN_JE_REIHE) reihen.push(sortiert.slice(i, i + SPANGEN_JE_REIHE));
  return reihen;
}
