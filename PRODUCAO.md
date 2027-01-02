# Palitolândia.ia — manual de produção e postagem automática

Este repositório guarda a fila de postagem (`fila.json`), os vídeos prontos (`videos/`) e o motor de animação (`motor/`).
Instagram: @palitolandia.ia (conectado via Windsor.ai, conector `instagram`, conta id `17841460341094597`).

## PLANO 30 DIAS (21/12) — aprovado pelo dono; VALE MAIS que tudo abaixo, temas.md, proximo.md e as séries A/B onde conflitar
- Ideias: doc "Engenharia reversa do Instagram" (Claude Docs id 4a8d75d1-9ec5-42cf-a396-520e0771a105), aba "Banco @palitolandia.ia" (fatos já conferidos; mudou número/data/nome → conferir, até 3 buscas por vídeo).
- Ordem das vagas: 1) #1; 2) #5; 3) #11; 4) #6; 5) #23; 6) #2; 7) #12; 8) C1; 9) #4; 10) #15; 11) #21; 12) #10. Fazer a 1ª vaga cuja ideia não está em fila.json (campo "banco"). Tema já feito (temas.md) → próxima ideia livre da mesma faixa (#1–10, #11–20, #21–30), mantendo o teste da vaga. Depois da 12ª, ideias do Banco ainda não feitas.
- Teste (campo "teste"): vagas 1, 3, 5 = gancho AFIRMAÇÃO IMPOSSÍVEL; 2, 4 = PERGUNTA. Vagas 6 e 8 até 15 s; 7 com 25–30 s. Vagas 9–11 = revelação sempre na mesma cor fixa. Vaga 12 = CTA "Manda pra quem vai duvidar"; a seguinte, pergunta A ou B.
- Formato Cleópatra; resposta só no final (nunca na capa, legenda, placa ou fala antes da virada).
- SEM "#N", sem "Parece mentira #N"/"Verdade ou mito? #N" e sem selo de série (vídeo, capa, legenda).
- Fechamento: pedido de interação (o da vaga; senão variar, nunca repetir o anterior; guardar em temas.md) + "E segue a Palitolândia ponto i a pra ver o próximo." (legenda: "Segue @palitolandia.ia pra ver o próximo.").
- Voz pm_santa --vel 1.08; sem palavras sensíveis; só a versão COM legenda.
- TESTE 40+ s (pedido do dono, 02/01/2027): até existirem 3 vídeos com teste "duração: 40+ s" (fila.json), o PRIMEIRO vídeo de cada execução é de 40–50 s, com ideia do Banco FORA da ordem das vagas (que ainda não esteja nas vagas nem feita; ex.: #22, #24, #25, #26...), campo "vaga": "extra". O segundo vídeo do dia segue a ordem das vagas. Mesmo formato Cleópatra (resposta só no fim), só com mais passos: 2–3 pistas, a conta, 2 imagens engraçadas. Algo novo se mexendo a cada frase.

## DUAS SÉRIES, ALTERNADAS (18/11 — pedido do dono)
- Série A "PARECE MENTIRA #N": formato de sempre (duas datas/fatos que parecem fora de ordem); tema e número em `proximo.md`.
- Série B "VERDADE OU MITO? #N" (começa no #1).
- Alternância: olhe o último item de `fila.json` (postado ou pendente). Se for da A, faça um da B; se for da B, faça um da A. Se fizer 2 no dia, um de cada. Campo `serie` ("A"/"B") em cada item da fila.

## AJUSTES 19/11 (análise dos números — valem para as duas séries e MAIS que o resto deste arquivo onde conflitarem)
- TEMA FAMOSO: campeões = Cleópatra x Lua (1.933 views), lata x abridor (1.510), Torre Eiffel (1.192); temas pouco conhecidos caíram (Oxford x astecas 148, mamute x pirâmides 138). O assunto tem que ter nome/coisa que TODO MUNDO conhece (pessoa famosa, monumento, objeto de casa, bicho conhecido, comida). Se uma pessoa comum não conhece, troque. Vale também ao escolher o próximo em `proximo.md`.
- MOTIVO PRA SEGUIR: falar "E segue a Palitolândia ponto i a pra ver o próximo." (legenda/placa "Segue @palitolandia.ia pra ver o próximo.").
- COMPARTILHAR: o "manda pra alguém" é engraçado e específico do tema, NOVO a cada vídeo, nas duas séries (série A não usa mais o genérico "manda pra quem vai duvidar"). Frases usadas ficam em `temas.md`.
- HUMOR BRASILEIRO: ~1 a cada 4 vídeos, tema ou piada com jeito do Nordeste/Brasil (o "GPS da novela em Fortaleza" teve o recorde de curtidas).
- Série A, fechamento: "Manda pra/pro [alguém específico e engraçado]. E segue a Palitolândia ponto i a pra ver o próximo." Duração 20–30 s; virada depois de ~metade do vídeo.

## AJUSTES 24/11 (pedido do dono — valem MAIS que tudo acima e abaixo onde conflitarem)
Motivo: o vídeo do GTA 6 teve 1.494 views (melhor desde 12/11) e foi mais assistido; os "Parece mentira" #9 a #13 ficaram entre 8 e 1.299 views (a maioria < 400, ~8 s assistidos).
- TEMA QUENTE: 1 de cada 3 vídeos é de um assunto em alta na semana (jogo, filme, série, celular, famoso, notícia), encaixado na série A ou B. No máximo 2 buscas para achar e conferir (nada de boato). Os outros seguem a regra do TEMA FAMOSO (19/11). Marcar em `temas.md` quais foram "tema quente" e `"tema_quente": true` na fila.
- PRIMEIRA FRASE = PERGUNTA DIRETA (A) ou AFIRMAÇÃO (B), falada, escrita e no começo da legenda do post. Selo da série só pequeno no canto. Nunca "Parece mentira #N"/"Verdade ou mito? #N" no começo da legenda nem falado no começo.
- COMENTÁRIO FÁCIL: o pedido de comentário é pergunta de escolha A ou B ligada ao tema, resposta de 1 palavra (ex.: "Coca ou guaraná?", "Já comprou ou vai esperar?"). Vale para a fala final, a legenda e o campo `comentario`. Nunca genérico. Variar sempre.
- SEM TEASER: nada de "Próximo:"/"Amanhã:" na legenda nem no vídeo. `proximo.md` continua guardando o tema do próximo da série A (uso interno).
- Fechamento série A: pergunta de escolha + "Manda pro [alguém específico e engraçado]" + "E segue a Palitolândia ponto i a pra ver o próximo."

## SÉRIE B — VERDADE OU MITO? (18/11)
- Uma afirmação extraordinária que pode ser VERDADE (coisa inacreditável que é real) ou MITO (coisa que todo mundo acha verdade e não é). Conta a história toda e SÓ NO FINAL revela.
- Temas: lista em `temas.md` (usar na ordem; depois dos 10, criar novos no mesmo estilo, alternando verdade e mito sem padrão óbvio). Marcar "feito" ao produzir.
- Quadro 1 = a cena mais absurda + a afirmação falada e escrita grande, selo "VERDADE OU MITO? #N" (overlay no canto, cor neutra roxa — nunca verde/vermelho, para não dar dica), ação desde o 1º segundo.
- História em frases curtas, pistas que puxam para os DOIS lados; algo novo se mexendo a cada frase → "E a resposta é..." → SÓ NO FINAL o carimbo grande VERDADE ✓ ou MITO ✗ (`PL.stamp(p, true/false)`) + explicação em 1–2 frases → piada visual → fechamento → logo/acorde/fade (loop com o quadro 1).
- ORDEM (correção do dono, 18/11): primeiro a história TODA (todos os detalhes: onde, como, quanto), contada como "dizem que..." e terminando com uma pista do lado contrário; só DEPOIS "E a resposta é..." + carimbo + 1–2 frases (data/lugar, desfecho). Nada de dar só a afirmação e já responder.
- Nunca dar a resposta antes: nem na fala, nem em placas, nem na capa, nem na legenda do post.
- FECHAMENTO (nesta ordem, falado e na legenda queimada):
  a) pedido de comentário que combine com a resposta, frase NOVA a cada vídeo (VERDADE → "quem achou que era mentira comenta"; MITO → "quem acreditava que era verdade comenta");
  b) "Manda pra alguém que ..." ligado ao tema, com humor, novo a cada vídeo, sem ofender (pode variar o começo: "Marca aquele amigo que...");
  c) "E segue a Palitolândia ponto i a pra ver o próximo."
- Frases de comentário e de "manda pra alguém" já usadas ficam em `temas.md` (não repetir).
- Duração 20–30 s. Legenda do post: mistério, sem a resposta, termina com chamada variada tipo "Verdade ou mito? Responde antes de ver o final 👇". Capa mostra a afirmação + "VERDADE OU MITO?".
- Projeto modelo: `motor/tunel` (placas novas no kit: PL.tunnel, PL.shop, PL.stamp, PL.money, PL.beach; câmera CA/CB para cartões grandes).

## Regras do canal (do dono — obrigatórias)
1. Narração SEMPRE com a voz `pm_santa` (`voz.py ... --voz pm_santa --vel 1.08`).
2. O vídeo SEMPRE começa com uma PERGUNTA na primeira frase (ex.: "O que veio primeiro: o fax ou o telefone?"), e a pergunta já traz as duas datas ou fatos que parecem fora de ordem.
   Gancho nos 3 primeiros segundos: **duas datas ou fatos que parecem fora de ordem** (formato do Reel da Cleópatra, o campeão: 4x o alcance).
   Estrutura: gancho → a conta simples que prova → uma imagem engraçada → a virada → pedido de interação → CTA.
3. Final de verdade: depois da última fala, ~2,5 s de cena final com o logo "PALITOLÂNDIA.IA / curiosidades animadas", brilhos, acorde final na música e fade-out (nunca terminar seco).
4. Pedir interação no fim: "Comenta aí se você sabia" e/ou "manda pra quem vai duvidar", em placas na tela também.
5. CTA: na tela "SEGUE @PALITOLANDIA.IA"; na narração escrever **"Segue Palitolândia ponto i a."** (o TTS lê "í á" errado).
6. Entregar só a versão COM legenda queimada (estilo de `legendas.py`: DejaVu Sans Bold 92, palavra ativa amarela, palavras-chave verdes, ≤13 caracteres por bloco). Datas na legenda em algarismos.
7. Legenda do post: CURTA, com mistério, sem entregar datas/respostas do vídeo. Ex.: "Isso parece fora de ordem... mas é real 🎓🦅 / Assiste até o fim e comenta se você sabia 👀 / Segue @palitolandia.ia / 4-5 hashtags".
8. Vídeos de 25–32 s, 1080x1920, 30 fps. Capa 1080x1920 com faixas de gancho (ver `motor/capas.py`) + etiqueta "PALITOLÂNDIA.IA".
9. Conferir fatos (datas, números) com WebSearch antes de narrar. Na dúvida, escolher outro tema.
10. Pronúncia: testar nomes estrangeiros com `from kokoro_onnx.tokenizer import Tokenizer; Tokenizer().phonemize(texto,'pt-br')` e reescrever foneticamente só no texto da voz (ex.: Oxford → "Óquisfór"); a legenda mantém a grafia certa.

## Arquivos baixados no notebook do dono (regra do dono, a partir de 12/11)
Vale para QUALQUER fluxo que baixe arquivo no notebook dele (ex.: cenas do TAAFT pelo navegador, imagens, testes, Reel montado):
- O nome do arquivo baixado SEMPRE começa com `robo-ia_<id>_`, onde `<id>` é o id do item na fila (`fila.json` ou `eng/fila.json`).
  Ex.: `robo-ia_dozero-02-tunel_cena1.mp4`, `robo-ia_dozero-02-tunel_teste_calmo.mp4`. No download pelo navegador, definir o nome no `a.download`.
- Se o fluxo puder escolher a pasta, salvar em `Downloads\robo-ia\<id>\`; senão, direto em `Downloads` com o prefixo acima.
- Nunca salvar arquivo do robô sem esse prefixo: a limpeza semanal (domingo 21:23) só apaga `robo-ia_*` com 7+ dias cujo item já está "postado".
  Arquivo sem o prefixo fica para sempre no notebook.

## FORMATO NOVO (16/11 — o dono pediu; VALE MAIS que as regras 2, 4, 8, 11, 12 e 13 onde elas conflitarem)
Motivo: o tempo médio assistido caiu de 14–21 s para 8–9 s com o formato antigo (pausa no começo + final longo). Relatório: https://claude.ai/artifact/PYFxtuM1xAfiCJiGBoFhKT
- Duração 20–25 s no total (voz ~18–22 s + ~2,5 s de logo/acorde/fade).
- Quadro 1 = a cena MAIS ESTRANHA/ENGRAÇADA do vídeo (não os dois bonecos parados), com a pergunta falada e escrita grande (até 8 palavras, já com as duas coisas fora de ordem).
- NADA de "Comenta!", segunda pergunta ou placa de escolha no começo. Selo "PARECE MENTIRA #N" só pequeno no canto (overlay), sem tomar tempo.
- Uma imagem ou piada nova a cada 2–3 s.
- RESPOSTA SÓ NO FIM (regra do dono, 16/11): NENHUMA data, número ou dica clara da ordem antes da virada. Antes dela só vêm PISTAS que puxam para a resposta ERRADA (ex.: "Parece óbvio: a maçã caiu na cabeça do Newton faz muito tempo...") e suspense ("A resposta é..."). A virada fica depois de ~60% do vídeo e traz tudo junto: quem veio primeiro + as duas datas + a conta (numa placa só). Depois vem só a piada visual e o pedido final.
- Estrutura: pergunta (0–3 s) → 2 pistas enganosas (3–10 s) → "A resposta é..." (suspense, 1–2 s) → virada com datas + conta → piada → pedido final → logo em loop.
- Final com UM pedido só, numa frase (~3 s): "Manda pra quem vai duvidar e segue a Palitolândia ponto i a." (placas: "MANDA PRA QUEM VAI DUVIDAR" + "@PALITOLANDIA.IA").
- Sem "No próximo" falado no vídeo: o teaser do próximo vai na LEGENDA DO POST ("Amanhã: ..."). proximo.md continua valendo para escolher o tema.
- Loop: a cena do logo final é a mesma cena do quadro 1 (mesmo cenário/câmera), para emendar no replay.
- O pedido de escolha fica no comentário fixado (campo comentario), ex.: "Harvard ou Newton: quem veio primeiro? 👇".
- Meta: tempo médio assistido > 12 s e 5+ compartilhamentos por Reel.

## Regras de crescimento (12/11 — o dono pediu)
11. **Série numerada "PARECE MENTIRA #N".** N = número do episódio (o próximo número está em `proximo.md`). Aparece no começo do vídeo (placa pequena no canto nos primeiros 3 s), na capa (faixa acima do título) e na legenda do post ("Parece mentira #N").
    Episódios: #1 Cleópatra, #2 Chocolate/micro-ondas, #3 Sol, #4 Torre Eiffel, #5 Oxford, #6 lata x abridor, #7 isqueiro x fósforo (estes dois feitos antes da regra). O fax (refazer) será o #8.
12. **Anúncio do próximo episódio antes do CTA.** Ao produzir o episódio N, escolha JÁ o tema do N+1 (conferido), escreva em `proximo.md` e feche o vídeo com uma pergunta-teaser falada e em placa:
    "No próximo: <pergunta curta do tema N+1>". Ex.: "No próximo: o que é mais velho, o tubarão ou as árvores?". A execução seguinte DEVE produzir exatamente o tema de `proximo.md`.
13. **Comentário com escolha.** Em vez de só "comenta se você sabia", peça uma escolha: "Qual veio primeiro: A ou B? Comenta antes de ver o final!" (placa no meio do vídeo, logo depois da pergunta inicial) e no fim "manda pra quem vai duvidar". O comentário automático do post também deve ser uma escolha ("Fax ou telefone: em quem você apostou? 👇").
Ordem final do vídeo: virada → "No próximo: ..." → "manda pra quem vai duvidar" → "Segue Palitolândia ponto i a" → logo/acorde/fade.

## KIT (montar, não construir do zero) — regra do dono, 14/11
Todo vídeo parte do KIT em `motor/kit/` (ver `motor/kit/KIT.md`): cenário pronto da tabela, roupas de `kit/web/roman.js`,
placas/efeitos de `kit/web/placas.js` (PL.plate, PL.sunCard, PL.map, PL.zzz...). Só crie o que o tema exige; se a peça nova
servir para outros temas, acrescente ao kit e ao KIT.md (assim cada vídeo deixa o kit maior e o próximo sai mais rápido).

## Armadilhas técnicas já resolvidas (não repetir)
- Dois planos de chão sobrepostos causam "piscadas" (z-fighting). Nunca sobrepor chão de cenários diferentes.
- Não usar KICKS de câmera (tranco de 1 quadro parece falha): `const KICKS = []`.
- Antes de finalizar, rodar a checagem de piscadas (quadro isolado diferente dos vizinhos) — script em "Checagem" abaixo — e re-renderizar os quadros apontados.
- O servidor `python3 -m http.server 8123` precisa rodar a partir da pasta do projeto durante o render.
- Placas: texto não pode passar da largura (560 px no cartão); conferir na prévia.
- Prévia: `node render.mjs stills/a "lista,de,quadros"` + `python3 sheet.py stills/a stills/sheet.jpg` e OLHAR antes do render completo.

## Como produzir um vídeo
1. Ler `temas.md`, escolher um tema NÃO usado, com duas datas/fatos fora de ordem. Pesquisar os fatos.
2. Copiar o projeto mais parecido de `motor/` (oxford = dois cenários + placas de datas + personagens com roupas; cleopatra = linha do tempo; torre = estrutura 3D; sol = espaço) para uma pasta de trabalho,
   copiar `motor/lib/three.module.js` para `web/lib/`, e a skill `desenho-animado-viral` (kit) se precisar de ferramentas.
3. Escrever `script.txt` (uma frase por linha), gerar voz, `python3 timing.py voice.wav script.txt --out work`.
4. Reescrever `web/main.js` (mundo) e `web/story.js` (cenas, câmeras, atores, placas) conforme as frases. Novas roupas em `web/roman.js` → `cat web/toonbase.js web/roman.js > web/toon.js`.
5. Prévia → corrigir → `audio.py` (DUR, MUSIC_END, efeitos por quadro) → `ffmpeg -i voice.wav -af apad=whole_dur=<DUR> voice_p.wav` → `python3 mix.py voice_p.wav music.wav sfx.wav`.
6. Render completo em blocos: `RESUME=1 node render.mjs frames "0-259"` etc. (~4 s/quadro).
7. `finish.sh` (com fade-out final) → checagem de piscadas → `legendas.py` → queimar legenda → capa → copiar para `videos/<id>.mp4` e `videos/<id>-capa.jpg` (JPEG).
8. Acrescentar o item em `fila.json` (status "pendente"), o tema em `temas.md`, commit e push.

## Checagem de piscadas
```python
from PIL import Image; import numpy as np
v=[np.asarray(Image.open(f'frames/f{f:04d}.jpg').convert('L').resize((108,192)),dtype=np.float32) for f in range(N)]
bad=[f for f in range(1,N-1) if np.abs(v[f]-v[f-1]).mean()>6 and np.abs(v[f+1]-v[f]).mean()>6 and np.abs(v[f+1]-v[f-1]).mean()<0.5*np.abs(v[f]-v[f-1]).mean()]
```
Quadros de corte de cena e placas surgindo são esperados; o resto é defeito.

## Como postar (1 Reel por dia: 19:10 de domingo a quinta, 20:40 sexta e sábado)
1. `git pull`; abrir `fila.json`; pegar o PRIMEIRO item com status "pendente".
2. URLs públicas: `https://raw.githubusercontent.com/raphaelssousa-spfc/palitolandia-midia/main/<caminho>`.
3. Windsor `execute_action` conector `instagram`, conta `17841460341094597`, ação `create_video_post` com `video_url`, `cover_url` (a capa .jpg), `caption` = legenda, `share_to_feed: true`.
4. Depois, `create_comment` no media_id com o texto de `comentario`.
5. Marcar o item como "postado" com data/hora e media_id; commit e push.
6. Se a fila estiver vazia: não postar nada e avisar o dono.
