"""Bouwt het spel. Gebruik: python3 bron/bouw.py [map voor peerjs.min.js]
Maakt index.html (website, spelen zonder account) en claude.html (versie voor een Claude-artifact)."""
import base64,re,sys,os,datetime
B=os.path.dirname(os.path.abspath(__file__));L=lambda n:open(os.path.join(B,n),encoding='utf-8').read()
UIT=os.path.join(B,'..') if len(sys.argv)<2 else sys.argv[1]
s=L('pagina.html');M=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1)))
def r(a,b):
    global s
    assert a in s,a[:100]
    s=s.replace(a,b,1)
r('@VERSIE@',f'{d.day} {M[d.month-1]} {d.year}, {d:%H:%M}')
r('/*@SCENE@*/',L('scene.js'));r('/*@KLANK@*/',L('klank.js'))
r('@BLAD@','data:image/jpeg;base64,'+base64.b64encode(open(os.path.join(B,'blad.jpg'),'rb').read()).decode())
open(os.path.join(UIT,'claude.html'),'w',encoding='utf-8').write(s)
# website: three.js van de eigen site, verbinding zonder account, ranglijst en nette voorvertoning bij delen
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
U='https://duur16.github.io/Slabberjan-spel/'
r('</title>',f'''</title>
<meta name="description" content="Een oud Zeeuws ruilspel met houten doppen. Speel tegen de computer of samen, ieder op een eigen telefoon.">
<meta property="og:title" content="Slabberjanspel"><meta property="og:description" content="Schuif aan voor een potje Slabberjan. Je hebt geen account nodig."><meta property="og:type" content="website"><meta property="og:url" content="{U}"><meta property="og:image" content="{U}voorbeeld.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f3154"><link rel="icon" href="icoon.png"><link rel="apple-touch-icon" href="icoon.png"><link rel="manifest" href="manifest.json">''')
r(re.search(r'<p>Uitnodigen:.*?</p>',s).group(0),'''<ol class="stappen"><li id="inv1">Tik op de gele knop en kies bijvoorbeeld WhatsApp.</li><li>Verstuur het bericht en kom terug naar dit scherm.</li><li>Zie je iedereen hieronder staan? Tik dan op verder.</li></ol>
<div id="inv"><button id="share" class="go groot">Stuur de uitnodiging</button><input id="link" readonly aria-label="Uitnodigingslink"></div>''')
r('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js','./three.module.min.js')
r("#inv button{width:100%}","#inv button{width:100%}#inv{display:grid;gap:8px}#inv input{font-size:15px;min-height:42px;opacity:.85}")
r("if(!want&&store.game","if(!window.GUEST&&!want&&store.game")
r('ORD.pen.includes(v.hand?.[i])?v.hand[i]:null','(v.hand?.[i]==="?"||ORD.pen.includes(v.hand?.[i]))?v.hand[i]:null')
i=re.search(r'<script type="module">\{\nconst \$=i',s).start()
s=s[:i]+'<script>'+L('peerjs.min.js')+'</script>\n<script>window.SLABBER_DB='+repr(L('ranglijst-adres.txt').strip())+';</script>\n<script>'+L('verbinding.js')+'</script>\n'+s[i:]
open(os.path.join(UIT,'index.html'),'w',encoding='utf-8').write(s);print('gebouwd',len(s))
