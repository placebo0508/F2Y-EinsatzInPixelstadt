/* =====================================================================
   F2Y – Feuer in Pixelstadt · werkzeuge/editor-spiel.js
   ---------------------------------------------------------------------
   Verbindung zwischen Level-Editor und Spiel (nur Entwicklung).
   Läuft im eingebetteten Spiel (level-pruefer.html?editor) und stellt dem
   Editor window.EDITOR bereit: Bilder, Kataloge, Prüfen, Messen, Spielen.
   ===================================================================== */
{
  const ENTWURF = 'entwurf',
    EINGEBAUT = Object.keys(LEVELS);

  // Führt den Text einer Level-Datei aus; danach steht das Level in LEVELS.
  // Indirektes eval: läuft wie ein <script> im gemeinsamen Bereich des Spiels.
  const ausfuehren = text => (0, eval)(text);

  // Beschriebenes Level als reine Daten für den Editor. Funktionen werden für den ersten Brandraum ausgewertet,
  // Plätze aus allen Brandräumen zusammengelegt (Plätze im Brandraum lässt das Spiel ohnehin weg).
  function daten(key) {
    const level = LEVELS[key],
      brandraeume = [...new Set(level.feuer.map(eintrag => eintrag[0]))],
      vereinfacht = [];
    const fest = (feld, wert) => {
      if (typeof wert !== 'function') return wert;
      vereinfacht.push(feld);
      return wert(brandraeume[0], false)
    };
    const ergebnis = { ...level, info: fest('Zusatzinfos', level.info), nb: fest('Satz der Nachbarin', level.nb) };
    if (level.personen) ergebnis.personen = level.personen.map(person => {
      if (typeof person.at !== 'function') return person;
      vereinfacht.push('Plätze: ' + (person.n || 'Person'));
      const orte = {};
      brandraeume.forEach(raum => person.at(raum).forEach(ort => orte[ort] = ort));
      return { ...person, at: Object.values(orte) }
    });
    ergebnis.nbKatze = level.nbKatze ? level.nbKatze('{name}') : '';
    delete ergebnis.lage;
    if (!level.editor && level.lage) {
      // Lagemeldung zurück in eine Vorlage verwandeln, soweit sie dem üblichen Muster folgt
      const treffer = level.lage.toString().match(/=>\s*`([\s\S]*)`$/);
      let text = treffer ? treffer[1] : '${',
        wach = '';
      text = text.replace('${RAUM_NAME_IN[einsatz.fireRoom]}', '{brandraum}').replace('${einsatz.persons.length}', '{anzahl}')
        .replace(/\$\{wach \? '([^']*)' : ''\}/, (alles, satz) => {
          wach = satz.trim();
          return ''
        });
      if (text.includes('${')) vereinfacht.push('Lagemeldung');
      else ergebnis.editor = { lage: text.trim(), wach }
    }
    return JSON.parse(JSON.stringify({ level: ergebnis, vereinfacht }))
  }

  window.EDITOR = {
    eingebaut: EINGEBAUT.map(key => ({ key, name: LEVELS[key].name })),

    // Alles, was der Editor zur Auswahl anbietet
    katalog() {
      const raeume = {};
      EINGEBAUT.forEach(key => Object.values(LEVELS[key].rooms).forEach(([, name, textIn, textZu, boden]) => raeume[name] = raeume[name] || { in: textIn, zu: textZu, boden }));
      return {
        moebel: Object.fromEntries(Object.entries(MOEBEL).map(([art, { n, w, h }]) => [art, { n, w, h, flach: !!FLACH[art], versteck: !!VERSTECK[art] && !NUR_ERWACHSENE[art] }])),
        boeden: Object.keys(BOEDEN).filter(boden => boden !== 'aussen'),
        aussehen: Object.fromEntries(Object.entries(PERSONEN_LOOK).map(([look, { n }]) => [look, n])),
        raeume
      }
    },

    ausfuehren,
    daten,
    istBelegt: key => key in LEVELS && EINGEBAUT.includes(key),

    // Malt das Haus ohne Rauch und Feuer mit den Zeichenfunktionen des Spiels und liefert die Zeichenfläche
    bild(text) {
      ausfuehren(text);
      useLevel(ENTWURF);
      ZUSTAND.sim = false;
      const einsatz = { burnt: [], fan: true, doors: {}, wins: {} },
        orte = liste => new Set((liste || []).map(([x, y]) => kachelNr(x, y))),
        arten = { wohnung: orte(LEVEL.wohnungstuer), massiv: orte(LEVEL.massivtuer), brandschutz: orte(LEVEL.brandschutz) },
        offen = orte(LEVEL.fensterOffen);
      DOORS.forEach(tuer => einsatz.doors[tuer] = { st: 'closed', art: Object.keys(arten).find(art => arten[art].has(tuer)) || 'holz' });
      WINS.forEach(fenster => einsatz.wins[fenster] = offen.has(fenster) ? 'offen' : 'zu');
      const leinwand = buildBase(einsatz);
      leinwand.getContext('2d').drawImage(buildWalls(einsatz), 0, 0);
      return leinwand
    },

    moebelBild(art) {
      const leinwand = leinwandNeu(MOEBEL[art].w * KACHEL_PX, MOEBEL[art].h * KACHEL_PX);
      MOEBEL[art].d(leinwand.getContext('2d'), 0, 0);
      return leinwand
    },
    bodenBild(boden) {
      const leinwand = leinwandNeu(2 * KACHEL_PX, 2 * KACHEL_PX);
      for (let nr = 0; nr < 4; nr++) BOEDEN[boden](leinwand.getContext('2d'), nr % 2, nr >> 1);
      return leinwand
    },
    personBild: (k, look) => k === 'child' ? FIGUREN.kid : personBild({ k, look }, k === 'senior' && !look ? 'L' : 'U'),
    figur: name => FIGUREN[name],

    pruefen(text) {
      ausfuehren(text);
      return JSON.parse(JSON.stringify(PRUEFE(ENTWURF)))
    },

    // Computer-Trupp spielt anzahl Einsätze; liefert, wie viele ganz geschafft wurden, und auffällige Läufe
    async messen(text, anzahl, grad) {
      ausfuehren(text);
      const berichte = await BOTLAUF(ENTWURF, anzahl, grad);
      return {
        geschafft: berichte.filter(bericht => bericht.feuerAus && !bericht.haengt && !bericht.notfall && bericht.gerettet.split('/')[0] === bericht.gerettet.split('/')[1]).length,
        gerettet: berichte.reduce((summe, bericht) => summe + +bericht.gerettet.split('/')[0], 0),
        personen: berichte.reduce((summe, bericht) => summe + +bericht.gerettet.split('/')[1], 0),
        notfaelle: berichte.filter(bericht => bericht.notfall).length,
        haenger: berichte.filter(bericht => bericht.haengt).length
      }
    },

    // Probespielen als freier Einsatz: alle Geräte da, zählt nicht für die Laufbahn
    spielen(text, grad) {
      ausfuehren(text);
      Object.assign(SPIELSTAND.prof, { set: true, d: grad, name: SPIELSTAND.prof.name || 'Testtrupp' });
      freierEinsatz(ENTWURF)
    }
  }
}
