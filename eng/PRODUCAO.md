# @eng.raphaelserra — manual de produção e postagem automática

Tudo do perfil de engenharia fica na pasta `eng/` (não mexer nos arquivos da Palitolândia na raiz do repositório).
- `eng/fila.json`: fila de postagem · `eng/videos/`: vídeos e capas prontos · `eng/temas.md`: temas usados e ideias
- `eng/motor/`: motor de animação (Remotion + React), roteiros, avatar e ferramentas
Instagram: @eng.raphaelserra (Windsor.ai, conector `instagram`, conta id `17841404396456793`).
ATENÇÃO: a conta `17841460341094597` é a da Palitolândia; nunca postar engenharia nela.

## ESTILO NOVO: BRINQUEDO 3D (28/12/2026, dono) — vale mais que Pave.tsx, que o estilo creme e que todo o resto deste manual onde conflitar
Vale pra TODOS os vídeos animados novos do @eng.raphaelserra (rua, máquina e casa). O TESTE DA SEMANA (vagas do Plano 30 dias) continua valendo POR CIMA disto.
- VISUAL: 3D de brinquedo no Remotion com `@remotion/three` (Three.js). Boneco simples de blocos (capacete, colete), máquinas e peças de formas simples, cores fortes, luz e sombra suaves, rua ou casa de bairro como cenário.
- CÂMERA SEMPRE ANDANDO: chega perto da peça que importa, gira, recua. Nunca parada.
- ROTEIRO "UM PROBLEMA DE CADA VEZ": faz do jeito errado → mostra o problema acontecendo → conserta → aparece o próximo problema → conserta... até ficar certo. 3 a 5 consertos (normal: 3 bem explicados).
- LEGENDA NA TELA: 1 palavra por vez, grande, branca com contorno preto, no alto e no centro; palavra-chave em amarelo.
- ETIQUETA COM PINO apontando a peça (ex.: "SEM BASE"): vermelha = problema, verde = conserto. 1 a 3 palavras.
- LEGENDA DO POST: 1 linha de gancho, depois lista de ✅ (um conserto por linha), termina com pergunta A, B ou C. 3 a 5 hashtags. Campo `comentario` = a mesma pergunta A, B ou C.
- Teste por cima: vaga 7 = legenda na tela pequena e embaixo (`top={1330} size={84}`), 6 e 8 = a grande daqui; vagas 9 e 11 (até 30 s) = 3 consertos curtos; vaga 10 (45–60 s) = 5 consertos; vaga 12 = pedido de envio falado no fim (a legenda do post segue com A, B ou C); vaga 13 = pergunta falada no fim.
- Continuam valendo: sem rosto e sem avatar, voz pm_santa, 1º segundo com a cena acontecendo + gancho falado, tela final com fade, sem palavras sensíveis, fatos conferidos em fonte.
- RITMO (dono, 28/12: a 1ª versão ficou "muito rápida e mal explicada"; ele liberou vídeo mais longo): EXPLICAR vale mais que ser curto.
  - Narração calma: `narracao.py ... --vel 1.0 --gap 0.45 --pausa 0.32 --fim 2.4`. Duração padrão 60–75 s (nas vagas que testam duração vale o tempo da vaga: aí corta problema, nunca explicação).
  - Normalmente 3 problemas. Cada um em 3 passos: o que acontece → POR QUE acontece (com comparação do dia a dia, "igual chiclete no sol") → o conserto e por que resolve.
  - O porquê tem que APARECER na tela: close com etiquetas nas partes (ex.: FERRO / ÁGUA / MASSA QUENTE), termômetro, defeito exagerado.
  - Faixa `Passo` embaixo da legenda o tempo todo: "PROBLEMA 1 · GRUDA" → "✓ CONSERTO 1 · MOLHAR".
  - Uma ideia por frase; etiqueta fica pelo menos 1,5 s; câmera andando DEVAGAR (um ponto a cada 2–3 s).
### Como fazer
- Molde: `motor/src/RoloMolhado.tsx` (obra-04). Peças prontas em `motor/src/toy/kit.tsx`: `Boneco`, `Rolo`, `Balde`, `Cone`, `Carro`, `Casa`, `Arvore`, `Poste`, `Termometro`, `Rua`, `Manta` (asfalto que afunda, rasga e muda de cor), `Box`/`Cyl`/`Ball`/`Many` (formas), `Rig`/`curve` (câmera), `Etiqueta`, `Passo`, `Fio`, `Legenda1`, `TelaFinal`, `Som`. De casa em obra (ver `src/QuemManda.tsx`, obra-05): `Flex` (laje que faz barriga), `Tijolos` (parede que sobe e entorta), `Seta`, `CaixaDagua`, `Planta`, `Relogio`. Peça nova que sirva pra outro tema: pôr no kit.
- Tudo é função do quadro `f` (nada de useFrame, Math.random ou relógio). Tempos com `wt(cena, 'palavra')`.
- Câmera: lista `CAM` de [quadro, posição, alvo] em relação à peça principal. Quando a câmera passa de um lado pro outro da máquina, pôr um ponto no meio mais longe (z ≥ 7,5), senão ela raspa na peça.
- Alvo da etiqueta tem que estar VISÍVEL na tela o tempo todo da etiqueta (não atrás de tambor, cone ou meio-fio).
- Prévia: `tools/render.sh still` com uns 24 quadros, OLHAR a folha. Vídeo de 70 s leva uns 25–30 min pra renderizar: rodar em segundo plano e acompanhar `out/render.log`.

## PLANO 30 DIAS (21/12) — aprovado pelo dono; vale mais que todo o resto deste manual e que temas.md onde conflitar
- Ideias: doc "Engenharia reversa do Instagram" (Claude Docs, id 4a8d75d1-9ec5-42cf-a396-520e0771a105), aba "Banco @eng.raphaelserra" (fatos já conferidos; ver "Regras" no topo e "Fontes da conferência"). Número novo = conferir (máx. 3 buscas).
- Ordem (vaga k vai ao ar na data k): 1) #6 qua 23/12; 2) #21 sáb 26/12; 3) #10 seg 28/12; 4) #14 qua 30/12; 5) #26 sáb 02/01; 6) #1 seg 04/01; 7) #11 qua 06/01; 8) #22 sex 08/01; 9) #2 seg 11/01; 10) #16 qua 13/01; 11) #25 sex 15/01; 12) #18 seg 18/01; 13) #5 qua 20/01. Fazer a 1ª vaga cuja ideia não está em fila.json (campo "banco"). Depois: ideias livres do Banco, 3/semana, 1 de cada 3 de casa (#21–#30). Tema repetido em temas.md → próxima ideia livre da mesma faixa.
- "Realistas" (#10, #14, #11, #18): fazer ANIMADAS enquanto o Google Flow estiver desligado.
- Teste (campo "teste" no item da fila): vagas 1–5 gancho (1,3,5 fato impossível; 2,4 "Por que...?"); 6–8 legenda na tela (6 e 8 grande no centro; 7 atual); 9–11 duração (9 e 11 até 30 s; 10 com 45–60 s); 12–13 CTA (12 envio com destino; 13 A ou B).
- SEM ROSTO E SEM AVATAR: sem círculo no canto e na tela final. Tela final: @eng.raphaelserra + "Segue pra ver o próximo", fade.
- Gancho: nunca "#N", episódio, título parado, logo ou lista (nem número de série no cabeçalho). 1º segundo = cena acontecendo + gancho falado e escrito grande.
- Estilos: SUBSTITUÍDO em 28/12 pelo BRINQUEDO 3D (seção acima). Antes: Asfalto (`src/Buraco.tsx`) e creme (`src/Piso.tsx`).
- Fila: campos "banco", "vaga", "data_prevista", "teste". Legenda sem "#N", em lista de ✅ e terminando com A, B ou C (ver ESTILO NOVO), 3–5 hashtags.

## AJUSTES 08/12 (dono) — valem mais que o resto deste manual onde conflitarem
- MISTURA em ciclo de 4 vídeos: 2 PAVIMENTAÇÃO, 1 CASA/REFORMA (trinca, infiltração, mofo, reboco estufando, piso soltando, laje com goteira) e 1 MUNDO DA OBRA
  (máquinas, segurança do trabalho, topografia, profissões, coisas da rua: caçamba, tapume, placa de obra, grua, bueiro). Ver o campo "tipo" dos últimos itens de fila.json
  ("pavimentacao", "casa" ou "obra"). Pavimentação e obra: estilo Pave.tsx (obra: copiar src/Capacete.tsx — tem boneco Worker com capacete de qualquer cor — ou src/Betoneira.tsx, id obra-NN-slug). Casa: molde creme (Verga.tsx/Erros.tsx); se quebrar, Pave.tsx com fundo creme. 3D DO ZERO parado.
- Segurança do trabalho sem palavras sensíveis (nada de morte, acidente fatal, tragédia, sangue ou queda mostrada): "evita que se machuque", "protege".
- Avatar como sempre (círculo amarelo no canto inferior esquerdo, grande na tela final acima do @).
- 1º segundo = imagem do tema ACONTECENDO + pergunta falada e escrita grande. Nunca card parado, logo, lista ou número de itens.
- Fórmula "Por que [coisa que todo mundo VÊ ou OUVE]?" em pelo menos 2 de cada 3. Nunca repetir tema já feito nem parecido em sequência.
- Movimento o tempo todo; pouco texto; legenda palavra por palavra. Capa = cena de ação mais forte + pergunta curta.
- 25–35 s.
- COMPARTILHAR: pedido de envio específico do tema ("Manda pra quem tá com essa trinca em casa"). Nunca genérico.
- COMENTÁRIO: pergunta A ou B curta ligada ao tema, na fala final, legenda e campo comentario. Nunca "Comenta aqui 👇" sozinho.
- Casa: molde creme mais novo = `src/Piso.tsx` (piso em corte, câmera `Cam`, tela final com Seguir; id casa-NN-slug).
- Fila: produzir só se houver menos de 2 itens "pendente". Postagem: 4 Reels/semana (19:40 dom, ter, qui; 21:10 sáb), mesmo vídeo no TikTok.

## FORMATO NOVO (16/11) — vale mais que o resto deste manual onde conflitar
Análise do perfil: os 2 únicos Reels acima de 1 mil views foram os com mais movimento (concreto "tum-tum" 3D e asfalto velho cinza);
os que parecem "slide de aula" (card parado, série creme) ficaram em 100–300 views. Lá fora viraliza o PROCESSO ACONTECENDO
(@civilengineeringdiscoveries: compactação 555 mil, ponte estaiada 810 mil). Por isso:
- SÉRIE CREME PAUSADA (inclusive OBRAS FAMOSAS). Construção/grandes obras vão para a DO ZERO (3D). A tarefa diária faz SÓ PAVIMENTAÇÃO (Pave.tsx).
- Temas "como é feito / como funciona" com processo e máquinas: compactação, fresagem, imprimação/pintura de ligação, CBUQ com vibroacabadora,
  reciclagem, tapa-buraco certo x errado, sinalização horizontal, pavimento de concreto, drenagem, viga Benkelman... Variar; nada parecido em sequência.
- 1º SEGUNDO = AÇÃO (rolo passando, camada caindo, máquina chegando, pista rachando) já com o gancho falado. Nunca abrir com card de título parado.
- MOVIMENTO O TEMPO TODO: a cada frase algo se move. Pouco texto na tela (palavras-chave grandes); legenda palavra por palavra continua.
- CAPA: a cena de ação mais forte + pergunta curta. Não pode parecer slide de carrossel.
- Duração 30–45 s.
### Ajustes 19/11 (análise dos números) — também valem mais que o resto do manual
- FÓRMULA QUE ESTOUROU: os 2 Reels > 1 mil views (concreto "tum tum" 1.339; asfalto velho cinza 1.208; ~31% pulando nos 3 s, ~18 s assistidos)
  são "Por que [coisa que todo mundo VÊ ou OUVE na rua]?". Preferir: algo da pista do dia a dia que a pessoa já reparou e nunca soube o motivo
  (tacha/olho-de-gato, faixa amarela x branca, ranhura no concreto, asfalto mole no calor, formato da lombada, junta na ponte). Pode misturar com
  "como é feito". Pelo menos 1 de cada 2 vídeos nesse formato.
- 3 PRIMEIROS SEGUNDOS: nunca lista, número de itens ou texto longo (vídeos com lista perderam 50–77% nos 3 s). Mostrar a coisa reconhecível,
  se mexendo, + a pergunta.
- COMENTÁRIO: nada de "Comenta aqui 👇" genérico. Pergunta de resposta curta, de escolha (A ou B), ligada ao tema
  (ex. que funcionou: "E o da sua rua, tá preto ou cinza?"). Vale para a fala final, a legenda e o campo comentario.
- Mirar 30–40 s (no TikTok a média assistida é 6–11 s).

## Regras do dono (obrigatórias)
1. Perfil: engenheiro civil explicando obras, construção e pavimentação para leigos. Tom simples, direto e confiável.
2. Narração SEMPRE com a voz `pm_santa`, ritmo dinâmico (`--vel 1.12` e pausas cortadas: o `tools/narracao.py` já faz isso).
3. Gancho forte no primeiro segundo: pergunta ou frase que desperte curiosidade (ex.: "Por que o asfalto do Brasil tem tanto buraco?").
4. A imagem muda A CADA FRASE (corte, novo enquadramento ou nova ilustração). Nada de imagem parada por mais de uma frase.
5. Muitas figuras, efeitos e sons (whoosh, pop, impacto, caixa registradora, chuva, caminhão: `motor/public/*.wav`).
6. Final de verdade (regra do dono, 13/11): a solução/resumo, depois o pedido completo: CURTE, COMENTA, SALVA/MANDA PRA ALGUÉM e SEGUE
   (ex.: "Curte, salva e manda pra quem tá construindo. Comenta aqui como tá a sua obra, e segue pra ver o próximo." /
   "Curte e manda pra quem vive reclamando de buraco. Comenta a sua cidade e segue o perfil."), e então uma tela final com o avatar grande, "@eng.raphaelserra", botão "Seguir" virando "Seguindo ✓",
   "Até o próximo!" e fade para preto (~3 s depois da última fala). Nunca terminar seco.
7. Legenda queimada palavra por palavra (componente `Captions`) — entregar só a versão COM legenda.
8. Avatar ilustrado do Raphael (`src/Raphael.tsx`) narrando no canto inferior esquerdo, boca sincronizada (`mouth_<id>.json`),
   e grande na tela final. Copiar `AvatarCorner`, `mouthAt`, `blinkAt` de `src/Pave.tsx`.
9. Siglas e nomes difíceis: escrever foneticamente só no texto da voz (IBGE → "i bê gê é") usando `voz || legenda` no roteiro.
10. Conferir todo número/fato com WebSearch em fonte confiável (IBGE/SINAPI, ABNT, DNIT, CNT...). Na dúvida, não afirmar ou trocar de tema.
    Estimativas de mercado ditas como "pode", "até", "cerca de".
11. Duração 30–40 s, 1080x1920, 30 fps.
12. Legenda do post CURTA, sem entregar o conteúdo: a pergunta do vídeo + uma pergunta ao público + "Comenta aqui 👇" + hashtags. Ex.:
    "Por que o asfalto do Brasil tem tanto buraco? 🕳️\nComo está a pista na sua cidade?\nComenta aqui 👇\n\n#engenhariacivil #pavimentacao #asfalto ..."
13. Capa 1080x1920 no padrão da série (etiqueta da série, número do episódio, título grande com a palavra-chave destacada,
    ilustração do tema, rodapé com o avatar + "@eng.raphaelserra" + "Engenheiro civil explica"). Conteúdo na faixa central (grade 3:4 do perfil).

## Arquivos baixados no notebook do dono (regra do dono, a partir de 12/11)
Vale para QUALQUER fluxo que baixe arquivo no notebook dele (ex.: cenas do TAAFT pelo navegador, imagens, testes, Reel montado):
- O nome do arquivo baixado SEMPRE começa com `robo-ia_<id>_`, onde `<id>` é o id do item na fila (`fila.json` ou `eng/fila.json`).
  Ex.: `robo-ia_dozero-02-tunel_cena1.mp4`, `robo-ia_dozero-02-tunel_teste_calmo.mp4`. No download pelo navegador, definir o nome no `a.download`.
- Se o fluxo puder escolher a pasta, salvar em `Downloads\robo-ia\<id>\`; senão, direto em `Downloads` com o prefixo acima.
- Nunca salvar arquivo do robô sem esse prefixo: a limpeza semanal (domingo 21:23) só apaga `robo-ia_*` com 7+ dias cujo item já está "postado".
  Arquivo sem o prefixo fica para sempre no notebook.

## Séries e estilos (não misturar)
| Série | Estilo | Base para copiar |
|---|---|---|
| Construção (PATOLOGIAS, CUSTOS DE OBRA, ERROS DE OBRA, FUNDAÇÕES...) | Minimalista premium: fundo creme #F6F3EE, preto #1A1A1A, laranja #D9480F, casas isométricas | `src/Erros.tsx` (mais completo), `src/Custo.tsx`; capas em `src/Capas.tsx` |
| Pavimentação (PAVIMENTAÇÃO) | Asfalto: fundo escuro com textura, faixa amarela correndo na lateral, amarelo #FFC20E, medidor "Condição da pista" | `src/Pave.tsx` (também tem a capa `CapaPave01`) |
| DO ZERO ("Se você...", inspirada no You Made It) | 3D low-poly em corte (three.js), 45–55 s, voz pm_santa 1.15, legenda palavra a palavra, avatar no canto e tela final | `motor3d/`: cenário MONTADO com o KIT (`motor3d/KIT.md`) + story.js do subsolo como modelo |
Proporção dos Reels animados (regra do dono, 13/11 — ele é pós-graduado em pavimentação): de cada 3 vídeos, 2 são de PAVIMENTAÇÃO
e 1 de construção (creme). Ver as últimas linhas de `temas.md` para decidir. Nunca 2 de construção seguidos.
Série creme: PAUSADA desde 16/11 (ver FORMATO NOVO). Antes: ficava COMO ESTÁ (regra do dono, 13/11 — o creme diferencia da série escura: dois assuntos diferentes). Só capriche no gancho.
A série DO ZERO sai 2 vezes por semana (tarefa de segunda e quinta 20:37, posta no dia seguinte, avulsa). Regras novas (dono, 13/11):
- 45–55 s no total (com a tela final). Frases curtas; se passar de 55 s, cortar.
- No 1º segundo, ANTES do "Se você...": a obra PRONTA num giro rápido de câmera (≈1 s) com o selo grande "DO ZERO #N" — dá vontade de ver como chega lá.
- Uma PIADA VISUAL no meio (algo cai, desaba, o operário leva susto, placa "NÃO!"), rápida (≤ 1,5 s) e sem palavra sensível.
- "DO ZERO #N" grande no começo e na capa (N = número do episódio).
- Cenário MONTADO com as peças do KIT (`motor3d/KIT.md`): só modelar peça nova se o tema exigir; se servir para outros temas, acrescentar ao `kit.js`.
MUDANÇA (dono, 16/11/2026) — DO ZERO vira a série principal de construção e GRANDES OBRAS (a série creme foi pausada):
- Motivo: o 3D é o que mais funciona no perfil (concreto "tum-tum" foi o Reel mais visto) e viraliza lá fora (@civilengineeringdiscoveries:
  810 mil views com ponte estaiada, 369 mil com balanço sucessivo, 555 mil com compactação de estrada).
- Agenda (atualizada): a tarefa roda domingo e quarta à noite; o episódio vai ao ar sozinho às 12:40 do dia seguinte (segunda e quinta), Instagram e TikTok,
  postado pela tarefa "Robô – resgate diário" (12:40, posta os itens "agendado"). Não criar tarefa agendada nova.
- Mistura: de cada 3 episódios, 2 de GRANDE OBRA "como se constrói" (ponte estaiada, balanço sucessivo, viaduto, túnel, barragem, prédio alto sobre
  estacas, metrô, porto, pista de aeroporto, torre/edifício famoso do Brasil) e 1 de PAVIMENTAÇÃO/estrada. Sem temas parecidos em sequência.
- 1º segundo = obra PRONTA em movimento (giro de câmera) já com som; nada de tela parada.
- Movimento contínuo: a obra cresce na frente do espectador, etapa por etapa, com máquinas trabalhando.
Fórmula DO ZERO: "Se você [faz do jeito mais simples], você tem um [coisa]" → "Mas…" (problema) → "Então você…" (solução) → "Isso é um [nome técnico]" (6–8 vezes) → revelação ("aquilo que você vê… não é defeito") → 3 itens finais com piada → "Parabéns. Você construiu um ___." → tela final.
Palavras sensíveis: evitar "morte", "morreu", "tragédia" etc. (usar "casos fatais", "vítimas"). Episódios numerados por série.
Produção: 2 vídeos por dia (tarefa diária 02:47), parando quando houver 4 ou mais pendentes na fila.

## OBRAS FAMOSAS dentro da série creme (dono, 15/11) — PAUSADA desde 16/11 junto com a série creme
Os vídeos de construção (creme) ALTERNAM: um creme normal (30–40 s) → o próximo creme é uma OBRA FAMOSA (60–75 s) → normal → famosa...
Para saber a vez: olhe o último vídeo de construção em `temas.md` (linhas "construção"); se ele foi normal, o próximo creme é obra famosa, e vice-versa.
A proporção continua: de cada 3 vídeos, 2 de pavimentação e 1 de construção (creme), nunca 2 de construção seguidos.
- Tema: o PRIMEIRO não riscado da fila "OBRAS FAMOSAS" em `temas.md`. id `construcao-NN-<slug>` (numeração normal da série creme).
- 60–75 s com a tela final, 12–16 cenas, mesmo estilo creme, voz, legenda, avatar e tela final. Etiqueta "OBRAS FAMOSAS · NN"; capa com "OBRAS FAMOSAS" e "#NN".
- Base para copiar: `src/Pisa.tsx` (torre, chão em corte com argila, câmera `at()/camTo`, `TStage`, `Q`, `Stamp`, `Pill`, `Dim`).
  Desenhe a obra UMA vez como componente e mostre-a de vários jeitos (corte, zoom, construção por etapas, antes/depois).
- Roteiro: gancho no 1º segundo + promessa ("e o detalhe mais louco fica pro final") → blocos de ~15 s, cada um terminando com uma mini-curiosidade
  → 1 número que choca (conferido) → a engenharia por trás → o detalhe prometido → pedido completo (curte, comenta, salva/manda, segue) → "Até o próximo!".
- Fatos conferidos (até 5 buscas nesse caso); datas e números com "cerca de", "uns", "quase".
- Vai para a fila normal (status "pendente"), posta no horário diário de sempre.
- Os creme normais (30–40 s) não usam obras famosas do mundo (ficam reservadas para a vez da obra famosa).

## Como produzir um vídeo
1. Ler `eng/temas.md` e `eng/fila.json`. Escolher um tema NÃO usado (preferir a lista de ideias). Pesquisar os fatos.
2. `cd eng/motor && npm install` (≈30 s). Ferramentas Python já vêm em `tools/` (voz baixa o modelo pelo npm na 1ª vez).
3. Escrever `roteiros/<id>.txt`: UMA CENA POR LINHA (6–8 cenas). Primeira cena = gancho; última = solução + "Segue pra mais ... e até o próximo!".
   `<id>` = `<serie>-<NN>-<slug>`, ex.: `pavimentacao-02-tapa-buraco`, `construcao-04-fundacao`.
4. `python3 tools/narracao.py roteiros/<id>.txt <id>` → gera `public/voice_<id>.wav`, `src/timing_<id>.json`, `src/mouth_<id>.json`.
5. Copiar o .tsx da série para `src/<Nome>.tsx`, trocar os imports de timing/mouth/voz para o `<id>`, reescrever as cenas
   (uma componente por cena, tempos com `wt(cena, 'palavra')`), usar `useCam`/`CutFlash` (Pave.tsx) para mudar o quadro a cada frase.
   Criar `src/<id>-index.ts` registrando o Root. Incluir a composição da capa no mesmo arquivo.
6. PRÉVIA ANTES DO RENDER: `tools/render.sh still src/<id>-index.ts <Comp> "q1,q2,..." out/previa` e OLHAR `out/previa/sheet.jpg`
   (texto saindo da tela, sobreposição com legenda/avatar, elementos cortados). Corrigir e repetir.
7. `tools/render.sh video src/<id>-index.ts <Comp> ../videos/<id>.mp4` (≈8 min) e `tools/render.sh capa ... ../videos/<id>-capa.jpg`.
   Conferir 2–3 quadros do MP4 final com ffmpeg.
8. Acrescentar o item em `eng/fila.json` (status "pendente", legenda, comentario), registrar o tema em `eng/temas.md`,
   commit (só arquivos de `eng/`; não versionar node_modules/out/build) e push.

## Armadilhas já resolvidas
- Chromium: `@sparticuz/chromium` + `--chrome-mode=headless-shell` (o `render.sh` já faz). Não rodar `remotion browser ensure`.
- Legenda fica em top 1255; avatar em top 1515 (270 px). Ilustrações principais entre y 300 e 1200 para não brigar com eles.
- O Instagram cobre ~300 px de baixo e a coluna direita (botões): nada importante ali.
- Áudio: sempre passar pelo limitador (`render.sh video` já aplica `alimiter=0.89`).
- Não usar fundo creme na série de pavimentação nem fundo escuro na de construção.

## Como postar (1 Reel animado por dia: 19:40 de domingo a quinta, 21:10 sexta e sábado — horários definidos em 13/11)
1. `git pull`; abrir `eng/fila.json`; pegar o PRIMEIRO item com status "pendente".
2. URLs públicas: `https://raw.githubusercontent.com/raphaelssousa-spfc/palitolandia-midia/main/eng/<campo video>` e `.../eng/<campo capa>`; conferir 200 com curl.
3. Windsor `execute_action`, conector `instagram`, conta `17841404396456793`, ação `create_video_post` com video_url, cover_url, caption = legenda, share_to_feed = true.
4. `create_comment` no media_id com o texto de `comentario`.
5. Marcar "postado", `postado_em` (America/Fortaleza) e `media_id`; commit e push.
6. Fila vazia: não postar e avisar o dono. Falha: tentar 1 vez de novo; depois registrar `erro`, manter "pendente" e avisar.

## Carrosséis (1 por semana: quarta às 12:10 — horário ajustado em 13/11)
Formato 1080x1350 (4:5), 7 a 10 slides, gerados a partir de um JSON — NÃO precisa escrever código:
`eng/motor/carrosseis/<id>.json` → `cd eng/motor && tools/carrossel.sh carrosseis/<id>.json` → `eng/carrosseis/<id>/01.jpg ...`
e a folha de prévia `eng/motor/out/<id>_previa.jpg` (OLHAR antes de publicar: texto estourando, ícone errado).
- `<id>` = `<serie>-cNN-<slug>` (ex.: `pavimentacao-c02-sinais-estrada-ruim`). Exemplo completo: `motor/carrosseis/construcao-c01-sinais-infiltracao.json`.
- `serie`: "construcao" (creme/laranja) ou "pavimentacao" (asfalto/amarelo). `categoria`: etiqueta curta em MAIÚSCULAS. `episodio`: "CARROSSEL #NN".
- Alternar os formatos: CHECKLIST/DICAS (slides "item" numerados, `alerta` ok/atencao/perigo) e PASSO A PASSO (slides "passo").
- Estrutura: 1) "capa" (titulo + destaque = palavra-chave colorida, subtitulo que gera curiosidade, ilustracao)
  2) 5–7 "item" ou "passo" (titulo ≤ 45 caracteres, texto ≤ 110 caracteres, icone) 3) "resumo" (3–4 pontos curtos) 4) "final" (pergunta ao público).
- Ícones disponíveis: casa, rachadura, gota, mofo, bolha, rodape, nariz, salitre, laje, fundacao, tijolo, planta, dinheiro, calendario, regua,
  martelo, capacete, check, alerta, x, estrada, buraco, cone, caminhao, chuva, rolo, sol, lupa, camadas, bueiro, compactador, termometro. (Para um ícone novo, acrescente em `src/Carrossel.tsx`.)
- Fatos conferidos com WebSearch, igual aos vídeos. Legenda do post curta: título + gancho + pergunta + "Comenta aqui 👇" + hashtags.
- Fila: `eng/fila_carrossel.json` (campos: id, status, pasta, imagens [lista de caminhos relativos a eng/], legenda, comentario).
### Regras 19/11 (carrosséis mais interessantes — valem mais que o resto)
Carrossel cresce com SALVAMENTO e COMPARTILHAMENTO. Tema útil pra casa da pessoa (sinais de problema, o que conferir ao comprar/alugar, erros que encarecem reforma, golpes de obra, custos com fonte). Capa que para o dedo: foto/desenho forte + frase de choque ≤ 8 palavras (número, alerta ou contradição), nada de título de aula. Slide 2 segura (promete o que vem). 1 ideia por slide, letra grande, ícone/foto, 🟢🟡🔴. Penúltimo = resumo "PRINTA ISSO". Final: salva + manda pra quem vai reformar/comprar, pergunta A ou B, segue @eng.raphaelserra, orçamento no direct 📩. Legenda: 1 linha de curiosidade + pergunta A ou B + 3 a 5 hashtags; comentário fixado com a mesma pergunta.

### Como postar carrossel
URLs: `https://raw.githubusercontent.com/raphaelssousa-spfc/palitolandia-midia/main/eng/<imagem>` (conferir 200 em todas).
Windsor `execute_action`, conector `instagram`, conta `17841404396456793`, ação `create_carousel_post`, `image_urls` na ordem, `caption` = legenda.
Depois `create_comment` com `comentario`; marcar "postado", `postado_em`, `media_id`; commit e push.

### Referências virais (regra do dono, a partir de 13/11)
Antes de cada carrossel novo:
1. Pesquisar (WebSearch/WebFetch: Instagram, TikTok, Pinterest, Google) os carrosséis MAIS VIRAIS do nicho
   (engenharia civil, construção, reforma, obra, pavimentação, arquitetura) — priorizar os com mais curtidas, salvamentos e compartilhamentos.
2. Escolher um tema que já viralizou e que ainda NÃO está em "Carrosséis já usados" (temas.md). Fazer o MESMO TEMA com conteúdo próprio:
   texto escrito do zero, fatos conferidos, ícones do nosso kit. Nunca copiar frases, imagens, marca ou @ de outro perfil.
3. Design INSPIRADO na referência, não igual: copiar só a ideia (paleta, tipo de capa, ritmo dos slides), ajustando com
   `"cores"` (bg, card, text, grey, acc, ring, pill, pillText) e `"capa_estilo"` ("padrao" ou "centro") no JSON. Se a referência usar um layout
   marcante, pode criar uma variação nova em `src/Carrossel.tsx`, mantendo sempre a identidade do perfil (avatar, @, "arraste →", slide final).
4. Registrar o link da referência no campo `"referencia"` do JSON e em temas.md.

### Fotos reais (preferência do dono)
- Sempre que existir foto real do assunto em `eng/fotos/` (ver `eng/fotos/LEIAME.md`), USE: `"foto": "fotos/<arquivo>.jpg"` na capa
  (vira capa de foto em tela cheia) e nos itens/passos (a foto entra no lugar do ícone).
- O ambiente automático NÃO consegue baixar imagens da internet (bancos de fotos são bloqueados pela rede). Então só use fotos do banco
  `eng/fotos/`. Sem foto adequada, use as ilustrações do kit e, na mensagem ao dono, diga quais 2–3 fotos ajudariam (nome sugerido do arquivo).
- Nunca use foto de outro perfil, nem imagem sem licença livre.

## Horário de postagens avulsas (regra do dono, a partir de 12/11)
Para vídeos fora da fila fixa (ex.: série DO ZERO), SEMPRE:
1. Analisar o melhor horário para AQUELE dia da semana (dados recentes de Buffer/Metricool/mLabs para Reels no Brasil e, quando houver
   histórico suficiente, o alcance por horário do próprio @eng.raphaelserra no Windsor.ai).
2. Conferir a grade já ocupada (list_triggers): @eng.raphaelserra: Reel animado 19:40 (dom–qui) / 21:10 (sex–sáb); carrossel quarta 12:10. Postagem avulsa: de preferência 12:10–13:10 (almoço), longe ~2 h das outras; Palitolândia é outra conta.
   Se o melhor horário chocar ou ficar a menos de ~2 h de outra postagem do mesmo perfil, escolher o próximo horário bom do dia.
3. Marcar o item em eng/fila.json com status "agendado" e "agendado_para" (não "pendente", para não entrar na fila fixa)
   e criar uma tarefa agendada única (create_trigger com run_once_at) que posta só esse item.
4. Avisar o dono do horário escolhido e o porquê em uma linha.

## Motor 3D (DO ZERO): erros do #01 que NÃO podem se repetir
Problemas vistos no DO ZERO #01 (subsolo): partes piscando e coisas narradas que não apareceram. Regras:
1. Nada de clarão branco de tela cheia (corte com flash, raio piscando duas vezes). No máximo um clarão suave (≤ 0,25) e único.
2. Nunca alternar `material.transparent` (ou outra propriedade que muda o shader) entre quadros: o render em sequência ignora e a parede
   fica opaca (foi o que escondeu a armadura). Deixe o material sempre transparent e mude só a opacidade, ou use outro material + needsUpdate.
3. Sem superfícies coplanares (z-fighting = chão "chuviscando"): separar ≥ 3 cm. Câmera com near ≥ 0,2.
4. Luz/sombra FIXA (não seguir o alvo da câmera), senão a sombra "treme".
5. Animações rápidas (pá cavando, vibração de bomba, "VRRRR") com amplitude pequena e frequência ≤ 3 Hz: oscilação rápida vira pisca-pisca.
6. Tudo que a narração CITA tem que estar na tela, grande e em foco DURANTE a frase: entrar ~0,2 s antes da palavra e ficar até o fim da frase,
   dentro da faixa y 300–1150 (abaixo disso ficam legenda, @ e avatar e o objeto some atrás deles — foi o caso da bomba/boia).
   Se o objeto é pequeno (lâmpada, brita, boia), a câmera aproxima nele naquela frase.
7. Os tempos de cada palavra são estimados por sílaba dentro da frase; para eventos visuais importantes use o INÍCIO DA FRASE (exato)
   ou a palavra-chave com folga de 0,3 s para antes.
8. QA obrigatório antes de entregar (ferramentas em `motor3d/`):
   - `python3 qa_palavras.py <mp4> work/timing.json "1:desmor,6:racha,..." folha.jpg` → OLHAR: cada palavra-chave mostra o objeto citado?
   - `python3 qa_piscadas.py <mp4>` → lista trechos suspeitos (confete e texto pulando também aparecem; olhe os quadros seguidos de cada trecho).
   - Corrigir, re-renderizar só os trechos afetados e repetir.
