# morHabit 🦌

PWA de hábitos e treinos, feita com HTML, CSS, JavaScript e SVG. O nome morHabit acompanha o domínio existente. O cervinho fica por conta de quem cuida dele.

## Comece por aqui

- **Hoje** mostra as tarefas da data selecionada nesta semana. Dê um nome ao cervinho, marque os círculos para concluir tarefas e arraste o dedo sobre ele para fazer carinho. O bônus de felicidade por carinho chega a 5 pontos por dia.
- **Hábitos** mostra a grade semanal de domingo a sábado. Crie uma rotina com cor e emoji, depois associe hábitos a ela no editor. Toque nos dias ou escolha um atalho. Uma alteração vale desde hoje, ou desde amanhã se remover o dia já concluído. Dias livres não quebram sequências. Arquivar mantém o histórico.
- **Treino** inclui biblioteca por grupo, exercícios próprios e fichas por dia. Cada exercício tem uma animação própria do cervinho, desenhada em SVG e reconhecida pelo nome, inclusive nos exercícios criados por você. Toque nela para ver dicas de execução. A ficha do dia aparece primeiro. Em Modelos prontos, uma semana de segunda a sexta alternando inferiores e superiores entra com um toque, criando os exercícios que faltarem. As datas são sugestões, para permitir reposição. A academia acompanha a ficha com halter, agachamento ou polichinelo. Marque a carga real em cada série. Para movimentos sem carga, use zero. O descanso de 60 segundos pode ser pulado. O relógio usa o tempo corrido desde o início, inclusive se a aba ficar fechada. Alertas dependem de o navegador estar ativo. O histórico soma repetições × carga em kg e mostra as dez últimas sessões do exercício. Toque em uma data marcada para filtrar e novamente para limpar.
- **Stats** resume a taxa dos últimos 30 dias (comparada aos 30 anteriores), a sequência atual, o recorde e os feitos do mês. Há barras dos últimos 7 dias, calendário de 12 semanas, um cartão por hábito com sequência, recorde, taxa de 30 dias e os últimos 14 dias, a taxa por dia da semana e por mês. O denominador considera apenas hábitos agendados, e o dia de hoje só entra depois de concluído. O XP inclui treinos.
- **Loja** mostra cada item em miniatura sobre o cervinho, com cor e brilho por raridade. Toque na miniatura para provar. É possível combinar sete categorias. Caramelo é a pelagem padrão. A devolução restitui o valor pago. Se o saldo já foi gasto, devolva um item antes de desfazer uma conclusão.
- **Ajustes** controla nomes, tema (automático, claro ou escuro; o botão de sol/lua no topo troca com um toque), clima, sons, vibração, falas, cenário e backup. Por padrão o som e a vibração ficam desligados. O dia vai das 6h às 17h, o entardecer até as 19h e a noite até as 6h. O cervinho dorme a partir das 22h. Praia, Montanha, Cidade, Boteco da Tia e o Jardim original são gratuitos. Automático alterna diariamente. Um quarto equipado substitui a paisagem até ser retirado ou até trocar de cenário. Na aba Treino a academia tem prioridade.

## Recompensas

| Evento | Moedas | XP |
| --- | ---: | ---: |
| Hábito concluído | 8 | 10 |
| Meta de água, uma vez ao dia | 10 | 10 |
| Medalha de presença em cada temporada | Grátis | 0 |
| Fechar uma rotina agendada | +6 | 0 |
| A partir da 7ª conclusão seguida, ao marcar hoje | +3 | 0 |
| Série registrada | 1 | 0 |
| Completar todas as séries do exercício | +4 | 10 |
| Treino completo | +8 | 0 |
| Carga acima do recorde anterior | +3 | 0 |
| Primeiro treino completo da semana após treinar na anterior | +5 | 0 |

O teto de treino é 30 moedas por dia. Quatro hábitos diários e uma rotina completa rendem ao menos 266 moedas em sete dias. Itens comuns custam 50–150, raros 200–600, épicos 800–2000 e lendários a partir de 3000. Cada nível exige 100 XP. As evoluções acontecem aos 200, 400 e 600 XP.

## Dados e privacidade

Tudo fica neste navegador e domínio, sem conta ou sincronização. A escolha de tema fica em morHabit1.theme, fora do backup. Em Ajustes, exporte JSON antes de limpar o navegador, trocar de dispositivo ou mudar de domínio. Importar substitui os dados após validação. O arquivo contém histórico, compras, fichas, sessão em andamento, preferências e, se usado, local aproximado. Guarde-o em lugar seguro.

A chave local morHabit1 permanece. O esquema 7 migra o formato original, guarda uma cópia em morHabit1.original e mantém agenda diária, 5 moedas por conclusão antiga e preços originais de compra. A migração preserva o histórico das frequências, os valores individuais e o progresso de treino. Se a leitura falhar, a gravação automática fica bloqueada para proteger o original.

O clima usa [Open-Meteo](https://open-meteo.com/) e a busca de cidades usa o serviço de geocodificação da Open-Meteo com dados de GeoNames. São Paulo é o padrão. Só pedimos GPS ao tocar no botão de localização. A consulta envia coordenadas arredondadas a uma casa decimal. Para escolher outra cidade, busque, selecione o resultado e salve. O último boletim continua disponível sem rede, com atualização a partir de 30 minutos. Os horários do jardim seguem o relógio local. Sem previsão, o jardim segue funcionando.

## Executar, testar e publicar

Abra index.html diretamente ou execute `python -m http.server 3333` na raiz e visite http://localhost:3333. O modo arquivo depende das permissões locais do navegador. Instalação, cache offline e localização requerem HTTPS ou localhost. No iPhone, use Compartilhar → Adicionar à Tela de Início.

A Vercel pode importar o repositório privado com preset Other, raiz do projeto e sem instalação nem build. Com a integração ligada à main, cada push nela inicia um deploy. No GitHub Pages, publique a raiz da branch main se o plano permitir. Preserve o domínio de produção para manter o armazenamento. O site é público mesmo com o repositório privado.

Ao adicionar arquivos estáticos, inclua-os em service-worker.js e incremente a versão do cache em cada entrega. O aviso de atualização troca a versão e recarrega o app. Para regenerar os PNGs, use `python icons/generate.py` com Playwright para Python e Chromium disponíveis apenas na máquina de desenvolvimento. O aplicativo não exige dependências.

Para verificar o fluxo completo, rode `python tests/fluxo.py` na raiz com Playwright para Python e Chromium. O teste cria um navegador isolado, simula o clima e compara o estado antes e depois da restauração offline.

## Quartinho, água e coleções

**Meu Quartinho** fica na casinha do cabeçalho. Aconchego, Praia, Montanha, Cidade, Boteco da Tia, Espaço e Jardim compartilham o mesmo layout para que a troca de tema não desmonte a decoração. A janela segue o horário local e o clima. Os dois fundos antigos continuam disponíveis como cores de parede. Em Ajustes, escolha Meu quartinho, Cenário do dia ou uma paisagem fixa.

Em Loja → Móveis, prove e compre uma peça. Em Decorar, toque no nome para posicionar ou selecionar. A grade tem 5 colunas e 4 linhas, com limite de 10 peças. Arraste ou use as setas, toque para espelhar e use Guardar para voltar ao inventário. Remover e devolver restitui o preço pago. A caminha funciona à noite. Sofá, aquário e bola atraem o cervinho durante o dia.

**Água** começa com meta de 2.000 ml, copo de 200 ml e lembretes desligados. Ajustes → Água e lembretes aceita tamanhos personalizados, intervalo de 30 a 180 minutos e janela no mesmo dia. Escolha uma janela maior que o intervalo. A contagem recomeça após beber. O app avisa ao voltar se houver lembrete atrasado dentro da janela. Não há servidor de Web Push. A notificação local só é tentada com suporte e permissão enquanto a página está ativa. No iPhone não conte com alertas em segundo plano. Sons e vibração usam os ajustes gerais.

A meta marca automaticamente o primeiro hábito agendado cujo nome mencione água ou hidratação. A recompensa desse hábito segue a tabela normal. Desfazer um copo mantém o prêmio do dia e a conclusão, evitando pagamentos repetidos. Stats mostra os últimos sete dias, incluindo dias sem registros.

**Coleções** usa o calendário local de js/colecoes.js. As datas são inclusivas e fixas, inclusive para festas móveis. Natal vai de 01/12 a 06/01 e Ano Novo de 26/12 a 10/01. Também há Carnaval, Páscoa, Festa Junina, Dia das Bruxas e as quatro estações. As peças compradas continuam no guarda-roupa fora da temporada. A primeira visita em cada evento concede uma medalha vestível exclusiva, sem valor de revenda. A contagem regressiva usa a hora local. Os óculos 2027 são uma lembrança desta edição.

A migração acrescenta o quarto na versão 5, a hidratação na 6 e as conquistas de temporada na 7. A exportação JSON cobre os três. Os IDs numéricos de peças são persistentes. Ao ampliar o catálogo, acrescente peças no final e preserve os índices anteriores.

Para a revisão técnica, rode também `python tests/auditoria.py` e `python tests/colecoes.py`. Consulte BUGS.md para detalhes dos testes e limitações.
