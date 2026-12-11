'use strict';
// Datas locais, inclusive na virada de mês e no horário de verão.
const $ = selector => document.querySelector(selector)
const day = (offset=0) => {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
const date = key => new Date(key+'T12:00:00')
const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths = {
 Hoje:'M3 11L12 3L21 11V21H15V14H9V21H3Z',
 Progresso:'M5 20V12M12 20V4M19 20V8',
 Lojinha:'M4 10V21H20V10M2 10L5 3H19L22 10Q20 15 16 11Q12 15 8 11Q4 15 2 10M9 5V2M15 5V2',
 gear:'M10 2H14L15 5L18 6L21 6L23 10L20 12L21 16L18 20L15 19L14 22H10L9 19L5 20L2 16L4 12L1 10L3 6L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 plus:'M12 5V19M5 12H19', check:'M5 12L10 17L20 6',
 water:'M12 2Q-3 20 12 22Q27 20 12 2ZM8 14Q8 17 11 18',
 book:'M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20',
 walk:'M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4M5 12L7 8L12 7L16 11H20M12 7L10 14L15 17V22M10 14L8 19L3 21',
 lotus:'M12 20Q1 20 2 9Q12 10 12 20Q23 20 22 9Q12 10 12 20M7 10Q8 6 12 3Q16 6 17 10',
 heart:'M12 21C-9 7 7 -1 12 7C17 -1 33 7 12 21Z',
 bolt:'M14 2L4 14H11L10 22L20 9H13Z',
 apple:'M12 8C-4 0 3 26 12 20C21 26 28 0 12 8M12 7Q12 2 17 2Q17 6 12 7',
 edit:'M4 16L17 3L21 7L8 20L3 21Z',
 flame:'M12 22Q0 20 6 9L9 12Q13 9 11 2Q28 18 12 22Z'
}
const icon = k => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const coin='<i class="coin">★</i>'
const types=['water','walk','book','lotus','heart','bolt','apple']
const habit=(title,type)=>({title,type,start:day(),end:null,done:[]})
const key='morHabit1'
let state={name:'',start:day(),items:[],wear:null,bg:null,habits:
 ['Beber água','Caminhar 30 min','Ler 10 páginas','Meditar'].map((t,i)=>habit(t,types[i]))}
function warning(){ $('#warning').textContent='Armazenamento indisponível. Exporte um backup antes de sair.' }
try {
 const raw=localStorage.getItem(key)
 if(raw) state=validate(JSON.parse(raw))
} catch {warning()}
let tab=0, selected=day(), today=day(), timer
const active=d=>state.habits.filter(h=>h.start<=d && (!h.end || h.end>d))
const finished=d=>active(d).filter(h=>h.done.includes(d)).length
const total=()=>state.habits.reduce((s,h)=>s+h.done.length,0)
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warning()}
 render()
}
function toast(msg){
 clearTimeout(timer)
 $('#toast').textContent=msg
 timer=setTimeout(()=>$('#toast').textContent='',2600)
}
function page(i){tab=i;selected=day();render()}
function render(){
 $('nav').innerHTML=['Hoje','Progresso','Lojinha'].map((t,i)=>`<button class="${tab===i?'on':''}" onclick="page(${i})">${icon(t)}${t}</button>`).join('')
 $('#settings').innerHTML=icon('gear')
 $('#money').innerHTML=coin+balance()
 profile()
 $('#panel').innerHTML=[daily,progress,store][tab]()
}
function streak(h){
 let i=h.done.includes(day())?0:1, n=0
 while(h.done.includes(day(-i++))) n++
 return n
}
function daily(){
 const list=active(selected), n=finished(selected), current=selected===day()
 const start=-date(day()).getDay()
 return `<div class="row"><div><small>${date(selected).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</small>
 <h1>Hábitos ${current?'de hoje':'do dia'}</h1></div>
 <button class="green" onclick="editor()">${icon('plus')}Novo hábito</button></div>
 <div class="week">${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((t,i)=>{
 const d=day(start+i)
 return `<button ${d>day()?'disabled':''} class="${d===selected?'on':''}" onclick="selected='${d}';render()">${t}<b>${d.slice(-2)}</b></button>`
 }).join('')}</div>
 <div class="row"><b>${n} de ${list.length} concluídos</b><b class="percent">${list.length?Math.round(100*n/list.length):0}%</b></div>
 ${bar(n/list.length*100||0)}
 ${list.map(h=>{
 const i=state.habits.indexOf(h), done=h.done.includes(selected)
 return `<article class="row ${done?'done':''}">
 <button class="row title" onclick="editor(${i})"><i class="${h.type}">${icon(h.type)}</i>
 <span>${escapeText(h.title)}<small>Todos os dias ${streak(h)?' · '+streak(h)+' 🔥':''}</small></span></button>
 <button aria-label="Concluir ${escapeText(h.title)}" aria-pressed="${done}" class="tick" onclick="toggle(${i})">${icon('check')}</button></article>`
 }).join('')||'<p>Nenhum hábito neste dia.</p>'}`
}
function bar(value){return `<div class="bar"><div style="width:${value}%"></div></div>`}
function toggle(i){
 const h=state.habits[i], add=!h.done.includes(selected)
 if(!add && balance()<5)return toast('Essas moedas já foram usadas. Devolva um item na loja.')
 if(add) h.done.push(selected)
 else h.done.splice(h.done.indexOf(selected),1)
 save()
 if(add){react('jump');toast('+10 XP  •  +5 moedas')}
}
function dialog(title,body,submit){
 const modal=$('dialog')
 $('form').innerHTML=`<div class="row"><h2>${title}</h2><button type="button" aria-label="Fechar" onclick="this.closest('dialog').close()">×</button></div>${body}`
 $('form').onsubmit=e=>{e.preventDefault();if(submit?.()!==false)modal.close()}
 modal.showModal()
}
function editor(i){
 const h=state.habits[i]
 dialog(h?'Editar hábito':'Novo hábito',`<label>Nome do hábito<input id="title" required maxlength="60" value="${escapeText(h?.title||'')}" autofocus></label>
 <div class="choices">${types.map((t,j)=>`<label><input type="radio" name="type" aria-label="${['Água','Caminhada','Livro','Meditação','Coração','Energia','Fruta'][j]}" value="${t}" ${(h?.type||types[0])===t?'checked':''}><i class="${t}">${icon(t)}</i></label>`).join('')}</div>
 <button class="green">Salvar hábito</button>
 ${h?'<button type="button" onclick="archive('+i+')">Arquivar</button>':''}`,()=>{
 const title=$('#title').value.trim(),type=$(':checked').value
 if(!title)return false
 if(h)Object.assign(h,{title,type})
 else {state.habits.push(habit(title,type));selected=day()}
 save()
 })
}
function archive(i){
 if(!confirm('Arquivar este hábito e manter o histórico?'))return
 const h=state.habits[i]
 h.end=h.done.includes(day())?day(1):day()
 $('dialog').close()
 save()
 toast(h.end>day()?'Arquivado a partir de amanhã':'Hábito arquivado')
}

// Jardim desenhado em camadas. As duas metades do rosto compartilham o mesmo traço.
const mirror=fn=>[false,true].map(right=>`<g transform="${right?'translate(300) scale(-1 1)':'translate(0)'}">${fn(right)}</g>`).join('')
const flower=(x,y,r,color='white')=>`<g transform="translate(${x} ${y}) scale(${r})" fill="${color}">${[0,72,144,216,288].map(a=>`<circle transform="rotate(${a})" cy="-5" r="4"/>`).join('')}<circle r="3.4" fill="#ffc555"/></g>`
const meadow=`<svg class="land" viewBox="0 0 500 360" preserveAspectRatio="none">
<circle cx="421" cy="70" r="34" fill="#fff4ac"/>
<path id="cloud" fill="white" opacity=".82" d="M0 93Q3 76 23 78C29 44 74 47 80 76Q106 72 110 93Z"/>
<use href="#cloud" transform="translate(345 53) scale(.68)"/>
<use href="#cloud" transform="translate(91 94) scale(.48)"/>
<path fill="#abd9b5" d="M0 150Q89 151 232 267Q422 124 500 152V360H0"/>
<path fill="#cbe69e" d="M0 211Q84 157 279 242Q404 193 500 224V360H0"/>
<path fill="#91c892" d="M0 151Q45 135 42 190Q77 169 85 224Q127 215 135 271H0M500 165Q460 134 449 204Q412 182 408 226Q368 219 367 260H500"/>
<path fill="#dceda9" d="M0 260Q232 196 500 255V360H0"/>
<path fill="#bedd8e" d="M0 274Q186 325 500 264V360H0"/>
<path fill="#a1d080" d="M0 295Q64 253 127 360H0M500 279Q397 275 377 360H500"/>
${[[34,264],[87,300],[65,231],[406,277],[458,255],[434,321],[135,329],[15,338],[359,340],[100,243],[482,310]].map(([x,y],i)=>`<path fill="#72b478" d="M${x} ${y+19}q-18 -4 -16 -13q15 0 16 13q4 -14 16 -13q-1 12 -16 13"/>`+flower(x,y,1+i%3*.23,['white','#ff9899','#ffda67'][i%3])).join('')}
</svg>`
const shine='<path fill="#fff9b3" d="M40 107q2 13 12 14q-10 2 -12 15q-2 -13 -12 -15q10 -1 12 -14M75 185l4 8 8 3 -8 3 -4 8 -3 -8 -8 -3 8 -3Z"/>'
function deer(stage,mood){
 const closed=mood==='Dormindo',sad=mood==='Tristinho',happy=mood==='Radiante'
 return `<svg viewBox="0 0 300 270" class="deer s${stage}">
 <defs>
 <radialGradient id="fur" cy=".26" r=".8"><stop stop-color="#ffdaaa"/><stop offset=".7" stop-color="#f7b779"/><stop offset="1" stop-color="#de8959"/></radialGradient>
 <linearGradient id="iris" x2="0" y2="1"><stop stop-color="#341d25"/><stop offset=".65" stop-color="#543235"/><stop offset="1" stop-color="#aa6543"/></linearGradient>
 <radialGradient id="pink"><stop stop-color="#ff8884"/><stop offset="1" stop-color="#ff9185" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="150" cy="246" rx="101" ry="13" fill="#64934d" opacity=".27"/>
 <g class="breath">
 <path fill="url(#fur)" d="M216 211Q264 212 257 173Q221 175 216 211"/><path fill="#fff1d7" d="M233 183Q242 172 257 173L254 190Z"/>
 ${mirror(()=>`<rect x="84" y="207" width="35" height="42" rx="16" fill="#b76a47"/><rect x="83" y="204" width="37" height="37" rx="15" fill="#ef9e67"/>`)}
 <ellipse cx="150" cy="186" rx="93" ry="56" fill="url(#fur)"/>
 <ellipse cx="150" cy="211" rx="54" ry="31" fill="#fff0d1"/>
 ${mirror(()=>`<g fill="#fff5db"><circle cx="72" cy="186" r="5"/><circle cx="84" cy="197" r="4"/><circle cx="67" cy="201" r="3"/></g>
 <rect x="111" y="206" width="32" height="45" rx="15" fill="#b96b4b"/><rect x="110" y="194" width="34" height="49" rx="17" fill="url(#fur)"/>
 <g transform="rotate(${sad?-55:closed?-23:0} 84 88)"><g class="ear">
 <path fill="url(#fur)" d="M93 88C78 36 12 27 13 48Q15 119 93 100Z"/>
 <path fill="#f99989" d="M77 87Q64 60 29 54Q35 98 77 87"/></g></g>
 <g transform="translate(108 64) scale(${[.45,.73,1,1.12][stage]}) translate(-108 -64)">
 <path stroke="#ab6544" stroke-width="13" fill="none" stroke-linecap="round" d="M108 66Q88 39 95 19M95 43Q77 40 75 29"/>
 ${stage>=2?'<path fill="#68a458" d="M93 31Q70 27 69 10Q92 11 93 31"/>'+flower(99,32,1.2,'#ffb1bc'):''}</g>`)}
 <path fill="url(#fur)" d="M150 45C84 45 57 81 52 124C40 180 90 201 150 201S260 180 248 124C243 81 216 45 150 45"/>
 <path fill="#fff0d4" d="M54 144Q63 113 107 137Q132 147 150 139Q168 147 193 137Q237 113 246 144C248 217 52 217 54 144"/>
 ${mirror(right=>`<ellipse cx="81" cy="155" rx="27" ry="16" fill="url(#pink)"/>
 <g fill="#fff6dc"><ellipse cx="122" cy="78" rx="5" ry="7"/><circle cx="108" cy="68" r="4"/><circle cx="134" cy="64" r="4"/></g>
 <path d="M85 104Q92 ${sad?104:95} 104 ${sad?94:99}" fill="none" stroke="#b46a44" stroke-width="4" stroke-linecap="round"/>
 <g class="${closed||happy?'':'blink'}">
 ${closed||happy?'':`<ellipse fill="url(#iris)" cx="101" cy="134" rx="19" ry="22"/><g fill="white"><circle cx="${right?109:94}" cy="124" r="7"/><circle cx="109" cy="140" r="3.5"/></g><path stroke="#ffc995" stroke-width="3" fill="none" d="M92 147Q101 154 111 147"/>`}
 <path fill="none" stroke="#492728" stroke-width="4" stroke-linecap="round" d="${closed?'M79 133Q99 153 119 133M85 138L78 142M91 141L86 147':happy?'M83 139Q99 114 117 139M87 134Q79 133 77 127':'M83 133C84 106 116 105 120 130M86 122Q77 121 75 112M92 116Q84 112 84 105'}"/></g>
 ${sad&&!right?'<path fill="#8ddcf4" d="M91 154q-14 21 0 21q14 0 0 -21"/><circle fill="white" cx="89" cy="166" r="2"/>':''}`)}
 <ellipse cx="150" cy="159" rx="29" ry="22" fill="#fff9e8"/>
 <path fill="#693837" d="M141 150C141 145 159 145 159 150Q150 164 141 150"/>
 <path fill="${happy||mood==='Feliz'?'#ff998b':'none'}" stroke="#703d31" stroke-linecap="round" stroke-width="3" d="M140 163Q150 ${sad?155:175} 160 163${happy||mood==='Feliz'?'Q150 188 140 163':''}"/>
 ${happy||stage===3?mirror(()=>shine):''}
 ${closed?'<text x="205" y="48" fill="#6379aa" font-size="28" font-weight="bold">zZz</text>':''}
 ${goods[state.wear]?.art||''}</g></svg>`
}
// Níveis de 100 XP. Dois dias completos de ausência mudam o humor.
function profile(){
 const n=finished(day()), fraction=n/(active(day()).length||1)
 const hour=new Date().getHours()
 const last=state.habits.flatMap(h=>h.done).reduce((a,b)=>a>b?a:b,state.start)
 const missed=Math.max(0,Math.round((date(day())-date(last))/86400000)-1)
 const mood=hour>=22||hour<6?'Dormindo':fraction===1?'Radiante':fraction>.5?'Feliz':missed>=2?'Tristinho':'Neutro'
 const xp=total()*10,stage=Math.min(3,Math.floor(xp/200))
 const words={Dormindo:'Bons sonhos…',Radiante:'Conseguimos! Que alegria!',Feliz:'Já estamos quase lá!',Tristinho:'Senti sua falta! ♡',Neutro:n?'Um passinho de cada vez!':hour<12?'Bom dia! Vamos juntos?':'Vamos crescer juntos?'}
 $('#speech').textContent=state.name?words[mood]:'Oi! Qual vai ser meu nome?'
 $('#scene').style.background=goods[state.bg]?.color||''
 $('#pet').innerHTML=deer(stage,mood)
 $('#profile').innerHTML=(state.name?`<div class="row"><h2>${escapeText(state.name)}</h2><b class="badge">Nv. ${1+Math.floor(xp/100)}</b><small>${mood}</small></div>`:
 `<form id="naming" class="row"><input aria-label="Nome do cervinho" placeholder="Nome do cervinho" maxlength="18" required><button class="green">Dar nome</button></form>`)+
 `<div class="row xp"><span>${['Filhotinho','Jovem','Adulto','Mágico'][stage]}</span>${bar(xp%100)}${xp%100}/100 XP</div>
 <div class="stats">${['heart','bolt','apple'].map((t,i)=>`<div class="${t}">${icon(t)}${['Felicidade','Energia','Fome'][i]}${bar(Math.min(100,Math.max(25,[65,72,58][i]-missed*7)+fraction*45))}</div>`).join('')}</div>`
 if($('#naming'))$('#naming').onsubmit=e=>{
 e.preventDefault()
 const name=$('#naming input').value.trim()
 if(name){state.name=name;save();petMe()}
 }
}
function react(action){
 const pet=$('#pet')
 pet.className=''
 void pet.offsetWidth
 pet.className=action
}
function petMe(){react('wiggle');$('#speech').textContent='Amo esse carinho! ♡'}
$('#scene').insertAdjacentHTML('afterbegin',meadow)
