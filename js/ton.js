/* =====================================================================
   F2Y – Feuer in Pixelstadt · ton.js
   ---------------------------------------------------------------------
   Geräusche im 8-Bit-Stil, live erzeugt mit der Web-Audio-Schnittstelle.
   Es gibt keine Tondateien: tone() spielt einen Ton, noise() ein Rauschen.
   SND enthält die fertigen Geräusche (Pager, Schritte, Zischen, Katze …).
   ===================================================================== */
// Audio-Kontext; wird erst beim ersten Ton angelegt (Browser verlangen vorher eine Eingabe)
let AC = null;

// Liefert den Audio-Kontext oder null, wenn der Ton ausgeschaltet ist
function ac() {
  if (S.mute) return null;
  try {
    AC = AC || new(window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume()
  } catch (e) {
    AC = null
  }
  return AC
}

// Ton mit Frequenz f (Hz), Dauer d (s), Wellenform, Lautstärke v und Verzögerung t0
function tone(f, d, type = 'square', v = .05, t0 = 0) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime + t0;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + d + .03)
}

// Rauschen der Dauer d (Zischen beim Löschen, Explosion)
function noise(d, v = .03) {
  const a = ac();
  if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  const s = a.createBufferSource(),
    g = a.createGain();
  g.gain.value = v;
  s.buffer = b;
  s.connect(g);
  g.connect(a.destination);
  s.start()
}

// Alle Geräusche des Spiels
const SND = {
  pager() {
    for (let i = 0; i < 3; i++) {
      tone(2400, .11, 'square', .05, i * .55);
      tone(1800, .11, 'square', .05, i * .55 + .14);
      tone(2400, .11, 'square', .05, i * .55 + .28)
    }
  },
  warn() {
    [0, .28, .56].forEach(t => tone(1900, .18, 'square', .045, t))
  },
  cat() {
    [784, 988, 1175, 1568].forEach((f, k) => tone(f, .13, 'square', .04, k * .09))
  },
  ok() {
    [523, 659, 784, 1047].forEach((f, k) => tone(f, .12, 'triangle', .08, k * .08))
  },
  radio() {
    noise(.12, .025);
    tone(1200, .05, 'square', .02, .12)
  },
  boom() {
    noise(.6, .12);
    tone(70, .5, 'sawtooth', .1)
  },
  step() {
    tone(180, .03, 'triangle', .03)
  },
  hiss() {
    noise(.25, .04)
  },
  round() {
    tone(392, .08, 'triangle', .06);
    tone(523, .1, 'triangle', .06, .08)
  }
};
