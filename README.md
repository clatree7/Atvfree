# A tv free

Guida TV e lista di canali da usare nel browser, anche dal divano con tastiera o telecomando.
A tv apre le **pagine ufficiali** delle emittenti; se hai una tua lista M3U, la riproduce nel suo lettore.

*A free, unofficial Italian TV guide that runs in your browser and links to broadcasters' official live pages. Interface in Italian.*

## Installazione

**Windows**
1. **Code → Download ZIP**, poi tasto destro sullo zip → **Estrai tutto**.
2. Doppio clic su **`Installa A tv.bat`**.

A tv si apre da sola e lascia l'icona **A tv** sul desktop: da lì in poi serve solo quella. La cartella scaricata si può cancellare.

**Linux e macOS:** dal terminale, nella cartella estratta, `sh programma/installa.sh`. Su Linux trovi poi «A tv» nel menu;
su macOS il comando ti dice come avviarla.

Non serve essere amministratore e non viene scaricato nessun altro programma. Gli orari dei programmi richiedono
[Python](https://www.python.org/downloads/) 3.8 o più recente; su Windows, senza Python, A tv funziona lo stesso ma senza orari.

L'installazione copia la cartella `programma` in `%LOCALAPPDATA%\A tv` (Windows), `~/.local/share/a-tv-free` (Linux) o
`~/Library/Application Support/A tv` (macOS). Su Windows toglie da quella copia il contrassegno «scaricato da Internet»,
altrimenti l'avviso di sicurezza può tornare a ogni apertura. Per aggiornare, scarica la versione nuova e ripeti.

Per toglierla: **Disinstalla A tv** dal menu Start (Windows) oppure `python3 programma/avvia.py --disinstalla`.

## Cosa fa

- **Guida TV** con quello che è in onda adesso, stasera e domani, per i canali di cui si trovano gli orari
- **Canali** nazionali, locali ed esteri: un clic apre la diretta ufficiale
- **Telecomando sullo schermo:** frecce, OK, numeri, cambio canale; si apre dal tasto in alto o con T
- **Avvisi:** scegli un programma e A tv ti avvisa cinque minuti prima, se resta aperta
- **Cerca** fra canali e programmi, con il catalogo mondiale delle reti
- **La mia TV** per preferiti e ricerche seguite; TGR della tua regione, da Impostazioni
- **La tua lista M3U** e i tuoi canali HLS nel lettore interno
- **Lettore di sottotitoli** SRT e VTT per i tuoi video

Tasti: frecce e Invio per muoversi, numeri per i canali, Backspace indietro, G guida, L canali, C cerca,
T telecomando, P i miei avvisi.

## Cosa sapere

- Alcuni siti chiedono un accesso, i cookie o la protezione dei video (DRM) del browser: dipende da loro.
- Quando un canale si apre in una finestra a parte, consenti le finestre a comparsa per A tv.
- Un indirizzo della tua lista può non partire nel browser se il suo server non lo consente.
- Gli orari si scaricano sul tuo computer dalle pagine pubbliche di Mediaset, La7, Telepace Trento e Teleuniverso, al massimo ogni 4 ore
  quando avvii A tv. Per i canali Rai c'è il collegamento alla diretta ma non gli orari, perché RaiPlay chiede ai programmi automatici di non leggerli.
  Se non li vuoi: avvia con `python3 avvia.py --senza-orari`. Se un sito cambia, quella parte può smettere di funzionare.
- Preferiti, liste e impostazioni restano nel tuo browser. A tv non ha account, pubblicità né statistiche.

## Note legali

Progetto indipendente e non ufficiale: nomi e marchi appartengono alle rispettive emittenti, con cui A tv non è affiliata.
A tv non trasmette, non registra e non contiene flussi video. Usa solo liste e indirizzi che hai il diritto di usare.
Se rappresenti un'emittente e vuoi correggere o togliere un collegamento, apri una segnalazione (Issues).

## Licenze

- Codice di A tv: MIT, vedi `LICENSE`
- Catalogo delle reti: [iptv-org/database](https://github.com/iptv-org/database), Unlicense
- Lettore video: [hls.js](https://github.com/video-dev/hls.js), Apache 2.0, vedi `programma/licenze/`
