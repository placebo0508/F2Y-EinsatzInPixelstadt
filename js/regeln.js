/* =====================================================================
   F2Y – Feuer in Pixelstadt · regeln.js
   ---------------------------------------------------------------------
   Die Spielregeln: Begehbarkeit, Kosten der Schritte, Ausbreitung von
   Feuer, Hitze und Rauch, Sicht, Wegsuche und Atemluft.

   Der laufende Einsatz liegt in ZUSTAND.m. Wichtige Felder:
     tf / tm          Kachel von Truppführer und Truppmann
     ap, air          Aktionspunkte der Runde, Luft in bar
     fire[], smoke[]  Feuer (0/1) und Rauchstufe (0–3) je Kachel
     heat{}           Hitze je Raum (0–12; ab BRAND.bd droht die Rauchgasexplosion)
     hose[], leine[]  Schlauch- und Leinenweg; nozzle = Strahlrohr in der Hand
     seen[], vis[]    bereits gesehene und gerade sichtbare Kacheln
   ===================================================================== */
/* ---------- Regeln: Hilfsfunktionen ---------- */
// Türarten: Name und ob sie von selbst zufallen (schliesst: wenn nichts in der Tür ist).
const TUER_ARTEN = {
  holz: { name: 'Tür', schliesst: false },
  wohnung: { name: 'Wohnungstür', schliesst: false },
  massiv: { name: 'Massive Tür', schliesst: false },
  brandschutz: { name: 'Brandschutztür', schliesst: true }
};

// Bausubstanz je Schwierigkeitsgrad: Das Feuer verhält sich überall gleich, nur die Türen halten
// auf Leicht (Dorf) länger und auf Schwer kürzer. Je Eintrag [dicht, takt, feuer]:
//   dicht  Runden mit dichtem Rauch an der Tür, bis Rauch durch die Ritzen kommt (0 = sofort)
//   takt   danach 1 Rauchstufe je so viele Runden
//   feuer  Runden mit Feuer an der geschlossenen Tür, bis sie durchbrennt
const TUER_WERTE = {
  //              Leicht         Mittel         Schwer
  holz:        { l: [3, 3, 10],  m: [0, 2, 7],   s: [0, 2, 6] },
  massiv:      { l: [5, 4, 14],  m: [2, 3, 10],  s: [1, 3, 9] },
  wohnung:     { l: [8, 5, 18],  m: [6, 4, 15],  s: [5, 4, 13] },
  brandschutz: { l: [17, 7, 33], m: [15, 6, 30], s: [14, 6, 28] }
};

// Fertige Türwerte je Grad und Art, z. B. TUER_JE_GRAD.s.holz = { name, schliesst, dicht, takt, feuer }
const TUER_JE_GRAD = {};
for (const grad of ['l', 'm', 's']) {
  TUER_JE_GRAD[grad] = {};
  for (const art in TUER_ARTEN) {
    const [dicht, takt, feuer] = TUER_WERTE[art][grad];
    TUER_JE_GRAD[grad][art] = { ...TUER_ARTEN[art], dicht, takt, feuer }
  }
}

// Liefert die Werte der Türart einer Tür für den Grad des laufenden Einsatzes
// (ältere Spielstände ohne Art gelten als Holztür, ohne Grad als Mittel).
const tuerArt = tuer => {
  const jeArt = TUER_JE_GRAD[ZUSTAND.m && ZUSTAND.m.diff] || TUER_JE_GRAD.m;
  return jeArt[tuer.art] || jeArt.holz
};

// Länge der Feuerwehrleine in Feldern (1 Feld = 1 m)
const LEINE_LAENGE = 30;

// Prüft, ob die Tür auf dieser Kachel passierbar ist (offen, aufgebrochen, verbrannt oder Haustür).
// Holt das Tür-Objekt aus dem Einsatz und vergleicht seinen Zustand mit den passierbaren Zuständen.
const doorOpen = kachel => {
  const tuer = ZUSTAND.m.doors[kachel];

  return !!tuer && (tuer.st === 'open' || tuer.st === 'kaputt' || tuer.st === 'burnt' || tuer.st === 'haus')
};

// Entscheidet, ob man diese Kachel betreten kann (Boden ohne Möbel, offene Tür, Straße außer der Plane).
// Unterscheidet nach Kachelart und prüft jeweils Plane, Möbel, Türzustand und Feuer.
function walkable(kachel) {
  const feld = MAP[kachel],
    einsatz = ZUSTAND.m;

  if (feld.t === 'out') return !PLANE_SET.has(kachel);
  if (feld.t === 'floor') return feld.f < 0 && !einsatz.fire[kachel];
  if (feld.t === 'door') return doorOpen(kachel) && !einsatz.fire[kachel];

  return false
}

// Prüft, ob auf dieser Kachel eine bewusstlose Person liegt.
// Durchsucht alle Personen des Einsatzes nach Zustand „lying“ und passender Kachel.
const lyingAt = kachel => ZUSTAND.m.persons.some(person => person.st === 'lying' && person.i === kachel);

// Liefert die Person (liegend, folgend oder kauernd), die auf dieser Kachel ist.
// Sucht in der Personenliste den ersten Treffer mit passendem Zustand und passender Kachel.
const personAt = kachel => ZUSTAND.m.persons.find(person => (person.st === 'lying' || person.st === 'follow' || person.st === 'crouch') && person.i === kachel);

// Entscheidet, ob der Trupp diese Kachel für die Wegsuche nutzen darf.
// Verlangt begehbar, schon gesehen (oder draußen) und keine liegende Person im Weg.
// Felder mit Personen (auch liegenden) darf der Trupp betreten.
const canWalk = kachel => walkable(kachel) && (ZUSTAND.m.seen[kachel] || isOut(kachel) || MAP[kachel].haus);

// Prüft, ob sich Rauch auf dieser Kachel ausbreiten kann.
// Boden und Straße immer, Türen nur offen und ohne Rauchvorhang, alles andere nie.
const smokeSpace = kachel => {
  const feld = MAP[kachel];

  if (feld.t === 'floor' || feld.t === 'out') return true;
  if (feld.t === 'door') return doorOpen(kachel) && !ZUSTAND.m.doors[kachel].v;

  return false
};

// Prüft, ob sich Feuer auf dieser Kachel ausbreiten kann.
// Erlaubt Boden sowie offene Innentüren (keine Haustür).
const fireSpace = kachel => {
  const feld = MAP[kachel];

  return feld.t === 'floor' || (feld.t === 'door' && !feld.haus && doorOpen(kachel))
};

// Bestimmt, wie schwer die Kachel Feuer fängt (Möbel und Teppich schneller, Verbranntes gar nicht mehr).
// Gibt je nach Brandlast, Bodenbelag und Raumhitze eine Schwelle zurück (99 = fängt nie Feuer).
function zuendSchwelle(kachel) {
  const feld = MAP[kachel],
    einsatz = ZUSTAND.m;

  if (einsatz.burnt[kachel]) return 99;
  if (feld.t === 'door') return 2;
  if (feld.f >= 0 || feld.fl === 'teppich' || feld.fl === 'laeufer') return 1;
  if (feld.fl === 'holz') return 2;

  // Fliesen in Fluren und Treppenräumen (VERKEHRSWEGE): erst bei großer Hitze fängt die Brandlast an Decke und Wänden Feuer
  if (VERKEHRSWEGE.has(feld.room) && einsatz.heat[feld.room] >= BRAND.flz) return 3;

  // Übrige Fliesen (Bad, Küche, Hauswirtschaftsraum): brennen nur sehr zäh, wenn der Raum
  // noch heißer ist – dann kommen Deckenverkleidung, Fugen und Einbauten herunter
  if (einsatz.heat[feld.room] >= BRAND.flz + 1) return 5;

  return 99
}

// Prüft, ob der Raum ganz geschlossen ist (alle Türen und Fenster zu).
// Geht alle Türen und Fenster des Raums durch und verlangt jeweils den geschlossenen Zustand;
// ohne Tür verbundene Räume (RAUM_ZONE) zählen mit.
const closedRoom = raum => RAUM_ZONE[raum].every(teil => RAUM_TUEREN[teil].every(tuerKachel => {
  const zustand = ZUSTAND.m.doors[tuerKachel].st;

  return zustand === 'closed' || zustand === 'locked'
}) && RAUM_FENSTER[teil].every(fenster => ZUSTAND.m.wins[fenster] === 'zu'));

// Rauchgasexplosion: So viele Runden muss ein Brandraum geschlossen gewesen sein, bis seine Rauchgase zu wenig Sauerstoff
// haben und beim Öffnen durchzünden (LUFTARM_AB). Der Zähler einsatz.luftarm steigt je Runde bis LUFTARM_MAX und
// sinkt wieder, sobald durch eine Tür oder ein Fenster Luft hineinkommt.
const LUFTARM_AB = 2,
  LUFTARM_MAX = 4;

// Fehlt dem Feuer in diesem Raum gerade der Sauerstoff? Dann brennt es schwächer: Es breitet sich halb so schnell aus,
// und die Hitze steigt nur bis BRAND.bd („heiß“). Mit frischer Luft brennt es sofort wieder voll.
const ohneSauerstoff = raum => !!raum && closedRoom(raum) && ((ZUSTAND.m.luftarm || {})[raum] | 0) >= LUFTARM_AB;

// Zündet der Raum durch, wenn jetzt jemand die Tür aufmacht? Heiß, luftarm und nicht gekühlt.
const explosionsGefahr = raum => {
  const einsatz = ZUSTAND.m;
  return !!raum && einsatz.heat[raum] >= BRAND.bd && !einsatz.cool[raum] && ((einsatz.luftarm || {})[raum] | 0) >= LUFTARM_AB
};

// Hat der Trupp schon in den Raum hineingesehen? Erst dann steht sein Name an der Tür.
// Ausnahmen: Brandverlauf und Häuser mit Zimmernummern vor den Türen (LEVEL.tuerNummern).
const raumBekannt = raum => !!raum && (!!ZUSTAND.sim || !!LEVEL.tuerNummern || RAUM_KACHELN[raum].some(kachel => ZUSTAND.m.seen[kachel]));

// Name einer Tür, z. B. „Holztür“ oder, wenn der Raum dahinter bekannt ist, „Holztür zur Küche“.
const tuerName = (tuerKachel, raum) => tuerArt(ZUSTAND.m.doors[tuerKachel]).name + (raumBekannt(raum) ? ' ' + RAUM_NAME_ZU[raum] : '');

// Schaden je Runde durch Hitze und Strahlung (5 = 1 %), mit und ohne Fluchthaube gleich:
// im Feuer oder direkt daneben 8 %, mit einem freien Feld dazwischen 3 %.
const HITZE_NAH = 40,
  HITZE_FERN = 15,
  // Anteil des Rauchschadens, den die Fluchthaube in sehr dichtem Rauch durchlässt (sonst schützt sie ganz)
  HAUBE_DURCHLASS = 1 / 3;
const hitzeSchaden = ort => {
  const { fire } = ZUSTAND.m,
    nachbarn = nachbarKacheln(ort);
  if (fire[ort] || nachbarn.some(nachbar => fire[nachbar])) return HITZE_NAH;
  return nachbarn.some(nachbar => smokeSpace(nachbar) && nachbarKacheln(nachbar).some(weiter => fire[weiter])) ? HITZE_FERN : 0
};

/** Berechnet den Luftstrom des Überdrucklüfters von der Haustür zu den offenen Fenstern.
 *  Breitensuche ab der Haustür, dann Räume auf dem Weg zu offenen Fenstern markieren und
 *  per zweiter Breitensuche ab den Fenstern die Strömungsrichtung je Kachel bestimmen.
 *  null = Lüfter aus. { press } = keine Abluftöffnung, Stauung (press = Abstand zur Haustür).
 *  Sonst { path, nx, k }:
 *    path – 1 für jede Kachel im Luftstrom: alle Räume, durch die die Luft von der Haustür
 *           zu einem offenen Fenster zieht (Sackgassen-Räume ohne Fenster gehören nicht dazu)
 *    nx   – je Kachel die Nachbarkachel, zu der die Luft strömt (Richtung Fenster), sonst -1
 *    k    – Zahl der offenen Fenster; die Kraft des Lüfters teilt sich auf. */
function fanFlow() {
  const einsatz = ZUSTAND.m;
  if (!einsatz.fan) return null;

  const abstandHaustuer = Array(KACHEL_ANZAHL).fill(-1),
    vorgaenger = Array(KACHEL_ANZAHL).fill(-1),
    warteschlange = [...LUEFTER_ZUGAENGE];
  warteschlange.forEach(kachel => abstandHaustuer[kachel] = 0);
  for (let position = 0; position < warteschlange.length; position++) {
    const aktuell = warteschlange[position];
    for (const nachbar of nachbarKacheln(aktuell))
      if (abstandHaustuer[nachbar] < 0 && !isOut(nachbar) && smokeSpace(nachbar)) {
        abstandHaustuer[nachbar] = abstandHaustuer[aktuell] + 1;
        vorgaenger[nachbar] = aktuell;
        warteschlange.push(nachbar)
      }
  }

  const offeneFenster = WINS.filter(fenster => einsatz.wins[fenster] !== 'zu' && abstandHaustuer[MAP[fenster].ins] >= 0);
  if (!offeneFenster.length) return {
    press: abstandHaustuer
  };

  // Räume auf den Wegen Haustür → Fenster; der Luftstrom füllt jeweils den ganzen Raum
  const raeume = new Set(),
    luftstrom = Array(KACHEL_ANZAHL).fill(0);
  for (const fenster of offeneFenster) {
    raeume.add(MAP[fenster].wroom);
    for (let kachel = MAP[fenster].ins; kachel >= 0; kachel = vorgaenger[kachel]) {
      luftstrom[kachel] = 1;
      if (MAP[kachel].room) raeume.add(MAP[kachel].room)
    }
  }
  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (abstandHaustuer[i] >= 0 && raeume.has(MAP[i].room)) luftstrom[i] = 1;

  // Abstand zum nächsten offenen Fenster innerhalb des Luftstroms → Strömungsrichtung
  const abstandFenster = Array(KACHEL_ANZAHL).fill(-1),
    richtung = Array(KACHEL_ANZAHL).fill(-1),
    fensterSchlange = [];
  for (const fenster of offeneFenster) {
    const innen = MAP[fenster].ins;
    if (abstandFenster[innen] < 0) {
      abstandFenster[innen] = 0;
      fensterSchlange.push(innen)
    }
  }
  for (let position = 0; position < fensterSchlange.length; position++) {
    const aktuell = fensterSchlange[position];
    for (const nachbar of nachbarKacheln(aktuell))
      if (luftstrom[nachbar] && abstandFenster[nachbar] < 0) {
        abstandFenster[nachbar] = abstandFenster[aktuell] + 1;
        richtung[nachbar] = aktuell;
        fensterSchlange.push(nachbar)
      }
  }

  return {
    path: luftstrom,
    nx: richtung,
    k: offeneFenster.length
  }
}

/* ---------- Kontamination ----------
   Jede Rauchkachel merkt sich, wodurch ihr Rauch dorthin gekommen ist (einsatz.rq):
   0 = vom Brand selbst, KONT_TUER = durch eine vom Trupp geöffnete Tür, KONT_LUEFTER = durch den Lüfter.
   Bekommt eine vorher höchstens leicht verrauchte Bodenkachel außerhalb des Brandraums dichten Rauch
   (Stufe 2 oder 3) mit einer dieser Ursachen, ist sie kontaminiert (einsatz.kont, Rußschleier, Punktabzug). */
const KONT_TUER = 1,
  KONT_LUEFTER = 2;

// Liefert (und legt bei Bedarf an) die Rauch-Ursache je Kachel.
const rauchUrsachen = einsatz => einsatz.rq || (einsatz.rq = Array(KACHEL_ANZAHL).fill(0));

// Prüft, ob die Kachel eine vom Trupp geöffnete Innentür ist, die offen und ohne Rauchvorhang ist.
const truppTuerOffen = kachel => {
  const feld = MAP[kachel];
  if (feld.t !== 'door' || feld.haus) return false;
  const tuer = ZUSTAND.m.doors[kachel];
  return !!tuer.trupp && doorOpen(kachel) && !tuer.v
};

// Ursache für Rauch, der von quelle nach ziel zieht: die der Quelle, durch eine Trupp-Tür mindestens KONT_TUER.
const rauchErbe = (quelle, ziel) => {
  const ursache = rauchUrsachen(ZUSTAND.m);
  return Math.max(ursache[quelle], truppTuerOffen(quelle) || truppTuerOffen(ziel) ? KONT_TUER : 0)
};

/** Transportiert den Rauch einen Schritt mit dem Luftstrom des Lüfters.
 *  Jede Kachel im Luftstrom übernimmt den stärksten Rauch der Kacheln, die in sie hineinströmen;
 *  Kacheln ohne Zustrom (an der Haustür) bekommen Frischluft, am Fenster tritt der Rauch aus.
 *  Gibt die Räume zurück, die dabei neu Rauch bekommen haben. */
function fanPush(stroemung) {
  const rauch = ZUSTAND.m.smoke,
    rauchAlt = rauch.slice(),
    zustrom = Array(KACHEL_ANZAHL).fill(0),
    hatZustrom = Array(KACHEL_ANZAHL).fill(false);

  for (let i = 0; i < KACHEL_ANZAHL; i++) {
    const ziel = stroemung.nx[i];
    if (ziel < 0) continue;
    hatZustrom[ziel] = true;
    zustrom[ziel] = Math.max(zustrom[ziel], rauchAlt[i])
  }

  const neuVerraucht = new Set(),
    ursache = rauchUrsachen(ZUSTAND.m);
  for (let i = 0; i < KACHEL_ANZAHL; i++) {
    if (!stroemung.path[i]) continue;
    rauch[i] = hatZustrom[i] ? zustrom[i] : 0;
    // Vom Lüfter herangetragener Rauch gilt als vom Trupp verursacht (Kontamination)
    if (rauch[i] > rauchAlt[i]) ursache[i] = KONT_LUEFTER;
    if (rauch[i] && !rauchAlt[i] && MAP[i].room) neuVerraucht.add(MAP[i].room)
  }

  return neuVerraucht
}

// Prüft auf Rollover: Brennt es im Raum, ist er belüftet und heiß genug, züngeln Flammen durch die Rauchschicht.
// Verknüpft Hitze, offene Öffnungen, Feuer im Raum und noch keinen Flashover; nicht in Fluren (VERKEHRSWEGE), dort wandert das Feuer Kachel für Kachel weiter.
const rollover = raum => !VERKEHRSWEGE.has(raum) && ZUSTAND.m.heat[raum] >= ROLLOVER_HITZE && !closedRoom(raum) && RAUM_KACHELN[raum].some(kachel => ZUSTAND.m.fire[kachel]) && !ZUSTAND.m.fo[raum];

// Prüft, ob der Raum Abluft hat (offenes Fenster oder liegt am Lüfterweg).
// Sucht ein nicht geschlossenes Fenster des Raums oder eine Raumkachel im Luftstrom.
const ventRoom = (raum, luftstrom) => RAUM_FENSTER[raum].some(fenster => ZUSTAND.m.wins[fenster] !== 'zu') || (luftstrom && RAUM_KACHELN[raum].some(kachel => luftstrom[kachel]));

// Liefert die ausgelegte Schlauchlänge in Kacheln.
// Zählt die Kacheln des Schlauchwegs ohne die Startkachel.
const hoseLen = () => ZUSTAND.m.hose.length - 1;

// Zieht Schlauch oder Leine zur Kachel ziel nach und liefert den neuen Verlauf.
// Sie liegt genau dort, wo der Trupp gelaufen ist: Schritt für Schritt zurück auf ihr wird sie eingeholt, sonst wird sie länger.
// Schleifen und Knoten im Haus sind gewollt, das ist in echt auch so. Von selbst strafft sich nichts, nur mit „Schlauch gerade ziehen“.
function leitungNachziehen(leitung, ziel) {
  if (leitung[leitung.length - 1] === ziel) return leitung;
  return leitung.length >= 2 && leitung[leitung.length - 2] === ziel ? leitung.slice(0, -1) : [...leitung, ziel]
}

// Zieht eine Leitung gerade, soweit nichts im Weg ist: An Möbeln, Wänden und Feuer bleibt sie hängen.
// Sucht Ausbuchtungen (hin, geradeaus, zurück) und schiebt sie Feld für Feld zusammen, wenn alle Felder darunter frei sind.
// Beide Enden bleiben, wo sie sind. Jeder Schritt kürzt um 2 m; bleibt keine Ausbuchtung übrig, ist es der kürzeste Verlauf.
function leitungStraffen(leitung) {
  const frei = kachel => canWalk(kachel) && !ZUSTAND.m.fire[kachel];
  let weg = leitung;
  for (let i = 0; i < weg.length - 2; i++) {
    const hin = weg[i + 1] - weg[i];
    let j = i + 1;
    if (weg[j + 1] !== weg[i]) {
      // Geradeaus weiter, solange das Feld darunter frei ist
      const quer = weg[j + 1] - weg[j];
      if (quer === hin) continue;
      while (j + 1 < weg.length && weg[j + 1] - weg[j] === quer && (weg[j + 1] - hin === weg[j + 2] || frei(weg[j + 1] - hin))) j++
    }
    if (weg[j + 1] - weg[j] !== -hin) continue;
    weg = [...weg.slice(0, i + 1), ...weg.slice(i + 2, j).map(kachel => kachel - hin), ...weg.slice(j === i + 1 ? j + 2 : j + 1)];
    i = -1
  }
  return weg
}

// Prüft, ob eine Person noch lebt (Zustand gerundet über 0 %, so wie im Bericht).
const lebt = person => Math.round(person.hp / 5) > 0;

// Zieht einer Person Gesundheit ab. Kinder sterben nie: Bei ihnen bleibt immer 1 % (5 von 500) übrig.
const personVerletzen = (person, schaden) => person.hp = Math.max(person.k === 'child' ? 5 : 0, person.hp - schaden);

// Liefert den Grund-Luftverbrauch durchs Gewicht der Ausrüstung.
// Je volle 12,5 kg kommt 1 bar pro Runde dazu.
const breathBase = () => Math.floor(weight(ZUSTAND.m.kit) / 12.5);

// Formatiert eine Zahl als bar-Angabe mit Komma.
// Rundet auf eine Nachkommastelle und ersetzt den Punkt durch ein Komma.
const barText = zahl => String(Math.round(zahl * 10) / 10).replace('.', ',');

// Liefert die Kosten eines Schritts auf die Zielkachel als [Aktionspunkte, Luft].
// Tragen einer Person und dichter Rauch machen den Schritt teurer.
function stepCost(ziel) {
  const einsatz = ZUSTAND.m;

  if (einsatz.carry >= 0) return [einsatz.kit.tuch ? 2 : 3, 3];
  if (!isOut(ziel) && einsatz.smoke[ziel] >= 2) return [2, 2];

  return [1, 1]
}

// Bestimmt den Raum auf der anderen Seite der Tür (vom Truppführer aus gesehen).
// Vergleicht den Raum des Truppführers mit beiden Türseiten, sonst entscheidet der Abstand.
function otherRoom(tuerKachel) {
  const feld = MAP[tuerKachel],
    einsatz = ZUSTAND.m;
  if (!feld.sides) return null;

  const hier = MAP[einsatz.tf].room;
  const [raumA, raumB] = feld.sides.map(seite => MAP[seite].room);

  if (hier && raumA === hier) return raumB;
  if (hier && raumB === hier) return raumA;

  return kachelAbstand(feld.sides[0], einsatz.tf) <= kachelAbstand(feld.sides[1], einsatz.tf) ? raumB : raumA
}

// Liefert den Funkrufnamen des Trupps: „Angriffstrupp <Name>“ (Computer-Trupp im Zuschauen-Modus).
// Setzt den Namen aus dem Profil an, wenn einer gespeichert ist.
const truppName = () => ZUSTAND.watch ? 'Computer-Trupp' : 'Angriffstrupp' + (SPIELSTAND.prof.name ? ' ' + SPIELSTAND.prof.name : '');

// Schreibt einen Funkspruch oder eine Meldung ins Funkprotokoll.
// Hängt die Nachricht mit Runde an, kürzt die Liste auf 40, stoppt ggf. den Automatik-Lauf und spielt den passenden Ton.
// art: tf = Trupp, ff = Fahrzeugführer, zf = Zugführer, el = Einsatzleiter, asu = Atemschutzüberwachung, warn = Warnung, nb = Nachbar
function say(art, text) {
  const einsatz = ZUSTAND.m;
  if (!einsatz) return;

  if (ZUSTAND.sim && art !== 'warn') art = 'sim';
  if (typeof AUTO_LAUF !== 'undefined' && AUTO_LAUF && autoStopp(art, text)) AUTO_LAUF.stop = true;

  einsatz.msgs.push({
    t: art,
    x: text,
    r: einsatz.round,
    b: einsatz.batch | 0
  });
  if (einsatz.msgs.length > 40) einsatz.msgs.shift();
  funkSichtbar = true;

  if (art === 'el' || art === 'ff' || art === 'zf' || art === 'asu') GERAEUSCHE.radio();
  if (art === 'warn') GERAEUSCHE.warn()
}

// Markiert das Spielfeld als geändert, damit es beim nächsten Bild neu aufgebaut wird.
// Erhöht dazu die Zeichen-Version des Einsatzes.
const neuZeichnen = () => ZUSTAND.m.ver++;

/* ---------- Glutnester ----------
   Brennt ein Feld schon länger als GLUT_AB Runden, schlägt der erste Löschstrahl nur die Flammen nieder: Es bleibt
   ein Glutnest. Es breitet sich nicht aus und heizt nicht, flammt aber nach GLUT_MIN bis GLUT_MAX Runden (zufällig) wieder auf, wenn es
   niemand nachlöscht. Das Feuer ist erst aus, wenn auch alle Glutnester aus sind (brandAktiv). */
const GLUT_AB = 3,
  GLUT_MIN = 3,
  GLUT_MAX = 6;
const glutDauer = () => GLUT_MIN + Math.floor(zufallsZahl() * (GLUT_MAX - GLUT_MIN + 1));

// Brennt oder glimmt es noch irgendwo?
const brandAktiv = einsatz => einsatz.fire.some(Boolean) || einsatz.glut.some(Boolean);

// Steht oder liegt jemand auf dem Glutnest?
function glutBesetzt(kachel) {
  const { tf, tm, rt, persons } = ZUSTAND.m;
  return kachel === tf || kachel === tm || (!!rt && rt.st !== 'ready' && (rt.a === kachel || rt.b === kachel)) || persons.some(person => person.i === kachel && !['out', 'hidden', 'carried'].includes(person.st))
}

// Runden, nach denen Rauch ohne Feuer von allein eine Stufe dünner wird
const RAUCH_ABZUG = 10;

// Einmal je Runde: Brenndauer zählen und Glutnester ohne Nachlöschen wieder aufflammen lassen.
function glutRunde(silent) {
  const einsatz = ZUSTAND.m;
  let sichtbar = false;
  for (let kachel = 0; kachel < KACHEL_ANZAHL; kachel++) {
    if (einsatz.fire[kachel]) einsatz.brennt[kachel]++;
    if (!einsatz.glut[kachel] || --einsatz.glut[kachel] > 0) continue;
    // Unter dem Trupp, dem Schlauchtrupp und Personen flammt nichts auf, erst wenn das Feld frei ist
    if (glutBesetzt(kachel)) {
      einsatz.glut[kachel] = 1;
      continue
    }
    einsatz.fire[kachel] = 1;
    einsatz.burnt[kachel] = 0;
    einsatz.brennt[kachel] = GLUT_AB + 1;
    if (einsatz.vis[kachel]) sichtbar = true;
    neuZeichnen()
  }
  if (sichtbar && !silent) say('warn', 'Achtung, ein Glutnest flammt wieder auf!')
}

/* ---------- Welt: Feuer, Hitze, Rauch ---------- */
/** Rechnet eine Runde der Welt: Feuer breitet sich aus, Räume heizen auf oder kühlen ab,
 *  Rauch zieht durch offene Türen, über den Lüfter und aus Fenstern, Fenster platzen
 *  bei großer Hitze, Personen verlieren im Rauch Zustand.
 *  Arbeitet die Schritte nacheinander ab: Feuer, Türen, Hitze, Rauch, Lüfter, Fenster, Personen, Katze.
 *  silent = true beim Vorbrennen vor Einsatzbeginn (keine Meldungen). */
function weltRunde(silent) {
  abzeichenRunde(ZUSTAND.m);
  const einsatz = ZUSTAND.m,
    rauch = einsatz.smoke,
    stroemung = fanFlow(),
    luftstrom = stroemung && stroemung.path || null,
    // Gegen den Luftstrom des Lüfters breitet sich Rauch nicht aus (quelle strömt in ziel hinein)
    gegenStrom = (ziel, quelle) => stroemung && stroemung.nx && stroemung.nx[quelle] === ziel;
  einsatz.tick = (einsatz.tick | 0) + 1;
  einsatz.puffs = [];
  const ursache = rauchUrsachen(einsatz),
    rauchStart = rauch.slice();

  // Selbstschließende Türen (Brandschutztür) fallen zu, sobald nichts mehr darin ist (kein Holzkeil, kein Schlauch, keine Leine, kein Rauchvorhang, niemand darin)
  for (const tuerKachel of DOORS) {
    const tuer = einsatz.doors[tuerKachel];
    if (MAP[tuerKachel].haus || !tuerArt(tuer).schliesst || tuer.st !== 'open' || tuer.keil || tuer.v || tuerKachel === einsatz.tf || tuerKachel === einsatz.tm) continue;
    if (einsatz.cat && einsatz.cat.i === tuerKachel && einsatz.cat.st === 'free') continue;
    if (schliessenGrund(tuerKachel)) continue;
    tuer.st = 'closed';
    neuZeichnen()
  }

  glutRunde(silent);

  // Feuer: brennende Kacheln sammeln
  const brennendeKacheln = [];
  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (einsatz.fire[i]) brennendeKacheln.push(i);

  const getroffeneTueren = new Set(),
    neuesFeuer = [];
  for (const feuerKachel of brennendeKacheln)
    for (const nachbar of nachbarKacheln(feuerKachel)) {
      const feld = MAP[nachbar];
      // Geschlossene Türen und Türen mit Rauchvorhang halten das Feuer auf, bis sie durchbrennen
      if (feld.t === 'door' && !feld.haus && (!doorOpen(nachbar) || einsatz.doors[nachbar].v)) {
        getroffeneTueren.add(nachbar);
        continue
      }
      if (!fireSpace(nachbar) || einsatz.fire[nachbar] || einsatz.burnt[nachbar] || nachbar === einsatz.tf || nachbar === einsatz.tm) continue;

      const raum = feld.room || MAP[feuerKachel].room;
      // Ohne Sauerstoff kommt das Feuer nur jede zweite Runde voran
      if (ohneSauerstoff(raum) && einsatz.tick % 2) continue;
      einsatz.expo[nachbar]++;
      let schwelle = zuendSchwelle(nachbar);
      if (raum && closedRoom(raum)) schwelle++;
      if (raum && ventRoom(raum, luftstrom)) schwelle--;

      // Der Lüfter treibt das Feuer zur Abluftöffnung hin und drückt es von der Haustür weg
      if (stroemung && stroemung.nx) {
        if (stroemung.nx[feuerKachel] === nachbar) schwelle--;
        else if (stroemung.nx[nachbar] === feuerKachel) schwelle++
      }

      if (einsatz.expo[nachbar] >= Math.max(1, schwelle)) neuesFeuer.push(nachbar)
    }

  // Ein Rauchvorhang brennt nach 3 Runden mit Feuer davor durch; danach ist er verloren und die Tür wieder offen
  // Geschlossene Türen am Feuer brennen durch (Treffer je Türart und Grad: TUER_WERTE, z. B. Mittel: Holztür 7, Wohnungstür 15, Brandschutztür 30)
  getroffeneTueren.forEach(tuerKachel => {
    const tuer = einsatz.doors[tuerKachel];
    if (tuer.v && doorOpen(tuerKachel)) {
      tuer.vBrand = (tuer.vBrand | 0) + 1;
      if (tuer.vBrand >= 3) {
        tuer.v = false;
        tuer.vBrand = 0;
        einsatz.vUsed--;
        einsatz.vBurnt = (einsatz.vBurnt | 0) + 1;
        neuZeichnen();
        if (!silent) say('tm', 'Achtung, der Rauchvorhang ist durchgebrannt!')
      }
      return
    }
    tuer.burn++;
    if (tuer.burn >= tuerArt(tuer).feuer) {
      tuer.st = 'burnt';
      tuer.v = false;
      neuZeichnen();
      if (!silent) say('ff', 'Achtung: Eine Tür ist durchgebrannt! Das Feuer frisst sich weiter.')
    }
  });
  neuesFeuer.forEach(kachel => einsatz.fire[kachel] = 1);

  // Hitze zieht durch offene Türen in kühlere Nachbarräume (meist in den Flur)
  const hitzeAlt = Object.assign({}, einsatz.heat),
    hitzeZufluss = {};
  for (const tuerKachel of DOORS) {
    const feld = MAP[tuerKachel];
    if (feld.haus || !doorOpen(tuerKachel)) continue;
    const [raumA, raumB] = feld.sides.map(seite => MAP[seite].room);
    if (!raumA || !raumB || raumA === raumB) continue;
    const [heiss, kalt] = hitzeAlt[raumA] >= hitzeAlt[raumB] ? [raumA, raumB] : [raumB, raumA];
    hitzeZufluss[kalt] = Math.max(hitzeZufluss[kalt] || 0, (hitzeAlt[heiss] - hitzeAlt[kalt]) * .35)
  }

  // Hitze je Raum: aufheizen bei Feuer, sonst abkühlen; Rollover, Flashover und platzende Fenster
  for (const raum in RAUM_NAME) {
    const feuerZahl = RAUM_KACHELN[raum].filter(kachel => einsatz.fire[kachel]).length,
      geschlossen = closedRoom(raum);
    if (hitzeZufluss[raum]) einsatz.heat[raum] = Math.min(12, einsatz.heat[raum] + hitzeZufluss[raum]);
    const luftarm = ohneSauerstoff(raum),
      hoechstens = luftarm && feuerZahl ? Math.max(BRAND.bd, einsatz.heat[raum]) : 12;
    einsatz.heat[raum] = Math.max(0, Math.min(hoechstens, einsatz.heat[raum] + (feuerZahl ? BRAND.hf * (geschlossen ? 1 : .5) * Math.min(3, 1 + feuerZahl / 3) : -1)));
    if (einsatz.cool[raum] > 0) einsatz.cool[raum]--;

    // Sauerstoff: Ein geschlossener Brandraum wird luftarm, mit frischer Luft erholt er sich
    if (!einsatz.luftarm) einsatz.luftarm = {};
    if (!geschlossen) einsatz.luftarm[raum] = Math.max(0, (einsatz.luftarm[raum] | 0) - 1);
    else if (feuerZahl) einsatz.luftarm[raum] = Math.min(LUFTARM_MAX, (einsatz.luftarm[raum] | 0) + 1);

    // Flashover erst, wenn der Rollover schon mindestens zwei ganze Runden sichtbar war (Vorwarnung)
    if (rollover(raum)) {
      if (einsatz.rollAt[raum] == null) einsatz.rollAt[raum] = einsatz.tick
    } else if (!feuerZahl || geschlossen) delete einsatz.rollAt[raum];
    if (einsatz.heat[raum] >= BRAND.fo && !VERKEHRSWEGE.has(raum) && !einsatz.fo[raum] && !geschlossen && feuerZahl && einsatz.rollAt[raum] != null && einsatz.tick - einsatz.rollAt[raum] >= 3) flashoverRoom(raum, silent);

    // Fenster halten eine Weile durch: Sie platzen erst nach einigen Runden mit Hitze ab FENSTER_HITZE im Raum
    // (Leicht 9, Mittel 7, Schwer 6 Runden: DIFF.fenster; kühlt der Raum ab, erholt sich der Zähler langsam).
    // Im heißen, luftarmen Raum leiden sie halb so schnell
    if (!einsatz.fensterHitze) einsatz.fensterHitze = {};
    einsatz.fensterHitze[raum] = einsatz.heat[raum] >= FENSTER_HITZE ? (einsatz.fensterHitze[raum] | 0) + 1 : luftarm && feuerZahl && einsatz.heat[raum] >= BRAND.bd ? (einsatz.fensterHitze[raum] | 0) + (einsatz.tick % 2) : Math.max(0, (einsatz.fensterHitze[raum] | 0) - 1);
    if (einsatz.fensterHitze[raum] >= einsatzSchwellen().fenster) RAUM_FENSTER[raum].forEach(fenster => {
      if (einsatz.wins[fenster] === 'zu') {
        einsatz.wins[fenster] = 'geplatzt';
        neuZeichnen();
        if (!silent) {
          say('ff', `Fenster ${RAUM_NAME_IN[raum]} ist geplatzt! Das Feuer bekommt frische Luft.`);
          GERAEUSCHE.boom()
        }
      }
    })
  }

  // Rauch: Brandräume merken, Feuer und Nachbarkacheln voll verrauchen
  const brandRaeume = new Set();
  let brenntIrgendwo = false;
  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (einsatz.fire[i]) {
      brenntIrgendwo = true;
      if (MAP[i].room) brandRaeume.add(MAP[i].room)
    }
  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (einsatz.fire[i]) {
      rauch[i] = 3;
      ursache[i] = 0;
      for (const nachbar of nachbarKacheln(i))
        if (smokeSpace(nachbar) && !isOut(nachbar)) {
          // Brennt die offene Tür selbst, kommt der Rauch dahinter trotzdem durch die vom Trupp geöffnete Tür
          if (rauch[nachbar] < 3) ursache[nachbar] = rauchErbe(i, nachbar);
          rauch[nachbar] = 3
        }
    }

  // Rauch wandert je Runde höchstens rauchSchritte Felder, aus dem Brandraum hinaus nur rauchSchritte − 1
  const rauchSchritte = BRAND.smk;
  for (let schritt = 0; schritt < rauchSchritte; schritt++) {
    const neuerRauch = [];
    for (let i = 0; i < KACHEL_ANZAHL; i++)
      if (rauch[i] > 0 && smokeSpace(i))
        for (const nachbar of nachbarKacheln(i))
          if (rauch[nachbar] === 0 && !isOut(nachbar) && smokeSpace(nachbar) && !gegenStrom(i, nachbar) && (schritt < rauchSchritte - 1 || (brandRaeume.has(MAP[i].room) && MAP[nachbar].room === MAP[i].room))) neuerRauch.push([nachbar, i]);
    neuerRauch.forEach(([kachel, quelle]) => {
      if (!rauch[kachel]) ursache[kachel] = rauchErbe(quelle, kachel);
      else ursache[kachel] = Math.max(ursache[kachel], rauchErbe(quelle, kachel));
      rauch[kachel] = brandRaeume.has(MAP[kachel].room) ? 2 : 1
    })
  }

  // Rauch verdichtet sich: im Brandraum stark, sonst angeglichen an dichtere Nachbarn
  if (brenntIrgendwo) {
    const rauchAlt = rauch.slice();
    for (let i = 0; i < KACHEL_ANZAHL; i++) {
      if (!rauchAlt[i] || isOut(i)) continue;
      const raum = MAP[i].room;
      if (raum && brandRaeume.has(raum)) {
        rauch[i] = Math.min(3, rauchAlt[i] + BRAND.smg);
        continue
      }
      let maxNachbar = 0,
        dichtester = -1;
      for (const nachbar of nachbarKacheln(i))
        if (smokeSpace(nachbar) && !gegenStrom(nachbar, i) && rauchAlt[nachbar] > maxNachbar) {
          maxNachbar = rauchAlt[nachbar];
          dichtester = nachbar
        }
      if (maxNachbar > rauchAlt[i]) {
        rauch[i] = Math.min(3, rauchAlt[i] + 1);
        ursache[i] = Math.max(ursache[i], rauchErbe(dichtester, i))
      }
    }
  }

  // Rauch drückt durch geschlossene Türen (Türritzen); wie schnell, hängt von Türart und Grad ab (TUER_WERTE).
  // Wohnungs- und Brandschutztüren sind erst dicht; die Runden mit dichtem Rauch an der Tür zählen mit (rauchRunden).
  for (const tuerKachel of DOORS) {
    const feld = MAP[tuerKachel];
    if (feld.haus) continue;
    const tuer = einsatz.doors[tuerKachel],
      art = tuerArt(tuer);
    if (doorOpen(tuerKachel) && !tuer.v) continue;
    if (art.dicht) {
      if (feld.sides.some(seite => rauch[seite] >= 2)) tuer.rauchRunden = (tuer.rauchRunden | 0) + 1;
      if (tuer.rauchRunden <= art.dicht) continue
    }
    const ritzenTakt = art.takt;
    [
      [0, 1],
      [1, 0]
    ].forEach(([von, nach]) => {
      const quelle = feld.sides[von],
        ziel = feld.sides[nach];
      if (isOut(ziel)) return;
      if (rauch[quelle] >= 2) {
        tuer.sp[von]++;
        if (tuer.sp[von] >= ritzenTakt) {
          tuer.sp[von] = 0;
          if (!rauch[ziel]) ursache[ziel] = ursache[quelle];
          rauch[ziel] = Math.min(3, rauch[ziel] + 1)
        }
      }
    })
  }

  // Lüfter ohne Abluftöffnung: Überdruck drückt Rauch durch geschlossene Türen in saubere Räume
  if (stroemung && stroemung.press) {
    const druckAbstand = stroemung.press;
    for (const tuerKachel of DOORS) {
      const feld = MAP[tuerKachel];
      if (feld.haus) continue;
      const tuer = einsatz.doors[tuerKachel];
      if (doorOpen(tuerKachel) && !tuer.v) continue;
      if (tuerArt(tuer).dicht && (tuer.rauchRunden | 0) <= tuerArt(tuer).dicht) continue;
      feld.sides.forEach((quelle, seite) => {
        const ziel = feld.sides[1 - seite];
        if (isOut(ziel) || druckAbstand[quelle] < 0 || druckAbstand[ziel] >= 0 || !rauch[quelle]) return;
        const raum = MAP[ziel].room;
        if (raum && raum !== einsatz.fireRoom && RAUM_KACHELN[raum].every(kachel => !rauch[kachel])) {
          if (!einsatz.fanBad[raum]) {
            einsatz.fanBad[raum] = 1;
            // Von draußen sieht das niemand: nur im Brandverlauf wird es erklärt, im Einsatz muss der Trupp es selbst bemerken
            if (!silent && ZUSTAND.sim) say('sim', `Keine Abluftöffnung – der Lüfter drückt Rauch durch die Türritzen. Jetzt ist es auch ${RAUM_NAME_IN[raum]} verraucht.`)
          }
        }
        ursache[ziel] = KONT_LUEFTER;
        rauch[ziel] = Math.min(3, rauch[ziel] + 1);
        einsatz.puffs.push([tuerKachel, ziel])
      })
    }
  }

  // Offene Fenster lassen Rauch in ihrer Nähe abziehen
  const rauchVorher = rauch.slice();
  WINS.forEach(fenster => {
    if (einsatz.wins[fenster] === 'zu') return;
    const innen = MAP[fenster].ins;
    for (const kachel of RAUM_KACHELN[MAP[fenster].wroom])
      if (kachelAbstand(kachel, innen) <= 2 && rauch[kachel]) rauch[kachel]--
  });

  if (luftstrom) {
    // Kraft des Lüfters: 2 Felder pro Runde, geteilt durch die Zahl der offenen Fenster
    einsatz.fanAcc = (einsatz.fanAcc || 0) + 2 / stroemung.k;
    const rauchfrei = {};
    for (const raum in RAUM_NAME) rauchfrei[raum] = RAUM_KACHELN[raum].every(kachel => !rauch[kachel]);
    while (einsatz.fanAcc >= 1) {
      einsatz.fanAcc--;
      for (const raum of fanPush(stroemung)) {
        if (!rauchfrei[raum] || raum === einsatz.fireRoom || einsatz.fanThru[raum]) continue;
        einsatz.fanThru[raum] = 1;
        if (!silent && ZUSTAND.sim) say('sim', `Der Lüfter zieht den Rauch ${RAUM_NAME_IN[raum]} zum Fenster hinaus – dort ist es jetzt auch verraucht.`)
      }
    }
  }

  // Rauch baut sich ab: an der Haustür jede Runde
  for (const kachel of HAUS_ZUGAENGE)
    if (rauch[kachel]) rauch[kachel]--;

  // Keller (LEVEL.zaeh): Rauch zieht nur jede zweite Runde ab
  if (LEVEL.zaeh && einsatz.tick % 2)
    for (let i = 0; i < KACHEL_ANZAHL; i++)
      if (rauch[i] < rauchVorher[i]) rauch[i] = rauchVorher[i];

  // Ohne Feuer wird der Rauch von allein nur langsam dünner: alle RAUCH_ABZUG Runden eine Stufe. Lüften geht viel schneller.
  if (!brenntIrgendwo) {
    einsatz.clear++;
    if (einsatz.clear % RAUCH_ABZUG === 0)
      for (let i = 0; i < KACHEL_ANZAHL; i++)
        if (rauch[i]) rauch[i]--
  }
  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (isOut(i) || !smokeSpace(i)) rauch[i] = 0;

  // Kontamination: Bodenkacheln, die durch den Trupp (offene Tür, Lüfter) dichten Rauch bekommen haben
  einsatz.kont = einsatz.kont || {};
  einsatz.kontRaum = einsatz.kontRaum || {};
  const neueKontRaeume = [];
  let neuKontaminiert = false;
  for (let i = 0; i < KACHEL_ANZAHL; i++) {
    if (!rauch[i]) {
      ursache[i] = 0;
      continue
    }
    const raum = MAP[i].room;
    if (!ursache[i] || einsatz.kont[i] || rauch[i] < 2 || rauchStart[i] >= 2 || MAP[i].t !== 'floor' || !raum || raum === einsatz.fireRoom || brandRaeume.has(raum)) continue;
    einsatz.kont[i] = ursache[i];
    if (!einsatz.kontRaum[raum]) {
      einsatz.kontRaum[raum] = ursache[i];
      neueKontRaeume.push(raum)
    }
    neuKontaminiert = true
  }
  if (neuKontaminiert) neuZeichnen();
  // Jeder Raum zählt einmal als Strafe im Bericht, deshalb auch einmal melden
  if (neueKontRaeume.length && !silent && !ZUSTAND.sim && !UEBUNG.aktiv) {
    // Räume, die der Trupp noch nicht kennt, werden nicht verraten
    const bekannt = neueKontRaeume.filter(raum => RAUM_KACHELN[raum].some(kachel => einsatz.seen[kachel])).map(raum => RAUM_NAME_IN[raum] || RAUM_NAME[raum]),
      unbekannt = neueKontRaeume.length - bekannt.length;
    if (unbekannt) bekannt.push(unbekannt === 1 ? 'in einem unbekannten Raum' : 'in unbekannten Räumen');
    say('ff', `Kontamination: Durch ${neueKontRaeume.some(raum => einsatz.kontRaum[raum] === KONT_LUEFTER) ? 'den Lüfter' : 'die offene Tür'} zieht dichter Rauch weiter, jetzt auch ${bekannt.join(' und ')}.`)
  }

  // Personen verlieren im Rauch und am Feuer Gesundheit, Gehende brechen ggf. zusammen
  einsatz.persons.forEach(person => {
    if (person.st === 'out') return;
    const ort = person.st === 'carried' ? einsatz.tf : person.st === 'hidden' ? ersteMoebelKachel(person.furn) : person.i;
    if (ort == null) return;

    // Im Rauch verlieren Personen je nach Schwierigkeit schneller Gesundheit (hpf)
    // Die Fluchthaube hält leichten und dichten Rauch ganz ab, sehr dichten nur zum Teil; gegen Hitze hilft sie nicht
    let schaden = ([0, 5, 20, 35][rauch[ort]] || 0) * einsatzSchwellen().hpf;
    if (person.hood) schaden = rauch[ort] >= 3 ? Math.round(schaden * HAUBE_DURCHLASS) : 0;
    schaden += hitzeSchaden(ort);
    // Bewusstlose bauen auch ohne Rauch langsam ab (DIFF.ohnmacht), bis sie beim Rettungsdienst sind
    if (!silent && (person.st === 'lying' || person.st === 'carried' || (person.st === 'rt' && !einsatz.rt.fuehrt))) schaden += einsatzSchwellen().ohnmacht;
    if (schaden) personVerletzen(person, schaden);

    // Kinder halten sich immer am Trupp fest, sie brechen nicht zusammen
    if (!silent && person.k !== 'child' && (person.st === 'crouch' || person.st === 'follow') && person.hp < 250) {
      const personNr = einsatz.persons.indexOf(person);
      einsatz.fol = einsatz.fol.filter(nr => nr !== personNr);
      person.st = 'lying';
      if (person.found) say('warn', 'Die Person bricht zusammen! Jetzt muss sie getragen werden.')
    }
  });

  if (!silent) {
    gasCheck();
    selfRescue()
  }

  // Die Katze flieht vor Feuer oder wechselt unbeobachtet manchmal den Platz
  const katze = einsatz.cat;
  if (katze && katze.st === 'free' && (einsatz.fire[katze.i] || (!einsatz.vis[katze.i] && zufallsZahl() < .12))) {
    const ziele = RAUM_KACHELN[MAP[katze.i].room].filter(kachel => walkable(kachel) && !personAt(kachel) && !einsatz.fire[kachel]);
    if (ziele.length) katze.i = zufallsElement(ziele)
  }
}

/* ---------- Gasflaschen ----------
   Steht Feuer höchstens 2 Felder neben einer Gasflasche, heizt sie sich auf (h).
   Nur auf Leicht (DIFF.warn) warnt der Truppmann. Kühlen (Sprühstoß) setzt h zurück und schützt
   3 Runden, Hinaustragen entfernt sie. Explosion auf allen Graden ab h BRAND.gas:
   Feuer ringsum, wer daneben steht, löst einen Atemschutznotfall aus. */

// Liefert die Kachel, auf der die Gasflasche (Möbelstück) steht.
// Reicht die Anfrage an ersteMoebelKachel weiter.
const gasTile = moebel => ersteMoebelKachel(moebel);

// Prüft, ob Feuer höchstens 2 Felder neben der Gasflasche brennt.
// Geht alle Kacheln durch und misst den größeren Achsenabstand zur Flasche.
const gasHot = moebel => {
  const einsatz = ZUSTAND.m,
    flaschenKachel = gasTile(moebel);

  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (einsatz.fire[i] && Math.max(Math.abs(kachelSpalte(i) - kachelSpalte(flaschenKachel)), Math.abs(kachelZeile(i) - kachelZeile(flaschenKachel))) <= 2) return true;

  return false
};

// Lässt alle Gasflaschen je Runde aufheizen oder abkühlen und löst ggf. die Explosion aus.
// Zählt Kühlschutz herunter, erhöht die Hitze bei Feuer in der Nähe, warnt (nur Leicht) einmal und vergleicht mit BRAND.gas.
function gasCheck() {
  const einsatz = ZUSTAND.m;
  if (!einsatz.gas) return;

  for (const moebel of GASFLASCHEN) {
    const flasche = einsatz.gas[moebel];
    if (!flasche || flasche.st !== 'ok') continue;
    if (flasche.cool > 0) {
      flasche.cool--;
      flasche.h = 0;
      continue
    }

    if (gasHot(moebel)) flasche.h++;
    else flasche.h = Math.max(0, flasche.h - 1);

    if (flasche.h && !flasche.warn && einsatzSchwellen().warn) {
      flasche.warn = 1;
      say(ZUSTAND.sim ? 'sim' : 'tm', ZUSTAND.sim ? `${GASFLASCHEN_ARTEN[MOEBEL_LISTE[moebel][0]]} im Brandbereich – sie heizt sich auf.` : `Gasflasche im Brandbereich! ${GASFLASCHEN_ARTEN[MOEBEL_LISTE[moebel][0]]} heizt sich auf!`)
    }
    if (flasche.h >= BRAND.gas) gasBoom(moebel)
  }
}

// Lässt eine Gasflasche explodieren.
// Setzt ringsum Feuer und dichten Rauch, verletzt Personen daneben, meldet es und löst ggf. einen Atemschutznotfall aus.
function gasBoom(moebel) {
  const einsatz = ZUSTAND.m,
    flaschenKachel = gasTile(moebel),
    abstand = kachel => Math.max(Math.abs(kachelSpalte(kachel) - kachelSpalte(flaschenKachel)), Math.abs(kachelZeile(kachel) - kachelZeile(flaschenKachel)));
  einsatz.gas[moebel].st = 'boom';

  for (let i = 0; i < KACHEL_ANZAHL; i++)
    if (abstand(i) <= 2 && !isOut(i)) {
      if (fireSpace(i) && !einsatz.burnt[i] && i !== einsatz.tf && i !== einsatz.tm) einsatz.fire[i] = 1;
      if (smokeSpace(i)) einsatz.smoke[i] = 3
    }
  einsatz.persons.forEach(person => {
    if ((person.st === 'lying' || person.st === 'crouch' || person.st === 'follow') && abstand(person.i) <= 1) personVerletzen(person, 300)
  });

  say('warn', `Gasflasche explodiert (${GASFLASCHEN_ARTEN[MOEBEL_LISTE[moebel][0]]})! Das Feuer breitet sich schlagartig aus.`);
  if (typeof GERAEUSCHE !== 'undefined' && GERAEUSCHE.boom) GERAEUSCHE.boom();
  neuZeichnen();
  if (!ZUSTAND.sim && (abstand(einsatz.tf) <= 1 || abstand(einsatz.tm) <= 1) && atemschutzNotfall('Gasflasche explodiert')) endMission()
}

/* ---------- Selbstrettung ----------
   Personen mit p.flee (z. B. Gäste) gehen selbst hinaus, solange sie ansprechbar
   sind und ein Weg ohne Feuer und ohne sehr dichten Rauch frei ist: 2 Felder pro Runde. */
// Lässt fluchtfähige Personen selbstständig ins Freie gehen.
// Sucht je Person per Breitensuche einen sicheren Weg nach draußen und setzt sie einen Schritt weiter.
function selfRescue() {
  const einsatz = ZUSTAND.m;

  einsatz.persons.forEach((person, personNr) => {
    if (!person.flee || person.st !== 'crouch' || person.hp < 250 || einsatz.fol.includes(personNr)) return;

    const frei = kachel => (isOut(kachel) || walkable(kachel)) && !einsatz.fire[kachel] && (isOut(kachel) || einsatz.smoke[kachel] < 3) && kachel !== einsatz.tf && kachel !== einsatz.tm && !personAt(kachel) && !(einsatz.cat && einsatz.cat.i === kachel && einsatz.cat.st === 'free');
    const weg = breitensuche(person.i, kachel => isOut(kachel), frei);
    if (!weg || !weg.length) return;

    person.i = weg[Math.min(1, weg.length - 1)];
    if (isOut(person.i)) {
      person.st = 'out';
      person.self = 1;
      say('ff', `${person.n || 'Eine Person'} hat sich selbst ins Freie gerettet.`)
    }
  })
}

/* ---------- Sicht ---------- */
// Prüft, ob die Kachel die Sicht versperrt (Wände, geschlossene Türen, Fahrzeug, hohe Möbel).
// Unterscheidet nach Kachelart, Türzustand bzw. Rauchvorhang und Möbelhöhe.
function blocksSight(kachel) {
  const feld = MAP[kachel];

  if (feld.t === 'wall' || feld.t === 'win' || feld.t === 'truck') return true;
  if (feld.t === 'door') return !doorOpen(kachel) || !!ZUSTAND.m.doors[kachel].v;
  if (feld.f >= 0 && HOHE_MOEBEL[MOEBEL_LISTE[feld.f][0]]) return true;

  return false
}

// Liefert die Sichtkosten einer Kachel: Rauch begrenzt die Sichtweite.
// Draußen und mit eingeschalteter Wärmebildkamera kostenlos, sonst je nach Rauchstufe (Lampe hilft bei leichtem Rauch).
function sichtKosten(kachel) {
  const einsatz = ZUSTAND.m;

  if (isOut(kachel)) return 0;
  if (einsatz.wbk && einsatz.bat > 0) return 0;

  const stufe = einsatz.smoke[kachel];

  return [0, einsatz.kit.lampe ? .3 : .6, 4.5, 7][stufe]
}

// Berechnet, welche Kacheln der Trupp gerade sieht (vis) und schon gesehen hat (seen).
// Kürzeste Wege mit Sichtkosten bis 6,5 ab dem Truppführer, dazu Nachbar- und Diagonalkacheln, nahe Flammen und das Freie; findet dabei Personen.
function calcVis() {
  if (ZUSTAND.sim) {
    ZUSTAND.m.vis = Array(KACHEL_ANZAHL).fill(1);
    ZUSTAND.m.seen = Array(KACHEL_ANZAHL).fill(1);
    return
  }

  const einsatz = ZUSTAND.m,
    sicht = Array(KACHEL_ANZAHL).fill(0),
    abstand = Array(KACHEL_ANZAHL).fill(99),
    kandidaten = [einsatz.tf];
  abstand[einsatz.tf] = 0;

  while (kandidaten.length) {
    let besterIndex = 0;
    for (let j = 1; j < kandidaten.length; j++)
      if (abstand[kandidaten[j]] < abstand[kandidaten[besterIndex]]) besterIndex = j;
    const aktuell = kandidaten.splice(besterIndex, 1)[0];
    if (sicht[aktuell]) continue;
    sicht[aktuell] = 1;
    if (aktuell !== einsatz.tf && blocksSight(aktuell)) continue;
    for (const nachbar of nachbarKacheln(aktuell)) {
      const neuerAbstand = abstand[aktuell] + 1 + sichtKosten(nachbar);
      if (neuerAbstand <= 6.5 && neuerAbstand < abstand[nachbar]) {
        abstand[nachbar] = neuerAbstand;
        kandidaten.push(nachbar)
      }
    }
  }

  // Direkte Nachbarn immer, Diagonalen nur, wenn nicht beide Seiten versperrt sind
  for (const nachbar of nachbarKacheln(einsatz.tf)) sicht[nachbar] = 1;
  {
    const x = kachelSpalte(einsatz.tf),
      y = kachelZeile(einsatz.tf);
    for (const [dx, dy] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ]) {
      if (!imSpielfeld(x + dx, y + dy)) continue;
      const nebenX = kachelNr(x + dx, y),
        nebenY = kachelNr(x, y + dy);
      if (!blocksSight(nebenX) || !blocksSight(nebenY)) sicht[kachelNr(x + dx, y + dy)] = 1
    }
  } {
    // Flammen und Glutnester sieht man auch durch Rauch, wenn sie höchstens 4 Schritte entfernt sind
    const schritte = Array(KACHEL_ANZAHL).fill(99),
      warteschlange = [einsatz.tf];
    schritte[einsatz.tf] = 0;
    while (warteschlange.length) {
      const aktuell = warteschlange.shift();
      if (aktuell !== einsatz.tf && blocksSight(aktuell)) continue;
      for (const nachbar of nachbarKacheln(aktuell))
        if (schritte[nachbar] > schritte[aktuell] + 1 && schritte[aktuell] < 4) {
          schritte[nachbar] = schritte[aktuell] + 1;
          warteschlange.push(nachbar)
        }
    }
    for (let i = 0; i < KACHEL_ANZAHL; i++)
      if ((einsatz.fire[i] || einsatz.glut[i]) && schritte[i] <= 4) sicht[i] = 1
  }

  for (let i = 0; i < KACHEL_ANZAHL; i++) {
    if (isOut(i)) sicht[i] = 1;
    if (sicht[i]) einsatz.seen[i] = 1
  }
  einsatz.vis = sicht;

  einsatz.persons.forEach(person => {
    if ((person.st === 'lying' || person.st === 'crouch') && sicht[person.i] && !person.found) {
      person.found = true;
      say('tf', person.st === 'crouch' ? 'Person gefunden! Sie kauert in der Ecke und ist ansprechbar – nehmt sie mit.' : 'Person gefunden! Bewusstlos – sie muss getragen werden.');
      GERAEUSCHE.ok()
    }
  })
}

// Lässt die Katze erschrecken und einmal weglaufen, sobald sie sichtbar wird.
// Beim ersten Sichten springt sie auf eine ungesehene Kachel in einem anderen Katzenraum, beim zweiten gibt es nur eine Meldung.
function catCheck() {
  const einsatz = ZUSTAND.m,
    katze = einsatz.cat;
  if (!katze || katze.st !== 'free' || !einsatz.vis[katze.i]) return;

  if (!katze.ran) {
    katze.ran = true;
    const ziele = [];
    for (const raum of LEVEL.katze)
      if (raum !== MAP[katze.i].room)
        for (const kachel of RAUM_KACHELN[raum])
          if (walkable(kachel) && !einsatz.vis[kachel] && !einsatz.fire[kachel] && !personAt(kachel)) ziele.push(kachel);
    if (ziele.length) {
      katze.i = zufallsElement(ziele);
      say('tf', 'Nanu – eine schwarze Katze! Sie flitzt mit einem Fauchen davon …');
      GERAEUSCHE.cat()
    }
  } else if (!katze.seen2) {
    katze.seen2 = true;
    say('tf', 'Da sitzt die Katze und duckt sich. Schnell einfangen!')
  }
}

/* ---------- Wege ---------- */
// Findet den kürzesten Weg (nach Aktionspunkten) von einer Kachel zu einer Kachel, für die istZiel(kachel) wahr ist.
// Dijkstra-Suche über begehbare Kacheln mit den Schrittkosten; liefert { path, cost } oder null.
function dijkstra(von, istZiel) {
  const kosten = Array(KACHEL_ANZAHL).fill(1e9),
    vorgaenger = Array(KACHEL_ANZAHL).fill(-1),
    fertig = Array(KACHEL_ANZAHL).fill(0);
  kosten[von] = 0;

  for (;;) {
    let aktuell = -1,
      bestKosten = 1e9;
    for (let i = 0; i < KACHEL_ANZAHL; i++)
      if (!fertig[i] && kosten[i] < bestKosten) {
        bestKosten = kosten[i];
        aktuell = i
      }
    if (aktuell < 0) return null;

    if (istZiel(aktuell) && aktuell !== von) {
      const weg = [];
      for (let kachel = aktuell; kachel !== von; kachel = vorgaenger[kachel]) weg.unshift(kachel);
      return {
        path: weg,
        cost: kosten[aktuell]
      }
    }

    fertig[aktuell] = 1;
    for (const nachbar of nachbarKacheln(aktuell)) {
      if (!canWalk(nachbar)) continue;
      const schrittKosten = stepCost(nachbar)[0];
      if (kosten[aktuell] + schrittKosten < kosten[nachbar]) {
        kosten[nachbar] = kosten[aktuell] + schrittKosten;
        vorgaenger[nachbar] = aktuell
      }
    }
  }
}

// Liefert den Weg vom Truppführer zur Zielkachel.
// Ruft dijkstra mit genau dieser Kachel als Ziel auf.
const findPath = ziel => {
  const ergebnis = dijkstra(ZUSTAND.m.tf, kachel => kachel === ziel);

  return ergebnis && ergebnis.path
};

// Schätzt, wie viel Luft der Rückweg nach draußen braucht (für die Rückzugswarnung).
// Sucht den kürzesten Weg ins Freie und rechnet Schrittkosten plus Grundverbrauch je angefangene 6 AP.
function rueckwegLuft() {
  const einsatz = ZUSTAND.m;
  if (isOut(einsatz.tf)) return 0;

  const rueckweg = dijkstra(einsatz.tf, kachel => isOut(kachel));
  if (!rueckweg) return 0;

  return rueckweg.cost * 1.5 + Math.ceil(rueckweg.cost / 6) * (2 + breathBase())
}

// Misst den Abstand einer Kachel zu Schlauch oder Leine (Abstandsregel: höchstens 3 Felder vom Strahlrohr).
// Breitensuche bis 5 Schritte über begehbare bzw. Bodenkacheln; 9 = weiter weg.
function lineDist(kachel, schlauch, leine) {
  const ziele = new Set([...schlauch, ...leine]);
  if (ziele.has(kachel)) return 0;

  let rand = [kachel];
  const besucht = new Set(rand);
  for (let abstand = 1; abstand <= 5; abstand++) {
    const naechsterRand = [];
    for (const aktuell of rand)
      for (const nachbar of nachbarKacheln(aktuell)) {
        if (besucht.has(nachbar)) continue;
        besucht.add(nachbar);
        if (ziele.has(nachbar)) return abstand;
        if (walkable(nachbar) || MAP[nachbar].t === 'floor') naechsterRand.push(nachbar)
      }
    rand = naechsterRand
  }

  return 9
}

// Spielt einen Weg probeweise durch: reichen AP und Schlauch? Liefert Kosten und ggf. den Grund für ein Nein.
// Geht Schritt für Schritt mit Kopien von Schlauch und Leine durch und summiert AP und Luft.
function wegProbelauf(weg) {
  const einsatz = ZUSTAND.m;
  let restAp = einsatz.ap,
    luft = 0,
    schritte = 0,
    grund = '';
  let schlauch = einsatz.hose,
    leine = einsatz.leine;

  for (const kachel of weg) {
    const [apKosten, luftBasis] = stepCost(kachel);
    let luftFaktor = luftBasis;
    if (apKosten > restAp) {
      grund = 'Nicht genug AP für den ganzen Weg';
      break
    }

    if (einsatz.nozzle) {
      const neu = leitungNachziehen(schlauch, kachel),
        schlauchLaenge = neu.length - 1;
      if (schlauchLaenge > einsatz.maxHose && neu.length > schlauch.length) {
        grund = `Schlauch zu Ende (${einsatz.maxHose} m)`;
        break
      }
      // Schlauch einholen strengt mehr an als vorgehen
      luftFaktor = neu.length < schlauch.length ? 3 : Math.min(3, luftBasis + (schlauchLaenge >= 45 ? 2 : schlauchLaenge > 15 ? 1 : 0));
      schlauch = neu
    } else if (!isOut(kachel) && einsatz.leineOn) {
      const neu = leitungNachziehen(leine, kachel);
      if (neu.length - 1 <= LEINE_LAENGE) leine = neu
    }

    restAp -= apKosten;
    luft += apKosten * luftFaktor / 2;
    schritte++
  }

  return {
    k: schritte,
    ap: einsatz.ap - restAp,
    air: luft,
    why: grund
  }
}

// Geht einen Schritt und merkt sich dabei die Blickrichtung von Truppführer (dF) und Truppmann (dM).
// Ruft schrittAusfuehren auf und setzt die Richtung aus alter und neuer Kachel, wenn sich jemand bewegt hat.
function stepTo(ziel) {
  const einsatz = ZUSTAND.m,
    tfVorher = einsatz.tf,
    tmVorher = einsatz.tm;

  schrittAusfuehren(ziel);

  if (einsatz.tf !== tfVorher) einsatz.dF = richtungVon(tfVorher, einsatz.tf);
  if (einsatz.tm !== tmVorher) einsatz.dM = richtungVon(tmVorher, einsatz.tm)
}

// Geht einen Schritt: AP und Luft abziehen, Truppmann und geführte Personen folgen, Schlauch bzw. Leine verlängern.
// Passt erst Schlauch oder Leine an, zieht dann die Kosten ab, rückt die Kette nach und prüft beim Verlassen des Hauses den Restdruck.
function schrittAusfuehren(ziel) {
  const einsatz = ZUSTAND.m,
    tfAlt = einsatz.tf,
    [apKosten, luftBasis] = stepCost(ziel);
  let luftFaktor = luftBasis;

  if (einsatz.nozzle) {
    const vorher = einsatz.hose.length;
    einsatz.hose = leitungNachziehen(einsatz.hose, ziel);
    if (einsatz.hose.length < vorher) {
      luftFaktor = 3;
      if (hoseLen() < einsatz.maxHose) einsatz.hoseEnd = false
    } else {
      const schlauchLaenge = hoseLen();
      einsatz.hoseMax = Math.max(einsatz.hoseMax | 0, schlauchLaenge);
      luftFaktor = Math.min(3, luftBasis + (schlauchLaenge >= 45 ? 2 : schlauchLaenge > 15 ? 1 : 0));
      // Truppmann (zieht den Schlauch nach) meldet einmal, wenn die ganze Schlauchlänge verlegt ist
      if (schlauchLaenge >= einsatz.maxHose && !einsatz.hoseEnd) {
        einsatz.hoseEnd = true;
        say('tm', `„Schlauch ist zu Ende – alle ${einsatz.maxHose} m verlegt. Mit dem Strahlrohr reicht es nicht weiter.“`)
      }
    }
  } else if (einsatz.leineOn && !isOut(ziel)) {
    const neu = leitungNachziehen(einsatz.leine, ziel);
    if (neu.length - 1 <= LEINE_LAENGE) einsatz.leine = neu
  }

  einsatz.ap -= apKosten;
  airUse(apKosten * luftFaktor / 2);

  // Truppmann und geführte Personen rücken jeweils auf die frei gewordene Kachel nach
  if (ziel === einsatz.tm) einsatz.tm = tfAlt;
  else {
    let freieKachel = tfAlt;
    const tmAlt = einsatz.tm;
    einsatz.tm = freieKachel;
    freieKachel = tmAlt;
    for (const personNr of einsatz.fol) {
      const person = einsatz.persons[personNr],
        personAlt = person.i;
      person.i = freieKachel;
      freieKachel = personAlt
    }
    tiereNachruecken(freieKachel)
  }
  einsatz.tf = ziel;

  abzeichenSchritt(einsatz, tfAlt, ziel);

  // Verlässt der Trupp mit weniger als 50 bar das Haus, wird der Restdruck je Flasche notiert
  if (!isOut(tfAlt) && isOut(ziel) && Math.round(einsatz.air) < 50) {
    const restDruck = Math.max(0, Math.round(einsatz.air));
    if (restdruckMerken(restDruck)) say('zf', `„Mit ${restDruck} bar raus? 50 bar sind das Minimum!“`)
  }
}

// Merkt je Flasche den niedrigsten Druck unter 50 bar beim Verlassen des Hauses; true, wenn er neu ist.
function restdruckMerken(restDruck) {
  const einsatz = ZUSTAND.m,
    flaschenNr = einsatz.t2 ? 1 : 0;
  einsatz.red = einsatz.red || [];
  if (einsatz.red[flaschenNr] != null && restDruck >= einsatz.red[flaschenNr]) return false;
  einsatz.red[flaschenNr] = restDruck;
  return true
}

// Prüft, ob der Trupp gerade jemanden rettet (tragen oder führen).
// Schaut auf getragene Person und die Liste der Folgenden.
const rettetGerade = () => ZUSTAND.m.carry >= 0 || ZUSTAND.m.fol.length > 0;

// Prüft, ob der Raum rund um eine Kachel komplett rauchfrei ist; in einer Tür zählen die Räume auf beiden Seiten.
const raumRauchfrei = kachel => {
  const rauch = ZUSTAND.m.smoke;
  return !rauch[kachel] && [kachel, ...(MAP[kachel].sides || [])].every(feld => (RAUM_KACHELN[MAP[feld].room] || []).every(nachbar => !rauch[nachbar]))
};

/** Prüft, ob der Trupp gegen die Abstandsregel verstößt.
 *  Im komplett rauchfreien Raum nie, dort darf er sich frei bewegen.
 *  Mit Person (tragen oder führen) nie. Ohne Person und ohne Strahlrohr nur, wenn er
 *  mehr als 3 Felder vom Strahlrohr UND mehr als 1 Feld von Schlauch oder Leine weg ist –
 *  am Schlauch entlang zurück zum Strahlrohr ist also immer erlaubt.
 *  Misst dazu mit lineDist die Abstände zum abgelegten Strahlrohr und zu Schlauch und Leine. */
const offLine = () => {
  const einsatz = ZUSTAND.m;
  if (einsatz.nozzle || isOut(einsatz.tf) || rettetGerade() || einsatz.may) return false;
  // Hat der Schlauchtrupp eine Person abgenommen, bleibt kurz Zeit für den Weg zurück zur Leitung
  if (einsatz.round <= einsatz.schonfrist) return false;
  // Die Übungsstation zum Schlauch übt die Regel auch ohne Rauch
  if (raumRauchfrei(einsatz.tf) && !(UEBUNG.aktiv && uebungStation().abstandImmer)) return false;

  return lineDist(einsatz.tf, einsatz.noz >= 0 ? [einsatz.noz] : [], []) > 3 && lineDist(einsatz.tf, einsatz.hose, einsatz.leine) > 1
};

// Warnt bei einem Verstoß gegen die Abstandsregel (einmal je Verstoß).
// Vergleicht den aktuellen Verstoß mit dem der letzten Prüfung und merkt ihn sich.
function lineCheck() {
  const einsatz = ZUSTAND.m,
    verstoss = offLine();

  if (verstoss && !einsatz.offWas) say('warn', 'Im Rauch mehr als 3 Felder vom Strahlrohr entfernt und nicht am Schlauch oder an der Leine – Verstoß gegen die Einsatzregeln!');
  einsatz.offWas = verstoss
}

// Verbraucht Atemluft.
// Zieht die Menge vom Vorrat ab und zählt sie im Gesamtverbrauch.
function airUse(menge) {
  const einsatz = ZUSTAND.m;

  einsatz.air -= menge;
  einsatz.used += menge
}
