const schema = 7;
const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const every = "0123456";
const validDays = (d) =>
  typeof d === "string" &&
  /^[0-6]{1,7}$/.test(d) &&
  [...new Set(d)].sort().join("") === d;
const plan = (h, d) => h.plans.findLast((p) => p.from <= d) || h.plans[0];
function scheduled(h, d) {
  return (
    h.start <= d &&
    (!h.end || h.end > d) &&
    plan(h, d).days.includes(date(d).getDay())
  );
}
function migrate(s) {
  if (s.love && (!Number.isInteger(s.love.n) || s.love.n < 0 || s.love.n > 5))
    throw Error();
  if (typeof (s.user ?? "") !== "string") throw Error();
  initWeather(s);
  if (!places.concat("Automático", roomName).includes(s.place))
    s.place = "Praia";
  if (s.schemaVersion === undefined) {
    s.schemaVersion = 2;
    s.routines = [];
    for (const h of s.habits) h.plans = [{ from: h.start, days: every, r: -1 }];
  }
  if (
    !Number.isInteger(s.schemaVersion) ||
    s.schemaVersion < 2 ||
    s.schemaVersion > schema ||
    !Array.isArray(s.routines) ||
    !s.routines.every(
      (r) =>
        typeof r.name === "string" &&
        r.name.length <= 40 &&
        /^#[0-9a-f]{6}$/i.test(r.color),
    ) ||
    !s.habits.every(
      (h) =>
        Array.isArray(h.plans) &&
        h.plans.length &&
        h.plans.every(
          (p, i) =>
            validDays(p.days) &&
            Number.isInteger(p.r) &&
            p.r >= -1 &&
            p.r < s.routines.length &&
            (i
              ? p.from > h.plans[i - 1].from &&
                p.from <= day(1) &&
                Number.isFinite(+date(p.from))
              : p.from === h.start),
        ) &&
        h.done.every((d) => scheduled(h, d)),
    )
  )
    throw Error();
  if (s.schemaVersion >= 4 && ![s.plans, s.custom, s.logs].every(Array.isArray))
    throw Error();
  initGym(s);
  roomInit(s);
  waterInit(s);
  seasonInit(s);
  initShop(s);
  s.schemaVersion = schema;
  return s;
}
function picker(days = every) {
  return `<div class="pick">${weekdays.map((w, i) => `<button type="button" aria-label="${w}" aria-pressed="${days.includes(i)}" onclick="this.ariaPressed=this.ariaPressed!=='true'">${w[0]}</button>`).join("")}</div>
 <div class="shortcuts">${[every, "12345", "06"].map((d, i) => `<button type="button" onclick="chooseDays('${d}')">${["Todos os dias", "Dias úteis", "Fim de semana"][i]}</button>`).join("")}</div>`;
}
const chooseDays = (d) =>
  document
    .querySelectorAll(".pick button")
    .forEach((b, i) => (b.ariaPressed = d.includes(i)));
function readDays() {
  const days = Array.from(document.querySelectorAll(".pick button"), (b, i) =>
    b.ariaPressed === "true" ? i : "",
  ).join("");
  if (!days) alert("Escolha pelo menos um dia.");
  return days;
}
function routine(i) {
  const r = state.routines[i];
  dialog(
    "Rotina",
    `<label>Emoji<input id="emoji" maxlength="6" value="${r ? escapeText(r.name.split(" ")[0]) : "🌱"}"></label>
 <label>Nome<input required maxlength="30" id="routine" value="${r ? escapeText(r.name.split(" ").slice(1).join(" ")) : ""}"></label>
 <label>Cor<input type="color" id="color" value="${r?.color || "#78bb95"}"></label><button class="green">Salvar rotina</button>`,
    () => {
      if (!$("#routine").value.trim()) return false;
      state.routines[i ?? state.routines.length] = {
        name:
          ($("#emoji").value.trim() || "🌱") + " " + $("#routine").value.trim(),
        color: $("#color").value,
      };
      save();
    },
  );
}
function grouped(list, card) {
  return [...state.routines, null]
    .map((r, j) => {
      const group = list.filter((h) => plan(h, selected).r === (r ? j : -1));
      if (!group.length) return "";
      return (
        (r
          ? `<h3>${escapeText(r.name)}</h3><div style="--tone:${r.color}">${bar((group.filter((h) => h.done.includes(selected)).length / group.length) * 100)}</div>`
          : state.routines.length
            ? "<h3>Avulsos</h3>"
            : "") + group.map(card).join("")
      );
    })
    .join("");
}
function agenda() {
  const dates = weekdays.map((_, i) => day(i - date(day()).getDay()));
  return `<h1>Hábitos</h1><div class="row"><button class="green" onclick="editor()">+ Hábito</button><button onclick="routine()">+ Rotina</button></div>
 ${state.routines.map((r, i) => `<button style="border-left:6px solid ${r.color}" onclick="routine(${i})">${escapeText(r.name)} ✎</button>`).join("")}
 <h2>Esta semana</h2><p>● Agendado　✓ Feito　· Livre</p>
 <div class="grid"><b>Hábito</b>${weekdays.map((w) => "<b>" + w[0] + "</b>").join("")}
 ${state.habits.map((h, i) => (h.end && h.end <= day() ? "" : `<button onclick="editor(${i})">${escapeText(h.title)}</button>` + dates.map((d) => `<span title="${d}">${h.done.includes(d) ? "✓" : scheduled(h, d) ? "●" : "·"}</span>`).join(""))).join("")}</div>`;
}
function heat() {
  return (
    '<h2>Últimos 28 dias</h2><p>Quanto mais verde, mais hábitos feitos. Cinza indica folga.</p><div class="heat">' +
    Array.from({ length: 28 }, (_, i) => {
      const d = day(i - 27),
        n = active(d).length,
        f = finished(d);
      return `<span title="${d} · ${f}/${n}" style="background:${n ? "hsl(140 48% " + (95 - (35 * f) / n) + "%)" : "#ebeae4"}">${d.slice(-2)}</span>`;
    }).join("") +
    "</div>"
  );
}
