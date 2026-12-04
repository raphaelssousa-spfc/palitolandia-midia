# Mente Forte (@mentefortefe) – como fazer e postar um vídeo

TikTok **@mentefortefe** (nome de exibição "Mente Forte | Fé e Superação"), motivação e fé, em português do Brasil.
Esta pasta tem tudo: `tools/fazer.py` (monta o vídeo), `logo.png`, `estado.json` (feitos + fila de temas), `videos/NN-slug/`.

## Regras do dono (valem sempre)
- Voz **pm_santa** (já é o padrão do fazer.py). Legenda queimada no vídeo (sempre a versão com legenda).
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
   Depois `python3 tools/fazer.py <pasta>` → `<pasta>/mente_forte_NN.mp4`. O 1º uso baixa o modelo de voz pelo npm (~92 MB).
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
