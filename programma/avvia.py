#!/usr/bin/env python3
"""Avvia A tv: aggiorna gli orari se sono vecchi, poi apre la guida nel browser.

  python3 avvia.py                 avvia
  python3 avvia.py --senza-orari   avvia senza scaricare gli orari
  python3 avvia.py --installa      copia A tv in una cartella fissa e crea l'icona (Linux e macOS)
  python3 avvia.py --disinstalla   toglie A tv e l'icona (Linux e macOS)
Su Windows ci pensano «Installa A tv.bat» e «Disinstalla A tv».
Non serve essere amministratore e non viene installato nessun pacchetto.
"""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import webbrowser

if sys.version_info < (3, 8):
    sys.exit('A tv ha bisogno di Python 3.8 o più recente: https://www.python.org/downloads/')

QUI = Path(__file__).resolve().parent
PAGINA = QUI/'app/index.html'
GUIDA = QUI/'app/dati/guida.js'
ORE = 4


def orari_vecchi():
    try:
        return time.time()-GUIDA.stat().st_mtime > ORE*3600
    except OSError:
        return True


def icona_linux():
    dati = os.environ.get('XDG_DATA_HOME') or str(Path.home()/'.local/share')
    return Path(dati)/'applications/a-tv-free.desktop'


def destinazione():
    if sys.platform == 'darwin':
        return Path.home()/'Library/Application Support/A tv'
    return Path(os.environ.get('XDG_DATA_HOME') or Path.home()/'.local/share')/'a-tv-free'


def installa():
    """Copia il programma in una cartella fissa (Linux e macOS) e crea l'icona su Linux."""
    dest = destinazione()
    if QUI != dest.resolve():
        shutil.copytree(QUI, dest, dirs_exist_ok=True, ignore=shutil.ignore_patterns('__pycache__', '*.bat', 'guida.*'))
    if sys.platform.startswith('linux'):
        def cita(x):
            x = str(x).replace('\\', '\\\\\\\\')
            for c in '"`$':
                x = x.replace(c, '\\\\'+c)
            return '"'+x.replace('%', '%%')+'"'
        f = icona_linux()
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text('[Desktop Entry]\nType=Application\nName=A tv\nComment=Guida TV e dirette ufficiali\n'
                     f'Exec={cita(sys.executable)} {cita(dest/"avvia.py")}\nIcon={dest/"atv.png"}\nTerminal=false\n'
                     'Categories=AudioVideo;Video;TV;\n', encoding='utf-8')
        print('Fatto: da ora apri «A tv» dal menu delle applicazioni.')
    else:
        print(f'Fatto: da ora avvia A tv con  sh "{dest}/avvia.sh"')
    print('La cartella scaricata si può cancellare.', flush=True)
    return dest


def disinstalla():
    icona_linux().unlink(missing_ok=True)
    dest = destinazione()
    if (dest/'app/index.html').is_file():
        shutil.rmtree(dest)
    print('A tv è stata tolta.')


def main(argomenti):
    if '--disinstalla' in argomenti:
        return disinstalla() if sys.platform != 'win32' else print('Usa «Disinstalla A tv» dal menu Start.')
    if '--installa' in argomenti and sys.platform != 'win32':
        dest = installa()
        resto = [a for a in argomenti if a != '--installa']
        return subprocess.run([sys.executable, str(dest/'avvia.py'), *resto], check=False)
    if not PAGINA.is_file():
        sys.exit('Manca app/index.html: estrai tutta la cartella e riprova.')
    if '--senza-orari' not in argomenti and orari_vecchi():
        print('Scarico gli orari dei programmi, pochi secondi…', flush=True)
        try:
            import palinsesti
            print('Canali con gli orari aggiornati:', palinsesti.aggiorna())
        except Exception as errore:  # senza orari A tv si apre lo stesso
            print('Orari non aggiornati:', errore)
    if not webbrowser.open(PAGINA.as_uri()):
        print('Apri nel browser questo file:', PAGINA)


if __name__ == '__main__':
    main(sys.argv[1:])
