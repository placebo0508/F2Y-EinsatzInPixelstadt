/* =====================================================================
   F2Y – Feuer in Pixelstadt · uebung.js
   ---------------------------------------------------------------------
   Atemschutzlehrgang: geführte Atemschutz-Grundausbildung in der Übungsanlage
   der Feuerwehrschule. Ausbilder Fabian Meißner führt Station für Station
   durch die Grundlagen. Keine Punkte, keine Rückstufung, kein Budget.

   Eine Station besteht aus Schritten. Jeder Schritt hat
     text          was der Ausbilder sagt (HTML)
     weiter        true: Schritt endet mit „Weiter“
     schonErledigt Schritt auslassen, wenn seine Aufgabe schon vorher erledigt ist (freiwillig)
     erlaubt       freigegebene Knöpfe (Textteile, z. B. 'gehen', 'Runde beenden')
     ziel(e)       Felder, die blau markiert werden ([[x, y], …])
     fertig(e)     Erfolgsprüfung nach jeder Handlung
     fehler(e)     Fehlerprüfung: liefert den Text des Ausbilders; die Übung hält an
                   und setzt auf den Anfang des Schritts zurück
     knoepfe       eigene Übungsknöpfe [{l, note, fn}]
     ausruecken(k) nur im Gerätehaus: Prüfung beim Ausrücken, liefert Fehlertext
   Der Fortschritt steht in SPIELSTAND.uebung.fertig (je Speicherplatz).
   ===================================================================== */

/* ---------- Übungsanlage ---------- */
SONDER_LEVELS.uebung = {
  key: 'uebung',
  name: 'Atemschutz-Übungsanlage',
  stich: 'Atemschutzlehrgang – Übungsanlage der Feuerwehrschule',
  info: ['Atemschutz-Übungsanlage'],
  plan: [
    "WWAWWWWWWWAWWW",
    "W....W.......W",
    "W....W.......B",
    "W....W.......W",
    "W....W.......W",
    "WWoWWWWWWoWWWW",
    "B............W",
    "W............W",
    "WWWoWWWWWWW..W",
    "W.....W...W..W",
    "B.....W...o..W",
    "W.....W...W..W",
    "W.....W...W..W",
    "WWWWWWWWWWWHHW"
  ],
  raum: [
    "              ",
    " rrrr bbbbbbb ",
    " rrrr bbbbbbb ",
    " rrrr bbbbbbb ",
    " rrrr bbbbbbb ",
    "              ",
    " gggggggggggg ",
    " gggggggggggg ",
    "           gg ",
    " qqqqq lll gg ",
    " qqqqq lll gg ",
    " qqqqq lll gg ",
    " qqqqq lll gg ",
    "              "
  ],
  rooms: {
    r: ['raum1', 'Übungsraum', 'im Übungsraum', 'zum Übungsraum', 'holz'],
    b: ['brand', 'Brandcontainer', 'im Brandcontainer', 'zum Brandcontainer', 'beton'],
    g: ['gang', 'Übungsgang', 'im Übungsgang', 'zum Übungsgang', 'flur'],
    q: ['rauch', 'Rauchraum', 'im Rauchraum', 'zum Rauchraum', 'beton'],
    l: ['lager', 'Lager', 'im Lager', 'zum Lager', 'beton']
  },
  boden: [],
  flure: ['gang'],
  moebel: [
    // Übungsraum: Wohnungsattrappe
    ['bett', 1, 1],
    ['schrank', 3, 1],
    ['sessel', 4, 4],
    // Brandcontainer
    ['sofa', 7, 1],
    ['regal', 11, 1],
    ['couchtisch', 8, 3],
    ['sessel', 6, 4],
    // Rauchraum
    ['schrank', 1, 9],
    ['esstisch', 3, 11],
    ['kartons', 5, 12],
    // Lager
    ['kartons', 7, 9],
    ['kisten', 9, 9],
    ['kisten', 7, 12]
  ],
  truck: 5,
  luefter: [12, 15],
  plane: [
    [9, 14],
    [10, 14]
  ],
  vert: [11, 14],
  start: [
    [11, 14],
    [11, 15]
  ],
  feuer: [
    ['brand', [[12, 4]], 1]
  ],
  personen: [],
  katze: [],
  nb: '',
  lage: () => 'Atemschutzlehrgang in der Atemschutz-Übungsanlage.'
};

/* ---------- Hilfen für die Stationen ---------- */
const AUSBILDER_NAME = 'Fabian Meißner';

// Feld (x, y) des laufenden Einsatzes
const uebFeld = (x, y) => kachelNr(x, y);

// Füllt alle Bodenkacheln eines Raums mit Rauch der Stufe stufe
function uebRauch(einsatz, raum, stufe) {
  for (const kachel of RAUM_KACHELN[raum]) einsatz.smoke[kachel] = stufe
}

// Legt eine Übungspuppe (bewusstlose Person) auf das Feld (x, y)
function uebPuppe(einsatz, x, y) {
  const person = {
    k: 'adult',
    n: 'Übungspuppe',
    look: '',
    flee: false,
    i: uebFeld(x, y),
    st: 'lying',
    awake: false,
    hp: 500,
    hood: false,
    furn: -1,
    found: false
  };
  einsatz.persons.push(person);
  return person
}

// Liefert die Tür zwischen zwei Feldern als Objekt im Einsatz
const uebTuer = (einsatz, x, y) => einsatz.doors[uebFeld(x, y)];

/* ---------- Die Stationen ---------- */
const STATIONEN = [{
    titel: 'Ausrüsten und Anmelden',
    kurz: 'Packen, Einsatzkurzprüfung, Atemschutzüberwachung',
    geraetehaus: true,
    kit: {
      schlauch: 1
    },
    merk: 'Pack, was die Lage verlangt – jedes Kilo kostet Luft. Vor dem Einsatz: Kurzprüfung, dann bei der Atemschutzüberwachung anmelden.',
    schritte: [{
      text: 'Gude, ich bin <b>Fabian Meißner</b>, dein Ausbilder. Bevor es reingeht, wird gepackt. Alles, was du mitnimmst, wiegt – und je 12,5 kg brauchst du jede Runde 1 bar mehr Luft.<br><b>Aufgabe:</b> Pack <b>2 C-Schläuche</b> und die <b>Wärmebildkamera</b> ein und rück aus.',
      ausruecken: kit => {
        const fehlt = [];
        if (kit.schlauch < 2) fehlt.push('2 C-Schläuche');
        if (!kit.wbk) fehlt.push('die Wärmebildkamera');
        return fehlt.length ? `Halt! Es fehlen noch ${fehlt.join(' und ')}. Mit „+“ packst du ein.` : ''
      }
    }, {
      text: 'Gut gepackt. Vor jedem Einsatz kommt die <b>Einsatzkurzprüfung</b>: Flaschendruck ablesen, Maske dicht, Warnsignal hören.<br><b>Aufgabe:</b> Tipp auf „Einsatzkurzprüfung“.',
      knoepfe: [{
        l: 'Einsatzkurzprüfung',
        note: 'Druck · Dichtheit · Warnsignal',
        fn: () => {
          UEBUNG.merk.ekp = 1;
          say('tf', 'Flaschendruck 300 bar, Maske ist dicht, Warnsignal pfeift.')
        }
      }],
      fertig: () => UEBUNG.merk.ekp
    }, {
      text: '300 bar – das zeigt auch dein <b>Manometer</b>. <b>Für den Restdruck bist immer du als Truppführer verantwortlich:</b> Lies ihn regelmäßig ab und kehr rechtzeitig um, mit mindestens 50 bar musst du draußen sein. Die Atemschutzüberwachung schreibt mit und ruft dich im Notfall zurück, aber nur zur Sicherheit. Bei 55 bar pfeift das Warnsignal.<br>Kurzprüfung und Anmeldung machst du nur hier von Hand. Im Spiel passiert beides später automatisch, bevor du reingehst.<br><b>Aufgabe:</b> Melde dich bei der Atemschutzüberwachung an.',
      knoepfe: [{
        l: 'Bei der Atemschutzüberwachung anmelden',
        note: 'Name, Druck, Uhrzeit',
        fn: () => {
          UEBUNG.merk.anm = 1;
          say('asu', `„${truppName()}, angemeldet mit 300 bar. Viel Erfolg!“`)
        }
      }],
      fertig: () => UEBUNG.merk.anm
    }]
  },
  {
    titel: 'Vorgehen',
    kurz: 'Aktionspunkte, Runden und Luft',
    kit: {
      schlauch: 2
    },
    merk: 'Jede Runde hat 6 AP, bis zu 3 wandern mit. Wer mit 3 AP oder mehr beendet, verschnauft und spart Luft.',
    schritte: [{
      text: 'Im Einsatz läuft alles in Runden. Jede Runde hat dein Trupp <b>6 Aktionspunkte (AP)</b>. Ein Schritt kostet 1 AP, im dichten Rauch kriechst du: 2 AP.<br><b>Aufgabe:</b> Tipp das blau markierte Feld im Gang an und geh hin.',
      ziel: () => [[11, 10]],
      erlaubt: ['gehen'],
      fertig: einsatz => einsatz.tf === uebFeld(11, 10)
    }, {
      text: 'Die gelben Punkte zeigen deine AP. Übrige AP – höchstens 3 – nimmst du in die nächste Runde mit. Wer mit <b>3 AP oder mehr</b> beendet, <b>verschnauft</b> und braucht weniger Luft.<br><b>Aufgabe:</b> Beende die Runde.',
      erlaubt: ['Runde beenden'],
      fertig: einsatz => einsatz.round > UEBUNG.beginn.round
    }, {
      text: 'Längere Wege gehst du über mehrere Runden – der Trupp läuft dann von selbst, bis etwas passiert.<br><b>Aufgabe:</b> Geh bis zur Markierung am Ende des Gangs.',
      ziel: () => [[1, 7]],
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.tf === uebFeld(1, 7)
    }]
  },
  {
    titel: 'Schlauch und Abstand',
    // Hier gilt die Abstandsregel zur Übung auch ohne Rauch (offLine in regeln.js)
    abstandImmer: true,
    // Hier gibt es den Knopf „Schlauch gerade ziehen“
    geradeZiehen: true,
    kit: {
      schlauch: 1
    },
    kurz: 'Schlauchlänge, 3-Felder-Regel, Schlauch zurückholen',
    merk: 'Umwege kosten Schlauch. Zurück bekommst du ihn, indem du am Schlauch zurückgehst oder ihn gerade ziehst. Der Schlauch ist dein Rückweg. Grundsatz im Rauch ist, immer das Strahlrohr bei der Hand zu haben – höchstens 3 Felder entfernt – oder eine Leine, die dir wenigstens den Rückweg sichert. Nur wo es komplett rauchfrei ist, darfst du dich frei bewegen.',
    schritte: [{
      text: 'Dein Schlauch liegt hinter dir und zeigt immer den Rückweg. Heute hast du nur <b>einen C-Schlauch: 15 m</b>.<br><b>Aufgabe:</b> Geh in den Übungsraum oben links.',
      ziel: () => [[2, 3]],
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => hoseLen() >= einsatz.maxHose || MAP[einsatz.tf].room === 'raum1'
    }, {
      text: 'Der Schlauch ist zu Ende, bis in den Raum reicht er nicht. Du darfst das <b>Strahlrohr ablegen</b> und ohne es weitergehen.<br><b>Aufgabe:</b> Leg das Strahlrohr ab.',
      erlaubt: ['Strahlrohr ablegen', 'Runde beenden'],
      fertig: einsatz => !einsatz.nozzle
    }, {
      text: 'Stell dir vor, hier ist alles verraucht. Ohne Strahlrohr gilt dann: höchstens <b>3 Felder</b> vom Strahlrohr weg. Am Schlauch entlang darfst du immer zurück.<br><b>Aufgabe:</b> Geh bis in die Tür des Übungsraums – nicht weiter als 3 Felder.',
      ziel: () => [[2, 5]],
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.tf === uebFeld(2, 5) || MAP[einsatz.tf].room === 'raum1',
      fehler: () => offLine() ? 'Halt! Du bist mehr als 3 Felder vom Strahlrohr weg. Grundsatz ist, immer das Strahlrohr bei der Hand zu haben oder eine Leine, die dir wenigstens den Rückweg sichert – sonst findest du im Rauch nicht zurück.' : ''
    }, {
      text: 'Gut. Ohne Strahlrohr kannst du kein Feuer löschen.<br><b>Aufgabe:</b> Geh zurück zum Strahlrohr und nimm es auf.',
      ziel: einsatz => [[kachelSpalte(einsatz.noz), kachelZeile(einsatz.noz)]],
      erlaubt: ['gehen', 'Strahlrohr aufnehmen', 'Runde beenden'],
      fertig: einsatz => einsatz.nozzle,
      fehler: () => offLine() ? 'Halt! Mehr als 3 Felder vom Strahlrohr weg. Zurück geht es am Schlauch entlang.' : ''
    }, {
      text: 'Jeder Umweg kostet Schlauch. Zurück bekommst du ihn nur, wenn du <b>genau auf ihm zurückgehst</b>. Schau dabei auf die Schlauchanzeige.<br><b>Aufgabe:</b> Geh drei Felder am Schlauch zurück.',
      ziel: () => UEBUNG.beginn.hose.slice(-4, -1).map(kachel => [kachelSpalte(kachel), kachelZeile(kachel)]),
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.hose.length <= UEBUNG.beginn.hose.length - 3
    }, {
      text: 'Ich habe euch den Schlauch im Zickzack gelegt. So könnt ihr ihn <b>gerade ziehen</b>. Ihr erreicht aber nur die letzten 15 m, und mit Wasser drin ist das Schwerstarbeit. Um Möbel und Ecken bleibt er hängen, da hilft nur zurückgehen.<br><b>Aufgabe:</b> Zieh den Schlauch gerade.',
      // Zickzack im Übungsgang, der Trupp steht am Ende des Schlauchs
      aufbau: einsatz => {
        const gerade = [];
        for (let y = kachelZeile(einsatz.hose[0]) - 1; y >= 7; y--) gerade.push([11, y]);
        einsatz.hose = [einsatz.hose[0], ...[...gerade, [11, 6], [10, 6], [10, 7], [9, 7], [9, 6], [8, 6], [8, 7]].map(([x, y]) => uebFeld(x, y))];
        einsatz.tf = einsatz.sel = uebFeld(8, 7);
        einsatz.tm = uebFeld(8, 6);
        einsatz.ap = 6;
        neuZeichnen();
        calcVis()
      },
      erlaubt: ['Schlauch gerade ziehen', 'Runde beenden'],
      fertig: einsatz => einsatz.hose.length < UEBUNG.beginn.hose.length
    }]
  },
  {
    titel: 'Rauch und Sicht',
    kurz: 'Sicht im Rauch, Wärmebildkamera',
    kit: {
      schlauch: 2,
      wbk: 1
    },
    merk: 'Im dichten Rauch siehst du fast nichts. Die Wärmebildkamera gezielt einschalten und wieder aus – der Akku hält 12 Runden.',
    aufbau: einsatz => {
      uebRauch(einsatz, 'rauch', 3);
      uebTuer(einsatz, 3, 8).st = 'closed';
      uebPuppe(einsatz, 1, 12)
    },
    schritte: [{
      text: 'Rauch nimmt dir die Sicht. Im dichten Rauch siehst du nur, was direkt neben dir ist. Hinter der Tür unten links liegt der <b>Rauchraum</b>.<br><b>Aufgabe:</b> Geh zur Tür und öffne sie.',
      ziel: () => [[3, 8]],
      erlaubt: ['gehen', 'Runde beenden', 'Tür öffnen', 'öffnen'],
      fertig: einsatz => uebTuer(einsatz, 3, 8).st === 'open'
    }, {
      text: 'Siehst du was? Kaum. Hier hilft die <b>Wärmebildkamera</b>: Sie sieht durch Rauch, zeigt Personen und Glut. Einschalten kostet 1 AP.<br><b>Aufgabe:</b> Schalte das Wärmebild an.',
      erlaubt: ['Wärmebild an', 'Runde beenden'],
      fertig: einsatz => einsatz.wbk
    }, {
      text: 'Irgendwo im Rauchraum liegt unsere Übungspuppe.<br><b>Aufgabe:</b> Such sie mit dem Wärmebild.',
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.persons.some(person => einsatz.vis[person.i])
    }, {
      text: 'Da liegt sie. Ohne Kamera hättest du sie erst gesehen, wenn du direkt danebenstehst. Der Akku hält aber nur <b>12 Runden</b>.<br><b>Aufgabe:</b> Schalte das Wärmebild wieder aus.',
      erlaubt: ['Wärmebild aus'],
      fertig: einsatz => !einsatz.wbk
    }]
  },
  {
    titel: 'Türen',
    kurz: 'Tür prüfen, Türspalt kühlen, Rauchgasexplosion',
    kit: {
      schlauch: 3
    },
    merk: 'Jede geschlossene Tür erst prüfen. Ist sie heiß: durch den Türspalt kühlen, dann öffnen – sonst droht eine Rauchgasexplosion.',
    aufbau: einsatz => {
      uebTuer(einsatz, 2, 5).st = 'closed';
      uebTuer(einsatz, 9, 5).st = 'closed';
      uebRauch(einsatz, 'brand', 3);
      einsatz.fire[uebFeld(12, 4)] = 1;
      einsatz.heat.brand = 9;
      // Schon länger geschlossen: Den Rauchgasen fehlt der Sauerstoff
      einsatz.luftarm = { brand: LUFTARM_MAX }
    },
    schritte: [{
      text: 'Hinter einer geschlossenen Tür kann alles sein. Darum: <b>erst prüfen</b> – mit dem Handrücken oder der Wärmebildkamera.<br><b>Aufgabe:</b> Prüf die Tür zum Übungsraum oben links.',
      ziel: () => [[2, 5]],
      erlaubt: ['gehen', 'Runde beenden', 'Tür prüfen'],
      fertig: einsatz => !!uebTuer(einsatz, 2, 5).chk
    }, {
      text: 'Kalt – dahinter brennt es nicht.<br><b>Aufgabe:</b> Öffne die Tür.',
      erlaubt: ['Tür öffnen', 'Runde beenden'],
      fertig: einsatz => uebTuer(einsatz, 2, 5).st === 'open'
    }, {
      text: 'Jetzt der <b>Brandcontainer</b> oben rechts.<br><b>Aufgabe:</b> Prüf auch diese Tür.',
      ziel: () => [[9, 5]],
      erlaubt: ['gehen', 'Runde beenden', 'Tür prüfen'],
      fertig: einsatz => !!uebTuer(einsatz, 9, 5).chk
    }, {
      text: '<b>Heiß!</b> Dahinter stehen heiße Rauchgase, denen nur der Sauerstoff fehlt. Reißt du die Tür auf, zünden sie schlagartig durch: eine <b>Rauchgasexplosion</b>. Ist drinnen schon länger ein Fenster offen, droht sie nicht – das siehst du von hier aber nicht. Also erst kühlen – das Strahlrohr durch den Türspalt, 3 AP.<br><b>Aufgabe:</b> Kühl den Raum durch den Türspalt.',
      ziel: () => [[9, 5]],
      erlaubt: ['Türspalt', 'Tür öffnen', 'Runde beenden'],
      fertig: einsatz => einsatz.cool.brand > 0,
      fehler: einsatz => einsatz.pen.durch > UEBUNG.beginn.durch ? 'Halt! Das war eine <b>Rauchgasexplosion</b> – die heiße Tür ungekühlt geöffnet. Im Einsatz wäre das lebensgefährlich. Erst durch den Türspalt kühlen!' : ''
    }, {
      text: 'Gut, die Rauchgase sind gekühlt. Jetzt darfst du öffnen – aber nicht trödeln, die Kühlung hält nicht lange.<br><b>Aufgabe:</b> Öffne die Tür zum Brandcontainer.',
      erlaubt: ['Tür öffnen', 'Runde beenden'],
      fertig: einsatz => uebTuer(einsatz, 9, 5).st === 'open',
      fehler: einsatz => einsatz.pen.durch > UEBUNG.beginn.durch ? 'Halt! Die Kühlung war schon verflogen – Rauchgasexplosion. Nach dem Kühlen gleich öffnen.' : ''
    }]
  },
  {
    titel: 'Löschen',
    kurz: 'Sprühstoß, Sprühstrahl, Rollover',
    kit: {
      schlauch: 3
    },
    merk: 'Erst die Rauchgase kühlen (Sprühstoß), dann das Feuer löschen (Sprühstrahl, 3 Felder weit in freier Sicht): Im gekühlten Raum löscht er bis zu 3 Feuerfelder auf einmal. Glutnester nachlöschen, sonst flammt es wieder auf! Flammen in der Rauchschicht heißt: sofort kühlen! Wasser nur, wo es brennt oder heiß ist, ansonsten verursachst du einen Wasserschaden. Und an einem Feuer gehst du nie vorbei. Sonst fällt es dir noch in den Rücken!',
    aufbau: einsatz => {
      uebRauch(einsatz, 'brand', 2);
      for (const [x, y] of [[11, 3], [12, 3], [12, 4]]) {
        einsatz.fire[uebFeld(x, y)] = 1;
        // Brennt schon länger: Nach dem Löschen bleiben Glutnester
        einsatz.brennt[uebFeld(x, y)] = GLUT_AB + 1
      }
      einsatz.heat.brand = 5
    },
    schritte: [{
      text: 'Im Brandcontainer brennt es. Die Tür steht offen.<br><b>Aufgabe:</b> Geh bis vor die Tür des Brandcontainers.',
      ziel: () => [[9, 6]],
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.tf === uebFeld(9, 6)
    }, {
      text: 'Unter der Decke sammeln sich heiße Rauchgase. Werden sie zu heiß, züngeln Flammen durch den Rauch (<b>Rollover</b>) – kurz danach zündet der ganze Raum durch (<b>Flashover</b>). Ein <b>Sprühstoß</b> kühlt sie, 1 AP.<br><b>Aufgabe:</b> Gib einen Sprühstoß in den Raum.',
      erlaubt: ['Sprühstoß', 'Runde beenden'],
      fertig: einsatz => einsatz.cool.brand > 0
    }, {
      text: 'Jetzt das Feuer selbst: Der <b>Sprühstrahl</b> reicht 3 Felder weit in freier Sicht, 2 AP. Weil du gerade gekühlt hast, löscht er <b>bis zu 3 zusammenhängende Feuerfelder</b> auf einmal, sonst nur eins. Die Kühlung hält 2 Runden.<br><b>Aufgabe:</b> Lösch alle Flammen.',
      erlaubt: ['gehen', 'Runde beenden', 'Sprühstrahl', 'Sprühstoß'],
      fertig: einsatz => !einsatz.fire.some(Boolean),
      fehler: einsatz => einsatz.fo.brand ? 'Halt! <b>Flashover</b> – der Raum ist durchgezündet. Im Einsatz wäre das lebensgefährlich. Zwischendurch mit Sprühstößen kühlen!' : ''
    }, {
      text: 'Die Flammen sind unten, aber es glimmt noch. Was länger gebrannt hat, hinterlässt <b>Glutnester</b>: Nach 4 Runden flammen sie wieder auf. Beim <b>Nachlöschen</b> schafft ein Strahl bis zu 3 Glutnester.<br><b>Aufgabe:</b> Tipp ein Glutnest an und lösch nach. Im Einsatz erledigt <b>Brand ablöschen</b> alles nacheinander, auch über mehrere Runden.',
      erlaubt: ['gehen', 'Runde beenden', 'Nachlöschen', 'ablöschen', 'Sprühstrahl', 'Sprühstoß'],
      fertig: einsatz => !brandAktiv(einsatz)
    }]
  },
  {
    titel: 'Personensuche',
    kurz: 'Rufen, Durchsuchen, Mitnehmen',
    kit: {
      schlauch: 4
    },
    merk: 'Ruf! Wache Personen antworten, Kinder weinen nur leise und verstecken sich – unter Betten, in Schränken. Ansprechbare Personen nimmst du mit.',
    aufbau: einsatz => {
      // Lagertür zu: Der Darsteller ist nicht zu sehen, er antwortet nur auf Rufen
      uebTuer(einsatz, 10, 10).st = 'closed';
      einsatz.persons.push({
        k: 'adult',
        n: 'Übungsdarsteller',
        look: '',
        flee: false,
        i: uebFeld(8, 11),
        st: 'crouch',
        awake: true,
        hp: 500,
        hood: false,
        furn: -1,
        found: false
      });
      const bett = MOEBEL_LISTE.findIndex(moebel => moebel[0] === 'bett');
      einsatz.persons.push({
        k: 'child',
        n: 'Kind',
        i: ersteMoebelKachel(bett),
        st: 'hidden',
        hp: 500,
        hood: false,
        furn: bett,
        found: false
      })
    },
    schritte: [{
      text: 'In der Anlage sind zwei Übungsdarsteller versteckt. Vermisste findest du nicht durch Zufall – <b>ruf</b>! Wer wach ist, antwortet.<br><b>Aufgabe:</b> Geh in den Gang und ruf.',
      // Durchsuchen ist in jedem Schritt frei: Wer das Kind vor dem Erwachsenen findet, macht nichts falsch
      erlaubt: ['gehen', 'Runde beenden', 'Rufen', 'durchsuchen'],
      fertig: einsatz => einsatz.msgs.slice(UEBUNG.beginn.msgs).some(meldung => /Ist hier jemand|Hilfe!/.test(meldung.x))
    }, {
      text: 'Gehört? Ein Erwachsener sagt dir, wo er ist. Das Kind weint nur – Kinder verstecken sich aus Angst.<br><b>Aufgabe:</b> Hol zuerst den Erwachsenen: Tür prüfen, öffnen, hingehen und mitnehmen.',
      erlaubt: ['gehen', 'Runde beenden', 'Rufen', 'durchsuchen', 'Tür prüfen', 'Tür öffnen', 'mitnehmen'],
      fertig: einsatz => einsatz.persons[0].st === 'follow'
    }, {
      text: 'Er hält sich an dir fest und folgt. Jetzt das Kind: Ruf noch einmal, wenn du die Richtung brauchst.<br><b>Aufgabe:</b> Durchsuch die Verstecke und finde das Kind.',
      erlaubt: ['gehen', 'Runde beenden', 'Rufen', 'durchsuchen'],
      schonErledigt: einsatz => einsatz.persons[1].found,
      fertig: einsatz => einsatz.persons[1].found
    }, {
      text: 'Gefunden! Beide folgen dir.<br><b>Aufgabe:</b> Bring sie nach draußen. Stehst du schon im Freien, beende die Runde – sie kommen dir nach.',
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.persons.every(person => person.st === 'out')
    }]
  },
  {
    titel: 'Personenrettung',
    kurz: 'Fluchthaube, Tragen, am Schlauch hinaus',
    kit: {
      schlauch: 2,
      haube: 1
    },
    merk: 'Bewusstlose: Fluchthaube über, aufnehmen und am Schlauch entlang hinaus. Jede Runde im Rauch kostet die Person Kraft.',
    aufbau: einsatz => {
      uebRauch(einsatz, 'rauch', 3);
      uebPuppe(einsatz, 2, 10)
    },
    schritte: [{
      text: 'Im Rauchraum liegt eine <b>bewusstlose Person</b>. Jede Runde im Rauch kostet sie Kraft – beeil dich.<br><b>Aufgabe:</b> Geh zu ihr.',
      ziel: () => [[2, 10]],
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => [einsatz.tf, ...nachbarKacheln(einsatz.tf)].includes(einsatz.persons[0].i)
    }, {
      text: 'Zuerst die <b>Fluchthaube</b>: Sie schützt vor Rauch, in sehr dichtem Rauch nur zum Teil. Gegen Hitze hilft sie nicht, also weg vom Feuer. 2 AP.<br><b>Aufgabe:</b> Zieh ihr die Fluchthaube über.',
      erlaubt: ['Fluchthaube', 'Runde beenden'],
      fertig: einsatz => einsatz.persons[0].hood
    }, {
      text: 'Bewusstlose werden <b>getragen</b>. Dafür legst du das Strahlrohr ab – es bleibt hier liegen.<br><b>Aufgabe:</b> Nimm die Person auf.',
      erlaubt: ['aufnehmen', 'Runde beenden'],
      fertig: einsatz => einsatz.carry >= 0
    }, {
      text: 'Raus mit ihr! Mit einer Person darfst du ohne Strahlrohr gehen – bleib aber am Schlauch, er zeigt dir den Weg.<br><b>Aufgabe:</b> Bring die Person nach draußen.',
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => einsatz.persons[0].st === 'out'
    }]
  },
  {
    titel: 'Rauch begrenzen',
    kurz: 'Rauchvorhang, Türen schließen, Kontamination',
    kit: {
      schlauch: 3,
      vorhang: 1
    },
    merk: 'Rauch zieht durch jede offene Tür. Rauchvorhang setzen, bevor du in einen verrauchten Raum gehst, und Türen hinter dir schließen – jeder Raum, der rauchfrei bleibt, ist für die Bewohner gerettet.',
    aufbau: einsatz => {
      uebRauch(einsatz, 'rauch', 3);
      uebTuer(einsatz, 3, 8).st = 'closed'
    },
    schritte: [{
      text: 'Rauch zieht durch jede offene Tür weiter. Wo dichter Rauch hinkommt, bleibt Ruß zurück: <b>Kontamination</b>. Jeder Raum, der sauber bleibt, erspart den Bewohnern Schaden. Im Rauchraum steht dichter Rauch, der Gang ist sauber. Bevor du die Tür öffnest: <b>Rauchvorhang</b> setzen, 2 AP.<br><b>Aufgabe:</b> Setz den Rauchvorhang in die Tür zum Rauchraum.',
      ziel: () => [[3, 8]],
      erlaubt: ['gehen', 'Runde beenden', 'Rauchvorhang setzen'],
      fertig: einsatz => uebTuer(einsatz, 3, 8).v
    }, {
      text: 'Der Vorhang hält den Rauch im Raum und lässt dich und den Schlauch trotzdem durch.<br><b>Aufgabe:</b> Öffne die Tür und geh zur Markierung im Rauchraum.',
      ziel: () => [[1, 11]],
      erlaubt: ['gehen', 'Runde beenden', 'Tür prüfen', 'Tür öffnen'],
      fertig: einsatz => einsatz.tf === uebFeld(1, 11)
    }, {
      text: 'Gut. Und jetzt zurück – die Tür brauchst du nicht mehr.<br><b>Aufgabe:</b> Geh zurück in den Gang und schließ die Tür hinter dir.',
      erlaubt: ['gehen', 'Runde beenden', 'Tür schließen'],
      fertig: einsatz => uebTuer(einsatz, 3, 8).st === 'closed'
    }]
  },
  {
    titel: 'Lüften',
    kurz: 'Abluft öffnen, Lüfter per Funk',
    kit: {
      schlauch: 3,
      luefter: 1
    },
    merk: 'Erst die Abluftöffnung im verrauchten Raum, dann den Lüfter – nie umgekehrt. Ohne Abluft drückt der Lüfter den Rauch in saubere Räume und richtet dort Schaden an.',
    aufbau: einsatz => {
      uebRauch(einsatz, 'raum1', 3)
    },
    schritte: [{
      text: 'Den Rauch bekommst du mit dem <b>Überdrucklüfter</b> hinaus. Er bläst durch den Eingang Luft ins Gebäude – der Rauch braucht aber eine Öffnung, durch die er abziehen kann. Ohne sie drückt der Lüfter ihn in saubere Räume.<br><b>Aufgabe:</b> Öffne das Fenster im verrauchten Übungsraum.',
      ziel: () => [[2, 0]],
      erlaubt: ['gehen', 'Runde beenden', 'Fenster öffnen'],
      fertig: einsatz => einsatz.wins[uebFeld(2, 0)] === 'offen'
    }, {
      text: 'Die Abluft ist offen. Den Lüfter forderst du per Funk an, 1 AP.<br><b>Aufgabe:</b> Starte den Lüfter.',
      erlaubt: ['Lüfter starten', 'Runde beenden'],
      fertig: einsatz => einsatz.fan
    }, {
      text: 'Der Rauch zieht durch das Fenster ab. Das dauert ein paar Runden.<br><b>Aufgabe:</b> Beende Runden, bis im Übungsraum nur noch leichter Rauch ist.',
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => RAUM_KACHELN.raum1.every(kachel => einsatz.smoke[kachel] <= 1)
    }]
  },
  {
    titel: 'Rückzug',
    kurz: 'Durchsage der Atemschutzüberwachung, umkehren',
    kit: {
      schlauch: 3
    },
    merk: 'Sagt die Atemschutzüberwachung „Rückweg antreten“, kehrst du um – egal was noch zu tun ist. Wer erst mit pfeifendem Restdruckwarner herauskommt, gefährdet sich und andere. Auf dem Rückweg kann viel passieren.',
    aufbau: einsatz => {
      einsatz.air = 110
    },
    schritte: [{
      text: 'Deine Flasche hat nur noch <b>110 bar</b>. Die <b>Atemschutzüberwachung</b> rechnet mit: Reicht die Luft nur noch für den Rückweg mit Reserve, meldet sie sich per Funk.<br><b>Aufgabe:</b> Geh in Richtung Brandcontainer und hör auf den Funk.',
      ziel: () => [[12, 4]],
      erlaubt: ['gehen', 'Runde beenden', 'Tür prüfen', 'Tür öffnen'],
      fertig: einsatz => einsatz.msgs.slice(UEBUNG.beginn.msgs).some(meldung => meldung.t === 'asu')
    }, {
      text: '<b>Da ist die Durchsage!</b> Jetzt kehrst du um, egal was noch zu tun ist.<br><b>Aufgabe:</b> Geh zurück nach draußen.',
      erlaubt: ['gehen', 'Runde beenden'],
      fertig: einsatz => isOut(einsatz.tf),
      fehler: einsatz => einsatz.air <= 0 ? 'Halt! Die Flasche ist leer – im Einsatz müsste dich der Sicherheitstrupp holen.' : ''
    }]
  },
  {
    titel: 'Abschlussübung',
    kurz: 'Ein ganzer Einsatz ohne Hilfen',
    abschluss: true,
    ohnePlan: true,
    geraetehaus: true,
    // Nichts vorausgewählt: Der Trupp packt selbst (nur der Pflichtschlauch liegt bereit)
    kit: {},
    merk: '',
    aufbau: einsatz => {
      uebTuer(einsatz, 9, 5).st = 'closed';
      uebTuer(einsatz, 3, 8).st = 'closed';
      uebTuer(einsatz, 10, 10).st = 'closed';
      uebRauch(einsatz, 'brand', 3);
      uebRauch(einsatz, 'lager', 2);
      // Ein Brandherd, wenig Hitze: Erst die Person retten, dann reicht die Zeit noch, den Flashover (ab etwa Runde 13) zu verhindern
      einsatz.fire[uebFeld(12, 4)] = 1;
      einsatz.heat.brand = 4;
      uebPuppe(einsatz, 8, 11)
    },
    schritte: [{
      text: '<b>Abschlussübung.</b> Lage: Brand in der Übungsanlage, eine Person wird vermisst. Pack, was du brauchst, und rück aus.',
      ausruecken: () => ''
    }, {
      text: 'Ab jetzt sage ich nichts mehr – keine Hilfen, keine Markierungen. Person retten, Feuer löschen, und wenn du draußen bist: <b>Einsatz beenden</b>. Dann sprechen wir uns bei der Nachbesprechung.',
      erlaubt: [''],
      einweisung: true
    }]
  }
];

/* ---------- Ablauf ---------- */
// UEBUNG (daten.js): {aktiv, nr, schritt, halt, merk, beginn, sicherung}

// Fortschritt: Liste der geschafften Stationsnummern (1–12)
const uebungFertig = () => (SPIELSTAND.uebung && SPIELSTAND.uebung.fertig) || [];
const stationGebaut = nr => !!(STATIONEN[nr - 1] && STATIONEN[nr - 1].schritte);
const stationOffen = nr => nr < STATIONEN.length || STATIONEN.slice(0, -1).every((station, index) => uebungFertig().includes(index + 1));

const uebungStation = () => STATIONEN[UEBUNG.nr - 1];
const uebungAktuell = () => uebungStation().schritte[UEBUNG.schritt];

// Prüft, ob ein Knopf mit diesem Text im aktuellen Schritt freigegeben ist
function uebungErlaubt(text) {
  if (!UEBUNG.aktiv) return true;
  if (UEBUNG.halt) return false;
  const schritt = uebungAktuell();
  return !!schritt && (schritt.erlaubt || []).some(teil => text.toLowerCase().includes(teil.toLowerCase()))
}

// Startet eine Station: baut die Übungsanlage auf und geht ins Gerätehaus oder direkt ins Spiel
function uebungStarten(nr) {
  const station = STATIONEN[nr - 1];
  if (!station || !station.schritte) return;
  audioKontext();
  UEBUNG = {
    aktiv: true,
    nr,
    schritt: 0,
    halt: false,
    merk: {},
    beginn: null,
    sicherung: null
  };
  ZUSTAND.watch = false;
  ZUSTAND.rep = null;

  useLevel('uebung');
  const kit = {
    ...startBestand(),
    ...station.kit
  };
  // Im Modus Brandverlauf brennt nichts vor
  ZUSTAND.sim = true;
  const einsatz = makeMission(kit);
  ZUSTAND.sim = false;

  einsatz.diff = 'm';
  einsatz.fire.fill(0);
  einsatz.allSaid = true;
  einsatz.lage = [];
  einsatz.alarm.str = 'Feuerwehrschule';
  einsatz.alarm.info = `Station ${nr}: ${station.titel}`;
  for (const kachel in einsatz.doors)
    if (einsatz.doors[kachel].st !== 'haus') einsatz.doors[kachel].st = 'open';
  // Den Grundriss der Übungsanlage kennt der Trupp (außer in der Abschlussübung)
  if (!station.ohnePlan) einsatz.seen.fill(1);
  ZUSTAND.m = einsatz;
  if (station.aufbau) station.aufbau(einsatz);

  if (station.geraetehaus) {
    ZUSTAND.kit = kit;
    show('pack');
    uebungSchrittBeginnen(0)
  } else {
    uebungInsSpiel(kit);
    uebungSchrittBeginnen(0)
  }
}

// Der Trupp rückt in die Übungsanlage aus (ohne Einweisung)
function uebungInsSpiel(kit) {
  const einsatz = ZUSTAND.m;
  einsatz.kit = {
    ...kit
  };
  einsatz.maxHose = kit.schlauch * 15;
  einsatz.rt = null;
  einsatz.msgs = [];
  funkSichtbar = false;
  show('game')
}

// Beginnt den Schritt nummer der laufenden Station
function uebungSchrittBeginnen(nummer) {
  UEBUNG.schritt = nummer;
  UEBUNG.halt = false;
  const einsatz = ZUSTAND.m,
    schritt = uebungAktuell();
  // Manche Schritte stellen sich ihre Lage selbst her
  if (schritt.aufbau) {
    // Ein noch laufender Weg passt danach nicht mehr
    AUTO_LAUF = null;
    schritt.aufbau(einsatz)
  }
  UEBUNG.beginn = {
    hose: [...einsatz.hose],
    round: einsatz.round,
    msgs: einsatz.msgs.length,
    durch: einsatz.pen.durch
  };
  UEBUNG.sicherung = structuredClone(einsatz);
  UEBUNG.merkSicherung = {
    ...UEBUNG.merk
  };
  uebungBox();
  if (ZUSTAND.scr === 'game') {
    ui();
    draw()
  }
}

// Nach jeder Handlung: Fehler und Erfolg des aktuellen Schritts prüfen
function uebungPruefen() {
  if (!UEBUNG.aktiv || UEBUNG.halt || ZUSTAND.scr !== 'game') return;
  const einsatz = ZUSTAND.m,
    schritt = uebungAktuell();
  if (!schritt || schritt.weiter) return;

  const fehler = schritt.fehler && schritt.fehler(einsatz);
  if (fehler) return uebungFehler(fehler, true);
  if (schritt.fertig && schritt.fertig(einsatz)) uebungWeiter()
}

// Nächster Schritt oder Station geschafft
function uebungWeiter() {
  const station = uebungStation();
  // Schritte auslassen, deren Aufgabe schon nebenbei erledigt wurde
  let naechster = UEBUNG.schritt + 1;
  while (naechster < station.schritte.length - 1 && station.schritte[naechster].schonErledigt?.(ZUSTAND.m)) naechster++;
  if (naechster < station.schritte.length) {
    GERAEUSCHE.ok();
    uebungSchrittBeginnen(naechster);
    return
  }

  // Station geschafft
  SPIELSTAND.uebung = SPIELSTAND.uebung || {
    fertig: []
  };
  if (!SPIELSTAND.uebung.fertig.includes(UEBUNG.nr)) SPIELSTAND.uebung.fertig.push(UEBUNG.nr);
  saveStore();
  GERAEUSCHE.ok();
  UEBUNG.halt = true;
  const naechste = UEBUNG.nr + 1,
    weiterMoeglich = stationGebaut(naechste) && stationOffen(naechste);
  uebungBox(`<b>Station ${UEBUNG.nr} geschafft!</b><br>Merk dir: ${station.merk}`, [
    weiterMoeglich ? ['Nächste Station', () => uebungStarten(naechste), 'pri'] : null,
    ['Zur Übersicht', uebungBeenden, weiterMoeglich ? '' : 'pri']
  ].filter(Boolean));
  if (ZUSTAND.scr === 'game') ui()
}

// Fehler: der Ausbilder hält an; zuruecksetzen = auf den Anfang des Schritts zurück
function uebungFehler(text, zuruecksetzen) {
  UEBUNG.halt = true;
  GERAEUSCHE.warn();
  uebungBox(text, [
    [zuruecksetzen ? 'Nochmal' : 'Verstanden', () => {
      if (zuruecksetzen) {
        if (AUTO_LAUF) AUTO_LAUF.stop = true;
        bewegungLaeuft = false;
        ZUSTAND.m = structuredClone(UEBUNG.sicherung);
        UEBUNG.merk = {
          ...UEBUNG.merkSicherung
        };
        basisVersion = -1;
        calcVis()
      }
      UEBUNG.halt = false;
      uebungBox();
      if (ZUSTAND.scr === 'game') {
        ui();
        draw()
      }
    }, 'pri']
  ], true);
  if (ZUSTAND.scr === 'game') ui()
}

// „Einsatz beenden“ oder leere Flasche im Atemschutzlehrgang
function uebungEinsatzEnde() {
  if (uebungStation().abschluss && !UEBUNG.halt) return uebungNachbesprechung();
  if (ZUSTAND.m && ZUSTAND.m.air <= 0 && !UEBUNG.halt) {
    ZUSTAND.m.air = 0;
    return uebungFehler('Halt! Die Flasche ist leer. Im Einsatz müsste dich jetzt der Sicherheitstrupp herausholen. Behalte das Manometer im Blick!', true)
  }
  uebungBeenden()
}

// Nachbesprechung der Abschlussübung: was gut lief, was nicht, bestanden oder nicht
function uebungNachbesprechung() {
  const einsatz = ZUSTAND.m;
  UEBUNG.halt = true;
  bewegungLaeuft = false;
  const draussen = isOut(einsatz.tf),
    person = einsatz.persons[0],
    zustand = Math.round(person.hp / 5),
    gerettet = person.st === 'out' && zustand > 0,
    feuerAus = !brandAktiv(einsatz),
    explosion = einsatz.pen.durch > 0,
    flashover = Object.keys(einsatz.fo || {}).length > 0,
    luftLeer = einsatz.air <= 0;
  // Bestanden ist, wer die Person lebend rettet, das Feuer löscht und nicht ohne Luft dasteht. Alles andere sind Hinweise.
  const punkte = [
    [gerettet, gerettet ? `Person gerettet, Zustand ${zustand} %` : person.st === 'out' ? 'Person nur tot geborgen' : 'Person nicht gerettet'],
    [feuerAus, feuerAus ? 'Feuer gelöscht' : einsatz.fire.some(Boolean) ? 'Das Feuer brennt noch' : 'Nicht nachgelöscht, es glimmt noch'],
    [!luftLeer, luftLeer ? 'Luft leer – der Sicherheitstrupp musste dich holen' : 'Die Luft hat gereicht']
  ];
  const bestanden = punkte.every(([gut]) => gut);

  // Hinweise, die nicht durchfallen lassen
  const hinweise = [],
    ungeprueft = Object.values(einsatz.doors).filter(tuer => tuer.trupp && !tuer.chk).length,
    kontaminiert = Object.keys(einsatz.kontRaum || {}).length;
  if (!luftLeer && !draussen) hinweise.push('Einsatz mitten im Gebäude abgebrochen');
  if (explosion) hinweise.push('Rauchgasexplosion: heiße Tür ungekühlt geöffnet');
  if (flashover) hinweise.push('Flashover im Brandraum');
  if (ungeprueft) hinweise.push(`${ungeprueft === 1 ? 'Eine Tür' : ungeprueft + ' Türen'} ohne Prüfung geöffnet`);
  if (einsatz.pen.regel) hinweise.push(`Abstandsregel ${einsatz.pen.regel}× verletzt (mehr als 3 Felder vom Strahlrohr)`);
  if (kontaminiert) hinweise.push(`Kontamination: ${kontaminiert} ${kontaminiert === 1 ? 'Raum' : 'Räume'} verraucht`);
  if (einsatz.red && einsatz.red.length) hinweise.push('Mit weniger als 50 bar herausgekommen');
  if (einsatz.pen.wasser) hinweise.push('Wasser ohne Feuer gegeben – Wasserschaden');
  if (person.st === 'out' && !person.hood && einsatz.kit.haube) hinweise.push('Fluchthaube nicht benutzt');

  let abzeichenNeu = false;
  if (bestanden) {
    SPIELSTAND.uebung = SPIELSTAND.uebung || {
      fertig: []
    };
    if (!SPIELSTAND.uebung.fertig.includes(UEBUNG.nr)) SPIELSTAND.uebung.fertig.push(UEBUNG.nr);
    const stand = abzeichenStand();
    if (!stand.got.grundausbildung) {
      stand.got.grundausbildung = {
        stufe: null,
        am: new Date().toISOString().slice(0, 10)
      };
      abzeichenNeu = true
    }
    saveStore()
  }

  uebungBox();
  $('ausb').classList.remove('on');
  $('uebBerK').innerHTML = `<h2 style="color:var(--yel)">Nachbesprechung</h2><div class="lgm"><img src="img/zf.webp" alt="Ausbilder"><div class="bub"><p><b>Ausbilder ${AUSBILDER_NAME}</b></p><p>${bestanden ? (hinweise.length ? 'Sehr gut! Der Rest kommt mit der Erfahrung. Bereit für den ersten Einsatz.' : 'Hervorragende Arbeit! Du bist bereit für den Feuerwehrdienst.') : 'Leider nicht bestanden. Schau dir an, was schiefging, und versuch es nochmal.'}</p></div></div><ul class="uebPunkte">${punkte.map(([gut, text]) => `<li class="${gut ? 'gut' : 'schlecht'}">${gut ? '✓' : '✗'} ${text}</li>`).join('')}${hinweise.map(text => `<li class="hinweis">! ${text}</li>`).join('')}</ul>${abzeichenNeu ? '<h3>Abzeichen erhalten</h3><div class="abzNeu"><div class="abz"><span id="uebAbz"></span><div><b>Atemschutz-Grundausbildung</b><small>Alle 12 Stationen des Atemschutzlehrgangs geschafft</small></div></div></div>' : ''}<div class="row"><button class="b${bestanden ? '' : ' pri'}" id="bUebNochmal">Nochmal</button><button class="b${bestanden ? ' pri' : ''}" id="bUebFertig">Zur Übersicht</button></div>`;
  if (abzeichenNeu) {
    $('uebAbz').replaceWith(spangeLeinwand('grundausbildung', null, 3));
    setTimeout(() => GERAEUSCHE.fanfare(), 400)
  } else if (bestanden) GERAEUSCHE.ok();
  else GERAEUSCHE.warn();
  $('bUebNochmal').onclick = () => {
    $('uebBer').classList.remove('on');
    uebungStarten(UEBUNG.nr)
  };
  $('bUebFertig').onclick = () => {
    $('uebBer').classList.remove('on');
    uebungBeenden()
  };
  $('uebBer').classList.add('on')
}

// Station verlassen und zur Übersicht
function uebungBeenden() {
  UEBUNG = {
    aktiv: false
  };
  clearTimeout(BOT.tm);
  bewegungLaeuft = false;
  ZUSTAND.m = null;
  // Die Übungsausrüstung soll nicht die eigene Packung ersetzen
  ZUSTAND.kit = letztePackung();
  uebungBox();
  show('uebSel')
}

// Ausrücken aus dem Gerätehaus (Station 1)
function uebungAusruecken() {
  if (weight(ZUSTAND.kit) > MAX_GEWICHT) return;
  const schritt = uebungAktuell(),
    fehler = schritt && schritt.ausruecken ? schritt.ausruecken(ZUSTAND.kit) : '';
  if (fehler) return uebungFehler(fehler, false);

  GERAEUSCHE.tatuetata();
  uebungInsSpiel({
    ...ZUSTAND.kit
  });
  uebungWeiter()
}

/* ---------- Anzeige ---------- */
// Sprechblase des Ausbilders. Ohne Text: Text des aktuellen Schritts.
// knoepfe: [[Beschriftung, Funktion, Klasse], …]
function uebungBox(text, knoepfe, halt) {
  const box = $('ausb');
  if (!UEBUNG.aktiv) {
    box.classList.remove('on');
    return
  }

  // Im Gerätehaus oben in der Liste, im Spiel unten auf dem Spielfeld
  const ziel = ZUSTAND.scr === 'pack' ? $('packH').parentNode : $('stage');
  if (box.parentNode !== ziel) {
    if (ZUSTAND.scr === 'pack') ziel.insertBefore(box, $('alz'));
    else ziel.appendChild(box)
  }

  const schritt = uebungAktuell(),
    station = uebungStation();
  if (text == null) {
    text = schritt ? schritt.text : '';
    knoepfe = schritt && schritt.weiter ? [
      ['Weiter', uebungWeiter, 'pri']
    ] : schritt && schritt.einweisung ? [
      ['Los geht\'s', () => box.classList.add('klein'), 'pri']
    ] : []
  }
  box.classList.add('on');
  box.classList.remove('klein');
  box.classList.toggle('halt', !!halt);
  box.innerHTML = `<img src="img/zf.webp" alt="Ausbilder"><div class="bub"><p class="kopf"><b>Ausbilder ${AUSBILDER_NAME}</b> · Station ${UEBUNG.nr}: ${station.titel}<span>▾</span></p><div class="txt"><p>${text}</p>${knoepfe&&knoepfe.length?`<div class="row">${knoepfe.map(([beschriftung,funktion,klasse],nummer)=>`<button class="b ${klasse||''}" data-n="${nummer}">${beschriftung}</button>`).join('')}</div>`:''}</div></div>`;
  // Einklappen über die Kopfzeile oder die Figur; eingeklappt bleibt nur die Figur, ein Tipp darauf öffnet die Blase wieder
  const umschalten = () => box.classList.toggle('klein');
  box.querySelector('.kopf').onclick = umschalten;
  box.querySelector('img').onclick = umschalten;
  (knoepfe || []).forEach(([beschriftung, funktion], nummer) => box.querySelector(`[data-n="${nummer}"]`).onclick = funktion)
}

// Knöpfe im Spiel: nicht freigegebene sperren, freigegebene hervorheben
function uebungKnoepfe() {
  // Abschlussübung: keine Sperren, keine Hervorhebung, „Einsatz beenden“ bleibt
  if (uebungStation().abschluss && !UEBUNG.halt) return;
  document.querySelectorAll('#acts button, #glob button').forEach(knopf => {
    const aktion = AKTUELLE_AKTIONEN[+knopf.dataset.k];
    if (!aktion) return;
    if (aktion.l === 'Einsatz beenden' || aktion.l === 'Wirklich beenden?') {
      knopf.querySelector('span').textContent = aktion.l === 'Einsatz beenden' ? 'Übung abbrechen' : 'Wirklich abbrechen?';
      knopf.querySelector('small').textContent = 'zur Übersicht';
      return
    }
    const frei = !UEBUNG.halt && (aktion.ueb || uebungErlaubt(aktion.l));
    if (!frei) {
      knopf.disabled = true;
      knopf.classList.add('uebAus');
      // Sagen, warum der Knopf gesperrt ist – sonst sieht es nach einem Fehler aus
      if (!aktion.dis) knopf.querySelector('small').textContent = 'erst die Aufgabe'
    } else if (!aktion.dis) knopf.classList.add('uebHl')
  })
}

// Eigene Übungsknöpfe des aktuellen Schritts (für dauerAktionen)
function uebungZusatzKnoepfe() {
  const schritt = uebungAktuell();
  if (!schritt || !schritt.knoepfe || UEBUNG.halt) return [];
  return schritt.knoepfe.map(knopf => ({
    l: knopf.l,
    ap: 0,
    fn: knopf.fn,
    cls: 'yel wide',
    note: knopf.note,
    ueb: 1,
    dis: ''
  }))
}

// Zielfelder blau blinkend markieren
function uebungZeichnen(kontext) {
  const schritt = uebungAktuell();
  if (!schritt || !schritt.ziel || UEBUNG.halt) return;
  kontext.strokeStyle = bildZaehler % 4 < 2 ? '#5ad1ff' : '#1a7ad8';
  kontext.lineWidth = 2;
  for (const [x, y] of schritt.ziel(ZUSTAND.m)) {
    kontext.strokeRect(x * KACHEL_PX + 2, y * KACHEL_PX + 2, KACHEL_PX - 4, KACHEL_PX - 4);
    kontext.fillStyle = 'rgba(90,209,255,.22)';
    kontext.fillRect(x * KACHEL_PX + 3, y * KACHEL_PX + 3, KACHEL_PX - 6, KACHEL_PX - 6)
  }
}

/* ---------- Übersicht ---------- */
function renderUebSel() {
  const fertig = uebungFertig(),
    anzahl = fertig.length;
  $('uebGruss').innerHTML = anzahl === 0 ? `<p>Gude! Ich bin <b>${AUSBILDER_NAME}</b>, dein Ausbilder. Hier in der Übungsanlage lernst du Schritt für Schritt, was du im Einsatz brauchst. Fehler sind hier erlaubt.</p>` : anzahl < STATIONEN.length ? `<p>Weiter geht's! <b>${anzahl} von ${STATIONEN.length}</b> Stationen hast du geschafft. Jede Station kannst du beliebig oft wiederholen.</p>` : '<p>Alle Stationen geschafft – die Atemschutz-Grundausbildung ist bestanden! Üben darfst du trotzdem jederzeit.</p>';

  $('uebListe').innerHTML = STATIONEN.map((station, index) => {
    const nr = index + 1,
      gebaut = stationGebaut(nr),
      offen = stationOffen(nr),
      geschafft = fertig.includes(nr);
    const status = !gebaut ? 'in Vorbereitung' : !offen ? 'erst nach allen Stationen' : geschafft ? '✓ geschafft' : station.kurz;
    return `<button class="b${geschafft?' fertig':''}" data-st="${nr}" ${gebaut&&offen?'':'disabled'}><span>${nr} · ${station.titel}</span><small>${status}</small></button>`
  }).join('')
}

$('uebListe').onclick = ereignis => {
  const knopf = ereignis.target.closest('button');
  if (knopf && !knopf.disabled) uebungStarten(+knopf.dataset.st)
};
$('bUebZurueck').onclick = () => show('title');
// Hauptmenü: Popup „Atemschutzlehrgang“ mit Theorie (Hilfe, siehe start.js) und Praxis (Stationen)
const lehrgangOn = sichtbar => $('lehrgang').classList.toggle('on', sichtbar);
$('bUeb').onclick = () => lehrgangOn(true);
$('bLehrgangX').onclick = () => lehrgangOn(false);
$('lehrgang').onclick = ereignis => {
  if (ereignis.target.id === 'lehrgang') lehrgangOn(false)
};
$('bPraxis').onclick = () => {
  lehrgangOn(false);
  show('uebSel')
};

// Wehrname für „Willkommen in der …“: „Freiwillige Feuerwehr X“ → „Freiwilligen Feuerwehr X“; ohne Namen „Feuerwehr“
function wehrImDativ(wehr) {
  wehr = (wehr || '').trim();
  if (!wehr) return 'Feuerwehr';
  return wehr.replace(/^(Freiwillige|Freiwilliger)\s/i, 'Freiwilligen ').replace(/^Die\s/i, '')
}
$('bUebJa').onclick = () => {
  $('uebFrage').classList.remove('on');
  show('uebSel')
};
$('bUebNein').onclick = () => $('uebFrage').classList.remove('on');
