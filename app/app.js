// App-Version (nur unter /app/): Offline-Speicher anmelden, Update-Meldung zeigen, Installieren anbieten.
// Die Web-Version lädt diese Datei nicht; das Spiel selbst bleibt in beiden Versionen gleich.

(() => {
  const VERSION_SCHLUESSEL = 'f2y-app-version';

  // Läuft das Spiel schon als installierte App (eigenes Fenster ohne Browserleiste)?
  const alsAppGestartet = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  // Zeigt kurz eine Meldung am unteren Rand.
  // Legt das Element bei Bedarf an, blendet es ein und nach vier Sekunden wieder aus.
  function kurzMelden(text) {
    let meldung = document.getElementById('appMeldung');

    if (!meldung) {
      meldung = document.createElement('div');
      meldung.id = 'appMeldung';
      document.body.appendChild(meldung);
    }

    meldung.textContent = text;
    requestAnimationFrame(() => meldung.classList.add('on'));
    setTimeout(() => meldung.classList.remove('on'), 4000);
  }

  // Meldet „Neue Version geladen“, wenn der Offline-Speicher seit dem letzten Start gewechselt hat.
  // Liest den Namen des Offline-Speichers (enthält die Version) und vergleicht ihn mit dem gemerkten.
  async function versionPruefen() {
    if (!('caches' in window)) return;

    const speicherName = (await caches.keys()).find(name => name.startsWith('f2y-app-'));
    if (!speicherName) return;

    const gemerkt = localStorage.getItem(VERSION_SCHLUESSEL);
    if (gemerkt && gemerkt !== speicherName) kurzMelden('Neue Version geladen');
    localStorage.setItem(VERSION_SCHLUESSEL, speicherName);
  }

  // Offline-Speicher anmelden; Pfade gelten ab dem Hauptordner (siehe <base> in app/index.html).
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('app/sw.js', { scope: 'app/' })
      .then(() => navigator.serviceWorker.ready)
      .then(versionPruefen)
      .catch(() => {});
  }

  if (alsAppGestartet) return;

  // Installieren-Knopf und iPhone-Hinweis unter die Knöpfe des Titelbilds setzen
  const titelKarte = document.querySelector('#title .card');

  const knopf = document.createElement('button');
  knopf.className = 'b';
  knopf.id = 'bInstall';
  knopf.innerHTML = '<span>Als App installieren</span>';
  titelKarte.appendChild(knopf);

  const hinweis = document.createElement('p');
  hinweis.id = 'iosHinweis';
  hinweis.textContent = 'Als App installieren: unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.';
  titelKarte.appendChild(hinweis);

  // Android/Chrome: Der Browser bietet das Installieren an, wir zeigen dafür den Knopf.
  // Merkt sich das Angebot und öffnet beim Tippen den Installationsdialog des Browsers.
  let installAngebot = null;

  addEventListener('beforeinstallprompt', ereignis => {
    ereignis.preventDefault();
    installAngebot = ereignis;
    knopf.classList.add('on');
  });

  knopf.onclick = async () => {
    if (!installAngebot) return;
    installAngebot.prompt();
    await installAngebot.userChoice;
    installAngebot = null;
    knopf.classList.remove('on');
  };

  addEventListener('appinstalled', () => knopf.classList.remove('on'));

  // iPhone/iPad: kein Installieren-Knopf möglich, deshalb der Text-Hinweis
  const istIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (istIos) hinweis.classList.add('on');
})();
