/* =====================================================================
   F2Y – Feuer in Pixelstadt · einsaetze/efh.js
   ---------------------------------------------------------------------
   Einsatz „Einfamilienhaus“. Jede Einsatzdatei trägt sich in LEVELS ein
   (siehe sprites.js) und beschreibt nur Daten, keine Spiellogik.
   Alle Angaben in Kachel-Koordinaten [x, y]; die zwei Reihen unter dem
   Haus sind immer Straße (links das Löschfahrzeug).

   plan    Grundriss je Reihe: W Wand · . Boden · A/B Fenster waagerecht/senkrecht
           · H Zugang von draußen (Haustür, immer offen) · R Rolltor (Zugang, breit)
           · andere Buchstaben Innentüren (Tür quer zwischen zwei Wänden)
   raum    gleiche Größe wie plan: Buchstabe je Bodenkachel = Raum (Schlüssel in rooms)
   rooms   je Buchstabe: id, Name, „im …“, „zum …“, Bodenbelag (BOEDEN in sprites.js)
   boden   Ausnahmen beim Bodenbelag: [x0, y0, x1, y1, Belag]
   flure   Verkehrswege: kein Flashover, Fliesen brennen nur bei großer Hitze
   moebel  [Art, x, y] – Art verweist auf MOEBEL in sprites.js
   truck   Kacheln der Straße bis zu dieser x-Spalte gehören zum Fahrzeug
   luefter Platz des Überdrucklüfters vor der Haustür
   plane   Wartepunkte auf der gelben Plane (Sicherheitstrupp, zusätzlicher Trupp)
   start   Startplatz Truppführer und Truppmann
   feuer   mögliche Brandausbrüche: [Raum, [Kacheln], Wahrscheinlichkeit], mit 'm' als viertem Feld nicht auf Leicht
   leute   mögliche Plätze des Erwachsenen (und der älteren Person)
   personen  (statt leute, freiwillig) eigene Personenliste, je Eintrag:
           {k: 'adult'|'senior'|'child', look: Aussehen aus PERSONEN_LOOK in objekte.js
            (mech, azubi, koch, gast, gast2, nachbar), n: Bezeichnung, at: [[x,y]…]
            mögliche Plätze, wach: Anteil ansprechbar (0–1), flieht: rettet sich
            selbst, wenn der Weg frei ist, schwer: nur auf Schwer}
           versteck: ['umkleidekabine'] (freiwillig) Person steckt in einem dieser Möbel statt auf at
           Kinder (k 'child') verstecken sich in Möbeln aus VERSTECK (haus.js).
   zu      (freiwillig) Innentüren [x, y], die immer geschlossen (nicht abgeschlossen) starten
   wohnungstuer, massivtuer, brandschutz  (freiwillig) Innentüren [x, y] dieser Türart (TUER_ARTEN in
           regeln.js), alle übrigen Innentüren sind Holztüren. Brandschutztüren starten immer
           geschlossen; andere nur, wenn sie auch in zu stehen, sonst wird es ausgelost
   abgeschlossen (freiwillig) {tueren: [[x, y]…], l, m, s}: alle zu, so viele je Stufe abgeschlossen
   keil    (freiwillig) Brandschutztüren [x, y]; ab Mittel hält ein Holzkeil eine davon offen
   nummern (freiwillig) [x, y, Text]: Zimmernummer auf dem Boden
   fensterOffen (freiwillig) Fenster [x, y], die von Anfang an offen stehen (z. B. Parkhaus)
   lage    (freiwillig) (einsatz, wach) => Text der Lagemeldung des Einsatzleiters
   zugang  (freiwillig) z. B. 'über das Rolltor' – Auftrag des Fahrzeugführers
   nbName  (freiwillig) wer den Satz nb sagt, sonst „Nachbarin“
   Gasflaschen: Möbel gasflasche oder schweisswagen gelten automatisch als Gasflasche.
   katze   Räume, in denen die Katze sein darf
   katzeName (freiwillig) diese Katze ist immer da und wird in nb genannt
   tiere   (freiwillig) weitere Tiere: {art: 'katze'|'hund', name, moebel: Box oder Zwinger}, siehe tiere.js
   name    Anzeigename, enthält die Straße oder den Namen des Betriebs · adresse: Straße und Hausnummer für den Pager
   key     technischer Kurzname (bleibt fest, daran hängen Bestwerte); Kategorie siehe EINSATZ_KATEGORIEN in abzeichen.js
   stich   Einsatzstichwort auf dem Pager · info: mögliche Zusatzinfos
   nb      Satz der Nachbarin in der Lagemeldung
   info, nb und personen.at dürfen auch Funktionen sein: brandraum => Wert (siehe werkstatt.js);
           info und nb bekommen als zweiten Wert, ob ein Kind vermisst wird (KIND_CHANCE in daten.js)
   nbKatze (freiwillig) Funktion name => Satz, den die Nachbarin anhängt, wenn sie die Katze erwähnt
   ===================================================================== */
LEVELS.efh = {
  key: 'efh',
  name: 'Einfamilienhaus am Ahornweg',
  adresse: 'Ahornweg 12',
  stich: 'F2Y – Wohnhausbrand, Personen vermisst',
  info: ['Rauch aus Fenster', 'Rauchmelder ausgelöst', 'Nachbar meldet Hilferufe', 'Feuerschein im Erdgeschoss', 'Rauch aus Dachbereich'],
  plan: [
    "WWAWWWWWWWWAWW",
    "W....W..W....W",
    "W....W..o....W",
    "W....o..WWWWWW",
    "W....W..W....W",
    "W....W..W....W",
    "WWWWWW..c....B",
    "W....W..W....W",
    "W....W..WWWWWW",
    "B....W..W....W",
    "W....W..c....B",
    "W....o..W....W",
    "W....W..W....W",
    "WWAWWWHHWWWWWW"
  ],
  raum: [
    "              ",
    " kkkk ff bbbb ",
    " kkkk ff bbbb ",
    " kkkk ff      ",
    " kkkk ff ssss ",
    " kkkk ff ssss ",
    "      ff ssss ",
    " wwww ff ssss ",
    " wwww ff      ",
    " wwww ff cccc ",
    " wwww ff cccc ",
    " wwww ff cccc ",
    " wwww ff cccc ",
    "              "
  ],
  rooms: {
    k: ['kueche', 'Küche', 'in der Küche', 'zur Küche', 'kueche'],
    w: ['wohn', 'Wohnzimmer', 'im Wohnzimmer', 'zum Wohnzimmer', 'holz'],
    f: ['flur', 'Flur', 'im Flur', 'zum Flur', 'flur'],
    b: ['bad', 'Bad', 'im Bad', 'zum Bad', 'bad'],
    s: ['schlaf', 'Schlafzimmer', 'im Schlafzimmer', 'zum Schlafzimmer', 'holz'],
    c: ['kind', 'Kinderzimmer', 'im Kinderzimmer', 'zum Kinderzimmer', 'holz']
  },
  boden: [
    [1, 9, 3, 11, 'teppich'],
    [6, 4, 7, 10, 'laeufer']
  ],
  flure: ['flur'],
  moebel: [
    ['kuehlschrank', 1, 1],
    ['herd', 2, 1],
    ['spuele', 3, 1],
    ['arbeitsplatte', 4, 1],
    ['esstisch', 2, 3],
    ['stuhl', 2, 4],
    ['stuhl', 3, 4],
    ['pflanze', 4, 5],
    ['tv', 1, 7],
    ['regal', 3, 7],
    ['sessel', 4, 9],
    ['couchtisch', 2, 10],
    ['sofalinks', 1, 10],
    ['pflanze', 4, 12],
    ['garderobe', 7, 1],
    ['waschbecken', 9, 1],
    ['wc', 10, 1],
    ['wanne', 11, 1],
    ['kommode', 9, 5],
    ['nachttisch', 10, 4],
    ['doppelbett', 11, 4],
    ['schrank', 9, 9],
    ['spielkiste', 12, 12],
    ['bettrechts', 11, 9],
    ['schreibtisch', 10, 12],
    ['stuhl', 10, 11]
  ],
  truck: 5,
  luefter: [7, 15],
  // Gelbe Plane mit dem Sicherheitstrupp, darunter die Wartefelder des Schlauchtrupps neben dem Eingang
  plane: [[8, 15], [9, 15]],
  schlauchtrupp: [[8, 14], [9, 14]],
  // Verteiler direkt vor dem Eingang: hier beginnt der Schlauch des Trupps
  vert: [6, 14],
  start: [
    [6, 14],
    [6, 15]
  ],
  feuer: [
    ['wohn', [[1, 10], [1, 11]], .4],
    ['kueche', [[2, 1]], .25],
    ['schlaf', [[9, 5]], .15],
    ['kind', [[10, 12], [11, 12]], .1],
    ['wohn', [[1, 7]], .1]
  ],
  leute: [
    [11, 7],
    [9, 7],
    [10, 2],
    [1, 5],
    [4, 11],
    [7, 4],
    [9, 12],
    [11, 11]
  ],
  katze: ['kueche', 'wohn', 'bad', 'schlaf', 'kind'],
  nb: (brandraum, mitKind) => mitKind
    ? '„Der Kleine versteckt sich immer, wenn er Angst hat. Bitte holen Sie ihn raus!“'
    : '„Vorhin brannte drinnen noch Licht, da ist bestimmt jemand zu Hause. Der Kleine ist zum Glück bei der Oma!“',
  // Satz, den der Nachbar anhängt, wenn er die Katze erwähnt
  nbKatze: name => `Und die schwarze Katze ${name} ist auch noch irgendwo im Haus!`
};
