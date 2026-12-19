// Estatísticas derivadas do histórico. Hoje só conta se já foi concluído,
// para o dia em andamento não derrubar as taxas.
function tally(habits, d) {
  let due = 0,
    done = 0;
  for (const h of habits) {
    if (!scheduled(h, d)) continue;
    const ok = h.done.includes(d);
    if (d === day() && !ok) continue;
    due++;
    if (ok) done++;
  }
  return [done, due];
}
function rate(habits, from, to = 0) {
  let done = 0,
    due = 0;
  for (let i = from; i <= to; i++) {
    const [a, b] = tally(habits, day(i));
    done += a;
    due += b;
  }
  return { done, due, pct: due ? Math.round((100 * done) / due) : null };
}
function bestStreak(h) {
  const completed = new Set(h.done);
  let best = 0,
    run = 0;
  const span = Math.min(
    730,
    Math.round((date(day()) - date(h.start)) / 864e5),
  );
  for (let i = span; i >= 0; i--) {
    const d = day(-i);
    if (!scheduled(h, d)) continue;
    if (completed.has(d)) best = Math.max(best, ++run);
    else if (d !== day()) run = 0;
  }
  return best;
}
const level = (done, due) =>
  !due ? "off" : "l" + Math.min(4, Math.ceil((4 * done) / due));
const pctText = (v) => (v === null ? "—" : v + "%");
function statTile(value, label, extra = "") {
  return `<div class="tile"><b>${value}</b><span>${label}</span>${extra ? `<small>${extra}</small>` : ""}</div>`;
}
function weekBars() {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = day(i - 6),
      n = active(d).length,
      f = finished(d);
    return { d, n, f, v: n ? f / n : 0 };
  });
  return `<article class="panelCard"><div class="row"><h2>Últimos 7 dias</h2><small>${days.reduce((a, x) => a + x.f, 0)} feitos</small></div>
 <svg class="chart bars" role="img" aria-label="Conclusões por dia: ${days.map((x) => `${weekdays[date(x.d).getDay()]} ${x.f} de ${x.n}`).join(", ")}" viewBox="0 0 350 160">
 <path class="base" d="M8 126H342"/>
 ${days
   .map((x, i) => {
     const h = Math.max(x.n ? 4 : 0, 100 * x.v),
       cx = 25 + i * 50;
     return `<g style="--i:${i}"><title>${date(x.d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric" })}: ${x.f} de ${x.n}</title>
 <rect class="track" x="${cx - 14}" y="26" width="28" height="100" rx="6"/>
 <rect class="fill${x.d === day() ? " now" : ""}" x="${cx - 14}" y="${126 - h}" width="28" height="${h}" rx="6"/>
 <text class="value" x="${cx}" y="${120 - h}" text-anchor="middle">${x.n ? Math.round(100 * x.v) + "%" : ""}</text>
 <text class="axis" x="${cx}" y="148" text-anchor="middle">${x.d === day() ? "Hoje" : weekdays[date(x.d).getDay()]}</text></g>`;
   })
   .join("")}</svg></article>`;
}
function calendar(weeks = 12) {
  const start = -date(day()).getDay() - 7 * (weeks - 1);
  let cells = "";
  for (let w = 0; w < weeks; w++)
    for (let k = 0; k < 7; k++) {
      const off = start + w * 7 + k;
      if (off > 0) {
        cells += '<span class="future"></span>';
        continue;
      }
      const d = day(off),
        [f, n] = tally(state.habits, d);
      cells += `<span class="${level(f, n)}${d === day() ? " today" : ""}" style="grid-area:${k + 1}/${w + 2}" title="${date(d).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} · ${n ? f + "/" + n : "livre"}"></span>`;
    }
  const months = Array.from({ length: weeks }, (_, w) => {
    const d = date(day(start + w * 7));
    return d.getDate() <= 7
      ? `<i style="grid-column:${w + 2}">${d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</i>`
      : "";
  }).join("");
  return `<article class="panelCard"><div class="row"><h2>Calendário</h2><small>${weeks} semanas</small></div>
 <div class="cal" role="img" aria-label="Mapa de conclusões das últimas ${weeks} semanas">${["D", "", "T", "", "Q", "", "S"].map((t, k) => `<em style="grid-area:${k + 1}/1">${t}</em>`).join("")}${cells}</div>
 <div class="months">${months}</div>
 <div class="legend"><small>Menos</small>${["l0", "l1", "l2", "l3", "l4"].map((c) => `<span class="${c}"></span>`).join("")}<small>Mais</small><span class="off"></span><small>Livre</small></div></article>`;
}
function weekdayChart() {
  const done = Array(7).fill(0),
    due = Array(7).fill(0);
  for (let i = -83; i <= 0; i++) {
    const d = day(i),
      [a, b] = tally(state.habits, d),
      k = date(d).getDay();
    done[k] += a;
    due[k] += b;
  }
  const pct = due.map((n, k) => (n ? Math.round((100 * done[k]) / n) : null));
  const valid = pct.filter((v) => v !== null);
  const best = valid.length ? pct.indexOf(Math.max(...valid)) : -1,
    worst = valid.length ? pct.indexOf(Math.min(...valid)) : -1;
  return `<article class="panelCard"><div class="row"><h2>Por dia da semana</h2><small>12 semanas</small></div>
 ${best >= 0 && best !== worst ? `<p>Seu melhor dia é <b>${weekdays[best]}</b>. ${weekdays[worst]} pede mais carinho.</p>` : ""}
 <div class="hbars">${weekdays
   .map(
     (w, k) =>
       `<div class="row${k === best && best !== worst ? " best" : ""}" title="${w}: ${done[k]} de ${due[k]}"><span>${w}</span>${bar(pct[k] || 0)}<b>${pctText(pct[k])}</b></div>`,
   )
   .join("")}</div></article>`;
}
function monthChart() {
  const now = date(day()),
    list = [];
  for (let m = 5; m >= 0; m--) {
    const first = new Date(now.getFullYear(), now.getMonth() - m, 1, 12),
      last = new Date(now.getFullYear(), now.getMonth() - m + 1, 0, 12);
    const from = Math.round((first - now) / 864e5),
      to = Math.min(0, Math.round((last - now) / 864e5));
    list.push({
      label: first.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
      ...rate(state.habits, from, to),
    });
  }
  return `<article class="panelCard"><div class="row"><h2>Meses</h2><small>taxa de conclusão</small></div>
 <svg class="chart bars months6" role="img" aria-label="Taxa por mês: ${list.map((m) => m.label + " " + pctText(m.pct)).join(", ")}" viewBox="0 0 350 160"><path class="base" d="M8 126H342"/>
 ${list
   .map((m, i) => {
     const h = m.pct === null ? 0 : Math.max(4, m.pct),
       cx = 30 + i * 58;
     return `<g style="--i:${i}"><title>${m.label}: ${m.done} de ${m.due}</title><rect class="track" x="${cx - 17}" y="26" width="34" height="100" rx="6"/><rect class="fill${i === 5 ? " now" : ""}" x="${cx - 17}" y="${126 - h}" width="34" height="${h}" rx="6"/>
 <text class="value" x="${cx}" y="${120 - h}" text-anchor="middle">${pctText(m.pct)}</text><text class="axis" x="${cx}" y="148" text-anchor="middle">${m.label}</text></g>`;
   })
   .join("")}</svg></article>`;
}
function habitCards() {
  const list = state.habits.filter((h) => !h.end || h.end > day());
  if (!list.length) return "";
  return `<h2 class="section">Cada hábito</h2>${list
    .map((h) => {
      const r = rate([h], -29),
        s = streak(h),
        best = bestStreak(h);
      const dots = Array.from({ length: 14 }, (_, i) => {
        const d = day(i - 13),
          due = scheduled(h, d),
          ok = h.done.includes(d);
        return `<span class="${ok ? "ok" : due && d !== day() ? "miss" : due ? "wait" : "free"}" title="${date(d).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} · ${ok ? "feito" : due ? (d === day() ? "pendente" : "não feito") : "livre"}"></span>`;
      }).join("");
      return `<article class="habitStat"><div class="row"><i class="${h.type}">${icon(h.type)}</i><span class="name">${escapeText(h.title)}<small>${s ? s + " 🔥 seguidos" : "Sem sequência ativa"} · recorde ${best}</small></span><b class="pct">${pctText(r.pct)}</b></div>
 <div class="${h.type} rateBar">${bar(r.pct || 0)}</div><div class="dots" aria-label="Últimos 14 dias">${dots}</div></article>`;
    })
    .join("")}`;
}
function progress() {
  const month = rate(state.habits, -29),
    prev = rate(state.habits, -59, -30),
    live = state.habits.filter((h) => !h.end || h.end > day());
  const current = Math.max(0, ...live.map(streak)),
    record = Math.max(0, ...state.habits.map(bestStreak));
  const delta =
    month.pct !== null && prev.pct !== null ? month.pct - prev.pct : null;
  return `<h1>Stats</h1><p>${total()} conclusões · ${xpTotal()} XP · nível ${1 + Math.floor(xpTotal() / 100)}</p>
 <div class="tiles">
 ${statTile(pctText(month.pct), "Últimos 30 dias", delta === null ? "" : `${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)} pts vs. 30 dias antes`)}
 ${statTile(current + " 🔥", "Sequência atual", current ? "dias seguidos" : "marque um hábito hoje")}
 ${statTile(record, "Recorde", "maior sequência")}
 ${statTile(month.done, "Feitos no mês", `de ${month.due} agendados`)}
 </div>
 ${weekBars()}${calendar()}${habitCards()}${weekdayChart()}${monthChart()}${waterStats()}
 <article class="panelCard"><h2>Conquistas de temporada</h2><p>${state.events.map((i) => "🏅 " + seasons[i][0]).join(" · ") || "Visite durante uma festa para ganhar uma medalha!"}</p></article>
 <p>Seu cervinho evolui com 200, 400 e 600 XP.</p>`;
}
