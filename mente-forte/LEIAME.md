# Mente Forte (@mentefortefe) – como fazer e postar um vídeo

TikTok **@mentefortefe** (nome de exibição "Mente Forte | Fé e Superação"), motivação e fé, em português do Brasil.
Esta pasta tem tudo: `tools/fazer.py` (monta o vídeo), `logo.png`, `estado.json` (feitos + fila de temas), `videos/NN-slug/`.

## Regras do dono (valem sempre)
- **BUFFER (30/12/2026):** o create_post agora só aceita vídeo por id. Antes, chame upload_asset (organizationId + url raw do mp4), espere status "ready" e use assets [{"video":{"id":"<id>"}}].
- **SÓ ROTEIRO EMOTIVO COM FÉ (pedido do dono em 30/12/2026; vence as regras de roteiro abaixo onde houver conflito):** todo vídeo novo é emotivo e tem fé, superação, salmo ou passagem bíblica no centro. Nada de humor, ironia ou observação do dia a dia sem fé.
  - Bíblia: Almeida, texto e referência CONFERIDOS em fonte antes de gravar. Conte a cena (quem, onde, o que doeu, a virada) e só depois traga pra vida de quem assiste. Não invente fala nem detalhe que o texto não diz.
  - História real: só fato que está na "fonte" do item. Cenas do Pexels, sem fingir que é a pessoa. Nada de foto ou vídeo de agência, TV ou Olimpíada (nem com crédito).
  - Continua valendo: não repetir versículo, lição, metáfora nem gancho dos últimos vídeos; o molde "Deus viu → versículo → manda pra alguém" segue proibido; final com um pedido só e "E segue o Mente Forte."; 60 a 90 s. Modelo: `videos/21-ate-aqui/video.json`.
  - Os temas antigos (humor, dinheiro, cotidiano) estão em estado.json → `fila_guardada`. NÃO use sem o dono pedir.
- **VOZ PADRÃO = ACHIRD (escolha do dono em 30/12/2026, no lugar da voz 5, que ele achou "estranha"; vence TODAS as regras de voz abaixo):** Google AI Studio, som natural, SEM engrossar.
  1. https://aistudio.google.com/generate-speech no Chrome do dono (sem chave de API, é grátis). Modelo Gemini 3.8 Flash TTS, voz **Achird**, temperatura 1.
  2. Campo Style: "Fale em português do Brasil, sotaque brasileiro, com voz natural de gente de verdade. Emocionado, firme e com energia, como quem conta uma história forte para um amigo e quer que ele não desista. Cresça nas viradas, dê ênfase nas palavras fortes e faça uma pausa curta entre as frases."
  3. Cole o roteiro, uma frase por linha. Versículo por extenso ("Primeiro Samuel sete, doze"); na legenda fica 7:12. Confira na tela que a voz é Achird ANTES de gerar. Baixe o .wav (cai em Downloads).
  4. `bash tools/achird.sh <audio.wav> <pasta>/narracao.mp3` (só acerta o volume). No video.json: "audio": "narracao.mp3". CONFIRA os tempos das frases: o timing.py erra com pausas longas; compare com os trechos de fala e ponha "tempos" na mão (exemplo: videos/21-ate-aqui). Vídeo com menos de 60 s: use "pausas".
  - O limite grátis é curto. Gere UMA vez só, sem teste. Não troque de plano nem ligue cobrança.
  - Sem Chrome, sem acesso à pasta Downloads ou sem limite: use a pm_alex agitada (abaixo) e AVISE o dono.
  - tools/voz5.sh (Fenrir engrossada) está aposentada: não use.
- **VOZ NOVA (pedido do dono em 29/12/2026, vale dos próximos vídeos em diante, vence a regra da pm_santa abaixo):** voz MAIS HUMANIZADA, natural, de gente de verdade, no estilo das vozes dos reels de produtos de venda (ritmo vivo, entonação, respiração), em português do Brasil, sem sotaque de Portugal. A pm_santa só vale se não achar nenhuma voz melhor. Como: gere a narração com a melhor voz pt-BR natural que as ferramentas permitirem (ex.: espaço de TTS do Hugging Face pelo mcp__Hugging_Face__dynamic_space) e entregue ao fazer.py como narração pronta: video.json com "audio": "narracao.mp3" e "tempos": [[início, fim], ...] por frase (o fazer.py já suporta). Ouça/confira os tempos antes de renderizar. Se nenhuma voz nova funcionar, use a pm_santa e AVISE o dono na mensagem final.
- **Voz pelo Google AI Studio (pedido do dono em 30/12/2026, voz com mais emoção):** https://aistudio.google.com/generate-speech . Esta execução na nuvem NÃO alcança esse site (rede bloqueada, sem Chrome). Se a execução tiver o Chrome do dono (tarefa com "Require this computer"), gere a narração lá e salve como narracao.mp3 na pasta do vídeo. Se o dono mandar o áudio pronto, ponha `"audio": "narracao.mp3"` no video.json (sem "tempos": o fazer.py acha os tempos sozinho pelo timing.py) e monte o vídeo normal. Sem nenhum dos dois, use a pm_alex agitada abaixo e AVISE o dono.
- Exemplo de voz agitada (29/12/2026, tom "acorda pra vida", quase gritando): no video.json use "voz":"pm_alex", "vel":1.18 e "voz_fx" (filtro ffmpeg: compressor + brilho + saturação). Veja `videos/20-exemplo-voz-agitada/video.json`. O dono escolheu o roteiro tipo 3 (fé no centro) com essa voz como direção.
- (regra antiga) Voz **pm_santa**, vel 1.0 (padrão do fazer.py). DECISÃO FINAL do dono em 24/12/2026, depois de ouvir umas 30 vozes: fica a pm_santa. Não troque nem ofereça outra sem ele pedir. NÃO use velho2 nem outra voz do Supertonic: o dono ouviu sotaque de Portugal (24/12/2026).
  Legenda queimada no vídeo (sempre a versão com legenda).
- **Roteiro:** veja a seção REGRAS DE ROTEIRO (24/12/2026), que manda em tudo que for texto.
- Tamanho (pedido do dono em 29/12/2026: "um pouco mais longo"): 60 a 90 s (uns 150 a 220 palavras). Cena nova a cada 3–5 s, 14 a 20 cenas. Mais longo não é enrolar: cada frase tem que pesar. Confira que o mp4 final tem entre 60 e 90 s (vale isto no lugar de "30 a 60 s" de qualquer outro trecho, inclusive do prompt da tarefa).
- **Final de verdade**, nunca terminar do nada. Penúltima parte = UM pedido só, ligado ao tema e com destinatário claro
  ("Manda esse vídeo pra ela."). Última frase = "E segue o Mente Forte." (tela final com a logo).
  Use "cta": 1 pra só a última frase ficar na tela da logo; as outras precisam de cena.
- Logo + @mentefortefe embaixo, na zona segura (o fazer.py já faz).
- ESTILO DA LEGENDA (escolha do dono em 24/12/2026, ele achou os antigos muito feios): SÓ dois estilos, REVEZANDO a cada vídeo. No video.json, "estilo":
  **O** palavra grande (texto pequeno, palavra forte grande e dourada) · **P** acende (a frase aparece apagada e acende com a voz).
  Veja o "estilo" do último item em estado.json → feitos: se foi O, use P; se foi P ou outro, use O. NÃO use mais os outros (A a L, M, N, Q, R).
  A legenda fica entre y 900 e 1300 (de 1920): escolha fotos com o rosto na METADE DE CIMA, pra legenda não tampar.
  Teste rápido: `python3 tools/fazer.py <pasta> --previa --estilo O`. Barra dourada de progresso no topo vale pra todos.
  SEM emoji e NADA por cima do meio das fotos (não acrescente outros efeitos).
  No video.json, "efeitos": uma entrada por frase com {"palavra": "<a palavra forte da frase>"} (a que mais pesa: "Deus", "noites", "chorou"...).
- Arquivos de cada vídeo no PC: `C:\Users\Eng. Raphael Serra\Desktop\RAPHAEL SERRA\PROJETOS CLAUDE\TENTATIVAS DE RENDA\MENTE FORTE\NN - <Título sem acento>\`
  (vídeo final, roteiro.txt, legenda.txt, fotos/). Uma pasta nova por vídeo. Não apagar nada do PC.
- Legenda do post: NOVA a cada vídeo, ligada ao tema, jeito de gente falando (sem cara de IA, sem "transforme", sem lista).
  1–2 frases curtas + 1 pergunta que a pessoa queira responder + 5 hashtags do tema. Sem @ de ninguém.
  Não invente história pessoal do dono na legenda ("lá em casa...", "eu fiz...").

## MENSAGEM MAIS IMPACTANTE (pedido do dono em 29/12/2026, vence as regras de roteiro abaixo onde houver conflito)
O dono achou as mensagens "nada a ver" e quer algo MAIS IMPACTANTE. Vale do próximo vídeo em diante, para roteiro E legenda do post.
- Gancho nos 2 primeiros segundos que PARA o dedo: verdade dura, contradição ou imagem forte. Nada de abertura morna.
- Frases curtas, afirmações fortes, uma ideia só, sem enrolação nem humor de piada. Termina com uma frase que fica na cabeça.
- Fé e Deus voltam ao centro quando a ideia pede (tom firme, não fofo). Superação e verdade da vida real em vez de situação cômica do dia a dia.
- Roteiros prontos que já estão na fila (campo "roteiro") NÃO valem mais palavra por palavra: reescreva com este tom, mantendo o tema. Siga o resto (final "E segue o Mente Forte.", 60 a 90 s, sem inventar fato).
- Legenda do post: forte e curta, 1 pergunta que provoque resposta, 5 hashtags.
- Suposição tomada: o dono não escolheu o estilo exato (respondeu só "mais impactante"). Se ele disser outro estilo depois, o que ele disser manda.

## REGRAS DE ROTEIRO (pedido do dono 24/12/2026 — substituem o molde antigo)
O dono cansou de vídeo igual: dor escondida → "Deus viu" → versículo → "manda pra alguém". Esse molde está PROIBIDO como padrão.
1. **Uma ideia central nova por vídeo.** Comece por uma observação, contradição, história ou situação real, não por frase de efeito.
2. **Não repita** lição, conclusão, conflito, metáfora, estrutura, tipo de personagem nem tipo de gancho. Antes de escrever, leia as `frases` dos
   últimos 10 `videos/*/video.json` e compare. Já gastos: "sua hora vai chegar", "Deus não esqueceu", semente que cresce quieta, chorar escondido,
   porta fechada, "você aguentou", abrir com "Quando foi a última vez...". Se a ideia for igual com outras palavras, jogue fora e faça outra.
3. **VONTADE DE COMPARTILHAR (o mais importante).** Quem assiste tem que pensar numa PESSOA. O campo "destinatario" diz quem é. O vídeo fala o que
   quem assiste não consegue dizer pra essa pessoa. História bonita sobre um estranho não basta. Detalhe pequeno e concreto emociona mais que discurso
   (modelo aprovado: `roteiros/audio-da-sua-mae.json`, a frase do pão).
4. **Varie o formato** (história com reviravolta, parábola, humor, conta, fato histórico, conversa, pergunta, 1ª pessoa) e a **emoção** (humor, nostalgia,
   indignação, ternura, espanto, melancolia, gratidão). Nem tudo é superação. Siga "emocao" do item da fila.
5. **Fé** só onde a ideia pede. Não é obrigatório ter versículo. Se tiver, Almeida, curto e certo, com livro e número.
6. **Não invente** pesquisa, dado nem fato. Fato histórico só conferido em fonte. Caso inventado: "um homem", nunca "um amigo meu".
7. Não transforme tudo em ordem pra mudar de vida. O final pode ser pergunta, descoberta, riso ou silêncio.
8. Português bonito: "você a ama", não "ama ela". Sem cacofonia. Frase curta, jeito de gente falando.
9. **Territórios em rodízio** (nunca dois iguais seguidos): Tempo, Dinheiro, Disciplina, Filosofia, Histórias, Provocação, Superação, Cotidiano.
10. Teste final: "eu mandaria isso pra alguém? pra quem?" Sem resposta na hora, reescreva.
- **Roteiro pronto:** item da fila com "roteiro" → use as `frases`, `efeitos`, `pausas`, `cta` e `legenda` desse arquivo PALAVRA POR PALAVRA. Só escolha as cenas (campo "cenas" ajuda).
- **Pausas:** `"pausas": {"12": 2.0}` no video.json põe 2 s de silêncio depois da frase 12 (começa em 0). Use nas viradas.
- Vírgula, dois-pontos e aspas no meio da frase podem. Mas só UMA frase (um ponto final) por item.
- **IMAGENS SÓ DO PEXELS (decisão do dono em 26/12/2026):** vídeos e fotos do Pexels em todos os vídeos novos. Nada de Google Flow/Veo/IA. O 17 (feito em Veo) ficou no ar, mas é exceção. Item "pronto" que não seja Pexels: não poste, refaça com Pexels.
- Imagens: gente de verdade, mãos, cozinha, janela, rua. Nada de paisagem genérica. Cena tem que combinar com a frase.

## Passo a passo
0. PENDENTE PRIMEIRO: se houver item em `estado.json` → feitos com `postado_em` null, o vídeo já está pronto na pasta dele. NÃO faça outro: poste esse (mp4 + legenda.txt), ponha a data em `postado_em` e encerre.
1. Tema: o 1º de `estado.json` → `fila_temas` (tem territorio, titulo, ideia, emocao, destinatario e às vezes "roteiro" pronto).
   **Item com "data" (AAAA-MM-DD, America/Fortaleza):** só vai ao ar nesse dia. Se hoje é a data de algum item, ele passa na frente de todos.
   Se o 1º da fila tem data futura, pule e pegue o próximo sem data. Se a data já passou e ele não foi postado, volta a ser item normal (menos tema de réveillon: tire da fila).
   **Item com "pronto":** o vídeo JÁ ESTÁ MONTADO nessa pasta (mp4 + legenda.txt). NÃO refaça nada: pule direto pra postagem com a legenda dele e,
   no estado.json, passe pra `feitos` com o num, titulo, pasta, legenda e estilo do item. Isso vale mesmo que o item não tenha "roteiro".
   Se a fila acabar, crie ideias novas seguindo as REGRAS DE ROTEIRO e o rodízio.
2. Roteiro: escreva `video.json` (modelo: `videos/16-a-cadeira-vazia/video.json`): `num`, `titulo`, `estilo`, `frases`, `efeitos`
   (uma {"palavra": ...} por frase), `clipes` (toda frase antes do CTA precisa de cena), `cta`, `pausas`.
3. Fotos: ache IDs no Pexels com WebSearch (`site:pexels.com/photo <termo em inglês>`) ou pelo navegador embutido do PC
   (`fetch('/search/<termo>/?orientation=portrait')` numa aba do pexels.com e pegue `/photo/...-<ID>/`).
   Baixe pelo servidor: `curl -o clipes/N_nome.jpg "https://images.pexels.com/photos/<ID>/pexels-photo-<ID>.jpeg?auto=compress&cs=tinysrgb&w=2000"`.
   **VÍDEOS (pedido do dono em 24/12/2026: usar vídeo também, sempre que achar um bom):** a maior parte das cenas em vídeo; foto só onde não achar vídeo que combine.
   IDs por WebSearch com allowed_domains ["pexels.com"] e "pexels video <termo em inglês>" (links `/video/...-<ID>/`; as páginas do site dão 403, use só o ID).
   Baixe com `curl -sL -o ID.mp4 "https://www.pexels.com/download/video/<ID>/"` numa pasta temporária (arquivo grande, NÃO vai pro repositório), tire quadros e OLHE.
   Corte só o trecho usado (duração da frase + 1 s) pra `clipes/N_nome.mp4`: `ffmpeg -ss X -t Y -i ID.mp4 -an -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p`.
   Se o download for bloqueado, faça só com fotos e avise o dono. Modelo pronto: `videos/16-a-cadeira-vazia/`.
   OLHE cada foto (folha de miniaturas): tem que combinar com a frase, vertical ou recortável, sem marca, sem texto, sem famoso. Gente brasileira/latina quando der.
4. `python3 tools/fazer.py <pasta> --previa` → OLHE `previa.jpg` (texto legível, nada cortado, foto certa em cada frase).
   Depois `python3 tools/fazer.py <pasta>` → `<pasta>/mente_forte_NN.mp4`. O 1º uso baixa o modelo de voz pelo npm (~200 MB).
5. Salve `videos/NN-slug/` (mp4 + video.json + legenda.txt), commit e `git -c push.negotiate=true push` (pull --rebase antes).
   URL pública: `https://raw.githubusercontent.com/raphaelssousa-spfc/palitolandia-midia/<sha>/mente-forte/videos/NN-slug/mente_forte_NN.mp4` (confira 200 com curl).
6. Copie pro PC (device_commit_files; arquivo em /mnt/user-data/outputs/ primeiro; mp4 até 25 MB).
7. Postar no TikTok pelo navegador embutido do PC (já logado na conta @mentefortefe):
   - abra `https://www.tiktok.com/tiktokstudio/upload?from=webapp`, espere ~8 s;
   - o TikTok Studio bloqueia fetch de outro site (CSP). Truque: passe o arquivo por uma página do MESMO site sem bloqueio e guarde no IndexedDB:
     a) navegue a aba para `https://www.tiktok.com/robots.txt` e rode:
     ```js
     const b = await (await fetch(URL_RAW)).blob();
     const db = await new Promise((r,j)=>{const q=indexedDB.open('mfup',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
     await new Promise((r,j)=>{const tx=db.transaction('f','readwrite');tx.objectStore('f').put(b,'video');tx.oncomplete=r;tx.onerror=()=>j(tx.error);}); b.size
     ```
     b) navegue para `https://www.tiktok.com/tiktokstudio/upload?from=webapp`, espere ~8 s e rode:
     ```js
     const db = await new Promise((r,j)=>{const q=indexedDB.open('mfup',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
     const b = await new Promise((r,j)=>{const g=db.transaction('f').objectStore('f').get('video');g.onsuccess=()=>r(g.result);g.onerror=()=>j(g.error);});
     const f = new File([b], "mente_forte_NN.mp4", {type: "video/mp4"});
     const i = document.querySelector('input[type=file]');
     const dt = new DataTransfer(); dt.items.add(f); i.files = dt.files;
     i.dispatchEvent(new Event('change', {bubbles: true})); b.size
     ```
   - a tela é estreita: use resize_window 1400x900 pra ver tudo (e volte com preset "desktop" no fim). Feche o aviso "Veja a prévia… Entendi" se aparecer;
   - espere aparecer "Enviado"; clique no campo Descrição (contenteditable), ctrl+a, digite a legenda (hashtags uma a uma com espaço);
     confira com `document.querySelector('[contenteditable=true]').innerText`;
   - "Quando publicar" = Agora, "Quem pode ver" = Todos; clique **Publicar**; confira em `/tiktokstudio/content`.
     "Conteúdo sob análise" é normal (o TikTok revisa e libera sozinho).
8. Atualize `estado.json` (item em `feitos` com postado_em e legenda; tire o tema da fila). Commit e push.

## Histórico
- 06 Minha paz é inegociável (clipes de vídeo do Pexels) – 24/11/2026
- 07 Ninguém viu (fotos do Pexels, 1º com o fazer.py) – 03/12/2026
