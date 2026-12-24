"""Scarica sul tuo computer gli orari pubblicati dalle emittenti e li scrive in app/dati/guida.js.

Quattro pagine pubbliche, lette una volta per aggiornamento, per uso personale; a dicembre 2026 i loro
robots.txt non lo escludono. Gli orari Rai mancano perché RaiPlay chiede ai programmi di non leggerli.
Il file guida.js non va ripubblicato ed è escluso da git. Le condizioni d'uso dei dati sono quelle dei siti.
Uso: python3 palinsesti.py
"""
from datetime import datetime, timedelta, timezone, tzinfo
from html import unescape
from pathlib import Path
from urllib.request import Request, urlopen
import json
import re

GUIDA = Path(__file__).resolve().parent/'app/dati/guida.js'


class OraItaliana(tzinfo):
    """Ora di Roma senza pacchetti aggiuntivi (su Windows Python non ha l'elenco dei fusi orari).
    Ora legale dall'ultima domenica di marzo all'ultima di ottobre, alle 01:00 UTC."""

    def _cambi(self, anno):
        def ultima(mese):
            d = datetime(anno, mese, 31)
            return d-timedelta(days=(d.weekday()+1) % 7)
        return ultima(3)+timedelta(hours=1), ultima(10)+timedelta(hours=1)

    def utcoffset(self, dt):
        inizio, fine = self._cambi(dt.year)
        ingenua = dt.replace(tzinfo=None)
        legale = inizio+timedelta(hours=1) <= ingenua < fine+timedelta(hours=1 if dt.fold else 2)
        return timedelta(hours=2 if legale else 1)

    def dst(self, dt):
        return self.utcoffset(dt)-timedelta(hours=1)

    def tzname(self, dt):
        return 'CEST' if self.dst(dt) else 'CET'

    def fromutc(self, dt):
        inizio, fine = self._cambi(dt.year)
        utc = dt.replace(tzinfo=None)
        if inizio <= utc < fine:
            return dt+timedelta(hours=2)
        return (dt+timedelta(hours=1)).replace(fold=int(fine <= utc < fine+timedelta(hours=1)))


ROMA = OraItaliana()


def clean(text):
    return ' '.join(unescape(re.sub('<[^>]+>',' ',text)).split())


def epoch(day,clock):
    return int(datetime.strptime(str(day)+' '+clock,'%Y-%m-%d %H:%M').replace(tzinfo=ROMA).timestamp())


def telepace(text,today):
    dates=re.findall(r"""daymobile['"]>(\d+)</span><span class="monthmobile">([A-Za-z]+)""",text)
    slides=text.split('id="slider"',1)[1].split('</ul>',1)[0].split('<li>')[1:]
    months='gen feb mar apr mag giu lug ago set ott nov dic'.split()
    tomorrow=today+timedelta(days=1)
    if ">Oggi</div>" in text and dates and int(dates[0][0])==tomorrow.day and dates[0][1].lower()==months[tomorrow.month-1]:
        dates.insert(0,(str(today.day),months[today.month-1]))
    if len(dates)!=len(slides):raise ValueError((len(dates),len(slides)))
    for (d,m),slide in zip(dates,slides):
        days=[today+timedelta(days=n) for n in range(-1,8)]
        day=next((v for v in days if v.day==int(d) and months[v.month-1]==m.lower()),None)
        if not day:continue
        entries=re.findall(r'orainizio">\s*(\d\d:\d\d)</div>.*?nomerubrica">(.*?)</div>',slide,re.S)
        # Dove manca la fine si conserva il solo inizio pubblicato.
        if entries and entries[-1][0]<'24:00' and clean(entries[-1][1]):
            yield [epoch(day,entries[-1][0]),None,clean(entries[-1][1])]
        for (start,name),(end,_) in zip(entries,entries[1:]):
            if start>="24:00" or end>="24:00":continue
            if end>start and clean(name):
                yield [epoch(day,start),epoch(day,end),clean(name)]


def teleuniverso(text,today):
    sections=re.split(r'mec-calendar-events-sec" data-mec-cell="(\d{8})"',text)
    for date,block in zip(sections[1::2],sections[2::2]):
        day=datetime.strptime(date,'%Y%m%d').date()
        if not -1<=(day-today).days<=7:continue
        for article in block.split('</article>'):
            times=re.search(r'mec-sl-clock-o"></i>\s*(\d\d:\d\d) - (\d\d:\d\d)',article)
            title=re.search(r'mec-event-title"><a [^>]+>(.*?)</a>',article,re.S)
            if times and title and times[1]!=times[2]:
                yield [epoch(day,times[1]),epoch(day+timedelta(days=int(times[2]<times[1])),times[2]),clean(title[1])]


def scarica(url):
    with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; A-tv-free)'}), timeout=15) as res:
        return res.read(5000000).decode('utf-8')


# Codice finale dell'indirizzo della diretta su Mediaset Infinity → canale di A tv.
MEDIASET={'C5':'Canale5.it','I1':'Italia1.it','R4':'Rete4.it','LB':'20.it','KI':'Iris.it','TS':'Twentyseven.it',
          'KA':'La5.it','B6':'Cine34.it','FU':'Focus.it','LT':'TopCrime.it','I2':'Italia2.it','KF':'TGCom24.it',
          'KQ':'MediasetExtra.it','KB':'Boing.it','LA':'Cartoonito.it'}


def mediaset(text,now):
    """Una sola pagina pubblica: dal programma in onda alla notte, per tutte le reti del gruppo."""
    out={}
    for row in text.split('data-testid="epg-station-row"')[1:]:
        code=re.search(r'epg-station-channel-logo" href="[^"]*_c(\w+)"',row)
        uid=MEDIASET.get(code[1]) if code else None
        cards=re.findall(r'data-testid="epg-card[^"]*".*?>(\d\d:\d\d) - (\d\d:\d\d)</span>.*?<span[^>]*>([^<]*)</span>',row,re.S)
        if not uid or not cards:continue
        rows,day,last=[],now.date(),None
        # Dopo mezzanotte la prima scheda può essere cominciata il giorno prima.
        if epoch(day,cards[0][0])>now.timestamp()+3600:day-=timedelta(days=1)
        for start,end,name in cards:
            if last and start<last:day+=timedelta(days=1)
            last=start
            a=epoch(day,start);b=epoch(day+timedelta(days=int(end<=start)),end)
            if clean(name) and b-a<=43200:rows.append([a,b,clean(name)])
        if rows:out[uid]=rows
    return out


def la7(text):
    """Dati strutturati (schema.org) della guida ufficiale La7."""
    for block in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',text,re.S):
        for item in json.loads(block).get('@graph',[]):
            if item.get('@type')!='ItemList':continue
            for e in (x['item'] for x in item['itemListElement']):
                a,b=(int(datetime.fromisoformat(e[k][:19]+'+00:00').timestamp())//60*60 for k in ('startDate','endDate'))
                if clean(e['name']) and 0<b-a<=43200:yield [a,b,clean(e['name'])]


def pagina(uid, url, leggi, now):
    try:
        rows = sorted(leggi(scarica(url), now.date()), key=lambda row: row[0])
        if not rows:
            raise ValueError('nessuna fascia oraria valida')
        print(' ', uid, '·', len(rows), 'programmi', flush=True)
        return {uid: dict(source=url, checked=now.isoformat(), rows=rows)}
    except Exception as exc:
        print(' ', uid, 'non aggiornato:', str(exc)[:80], flush=True)
        return {}


def precedente():
    try:
        testo = GUIDA.read_text(encoding='utf-8')
        return json.loads(testo[testo.index('{'):].rstrip().rstrip(';'))
    except (OSError, ValueError):
        return {}


def aggiorna():
    """Numero di canali aggiornati. Se una fonte non risponde restano gli orari che c'erano."""
    now = datetime.now(timezone.utc).astimezone(ROMA)
    nuovi = {}
    url = 'https://mediasetinfinity.mediaset.it/guidatv'
    try:
        trovati = mediaset(scarica(url), now)
        if not trovati:
            raise ValueError('nessuna fascia oraria valida')
        nuovi.update({uid: dict(source=url, checked=now.isoformat(), rows=rows) for uid, rows in trovati.items()})
        print('  Mediaset ·', len(trovati), 'canali', flush=True)
    except Exception as exc:
        print('  Mediaset non aggiornato:', str(exc)[:80], flush=True)
    nuovi.update(pagina('LA7.it', 'https://www.la7play.it/guida-tv-rivedi/la7', lambda testo, _: la7(testo), now))
    nuovi.update(pagina('TelepaceTrento.it', 'https://www.telepacetrento.it/palinsesto/', telepace, now))
    nuovi.update(pagina('Teleuniverso.it', 'https://www.teleuniverso.it/palinsesto/', teleuniverso, now))
    if nuovi:
        dati = {**{k: v for k, v in precedente().items() if not k.startswith('Rai')}, **nuovi}
        GUIDA.parent.mkdir(parents=True, exist_ok=True)
        prova = GUIDA.with_suffix('.nuovo')
        prova.write_text('window.GUIDA_TV='+json.dumps(dati, ensure_ascii=False).replace('<', '\\u003c')+';\n', encoding='utf-8')
        prova.replace(GUIDA)
    return len(nuovi)


if __name__ == '__main__':
    n = aggiorna()
    print('Canali aggiornati:', n)
    raise SystemExit(0 if n else 1)
