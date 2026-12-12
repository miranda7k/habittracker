// Uma entrada por dia. O prêmio fica registrado mesmo ao desfazer o último copo.
const waterDefaults = () => ({
  goal: 2000,
  size: 200,
  interval: 60,
  from: "08:00",
  until: "22:00",
  enabled: false,
  notify: false,
  days: {},
  reminded: 0,
});
const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(-2));
function waterInit(s) {
  if (s.schemaVersion < 6) s.water = waterDefaults();
  const w = s.water;
  const between = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const clock = (t) =>
    typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  if (
    !between(w.goal, 100, 15000) ||
    !between(w.size, 10, 3000) ||
    !between(w.interval, 30, 180) ||
    !clock(w.from) ||
    !clock(w.until) ||
    w.from >= w.until ||
    typeof w.enabled !== "boolean" ||
    typeof w.notify !== "boolean" ||
    !Number.isFinite(w.reminded) ||
    !w.days ||
    Array.isArray(w.days) ||
    typeof w.days !== "object" ||
    !Object.entries(w.days).every(
      ([d, v]) =>
        /^\d{4}-\d\d-\d\d$/.test(d) &&
        date(d).getDate() === +d.slice(-2) &&
        typeof v.reward === "boolean" &&
        Array.isArray(v.cups) &&
        v.cups.every(
          (c) => between(c.ml, 10, 3000) && between(c.at, 1, 8640000000000000),
        ),
    )
  )
    throw Error("Hidratação inválida");
}
const hydrationCount = (s) =>
  Object.values(s.water.days).filter((v) => v.reward).length;
const cups = (d = day()) => state.water.days[d]?.cups || [];
const volumeWater = (d = day()) => cups(d).reduce((sum, c) => sum + c.ml, 0);
const hydrated = () => volumeWater() >= state.water.goal;
const waterTime = (at) =>
  new Date(at).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
function waterCard() {
  const w = state.water,
    ml = volumeWater(),
    ratio = Math.min(1, ml / w.goal);
  return `<article class="waterCard"><div class="row">
 <svg viewBox="0 0 66 78" aria-hidden="true"><defs><clipPath id="glass"><path d="M5 5H61L54 72H12Z"/></clipPath></defs>
 <g clip-path="url(#glass)"><rect width="66" height="78" fill="#edfaff"/><path class="wave" d="M-18 ${73 - ratio * 66}q19 -5 42 0t42 0t42 0V84H-18Z" fill="#85d8f5"/></g>
 <path stroke="#65add2" stroke-width="4" d="M5 5H61L54 72H12Z"/><path stroke="#386986" stroke-width="4" d="M22 40v3M44 40v3M28 47q5 6 10 0"/></svg>
 <div><b>Água · ${ml} ml</b><small>Meta de ${w.goal} ml</small><small id="nextWater"></small></div>
 <button class="green" aria-label="Adicionar copo de ${w.size} ml" onclick="drink()">+ ${w.size} ml</button></div>
 <div class="row"><details><summary>${cups().length} copos hoje</summary>${cups()
   .map((c) => `<small>${waterTime(c.at)} · ${c.ml} ml</small>`)
   .join("")}</details>
 <button onclick="drink(true)" ${cups().length ? "" : "disabled"}>Desfazer</button></div></article>`;
}
function drink(undo = false) {
  if (today !== day()) {
    refresh();
    return;
  }
  const d = day(),
    w = state.water,
    entry = (w.days[d] ??= { cups: [], reward: false });
  const before = xpTotal(),
    was = hydrated();
  if (undo) entry.cups.pop();
  else entry.cups.push({ at: Date.now(), ml: w.size });
  const crossed = !undo && hydrated() && (!was || !entry.reward);
  const reward = crossed && !entry.reward;
  if (reward) entry.reward = true;
  if (crossed) {
    const h = active(d).find((h) => /água|\bagua\b|hidrat/i.test(h.title));
    if (h && !h.done.includes(d)) toggle(state.habits.indexOf(h), true);
  }
  save();
  if (crossed) {
    say("hidratado");
    react("jump");
    confetti();
    toast(reward ? "Meta de água! +10 moedas · +10 XP" : "Meta de água!");
    levelUp(before, xpTotal());
  }
}
function waterSettings() {
  const w = state.water;
  return `<details><summary>Água e lembretes</summary>
 <label>Meta diária (ml)<input id="goal" type="number" min="100" max="15000" required value="${w.goal}"></label>
 <label>Copo (ml)<input id="size" type="number" min="10" max="3000" required value="${w.size}"></label>
 <div class="tabs">${[200, 300, 500].map((n) => `<button type="button" onclick="$('#size').value=${n}">${n} ml</button>`).join("")}</div>
 <label><input type="checkbox" id="waterOn" ${w.enabled ? "checked" : ""}> Lembrar de beber</label>
 <label>Intervalo em minutos<input id="interval" type="number" min="30" max="180" value="${w.interval}" required></label>
 <div class="row"><label>Início<input id="from" type="time" value="${w.from}" required></label><label>Fim<input id="until" type="time" value="${w.until}" required></label></div>
 <p>O primeiro aviso vem um intervalo após o início. Os lembretes pausam fora da janela ou ao atingir a meta. No iPhone, o PWA pode parar em segundo plano. Ao voltar, aviso se um horário passou. Sem servidor de push, não há entrega garantida com o app fechado.</p>
 ${"Notification" in window && "serviceWorker" in navigator && location.protocol !== "file:" ? `<label><input id="notify" type="checkbox" ${w.notify ? "checked" : ""} onchange="askNotifications(this)"> Notificação local com o app ativo</label>` : "<small>Este navegador permite apenas avisos no app.</small>"}
 <small>Ao concluir a meta, o primeiro hábito de água agendado é marcado. Desfazer ajusta o volume, mantendo a conquista e as moedas.</small></details>`;
}
async function askNotifications(box) {
  if (!box.checked) return;
  try {
    box.checked = (await Notification.requestPermission()) === "granted";
  } catch {
    box.checked = false;
  }
  if (!box.checked)
    alert(
      "Notificações indisponíveis. Os avisos no app continuam funcionando.",
    );
}
function applyWater() {
  if (
    $("#from").value >= $("#until").value ||
    mins($("#until").value) - mins($("#from").value) <= +$("#interval").value
  ) {
    alert("O período deve ser maior que o intervalo de lembrete.");
    return false;
  }
  const w = state.water;
  for (const k of ["goal", "size", "interval"]) w[k] = +$("#" + k).value;
  for (const k of ["from", "until"]) w[k] = $("#" + k).value;
  w.enabled = $("#waterOn").checked;
  w.notify = !!$("#notify")?.checked && Notification.permission === "granted";
  return true;
}
function nextDrink(now) {
  const w = state.water;
  const start = new Date(now),
    end = new Date(now);
  start.setHours(0, mins(w.from), 0, 0);
  end.setHours(0, mins(w.until), 0, 0);
  const last = Math.max(+start, cups().at(-1)?.at || 0, w.reminded);
  const due = last + w.interval * 60000;
  if (due >= end || now >= end) {
    start.setDate(start.getDate() + 1);
    return +start + w.interval * 60000;
  }
  return due;
}
function waterTick() {
  const w = state.water,
    node = $("#nextWater"),
    now = Date.now();
  const due = nextDrink(now),
    delta = due - now;
  const on = w.enabled && !hydrated();
  const d = new Date(now),
    minute = d.getHours() * 60 + d.getMinutes();
  const awake = minute >= mins(w.from) && minute < mins(w.until);
  if (!awake) $("#pet").dataset.thirst = "";
  if (node)
    node.textContent = hydrated()
      ? "Meta atingida ♡"
      : !on
        ? "Lembretes desligados"
        : delta > 0
          ? "Próximo em " + duration(delta)
          : "Hora da água!";
  if (!awake || !on || delta > 0 || document.hidden || $("dialog").open) return;
  w.reminded = now;
  persist();
  const msg = delta < -60000 ? "Que tal um gole agora?" : "Hora de beber água!";
  say("água");
  feedback(640);
  toast(msg);
  $("#pet").dataset.thirst = "yes";
  if (
    w.notify &&
    window.Notification?.permission === "granted" &&
    navigator.serviceWorker?.controller
  ) {
    navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification("morHabit", {
          body: msg,
          tag: "agua",
          icon: "./icons/192.png",
        }),
      )
      .catch(() => toast("Lembrete disponível apenas no app"));
  }
}
function waterArt() {
  const wet = hydrated();
  const pet = $("#pet");
  pet.dataset.thirst =
    state.water.enabled &&
    !wet &&
    state.water.reminded > new Date(day() + "T00:00").getTime() &&
    state.water.reminded > (cups().at(-1)?.at || 0)
      ? "yes"
      : "";
  if (!wet || tab === 4) return "";
  return `<g transform="translate(39 165) rotate(-12 20 34)"><rect x="11" width="21" height="13" rx="4" fill="#487e9f"/><rect x="4" y="10" width="35" height="56" rx="13" fill="#9de2ff" stroke="#fff" stroke-width="3"/><path stroke="#346680" stroke-linecap="round" stroke-width="3" fill="none" d="M13 33v2M29 33v2M17 40q5 5 9 0"/></g><path fill="#fa8c97" d="M149 221q-22 -17 -9 -20q6 -1 9 5q5 -9 11 -5q11 6 -11 20"/>`;
}
function waterStats() {
  const values = Array.from({ length: 7 }, (_, i) => volumeWater(day(i - 6)));
  const avg = Math.round(values.reduce((a, b) => a + b, 0) / 7),
    max = Math.max(state.water.goal, ...values);
  return `<article><h2>Água · 7 dias</h2><p>Média diária de ${avg} ml</p><svg role="img" aria-label="Volumes em ml ${values.join(", ")}" viewBox="0 0 350 150" class="chart">${values.map((n, i) => `<g transform="translate(${i * 50 + 25},120)"><rect x="-13" y="${(-95 * n) / max}" width="26" height="${(95 * n) / max}" rx="7" fill="#70c5e8"/><g font-size="13" text-anchor="middle" fill="#255264"><text y="${(-95 * n) / max - 6}">${n}</text><text y="20">${weekdays[date(day(i - 6)).getDay()]}</text></g></g>`).join("")}</svg></article>`;
}
Object.assign(lines, {
  água: "Hora de beber água!|Que tal um golinho?",
  hidratado: "Barriguinha feliz!|Meta de água batida!",
});
