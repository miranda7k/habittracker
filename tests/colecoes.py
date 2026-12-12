"""Teste isolado com servidor local e clima simulado. Rode da raiz do projeto."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=which('chromium'))
p=b.new_page(viewport=dict(width=360,height=820))
p.set_default_timeout(3000)
err=[]
p.on('pageerror',lambda e:(print(e),err.append(e)))
p.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
p.on('dialog',lambda d:d.accept())
p.route('**/*open-meteo.com/**',lambda r:r.fulfill(json={'current':{'temperature_2m':24,'weather_code':61,'is_day':1}}))
p.goto(f'http://127.0.0.1:{server.server_port}/')
E=p.evaluate
C=p.click
p.wait_for_function('navigator.serviceWorker.controller !== null')
# Estado da versão publicada, incluindo compra e sequência.
E("""localStorage.setItem(key,JSON.stringify({schemaVersion:4,start:day(-2),name:'Mel',location:{city:'Recife',lat:-8.1,lon:-34.9},items:[0],paid:[5],wear:0,bg:null,slots:[0,null,null,null,null,null,null],custom:[],plans:[],logs:[],session:null,place:'Cidade',routines:[],habits:[{title:'Beber água',start:day(-2),type:'water',end:null,done:[day(-2),day(-1)],plans:[{from:day(-2),days:every,r:-1}],rewards:[5,5]}]}))""")
p.reload()
assert E('state.schemaVersion===schema&&balance()===5&&streak(state.habits[0])===2&&state.slots[0]===0&&state.place==="Cidade"')
p.set_default_timeout(15000)
# Percorre o produto cartesiano, verificando a montagem das camadas, sem rasterizar cada variante.
print(E("""()=>{
 const ids=Array.from({length:5},(_,j)=>goods.map((g,i)=>g.slot===j?i:null).filter(i=>i!==null))
 const saved=state.slots.slice()
 let count=0
 for(const a of ids[0])for(const b of ids[1])for(const c of ids[2])for(const d of ids[3])for(const e of ids[4]){
 state.slots=[a,b,c,d,e,null,null]
 const markup=outfit()
 if(!markup.includes('data-layer="0"')||!markup.includes('data-layer="1"')||!markup.includes('data-layer="2"')||!markup.includes('data-layer="4"')||!worn(3).color)throw Error("Camada ausente")
 count++
 }
 state.slots=saved
 return count
}"""))
p.clock.set_fixed_time('2026-12-29T15:00:00Z')
E("refresh();state.name='Mel';shopTab=9;page(2)")
assert E("eventsToday().length===2&&document.querySelectorAll('.product').length>=17&&!!$('.firework')&&!!$('#countdown')")
assert E("seasons.every(([name,,,color],i)=>lines[name].split('|').length>=15&&goods.filter(g=>g.season===i).length>=6)")
E("""for(const [i,g] of goods.entries()){if(g.slot>4)continue;preview=i;profile();if(!$('#pet svg'))throw Error(g.name)};preview=null""")
for d in ['01-06','01-10','01-16','02-02','03-17','04-28','06-20','07-14','09-22','10-31']:
 p.clock.set_fixed_time('2027-'+d+'T12:00:00Z')
 E("refresh();page(2)")
 assert E("eventsToday().length>0&&!!$('.product')")
p.reload()
assert E("state.events.length===10")
assert not err,err
print('OK temporadas')
b.close()
pw.stop()
server.shutdown()
