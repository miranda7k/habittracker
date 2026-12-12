// Índices da biblioteca são estáveis. A sessão guarda uma cópia da ficha.
const groups = [
  "Peito",
  "Costas",
  "Pernas",
  "Ombros",
  "Braços",
  "Abdômen",
  "Cardio",
  "Alongamento",
];
const library = [
  "Supino|Flexão|Crucifixo",
  "Remada|Puxada|Barra fixa",
  "Agachamento|Leg press|Panturrilha",
  "Elevação lateral|Desenvolvimento|Elevação frontal",
  "Rosca direta|Tríceps corda|Rosca martelo",
  "Prancha|Abdominal|Elevação de pernas",
  "Corrida|Polichinelo|Bicicleta",
  "Gato e vaca|Alongamento de ombros|Borboleta",
].flatMap((row, g) => row.split("|").map((name) => ({ name, g })));
const exercises = () => library.concat(state.custom);
const exName = (id) => escapeText(exercises()[id].name);
let gymTab = 0,
  graphId = 0,
  monthOffset = 0,
  historyDate = "",
  draft = [],
  editId,
  restAlert = 0;
function initGym(s) {
  s.custom ??= [];
  s.plans ??= [];
  s.logs ??= [];
  s.session ??= null;
  const number = (n, max = 1e15) => Number.isFinite(n) && n >= 0 && n <= max;
  const int = (n, max) => Number.isInteger(n) && number(n, max);
  const title = (t) => typeof t === "string" && t.trim() && t.length <= 60;
  const moves = (m) =>
    Array.isArray(m) &&
    m.length &&
    m.every(
      (e) =>
        int(e.id, library.length + s.custom.length - 1) &&
        int(e.sets, 30) &&
        e.sets &&
        int(e.reps, 9999) &&
        e.reps &&
        number(e.kg, 9999),
    );
  const plan = (p) => title(p.title) && validDays(p.days) && moves(p.moves);
  const validSession = (l) =>
    plan(l) &&
    number(l.start) &&
    number(l.rest) &&
    Array.isArray(l.rows) &&
    l.rows.length <= l.moves.reduce((n, e) => n + e.sets, 0) &&
    l.rows.every(
      (r) =>
        int(r.index, l.moves.length - 1) &&
        number(r.kg, 9999) &&
        int(r.coins, 30) &&
        int(r.xp, 10) &&
        /^\d{4}-\d\d-\d\d$/.test(r.date) &&
        typeof r.pr === "boolean",
    );
  if (
    !Array.isArray(s.custom) ||
    !s.custom.every((e) => title(e.name) && int(e.g, 7)) ||
    !Array.isArray(s.plans) ||
    !s.plans.every(plan) ||
    !Array.isArray(s.logs) ||
    !s.logs.every(
      (l) =>
        validSession(l) &&
        number(l.end) &&
        l.rows.length &&
        l.date === l.rows.at(-1).date,
    ) ||
    (s.session && !validSession(s.session))
  )
    throw Error();
}
const sessions = (s = state) => (s.session ? s.logs.concat(s.session) : s.logs);
const gymTotal = (field, s = state, d) =>
  sessions(s).reduce(
    (sum, l) =>
      sum + l.rows.reduce((n, r) => n + (!d || r.date === d ? r[field] : 0), 0),
    0,
  );
const xpTotal = () =>
  total() * 10 + gymTotal("xp") + hydrationCount(state) * 10;
const duration = (ms) =>
  [Math.floor(ms / 60000), Math.floor(ms / 1000) % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
const volume = (l) =>
  Math.round(
    l.rows.reduce((n, r) => n + r.kg * l.moves[r.index].reps, 0) * 100,
  ) / 100;
const weights = (id, l) =>
  l.rows.filter((r) => l.moves[r.index].id === id).map((r) => r.kg);
function weekId(key) {
  const d = date(key);
  return Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) + 4 * 86400000) /
      604800000,
  );
}
function weekly(logs = state.logs) {
  const weeks = new Set(logs.map((l) => weekId(l.date)));
  let best = 0,
    n = 0,
    prev;
  for (const w of [...weeks].sort((a, b) => a - b)) {
    n = w === prev + 1 ? n + 1 : 1;
    best = Math.max(best, n);
    prev = w;
  }
  return { best, n };
}
function gym() {
  const now = String(date(day()).getDay());
  return `<h1>Treino</h1><div class="tabs">${["Fichas", "Biblioteca", "Histórico"].map((t, i) => `<button aria-pressed="${gymTab === i}" onclick="gymTab=${i};render()">${t}</button>`).join("")}</div>
 ${
   gymTab === 1
     ? libraryView()
     : gymTab === 2
       ? historyView()
       : state.session
         ? workout()
         : `<p>Hoje · ${gymTotal("coins", state, day())}/30 moedas de treino</p><button class="green" onclick="planEditor()">+ Criar ficha</button>
 ${state.plans.map((p, i) => `<article><h3>${escapeText(p.title)}</h3><small>${p.days.includes(now) ? "Hoje · " : ""}${[...p.days].map((d) => weekdays[d]).join(" · ")}</small><p>${p.moves.map((e) => exName(e.id) + " · " + e.sets + " × " + e.reps + " · " + e.kg + " kg").join("<br>")}</p><div class="row"><button onclick="planEditor(${i})">Editar</button><button class="green" onclick="startGym(${i})">Treinar agora</button></div></article>`).join("")}`
 }`;
}
function libraryView() {
  return (
    `<button class="green" onclick="customEx()">+ Novo exercício</button>` +
    groups
      .map(
        (g, i) =>
          `<article><b>${g}</b><p>${exercises()
            .filter((e) => e.g === i)
            .map((e) => escapeText(e.name))
            .join(" · ")}</p></article>`,
      )
      .join("")
  );
}
function customEx() {
  dialog(
    "Novo exercício",
    `<label>Nome<input maxlength="60" id="custom" required></label><label>Grupo<select id="muscle">${groups.map((g) => "<option>" + g + "</option>").join("")}</select></label><button class="green">Adicionar</button>`,
    () => {
      const name = $("#custom").value.trim();
      if (!name) return false;
      state.custom.push({ name, g: $("#muscle").selectedIndex });
      save();
    },
  );
}
function options(id) {
  return groups
    .map(
      (g, i) =>
        `<optgroup label="${g}">${exercises()
          .map((e, j) =>
            e.g === i
              ? `<option value="${j}" ${j === id ? "selected" : ""}>${exName(j)}</option>`
              : "",
          )
          .join("")}</optgroup>`,
    )
    .join("");
}
function planEditor(i) {
  const p = state.plans[i];
  editId = i;
  draft = p ? structuredClone(p.moves) : [];
  dialog(
    "Ficha de treino",
    `<label>Nome da ficha<input required id="planTitle" maxlength="60" value="${escapeText(p?.title || "")}"></label>${picker(p?.days)}
 <div id="draft"></div><button type="button" onclick="addMove()">+ Exercício</button>
 <button class="green">Salvar ficha</button>`,
    () => {
      const title = $("#planTitle").value.trim(),
        days = readDays();
      if (!title || !days || !draft.length) return false;
      state.plans[editId ?? state.plans.length] = { title, days, moves: draft };
      save();
    },
  );
  if (!draft.length) addMove();
  else drawDraft();
}
function addMove() {
  draft.push({ id: 0, sets: 3, reps: 10, kg: 0 });
  drawDraft();
  $("#draft article:last-child").scrollIntoView({ block: "nearest" });
}
function drawDraft() {
  $("#draft").innerHTML = draft
    .map(
      (
        e,
        i,
      ) => `<article><select aria-label="Exercício" onchange="draft[${i}].id=+this.value">${options(e.id)}</select>
 <div class="row">${["sets", "reps", "kg"].map((k, j) => `<label>${["Séries", "Reps", "Kg"][j]}<input required type="number" min="${j === 2 ? 0 : 1}" max="${j ? 9999 : 30}" step="${j === 2 ? "0.01" : 1}" value="${e[k]}" oninput="draft[${i}].${k}=this.valueAsNumber"></label>`).join("")}</div>
 ${draft.length > 1 ? `<button type="button" onclick="draft.splice(${i},1);drawDraft()">Remover</button>` : ""}</article>`,
    )
    .join("");
}
function startGym(i) {
  state.session = {
    ...structuredClone(state.plans[i]),
    start: Date.now(),
    rows: [],
    rest: 0,
  };
  save();
  say("treino");
}
function currentMove(l) {
  const index = l.moves.findIndex(
    (m, i) => l.rows.filter((r) => r.index === i).length < m.sets,
  );
  return {
    index,
    move: l.moves[index],
    n: l.rows.filter((r) => r.index === index).length,
  };
}
function workout() {
  const l = state.session,
    { index, move, n } = currentMove(l);
  if (!move) return '<button onclick="cancelGym()">Encerrar sessão</button>';
  const previous = sessions().flatMap((log) => weights(move.id, log));
  return `<article><div class="row"><b>${escapeText(l.title)}</b><time id="clock">${duration(Date.now() - l.start)}</time></div>
 <p>Exercício ${index + 1} de ${l.moves.length}</p>
 <h2>${exName(move.id)}</h2>${bar((n / move.sets) * 100)}
 <p>Série ${n + 1} de ${move.sets} · ${move.reps} repetições</p>
 <p>Última carga ${previous.at(-1) ?? "—"} kg · PR ${previous.length ? Math.max(...previous) : "—"} kg</p>
 <form id="series" onsubmit="event.preventDefault();finishSet()"><label>Carga desta série (kg)<input id="kg" type="number" min="0" max="9999" step=".01" required value="${n ? l.rows.at(-1).kg : move.kg}"></label>
 <button class="green" ${l.rest > Date.now() ? "disabled" : ""}>Concluir série</button></form>
 <button id="rest" ${l.rest > Date.now() ? "" : "hidden"} onclick="skipRest()">Descansar · pular</button>
 </article><button onclick="cancelGym()">Encerrar antes</button>`;
}
function skipRest() {
  state.session.rest = 0;
  persist();
  tickGym();
}
function tickGym() {
  const l = state.session;
  if (!l) return;
  const remaining = Math.max(0, l.rest - Date.now());
  if (l.rest && remaining === 0 && restAlert !== l.rest) {
    restAlert = l.rest;
    feedback(720);
  }
  if (!$("#clock")) return;
  $("#clock").textContent = duration(Date.now() - l.start);
  $("#rest").hidden = !remaining;
  $("#rest").textContent = "Descanso " + duration(remaining + 999) + " · Pular";
  $("#series button").disabled = remaining > 0;
}

function cancelGym() {
  if (!confirm("Encerrar? As séries feitas ficam no histórico.")) return;
  const l = state.session;
  if (l.rows.length) closeGym(false);
  else state.session = null;
  save();
}
function closeGym(complete) {
  const l = state.session;
  state.logs.push({
    ...l,
    date: l.rows.at(-1).date,
    end: Date.now(),
    complete,
  });
  state.session = null;
}
function finishSet() {
  const l = state.session;
  if (!l || l.rest > Date.now() || !$("#kg").reportValidity()) return;
  const before = xpTotal(),
    { index, move, n } = currentMove(l),
    kg = $("#kg").valueAsNumber;
  const previous = sessions().flatMap((log) => weights(move.id, log));
  const pr = previous.length > 0 && kg > Math.max(...previous);
  const done = n + 1 === move.sets,
    complete = done && index === l.moves.length - 1;
  const completed = state.logs.filter((l) => l.complete);
  const current = weekly([...completed, { date: day() }]);
  const bonus =
    complete &&
    current.n >= 2 &&
    !completed.some((l) => weekId(l.date) === weekId(day()));
  const coins = Math.min(
    30 - gymTotal("coins", state, day()),
    1 + 4 * done + 8 * complete + 3 * pr + 5 * bonus,
  );
  l.rows.push({ index, kg, date: day(), pr, coins, xp: done ? 10 : 0 });
  if (complete) closeGym(true);
  else l.rest = Date.now() + 60000;
  save();
  feedback();
  say(pr ? "recorde" : "treino");
  if (done || pr) {
    react("flex");
    confetti();
  }
  toast(
    (pr ? "Novo PR! " : "") +
      (complete
        ? "Treino concluído! "
        : done
          ? "Exercício feito! "
          : "Série feita! ") +
      "+" +
      coins +
      " moedas",
  );
  levelUp(before, xpTotal());
}
function historyView() {
  const logs = state.logs,
    finished = logs.filter((l) => l.complete);
  const month = new Date();
  month.setDate(1);
  month.setMonth(month.getMonth() + monthOffset);
  const key =
    month.getFullYear() + "-" + String(month.getMonth() + 1).padStart(2, "0");
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return `<h2>Conquistas</h2><p>${
    [
      finished.length && "Primeiro treino",
      finished.length >= 10 && "10 treinos",
      weekly(finished).best >= 4 && "4 semanas seguidas",
      logs.some((l) => l.rows.some((r) => r.pr)) && "Novo PR",
    ]
      .filter(Boolean)
      .map((a) => "🏅 " + a)
      .join(" · ") || "Conclua seu primeiro treino!"
  }</p>
 <div class="row"><button aria-label="Anterior" onclick="monthOffset--;historyDate='';render()">‹</button><b>${month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</b><button aria-label="Próximo" onclick="monthOffset++;historyDate='';render()">›</button></div>
 <div class="heat calendar">${weekdays.map((d) => "<b>" + d + "</b>").join("")}${times(month.getDay(), () => "<i></i>")}${times(
   days,
   (i) => {
     const d = key + "-" + String(i + 1).padStart(2, "0");
     return `<button ${logs.some((l) => l.date === d) ? 'class="green"' : "disabled"} onclick="historyDate=historyDate==='${d}'?'':'${d}';render()">${i + 1}</button>`;
   },
 )}</div>
 <h3>Carga máxima por sessão (kg)</h3><select aria-label="Gráfico por exercício" onchange="graphId=+this.value;render()">${options(graphId)}</select>${chart()}
 ${logs
   .slice()
   .reverse()
   .filter((l) => !historyDate || l.date === historyDate)
   .map(
     (l) =>
       `<article><b>${escapeText(l.title)} · ${l.complete ? "✓" : "Parcial"}</b><p>${l.date} · ${duration(l.end - l.start)} · ${volume(l)} kg</p>${l.moves
         .map((e, i) => {
           const rows = l.rows.filter((r) => r.index === i);
           return rows.length
             ? `<p>${exName(e.id)} · ${e.reps} reps · ${rows.map((r) => r.kg + " kg" + (r.pr ? " ★" : "")).join(", ")}</p>`
             : "";
         })
         .join("")}</article>`,
   )
   .join("")}`;
}
function chart() {
  const data = state.logs
    .map((l) => weights(graphId, l))
    .filter((w) => w.length)
    .map((w) => Math.max(...w))
    .slice(-10);
  if (!data.length) return "<p>Sem séries registradas para este exercício.</p>";
  const points = data.map((v, i) => [
    23 + i * 32,
    107 - (82 * v) / Math.max(1, ...data),
  ]);
  return `<svg class="chart" viewBox="0 0 340 120" role="img" aria-label="Cargas ${data.join(", ")} kg"><polyline points="${points.join(" ")}" stroke="#448368" stroke-width="3" fill="none"/>${points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="#559678"/><text text-anchor="middle" x="${x}" y="${y - 10}" font-size="11">${data[i]}</text>`).join("")}</svg>`;
}
function gymScene() {
  return `<rect width="500" height="360" fill="#dccfec"/><rect y="232" width="500" height="128" fill="#ad95be"/>
 <rect x="105" y="44" width="278" height="190" rx="20" fill="#c4eef1" stroke="#fff" stroke-width="8"/>
 <path stroke="#fff7" stroke-width="18" d="M230 55L128 198M295 55L181 213"/>
 <path stroke="#fff69d" stroke-width="8" d="M0 20H500"/>
 <text x="22" y="56" fill="#684580" font-weight="bold" font-size="20">Força!</text><text x="390" y="56" fill="#684580" font-size="18">Um por vez</text>
 <path fill="none" stroke="#64547a" stroke-width="10" d="M13 249V122H93V249M13 179H93M13 225H93M350 247H465M441 247L470 125H411"/>
 ${times(3, (i) => `<g transform="translate(13 ${97 + i * 51})"><path stroke="#856592" stroke-width="9" d="M13 7H67"/><path stroke="#887bd3" stroke-linecap="round" stroke-width="22" d="M14 -3V15M65 -3V15"/></g>`)}
 <rect x="353" y="229" width="136" height="17" rx="8" fill="#374965"/><rect x="405" y="101" width="78" height="37" rx="10" fill="#466777"/><path stroke="#a8ffc6" stroke-width="5" d="M412 119H431L439 108L448 130L456 119H476"/>
 <path stroke="#554a69" stroke-width="10" d="M28 294V330M125 294V330"/><rect x="3" y="274" width="146" height="25" rx="12" fill="#fb8f89"/>`;
}
function gymArt() {
  return (
    sweat +
    `<path fill="#fa7389" d="M66 79Q150 56 234 79L244 99Q150 77 56 99Z"/>
 ${mirror(() => '<path stroke="#74473b" stroke-width="5" stroke-linecap="round" d="M85 96L110 106"/><circle cx="76" cy="159" r="17" fill="#ffb2a5"/>')}
 <g class="lift"><ellipse cx="221" cy="201" rx="32" ry="15" fill="url(#fur)"/>${goods.find((g) => g.name === "Haltere fofo").art}</g>
 <g class="secondArm"><ellipse cx="67" cy="201" rx="32" ry="15" fill="url(#fur)"/></g>`
  );
}
function gymPose() {
  const id = state.session ? currentMove(state.session).move?.id : 0;
  return id === 19 ? "jack" : exercises()[id]?.g === 2 ? "squat" : "curl";
}
