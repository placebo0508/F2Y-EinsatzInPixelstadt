/* =====================================================================
   F2Y – Feuer in Pixelstadt · ton.js
   ---------------------------------------------------------------------
   Geräusche im 8-Bit-Stil, live erzeugt mit der Web-Audio-Schnittstelle.
   Es gibt keine Tondateien: tone() spielt einen Ton, noise() ein Rauschen.
   GERAEUSCHE enthält die fertigen Geräusche (Pager, Schritte, Zischen, Katze …).
   ===================================================================== */
// Audio-Kontext; wird erst beim ersten Ton angelegt (Browser verlangen vorher eine Eingabe)
let AUDIO_KONTEXT = null;

// Liefert den Audio-Kontext oder null, wenn der Ton ausgeschaltet ist.
// Legt den Kontext beim ersten Aufruf an und weckt ihn auf, falls der Browser ihn angehalten hat.
function audioKontext() {
  if (ZUSTAND.mute) return null;

  try {
    AUDIO_KONTEXT = AUDIO_KONTEXT || new(window.AudioContext || window.webkitAudioContext)();
    if (AUDIO_KONTEXT.state === 'suspended') AUDIO_KONTEXT.resume()
  } catch (fehler) {
    AUDIO_KONTEXT = null
  }

  return AUDIO_KONTEXT
}

// Spielt einen kurzen Ton mit Frequenz (Hz), Dauer (s), Wellenform, Lautstärke und Verzögerung.
// Erzeugt dazu einen Oszillator, dessen Lautstärke über einen Verstärker exponentiell ausklingt.
function tone(frequenz, dauer, wellenform = 'square', lautstaerke = .05, verzoegerung = 0) {
  const audio = audioKontext();
  if (!audio) return;

  const oszillator = audio.createOscillator(),
    verstaerker = audio.createGain(),
    startZeit = audio.currentTime + verzoegerung;

  oszillator.type = wellenform;
  oszillator.frequency.value = frequenz;
  verstaerker.gain.setValueAtTime(lautstaerke, startZeit);
  verstaerker.gain.exponentialRampToValueAtTime(.0001, startZeit + dauer);

  oszillator.connect(verstaerker);
  verstaerker.connect(audio.destination);
  oszillator.start(startZeit);
  oszillator.stop(startZeit + dauer + .03)
}

// Spielt ein Rauschen der angegebenen Dauer (Zischen beim Löschen, Explosion).
// Füllt einen Audiopuffer mit leiser werdendem Zufallsrauschen und spielt ihn einmal ab.
function noise(dauer, lautstaerke = .03) {
  const audio = audioKontext();
  if (!audio) return;

  const puffer = audio.createBuffer(1, audio.sampleRate * dauer, audio.sampleRate),
    kanal = puffer.getChannelData(0);
  for (let i = 0; i < kanal.length; i++) kanal[i] = (Math.random() * 2 - 1) * (1 - i / kanal.length);

  const quelle = audio.createBufferSource(),
    verstaerker = audio.createGain();
  verstaerker.gain.value = lautstaerke;
  quelle.buffer = puffer;

  quelle.connect(verstaerker);
  verstaerker.connect(audio.destination);
  quelle.start()
}

// Alle Geräusche des Spiels
const GERAEUSCHE = {
  // Pager-Alarm beim Einsatzbeginn.
  // Spielt dreimal hintereinander die Tonfolge hoch-tief-hoch.
  pager() {
    for (let i = 0; i < 3; i++) {
      tone(2400, .11, 'square', .05, i * .55);
      tone(1800, .11, 'square', .05, i * .55 + .14);
      tone(2400, .11, 'square', .05, i * .55 + .28)
    }
  },

  // Warnsignal bei Gefahr.
  // Spielt drei gleiche kurze Pieptöne im Abstand von 0,28 s.
  warn() {
    [0, .28, .56].forEach(zeit => tone(1900, .18, 'square', .045, zeit))
  },

  // Erfolgsmelodie beim Einfangen der Katze.
  // Spielt vier aufsteigende Töne kurz nacheinander.
  cat() {
    [784, 988, 1175, 1568].forEach((frequenz, nummer) => tone(frequenz, .13, 'square', .04, nummer * .09))
  },

  // Bestätigungsmelodie bei Erfolg.
  // Spielt einen aufsteigenden Dur-Dreiklang mit Oktave als Dreieckston.
  ok() {
    [523, 659, 784, 1047].forEach((frequenz, nummer) => tone(frequenz, .12, 'triangle', .08, nummer * .08))
  },

  // Fanfare für ein neues Abzeichen im Einsatzbericht.
  // Kurz-kurz-lang auf G und hohem C.
  fanfare() {
    [[784, 0], [784, .12], [1047, .24]].forEach(([frequenz, zeit], nummer) => tone(frequenz, nummer < 2 ? .1 : .35, 'square', .045, zeit))
  },

  // Martinshorn beim Ausrücken: Tatü-tata, zweimal.
  // Ein Oszillator wechselt zwischen a' (440 Hz) und d'' (587 Hz), mit weichem Ein- und Ausblenden.
  tatuetata() {
    const audio = audioKontext();
    if (!audio) return;
    const oszillator = audio.createOscillator(),
      verstaerker = audio.createGain(),
      start = audio.currentTime + .05,
      laenge = .62,
      folge = [440, 587, 440, 587];
    oszillator.type = 'square';
    folge.forEach((frequenz, nummer) => oszillator.frequency.setValueAtTime(frequenz, start + nummer * laenge));
    const ende = start + folge.length * laenge;
    verstaerker.gain.setValueAtTime(.0001, start);
    verstaerker.gain.exponentialRampToValueAtTime(.035, start + .06);
    verstaerker.gain.setValueAtTime(.035, ende - .15);
    verstaerker.gain.exponentialRampToValueAtTime(.0001, ende);
    oszillator.connect(verstaerker);
    verstaerker.connect(audio.destination);
    oszillator.start(start);
    oszillator.stop(ende + .05)
  },

  // Funkgeräusch bei Funksprüchen.
  // Kurzes Rauschen, gefolgt von einem leisen Piep.
  radio() {
    noise(.12, .025);
    tone(1200, .05, 'square', .02, .12)
  },

  // Explosionsgeräusch (z. B. Durchzündung).
  // Lautes Rauschen zusammen mit einem tiefen Sägezahnton.
  boom() {
    noise(.6, .12);
    tone(70, .5, 'sawtooth', .1)
  },

  // Schrittgeräusch beim Gehen.
  // Ein sehr kurzer, tiefer Dreieckston.
  step() {
    tone(180, .03, 'triangle', .03)
  },

  // Zischen beim Löschen.
  // Ein kurzes Rauschen mittlerer Lautstärke.
  hiss() {
    noise(.25, .04)
  },

  // Signal für eine neue Runde.
  // Zwei aufsteigende Dreiecktöne nacheinander.
  round() {
    tone(392, .08, 'triangle', .06);
    tone(523, .1, 'triangle', .06, .08)
  }
};
