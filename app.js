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
