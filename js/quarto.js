// O quarto compartilha o inventário da loja. Os móveis não ocupam slots de roupa.
const themes = [
  "Aconchego",
  "Praia",
  "Montanha",
  "Cidade",
  "Boteco da Tia",
  "Espaço",
  "Jardim",
];
const roomName = "Meu quartinho";
const decor = [
  [
    "Caminha",
    260,
    '<rect x="4" y="24" width="92" height="46" rx="10" fill="#ae6753"/><rect x="9" y="23" width="82" height="30" rx="9" fill="#ffedd8"/><rect x="34" y="21" width="60" height="34" rx="7" fill="#f6a89c"/><path stroke="#fff" stroke-width="6" d="M44 24V51"/>',
  ],
  [
    "Sofá",
    340,
    '<rect x="9" y="11" width="82" height="54" rx="15" fill="#56a897"/><rect x="11" y="36" width="78" height="19" rx="8" fill="#9dd9c8"/><path d="M10 33V56M90 33V56" stroke="#428574" stroke-width="16" stroke-linecap="round"/>',
  ],
  [
    "Mesinha",
    95,
    '<path stroke="#975744" stroke-width="8" d="M24 36V71M76 36V71"/><ellipse cx="50" cy="32" rx="47" ry="13" fill="#eeae77"/>',
  ],
  [
    "Estante de livros",
    460,
    '<rect x="9" y="3" width="82" height="74" fill="#a5674d" rx="5"/>' +
      times(
        12,
        (i) =>
          `<rect x="${16 + (i % 6) * 12}" y="${10 + Math.floor(i / 6) * 33}" width="10" height="26" fill="${["#ffc671", "#a1eac6", "#ff949d", "#d5b4ee"][i % 4]}"/>`,
      ),
  ],
  ...["Pêssego", "Mar", "Lua"].map((n, i) => [
    "Tapete " + n,
    75 + i * 35,
    `<ellipse cx="50" cy="57" rx="48" ry="19" fill="${["#ff9784", "#68cabc", "#ad92d5"][i]}"/><ellipse cx="50" cy="56" rx="37" ry="13" stroke="white" stroke-dasharray="5" fill="none"/>`,
  ]),
  [
    "Planta",
    50,
    '<path fill="#499867" d="M49 53Q8 39 16 8Q44 7 49 53Q48 2 83 4Q85 37 49 53"/><path fill="#ca765c" d="M25 41H75L67 76H33Z"/>',
  ],
  [
    "Luminária",
    190,
    '<path stroke="#644649" stroke-width="7" d="M50 20V73M25 73H75"/><circle class="lamp" cx="50" cy="21" r="20"/>',
  ],
  [
    "Quadro de sol",
    130,
    '<rect x="10" y="8" width="80" height="60" rx="6" fill="#9edbe4" stroke="#865039" stroke-width="6"/><circle cx="35" cy="27" r="11" fill="#fff799"/><path d="M14 64L55 31L86 64" fill="#75997a"/>',
  ],
  [
    "Abajur",
    100,
    '<ellipse cx="50" cy="56" rx="20" ry="18" fill="#b794de"/><path fill="#fff2ac" d="M32 8H68L86 47H14Z"/>',
  ],
  [
    "Aquário",
    880,
    '<rect x="5" y="10" width="90" height="60" rx="12" stroke="#5289ac" stroke-width="5" fill="#a4e6ee"/><g class="wave"><path fill="#fc8964" d="M31 39L19 24V55Z"/><ellipse cx="49" cy="40" rx="22" ry="13" fill="#ffa253"/><circle cx="60" cy="36" r="3"/></g><circle cx="77" cy="23" r="6" fill="white"/>',
  ],
  [
    "Violão",
    500,
    '<path stroke="#8f5844" stroke-width="11" d="M40 51L73 6"/><circle cx="46" cy="39" r="17" fill="#ffb06e"/><circle cx="33" cy="56" r="21" fill="#ffb06e"/><circle cx="42" cy="45" r="8" fill="#754037"/>',
  ],
  [
    "TV retrô",
    920,
    '<rect x="4" y="12" width="92" height="61" rx="15" fill="#ad6149"/><rect x="11" y="19" width="62" height="47" rx="11" fill="#c4e6de"/><circle cx="84" cy="31" r="6" fill="#ffd879"/>',
  ],
  [
    "Bola de pelúcia",
    65,
    '<circle cx="50" cy="47" r="28" fill="#f488aa"/><path d="M25 37Q46 55 75 37M51 20Q36 48 51 74" stroke="#fff4df" stroke-width="6" fill="none"/>',
  ],
  [
    "Árvore de Natal",
    1100,
    '<rect x="43" y="55" width="14" height="23" fill="#90583e"/><path fill="#36946c" d="M50 3L17 43H31L9 66H91L69 43H83Z"/><circle cx="50" cy="9" r="7" fill="gold"/><path stroke="#ffeaa0" stroke-width="5" stroke-dasharray="5" d="M28 34L64 46M27 54L73 60"/>',
  ],
];
function furnitureCatalog() {
  for (const [name, price, drawing] of decor)
    goods.push({ name, price, drawing, slot: 7 });
}
function roomInit(s) {
  if (s.schemaVersion < 5) s.room = { theme: 0, layout: [] };
  const { theme, layout } = s.room;
  if (
    !Number.isInteger(theme) ||
    !themes[theme] ||
    !Array.isArray(layout) ||
    layout.length > 10 ||
    new Set(layout.map((v) => v.id)).size !== layout.length ||
    new Set(layout.map((v) => v.cell)).size !== layout.length ||
    !layout.every(
      (v) =>
        s.items.includes(v.id) &&
        goods[v.id].drawing &&
        Number.isInteger(v.cell) &&
        v.cell >= 0 &&
        v.cell < 20 &&
        typeof v.flip === "boolean",
    )
  )
    throw Error();
}
let decorating = false,
  focusItem = null;
const indoors = () =>
  tab !== 4 &&
  (tab === 5 ||
    state.place === roomName ||
    !!worn(6) ||
    !!goods[preview]?.drawing);
function roomPanel() {
  return `<h1>Meu Quartinho</h1><label>Tema<select onchange="state.room.theme=+this.value;state.slots[6]=null;save()">${themes.map((n, i) => `<option value="${i}" ${state.room.theme === i ? "selected" : ""}>${n}</option>`).join("")}</select></label>
 <div class="row"><button class="green" onclick="decorating=!decorating;render()">${decorating ? "Concluir" : "Decorar"}</button><button onclick="shopTab=7;page(2)">Comprar móveis</button></div>
 <button onclick="state.place=roomName;save();toast('Quartinho definido para Hoje')">Usar na tela Hoje</button>
 ${
   decorating
     ? `<p>Arraste para mover. Toque para espelhar ou use as setas. ${state.room.layout.length}/10 peças.</p>
 ${focusItem !== null ? `<article><b>${goods[focusItem].name}</b><div class="tabs"><button onclick="putAway()">Guardar</button><button onclick="refund(focusItem)">Remover e devolver</button></div></article>` : ""}
 <div class="tabs">${
   state.items
     .filter((i) => goods[i].drawing)
     .map(
       (i) =>
         `<button onclick="placeItem(${i})">${goods[i].name} ${state.room.layout.some((v) => v.id === i) ? "✓" : "+"}</button>`,
     )
     .join("") || "Escolha seu primeiro móvel na loja."
 }</div>`
     : ""
 }`;
}
function placeItem(id) {
  const layout = state.room.layout;
  if (!layout.some((v) => v.id === id)) {
    if (layout.length >= 10) return toast("Guarde uma peça para abrir espaço.");
    const cell = [10, 14, 16, 18, 5, 9, 6, 8, 15, 19].find(
      (c) => !layout.some((v) => v.cell === c),
    );
    layout.push({ id, cell, flip: false });
  }
  focusItem = id;
  save();
  if (lines[goods[id].name]) say(goods[id].name);
}
function putAway() {
  state.room.layout = state.room.layout.filter((v) => v.id !== focusItem);
  focusItem = null;
  save();
}
function interior(night, effects) {
  const i = state.room.theme;
  const wall =
    worn(6)?.color ||
    [
      "#f6dbbf",
      "#bdeae3",
      "#c9936e",
      "#adc1dd",
      "#f4b87d",
      "#504a84",
      "#f7dce3",
    ][i];
  const floor = [
    "#d8a67b",
    "#ffe7b0",
    "#aa714e",
    "#8286a8",
    "#ba7554",
    "#7770ab",
    "#b9db91",
  ][i];
  const frame = [
    "#fff8dd",
    "#fff",
    "#96533d",
    "#566a83",
    "#8d5248",
    "#ffe7a1",
    "#fffef1",
  ][i];
  const shape = [
    '<path d="M70 0V59" stroke="#6b8761" stroke-width="5"/><path fill="#62a977" d="M68 84Q6 57 31 22Q65 34 68 84Q77 21 119 35Q118 80 68 84"/><path fill="#d98666" d="M39 69H103L90 118H52Z"/>',
    '<path stroke="#b46e4b" stroke-width="7" fill="#fff4bc" d="M8 99Q58 231 142 108Q71 146 8 99"/><ellipse cx="445" cy="150" rx="32" ry="111" fill="#ff9d94"/><path stroke="white" stroke-width="8" d="M445 42V251"/>' +
      flower(408, 255, 2),
    '<path fill="#8f5548" d="M20 151H139V264H20Z"/><path fill="#452d37" d="M36 262V206Q79 132 123 206V262Z"/><path fill="#ffba57" d="M73 260Q40 237 80 193Q76 215 94 217Q116 257 73 260"/><path stroke="#ffdada" stroke-dasharray="16" stroke-width="74" d="M436 178V259"/>',
    '<path fill="none" stroke="#ffbdec" stroke-width="8" d="M48 133Q0 70 60 81Q112 40 113 91L64 139Z"/>' +
      times(
        4,
        (j) =>
          `<rect x="${185 + j * 35}" y="${98 + (j % 2) * 19}" width="32" height="52" fill="#7886b6"/>`,
      ),
    '<path stroke="#844935" stroke-width="37" d="M0 203H500"/>' +
      times(
        6,
        (j) =>
          `<circle class="lamp" cx="${31 + 87 * j}" cy="20" r="11"/><path stroke="#8f5a43" stroke-width="10" d="M${31 + 87 * j} 247v44"/><ellipse fill="#d6505a" cx="${31 + 87 * j}" cy="242" rx="28" ry="11"/>`,
      ),
    '<circle fill="#e9b6dd" cx="77" cy="115" r="45"/><ellipse transform="rotate(-22 77 115)" cx="77" cy="115" rx="72" ry="13" fill="none" stroke="#ffe9b4" stroke-width="8"/>' +
      times(12, (j) =>
        flower(376 + ((j * 57) % 112), 22 + ((j * 41) % 180), 0.6),
      ),
    times(
      12,
      (j) =>
        `<rect x="${42 * j}" y="157" width="27" height="109" rx="12" fill="#fffdf2"/>` +
        flower(j * 42, 170, j % 2 ? 1.6 : 2.4, "#ff96a4"),
    ),
  ][i];
  return `<rect width="500" height="360" fill="${wall}"/><path fill="${floor}" d="M0 252H500V360H0Z"/><path stroke="#fff4" stroke-width="4" d="M0 289H500M0 332H500M80 252L20 360M420 252L480 360"/>
 <svg x="171" y="24" width="158" height="130" viewBox="0 0 150 130" overflow="hidden"><rect width="150" height="130" fill="${night ? "#44517d" : $("#scene").dataset.time === "sunset" ? "#ffb296" : "var(--sky)"}"/><circle cx="110" cy="35" r="19" fill="${night ? "#fffde9" : "#ffe574"}"/><g transform="scale(.35)">${effects}</g><path d="M75 0V130M0 72H150" stroke="${frame}" stroke-width="6"/></svg><rect x="171" y="24" width="158" height="130" rx="8" stroke="${frame}" stroke-width="10" fill="none"/>${shape}`;
}
function furniture() {
  const edit = tab === 5 && decorating,
    layer = $("#furniture");
  const data = indoors() ? [...state.room.layout] : [];
  if (goods[preview]?.drawing && !data.some((v) => v.id === preview)) {
    const cell = Array.from({ length: 20 }, (_, i) => (14 + i) % 20).find(
      (c) => !data.some((a) => a.cell === c),
    );
    data.push({ id: preview, cell, flip: false });
  }
  layer.classList.toggle("editing", edit);
  layer.innerHTML = data
    .map(
      (v) =>
        `<button ${edit ? "" : "disabled"} data-id="${v.id}" aria-label="${goods[v.id].name}" style="left:${(v.cell % 5) * 20}%;top:${Math.floor(v.cell / 5) * 25}%;transform:scaleX(${v.flip ? -1 : 1})"><svg viewBox="0 0 100 80">${goods[v.id].drawing}</svg></button>`,
    )
    .join("");
  const pet = $("#pet");
  pet.style.removeProperty("--rx");
  pet.style.removeProperty("--ry");
  pet.dataset.room = indoors() ? "inside" : "";
  if (!edit && tab !== 2 && data.length) {
    const sleep = new Date().getHours() >= 22 || new Date().getHours() < 6;
    const choices = data.filter((v) =>
      (sleep ? ["Caminha"] : ["Sofá", "Aquário", "Bola de pelúcia"]).includes(
        goods[v.id].name,
      ),
    );
    const target = choices[Math.floor(Date.now() / 30000) % choices.length];
    if (target) {
      pet.dataset.room = goods[target.id].name;
      pet.style.setProperty(
        "--rx",
        Math.min(80, Math.max(20, (target.cell % 5) * 20 + 10)) + "%",
      );
      pet.style.setProperty(
        "--ry",
        Math.min(77, Math.max(22, Math.floor(target.cell / 5) * 25 + 6)) + "%",
      );
    }
  }
}
const furnitureLayer = document.querySelector("#furniture");
function moveItem(v, cell) {
  if (cell < 0 || cell >= 20 || state.room.layout.some((a) => a.cell === cell))
    return furniture();
  v.cell = cell;
  save();
}
furnitureLayer.onpointerdown = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled || !e.isPrimary) return;
  const v = state.room.layout.find((a) => a.id === +b.dataset.id);
  const r = furnitureLayer.getBoundingClientRect();
  b.setPointerCapture(e.pointerId);
  b.onpointermove = (m) => {
    b.style.left = ((m.clientX - r.left) / r.width) * 100 - 10 + "%";
    b.style.top = ((m.clientY - r.top) / r.height) * 100 - 12.5 + "%";
  };
  b.onpointercancel = () => {
    b.onpointermove = null;
    furniture();
  };
  b.onpointerup = (m) => {
    b.onpointermove = null;
    focusItem = v.id;
    if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 7) {
      v.flip = !v.flip;
      save();
      return;
    }
    const x = Math.max(
      0,
      Math.min(4, Math.floor((5 * (m.clientX - r.left)) / r.width)),
    );
    moveItem(
      v,
      x +
        5 *
          Math.max(
            0,
            Math.min(3, Math.floor((4 * (m.clientY - r.top)) / r.height)),
          ),
    );
  };
};
furnitureLayer.onkeydown = (e) => {
  const v = state.room.layout.find((a) => a.id === +e.target.dataset.id);
  if (!v) return;
  const delta = { ArrowUp: -5, ArrowDown: 5, ArrowLeft: -1, ArrowRight: 1 }[
    e.key
  ];
  if (delta || e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    focusItem = v.id;
    if (delta) moveItem(v, v.cell + delta);
    else {
      v.flip = !v.flip;
      save();
    }
    furnitureLayer.querySelector('[data-id="' + v.id + '"]')?.focus();
  }
};
Object.assign(lines, {
  Caminha: "Caminha macia!|Cinco minutinhos…",
  Sofá: "Senta aqui comigo!|Afundei no sofá!",
  Aquário: "O peixinho me viu!|Olha as bolhinhas!",
  "Bola de pelúcia": "Joga pra mim!|Pula, bolinha!",
});
