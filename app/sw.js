// Offline-Speicher der App-Version: legt beim ersten Besuch alle Spieldateien ab und liefert sie danach ohne Internet aus.
// VERSION und DATEIEN schreibt app/app-bauen.py; eine neue VERSION lädt beim nächsten Öffnen alles neu.

const VERSION = '28d5bc6437';
const DATEIEN = [
  "../js/abzeichen.js",
  "../js/aktionen.js",
  "../js/brandverlauf.js",
  "../js/computer.js",
  "../js/daten.js",
  "../js/dienstgrade.js",
  "../js/einsaetze/baumarkt.js",
  "../js/einsaetze/boutique.js",
  "../js/einsaetze/efh.js",
  "../js/einsaetze/efh2.js",
  "../js/einsaetze/efh3.js",
  "../js/einsaetze/efhgarage.js",
  "../js/einsaetze/fitness.js",
  "../js/einsaetze/gaststaette.js",
  "../js/einsaetze/keller.js",
  "../js/einsaetze/keller2.js",
  "../js/einsaetze/mfh.js",
  "../js/einsaetze/mfh2.js",
  "../js/einsaetze/mfh3.js",
  "../js/einsaetze/mfh4.js",
  "../js/einsaetze/parkhaus.js",
  "../js/einsaetze/seniorenheim.js",
  "../js/einsaetze/studenten.js",
  "../js/einsaetze/supermarkt.js",
  "../js/einsaetze/tierarzt.js",
  "../js/einsaetze/werkstatt.js",
  "../js/haus.js",
  "../js/oberflaeche.js",
  "../js/objekte-freizeit.js",
  "../js/objekte-haeuser.js",
  "../js/objekte-handel.js",
  "../js/objekte-seniorenheim.js",
  "../js/objekte-studenten.js",
  "../js/objekte-technik.js",
  "../js/objekte-tierarzt.js",
  "../js/objekte-wohnungen.js",
  "../js/objekte.js",
  "../js/regeln.js",
  "../js/schlauchtrupp.js",
  "../js/sprites.js",
  "../js/start.js",
  "../js/tiere.js",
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
