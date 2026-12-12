// Apenas uma casa decimal sai do aparelho. A busca por cidade não usa GPS.
const saoPaulo = { city: "São Paulo", lat: -23.5, lon: -46.6 };
function initWeather(s) {
  s.location ??= { ...saoPaulo };
  const { city, lat, lon } = s.location;
  if (
    typeof city !== "string" ||
    !Number.isFinite(lat) ||
    Math.abs(lat) > 90 ||
    !Number.isFinite(lon) ||
    Math.abs(lon) > 180
  )
    throw Error();
  s.location = locationData(city, lat, lon);
  if (!validWeather(s.weather)) s.weather = null;
}
const locationData = (city, a, b) => ({
  city,
  lat: +a.toFixed(1),
  lon: +b.toFixed(1),
});
const validWeather = (w) =>
  w &&
  Number.isFinite(w.at) &&
  Number.isFinite(w.temp) &&
  Number.isInteger(w.code) &&
  [0, 1].includes(w.sun);
let weatherTask;
async function updateWeather() {
  const target = state.location;
  if (
    document.hidden ||
    state.noWeather ||
    weatherTask === target ||
    !navigator.onLine ||
    Date.now() - state.weather?.at < 1800000
  )
    return;
  weatherTask = target;
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${target.lat}&longitude=${target.lon}&current=temperature_2m,weather_code,is_day`,
      { signal: AbortSignal.timeout(8500) },
    );
    const { current } = await res.json();
    const data = {
      at: Date.now(),
      code: current.weather_code,
      temp: current.temperature_2m,
      sun: current.is_day,
    };
    if (target !== state.location || state.noWeather || !validWeather(data))
      return;
    state.weather = data;
    persist();
    scene(new Date().getHours());
    if (!touching && !$("#naming") && !$("dialog").open) profile();
  } catch {
    $("#weather").title = "Sem conexão com o clima. Mantendo o último boletim.";
  } finally {
    if (weatherTask === target) weatherTask = null;
  }
}
function weatherKind() {
  const w = state.weather;
  if (!w || state.noWeather) return "";
  return w.code >= 95
    ? "Trovoada"
    : w.code >= 51
      ? "Chuva"
      : w.code >= 45
        ? "Névoa"
        : w.code >= 2
          ? "Nuvens"
          : "Sol";
}
const wet = () => ["Chuva", "Trovoada"].includes(weatherKind());
function skyEffects(night) {
  const kind = weatherKind(),
    w = state.weather;
  const symbols = {
    Trovoada: "⚡",
    Chuva: "☂",
    Névoa: "≋",
    Nuvens: "☁",
    Sol: night || !w?.sun ? "☾" : "☀",
  };
  $("#weather").textContent = kind
    ? symbols[kind] +
      " " +
      Math.round(w.temp) +
      "°" +
      (Date.now() - w.at > 1800000 ? " • antigo" : "")
    : "";
  $("#weather").title = state.location.city;
  $("#weather").hidden = !kind;
  $("#scene").classList.toggle("rain", wet());
  if (!kind) return "";
  if (kind === "Sol")
    return night
      ? ""
      : times(
          12,
          (i) =>
            `<path transform="rotate(${30 * i} 425 58)" stroke="#fff5a0" stroke-width="5" stroke-linecap="round" d="M425 17V7"/>`,
        );
  return `<g class="cloud" fill="#d6ddea">${times(5, (i) => `<ellipse cx="${i * 120}" cy="49" rx="110" ry="${24 + (i % 3) * 10}"/>`)}</g>
 ${kind === "Névoa" ? '<rect y="90" width="500" height="240" fill="#ffffff80"/>' : ""}
 ${wet() ? `<ellipse cx="80" cy="279" rx="64" ry="12" fill="#96dafeaa"/><ellipse cx="412" cy="309" rx="53" ry="9" fill="#96dafeaa"/><g class="drops" stroke="#efffff" stroke-width="3">${times(65, (i) => `<path d="M${(i * 73) % 520} ${((i * 117) % 450) - 95}l-4 14"/>`)}</g>` : ""}
 ${kind === "Trovoada" ? '<path fill="#ffe883" d="M430 50L396 110H422L404 148L457 89H431Z"/>' : ""}`;
}
const umbrella =
  '<path d="M232 211V82" stroke="#875659" stroke-width="6"/><path fill="#f87b97" d="M167 85Q233 -19 300 85Z"/><path fill="#fff0cc" d="M213 85Q231 -13 253 85Z"/>';
const sweat = '<path fill="#84dafb" d="M236 94q-19 29 0 29q19 0 0 -29"/>';
function climateArt() {
  if (tab === 4 || indoors() || !weatherKind()) return "";
  return (
    (wet() && !worn(4)
      ? '<g transform="translate(130 72) scale(.59)">' + umbrella + "</g>"
      : "") +
    (state.weather.temp >= 30
      ? sweat
      : state.weather.temp < 16 && !worn(2)
        ? goods[4].art
        : "")
  );
}
let targetCity,
  results,
  cityRequest = 0;
function weatherSettings() {
  targetCity = state.location;
  return `<h2>Clima</h2><label><input id="off" type="checkbox" ${state.noWeather ? "checked" : ""}> Desligar clima</label>
 <p>Quer que eu sinta o clima daí? Só envio a posição arredondada à Open-Meteo. Você também pode buscar uma cidade.</p>
 <button type="button" onclick="locate()">Usar localização aproximada</button>
 <label>Cidade<input id="city" value="${escapeText(targetCity.city)}"></label>
 <button type="button" onclick="searchCity()">Buscar cidade</button><div id="cities" role="status"></div><small>Dados de <a href="https://open-meteo.com/" target="_blank">Open-Meteo</a></small>`;
}
function pickCity(c) {
  targetCity = c;
  $("#city").value = c.city;
  $("#cities").textContent = "Salve os ajustes para aplicar.";
}
function locate() {
  const box = $("#cities");
  const request = ++cityRequest;
  const fail = () => {
    if (request === cityRequest)
      box.textContent = "Tudo bem! Busque sua cidade abaixo.";
  };
  if (!navigator.geolocation) return fail();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (request === cityRequest && box.isConnected)
        pickCity(
          locationData("Perto de mim", coords.latitude, coords.longitude),
        );
    },
    fail,
    { timeout: 9000 },
  );
}
async function searchCity() {
  const box = $("#cities");
  const request = ++cityRequest;
  box.textContent = "Buscando…";
  try {
    const req = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?language=pt&count=5&name=" +
        encodeURIComponent($("#city").value.trim()),
      { signal: AbortSignal.timeout(9000) },
    );
    const data = await req.json();
    if (request !== cityRequest || !box.isConnected) return;
    results = data.results.map((r) =>
      locationData(
        [r.name, r.admin1, r.country].filter(Boolean).join(", "),
        r.latitude,
        r.longitude,
      ),
    );
    box.innerHTML =
      results
        .map(
          (c, i) =>
            `<button type="button" onclick="pickCity(results[${i}])">${escapeText(c.city)}</button>`,
        )
        .join("") || "Sem resultados";
  } catch {
    if (request === cityRequest)
      box.textContent = "Cidade não encontrada ou sem conexão.";
  }
}
function applyWeather() {
  state.noWeather = $("#off").checked;
  if (targetCity !== state.location) {
    state.location = targetCity;
    state.weather = null;
  }
  updateWeather();
}
