"""Teste isolado com servidor local e clima simulado. Rode da raiz do projeto."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=which('chromium'))
p=b.new_page(timezone_id='America/Sao_Paulo',viewport=dict(width=360,height=820))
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
p.clock.set_fixed_time('2026-12-13T02:59:58Z')
E("refresh();state.name='Mel';for(let i=0;i<9;i++){state.habits.push(habit('Teste','book'));toggle(state.habits.length-1)};page(2)")
assert E("day()==='2026-12-12'")
C('[data-shop=tryOn][data-id="0"]')
p.wait_for_timeout(410)
E("""for(let i=0;i<2;i++)document.querySelector('[data-shop=buy][data-id="0"]').click()""")
assert E("state.slots[0]===0&&state.paid.filter(Boolean).length===1&&balance()===22")
E("state.habits.push(habit('Teste','walk'));page(0)")
p.clock.set_fixed_time('2026-12-13T03:00:01Z')
E('refresh()')
assert E("today==='2026-12-13'&&selected===today&&streak(state.habits[4])===1")
for w,h in [(360,640),(390,844),(430,932),(768,1024),(1280,820)]:
 p.set_viewport_size(dict(width=w,height=h))
 E("""for(const place of places.concat(roomName)){state.place=place;for(const t of [0,1,2,3,4,5,0]){
 page(t)
 const r=$('#back').getBoundingClientRect()
 if(document.querySelectorAll('.land').length!==1||document.documentElement.scrollWidth>innerWidth||r.width&&Math.abs(r.width*.72-r.height)>1)throw Error('Layout '+place)
 }}""")
p.emulate_media(reduced_motion='reduce')
C('#settings')
p.set_input_files('#file',{'name':'ruim.json','mimeType':'application/json','buffer':b'{nao'})
p.wait_for_timeout(100)
assert E("state.name==='Mel'")
E("""$('dialog').close();page(2);Storage.prototype.setItem=()=>{throw new Error('quota')};refund(0)""")
assert E("state.slots[0]===0&&!!$('#warning').textContent")
p.add_init_script("Storage.prototype.getItem=()=>{throw Error('blocked')}")
p.reload()
assert E('locked&&!!$("#pet svg")')
assert not err,err
print('Auditoria OK')
b.close()
pw.stop()
server.shutdown()
