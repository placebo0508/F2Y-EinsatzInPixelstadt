# Baut die App-Version neu: erzeugt app/index.html aus der Web-Startseite und trägt Dateiliste und Version in app/sw.js ein.
# Vor jedem Push ausführen (python app/app-bauen.py); die Version ist ein Fingerabdruck aller Dateien und ändert sich nur, wenn sich etwas geändert hat.

import hashlib
import json
import re
from pathlib import Path

APP = Path(__file__).resolve().parent
HAUPT = APP.parent

# Kopfzeilen, die die App-Startseite zusätzlich bekommt (Pfade gelten ab dem Hauptordner wegen <base>)
APP_KOPF = '''    <!-- App-Version: Manifest, Icons, lokale Schriften -->
    <link rel="manifest" href="app/manifest.webmanifest">
    <meta name="theme-color" content="#1d1330">
    <link rel="icon" type="image/png" sizes="192x192" href="app/icons/icon-192.png">
    <link rel="apple-touch-icon" href="app/icons/apple-touch-icon-180.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="F2Y">
    <meta name="apple-mobile-web-app-status-bar-style" content="black">
    <link rel="stylesheet" href="app/fonts/fonts.css">
    <link rel="stylesheet" href="app/app.css">
'''


# Erzeugt app/index.html aus index.html.
# Setzt <base> auf den Hauptordner, tauscht die Google-Schriften gegen lokale und hängt die App-Teile an.
def startseite_bauen():
    text = (HAUPT / 'index.html').read_text(encoding='utf-8').replace('\r\n', '\n')

    text = text.replace('<meta charset="utf-8">',
                        '<meta charset="utf-8">\n'
                        '    <!-- Automatisch erzeugt aus ../index.html durch app/app-bauen.py – nicht von Hand ändern -->\n'
                        '    <base href="../">', 1)

    ohne_google = re.sub(r'\s*<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>', '', text)
    if ohne_google == text:
        raise SystemExit('Google-Schriften in index.html nicht gefunden – app-bauen.py anpassen')
    text = ohne_google

    text = text.replace('  </head>', APP_KOPF + '  </head>', 1)
    text = text.replace('    <script src="js/start.js"></script>',
                        '    <script src="js/start.js"></script>\n    <script src="app/app.js"></script>', 1)

    for pflicht in ('<base href="../">', 'app/manifest.webmanifest', 'app/app.js'):
        if pflicht not in text:
            raise SystemExit(f'„{pflicht}“ fehlt – index.html hat sich verändert, app-bauen.py anpassen')

    (APP / 'index.html').write_bytes(text.replace('\n', '\r\n').encode('utf-8'))


# Sammelt alle Dateien, die offline verfügbar sein müssen (Pfade relativ zu app/sw.js).
# Nimmt Spielcode, Stil und Bilder aus dem Hauptordner sowie die Dateien der App.
def dateien_sammeln():
    dateien = []

    for muster in ('js/**/*.js', 'css/*.css', 'img/*'):
        dateien += sorted(HAUPT.glob(muster))

    for muster in ('app/index.html', 'app/app.js', 'app/app.css', 'app/manifest.webmanifest', 'app/fonts/*.css', 'app/fonts/*.woff2', 'app/icons/*.png'):
        dateien += sorted(HAUPT.glob(muster))

    return [d for d in dateien if d.is_file()]


# Trägt Dateiliste und Version (Fingerabdruck aller Dateiinhalte) in app/sw.js ein.
# Die App-Startseite steht als './' in der Liste, weil sie unter /app/ aufgerufen wird.
def offline_speicher_eintragen(dateien):
    fingerabdruck = hashlib.sha256()
    pfade = []

    for datei in dateien:
        relativ = datei.relative_to(HAUPT).as_posix()
        fingerabdruck.update(relativ.encode() + b'\0' + datei.read_bytes())
        pfade.append('./' if relativ == 'app/index.html' else '../' + relativ)

    version = fingerabdruck.hexdigest()[:10]
    sw = APP / 'sw.js'
    text = sw.read_text(encoding='utf-8')
    text = re.sub(r"const VERSION = '[^']*';", f"const VERSION = '{version}';", text, count=1)
    text = re.sub(r'const DATEIEN = \[[^\]]*\];', 'const DATEIEN = ' + json.dumps(pfade, indent=2) + ';', text, count=1)
    sw.write_text(text, encoding='utf-8')

    return version, len(pfade), sum(d.stat().st_size for d in dateien)


startseite_bauen()
version, anzahl, groesse = offline_speicher_eintragen(dateien_sammeln())
print(f'App gebaut: Version {version}, {anzahl} Dateien, {groesse / 1e6:.1f} MB offline')
