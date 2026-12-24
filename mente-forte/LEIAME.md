# Mente Forte (@mentefortefe) – como fazer e postar um vídeo

TikTok **@mentefortefe** (nome de exibição "Mente Forte | Fé e Superação"), motivação e fé, em português do Brasil.
Esta pasta tem tudo: `tools/fazer.py` (monta o vídeo), `logo.png`, `estado.json` (feitos + fila de temas), `videos/NN-slug/`.

## Regras do dono (valem sempre)
- Voz **velho2** (homem mais velho), escolha do dono em 24/12/2026. Já é o padrão do fazer.py; não ponha `"voz"` nem `"vel"` no video.json. Antes: pm_santa (e pf_dora nos vídeos 13–15).
  Ela fala devagar (uns 2,5 palavras por segundo): roteiro de no máximo **85 palavras** no total, com o CTA, pra caber em 35 s. Evite vírgula, ponto e vírgula e dois-pontos no meio das frases (o timing pode cortar a frase em duas).
  Baixa ~200 MB do npm no 1º uso. Se o download falhar, use `"voz": "pm_santa"` no video.json, poste assim mesmo e avise o dono. Legenda queimada no vídeo (sempre a versão com legenda).
- **Gancho forte** na 1ª frase (frase curta que prende: "Ninguém viu o que você aguentou.", "Antes de desistir, escuta isso.").
- Tamanho (pedido do dono 04/12): vídeos de uns 30 s (28–35 s). Umas 10 frases de conteúdo + 2 de CTA, 7 a 8 fotos (troca de cena a cada 3–5 s).
  Estrutura: gancho forte → a dor (2–3 frases) → a virada com fé (versículo ou frase forte) → o que fazer agora → esperança → CTA. Frases curtas, português simples, nada de clichê de coach.
- **Final de verdade**, nunca terminar do nada. As 2 últimas frases são sempre o CTA:
  penúltima = pedido de interação ligado ao tema ("Comenta amém e manda pra quem precisa ouvir isso." / "Manda esse vídeo pra quem precisa ler isso hoje."),
  última = "E segue o Mente Forte." (a tela final mostra a logo grande e @mentefortefe).
- Logo + @mentefortefe embaixo, na zona segura (o fazer.py já faz).
- ESTILO DA LEGENDA MUDA A CADA VÍDEO (pedido do dono 03/12: "sempre mudando, sempre visando prender a atenção"). No video.json, "estilo" = uma letra:
  I mistura (palavra forte gigante em letra de livro dourada, resto pequeno) · A dourado (palavras fortes douradas) · B caixa amarela (maiúsculas, palavra forte num fundo amarelo)
  C uma palavra por vez (gigante, no ritmo da fala) · D pílula escura (faixa escura atrás) · E livro (itálico entre aspas, ótimo pra versículo)
  F brilho (letra alta com brilho dourado, cara de cinema) · G karaokê (a palavra falada acende em verde) · H caixa branca (texto preto em faixa branca)
  K contorno (letra grossa com borda amarela) · L empilhado (pedaços em tamanhos diferentes, palavra forte gigante dourada).
  Escolha o que COMBINA com o tema: versículo/oração → E ou I; dor, saudade, cansaço → I, D, E ou G; virada, força, desafio → K, F, L, C ou B; reflexão calma → D, H, G ou A.
  Nunca repita o estilo dos 2 últimos vídeos (veja "estilo" em estado.json → feitos). Gancho forte pede estilo forte (C, K, L, B) quando o tema deixar.
  Teste rápido: `python3 tools/fazer.py <pasta> --previa --estilo X`. Barra dourada de progresso no topo e logo embaixo valem pra todos.
  SEM emoji e NADA por cima do meio das fotos (não acrescente outros efeitos).
  No video.json, "efeitos": uma entrada por frase com {"palavra": "<a palavra forte da frase>"} (a que mais pesa: "Deus", "noites", "chorou"...).
- Arquivos de cada vídeo no PC: `C:\Users\Eng. Raphael Serra\Desktop\RAPHAEL SERRA\CANAL DARK\MENTE FORTE\NN - <Título sem acento>\`
  (vídeo final, roteiro.txt, legenda.txt, fotos/). Uma pasta nova por vídeo. Não apagar nada do PC.
- Legenda do post: NOVA a cada vídeo, ligada ao tema, jeito de gente falando (sem cara de IA, sem "transforme", sem lista).
  1–2 frases curtas + 1 pedido de comentário + 5 a 7 hashtags (#fe #superacao #reflexao #motivacao + 2–3 do tema). Sem @ de ninguém.

## TOM EMOCIONAL (pedido do dono 18/12/2026 — manda mais que qualquer número de frases acima ou no texto da tarefa)
O dono achou os vídeos genéricos, fracos e sem gancho. Cada vídeo agora tem que TOCAR O CORAÇÃO: fazer refletir, chorar, pensar e compartilhar.
- Nada de frase de efeito solta nem clichê de coach ("seu limite é mentira", "o limite de hoje é o aquecimento de amanhã" = exemplo do que NÃO fazer).
- Conte uma CENA concreta e humana, em 2ª pessoa, com detalhe que a pessoa reconhece e sente na garganta:
  a mãe que fingiu que já tinha comido, o pai que nunca disse "eu te amo" mas acordava às 4h, ligar pra alguém que não atende mais,
  o quarto escuro depois de chorar baixinho pra ninguém ouvir, a oração que você faz sem saber o que pedir, a cadeira vazia na mesa.
- Estrutura: 1) gancho que dá um nó (uma verdade dolorosa ou pergunta que ninguém faz: "Quando foi a última vez que alguém te perguntou se você está bem de verdade?")
  → 2) a cena específica (3–4 frases curtas, sensoriais) → 3) a virada: Deus estava ali / você não estava sozinho (versículo da Almeida CURTO e certo, com livro e número)
  → 4) uma frase final que fica ecoando (verdade simples, sem moral de professor) → 5) CTA pessoal: "Manda pra alguém que você ama / pra quem tá passando por isso" + "E segue o Mente Forte."
- Tamanho: 10 a 12 frases, uns 30–35 s, 7 a 8 fotos (as regras de cima valem). Frases curtas, ritmo de quem fala baixinho, com pausa.
- Legenda do post: 1–2 frases que continuam a emoção + pergunta que faça a pessoa escrever algo pessoal (não só "comenta amém") + 5 hashtags.
- Fotos: gente de verdade, mãos, janela, luz fraca, igreja/terço/Bíblia, mesa, estrada. Nada de paisagem genérica de montanha.
- Antes de renderizar, releia o roteiro e pergunte: "isso faria alguém mandar pra mãe?" Se não, reescreva.
- Temas da fila que viram cena: troque os abstratos por situações (ex.: "Quem te viu no chão vai te ver de pé" → alguém que levantou depois de perder tudo e a mãe orando na cozinha).

## Passo a passo
1. Tema: o 1º de `estado.json` → `fila_temas` (se acabar, invente um novo no mesmo estilo: dor do dia a dia + virada de fé/força).
2. Roteiro: escreva `video.json` (modelo: `videos/07-ninguem-viu/video.json`):
   `num` (próximo número), `titulo`, `frases` (umas 12, cada uma termina com ponto), `dourado` (palavras-chave minúsculas que ficam douradas),
   `clipes` (7 a 8 fotos; cada uma cobre as frases listadas; todas as frases antes do CTA precisam de foto), `cta`: 2,
   `efeitos` (uma {"palavra": ...} por frase, a palavra forte que fica gigante).
3. Fotos: ache IDs no Pexels com WebSearch (`site:pexels.com/photo <termo em inglês>`) ou pelo navegador embutido do PC
   (`fetch('/search/<termo>/?orientation=portrait')` numa aba do pexels.com e pegue `/photo/...-<ID>/`).
   Baixe pelo servidor: `curl -o clipes/N_nome.jpg "https://images.pexels.com/photos/<ID>/pexels-photo-<ID>.jpeg?auto=compress&cs=tinysrgb&w=2000"`.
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
