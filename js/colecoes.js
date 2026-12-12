// Datas inclusivas MM-DD. Mantenha a ordem para preservar IDs antigos.
// Nome, início, fim, paleta, motivo e expressões usadas nas falas.
const seasons = [
  [
    "Natal",
    "12-01",
    "01-06",
    "#cf4153",
    "★",
    "pinheirinho|panetone|sininho|presente|pisca-pisca",
  ],
  [
    "Ano Novo",
    "12-26",
    "01-10",
    "#d69e34",
    "✦",
    "brilho|abraço|desejo|recomeço|céu de luzes",
  ],
  [
    "Carnaval",
    "02-01",
    "03-10",
    "#c44eac",
    "♫",
    "bloquinho|confete|tambor|ritmo|desfile",
  ],
  [
    "Páscoa",
    "03-15",
    "04-19",
    "#ab86ed",
    "♥",
    "coelhinho|ovinho|chocolate|cestinho|ninho",
  ],
  [
    "Festa Junina",
    "06-01",
    "06-30",
    "#e66a3f",
    "▲",
    "arraial|milho|balão de papel|quentão de maçã|forró",
  ],
  [
    "Dia das Bruxas",
    "10-15",
    "11-02",
    "#8946ba",
    "☾",
    "fantasminha|caldeirão|feitiço|morceguinho|docinho",
  ],
  [
    "Primavera",
    "09-01",
    "10-14",
    "#e173a0",
    "✿",
    "girassol|botão de rosa|jardim|perfume|beija-flor",
  ],
  [
    "Verão",
    "01-11",
    "01-31",
    "#19afb3",
    "☀",
    "picolé|mergulho|coqueiro|solzinho|castelo de areia",
  ],
  [
    "Outono",
    "04-20",
    "05-31",
    "#b45c37",
    "❧",
    "vento|chá de maçã|tapete de folhas|esquilo|pôr do sol",
  ],
  [
    "Inverno",
    "07-01",
    "08-31",
    "#548aca",
    "❄",
    "cachecol|cobertor|chá|chocolate quente|gorrinho",
  ],
];
function seasonOpen(i, d = day()) {
  const [, from, to] = seasons[i],
    md = d.slice(-5);
  return from <= to ? md >= from && md <= to : md >= from || md <= to;
}
const eventsToday = () => seasons.map((_, i) => i).filter((i) => seasonOpen(i));
function seasonInit(s) {
  if (s.schemaVersion < 7) s.events = [];
  if (
    !Array.isArray(s.events) ||
    s.events.some((i) => !Number.isInteger(i) || !seasons[i]) ||
    new Set(s.events).size !== s.events.length
  )
    throw Error();
}
function attendance() {
  const fresh = eventsToday().filter((i) => !state.events.includes(i));
  if (!fresh.length || locked) return;
  state.events.push(...fresh);
  for (const i of fresh) {
    const id = goods.findIndex((g) => g.gift && g.season === i);
    if (!state.items.includes(id)) {
      state.items.push(id);
      state.paid.push(0);
    }
  }
  persist();
}
const available = (g) =>
  g.season === undefined || (!g.gift && seasonOpen(g.season));
const badgeArt = (x, y, symbol, size = 23, color = "white") =>
  `<text x="${x}" y="${y}" fill="${color}" font-weight="bold" font-size="${size}" text-anchor="middle">${symbol}</text>`;
const dots = (n, x, y, step) =>
  `<g class="spark">${times(n, (i) => `<circle cx="${x + i * step}" cy="${y + Math.sin(i) * 4}" r="4" fill="${["#ff7387", "#fff099", "#87ffe1"][i % 3]}"/>`)}</g>`;
function seasonalCatalog() {
  const shirt = (color, mark) =>
    `<path fill="${color}" d="M71 180Q150 219 229 180L223 217Q150 247 77 217Z"/>${badgeArt(150, 224, mark, 22)}`;
  const scarf = (color) =>
    `<path fill="none" stroke="${color}" stroke-width="15" stroke-linecap="round" d="M79 184Q150 218 221 184M184 196L202 232"/>`;
  const cap = (color, symbol) =>
    `<path fill="${color}" d="M70 72Q148 -43 230 72Z"/><rect x="66" y="58" width="168" height="18" rx="9" fill="#ffeed2"/>${badgeArt(150, 53, symbol, 27)}`;
  const crown = (color) =>
    `<path fill="${color}" d="M94 64L81 14L125 39L150 6L175 39L219 14L206 64Z"/>${dots(7, 101, 51, 16)}`;
  const cape = (color) =>
    `<path fill="${color}" d="M70 180L24 248L93 215L150 203L211 218L274 248L230 180Q150 212 70 180Z"/>`;
  const cup = (color) =>
    `<path stroke="${color}" fill="none" stroke-width="7" d="M265 181Q300 191 264 208"/><rect fill="${color}" x="227" y="175" width="44" height="44" rx="12"/><ellipse fill="#763f39" cx="249" cy="176" rx="22" ry="6"/>`;
  const mask = (color) =>
    mirror(
      () =>
        `<ellipse cx="101" cy="132" rx="32" ry="27" stroke="${color}" stroke-width="10" fill="none"/><path fill="${color}" d="M75 120L45 102L69 151Z"/>`,
    );
  const band = (color) =>
    `<path stroke="${color}" stroke-width="20" fill="none" d="M61 87Q150 59 239 87"/>`;
  const cone = (color) =>
    `<path fill="${color}" d="M93 63L150 0L207 63Z"/>${dots(5, 111, 54, 19)}`;
  const eventItems = [
    [
      [
        0,
        "Gorro de Papai Noel",
        '<path fill="#d4324a" d="M66 67Q142 -44 253 47L191 35L225 67Z"/><rect x="65" y="58" width="166" height="20" rx="10" fill="white"/><circle fill="white" cx="251" cy="46" r="15"/>',
      ],
      [
        0,
        "Chifres iluminados",
        mirror(
          () =>
            '<path stroke="#98533a" fill="none" stroke-width="12" stroke-linecap="round" d="M108 65L72 13M85 36L60 32M93 46L100 21"/>' +
            dots(4, 60, 31, 14),
        ),
      ],
      [
        2,
        "Cachecol listrado",
        scarf("#d93f4d") +
          scarf("white").replace(
            'stroke-width="15"',
            'stroke-dasharray="2 23" stroke-width="14"',
          ),
      ],
      [2, "Pijama natalino", shirt("#478e71", "☾") + dots(4, 86, 210, 41)],
      [
        2,
        "Suéter de tricô",
        shirt("#ca414d", "") +
          '<path fill="#7ae09b" d="M150 201L135 224H165Z"/>',
      ],
      [
        0,
        "Orelheira de elfo",
        mirror(
          () =>
            '<circle cx="57" cy="90" r="22" fill="#45926d"/><path fill="#e64957" d="M31 93L35 44L71 81Z"/>',
        ),
      ],
      [
        2,
        "Meias natalinas",
        mirror(
          () =>
            '<rect fill="#cd3145" x="108" y="227" width="35" height="27" rx="11"/><rect fill="white" x="107" y="225" width="37" height="9" rx="4"/>',
        ),
      ],
      [
        0,
        "Coroa de azevinho",
        band("#368950") +
          times(7, (i) =>
            flower(72 + i * 26, 79 + Math.cos(i) * 6, 1, "#d4404e"),
          ),
      ],
      [
        3,
        "Neve com glitter",
        '<g class="spark">' +
          mirror(() => shine + flower(130, 89, 0.64)) +
          "</g>",
        3200,
        "#f7ffff",
      ],
    ],
    [
      [
        2,
        "Réveillon branco",
        shirt("#fffcfa", "") + badgeArt(150, 221, "✦", 20, "#dfad43"),
      ],
      [0, "Coroa dourada", crown("#edb82d")],
      [
        1,
        "Óculos 2027",
        goods[2].art +
          badgeArt(100, 141, "20") +
          badgeArt(200, 141, "27") +
          dots(5, 75, 106, 37),
      ],
      [0, "Chapéu de festa", cone("#9581eb")],
      [
        4,
        "Taça de brilhos",
        '<path stroke="#fff8cd" stroke-width="5" fill="#ffe69d55" d="M222 154H275Q274 194 250 196Q226 194 222 154M250 195V220M231 220H268"/>' +
          dots(3, 235, 170, 12),
      ],
      [
        2,
        "Colar de fitas",
        times(
          8,
          (i) =>
            `<path stroke="hsl(${45 * i} 80% 67%)" stroke-width="9" d="M${99 + i * 14} 198l-6 25"/>`,
        ),
      ],
      [
        2,
        "Capa de estrelas",
        cape("#605688") + mirror(() => badgeArt(62, 224, "★", 17)),
      ],
    ],
    [
      [1, "Máscara", mask("#b94897")],
      [0, "Confete", dots(13, 69, 65, 14) + dots(9, 88, 43, 15)],
      [2, "Fantasia colorida", shirt("#ae56c0", "♫") + dots(7, 90, 207, 20)],
    ],
    [
      [
        0,
        "Orelhas de coelho",
        mirror(
          () =>
            '<ellipse cx="101" cy="36" rx="23" ry="37" fill="white"/><ellipse cx="101" cy="35" rx="10" ry="26" fill="#f7adc1"/>',
        ),
      ],
      [
        4,
        "Cestinha",
        '<circle cx="251" cy="188" r="23" fill="none" stroke="#aa6741" stroke-width="5"/><path fill="#df945b" d="M216 183H286L277 217H225Z"/>' +
          dots(4, 233, 181, 12),
      ],
    ],
    [
      [0, "Palha de arraial", goods[1].art + dots(7, 98, 46, 17)],
      [
        2,
        "Remendos",
        shirt("#507da7", "◆") +
          mirror(
            () =>
              '<rect x="96" y="198" width="18" height="17" fill="#ffa54e"/>',
          ),
      ],
      [
        0,
        "Bandeirinhas",
        times(
          7,
          (i) =>
            `<path fill="hsl(${i * 48} 75% 65%)" d="M${74 + i * 22} 58h22v25l-11 -6 -11 6Z"/>`,
        ),
      ],
    ],
    [
      [0, "Bruxa da lua", goods[11].art + badgeArt(134, 55, "☾")],
      [
        4,
        "Abóbora",
        '<ellipse cx="248" cy="194" rx="33" ry="27" fill="#ff973e"/><path fill="#593653" d="M227 192l9 -11 6 11M254 192l8 -11 8 11M232 200Q250 217 266 200Z"/>',
      ],
      [2, "Capa de morcego", cape("#42315e")],
    ],
    [
      [
        0,
        "Coroa silvestre",
        times(9, (i) =>
          flower(65 + i * 21, 63 + Math.sin(i) * 10, 1.5, "#ffc1e4"),
        ),
      ],
      [
        1,
        "Borboletas",
        mirror(
          () =>
            '<path fill="#e978be" d="M73 162Q41 129 52 161Q44 181 73 162Q87 179 85 161Q96 144 73 162"/>',
        ),
      ],
    ],
    [
      [1, "Óculos de praia", mask("#ffa051")],
      [
        2,
        "Boia",
        '<ellipse cx="150" cy="216" rx="102" ry="20" stroke="#ff9b8d" stroke-width="16" fill="none"/>',
      ],
      [
        4,
        "Prancha",
        '<ellipse cx="266" cy="181" rx="24" ry="66" fill="#68e8dc"/><path stroke="#fff398" stroke-width="8" d="M266 116V246"/>',
      ],
    ],
    [],
    [],
  ];
  seasons.forEach(([name, , , color, mark, nouns], i) => {
    const list = eventItems[i];
    const extras = [
      [2, "Cachecol", scarf(color)],
      [0, "Gorro", cap(color, mark)],
      [4, "Caneca", cup(color) + badgeArt(249, 205, mark, 17)],
      [1, "Óculos", mask(color)],
      [2, "Camiseta", shirt(color, mark)],
    ];
    if (i >= 2)
      for (const [slot, label, art] of extras)
        if (list.length < 5) list.push([slot, label + " · " + name, art]);
    list.forEach(([slot, label, art, price, skin], j) =>
      goods.push({
        slot,
        name: label,
        art,
        price: price || [120, 300, 850, 220, 480, 900, 130, 420][j],
        season: i,
        color: skin,
      }),
    );
    goods.push({
      slot: 2,
      name: "Medalha · " + name,
      price: 0,
      gift: true,
      season: i,
      art:
        `<circle cx="150" cy="213" r="17" fill="${color}"/>` +
        badgeArt(150, 221, mark, 20),
    });
    lines[name] = nouns
      .split("|")
      .flatMap((n) => [
        "Olha o " + n + "!",
        "Sonhei com um " + n + "…",
        "Um " + n + " pra você, @!",
      ])
      .join("|");
  });
  const costumes = [
    ["Pirata", 0, band("#442a39") + badgeArt(150, 82, "☠")],
    ["Ninja", 1, mask("#3e435d")],
    ["Mago", 0, cone("#2d4781") + badgeArt(150, 48, "☾")],
    [
      "Chef",
      0,
      '<path fill="white" d="M93 74V50Q40 15 116 15Q150 -11 184 15Q260 15 207 50V74Z"/>',
    ],
    ["Fazendeiro", 2, shirt("#4884b5", "✿")],
    ["Super-herói", 1, mask("#d04b53")],
    [
      "Samurai",
      0,
      cap("#41324d", "") +
        '<path fill="#ffd763" d="M90 3L150 44L210 3L150 65Z"/>',
    ],
    [
      "Fada",
      2,
      mirror(
        () =>
          '<path fill="#f7bcf5" stroke="#fff" d="M74 190Q-25 112 29 192Q-5 247 74 190Z"/>',
      ),
    ],
    ["Pijama de nuvem", 2, shirt("#78acc9", "☁")],
  ];
  for (const [name, slot, art] of costumes)
    goods.push({ name, slot, art, price: 460 });
}
function eventDecor() {
  return eventsToday()
    .map((i) => {
      const [, , , color, symbol] = seasons[i];
      if (i === 0)
        return (
          '<path d="M0 6Q250 55 500 6" stroke="#376653" stroke-width="3" fill="none"/><g class="spark">' +
          times(
            17,
            (j) =>
              `<circle cx="${10 + j * 30}" cy="${8 + j * (16 - j) * 0.36}" r="6" fill="${["#ff758a", "#fff384", "#88f5cc"][j % 3]}"/>`,
          ) +
          '</g><g transform="translate(396 201) scale(1 1.3)">' +
          decor.at(-1)[2] +
          "</g>"
        );
      if (i === 1)
        return [55, 425]
          .map(
            (x, j) =>
              `<g transform="translate(${x} ${100 + 80 * j})"><g class="firework">${times(12, (n) => `<path transform="rotate(${n * 30})" d="M0 15V45" stroke="${n % 2 ? "#ffd578" : "#ffa8cf"}" stroke-width="5"/>`)}</g></g>`,
          )
          .join("");
      return times(5, (j) =>
        badgeArt(108 + j * 73, 30 + (j % 2) * 8, symbol, 24, color),
      );
    })
    .join("");
}
function yearTick() {
  const node = $("#countdown");
  if (!node) return;
  const d = new Date();
  const sec = Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 1000);
  node.textContent =
    d.getMonth() === 0
      ? "Feliz " + d.getFullYear() + "!"
      : Math.floor(sec / 86400) +
        " dias · " +
        [Math.floor(sec / 3600) % 24, Math.floor(sec / 60) % 60, sec % 60]
          .map((n) => String(n).padStart(2, "0"))
          .join(":");
}
