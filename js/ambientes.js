const places = ["Praia", "Montanha", "Cidade", "Boteco da Tia", "Jardim"];
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
function currentPlace() {
  const n = Math.floor(
    Date.UTC(
      ...[day().slice(0, 4), Number(day().slice(5, 7)) - 1, day().slice(-2)],
    ) / 86400000,
  );
  return state.place === "Automático" ? places[n % places.length] : state.place;
}
const placeSelect = () =>
  `<label>Cenário<select id="place">${["Automático", roomName, ...places].map((p) => `<option value="${p}" ${p === state.place ? "selected" : ""}>${p === "Automático" ? "Cenário do dia" : p}</option>`).join("")}</select></label>`;
function landscape(place) {
  switch (place) {
    case "Praia":
      return `<path fill="#69cfd5" d="M0 168H500V360H0Z"/><g class="wave" fill="none" stroke="#dbffff" stroke-width="5">${times(4, (i) => `<path d="M-30 ${184 + i * 21} q23 9 46 0${"t46 0".repeat(12)}"/>`)}</g>
 <path fill="#ffe3ac" d="M0 220Q123 269 500 217V360H0"/>
 <path stroke="#b97348" stroke-width="18" fill="none" d="M20 267Q77 186 60 109"/>
 <path fill="#54ad78" d="M60 109Q14 56 -26 130Q22 107 60 109Q-1 108 7 173Q27 140 60 109Q74 151 114 159Q116 132 60 109Q95 89 146 117Q117 54 60 109Q44 49 0 59Z"/>
 <path stroke="#ae7254" stroke-width="8" d="M450 267L412 121"/><path fill="#ff8475" d="M338 188Q379 55 501 148Z"/><path fill="#fff1dc" d="M383 177Q375 145 407 123L460 158Z"/>
 ${flower(42, 305, 1.4, "#ff9686")}${flower(404, 330, 1.2)}<path fill="#f7c889" d="M85 317l7 -14 6 14 16 3 -12 9 3 16 -14 -10 -12 9 3 -16 -14 -10Z"/>`;
    case "Montanha":
      return `<path fill="#94aacb" d="M0 195L103 54L280 231L389 73L500 192V330H0"/><path fill="#fff" d="M53 123L103 54L169 120L112 100L88 126L80 107ZM352 125L389 73L451 139L392 111Z"/><ellipse class="wave" cx="251" cy="188" rx="300" ry="30" fill="#ffffff66"/><path fill="#b8dfb7" d="M0 236Q250 180 500 229V360H0"/>${times(6, (i) => `<g transform="translate(${[10, 58, 100, 393, 440, 485][i]} ${130 + (i % 3) * 31})"><rect y="70" width="10" height="60" fill="#a16e53"/><path fill="${i % 2 ? "#498e79" : "#6bb292"}" d="M0 0L-38 67H-20L-46 107H46L21 67H38Z"/></g>`)}`;
    case "Cidade":
      return times(
        8,
        (i) =>
          `<g transform="translate(${i * 65} ${80 + ((i * 43) % 88)})"><rect width="64" height="200" rx="6" fill="${["#96b4cd", "#bfadd2", "#eca89d"][i % 3]}"/>${times(12, (j) => `<rect class="lamp" x="${10 + (j % 3) * 17}" y="${13 + Math.floor(j / 3) * 30}" width="10" height="17" rx="3"/>`)}</g>`,
      );
    case "Boteco da Tia":
      return `<path fill="#e6aa72" d="M0 68H500V360H0"/><rect x="12" y="105" width="119" height="102" rx="5" fill="#386358" stroke="#af6848" stroke-width="7"/><text x="25" y="137" fill="white" font-size="20">Da Tia ♡<tspan x="26" dy="25">Suco</tspan><tspan x="26" dy="23">Café</tspan></text>
 <g transform="translate(444 165)"><circle cy="-64" r="20" fill="#643e41"/><ellipse rx="52" ry="59" fill="#633f39"/><rect x="-44" y="32" width="88" height="80" rx="34" fill="#77bdad"/><circle r="42" fill="#d98e64"/><path fill="#633f39" d="M-46 -6Q-33 -85 36 -33Q17 -4 -46 -6"/><path stroke="#633f39" stroke-width="5" fill="none" d="M-26 5q7 -10 14 0M12 5q7 -10 14 0M-11 17q11 14 22 0"/>${flower(32, -31, 1.5)}</g>
 <path fill="#c1845b" d="M0 239H500V360H0"/><path stroke="#9e6147" stroke-width="4" d="M0 240H500M0 287H500M0 341H500"/>
 <rect x="20" y="216" width="48" height="42" rx="14" fill="white"/><ellipse cx="44" cy="218" rx="24" ry="6" fill="#69433b"/><path fill="#ffb733" d="M83 207H118L114 260H87Z"/><path stroke="#c95469" stroke-width="5" d="M92 227L107 193H118"/>
 <ellipse cx="446" cy="270" rx="51" ry="12" fill="#fff"/>${times(3, (i) => `<circle cx="${420 + i * 23}" cy="256" r="14" fill="#f6b854"/>`)}
 <path stroke="#73523e" fill="none" stroke-width="4" d="M0 41Q250 128 500 41"/>${times(11, (i) => `<circle class="lamp" cx="${i * 50}" cy="${50 + 1.74 * i * (10 - i)}" r="10"/>`)}`;
    default:
      return meadow.slice(meadow.indexOf('<path fill="#abd'), -6);
  }
}
function scene(hour) {
  const el = $("#scene"),
    place = tab === 4 ? "Academia" : indoors() ? roomName : currentPlace();
  const night = hour < 6 || hour >= 19;
  el.dataset.time = night ? "night" : hour >= 17 ? "sunset" : "day";
  el.style.setProperty("--sky", worn(5)?.color || "#ace8f4");
  const bg = $("#back");
  const effects = skyEffects(night);
  if (indoors()) el.classList.remove("rain");
  if (tab === 4) {
    $("#weather").hidden = true;
    el.classList.remove("rain");
  }
  const stamp =
    place +
    el.dataset.time +
    weatherKind() +
    state.room.theme +
    chosen(6) +
    eventsToday().join(",");
  if (bg.dataset.key === stamp) return;
  bg.dataset.key = stamp;
  bg.innerHTML = `<svg class="land" viewBox="0 0 500 360" preserveAspectRatio="xMidYMid meet">
 <g class="sky">${night ? times(26, (i) => `<circle fill="white" cx="${(i * 157) % 500}" cy="${(i * 37) % 160}" r="2"/>`) : ""}
 <circle cx="425" cy="58" r="31" fill="${night ? "#fffbde" : "#fff490"}"/>
 <path class="cloud" fill="#ffffffac" d="M0 70Q5 46 27 52Q52 10 76 51Q102 45 117 70Z"/></g>
 <g class="mid">${tab === 4 ? gymScene() : indoors() ? interior(night, effects) : landscape(place)}</g>
 <g class="front">${place === "Cidade" ? `<path fill="#797e93" d="M0 235H500V360H0"/><path stroke="#fff7cb" stroke-dasharray="42 17" stroke-width="6" d="M0 333H500"/>${[48, 452].map((x) => `<path stroke="#435569" stroke-width="8" d="M${x} 263V141"/><circle class="lamp" cx="${x}" cy="140" r="19"/>`).join("")}` : '<ellipse cx="249" cy="344" rx="188" ry="9" fill="#fff3"/>'}</g>${tab === 4 || indoors() ? "" : effects}${tab === 4 ? "" : eventDecor()}</svg>`;
}
