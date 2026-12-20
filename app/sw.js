// Offline-Speicher der App-Version: legt beim ersten Besuch alle Spieldateien ab und liefert sie danach ohne Internet aus.
// VERSION und DATEIEN schreibt app/app-bauen.py; eine neue VERSION lädt beim nächsten Öffnen alles neu.

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
const VERSION = '4d81d3fc91';
=======
<<<<<<< HEAD
const VERSION = '73e75f4ebb';
=======
<<<<<<< HEAD
const VERSION = '830a0f05f3';
>>>>>>> 74d431c (Übungsdienst Etappe 2: Stationen Türen, Löschen, Personensuche, Personenrettung)
=======
<<<<<<< HEAD
const VERSION = '38d477f417';
>>>>>>> 0b27188 (Übungsdienst Etappe 3: Stationen 9–12, Nachbesprechung, Abzeichen Atemschutz-Grundausbildung; Gude, Lagerecke, 3 Felder)
=======
const VERSION = 'e646cebbfc';
>>>>>>> 54fd364 (Übungsdienst: Rückzug über Durchsage der Atemschutzüberwachung statt gelber Marke)
=======
const VERSION = 'a06be9e452';
>>>>>>> b63838f (Übungsdienst heißt jetzt Atemschutzlehrgang)
=======
<<<<<<< HEAD
const VERSION = '727f055e86';
=======
const VERSION = '2cb6b3bce5';
>>>>>>> ff2614e (Übungsdienst Etappe 1: Übungsanlage, Ausbilder, Stationen 1–4)
>>>>>>> f1be4ee (Übungsdienst Etappe 1: Übungsanlage, Ausbilder, Stationen 1–4)
<<<<<<< HEAD
>>>>>>> 4ba956d (Übungsdienst Etappe 1: Übungsanlage, Ausbilder, Stationen 1–4)
=======
=======
<<<<<<< HEAD
const VERSION = 'e0a9f36c50';
=======
const VERSION = '709ea05d9f';
>>>>>>> 1e882ac (Übungsdienst Etappe 3: Stationen 9–12, Nachbesprechung, Abzeichen Atemschutz-Grundausbildung; Gude, Lagerecke, 3 Felder)
=======
const VERSION = '2cb6b3bce5';
>>>>>>> ff2614e (Übungsdienst Etappe 1: Übungsanlage, Ausbilder, Stationen 1–4)
=======
const VERSION = 'aabb4d76d5';
>>>>>>> 2124593 (Übungsdienst Etappe 2: Stationen Türen, Löschen, Personensuche, Personenrettung)
>>>>>>> c969e48 (Übungsdienst Etappe 2: Stationen Türen, Löschen, Personensuche, Personenrettung)
>>>>>>> 74d431c (Übungsdienst Etappe 2: Stationen Türen, Löschen, Personensuche, Personenrettung)
const DATEIEN = [
  "../js/abzeichen.js",
  "../js/aktionen.js",
  "../js/brandverlauf.js",
  "../js/computer.js",
  "../js/daten.js",
  "../js/dienstgrade.js",
  "../js/einsaetze/efh.js",
  "../js/einsaetze/efh2.js",
  "../js/einsaetze/gaststaette.js",
  "../js/einsaetze/keller.js",
  "../js/einsaetze/mfh.js",
  "../js/einsaetze/mfh2.js",
  "../js/einsaetze/werkstatt.js",
  "../js/haus.js",
  "../js/oberflaeche.js",
  "../js/objekte.js",
  "../js/regeln.js",
  "../js/sprites.js",
  "../js/start.js",
  "../js/ton.js",
  "../js/uebung.js",
  "../css/style.css",
  "../img/asu.webp",
  "../img/autos.png",
  "../img/el.webp",
  "../img/ff.webp",
  "../img/land.jpg",
  "../img/stadt.jpg",
  "../img/titel.webp",
  "../img/trupp.webp",
  "../img/zf.webp",
  "./",
  "../app/app.js",
  "../app/app.css",
  "../app/manifest.webmanifest",
  "../app/fonts/fonts.css",
  "../app/fonts/pixelify-latin-ext.woff2",
  "../app/fonts/pixelify-latin.woff2",
  "../app/fonts/silkscreen-latin.woff2",
  "../app/icons/apple-touch-icon-180.png",
  "../app/icons/icon-192.png",
  "../app/icons/icon-512.png",
  "../app/icons/icon-maskable-192.png",
  "../app/icons/icon-maskable-512.png"
];

const SPEICHER = 'f2y-app-' + VERSION;

// Beim Installieren: alle Dateien frisch vom Server holen (am Browser-Zwischenspeicher vorbei) und ablegen.
// Die neue Version übernimmt sofort; ein schon laufendes Spiel läuft mit den geladenen Dateien ungestört weiter.
self.addEventListener('install', ereignis => {
  ereignis.waitUntil(
    caches.open(SPEICHER)
      .then(speicher => speicher.addAll(DATEIEN.map(datei => new Request(datei, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Beim Aktivieren: alte Versionen des Offline-Speichers löschen.
// Behält nur den Speicher mit dem aktuellen Namen.
self.addEventListener('activate', ereignis => {
  ereignis.waitUntil(
    caches.keys()
      .then(namen => Promise.all(namen.filter(name => name.startsWith('f2y-app-') && name !== SPEICHER).map(name => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

// Jede Anfrage: zuerst aus dem Offline-Speicher, sonst aus dem Netz.
// Der Aufruf der Seite selbst (auch mit ?lvl=…) bekommt immer die gespeicherte Startseite der App.
self.addEventListener('fetch', ereignis => {
  const anfrage = ereignis.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== location.origin) return;

  ereignis.respondWith(
    caches.open(SPEICHER).then(async speicher =>
      (await speicher.match(anfrage, { ignoreSearch: true })) ||
      (anfrage.mode === 'navigate' && await speicher.match('./')) ||
      fetch(anfrage)
    )
  );
});
