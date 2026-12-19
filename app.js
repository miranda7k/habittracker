"use strict";
// Datas locais, inclusive na virada de mês e no horário de verão.
const $ = (selector) => document.querySelector(selector);
const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
};
const date = (key) => new Date(key + "T12:00:00");
const escapeText = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const paths = {
  Treino: "M3 9V15M6 6V18M18 6V18M21 9V15M6 12H18",
  Hábitos: "M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7",
  Hoje: "M3 11L12 3L21 11V21H15V14H9V21H3Z",
  Progresso: "M5 20V12M12 20V4M19 20V8",
  Lojinha:
    "M4 10V21H20V10M2 10L5 3H19L22 10Q20 15 16 11Q12 15 8 11Q4 15 2 10M9 5V2M15 5V2",
  gear: "M10 2H14L15 5L18 6L21 6L23 10L20 12L21 16L18 20L15 19L14 22H10L9 19L5 20L2 16L4 12L1 10L3 6L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12",
  plus: "M12 5V19M5 12H19",
  check: "M5 12L10 17L20 6",
  water: "M12 2Q-3 20 12 22Q27 20 12 2ZM8 14Q8 17 11 18",
  book: "M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20",
  walk: "M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4M5 12L7 8L12 7L16 11H20M12 7L10 14L15 17V22M10 14L8 19L3 21",
  lotus:
    "M12 20Q1 20 2 9Q12 10 12 20Q23 20 22 9Q12 10 12 20M7 10Q8 6 12 3Q16 6 17 10",
  heart: "M12 21C-9 7 7 -1 12 7C17 -1 33 7 12 21Z",
  bolt: "M14 2L4 14H11L10 22L20 9H13Z",
  apple: "M12 8C-4 0 3 26 12 20C21 26 28 0 12 8M12 7Q12 2 17 2Q17 6 12 7",
  edit: "M4 16L17 3L21 7L8 20L3 21Z",
  flame: "M12 22Q0 20 6 9L9 12Q13 9 11 2Q28 18 12 22Z",
  moon: "M20 14A8 8 0 1 1 10 4A6.5 6.5 0 0 0 20 14Z",
  sun: "M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 1V3M12 21V23M1 12H3M21 12H23M4.2 4.2L5.6 5.6M18.4 18.4L19.8 19.8M4.2 19.8L5.6 18.4M18.4 5.6L19.8 4.2",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const coin = '<i class="coin">★</i>';
const types = ["water", "walk", "book", "lotus", "heart", "bolt", "apple"];
const habit = (title, type) => ({
  title,
  type,
  start: day(),
  end: null,
  done: [],
  rewards: [],
  plans: [{ from: day(), days: every, r: -1 }],
});
const key = "morHabit1";
let state = {
  name: "",
  start: day(),
  items: [],
  wear: null,
  bg: null,
  habits: ["Beber água", "Caminhar 30 min", "Ler 10 páginas", "Meditar"].map(
    (t, i) => habit(t, types[i]),
  ),
};
function warning() {
  $("#warning").textContent =
    "Falha ao salvar ou ler dados. Exporte um backup nos ajustes.";
}
let tab = 0,
  selected = day(),
  today = day(),
  timer;
const active = (d) => state.habits.filter((h) => scheduled(h, d));
const finished = (d) => active(d).filter((h) => h.done.includes(d)).length;
const total = () => state.habits.reduce((s, h) => s + h.done.length, 0);
// Uma única escrita. A loja só publica a cópia após o armazenamento aceitar.
function persist(next = state) {
  if (locked) {
    warning();
    return false;
  }
  try {
    const raw = JSON.stringify(next);
    localStorage.setItem(key, raw);
    originalRaw = raw;
    $("#warning").textContent = "";
    return true;
  } catch {
    warning();
    return false;
  }
}
function save() {
  persist();
  render();
}
function toast(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2600);
}
function page(i) {
  $("#panel")
    .getAnimations()
    .forEach((a) => a.cancel());
  if (!reduced())
    $("#panel").animate(
      [
        { opacity: 0.5, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220 },
    );
  preview = null;
  if (tab !== i) shopFresh = true;
  tab = i;
  decorating = false;
  focusItem = null;
  if (tab === 4) say("treino");
  selected = day();
  render();
  if (innerWidth < 800) window.scrollTo(0, 0);
}
function render() {
  $("nav").innerHTML = [0, 3, 4, 1, 2]
    .map(
      (i) =>
        `<button aria-current="${tab === i ? "page" : "false"}" class="${tab === i ? "on" : ""}" onclick="page(${i})">${icon(["Hoje", "Progresso", "Lojinha", "Hábitos", "Treino"][i])}${["Hoje", "Stats", "Loja", "Hábitos", "Treino"][i]}</button>`,
    )
    .join("");
  $("#settings").innerHTML = icon("gear");
  $("#money").innerHTML = coin + balance();
  document.body.dataset.tab = tab;
  $("#countdown")?.remove();
  if (eventsToday().includes(1) && tab !== 4) {
    $("#scene").insertAdjacentHTML(
      "beforeend",
      '<small id="countdown"></small>',
    );
    yearTick();
  }
  profile();
  $("#panel").innerHTML = [daily, progress, store, agenda, gym, roomPanel][
    tab
  ]();
  waterTick();
  startMoves();
}
function streak(h) {
  if (!h.done.length) return 0;
  const completed = new Set(h.done);
  let n = 0;
  for (let i = h.done.includes(day()) ? 0 : 1; day(-i) >= h.start; i++) {
    const d = day(-i);
    if (!scheduled(h, d)) continue;
    if (!completed.has(d)) break;
    n++;
  }
  return n;
}
function daily() {
  const list = active(selected),
    n = finished(selected),
    current = selected === day();
  const start = -date(day()).getDay();
  return `<div class="row"><div><small>${date(selected).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</small>
 <h1>Hábitos ${current ? "de hoje" : "do dia"}</h1></div>
 <button class="green" onclick="editor()">${icon("plus")}Novo hábito</button></div>
 <div class="week">${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
   .map((t, i) => {
     const d = day(start + i);
     return `<button ${d > day() ? "disabled" : ""} class="${d === selected ? "on" : ""}" onclick="selected='${d}';render()">${t}<b>${d.slice(-2)}</b></button>`;
   })
   .join("")}</div>
${current ? waterCard() : ""}
 <div class="row"><b>${n} de ${list.length} concluídos</b><b class="percent">${list.length ? Math.round((100 * n) / list.length) : 0}%</b></div>
 ${bar((n / list.length) * 100 || 0)}
 ${
   grouped(list, (h) => {
     const i = state.habits.indexOf(h),
       done = h.done.includes(selected);
     return `<article class="row habit ${done ? "done" : ""}${justTicked === i && done ? " pop" : ""}">
 <button class="row title" onclick="editor(${i})"><i class="${h.type}">${icon(h.type)}</i>
 <span>${escapeText(h.title)}<small>${plan(h, selected).days === every ? "Todos os dias" : [...plan(h, selected).days].map((i) => weekdays[i]).join(", ")} ${streak(h) ? " · " + streak(h) + " 🔥" : ""}</small></span></button>
 <button aria-label="Concluir ${escapeText(h.title)}" aria-pressed="${done}" class="tick" onclick="toggle(${i})">${icon("check")}</button></article>`;
   }) || "<p>Nenhum hábito neste dia.</p>"
 }`;
}
let justTicked = null;
function bar(value) {
  return `<div class="bar"><div style="width:${value}%"></div></div>`;
}
function toggle(i, automatic = false) {
  if (today !== day()) {
    refresh();
    return;
  }
  const h = state.habits[i],
    add = !h.done.includes(selected);
  if (!scheduled(h, selected)) return;
  const before = xpTotal();
  let reward = 0;
  if (add) {
    h.done.push(selected);
    const r = plan(h, selected).r;
    const complete =
      r >= 0 &&
      active(selected).every(
        (a) => plan(a, selected).r !== r || a.done.includes(selected),
      );
    // No máximo um bônus por rotina e data, mesmo após desmarcar outro hábito.
    const alreadyPaid = state.habits.some(
      (a) =>
        plan(a, selected).r === r && a.rewards[a.done.indexOf(selected)] >= 14,
    );
    reward =
      8 +
      (complete && !alreadyPaid ? 6 : 0) +
      (selected === day() && streak(h) >= 7 ? 3 : 0);
    h.rewards.push(reward);
  } else {
    const j = h.done.indexOf(selected);
    if (balance() < h.rewards[j])
      return toast("Devolva um item antes de remover essa conclusão.");
    h.done.splice(j, 1);
    h.rewards.splice(j, 1);
  }
  if (automatic) return;
  justTicked = add ? i : null;
  save();
  justTicked = null;
  if (add) {
    react("jump");
    const r = plan(h, selected).r;
    if (
      r >= 0 &&
      active(selected).every(
        (a) => plan(a, selected).r !== r || a.done.includes(selected),
      )
    ) {
      say("rotina");
      react("wiggle");
    } else
      say(
        finished(selected) === active(selected).length
          ? "zerou"
          : streak(h) >= 7
            ? "longa"
            : "feito",
      );
    toast("+10 XP  •  +" + reward + " moedas");
    levelUp(before, xpTotal());
  }
}
function dialog(title, body, submit) {
  const modal = $("dialog");
  $("dialog form").innerHTML =
    `<div class="row"><h2>${title}</h2><button type="button" aria-label="Fechar" onclick="this.closest('dialog').close()">×</button></div>${body}`;
  $("dialog form").onsubmit = (e) => {
    e.preventDefault();
    if (submit?.() !== false) modal.close();
  };
  modal.showModal();
}
function editor(i) {
  const h = state.habits[i];
  dialog(
    h ? "Editar hábito" : "Novo hábito",
    `<label>Nome do hábito<input id="title" required maxlength="60" value="${escapeText(h?.title || "")}" autofocus></label>
 <div class="choices">${types.map((t, j) => `<label><input type="radio" name="type" aria-label="${["Água", "Caminhada", "Livro", "Meditação", "Coração", "Energia", "Fruta"][j]}" value="${t}" ${(h?.type || types[0]) === t ? "checked" : ""}><i class="${t}">${icon(t)}</i></label>`).join("")}</div>
 ${picker(h?.plans.at(-1).days)}
<label>Rotina<select id="group"><option value="-1">Avulso</option>${state.routines.map((r, j) => `<option value="${j}" ${h?.plans.at(-1).r === j ? "selected" : ""}>${escapeText(r.name)}</option>`).join("")}</select></label>
<button class="green">Salvar hábito</button>
 ${h ? '<button type="button" onclick="archive(' + i + ')">Arquivar</button>' : ""}`,
    () => {
      const title = $("#title").value.trim(),
        type = $("dialog :checked").value;
      if (!title) return false;
      const days = readDays();
      if (!days) return false;
      const item = h || habit(title, type);
      Object.assign(item, { title, type });
      const from =
        item.done.includes(day()) && !days.includes(date(day()).getDay())
          ? day(1)
          : day();
      item.plans = item.plans.filter((p) => p.from < from);
      item.plans.push({ from, days, r: Number($("#group").value) });
      if (!h) {
        state.habits.push(item);
        selected = day();
        if (!scheduled(item, day()))
          toast("Agendado! Veja os dias em Hábitos.");
      }
      save();
    },
  );
}
function archive(i) {
  if (!confirm("Arquivar este hábito e manter o histórico?")) return;
  const h = state.habits[i];
  h.end = h.done.includes(day()) ? day(1) : day();
  $("dialog").close();
  save();
  toast(h.end > day() ? "Arquivado a partir de amanhã" : "Hábito arquivado");
}

// Jardim desenhado em camadas. As duas metades do rosto compartilham o mesmo traço.
const mirror = (fn) =>
  [false, true]
    .map(
      (right) =>
        `<g transform="${right ? "translate(300) scale(-1 1)" : "translate(0)"}">${fn(right)}</g>`,
    )
    .join("");
const flower = (x, y, r, color = "white") =>
  `<g transform="translate(${x} ${y}) scale(${r})" fill="${color}">${[0, 72, 144, 216, 288].map((a) => `<circle transform="rotate(${a})" cy="-5" r="4"/>`).join("")}<circle r="3.4" fill="#ffc555"/></g>`;
const meadow = `<svg class="land" viewBox="0 0 500 360" preserveAspectRatio="none">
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
${[
  [34, 264],
  [87, 300],
  [65, 231],
  [406, 277],
  [458, 255],
  [434, 321],
  [135, 329],
  [15, 338],
  [359, 340],
  [100, 243],
  [482, 310],
]
  .map(
    ([x, y], i) =>
      `<path fill="#72b478" d="M${x} ${y + 19}q-18 -4 -16 -13q15 0 16 13q4 -14 16 -13q-1 12 -16 13"/>` +
      flower(x, y, 1 + (i % 3) * 0.23, ["white", "#ff9899", "#ffda67"][i % 3]),
  )
  .join("")}
</svg>`;
const shine =
  '<path fill="#fff9b3" d="M40 107q2 13 12 14q-10 2 -12 15q-2 -13 -12 -15q10 -1 12 -14M75 185l4 8 8 3 -8 3 -4 8 -3 -8 -8 -3 8 -3Z"/>';
function deer(stage, mood) {
  const closed = mood === "Dormindo",
    sad = mood === "Tristinho",
    happy = mood === "Radiante";
  return `<svg viewBox="0 0 300 270" class="deer s${stage}">
 <defs>
 <radialGradient id="fur" cy=".26" r=".8"><stop stop-color="${worn(3)?.color || "#ffdaaa"}"/><stop offset=".7" stop-color="${worn(3)?.color || "#f7b779"}"/><stop offset="1" stop-color="${worn(3)?.color || "#de8959"}" stop-opacity="1"/></radialGradient>
 <linearGradient id="iris" x2="0" y2="1"><stop stop-color="#341d25"/><stop offset=".65" stop-color="#543235"/><stop offset="1" stop-color="#aa6543"/></linearGradient>
 <radialGradient id="pink"><stop stop-color="#ff8884"/><stop offset="1" stop-color="#ff9185" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="150" cy="246" rx="101" ry="13" fill="#64934d" opacity=".27"/>
 <g class="breath">
 <g class="tail"><path fill="url(#fur)" d="M216 211Q264 212 257 173Q221 175 216 211"/><path fill="#fff1d7" d="M233 183Q242 172 257 173L254 190Z"/></g>
 ${mirror(() => `<rect x="84" y="207" width="35" height="42" rx="16" fill="#b76a47"/><rect x="83" y="204" width="37" height="37" rx="15" fill="#ef9e67"/>`)}
 <ellipse cx="150" cy="186" rx="93" ry="56" fill="url(#fur)"/>
 <ellipse cx="150" cy="211" rx="54" ry="31" fill="#fff0d1"/>
 ${mirror(
   () => `<g fill="#fff5db"><circle cx="72" cy="186" r="5"/><circle cx="84" cy="197" r="4"/><circle cx="67" cy="201" r="3"/></g>
 <rect x="111" y="206" width="32" height="45" rx="15" fill="#b96b4b"/><rect x="110" y="194" width="34" height="49" rx="17" fill="url(#fur)"/>
 <g transform="rotate(${sad ? -55 : closed ? -23 : 0} 84 88)"><g class="ear">
 <path fill="url(#fur)" d="M93 88C78 36 12 27 13 48Q15 119 93 100Z"/>
 <path fill="#f99989" d="M77 87Q64 60 29 54Q35 98 77 87"/></g></g>
 <g transform="translate(108 64) scale(${[0.45, 0.73, 1, 1.12][stage]}) translate(-108 -64)">
 <path stroke="#ab6544" stroke-width="13" fill="none" stroke-linecap="round" d="M108 66Q88 39 95 19M95 43Q77 40 75 29"/>
 ${stage >= 2 ? '<path fill="#68a458" d="M93 31Q70 27 69 10Q92 11 93 31"/>' + flower(99, 32, 1.2, "#ffb1bc") : ""}</g>`,
 )}
 <g class="head"><path fill="url(#fur)" d="M150 45C84 45 57 81 52 124C40 180 90 201 150 201S260 180 248 124C243 81 216 45 150 45"/>
 <path fill="#fff0d4" d="M54 144Q63 113 107 137Q132 147 150 139Q168 147 193 137Q237 113 246 144C248 217 52 217 54 144"/>
 ${mirror(
   (right) => `<ellipse cx="81" cy="155" rx="27" ry="16" fill="url(#pink)"/>
 <g fill="#fff6dc"><ellipse cx="122" cy="78" rx="5" ry="7"/><circle cx="108" cy="68" r="4"/><circle cx="134" cy="64" r="4"/></g>
 <path d="M85 104Q92 ${sad ? 104 : 95} 104 ${sad ? 94 : 99}" fill="none" stroke="#b46a44" stroke-width="4" stroke-linecap="round"/>
 <path class="relax" d="M79 133Q99 153 119 133M85 138L78 142" stroke="#492728" stroke-width="4" fill="none"/><g class="eyes ${closed || happy ? "" : "blink"}">
 ${closed || happy ? "" : `<ellipse fill="url(#iris)" cx="101" cy="134" rx="19" ry="22"/><g fill="white"><circle cx="${right ? 109 : 94}" cy="124" r="7"/><circle cx="109" cy="140" r="3.5"/></g><path stroke="#ffc995" stroke-width="3" fill="none" d="M92 147Q101 154 111 147"/>`}
 <path fill="none" stroke="#492728" stroke-width="4" stroke-linecap="round" d="${closed ? "M79 133Q99 153 119 133M85 138L78 142M91 141L86 147" : happy ? "M83 139Q99 114 117 139M87 134Q79 133 77 127" : "M83 133C84 106 116 105 120 130M86 122Q77 121 75 112M92 116Q84 112 84 105"}"/></g>
 ${sad && !right ? '<path fill="#8ddcf4" d="M91 154q-14 21 0 21q14 0 0 -21"/><circle fill="white" cx="89" cy="166" r="2"/>' : ""}`,
 )}
 <ellipse cx="150" cy="159" rx="29" ry="22" fill="#fff9e8"/>
 <path fill="#693837" d="M141 150C141 145 159 145 159 150Q150 164 141 150"/>
 <path fill="${happy || mood === "Feliz" ? "#ff998b" : "none"}" stroke="#703d31" stroke-linecap="round" stroke-width="3" d="M140 163Q150 ${sad ? 155 : 175} 160 163${happy || mood === "Feliz" ? "Q150 188 140 163" : ""}"/>
 ${happy || stage === 3 ? mirror(() => shine) : ""}
 ${closed ? '<text x="205" y="48" fill="#6379aa" font-size="28" font-weight="bold">zZz</text>' : ""}
 <ellipse class="yawn" cx="150" cy="170" rx="10" ry="12" fill="#814544"/></g>
<g class="sniff">${flower(134, 182, 1.7, "#ff8fab")}</g>
<ellipse class="paw" fill="url(#fur)" cx="84" cy="176" rx="16" ry="24"/>
${climateArt()}${outfit()}${waterArt()}</g></svg>`;
}
// Níveis de 100 XP. Dois dias completos de ausência mudam o humor.
function profile() {
  const editingName = document.activeElement === $("#naming input");
  const pendingName = $("#naming input")?.value || "";
  const n = finished(day()),
    fraction = n / (active(day()).length || 1);
  const hour = new Date().getHours();
  const last = state.habits
    .flatMap((h) => h.done)
    .concat(sessions().flatMap((l) => l.rows.map((r) => r.date)))
    .reduce((a, b) => (a > b ? a : b), state.start);
  let missed = 0;
  for (let i = 1; day(-i) > last && missed < 10; i++)
    if (active(day(-i)).length) missed++;
  const mood =
    hour >= 22 || hour < 6
      ? "Dormindo"
      : fraction === 1
        ? "Radiante"
        : fraction > 0.5
          ? "Feliz"
          : missed >= 2
            ? "Tristinho"
            : "Neutro";
  const xp = xpTotal(),
    stage = Math.min(3, Math.floor(xp / 200));
  chat(mood, stage, hour);
  scene(hour);
  furniture();
  $("#scene").dataset.pose = tab === 4 ? gymPose() : "";
  $("#pet").innerHTML = deer(stage, mood);
  $("#profile").innerHTML =
    (state.name
      ? `<div class="row"><h2>${escapeText(state.name)}</h2><b class="badge">Nv. ${1 + Math.floor(xp / 100)}</b><small>${mood}</small></div>`
      : `<form id="naming" class="row"><input aria-label="Nome do cervinho" placeholder="Nome do cervinho" maxlength="18" required><button class="green">Dar nome</button></form>`) +
    `<div class="row xp"><span>${["Filhotinho", "Jovem", "Adulto", "Mágico"][stage]}</span>${bar(xp % 100)}${xp % 100}/100 XP</div>
 <div class="stats">${["heart", "bolt", "apple"].map((t, i) => `<div class="${t}">${icon(t)}${["Felicidade", "Energia", "Fome"][i]}${bar(Math.min(100, Math.max(25, [65, 72, 58][i] - missed * 7) + fraction * 45 + (i < 2 ? Math.min(20, gymTotal("xp", state, day())) : 0) + (i === 0 ? boost() : 0)))}</div>`).join("")}</div>`;
  if ($("#naming input")) {
    $("#naming input").value = pendingName;
    if (editingName) $("#naming input").focus({ preventScroll: true });
  }
  if ($("#naming"))
    $("#naming").onsubmit = (e) => {
      e.preventDefault();
      const name = $("#naming input").value.trim();
      if (name) {
        state.name = name;
        dialog(
          "Que bom ter você!",
          `<p>Em Hábitos, crie rotinas e escolha os dias de cada hábito.</p><p>Em Treino, monte sua ficha e marque as séries para ganhar moedas.</p><p>Registre copos em Hoje. A engrenagem ajusta a meta, os lembretes e o clima.</p><p>A casinha abre seu quartinho. Decore com móveis da loja e visite Coleções para ver os presentes da temporada.</p><button class="green">Vamos lá!</button>`,
        );
        save();
        petMe();
      }
    };
}
let reactionFrame;
function react(action) {
  cancelAnimationFrame(reactionFrame);
  const pet = $("#pet");
  pet.className = "";
  if (!reduced())
    reactionFrame = requestAnimationFrame(() => {
      reactionFrame = requestAnimationFrame(() => (pet.className = action));
    });
}
function petMe() {
  react("wiggle");
  say("toque");
}

// O saldo é derivado do histórico para evitar ganhos duplicados.
const goods = [
  {
    name: "Laço",
    price: 5,
    art: '<path fill="#f36482" d="M87 72Q49 32 55 91L87 78Q123 107 115 55Z"/><circle fill="#ff95a8" cx="86" cy="75" r="10"/>',
  },
  {
    name: "Chapéu",
    price: 15,
    art: '<path fill="#eca954" d="M97 57Q99 5 150 8Q201 5 203 57"/><path stroke="#9f5c46" stroke-width="13" d="M100 46H200"/><ellipse fill="#ffd986" cx="150" cy="58" rx="78" ry="11"/>',
  },
  {
    name: "Óculos",
    price: 20,
    art: '<g stroke="#664349" stroke-width="5" fill="none"><circle cx="101" cy="132" r="32"/><circle cx="199" cy="132" r="32"/><path d="M133 130Q150 120 167 130"/></g>',
  },
  {
    name: "Coroa de flores",
    price: 30,
    art: Array.from({ length: 9 }, (_, i) =>
      flower(
        62 + i * 22,
        52 + (i - 4) ** 2 * 1.7,
        1.6,
        i % 2 ? "#ff91af" : "white",
      ),
    ).join(""),
  },
  {
    name: "Cachecol",
    price: 25,
    art: '<path fill="none" stroke="#d65342" stroke-linecap="round" stroke-width="16" d="M80 185Q150 218 220 185M186 198L201 233"/>',
  },
  { name: "Pêssego", price: 10, color: "#ffcfbf" },
  { name: "Lavanda", price: 10, color: "#d8caf8" },
  { name: "Céu azul", price: 10, color: "#b0dcff" },
];
catalog();
furnitureCatalog();
seasonalCatalog();
// Aceita apenas o formato local e datas reais. Validação anterior à troca de dados.
function validate(s) {
  const valid = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    date(d).getDate() === Number(d.slice(-2)) &&
    Number(d.slice(-2)) > 0;
  const unique = (a) => Array.isArray(a) && new Set(a).size === a.length;
  if (
    typeof s.name !== "string" ||
    s.name.length > 18 ||
    !valid(s.start) ||
    s.start > day() ||
    !unique(s.items) ||
    !s.items.every((i) => Number.isInteger(i) && goods[i]) ||
    !(s.wear === null || (s.items.includes(s.wear) && !goods[s.wear].color)) ||
    !(s.bg === null || (s.items.includes(s.bg) && goods[s.bg].color)) ||
    !Array.isArray(s.habits) ||
    !s.habits.every(
      (h) =>
        typeof h.title === "string" &&
        h.title.trim() &&
        h.title.length <= 60 &&
        types.includes(h.type) &&
        valid(h.start) &&
        h.start >= s.start &&
        h.start <= day() &&
        (h.end === null ||
          (valid(h.end) && h.end >= h.start && h.end <= day(1))) &&
        unique(h.done) &&
        h.done.every(
          (d) =>
            valid(d) && d >= h.start && d <= day() && (!h.end || d < h.end),
        ),
    )
  )
    throw Error("Backup inválido");
  return migrate(s);
}
// Tema guardado fora do estado para não alterar o formato do backup.
const themeKey = key + ".theme";
const themeChoice = () => {
  try {
    return localStorage.getItem(themeKey) || "auto";
  } catch {
    return "auto";
  }
};
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const choice = themeChoice(),
    dark = choice === "dark" || (choice === "auto" && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#16201b" : "#347657");
  const button = $("#themeToggle");
  if (button) {
    button.innerHTML = icon(dark ? "sun" : "moon");
    button.ariaLabel = dark ? "Usar tema claro" : "Usar tema escuro";
    button.ariaPressed = String(dark);
  }
}
// Um toque troca entre claro e escuro. "Automático" continua em Ajustes.
function toggleTheme() {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  toast(
    document.documentElement.dataset.theme === "dark"
      ? "Tema escuro ligado 🌙"
      : "Tema claro ligado ☀️",
  );
}
function setTheme(value) {
  try {
    if (value === "auto") localStorage.removeItem(themeKey);
    else localStorage.setItem(themeKey, value);
  } catch {}
  applyTheme();
}
const themeSelect = () =>
  `<label>Tema<select id="theme">${[
    ["auto", "Automático (sistema)"],
    ["light", "Claro"],
    ["dark", "Escuro"],
  ]
    .map(
      ([v, t]) =>
        `<option value="${v}" ${themeChoice() === v ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select></label>`;
applyTheme();
darkQuery.addEventListener("change", applyTheme);
window.addEventListener("storage", (e) => {
  if (e.key === themeKey) applyTheme();
});
function settingsPanel() {
  $("dialog").addEventListener("close", waterTick, { once: true });
  dialog(
    "Configurações",
    `<label>Seu nome<input id="user" maxlength="18" value="${escapeText(state.user || "")}"></label><label><input type="checkbox" id="mute" ${state.mute ? "checked" : ""}> Silenciar falas</label><label><input type="checkbox" id="sound" ${state.sound ? "checked" : ""}> Sons</label>
<label><input type="checkbox" id="haptic" ${state.haptic ? "checked" : ""}> Vibração</label>${placeSelect()}${themeSelect()}<label>Nome do cervinho<input id="rename" maxlength="18" value="${escapeText(state.name)}"></label>
 ${waterSettings()}${weatherSettings()}<button class="green">Salvar ajustes</button><h2>Backup</h2>
 <p>Os dados ficam neste navegador. Exporte antes de trocar de dispositivo.</p>
 <button type="button" onclick="downloadBackup()">Exportar JSON</button>
 <button type="button" onclick="$('#file').click()">Importar JSON</button>
 <input hidden id="file" type="file" accept=".json" onchange="restore(this)">`,
    () => {
      if (!applyWater()) return false;
      if (state.place !== $("#place").value) state.slots[6] = null;
      state.place = $("#place").value;
      preview = null;
      state.user = $("#user").value.trim();
      state.mute = $("#mute").checked;
      lastTalk = 0;
      state.sound = $("#sound").checked;
      state.haptic = $("#haptic").checked;
      soundReady();
      applyWeather();
      state.name = $("#rename").value.trim();
      setTheme($("#theme").value);
      save();
    },
  );
}
function downloadBackup() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([locked && originalRaw ? originalRaw : JSON.stringify(state)], {
      type: "application/json",
    }),
  );
  link.download = "morHabit-" + day() + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
async function restore(input) {
  if (!input.files.length) return;
  try {
    const next = validate(JSON.parse(await input.files[0].text()));
    if (!input.isConnected) return;
    if (confirm("Substituir todos os dados por este backup?")) {
      localStorage.setItem(key, JSON.stringify(next));
      focusItem = null;
      decorating = false;
      graphId = 0;
      historyDate = "";
      lastTalk = 0;
      preview = null;
      state = next;
      locked = false;
      attendance();
      $("#warning").textContent = "";
      tab = 0;
      selected = day();
      save();
      $("dialog").close();
      toast("Backup restaurado");
    }
  } catch {
    alert("Não foi possível restaurar. Verifique o arquivo e o espaço livre.");
  }
  input.value = "";
}
let locked = false,
  originalRaw;
// Uma falha de leitura nunca deve substituir os dados existentes.
state = validate(state);
try {
  const raw = (originalRaw = localStorage.getItem(key));
  const input = raw ? JSON.parse(raw) : state;
  const legacy = raw && !input.schemaVersion;
  state = validate(input);
  if (legacy && !localStorage.getItem(key + ".original"))
    localStorage.setItem(key + ".original", raw);
  if (raw !== JSON.stringify(state)) persist();
} catch {
  locked = true;
  warning();
}
attendance();
installTouch();
render();
window.addEventListener("storage", (e) => {
  if (e.key !== key || !e.newValue || locked) return;
  try {
    if (localStorage.getItem(key) !== e.newValue) return;
    const next = validate(JSON.parse(e.newValue));
    if ($("dialog").open) {
      $("dialog").close();
      toast("Dados atualizados em outra aba.");
    }
    state = next;
    preview = null;
    focusItem = null;
    decorating = false;
    graphId = 0;
    render();
  } catch {
    warning();
  }
});
let hour = new Date().getHours();
function refresh() {
  yearTick();
  if (today === day() && state.water.enabled) waterTick();
  if (today !== day()) {
    today = selected = day();
    preview = null;
    attendance();
    render();
  } else if (hour !== new Date().getHours()) profile();
  else if (indoors() && !decorating && new Date().getSeconds() % 30 === 0)
    furniture();
  hour = new Date().getHours();
}
// Todos os relógios param quando a página fica oculta.
function visibleInterval(fn, ms) {
  let id;
  function sync() {
    clearInterval(id);
    if (!document.hidden) id = setInterval(fn, ms);
  }
  document.addEventListener("visibilitychange", sync);
  sync();
}
visibleInterval(refresh, 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refresh();
    tickGym();
    updateWeather();
    if (!lastTalk && contexts.length) say(contexts[0]);
  } else {
    clearInterval(speechTimer);
    lastTalk = 0;
  }
});
window.addEventListener("pageshow", refresh);
window.addEventListener("focus", refresh);

// No modo arquivo, todo o aplicativo funciona sem registro de worker.
if (location.protocol !== "file:") {
  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = "./manifest.json";
  document.head.append(manifest);
}
if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./service-worker.js", { updateViaCache: "none" })
    .then(watchUpdate)
    .catch(() => toast("Modo offline indisponível"));
}
function watchUpdate(reg) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (controlled) location.reload();
    controlled = true;
  });
  const offer = () => {
    if (
      !controlled ||
      !reg.waiting ||
      reg.waiting === reg.active ||
      $("#update")
    )
      return;
    const button = document.createElement("button");
    button.id = "update";
    button.className = "green";
    button.textContent = "Tem novidade! Toque para atualizar";
    button.onclick = () => {
      if (reg.waiting) reg.waiting.postMessage("update");
      else location.reload();
    };
    document.body.append(button);
  };
  offer();
  const watch = () => {
    const worker = reg.installing;
    if (worker)
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && controlled) setTimeout(offer, 50);
      });
  };
  watch();
  reg.onupdatefound = watch;
  const check = () => {
    offer();
    if (navigator.onLine && !document.hidden)
      reg.update().catch(() => {
        if (reg.waiting) offer();
      });
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check);
}
updateWeather();
visibleInterval(updateWeather, 300000);
window.addEventListener("online", updateWeather);
visibleInterval(tickGym, 1000);
