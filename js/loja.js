// IDs de 0 a 7 permanecem compatíveis com o primeiro catálogo.
const oldPrices = [5, 15, 20, 30, 25, 10, 10, 10];
const slots = ["Cabeça", "Rosto", "Corpo", "Pelagem", "Mão", "Céu", "Quarto"];
let shopTab = 0,
  preview = null;
function catalog() {
  const add = (slot, name, price, art = "", color) =>
    goods.push({ slot, name, price, art, color });
  goods.forEach((g, i) => {
    g.slot = [0, 0, 1, 0, 2, 5, 5, 5][i];
    g.price = [50, 250, 200, 900, 140, 90, 90, 90][i];
  });
  goods[1].name = "Chapéu de palha";
  add(
    0,
    "Boné",
    110,
    '<path fill="#72b7da" d="M80 72A70 58 0 0 1 220 72H80"/><ellipse fill="#4f87aa" cx="186" cy="73" rx="67" ry="10"/>',
  );
  add(
    0,
    "Gorro de lã",
    300,
    '<path fill="#ee93ab" d="M74 72Q150 -45 226 72Z"/><rect x="70" y="60" width="160" height="20" rx="9" fill="#fff3df"/><circle cx="150" cy="17" r="16" fill="white"/>',
  );
  add(
    0,
    "Cartola",
    540,
    '<path fill="#433752" d="M98 7H202L193 63H107Z"/><path stroke="#d66a76" stroke-width="13" d="M106 50H194"/><ellipse fill="#322b44" cx="150" cy="64" rx="78" ry="9"/>',
  );
  add(
    0,
    "Bruxinha",
    1100,
    '<path fill="#6b568f" d="M74 70L152 3L210 12L167 25L225 70Z"/><ellipse cx="150" cy="70" rx="105" ry="10" fill="#4f3966"/>' +
      flower(161, 51, 1.6, "gold"),
  );
  add(
    0,
    "Astronauta",
    1600,
    '<ellipse fill="#aaddff22" stroke="#e7f8ff" stroke-width="10" cx="150" cy="113" rx="135" ry="104"/><path fill="none" stroke="white" stroke-width="8" d="M40 88Q46 56 78 47"/>',
  );
  add(
    1,
    "Óculos de sol",
    280,
    goods[2].art.replace('fill="none"', 'fill="#323459db"'),
  );
  add(
    1,
    "Tapa-olho",
    130,
    '<path stroke="#5f4350" stroke-width="7" d="M67 154L219 76"/><circle cx="101" cy="133" r="32" fill="#654651"/>' +
      flower(101, 133, 1.5),
  );
  add(
    1,
    "Bigodinho",
    65,
    '<path fill="#583935" d="M150 164Q131 148 115 170Q133 181 150 164Q167 181 185 170Q169 148 150 164"/>',
  );
  add(
    1,
    "Blush especial",
    95,
    mirror(
      () =>
        '<ellipse fill="#fa8196a6" cx="79" cy="158" rx="21" ry="10"/><path stroke="white" stroke-width="3" d="M73 154l-4 8M82 154l-4 8"/>',
    ),
  );
  add(
    2,
    "Gravata borboleta",
    120,
    '<path fill="#508ac9" d="M116 190L184 219V190L116 219Z"/><circle cx="150" cy="204" r="9" fill="#96c8fd"/>',
  );
  add(
    2,
    "Mochilinha",
    310,
    mirror(
      () =>
        '<rect x="44" y="172" width="34" height="45" rx="13" fill="#8e79ba"/><rect x="48" y="189" width="24" height="19" rx="6" fill="#debeef"/>',
    ),
  );
  add(
    2,
    "Capa de herói",
    950,
    '<path fill="#df485a" d="M73 181L26 250L87 221L150 202L213 221L274 250L227 181Q150 214 73 181"/>' +
      flower(150, 202, 1.25, "gold"),
  );
  ["Camisa de time", "Moletom", "Kimono", "Pijama"].forEach((name, i) =>
    add(
      2,
      name,
      [230, 360, 820, 410][i],
      `<path fill="${["#399388", "#8d73c1", "#ffada4", "#8cbbea"][i]}" d="M68 182Q150 219 232 182L225 216Q150 248 75 216Z"/>` +
        [
          '<text x="136" y="224" font-size="26" fill="white">10</text>',
          '<path fill="none" stroke="white" stroke-width="4" d="M138 201V217M162 201V217"/><path fill="#635190" d="M125 230L135 219H165L175 230Z"/>',
          '<path stroke="#fff3dc" stroke-width="6" d="M120 196L162 229M180 196L138 229"/><path stroke="#e65582" stroke-width="10" d="M81 215H219"/>',
          times(6, (j) => flower(90 + 24 * j, 212, 0.55)),
        ][i],
    ),
  );
  [
    "Chocolate",
    "Neve",
    "Rosa algodão-doce",
    "Lavanda",
    "Dourado",
    "Galáxia",
  ].forEach((name, i) =>
    add(
      3,
      name,
      [150, 320, 510, 880, 3000, 4200][i],
      i === 5
        ? '<g class="spark">' +
            mirror(() => shine + flower(85, 185, 0.6) + flower(135, 83, 0.58)) +
            "</g>"
        : "",
      ["#935542", "#fffafa", "#ffa4cd", "#c4a7f2", "#ffbf12", "#51439e"][i],
    ),
  );
  add(
    4,
    "Balão",
    80,
    '<path stroke="#aa5679" d="M230 215L267 155"/><ellipse cx="267" cy="120" rx="27" ry="37" fill="#ff7399"/><circle cx="259" cy="104" r="7" fill="white"/>',
  );
  add(
    4,
    "Sorvete",
    120,
    '<path fill="#d8924d" d="M215 177H269L235 231Z"/><circle cx="242" cy="169" r="24" fill="#ffa7b1"/>',
  );
  add(
    4,
    "Haltere fofo",
    260,
    '<path stroke="#796995" stroke-width="9" d="M208 201H282"/><path stroke="#c495e7" stroke-width="20" stroke-linecap="round" d="M214 183V219M275 183V219"/>',
  );
  add(4, "Guarda-chuva", 200, umbrella);
  add(6, "Quarto de morango", 580, "", "#ffbac4");
  add(6, "Quarto lunar", 1200, "", "#ada4ed");
}
function initShop(s) {
  if (s.schemaVersion === 2) {
    s.paid = s.items.map((i) => oldPrices[i]);
    s.slots = slots.map(
      (_, j) => [s.wear, s.bg].find((i) => goods[i]?.slot === j) ?? null,
    );
    for (const h of s.habits) h.rewards = h.done.map(() => 5);
    s.schemaVersion = 3;
  }
  if (
    s.schemaVersion < 3 ||
    s.schemaVersion > schema ||
    s.paid.length !== s.items.length ||
    !s.paid.every((v, j) =>
      [oldPrices[s.items[j]], goods[s.items[j]].price].includes(v),
    ) ||
    s.slots.length !== slots.length ||
    !s.slots.every(
      (v, j) => v === null || (s.items.includes(v) && goods[v].slot === j),
    ) ||
    !s.habits.every(
      (h) =>
        h.done.length === h.rewards.length &&
        h.rewards.every((v) => Number.isInteger(v) && v >= 5 && v <= 17),
    ) ||
    balance(s) < 0
  )
    throw Error();
}
function balance(s = state) {
  return (
    hydrationCount(s) * 10 +
    gymTotal("coins", s) +
    s.habits.reduce((a, h) => a + h.rewards.reduce((x, y) => x + y, 0), 0) -
    s.paid.reduce((x, y) => x + y, 0)
  );
}
const chosen = (j) => (goods[preview]?.slot === j ? preview : state.slots[j]);
const worn = (j) => goods[chosen(j)];
function outfit() {
  if (tab === 4) return gymArt();
  // Pelagem → corpo → rosto → cabeça → mão. Afaste o guarda-chuva dos chapéus.
  return [3, 2, 1, 0, 4]
    .map((j) => {
      const item = worn(j);
      if (!item?.art) return "";
      const transform =
        j === 4 && item.name === "Guarda-chuva"
          ? "translate(130 72) scale(.59)"
          : j === 1
            ? "translate(0 4)"
            : "";
      return `<g data-layer="${j}" transform="${transform}">${item.art}</g>`;
    })
    .join("");
}
function store() {
  const wallet = balance();
  return `<h1>Lojinha</h1><p>Experimente antes de comprar. Combine uma peça por categoria. Móveis ficam na casinha.</p>
 <div class="tabs">${slots
   .concat("Móveis", "Guarda-roupa", "Coleções")
   .map(
     (s, i) =>
       `<button aria-pressed="${shopTab === i}" data-shop="category" data-id="${i}">${s}</button>`,
   )
   .join("")}</div>
 ${shopTab === 3 ? '<button data-shop="reset">Caramelo · padrão</button>' : ""}
 ${
   goods
     .map(({ slot, name, price }, i) => {
       const index = state.items.indexOf(i),
         owned = index >= 0,
         using =
           slot === 7
             ? state.room.layout.some((v) => v.id === i)
             : state.slots[slot] === i;
       if (
         shopTab === 9
           ? goods[i].season === undefined || !seasonOpen(goods[i].season)
           : shopTab === 8
             ? !owned
             : shopTab !== slot || (!owned && !available(goods[i]))
       )
         return "";
       const rarity =
         price >= 3000 ? 3 : price >= 800 ? 2 : price >= 200 ? 1 : 0;
       return `<article class="row product" style="border-left:5px solid ${["#88c798", "#6bb4ee", "#bc86df", "#ffc348"][rarity]}">
 <button data-shop="tryOn" data-id="${i}"><span>${name}${goods[i].season !== undefined ? `<small>${seasons[goods[i].season][0]} · ${goods[i].gift ? "Presente" : "Edição limitada"}</small>` : ""}<small>${["Comum", "Raro", "Épico", "Lendário"][rarity]} · ${preview === i ? "Cancelar prévia" : "Provar"}</small></span></button>
 ${owned && !goods[i].gift ? `<button data-shop="refund" data-id="${i}">Devolver</button>` : ""}
 <button class="green" data-shop="${owned || preview === i ? "buy" : "tryOn"}" data-id="${i}" ${!owned && preview === i && wallet < price ? "disabled" : ""}>${owned ? (slot === 7 ? "Decorar" : using ? "Tirar" : "Usar") : (preview === i ? "Comprar " : "") + coin + price}</button></article>`;
     })
     .join("") || "<p>Suas compras vão aparecer aqui.</p>"
 }`;
}
function tryOn(i) {
  preview = preview === i ? null : i;
  render();
  if (preview !== null) {
    $("#garden").scrollIntoView({ block: "nearest" });
  }
}
let blockUntil = 0,
  celebration;
// Um único listener inclusive após a lista ser recriada.
document.querySelector("#panel").addEventListener("click", (event) => {
  const button = event.target.closest("[data-shop]");
  if (!button || button.disabled || tab !== 2) return;
  const i = Number(button.dataset.id),
    action = button.dataset.shop;
  if (performance.now() < blockUntil) return;
  if (action === "category") {
    shopTab = i;
    preview = null;
    render();
    return;
  }
  if (action === "reset") {
    const copy = structuredClone(state);
    copy.slots[3] = null;
    commitShop(copy);
    return;
  }
  if (!goods[i]) return;
  try {
    if (action === "tryOn") tryOn(i);
    if (action === "buy") buy(i);
    if (action === "refund") refund(i);
  } finally {
    blockUntil = performance.now() + 380;
  }
});
function commitShop(copy) {
  if (balance(copy) < 0 || !persist(copy)) return false;
  clearTimeout(celebration);
  state = copy;
  preview = null;
  render();
  return true;
}
function buy(i) {
  const g = goods[i],
    purchase = !state.items.includes(i);
  if (!g || (purchase && !available(g))) return;
  if (
    purchase &&
    (preview !== i ||
      balance() < g.price ||
      !confirm("Comprar " + g.name + " por " + g.price + " moedas?"))
  )
    return;
  if (g.drawing && !purchase) {
    page(5);
    decorating = true;
    placeItem(i);
    return;
  }
  const copy = structuredClone(state);
  if (purchase) {
    copy.items.push(i);
    copy.paid.push(g.price);
  }
  if (!g.drawing) copy.slots[g.slot] = copy.slots[g.slot] === i ? null : i;
  if (!commitShop(copy)) return;
  $("#garden").scrollIntoView({ block: "nearest" });
  if (purchase) {
    $("#pet").innerHTML = deer(
      Math.min(3, Math.floor(xpTotal() / 200)),
      "Radiante",
    );
    celebration = setTimeout(() => {
      if (tab === 2 && preview === null) profile();
    }, 1900);
    react("jump");
    confetti();
    say("loja");
  }
}
function refund(i) {
  const j = state.items.indexOf(i);
  if (
    j < 0 ||
    goods[i].gift ||
    !confirm("Devolver por " + state.paid[j] + " moedas?")
  )
    return;
  const copy = structuredClone(state);
  copy.items.splice(j, 1);
  copy.paid.splice(j, 1);
  copy.slots = copy.slots.map((v) => (v === i ? null : v));
  copy.room.layout = copy.room.layout.filter((v) => v.id !== i);
  focusItem = null;
  copy.wear = copy.bg = null;
  commitShop(copy);
}
function confetti() {
  if (reduced()) return;
  $(".confetti")?.remove();
  const box = document.createElement("div");
  box.className = "confetti";
  box.innerHTML = times(
    24,
    (i) =>
      `<span style="left:${(i * 23) % 100}%;animation-delay:${(i % 6) * 0.1}s;color:${["#ff7996", "#fff389", "#63dab8"][i % 3]}">${i % 2 ? "✦" : "●"}</span>`,
  );
  $("#scene").append(box);
  setTimeout(() => box.remove(), 2000);
}
