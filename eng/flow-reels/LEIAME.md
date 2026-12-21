# Reels realistas do @eng.raphaelserra no Google Flow

Formato aprovado em 23/11/2026 (vídeo modelo: eng/videos/flow-01-camadas-estrada.mp4).
**Modelo de capricho aprovado pelo dono em 11/12: eng/videos/flow-07-ferro-espera.mp4 + capa flow-07-ferro-espera-capa.jpg** ("ficou muito boa, caprichou nos detalhes"). Fazer todos nesse nível.
Raphael (clone realista) fala pra câmera numa obra de verdade, como se alguém gravasse;
a câmera sai dele e mostra a etapa (aerial pullback, speed ramp, rack focus, órbita), sempre com a narração contínua.

## AJUSTES 08/12/2026 — pedido do dono (VALEM MAIS que tudo abaixo e que o prompt da tarefa onde conflitarem)
Análise dos números: nos Reels realistas 53–57% pulavam nos 3 primeiros segundos (abaixo de ~33% o Reel passa de 1.100 views).
- **MENOS ROSTO, MAIS TEMA.** O Raphael aparece no máximo em **2 dos 5 clipes** (de preferência o 3 e o 5), e mesmo nesses a câmera sai dele pra mostrar o detalhe. Nos outros clipes: só a obra / o problema / o processo, com a voz dele em off. No prompt desses clipes, troque o trecho do apresentador por: `voiceover narration by the same calm Brazilian Portuguese male baritone voice, speaker NOT visible on screen` e NÃO anexe as fotos de referência.
- **Clipe 1 SEM ele:** abre direto no problema acontecendo (rua afundando, buraco com água, trinca na parede, máquina cavando, asfalto rachando) + a pergunta em off. Nada de rosto, apresentação ou "olá" no começo.
- **Temas (ciclo de 3):** 1 de rua/asfalto, 1 de **casa/reforma** (trinca, infiltração, mofo, reboco estufando, laje com goteira, piso soltando) e 1 do **mundo da obra** (lista do dono 08/12, "etc." = pode achar outros parecidos):
  - Máquinas: retroescavadeira, escavadeira hidráulica, motoniveladora, pá carregadeira, trator de grade, rolo compactador (pé de carneiro, liso, de pneu etc.; o povo chama de "rolo compressor"), guindaste, munk, bomba de concreto, caminhão betoneira, perfuratriz.
  - Segurança do trabalho: por que o capacete tem cores diferentes, linha de vida, cinto paraquedista, tela na fachada, NRs explicadas simples.
  - Topografia: o aparelho no tripé (estação total), a estaca com fita, o drone medindo o terreno, RTK, nivelamento, estaqueamento.
  - Profissões (o que cada um faz): mestre de obra, encarregado, apontador, armador, topógrafo, técnico de segurança.
  - Coisas da rua: caçamba de entulho, tapume, placa de obra, grua, bueiros.
  Sempre coisa que a pessoa VÊ ou já se perguntou. Veja Feitos/Prontos pra saber de qual é a vez.
- Segurança do trabalho sem palavra sensível: nada de "morte", "acidente fatal", sangue ou queda mostrada; fale "protege", "evita que se machuque".
- **Final:** pergunta A ou B + pedido de envio específico do tema (ex.: "Manda pra quem tá com essa trinca em casa").
- **Capa:** o quadro mais forte do PROBLEMA, não o rosto.
- **CAPA (pedido do dono 11/12 — vale mais que o capa.py):** a capa é feita no **ChatGPT** (Chrome do dono, chatgpt.com, já logado). Como pedir: novo chat → anexar a IMAGEM CRUA (o quadro mais forte do problema, sem texto nenhum) → explicar o que a imagem mostra, dizer de que o vídeo fala (resumo das falas, @eng.raphaelserra) e pedir "crie uma capa de Reels do Instagram para esse vídeo, usando esta imagem". NÃO ditar frase, cor, fonte nem layout: deixar o ChatGPT criar. Subir a imagem: copiar o quadro pra /mnt/user-data/outputs/ e usar file_upload no input "Anexar fotos". Baixar: o download do Chrome pede onde salvar → pedir pro dono salvar na Downloads e pegar com device_stage_files. Se a capa não for 9:16, centralizar num fundo 1080x1920 (desfoque da própria capa). SEM o ChatGPT (ninguém no PC): episódio da SÉRIE → eng/flow-reels/capa-padrao.html com "Ep. N · tema" na palavra amarela; vídeo AVULSO → eng/flow-reels/capa-avulso.html (estilo diferente, dono 20/12). capa-padrao.html (bg.jpg = quadro do problema; troque palavra-chave amarela e pergunta; render 1080x1920 com Playwright). NUNCA use o capa.py: tem selo e faixa zebrada, estilo REPROVADO (dono 20/12: "por que a capa está diferente?").
- **Trinca (pedido 08/12):** trinca de janela/porta SEMPRE nasce exatamente no canto do vão e vai em diagonal pra FORA (canto de baixo desce, canto de cima sobe). Escrever isso no prompt. Se o vídeo explica um erro, mostrar o ERRADO (ex.: vão sem verga/contraverga) e, depois que ele fala o problema, o CERTO.
- **Trinca de janela no Flow (aprendido 09/12):** olhar fotos reais no Google antes (busca "trinca canto janela falta de verga"). Foto real = casa simples já rebocada e pintada, janela de aço com grade, trinca fina em zigue-zague saindo do canto do caixilho a ~45° (de cima sobe, de baixo desce). Em parede de tijolo crua o Flow SEMPRE põe verga/faixa cinza em cima do vão, mesmo pedindo "no lintel": pra mostrar "sem verga", usar reboco descascado em volta da janela com os tijolos encostados direto no caixilho. Não pedir "drone filming wall cracking" (sai X gigante e poeira).
- Conferir clipe sem baixar (10/12): abra o clipe e, por javascript, desenhe quadros do <video> num <canvas> fixo na tela e tire print. Download do navegador embutido só chega na Downloads quando alguém clica Salvar no PC.
- **Rolo pé-de-carneiro no Flow (15/12):** pedindo "padfoot sheepsfoot roller" em texto, saiu rolo LISO nas 2 tentativas. Pra máquina específica, subir antes uma foto real dela como referência (sem as fotos do Raphael) e descrever o formato ("drum covered with dozens of protruding rectangular steel pads, NOT a smooth drum"). Gere primeiro o clipe mais difícil e confira antes de gastar o resto do crédito.
- **Download (16/12):** o download do navegador embutido voltou a abrir a janela "Salvar" no PC (sem ninguém, não salva). Dá pra pegar o arquivo dentro da página: antes de clicar 720p, intercepte `URL.createObjectURL` (o Flow cria um Blob video/mp4 de ~9 MB) — mas não há como mandar o blob pro container sem credencial. Sem alguém no PC, o clipe fica só no projeto Flow.
- Conferência: clipe que era só da obra e saiu com pessoa falando pra câmera, ou voz muito diferente → refazer 1 vez.

## SALVAR NO PC (pedido do dono 21/12 — vale pra toda execução)
Todo vídeo feito vai também direto pra pasta da conta no PC: `C:\Users\Eng. Raphael Serra\Desktop\RAPHAEL SERRA\CANAL DARK\ENGENHARIA CIVIL\Eng.RaphaelSerra\VIDEO N` (próximo número livre; VIDEO 4 = flow-12 Ep. 5). Dentro: os clipes 1.mp4…5.mp4, "FINAL - <tema>.mp4", "FINAL - <tema> - com capa.mp4" e "capa - <tema>.jpg". Usar device_commit_files (arquivo > 25 MB: mandar antes com SendUserFile e usar o file_uuid). A pasta já tem acesso liberado.
- Conta extra do Flow: o Chrome do dono (Claude in Chrome) está logado em raphaelssousa@gmail.com, com crédito próprio. O download do Chrome fica como .tmp na Downloads (janela Salvar); dá pra pegar o .tmp com device_stage_files.

## Regras do dono
- Clone com a cara dele, **1,93 m** (uma cabeça mais alto que os peões), jeito **calmo**, voz do próprio Flow, boca natural (sem exagero).
- **Roupa nova a cada tema** (mudar a cor da camisa; anotar em temas usados), sempre com **EPI**: capacete branco, **colete refletivo**, óculos escuros estilo Ray-Ban, botina.
- Som das máquinas baixo por baixo da voz. Sem música, sem texto na tela (a legenda é nossa).
- Tema que **prende e que a pessoa se identifica** (coisa que ela vê na rua/casa). Gancho forte no clipe 1.
- Mostrar o equipamento de verdade como ele trabalha (ex.: caminhão espargidor na velocidade normal, barra com bicos em leque).
- **Compactação: falar sempre "compacta/compactada", NUNCA "aperta/apertada"** (dono 14/12). E no prompt da fala: "He says this line exactly once, no repetition" (clipe saiu com fala repetida).
- **Evitar palavras que a IA pronuncia mal** ("enquanto" saiu "encanto"; "boiam"). Na dúvida, reescreva a frase.
- Última fala = pergunta pra comentar ligada ao tema. Nada de palavra sensível ("morte" etc.).

## Flow (navegador embutido do PC do dono, já logado)
- https://flow.google.com → Novo projeto. Configuração (chip no canto do prompt): **Vídeo · Elementos · 9:16 · Veo 3.1 Lite · x1** (10 créditos/clipe; 50 créditos/dia por conta → **5 clipes por dia**).
- Referência: botão **+** → ícone de upload (o input de arquivo é criado ao clicar; intercepte `HTMLInputElement.prototype.click` e coloque o File) → depois clicar no **nome** da imagem pra anexar. Conferir que o chip continua "720p" (se aparecer 360p, anexou vídeo por engano: remova).
- Fotos de referência: ref/rosto.jpg (rosto), ref/capacete.jpg (capacete/óculos, braços cruzados), ref/corpo.jpg (corpo inteiro). Suba as 3 e anexe as 3.
- Cada clipe leva ~2 min. Dá pra mandar vários seguidos (anexar a referência de novo em cada um).
- Baixar: abra o clipe → ⋮ → Baixar mídia → **720p**. Abre janela "salvar" no PC: o dono salva em `C:\Users\Eng. Raphael Serra\Desktop\RAPHAEL SERRA\CANAL DARK\ENGENHARIA CIVIL\Eng.RaphaelSerra\VIDEO N` (uma pasta VIDEO + próximo número por vídeo/dia). Peça acesso a essa pasta (device_request_folder_access) e pegue de lá com device_stage_files. Sem ninguém no PC, o arquivo fica só como .tmp na Downloads e some.
- Flow aceita só 2 clipes gerando ao mesmo tempo: o 3º envio some sem aviso. Espere um terminar antes de mandar o próximo (14/12).
- Download (14/12): botão direito no card → Fazer o download → 720p cai direto na Downloads do PC com nome em inglês (.mp4); pegue com device_stage_files.
- Sempre **x1** (uma versão por clipe) — pedido do dono.
- Conta nova do Flow pede "Direitos de uso desta imagem" → só o dono pode clicar Concordo.
- Tela final: pergunta longa encavala no "Comenta aqui". Se a 2ª linha passar de ~17 letras, no index.html do endcard use `#q` com left:60px; width:960px; font-size:78px.
- Identificar qual clipe é qual: abra o clipe e clique no (i) "Mostrar informações do recurso" → o prompt aparece (fala entre aspas).
- Roupa: no prompt diga "vest worn over the shirt at all times", "clean dark gray work pants with reflective stripes", "Same outfit in every shot" (sem isso saiu clipe sem colete).
- Roteiro: se o gancho pergunta "por quê?", os clipes 2–4 explicam o PORQUÊ (o erro), e só o 5 mostra a solução. Falar o nome do produto (ex.: "emulsão asfáltica, a cola").

## Prompt (molde)
`Ultra-realistic cinematic 9:16 vertical video, documentary Reel style, golden-hour light, teal-and-orange grade, natural film grain. The presenter is exactly the man in the reference images: same face, salt-and-pepper hair, thick dark eyebrows, short neatly trimmed full beard that covers the cheeks and jaw and ends just below the chin, dark with a gray-white patch in the center of the chin (not long, not pointed, no goatee), white hard hat, black Ray-Ban Wayfarer style sunglasses, <CAMISA E TIPO: polo / short-sleeve button shirt / long-sleeve button shirt>, bright orange high-visibility vest with silver reflective stripes, dark work pants, brown safety boots. He is 1.93 m tall, clearly a head taller than the construction workers around him. Location: <LOCAL>. SHOT: <MOVIMENTO DE CÂMERA E AÇÃO>. He speaks Brazilian Portuguese in a calm warm baritone voice, relaxed natural pace, clear pronunciation, subtle natural lip movements, no exaggerated mouth movement: "<FALA 14–20 palavras>" Background sound: <máquinas>, low under his voice. No music, no subtitles, no text on screen.`

## Montagem
1. Pasta de trabalho com c1.mp4 … c5.mp4 (na ordem) e falas.json (lista com a fala exata de cada clipe).
2. Tela final: copie endcard/ pra uma pasta, troque o texto de `#q` no index.html pela pergunta do vídeo (2 linhas, 2ª em `<em>`) e renderize com HyperFrames:
   `HYPERFRAMES_SKIP_SKILLS=1 npx -y hyperframes render -o <pasta_trabalho>/endcard_raw.mp4` (dentro da pasta do endcard).
3. `python3 montar.py <pasta_trabalho> <saida.mp4>` → legenda palavra por palavra (palavra falada em amarelo, altura do peito, sincronizada pela voz), tela final e volume -14 LUFS.
4. Olhe uma folha de quadros (início com legenda, meio, tela final) antes de entregar.

## Edição com HyperFrames (pedido do dono 05/12 — padrão daqui pra frente)
Molde: eng/flow-reels/hyperframes-ep1 (index.html + compositions/atras|frente|legenda|figuras.html, gen.py, gen_orbit.py).
1. Normalize os 5 clipes (1080x1920, 30 fps, -g 30) e junte em assets/base.mp4.
2. Recorte da pessoa: `npx hyperframes remove-background` (se o onnxruntime-node não instalar: python3 eng/flow-reels/recorte.py base.mp4 cutout.webm u2net_human_seg.onnx — modelo do GitHub do rembg) e depois python3 eng/flow-reels/refinar_recorte.py (tapa buracos, menos tremida).
3. Camadas (z-index): base → atras (palavra) → cutout.webm → frente (mesma palavra) → legenda → figuras → tela final.
4. Palavra gigante: dá um giro 360° (sai de trás, passa grande pela frente, volta) em ~1,8 s com keyframes (NUNCA onUpdate: o render não chama callbacks), para atrás e sobe/cresce devagar. Contorno preto 8 px. Altura = topo do capacete (meça o alfa do recorte). Em close fechado, não use palavra atrás.
5. Cards/figuras NUNCA em cima do rosto: na altura do peito (top ~820) ou acima do capacete.
6. Render: hyperframes render --quality delivery; depois ffmpeg loudnorm -14 LUFS e crf 20.

## Legenda sincronizada (17/12)
montar.py agora usa o tempo REAL de cada palavra (Whisper) em vez de estimar pelo volume. No PC: pip install faster-whisper (modelo via env WHISPER_MODEL, padrao small). Sem Whisper, cai no metodo antigo e avisa no terminal ("metodo antigo"), que pode divergir no comeco. Conferir sempre os 3 primeiros segundos antes de entregar. Nao testado com audio real ainda.

## Notas 17/12
- Download (17/12): botão direito no card → Fazer o download → 720p caiu direto na Downloads de novo (sem janela). Às vezes o 1º clique não pega: repetir passando o mouse no submenu antes.
- Whisper no container: huggingface.co é bloqueado, então o montar.py cai no método antigo. Conferir o começo pela energia da voz (faixa 300–3000 Hz) e pela folha de quadros.
- capa.py: corrigido o filtro do ffmpeg (flags=lanczos vai no scale, não no crop).
- Nome do rolo (dono 17/12): falar "rolo pata de carneiro" (é como chamam na região dele), não "rolo cheio de patas".
- Palavras com "o" que a IA abre errado: "fofa" saiu "fófa", "solta" saiu "sólta". Preferir "mal compactada".
- Caminhão-pipa: pedir "drives AWAY from camera, water ONLY from rear spray bar behind the rear wheels, no water from the front" (saiu jogando água pela frente).
- Ensaio frasco de areia: subir foto real (frasco-de-areia.jpg no projeto) e pedir o frasco de cabeça pra baixo na placa, uma ação só.
- Download no navegador embutido: às vezes abre janela "Salvar" escondida no app; o dono precisa mostrar o navegador (Ctrl+Shift+B) e clicar Salvar. Há uma tarefa no PC que move arquivos da Downloads pra ...\PROJETOS CLAUDE\TENTATIVAS DE RENDA (ex.: ENGENHARIA\CLONE TAAFT): procurar lá também.
- montar.py sem internet pro Whisper: rodar com HF_HUB_OFFLINE=1 (senão trava tentando baixar o modelo).

## Notas 18/12 (remontagem flow-10)
- Whisper no PC: o faster-whisper novo quebra com o "av" instalado no PC ("unexpected keyword argument metadata_errors"). Solução: mandar c1..c5.wav (16 kHz mono) pra pasta e rodar asr_pc.py v2 (lê o wav com numpy, sem av) pelo rodar_whisper.bat; o dono dá os 2 cliques (o controle do computador não deixa rodar .bat).
- montar.py lê palavras.json da pasta de trabalho (chave = nome do clipe, ex. c4.mp4) e usa esse tempo real; o terminal mostra "tempo real das palavras (Whisper)".
- Conferir se o clipe fala SÓ a fala dele: o c2 do flow-10 falava também a frase do c4 (por isso a legenda esticou). Se o Whisper mostrar fala a mais, cortar o clipe na pausa.
- Render HyperFrames em segundo plano é cancelado quando o shell sai: rodar em primeiro plano (timeout ~10 min).

## Notas 21/12 (Flow com tela nova)
- Projeto: botão "Novo projeto" na home; chip "Vídeo · 720p · 8s · x1" abre a config (Vídeo · Elementos · 9:16 · Veo 3.1 Lite · x1).
- Referência: + abre a "Biblioteca" → "Fazer upload" (interceptar HTMLInputElement.prototype.click funciona, 1 arquivo por clique) → clicar no item → "Incluir no comando". O painel já vem com o 1º item (às vezes um VÍDEO) selecionado: sempre clicar na foto certa antes de incluir; se o chip virar 360p, passar o mouse no vídeo anexado e clicar no X.
- Download mais garantido: abrir o clipe → ícone de download no topo → 720p (cai direto na Downloads). Pelo botão direito às vezes não baixa.
- Whisper no container continua bloqueado (cdn do huggingface): legenda pelo método antigo.
- Fala a mais no fim do clipe (21/12): o Veo às vezes começa outra palavra nos últimos 0,5 s e o vídeo corta seco. Conferir a energia da voz no fim de cada clipe e cortar logo depois da última palavra (com afade de 0,25 s).
- ASR no container: modelo Whisper do sherpa-onnx baixa do GitHub (k2-fsa/sherpa-onnx releases, asr-models/sherpa-onnx-whisper-small.tar.bz2; pip install sherpa-onnx). Dá o texto, mas sem tempo por palavra.
