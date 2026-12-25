/* =====================================================================
   F2Y – Feuer in Pixelstadt · tiere.js
   ---------------------------------------------------------------------
   Zusätzliche Tiere eines Einsatzes (LEVEL.tiere, z. B. Kleintierpraxis):
   Katzen in der Box, die der Truppmann trägt, und Hunde im Zwinger, die
   dem Trupp nach dem Öffnen nachlaufen. Die frei laufende Katze steckt
   weiter in einsatz.cat (daten.js, regeln.js).
   Tiere sind Bonus: Sie verlieren keinen Zustand und sterben nie.

   einsatz.tiere: Liste [{ art, name, f, i, st }] oder null
     f   Nummer des Möbels (Box oder Zwinger) · i  Kachel
     st  'drin' in Box oder Zwinger · 'carried' trägt der Truppmann
         'follow' läuft mit · 'out' in Sicherheit
   ===================================================================== */

// Punkte je gerettetem Tier und Bonus, wenn alle draußen sind (nur Einsätze mit LEVEL.tiere)
const TIER_PUNKTE = 200,
  ALLE_TIERE_PUNKTE = 200;

// Setzt die Tiere des Einsatzes in ihre Boxen und Zwinger.
const tiereAnlegen = () => (LEVEL.tiere || []).length ? LEVEL.tiere.map(({ art, name, moebel }) => {
  const f = MOEBEL_LISTE.findIndex(eintrag => eintrag[0] === moebel);
  return { art, name, f, i: ersteMoebelKachel(f), st: 'drin' }
}) : null;

const tiereListe = einsatz => einsatz.tiere || [];
// Hunde, die dem Trupp gerade nachlaufen
const tiereFolgen = einsatz => tiereListe(einsatz).filter(tier => tier.st === 'follow');
// Der Truppmann kann nur eine Katze auf einmal tragen
const truppmannTraegtKatze = einsatz => (!!einsatz.cat && einsatz.cat.st === 'carried') || tiereListe(einsatz).some(tier => tier.st === 'carried');
const TRAEGT_SCHON = 'Der Truppmann trägt schon eine Katze';

// Alle Tiere samt frei laufender Katze als [{ name, st }]
const alleTiere = einsatz => [...(einsatz.cat ? [einsatz.cat] : []), ...tiereListe(einsatz)];

// Zählt Namen auf: „Gnöm, Stöpsel und Winnie“
const namenListe = tiere => tiere.map(tier => tier.name).join(', ').replace(/, ([^,]*)$/, ' und $1');

// Knöpfe an Box und Zwinger
function tierKnoepfe(moebel, nebenan) {
  const einsatz = ZUSTAND.m,
    tier = tiereListe(einsatz).find(eintrag => eintrag.f === moebel && eintrag.st === 'drin');
  if (!tier) return [];
  if (!nebenan) return [hingehenNeben(alleMoebelKacheln(moebel))].filter(Boolean);
  if (alleMoebelKacheln(moebel).some(kachel => einsatz.fire[kachel])) return [aktionsKnopf(`${tier.name} befreien`, 1, 1, () => {}, 'Erst das Feuer löschen')];

  if (tier.art === 'katze') return [aktionsKnopf(`${tier.name} aus der Box holen`, 1, 1, () => {
    tier.st = 'carried';
    GERAEUSCHE.cat();
    neuZeichnen();
    say('tf', `${tier.name} ist aus der Box. Der Truppmann hält die Katze fest.`)
  }, truppmannTraegtKatze(einsatz) ? TRAEGT_SCHON : '')];

  return [aktionsKnopf('Zwinger öffnen', 1, 1, () => {
    // Der Hund stellt sich auf ein freies Feld vor dem Zwinger, sonst zum Truppmann
    const frei = [...new Set(alleMoebelKacheln(moebel).flatMap(nachbarKacheln))].filter(kachel => canWalk(kachel) && kachel !== einsatz.tf && kachel !== einsatz.tm && !personAt(kachel) && !einsatz.fire[kachel]);
    tier.st = 'follow';
    tier.i = frei[0] ?? einsatz.tm;
    GERAEUSCHE.ok();
    neuZeichnen();
    say('tf', `Zwinger offen! ${tier.name} wedelt mit dem Schwanz und läuft euch nach.`)
  })]
}

// Mitlaufende Hunde rücken am Ende der Reihe auf die frei gewordene Kachel nach.
function tiereNachruecken(freieKachel) {
  for (const tier of tiereFolgen(ZUSTAND.m)) {
    const alt = tier.i;
    tier.i = freieKachel;
    freieKachel = alt
  }
}

// Steht der Trupp schon draußen, laufen die Hunde am Rundenende selbst hinterher (bis zu 3 Felder).
function tiereHinaus() {
  const einsatz = ZUSTAND.m;
  for (const tier of tiereFolgen(einsatz)) {
    if (isOut(tier.i)) continue;
    const weg = breitensuche(tier.i, isOut, kachel => isOut(kachel) || (walkable(kachel) && !einsatz.fire[kachel]));
    if (weg && weg.length) tier.i = weg[Math.min(2, weg.length - 1)]
  }
}

// Übergibt Tiere, die im Freien angekommen sind.
function tiereRetten() {
  const einsatz = ZUSTAND.m;
  for (const tier of tiereListe(einsatz)) {
    const draussen = tier.st === 'carried' ? isOut(einsatz.tm) || isOut(einsatz.tf) : tier.st === 'follow' && isOut(tier.i);
    if (!draussen) continue;
    tier.st = 'out';
    say('ff', tier.art === 'hund' ? `${tier.name} ist draußen und schüttelt sich erst mal. Bonus!` : `${tier.name} ist in Sicherheit. Bonus!`);
    if (tier.art === 'katze') GERAEUSCHE.cat();
    else GERAEUSCHE.ok()
  }
}

// Antwort der Tiere auf das Rufen des Trupps; richtung(von, nach) liefert die grobe Richtung als Text (shout() in aktionen.js).
function tiereAntworten(richtung) {
  const einsatz = ZUSTAND.m;
  let geantwortet = false;
  for (const tier of tiereListe(einsatz)) {
    if (tier.st !== 'drin' || einsatz.vis[tier.i]) continue;
    say('tf', tier.art === 'hund' ? `Wuff! Irgendwo bellt ein Hund, ungefähr ${richtung(einsatz.tf, tier.i)}.` : `Miau! Eine Katze maunzt in ihrer Box, ungefähr ${richtung(einsatz.tf, tier.i)}.`);
    geantwortet = true
  }
  return geantwortet
}

// Berichtszeilen für Einsätze mit mehreren Tieren
function tierPunkte(eintragen) {
  const einsatz = ZUSTAND.m,
    alle = alleTiere(einsatz),
    draussen = alle.filter(tier => tier.st === 'out');
  if (draussen.length) eintragen(draussen.length > 1 ? 'Bonus: Tiere gerettet' : 'Bonus: Tier gerettet', namenListe(draussen), TIER_PUNKTE * draussen.length);
  if (draussen.length === alle.length) eintragen('Bonus: Kein Tier zurückgelassen', '', ALLE_TIERE_PUNKTE)
}

// Malt die Tiere: hinter den Gittern von Box und Zwinger, mitlaufend oder auf dem Arm des Truppmanns.
function tiereZeichnen(kontext, bilder, sichtbar, figurZeichnen) {
  const einsatz = ZUSTAND.m;
  for (const tier of tiereListe(einsatz)) {
    const x = kachelSpalte(tier.i) * KACHEL_PX,
      y = kachelZeile(tier.i) * KACHEL_PX;
    if (tier.st === 'follow') figurZeichnen(bilder.hund, tier.i);
    if (tier.st !== 'drin' || !sichtbar[tier.i]) continue;
    if (tier.art === 'hund') {
      kontext.drawImage(bilder.hund, x + 8, y + 9);
      // Gitterstäbe vor dem Hund
      kontext.fillStyle = '#c8c8d8';
      for (let stab = 3; stab < 30; stab += 4) kontext.fillRect(x + stab, y + 10, 1, 19)
    } else {
      // Nur der Kopf schaut aus der unteren linken Box
      kontext.drawImage(bilder.cat, 1, 4, 9, 6, x + 4, y + 8, 9, 6)
    }
  }
}
