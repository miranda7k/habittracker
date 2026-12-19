// Animações próprias dos exercícios: um cervinho articulado em SVG.
// Ângulos em graus, sentido horário. Braços e pernas apontam para baixo em 0,
// o tronco aponta para cima. Valores negativos levam o membro para a frente.
const LEN = { T: 24, UA: 13, FA: 12, TH: 17, SH: 17, FT: 7 };
const GROUND = 88;
const rad = (a) => (a * Math.PI) / 180;
const down = (a, l) => [-l * Math.sin(rad(a)), l * Math.cos(rad(a))];
const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
const bench = (x, y, w) =>
  `<rect class="eq" x="${x}" y="${y}" width="${w}" height="5" rx="2.5"/><path class="eqs" d="M${x + 4} ${y + 5}V${GROUND}M${x + w - 4} ${y + 5}V${GROUND}"/>`;
const seat = (x, y) =>
  `<rect class="eq" x="${x - 12}" y="${y}" width="24" height="5" rx="2.5"/><path class="eqs" d="M${x} ${y + 5}V${GROUND}M${x - 8} ${GROUND}H${x + 8}"/>`;
const back = (x1, y1, x2, y2) =>
  `<path class="eqs thick" d="M${x1} ${y1}L${x2} ${y2}"/>`;
// Cada movimento: vista, posições A e B, ancoragem e acessórios.
const moves = {
  squat: {
    plant: 72,
    prop: "backbar",
    a: { t: 6, sa: 60, ea: -170, ha: -3, ka: 3 },
    b: { t: 40, sa: 60, ea: -170, ha: -88, ka: 112, fa: -24 },
    tips: "Peito aberto, joelhos na direção dos pés|Desça como se fosse sentar|Suba empurrando o chão",
  },
  lunge: {
    plant: 82,
    prop: "backbar",
    a: { t: 4, sa: 60, ea: -170, ha: -30, ka: 30, ha2: 28, ka2: 18, fa2: 30 },
    b: { t: 8, sa: 60, ea: -170, ha: -82, ka: 82, ha2: 8, ka2: 92, fa2: -20 },
    tips: "Tronco firme e alto|Desça o joelho de trás em direção ao chão|Empurre pelo calcanhar da frente",
  },
  bulgarian: {
    plant: 84,
    prop: "db",
    scene: bench(8, 62, 30),
    a: { t: 8, ha: -28, ka: 28, ha2: 38, ka2: 62, fa2: 60 },
    b: { t: 18, ha: -78, ka: 80, ha2: 18, ka2: 98, fa2: 40 },
    tips: "Pé de trás apoiado no banco|Desça reto, sem jogar o joelho para dentro|Força na perna da frente",
  },
  rdl: {
    plant: 72,
    prop: "plate",
    a: { t: 0, ha: -2, ka: 4 },
    b: { t: 78, sa: -78, ha: -18, ka: 22, fa: -4 },
    tips: "Coluna neutra do começo ao fim|Leve o quadril para trás, barra rente às pernas|Joelhos levemente flexionados",
  },
  hipthrust: {
    plant: 96,
    prop: "hipbar",
    anchor: [38, 67],
    scene: bench(12, 70, 30),
    a: { t: -55, sa: 0, ha: -127, ka: 117, fa: 10 },
    b: { t: -90, sa: 0, ha: -90, ka: 90, fa: 0 },
    tips: "Escápulas apoiadas no banco|Queixo levemente para baixo|Contraia o glúteo no alto e segure um instante",
  },
  bridge: {
    anchor: [32, 83],
    a: { t: -90, sa: 4, ha: -130, ka: 109, fa: 21 },
    b: { t: -112, sa: 4, ha: -112, ka: 99, fa: 13 },
    tips: "Pés firmes, perto do quadril|Suba o quadril sem arquear a lombar|Aperte o glúteo no topo",
  },
  calf: {
    plant: 72,
    prop: "db",
    a: {},
    b: { fa: 34 },
    tips: "Suba até a ponta dos pés|Pausa curta lá em cima|Desça devagar, alongando",
  },
  calfseat: {
    hip: [48, 69],
    scene: seat(46, 74),
    prop: "kneepad",
    a: { ha: -90, ka: 90, sa: -40, ea: -40 },
    b: { ha: -99, ka: 99, fa: 26, sa: -40, ea: -40 },
    tips: "Joelhos sob a almofada|Eleve os calcanhares o máximo|Controle a descida",
  },
  legpress: {
    hip: [48, 66],
    prop: "sled",
    scene: back(24, 42, 52, 72) + `<path class="eqs" d="M52 72V${GROUND}M30 ${GROUND}H72"/>`,
    a: { t: -58, sa: -10, ea: -60, ha: -172, ka: 92, fa: -45 },
    b: { t: -58, sa: -10, ea: -60, ha: -128, ka: 4, fa: -1 },
    tips: "Lombar colada no encosto|Desça até onde o quadril não descola|Não trave os joelhos no fim",
  },
  legcurl: {
    hip: [56, 66],
    prone: true,
    prop: "anklepad",
    scene: bench(14, 71, 88),
    a: { t: -90, sa: -90, ea: -60, ha: -90, ka: 0, fa: 160 },
    b: { t: -90, sa: -90, ea: -60, ha: -90, ka: -112, fa: 160 },
    tips: "Quadril colado no banco|Traga o calcanhar em direção ao glúteo|Volte devagar",
  },
  legext: {
    hip: [52, 66],
    scene: seat(50, 71) + back(40, 70, 36, 42),
    prop: "anklepad",
    a: { t: -8, sa: 0, ea: -50, ha: -90, ka: 90 },
    b: { t: -8, sa: 0, ea: -50, ha: -92, ka: 6 },
    tips: "Costas apoiadas|Estenda o joelho por completo|Desça controlando",
  },
  abductor: {
    view: "front",
    hip: [60, 64],
    thigh: 0.35,
    prop: "kneepads",
    scene: `<rect class="eq" x="40" y="66" width="40" height="6" rx="3"/><path class="eqs" d="M60 72V${GROUND}M48 ${GROUND}H72"/>`,
    a: { sa: -22, ea: -30, ha: -8, ka: 8 },
    b: { sa: -22, ea: -30, ha: -42, ka: 42 },
    tips: "Coluna apoiada|Abra empurrando com a lateral das coxas|Volte sem deixar os pesos baterem",
  },
  adductor: {
    view: "front",
    hip: [60, 64],
    thigh: 0.35,
    prop: "kneepads",
    scene: `<rect class="eq" x="40" y="66" width="40" height="6" rx="3"/><path class="eqs" d="M60 72V${GROUND}M48 ${GROUND}H72"/>`,
    a: { sa: -22, ea: -30, ha: -42, ka: 42 },
    b: { sa: -22, ea: -30, ha: -8, ka: 8 },
    tips: "Coluna apoiada|Feche as pernas com controle|Volte devagar",
  },
  pulldown: {
    view: "front",
    hip: [60, 66],
    thigh: 0.35,
    prop: "bar",
    cable: [60, 2],
    scene: `<rect class="eq" x="44" y="68" width="32" height="5" rx="2.5"/><path class="eqs" d="M60 73V${GROUND}"/>`,
    a: { sa: -158, ea: -8, ha: -10, ka: 10 },
    b: { sa: -72, ea: -108, ha: -10, ka: 10 },
    tips: "Peito para cima|Puxe a barra até a parte de cima do peito|Cotovelos para baixo e para trás",
  },
  bentrow: {
    plant: 74,
    prop: "plate",
    a: { t: 68, sa: -68, ha: -14, ka: 26, fa: -10 },
    b: { t: 68, sa: -6, ea: -64, ha: -14, ka: 26, fa: -10 },
    tips: "Tronco inclinado e coluna neutra|Puxe levando os cotovelos para trás|Aperte as escápulas",
  },
  seatedrow: {
    hip: [46, 72],
    cable: [112, 74],
    scene: `<rect class="eq" x="30" y="76" width="34" height="5" rx="2.5"/><path class="eqs" d="M47 81V${GROUND}"/><rect class="eq" x="86" y="56" width="5" height="32" rx="2.5"/>`,
    a: { t: -2, sa: -86, ea: -4, ha: -80, ka: 12, fa: -22 },
    b: { t: -12, sa: 36, ea: -118, ha: -80, ka: 12, fa: -22 },
    tips: "Tronco firme, sem balançar|Puxe até a barriga|Escápulas juntas no fim",
  },
  press: {
    view: "front",
    hip: [60, 66],
    thigh: 0.35,
    prop: "db",
    scene: `<rect class="eq" x="44" y="68" width="32" height="5" rx="2.5"/><path class="eqs" d="M60 73V${GROUND}"/>`,
    a: { sa: -86, ea: -94, ha: -10, ka: 10 },
    b: { sa: -164, ea: -12, ha: -10, ka: 10 },
    tips: "Abdômen firme|Empurre os pesos para cima|Desça até a altura das orelhas",
  },
  lateral: {
    view: "front",
    plant: true,
    prop: "db",
    a: { sa: -12, ea: -8, ha: -6, ka: 6 },
    b: { sa: -86, ea: -10, ha: -6, ka: 6 },
    tips: "Cotovelos levemente dobrados|Suba até a linha dos ombros|Desça devagar",
  },
  frontraise: {
    plant: 72,
    prop: "db",
    a: { sa: -4 },
    b: { sa: -92 },
    tips: "Corpo parado|Suba até a altura dos ombros|Controle a descida",
  },
  curl: {
    plant: 72,
    prop: "plate",
    a: { sa: 0, ea: -6 },
    b: { sa: -12, ea: -138 },
    tips: "Cotovelos colados no corpo|Suba sem balançar o tronco|Desça até estender",
  },
  curlalt: {
    plant: 72,
    prop: "db",
    alt: true,
    a: { sa: 0, ea: -6 },
    b: { sa: -12, ea: -138 },
    tips: "Um braço de cada vez|Gire o punho na subida|Cotovelo parado ao lado do corpo",
  },
  triceps: {
    plant: 70,
    cable: [94, 8],
    a: { t: 12, sa: -14, ea: -112 },
    b: { t: 12, sa: -14, ea: -4 },
    tips: "Cotovelos parados ao lado do corpo|Estenda até o fim|Volte sem subir os cotovelos",
  },
  skull: {
    hip: [74, 66],
    prop: "plate",
    scene: bench(30, 71, 52),
    a: { t: -90, sa: -90, ea: 0, ha: -90, ka: 88 },
    b: { t: -90, sa: -106, ea: -104, ha: -90, ka: 88 },
    tips: "Cotovelos apontando para o teto|Desça a barra em direção à testa|Estenda sem abrir os cotovelos",
  },
  bench: {
    hip: [74, 66],
    prop: "db",
    scene: bench(30, 71, 52),
    a: { t: -90, sa: 62, ea: -152, ha: -90, ka: 88 },
    b: { t: -90, sa: -90, ea: 0, ha: -90, ka: 88 },
    tips: "Escápulas encaixadas no banco|Desça até a linha do peito|Empurre sem tirar o quadril",
  },
  fly: {
    hip: [54, 66],
    scene: seat(54, 71) + back(44, 70, 42, 38),
    prop: "handle",
    a: { t: -4, sa: -86, ea: -8, ua: 0.25, fa: 0, ha: -90, ka: 90 },
    b: { t: -4, sa: -86, ea: -8, ua: 1, ha: -90, ka: 90 },
    arms: true,
    tips: "Peito aberto|Feche os braços em arco, como num abraço|Volte devagar até sentir alongar",
  },
  pushup: {
    plant: 14,
    a: { t: 66, ha: 66, sa: -66, ea: 0 },
    b: { t: 72, ha: 72, sa: -32, ea: -80 },
    tips: "Corpo reto como uma prancha|Desça o peito entre as mãos|Cotovelos a 45°",
  },
  plank: {
    plant: 14,
    a: { t: 75, ha: 75, sa: -75, ea: -90 },
    b: { t: 76, ha: 77, sa: -76, ea: -90 },
    tips: "Cotovelos sob os ombros|Barriga firme, sem afundar o quadril|Respire devagar",
  },
  crunch: {
    hip: [66, 84],
    a: { t: -90, sa: -36, ea: -120, ha: -132, ka: 96, fa: 36 },
    b: { t: -58, sa: -36, ea: -120, ha: -132, ka: 96, fa: 36 },
    tips: "Lombar no chão|Suba enrolando a coluna|Expire na subida",
  },
  legraise: {
    hip: [62, 84],
    a: { t: -90, sa: 0, ha: -86, ka: 0, fa: -90 },
    b: { t: -90, sa: 0, ha: -172, ka: 0, fa: -90 },
    tips: "Mãos ao lado do corpo|Suba as pernas juntas|Desça sem encostar no chão",
  },
  jack: {
    view: "front",
    plant: true,
    a: { sa: -14, ea: -6, ha: -4, ka: 4 },
    b: { sa: -168, ea: -6, ha: -22, ka: 22 },
    tips: "Pule abrindo pernas e braços|Aterrisse na ponta dos pés|Mantenha o ritmo",
  },
  run: {
    hip: [60, 52],
    alt: true,
    altLegs: true,
    a: { t: 10, sa: -46, ea: -84, ha: -44, ka: 62, fa: -10 },
    b: { t: 10, sa: 36, ea: -84, ha: 22, ka: 34, fa: 10 },
    tips: "Passadas leves|Braços acompanham o ritmo|Respire pelo nariz",
  },
  bike: {
    hip: [52, 56],
    alt: true,
    altLegs: true,
    scene: `<circle class="eqs" cx="34" cy="76" r="11" fill="none"/><circle class="eqs" cx="92" cy="76" r="11" fill="none"/><path class="eqs" d="M34 76L52 58L68 76H92L84 48M52 58L80 54"/>`,
    a: { t: 34, sa: -40, ea: -36, ha: -96, ka: 102 },
    b: { t: 34, sa: -40, ea: -36, ha: -40, ka: 48 },
    tips: "Joelhos alinhados|Ritmo constante|Ajuste o banco na altura do quadril",
  },
  stretch: {
    view: "front",
    plant: true,
    a: { t: -12, sa: -168, ea: -6, ha: -6, ka: 6 },
    b: { t: 12, sa: -168, ea: -6, ha: -6, ka: 6 },
    tips: "Movimento lento|Respire fundo|Sem dor, só alongar",
  },
};
// Reconhece o movimento pelo nome. A ordem importa: o mais específico primeiro.
const moveRules = [
  [/p[ée]lvica|hip thrust/, "hipthrust"],
  [/ponte/, "bridge"],
  [/b[úu]lgaro/, "bulgarian"],
  [/afundo|avan[çc]o|passada/, "lunge"],
  [/stiff|romeno|terra/, "rdl"],
  [/leg press|leg 45/, "legpress"],
  [/flexora/, "legcurl"],
  [/extensora/, "legext"],
  [/abdutora|abdu[çc][ãa]o/, "abductor"],
  [/adutora|adu[çc][ãa]o/, "adductor"],
  [/panturrilha.*sentad|sentad.*panturrilha/, "calfseat"],
  [/panturrilha|g[êe]meos/, "calf"],
  [/agachamento|smith|hack|sum[ôo]|goblet/, "squat"],
  [/puxada|pulldown|barra fixa|graviton/, "pulldown"],
  [/remada (baixa|sentad|na polia)|remada baixa/, "seatedrow"],
  [/remada/, "bentrow"],
  [/desenvolvimento|arnold/, "press"],
  [/eleva[çc][ãa]o lateral/, "lateral"],
  [/eleva[çc][ãa]o frontal/, "frontraise"],
  [/eleva[çc][ãa]o de pernas/, "legraise"],
  [/rosca.*(alternad|martelo)|martelo/, "curlalt"],
  [/rosca/, "curl"],
  [/testa|franc[êe]s/, "skull"],
  [/tr[íi]ceps/, "triceps"],
  [/crucifixo|voador|peck|fly/, "fly"],
  [/supino/, "bench"],
  [/flex[ãa]o/, "pushup"],
  [/prancha/, "plank"],
  [/abdominal|crunch/, "crunch"],
  [/polichinelo/, "jack"],
  [/corrida|caminhada|esteira|trote/, "run"],
  [/bicicleta|bike|spinning/, "bike"],
  [/alongamento|gato|borboleta|mobilidade/, "stretch"],
];
const groupMove = ["bench", "bentrow", "squat", "press", "curl", "crunch", "jack", "stretch"];
function moveKey(id) {
  const e = exercises()[id];
  if (!e) return "stretch";
  const name = e.name.toLowerCase();
  return moveRules.find(([r]) => r.test(name))?.[1] || groupMove[e.g];
}
// Cinemática direta. Vista frontal: membros espelhados em torno do tronco.
function solve(m, p, phase) {
  const front = m.view === "front";
  const [hx, hy] = m.hip || [60, 52];
  const H = [hx, hy];
  const t = p.t || 0;
  const torsoDir = [Math.sin(rad(t)), -Math.cos(rad(t))];
  const S = add(H, [torsoDir[0] * LEN.T, torsoDir[1] * LEN.T]);
  const head = add(H, [torsoDir[0] * (LEN.T + 9), torsoDir[1] * (LEN.T + 9)]);
  const ua = LEN.UA * (p.ua ?? 1),
    fa = LEN.FA * (p.ua ?? 1);
  const arm = (sa, ea, origin, mirror) => {
    const k = mirror ? -1 : 1;
    const a1 = front ? t + k * sa : t + sa,
      a2 = a1 + (front ? k * ea : ea);
    const E = add(origin, down(a1, ua)),
      W = add(E, down(a2, fa));
    return [origin, E, W];
  };
  const leg = (ha, ka, f, origin, mirror) => {
    const k = mirror ? -1 : 1;
    const l1 = k * ha,
      l2 = l1 + k * ka,
      l3 = l2 + k * f;
    const K = add(origin, down(l1, LEN.TH * (m.thigh || 1))),
      A = add(K, down(l2, LEN.SH));
    const foot = front
      ? [[A[0] + k * 2.5, A[1] + 1]]
      : [
          add(A, [LEN.FT * Math.cos(rad(l3)), LEN.FT * Math.sin(rad(l3))]),
          add(A, [-2 * Math.cos(rad(l3)), -2 * Math.sin(rad(l3))]),
        ];
    return [origin, K, A, ...foot];
  };
  const perp = [Math.cos(rad(t)), Math.sin(rad(t))];
  const off = (P, d) => add(P, [perp[0] * d, perp[1] * d]);
  const far = (k) => p[k + "2"] ?? p[k];
  const pose = {
    H,
    S,
    head,
    t,
    nearArm: front
      ? arm(p.sa || 0, p.ea || 0, off(S, 7), false)
      : arm(p.sa || 0, p.ea || 0, S),
    farArm: front
      ? arm(far("sa") || 0, far("ea") || 0, off(S, -7), true)
      : arm(far("sa") || 0, far("ea") || 0, S),
    nearLeg: front
      ? leg(p.ha || 0, p.ka || 0, 0, [hx + 5, hy], false)
      : leg(p.ha || 0, p.ka || 0, p.fa || 0, H),
    farLeg: front
      ? leg(far("ha") || 0, far("ka") || 0, 0, [hx - 5, hy], true)
      : leg(far("ha") || 0, far("ka") || 0, far("fa") || 0, H),
  };
  // Pés no chão (ou ombros apoiados): desloca o corpo inteiro.
  if (m.plant !== undefined || m.anchor) {
    const feet = pose.nearLeg.slice(3).concat(front ? pose.farLeg.slice(3) : []);
    const dy = m.anchor
      ? m.anchor[1] - pose.S[1]
      : GROUND - 1.5 - Math.max(...feet.map((q) => q[1]));
    const dx = m.anchor
      ? m.anchor[0] - pose.S[0]
      : front
        ? 0
        : m.plant - pose.nearLeg[3][0];
    const move = (q) => [q[0] + dx, q[1] + dy];
    pose.H = move(pose.H);
    pose.S = move(pose.S);
    pose.head = move(pose.head);
    for (const k of ["nearArm", "farArm", "nearLeg", "farLeg"])
      pose[k] = pose[k].map(move);
  }
  return pose;
}
function blend(m, x, alt) {
  const p = {};
  const keys = new Set([...Object.keys(m.a), ...Object.keys(m.b)]);
  for (const k of keys) {
    const flip =
      alt &&
      k.endsWith("2") === false &&
      ((m.alt && /^(sa|ea)$/.test(k)) || (m.altLegs && /^(ha|ka|fa)$/.test(k)));
    const v = (a, b, s) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * s;
    p[k] = v(m.a[k], m.b[k], x);
    // Lado oposto em contrafase nos movimentos alternados.
    if (flip) p[k + "2"] = v(m.a[k], m.b[k], 1 - x);
  }
  for (const k of ["ua"]) if (p[k] === undefined) delete p[k];
  return p;
}
const pts = (list) => "M" + list.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L");
function drawPose(m, pose) {
  const front = m.view === "front";
  const [hx, hy] = pose.head;
  const tilt = m.prone ? pose.t + 180 : front ? pose.t : pose.t * 0.4;
  const face = front
    ? `<ellipse class="ear" cx="-6.5" cy="-4" rx="4" ry="2.2" transform="rotate(-25 -6.5 -4)"/><ellipse class="ear" cx="6.5" cy="-4" rx="4" ry="2.2" transform="rotate(25 6.5 -4)"/><circle class="skin" r="7.5"/><circle class="eye" cx="-2.6" cy="0" r="1.2"/><circle class="eye" cx="2.6" cy="0" r="1.2"/><ellipse class="snout" cy="3.6" rx="3" ry="2"/>`
    : `<ellipse class="ear" cx="-4.5" cy="-6" rx="4.2" ry="2.2" transform="rotate(-35 -4.5 -6)"/><path class="antler" d="M-1 -7L-2 -11M1.5 -7L3 -11"/><circle class="skin" r="7.5"/><circle class="eye" cx="3.6" cy="-1" r="1.2"/><ellipse class="snout" cx="6" cy="2.2" rx="2.6" ry="2"/>`;
  const W = pose.nearArm[2],
    W2 = pose.farArm[2];
  let prop = "";
  if (m.cable)
    prop += `<path class="cable" d="M${m.cable[0]} ${m.cable[1]}L${(front ? (W[0] + W2[0]) / 2 : W[0]).toFixed(1)} ${W[1].toFixed(1)}"/><circle class="eq" cx="${m.cable[0]}" cy="${m.cable[1]}" r="3"/>`;
  if (m.prop === "plate")
    prop += `<circle class="plate" cx="${W[0].toFixed(1)}" cy="${W[1].toFixed(1)}" r="6"/><circle class="hub" cx="${W[0].toFixed(1)}" cy="${W[1].toFixed(1)}" r="1.6"/>`;
  if (m.prop === "db")
    prop += front
      ? [W, W2]
          .map(
            (q) =>
              `<rect class="db" x="${(q[0] - 2).toFixed(1)}" y="${(q[1] - 6).toFixed(1)}" width="4" height="12" rx="2"/>`,
          )
          .join("")
      : `<circle class="db" cx="${W[0].toFixed(1)}" cy="${W[1].toFixed(1)}" r="3.6"/>`;
  if (m.prop === "bar")
    prop += `<path class="bar" d="M${(W2[0] - 6).toFixed(1)} ${W2[1].toFixed(1)}H${(W[0] + 6).toFixed(1)}"/>`;
  if (m.prop === "backbar") {
    const c = [pose.S[0] - Math.cos(rad(pose.t)) * 4, pose.S[1] - Math.sin(rad(pose.t)) * 4 + 1];
    prop += `<circle class="plate" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="6.5"/><circle class="hub" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="1.6"/>`;
  }
  if (m.prop === "hipbar")
    prop += `<circle class="plate" cx="${pose.H[0].toFixed(1)}" cy="${(pose.H[1] - 6).toFixed(1)}" r="6.5"/><circle class="hub" cx="${pose.H[0].toFixed(1)}" cy="${(pose.H[1] - 6).toFixed(1)}" r="1.6"/>`;
  if (m.prop === "handle")
    prop += `<rect class="db" x="${(W[0] - 1.5).toFixed(1)}" y="${(W[1] - 5).toFixed(1)}" width="3" height="10" rx="1.5"/>`;
  if (m.prop === "sled") {
    const [, , , toe, heel] = pose.nearLeg;
    const d = [toe[0] - heel[0], toe[1] - heel[1]],
      n = Math.hypot(...d) || 1;
    const u = [d[0] / n, d[1] / n];
    prop += `<path class="eqs thick" d="M${(heel[0] - u[0] * 5 + u[1] * 2.5).toFixed(1)} ${(heel[1] - u[1] * 5 - u[0] * 2.5).toFixed(1)}L${(toe[0] + u[0] * 5 + u[1] * 2.5).toFixed(1)} ${(toe[1] + u[1] * 5 - u[0] * 2.5).toFixed(1)}"/>`;
  }
  if (m.prop === "anklepad") {
    const A = pose.nearLeg[2];
    prop += `<circle class="pad" cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="4"/>`;
  }
  if (m.prop === "kneepad") {
    const K = pose.nearLeg[1];
    prop += `<rect class="pad" x="${(K[0] - 6).toFixed(1)}" y="${(K[1] - 7).toFixed(1)}" width="12" height="4" rx="2"/>`;
  }
  if (m.prop === "kneepads")
    prop += [pose.nearLeg[1], pose.farLeg[1]]
      .map(
        (K, i) =>
          `<rect class="pad" x="${(K[0] + (i ? -8 : 4)).toFixed(1)}" y="${(K[1] - 4).toFixed(1)}" width="4" height="9" rx="2"/>`,
      )
      .join("");
  const legPath = (l) => pts(l.slice(0, 3)) + (l.length > 4 ? pts([l[4], l[3]]) : pts([l[2], l[3]]));
  return `<g class="far">${m.arms ? "" : ""}<path d="${legPath(pose.farLeg)}"/><path d="${pts(pose.farArm)}"/></g>
 <path class="torso" d="${pts([pose.H, pose.S])}"/>
 <g class="near"><path d="${legPath(pose.nearLeg)}"/></g>
 <g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${tilt.toFixed(1)})">${face}</g>
 <g class="near"><path d="${pts(pose.nearArm)}"/></g>${prop}`;
}
// Uma miniatura animada. O desenho é refeito em um único laço compartilhado.
function moveArt(id, cls = "") {
  const key = typeof id === "string" ? id : moveKey(id);
  const m = moves[key];
  return `<svg class="mv ${cls}" data-move="${key}" viewBox="0 0 120 96" role="img" aria-label="Animação do exercício"><path class="floor" d="M6 ${GROUND}H114"/>${m.scene || ""}<g class="fig">${drawPose(m, solve(m, blend(m, 0.5, true), 0))}</g></svg>`;
}
let moveFrame = 0,
  moveLast = 0;
function animateMoves(now) {
  moveFrame = 0;
  const svgs = document.querySelectorAll("svg.mv");
  if (!svgs.length || document.hidden || reduced()) return;
  if (now - moveLast > 33) {
    moveLast = now;
    const cycle = (now % 2600) / 2600;
    // Pausa curta nas pontas do movimento.
    const x = (1 - Math.cos(2 * Math.PI * cycle)) / 2;
    const s = x * x * (3 - 2 * x);
    for (const svg of svgs) {
      const m = moves[svg.dataset.move];
      const fig = svg.querySelector(".fig");
      if (m && fig) fig.innerHTML = drawPose(m, solve(m, blend(m, s, true)));
    }
  }
  moveFrame = requestAnimationFrame(animateMoves);
}
function startMoves() {
  if (!moveFrame && !reduced()) moveFrame = requestAnimationFrame(animateMoves);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) startMoves();
});
// Modelos de semana. Os nomes viram exercícios próprios quando não existem.
const templates = [
  {
    title: "Segunda 🍑 Glúteos e pernas",
    days: "1",
    moves: [
      ["Elevação pélvica", 2, 4, 10],
      ["Agachamento livre", 2, 4, 10],
      ["Stiff barra", 2, 3, 10],
      ["Afundo búlgaro", 2, 3, 10],
      ["Cadeira abdutora", 2, 3, 15],
      ["Panturrilha em pé", 2, 4, 15],
    ],
  },
  {
    title: "Terça 💪 Costas, ombros e braços",
    days: "2",
    moves: [
      ["Puxada na frente", 1, 4, 10],
      ["Remada curvada ou máquina", 1, 3, 10],
      ["Desenvolvimento com halter", 3, 3, 10],
      ["Elevação lateral", 3, 3, 12],
      ["Rosca direta", 4, 3, 12],
      ["Tríceps corda", 4, 3, 12],
    ],
  },
  {
    title: "Quarta 🍑 Posterior e glúteos",
    days: "3",
    moves: [
      ["Levantamento terra romeno", 2, 4, 10],
      ["Elevação pélvica com pausa", 2, 3, 10],
      ["Mesa flexora", 2, 3, 12],
      ["Leg press com os pés mais pra cima", 2, 4, 12],
      ["Cadeira abdutora inclinada", 2, 3, 15],
      ["Panturrilha sentado", 2, 4, 15],
    ],
  },
  {
    title: "Quinta 💪 Peito, costas e braços",
    days: "4",
    moves: [
      ["Supino halter ou máquina", 0, 4, 10],
      ["Crucifixo máquina", 0, 3, 12],
      ["Remada baixa", 1, 3, 12],
      ["Elevação lateral", 3, 3, 12],
      ["Rosca alternada", 4, 3, 12],
      ["Tríceps testa ou corda", 4, 3, 12],
    ],
  },
  {
    title: "Sexta 🍑 Glúteos",
    days: "5",
    moves: [
      ["Elevação pélvica fofa", 2, 3, 12],
      ["Leg press pés altos e abertos", 2, 4, 12],
      ["Afundo no smith", 2, 3, 10],
      ["Ponte de glúteos", 2, 3, 15],
      ["Abdutora drop set", 2, 3, 15],
      ["Panturrilha (a que você gostar)", 2, 4, 15],
    ],
  },
];
const templateAdded = (t) => state.plans.some((p) => p.title === t.title);
function findOrCreate(name, g, s = state) {
  const all = library.concat(s.custom);
  const i = all.findIndex((e) => e.name.toLowerCase() === name.toLowerCase());
  if (i >= 0) return i;
  s.custom.push({ name, g });
  return all.length;
}
function addTemplates(list) {
  const fresh = list.filter((t) => !templateAdded(t));
  if (!fresh.length) return toast("Esses modelos já estão nas suas fichas.");
  for (const t of fresh)
    state.plans.push({
      title: t.title,
      days: t.days,
      moves: t.moves.map(([name, g, sets, reps]) => ({
        id: findOrCreate(name, g),
        sets,
        reps,
        kg: 0,
      })),
    });
  save();
  toast(
    fresh.length > 1
      ? `${fresh.length} fichas adicionadas! Ajuste cargas e séries quando quiser.`
      : "Ficha adicionada!",
  );
}
