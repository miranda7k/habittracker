// Cada linha reúne seis falas independentes. @ é o nome da pessoa e ~ o do cervinho.
const lines = {
  manhã:
    "Bom dia, @!|O sol acordou comigo!|Cadê meu café?|Abri um olhinho…|Cheirinho de manhã!|Vamos acordar devagar?",
  tarde:
    "Boa tarde, @!|Hora do lanchinho?|Uma pausa pro chá?|Que tarde gostosa!|Estica as perninhas!|Um gole de água?",
  noite:
    "Boa noite, @!|Olha a primeira estrela!|Hora de desacelerar.|Hoje rendeu, hein?|A lua veio nos ver!|Me conta do seu dia?",
  madrugada:
    "A lua ainda está aqui.|Shhh… o mundo dorme.|Trouxe o cobertor?|Sonhando com amoras…|Um carinho e cama?|Já já amanhece.",
  Sol: "Solzinho nas orelhas!|Meu nariz pegou sol!|Que céu limpinho!|Bora passear?|Um banho de luz!|Óculos escuros, por favor!",
  Nuvens:
    "Uma nuvem de pudim!|Cadê o azul?|O céu virou algodão.|Uma nuvem com chifres!|Olha aquela fofinha!|Sombra boa pra ler.",
  Chuva:
    "Pula a poça comigo!|Plim, plim, plim…|Dia de galochas!|Chuvinha no focinho!|Vamos dividir o guarda-chuva?|Cheiro de terra molhada!",
  Trovoada:
    "Um trovão pequenino!|Fica pertinho, @?|O céu toca tambor!|Ouvi um bum!|Vamos ficar no quentinho.|Já já passa!",
  Névoa:
    "Cadê minhas patinhas?|Nuvem baixinha!|Um véu no caminho.|Parece um sonho!|Fica à vista, @!|A névoa me abraçou.",
  calor:
    "Ufa, que calor!|Um picolé cairia bem.|Tem sombra aí?|Preciso de um ventinho!|Água fresquinha, @?|Derreti feito sorvete!",
  frio: "Brrr… que friinho!|O cachecol me abraça.|Cadê a manta?|Chocolate quente?|Patinhas geladas!|Vamos nos aquecer!",
  Praia:
    "Achei uma conchinha!|Vamos contar as ondas?|Areia nas patinhas!|O mar me deu oi!|Castelo de areia?|Brisa nas orelhinhas!",
  Montanha:
    "Ouvi meu eco!|Que vista daqui!|Cheiro de pinheiro!|Subimos juntinhos!|Quase toco o céu!|Achei uma pinha!",
  Cidade:
    "Olha as janelinhas!|Vamos à pracinha?|Conto os postes daqui.|A cidade pisca!|Hoje é dia de passeio!|Vi uma bicicleta!",
  "Boteco da Tia":
    "A tia fez suco!|Cafezinho, @?|Pão de queijo quentinho!|Guardei uma mesa.|Olha o menu de hoje!|A tia mandou um beijo!",
  Jardim:
    "Nasceu uma flor!|Vi uma joaninha.|Grama macia!|Um botão de rosa!|Borboleta no nariz!|Vamos regar as flores?",
  quarto:
    "Lar doce lar!|Almofada fofinha!|Hoje tem pijama?|Amei a decoração!|Meu cantinho favorito!|Cabe mais uma planta?",
  feito:
    "Mandou bem, @!|Um a menos!|Mais um passinho!|Que orgulho de você!|Oba, conseguimos!|Minha barriguinha sorriu!",
  rotina:
    "Rotina completa!|Fechamos o ciclo!|Tudo em ordem, @!|Que ritmo bonito!|Rotina feita com carinho!|Palmas de patinhas!",
  zerou:
    "Zeramos o dia!|Tudo feito, @!|Dia de ouro!|Missão cumprida!|Lista limpinha!|Agora vem descansar!",
  longa:
    "Que sequência linda!|Olha até onde fomos!|Você voltou de novo!|Ritmo de campeão!|Um dia de cada vez!|Continuamos firmes!",
  volta:
    "Que saudade, @!|Você voltou! ♡|Guardei seu lugar.|Recomeçar faz bem.|Vem cá, meu abraço!|Vamos no seu ritmo.",
  treino:
    "Força, @!|Conta comigo!|Respira com calma.|Mais uma série?|Pausa pra água!|Olha meu muque!",
  loja: "Ficou bom em mim?|Que charme!|Pronto pra desfilar!|Olha meu visual!|Amei o presente!|Que mimo lindo!",
  nível:
    "Subi de nível!|Estou crescendo, @!|Meus chifres cresceram?|Ganhei experiência!|Olha meu nível novo!|Mais um degrauzinho!",
  toque:
    "Amo esse carinho!|Mais um pouquinho?|Cafuné perfeito!|Ronrom de cervinho…|Cócegas, @!|Meu coração pulou!",
  Feliz:
    "Estou tão feliz!|Sorriso de orelha a orelha!|Você me faz bem.|Olha meu rabinho!|Que alegria boa!|Quero dar pulinhos!",
  Tristinho:
    "Um abraço ajuda.|Senti sua falta.|Hoje pode ser levinho.|Estou com saudade.|Só um passinho?|Vamos tentar de novo?",
  Dormindo:
    "Zzz… amoras…|Sonhos macios…|Só mais cinco minutinhos.|Boa noite, estrelinha.|Fechando os olhinhos…|Me cobre, @?",
  Neutro:
    "Por onde começamos?|Estou aqui, @!|Sem pressa, tá?|Vamos juntos?|Que tal algo pequeno?|~ na área!",
  Radiante:
    "Que dia incrível!|Estou brilhando!|Estrelas pra você!|Sorriso de sol!|Foi lindo, @!|Que festa boa!",
  0: "~ ainda é bebê!|Olha minhas pintinhas!|Minhas patas são curtinhas!|Um colo, por favor?|Sou uma bolinha!|Vou crescer com você!",
  1: "Olha meus chifrinhos!|Já corro bem!|Cresci mais um tiquinho!|Sou um jovem cervo!|Minhas patas voam!|Bora explorar?",
  2: "Flores nos meus chifres!|Já sou grandinho!|Nasceu uma folhinha!|Que jornada, @!|Meu jardim floresceu.|A primavera mora em mim!",
  3: "Poeira de estrela!|~ virou magia!|Brilho de luar!|Faça um pedido!|Minha luz é sua!|Somos pura magia!",
  recorde:
    "Novo recorde!|Sua força cresceu!|Que marca linda!|Superou sua carga!|Recorde pessoal, @!|Hoje tem medalha!",
};
let recent = [],
  speechTimer,
  lastTalk = 0,
  contexts = [];
function say(context) {
  clearInterval(speechTimer);
  const node = $("#speech");
  if (!state.name) {
    node.hidden = false;
    node.textContent = "Oi! Qual vai ser meu nome?";
    return;
  }
  node.hidden = !!state.mute;
  if (state.mute) return;
  const options = (lines[context] || lines.Neutro)
    .split("|")
    .filter((t) => !recent.includes(t));
  if (!options.length)
    options.push(
      ...[lines.Neutro, lines.Feliz, lines.toque]
        .flatMap((group) => group.split("|"))
        .filter((t) => !recent.includes(t)),
    );
  const line = options[Math.floor(Math.random() * options.length)];
  recent = [line, ...recent.slice(0, 9)];
  lastTalk = Date.now();
  const text = line
    .replaceAll("~", () => state.name)
    .replaceAll("@", () => state.user || "meu bem");
  node.textContent = text;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  node.getAnimations().forEach((a) => a.cancel());
  node.animate([{ scale: ".9" }, { scale: "1.04" }, { scale: "1" }], {
    duration: 330,
  });
  const chars = Array.from(text);
  let n = 0;
  speechTimer = setInterval(() => {
    node.textContent = chars.slice(0, ++n).join("");
    if (n >= chars.length) clearInterval(speechTimer);
  }, 27);
}
function chat(mood, stage, hour) {
  const kind = weatherKind();
  contexts = [
    mood,
    stage,
    hour < 6
      ? "madrugada"
      : hour < 12
        ? "manhã"
        : hour < 18
          ? "tarde"
          : "noite",
    indoors() ? "quarto" : currentPlace(),
  ];
  if (kind)
    contexts.push(
      kind,
      state.weather.temp < 16
        ? "frio"
        : state.weather.temp >= 30
          ? "calor"
          : kind,
    );
  if (indoors())
    for (const entry of state.room.layout) {
      const item = goods[entry.id].name;
      if (lines[item]) contexts.push(item);
    }
  contexts.push(...eventsToday().map((i) => seasons[i][0]));
  if (tab === 4) contexts = ["treino"];
  if (
    !state.name ||
    state.mute ||
    $("#speech").hidden ||
    !lastTalk ||
    Date.now() - lastTalk > 75000
  )
    say(
      mood === "Tristinho" && !lastTalk
        ? "volta"
        : mood === "Dormindo"
          ? mood
          : contexts[Math.floor(Math.random() * contexts.length)],
    );
}
let talkTimeout;
function chatter() {
  clearTimeout(talkTimeout);
  if (document.hidden) return;
  talkTimeout = setTimeout(
    () => {
      if (
        !document.hidden &&
        !$("dialog").open &&
        state.name &&
        !state.mute &&
        Date.now() - lastTalk > 60000
      )
        say(contexts[Math.floor(Math.random() * contexts.length)]);
      chatter();
    },
    90000 + Math.random() * 120000,
  );
}
chatter();
document.addEventListener("visibilitychange", chatter);
