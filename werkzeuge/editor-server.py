"""F2Y – Server für den Level-Editor (nur auf diesem Rechner erreichbar).

Liefert den Projektordner aus und speichert fertige Level nach werkzeuge/eigene-level/<key>.js.
Start: level-editor-starten.bat im Projektordner.
"""
import json
import os
import re
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDNER = os.path.join(PROJEKT, 'werkzeuge', 'eigene-level')
PORT = 8770
ADRESSE = f'http://127.0.0.1:{PORT}/werkzeuge/level-editor.html'
KEY = re.compile(r'[a-z][a-z0-9]{1,30}')
MAX_GROESSE = 500_000


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PROJEKT, **kwargs)

    def end_headers(self):
        # Immer frisch laden, damit Änderungen am Spiel sofort ankommen
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass

    # Nur Anfragen annehmen, die wirklich an diesen Rechner gerichtet sind
    def eigener_rechner(self):
        return self.headers.get('Host') in (f'127.0.0.1:{PORT}', f'localhost:{PORT}')

    def antwort(self, status, daten):
        inhalt = json.dumps(daten, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(inhalt)))
        self.end_headers()
        self.wfile.write(inhalt)

    def do_GET(self):
        if not self.eigener_rechner():
            return self.antwort(403, {'fehler': 'Nur für diesen Rechner'})
        if self.path.split('?')[0] != '/editor/level':
            return super().do_GET()
        level = []
        if os.path.isdir(ORDNER):
            for datei in sorted(os.listdir(ORDNER)):
                if datei.endswith('.js') and KEY.fullmatch(datei[:-3]):
                    with open(os.path.join(ORDNER, datei), encoding='utf-8') as quelle:
                        level.append({'key': datei[:-3], 'text': quelle.read()})
        self.antwort(200, level)

    def do_POST(self):
        herkunft = self.headers.get('Origin')
        if not self.eigener_rechner() or herkunft not in (f'http://127.0.0.1:{PORT}', f'http://localhost:{PORT}'):
            return self.antwort(403, {'fehler': 'Nur für diesen Rechner'})
        if self.path != '/editor/speichern' or self.headers.get('Content-Type') != 'application/json':
            return self.antwort(404, {'fehler': 'Unbekannte Anfrage'})
        try:
            laenge = int(self.headers.get('Content-Length', 0))
            if not 0 < laenge <= MAX_GROESSE:
                raise ValueError
            daten = json.loads(self.rfile.read(laenge))
            key, text, neu = daten['key'], daten['text'], bool(daten.get('neu'))
            if not KEY.fullmatch(key) or f'\nLEVELS.{key} = {{' not in text:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.antwort(400, {'fehler': 'Ungültige Level-Datei'})
        # Level des Spiels bleiben unangetastet, neue überschreiben keine vorhandenen
        ziel = os.path.join(ORDNER, key + '.js')
        if os.path.exists(os.path.join(PROJEKT, 'js', 'einsaetze', key + '.js')) or neu and os.path.exists(ziel):
            return self.antwort(409, {'fehler': 'Name schon vergeben'})
        try:
            os.makedirs(ORDNER, exist_ok=True)
            with open(ziel + '.neu', 'w', encoding='utf-8', newline='\n') as datei:
                datei.write(text)
            os.replace(ziel + '.neu', ziel)
        except OSError as fehler:
            return self.antwort(500, {'fehler': f'Datei nicht schreibbar: {fehler}'})
        self.antwort(200, {'datei': f'werkzeuge/eigene-level/{key}.js'})


class Server(ThreadingHTTPServer):
    # Unter Windows sonst mehrfach startbar
    allow_reuse_address = False


if __name__ == '__main__':
    oeffnen = '--ohne-browser' not in sys.argv
    try:
        server = Server(('127.0.0.1', PORT), Handler)
    except OSError:
        print('Der Level-Editor läuft schon.')
        if oeffnen:
            webbrowser.open(ADRESSE)
        sys.exit()
    print('Level-Editor: ' + ADRESSE)
    print('Dieses Fenster offen lassen, solange du baust. Zum Beenden schließen.')
    if oeffnen:
        webbrowser.open(ADRESSE)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
