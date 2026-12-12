# Auditoria do morHabit

## Diagnóstico e correções

| Sintoma | Causa | Correção |
| --- | --- | --- |
| Compra parecia sumir | O segundo toque alcançava “Tirar” após recriar o botão | Delegação única no painel e bloqueio por 380 ms após a ação |
| Saldo e inventário divergiam após recarregar | A compra alterava a memória antes de gravar | Validar saldo, montar cópia e salvar em uma operação antes de trocar a tela. Devoluções seguem a mesma regra |
| Prévia mudava após a compra | Um temporizador antigo redesenhava o perfil | Cancelar celebração anterior e respeitar a prévia atual |
| Cenário esticado, com bordas vazias e piscadas | Altura fixa, SVG sem proporção, deslocamento sem margem e animação de entrada ao trocar o clima | Moldura 500 × 360, SVG centralizado, parallax limitado e sem animação de entrada no fundo |
| Em telas baixas a academia cobria controles | Painel fixo ocupava grande parte da tela | Rolagem normal em celular e espaço extra abaixo das abas |
| Sono terminava à meia-noite | A condição só verificava o início às 22h | Incluir a madrugada até 6h |
| Hoje desatualizado ao retomar | Relógio de 30 s dependia do foco | Conferir datas locais a cada segundo visível e ao retomar |
| Consumo em segundo plano e efeitos acumulados | Intervalos permanentes, reações e confetes concorrentes | Suspender relógios e fala em abas ocultas, cancelar quadros pendentes e limitar confete |
| Risco de abrir dados padrão com armazenamento cheio | A cópia preventiva era feita antes de carregar o original | Validar primeiro, evitar escritas redundantes e preservar original se a leitura falhar |
| Respostas atrasadas atingiam diálogos novos | Importação assíncrona sem verificar o formulário, eventos de outra aba defasados | Verificar conexão do campo, comparar gravação atual e ignorar eventos obsoletos |
| Atualização podia depender de fechar todas as abas | Cache HTTP no pré-carregamento e pouca verificação na retomada | Revalidar worker e ativos, verificar atualização na retomada e ativar ao toque |
| Teclado, rodapé e legibilidade | Pouca margem de rolagem e controles nativos dependentes do tema do sistema | Margens de foco, área segura, diálogo rolável e controles claros na paleta pastel |

Não encontrei listeners de clique e toque duplicados nem estado de carregamento permanente na loja. A aplicação tem tema claro.

## Testes

- Chromium via Playwright, sessões isoladas. tests/fluxo.py passou para migração, rotina, treino, descanso, recorde, teto, compra, ajustes, carinho, exportação, importação e recarga offline.
- tests/auditoria.py passou para duplo clique, saldo, armazenamento bloqueado e cheio, JSON inválido, redução de movimento, virada de sábado para domingo em America/Sao_Paulo e alternância de abas e cenários nas dimensões 360×640, 390×844, 430×932, 768×1024 e 1280×820. Zero erros de console nos fluxos com clima simulado.
- Em uma cópia servida localmente, alterei o worker com a aba aberta, solicitei atualização e acionei o aviso. A navegação recarregou.
- Não houve teste em iPhone físico. A emulação de dimensões não comprova o comportamento do Safari, do teclado ou das permissões reais.

## Nova auditoria após o quartinho, a água e as coleções

| Caso | Causa e correção |
| --- | --- |
| Toque após sair da decoração não alcançava o pet | A transição global dos botões animava posição e largura durante a troca. Removida do pet e dos móveis. |
| Aviso de atualização no primeiro acesso | O primeiro worker podia passar por waiting. O aviso agora exige uma página já controlada. |
| Guarda-chuva sobre o chapéu | A copa ocupava parte da cabeça. Reposicionada ao lado direito, inclusive na chuva automática. |
| Lembrete atrasado ao salvar ajustes | A atualização ocorria com o diálogo aberto. Reavaliar no fechamento e ao retomar. |
| Prévia de móvel sobre outro objeto | A posição fixa podia estar ocupada. A prévia escolhe uma célula livre. |
| Busca de cidades fora de ordem | Uma resposta antiga podia substituir a atual. Usar apenas a última solicitação. |

A bateria de regressão cobre o esquema 4, a migração do original, dez eventos, as sete variações de quarto, hidratação com desfazer e virada do dia, edição por arraste, treino, troca de cenário, carinho e restauração offline. O teste de coleções percorre a montagem de 1.467.648 combinações de cinco slots, renderiza cada item individualmente e verifica as datas. A inspeção visual foi por amostragem, sem comparação pixel a pixel de todas as combinações. A auditoria de layout inclui também a nova tela do quarto. A revisão foi feita em Chromium com automação e análise visual de capturas, sem aparelho iOS ou teste de entrega real de notificações.
