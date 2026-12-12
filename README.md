# morHabit 🦌

PWA de hábitos e treinos, feita com HTML, CSS, JavaScript e SVG. O nome morHabit acompanha o domínio existente. O cervinho fica por conta de quem cuida dele.

## Comece por aqui

- **Hoje** mostra as tarefas da data selecionada nesta semana. Dê um nome ao cervinho, marque os círculos para concluir tarefas e arraste o dedo sobre ele para fazer carinho. O bônus de felicidade por carinho chega a 5 pontos por dia.
- **Hábitos** mostra a grade semanal de domingo a sábado. Crie uma rotina com cor e emoji, depois associe hábitos a ela no editor. Toque nos dias ou escolha um atalho. Uma alteração vale desde hoje, ou desde amanhã se remover o dia já concluído. Dias livres não quebram sequências. Arquivar mantém o histórico.
- **Treino** inclui biblioteca por grupo, exercícios próprios e fichas por dia. As datas são sugestões, para permitir reposição. A academia acompanha a ficha com halter, agachamento ou polichinelo. Marque a carga real em cada série. Para movimentos sem carga, use zero. O descanso de 60 segundos pode ser pulado. O relógio usa o tempo corrido desde o início, inclusive se a aba ficar fechada. Alertas dependem de o navegador estar ativo. O histórico soma repetições × carga em kg e mostra as dez últimas sessões do exercício. Toque em uma data marcada para filtrar e novamente para limpar.
- **Stats** mostra o mapa dos últimos 28 dias e as contagens da semana móvel. O denominador considera apenas hábitos agendados. O XP inclui treinos.
- **Loja** permite provar antes de comprar e combinar sete categorias. Caramelo é a pelagem padrão. A devolução restitui o valor pago. Se o saldo já foi gasto, devolva um item antes de desfazer uma conclusão.
- **Ajustes** controla nomes, clima, sons, vibração, falas, cenário e backup. Por padrão o som e a vibração ficam desligados. O dia vai das 6h às 17h, o entardecer até as 19h e a noite até as 6h. O cervinho dorme a partir das 22h. Praia, Montanha, Cidade, Boteco da Tia e o Jardim original são gratuitos. Automático alterna diariamente. Um quarto equipado substitui a paisagem até ser retirado ou até trocar de cenário. Na aba Treino a academia tem prioridade.

## Recompensas

| Evento | Moedas | XP |
| --- | ---: | ---: |
| Hábito concluído | 8 | 10 |
| Fechar uma rotina agendada | +6 | 0 |
| A partir da 7ª conclusão seguida, ao marcar hoje | +3 | 0 |
| Série registrada | 1 | 0 |
| Completar todas as séries do exercício | +4 | 10 |
| Treino completo | +8 | 0 |
| Carga acima do recorde anterior | +3 | 0 |
| Primeiro treino completo da semana após treinar na anterior | +5 | 0 |

O teto de treino é 30 moedas por dia. Quatro hábitos diários e uma rotina completa rendem ao menos 266 moedas em sete dias. Itens comuns custam 50–150, raros 200–600, épicos 800–2000 e lendários a partir de 3000. Cada nível exige 100 XP. As evoluções acontecem aos 200, 400 e 600 XP.

## Dados e privacidade

Tudo fica neste navegador e domínio, sem conta ou sincronização. Em Ajustes, exporte JSON antes de limpar o navegador, trocar de dispositivo ou mudar de domínio. Importar substitui os dados após validação. O arquivo contém histórico, compras, fichas, sessão em andamento, preferências e, se usado, local aproximado. Guarde-o em lugar seguro.

A chave local morHabit1 permanece. O esquema 4 migra o formato original, guarda uma cópia em morHabit1.original e mantém agenda diária, 5 moedas por conclusão antiga e preços originais de compra. A migração preserva o histórico das frequências, os valores individuais e o progresso de treino. Se a leitura falhar, a gravação automática fica bloqueada para proteger o original.

O clima usa [Open-Meteo](https://open-meteo.com/) e a busca de cidades usa o serviço de geocodificação da Open-Meteo com dados de GeoNames. São Paulo é o padrão. Só pedimos GPS ao tocar no botão de localização. A consulta envia coordenadas arredondadas a uma casa decimal. Para escolher outra cidade, busque, selecione o resultado e salve. O último boletim continua disponível sem rede, com atualização a partir de 30 minutos. Os horários do jardim seguem o relógio local. Sem previsão, o jardim segue funcionando.

## Executar, testar e publicar

Abra index.html diretamente ou execute `python -m http.server 3333` na raiz e visite http://localhost:3333. O modo arquivo depende das permissões locais do navegador. Instalação, cache offline e localização requerem HTTPS ou localhost. No iPhone, use Compartilhar → Adicionar à Tela de Início.

A Vercel pode importar o repositório privado com preset Other, raiz do projeto e sem instalação nem build. Com a integração ligada à main, cada push nela inicia um deploy. No GitHub Pages, publique a raiz da branch main se o plano permitir. Preserve o domínio de produção para manter o armazenamento. O site é público mesmo com o repositório privado.

Ao adicionar arquivos estáticos, inclua-os em service-worker.js e incremente a versão do cache em cada entrega. O aviso de atualização troca a versão e recarrega o app. Para regenerar os PNGs, use `python icons/generate.py` com Playwright para Python e Chromium disponíveis apenas na máquina de desenvolvimento. O aplicativo não exige dependências.

Para verificar o fluxo completo, rode `python tests/fluxo.py` na raiz com Playwright para Python e Chromium. O teste cria um navegador isolado, simula o clima e compara o estado antes e depois da restauração offline.
