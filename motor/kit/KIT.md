# KIT da Palitolândia (peças prontas para montar cada vídeo)

Objetivo: NÃO construir tudo do zero. Cada vídeo parte de um CENÁRIO pronto, usa as ROUPAS e as PLACAS da biblioteca
e só cria o que o tema exige (e, se servir para outros temas, acrescenta aqui).

Vitrine dos cenários: `kit/vitrine/cenarios.jpg`.

## 1) Cenários prontos (copie o projeto inteiro e troque só a história)
| Cenário | Projeto base (motor/<projeto>/) | O que tem no mundo (web/main.js) |
|---|---|---|
| Parque ensolarado + Sol de óculos | `sol` | gramado, morros, árvores, toalha de piquenique, céu com nuvens; set do espaço em x = 300 |
| Espaço (Sol, Terra, órbita) | `sol` | céu estrelado, Sol 3D, Terra, anel de onda, órbita |
| Paris com Torre Eiffel | `torre` | Torre Eiffel em treliça (cresce/inclina), chapéu e gorro, parque com árvores |
| Egito antigo + Lua | `cleopatra` | areia, pirâmide, palmeiras, Lua com bandeira e astronauta, lousa/linha do tempo, museu |
| Universidade (Oxford) | `oxford` | gramado, prédio gótico com torre do relógio |
| Pirâmide asteca (Tenochtitlan) | `oxford` (x = 300) | pirâmide em degraus com templos, lago, palmeiras, andaime (pirâmide "em construção") |
| Rua de Paris (prédio haussmanniano) | `fax` | calçada, prédio creme com telhado de ardósia, postes, toldos, mesa com máquina de fax de pêndulo |
| Rua/loja antiga (lata, isqueiro) | `lata`, `isqueiro` | variações da rua de Paris com vitrine e balcão |
| Praia (areia + mar, árvores, musgo) | `tubarao` | areia só em z > -3 e mar em z < -3 (sem sobrepor), espuma, pedras, grupo de árvores e grupo de musgo que ligam/desligam |
| Laboratório/cozinha (chocolate) | `micro-ondas` | laboratório com lousa, bancada, magnetron |
Para mudar de cidade/época basta trocar cores, placas e alguns objetos do mundo — não refaça o mundo inteiro.

## 2) Personagens (web/roman.js + web/toonbase.js do kit → `cat toonbase.js roman.js > toon.js`)
Roupas prontas: legion, old, toga, civA, civB, civC, civD, workA, workB, pobre, padeiro, juiz, velha, engenheiro, tecnico,
cleo (Cleópatra), astro (astronauta), inventor (cartola + bigode), amigo (chapéu-coco), soldado, aluno/aluno2/aluno3 (beca + capelo),
asteca0/asteca (imperador sem/com cocar). Acessórios por opção: crown, wig, collar, bubble, pack, mortar, feathers, tophat, bowler, stache.
Roupa nova = 1 linha em OUTFITS (+ bloco de desenho se tiver acessório novo). Sempre acrescente AQUI no kit também.

## 3) Placas e efeitos 2D (web/placas.js) — `import * as PL from './placas.js'`
| Função | Para que serve |
|---|---|
| `PL.plate(p, linhas, fundo, cor, tamanhos, rot)` | placa de texto (datas, "EM BREVE", "ATÉ HOJE!", CTA, logo final) — texto ≤ 560 px de largura |
| `PL.pop(f, a)` | entrada com "pulo" (multiplique o s do FX) |
| `PL.sunCard(p, mood, note)` / `PL.watchCard(p, graus)` | Sol de óculos (cool/wink, recado) / cronômetro com fatia |
| `PL.thermo(p, nivel)` | termômetro subindo |
| `PL.phone(p)` / `PL.diagram(p, t, balanço)` / `PL.doodle(p)` | telefone antigo / diagrama "como funciona" (2 máquinas + fio + imagem linha por linha) / desenho no papel |
| `PL.map(p, t)` | mapa (França) com linha tracejada animada entre 2 cidades — troque `FR` e os pontos para outro país |
| `PL.zzz(p, t)` / `PL.qm(p, n)` | "Zzz" de quem dorme / ponto de interrogação |
| `PL.shark(p, t)` / `PL.treeC(p)` | tubarão de desenho de lado (t = balanço do rabo; meio corpo some sob o mar) / árvore de desenho |
| `PL.mammoth(p, t, cachecol, gelo)` / `PL.pyrIcon(p)` | mamute de lado (tromba balança; cachecol opcional; bloco de gelo) / ícone de pirâmide |
| `PL.trex(p, t, oculos)` / `PL.stego(p, t, fossil)` | tiranossauro de lado (bracinhos balançam; óculos opcional) / estegossauro de lado (fossil = esqueleto cor de osso em pedestal de museu) — projeto `motor/dino` |
| `PL.hanafuda(p, t)` / `PL.biplane(p, t)` | leque de 3 cartas de baralho japonês / avião antigo de 1903 de lado (t = giro da hélice) — projeto `motor/nintendo` |
| `PL.apple(p)` / `PL.book(p)` | maçã de desenho / livro aberto (para flutuar) — projeto `motor/harvard` (formato novo; roupa nova `newton` = peruca branca) |
| `PL.tunnel(p, t, dig)` / `PL.shop(p, t)` / `PL.stamp(p, ok)` / `PL.money(p, t)` / `PL.beach(p, t)` | corte do chão loja→túnel→cofre do banco (t = avanço, dig = pá) / fachada "GRAMA SINTÉTICA" / CARIMBO FINAL da série B: VERDADE ✓ (ok=true) ou MITO ✗ (ok=false) / dinheiro caindo e empilhando / buraco na praia rumo ao Japão; `PL.peek(p, t)` = amigo sumido espiando de um buraco ("OI, SUMI!") — projeto `motor/tunel` (série B; câmeras CA/CB enquadram cartão grande + placa) |
| `PL.scope(p, t)` / `PL.tvBW(p, t)` / `PL.pad(p)` / roupa-prop `holdR: 'joy'` (joyX = balanço) | osciloscópio de 1958 com tênis (bolinha quicando) / TV antiga preto e branco com astronauta / controle moderno / joystick antigo na mão — projeto `motor/videogame` (set lunar do cleopatra, todo o vídeo na Lua) |
| `PL.orbit(p, t, linha)` / `PL.wall(p, t, carro)` / `PL.lens(p, t)` / `PL.specs(p, t)` | Terra vista do espaço + astronauta com binóculo (linha = risco amarelo na Terra) / Muralha da China serpenteando nos morros (t = desenho, carro = carrinho em cima) / lupa procurando algo da cor do chão ("CADÊ?") / amigo procurando os óculos com eles na testa — projeto `motor/muralha` (série B) |
| `PL.cardBg(g, topo, base)` / `PL.sip(p, t)` / `PL.eiffelT(g, x, y, s, face, mood)` / `PL.sodaB(g, x, y, s, vovo, face)` / `PL.tvXmas(p, t)` / `PL.vovo(p, t)` / `PL.breakfast(p, t)` | fundo de cartão com degradê / Torre Eiffel tomando refri de canudinho (gancho) / torre de desenho com carinha / garrafa de refri genérica "REFRI" (vovo = óculos, coque, bengala) / TV com comercial de Natal / "vovó" garrafa + torre netinha / café da manhã com refri — projeto `motor/coca` (PM #15) |
| `PL.scaleGF(p, tilt)` / `PL.gameBox(p, t, trofeu)` / `PL.cinema(p, t, triste)` / `PL.folga(p, t)` | balança JOGO x FILME (tilt>0 = jogo desce) / caixa de jogo "GTA 6" genérica com troféu 1º / cinema com letreiro, pipoca e meses passando / calendário "SEGUNDA: TRABALHO → FOLGA!" + controle — projeto `motor/gta` (VoM #3, tema quente) |
| `PL.milkCan(g,x,y,s,face,open,specs)` / `PL.bulb(g,x,y,s,on,face,mood)` / `PL.milkBulb(p,t)` / `PL.oldBulb(p,t)` / `PL.party(p,t)` / `PL.candle(p,t)` / `PL.spoonCan(p,t)` | lata genérica de leite condensado / lâmpada com carinha / gancho: lata espremendo leite na boca da lâmpada / vovô lâmpada de cartola e bengala / festa com brigadeiros e lata de óculos / brigadeiro à luz de vela (lâmpada apagada) / colher entrando na lata — projeto `motor/leite` (PM #16) |
| `PL.ant(g,x,y,s,t,{hat,leaf,bib})` / `PL.antDinner(p,t)` / `PL.antTrail(p,t)` / `PL.noTools(p,t)` / `PL.fungus(p,t,hat,w)` / `PL.sadCactus(p,t)` | formiga de lado (chapéu de palha, folha, guardanapo) / formiga jantando folha de garfo (gancho) / fila de formigas com folhas rumo ao formigueiro / enxada, trator e regador riscados / corte do formigueiro com horta de fungo crescendo / cacto murcho tristinho — projeto `motor/formiga` (VoM #4) |
| `PL.sugarloaf(g,x,y,s)` / `PL.hillC(g,pico,topo,cor)` / `PL.cristo(g,x,y,s,mood,{cob,nest})` / `PL.cabin(g,x,y,s,antiga,pessoas,rot)` / `PL.ride(p,t)` / `PL.oldCristo(p,t)` / `PL.selfie(p,t)` / `PL.cade(p,t)` / `PL.medo(p,t)` | morro tipo Pão de Açúcar / morro com pico / estátua de braços abertos (susto, dormindo, teia, ninho) / cabine de bondinho moderna ou antiga com bonequinhos (óculos, chapéu-palheta, medo) / gancho: bondinho pendurado no braço da estátua / estátua "desde sempre" / turistas de selfie / turistas de 1912 vendo o morro vazio "EM BREVE" / amigo com medo tremendo na cabine — projeto `motor/bondinho` (PM #17) |
| `PL.gapCard(p, folga)` / `PL.snowCard(p, f)` | diagrama de folga entre peças / neve caindo |
Texturas pintadas (web/paint.js): linha do tempo (`timeline`), placa (`plaque`), lousa, areia, arenito, Lua, Terra, bandeira, grama, xadrez, madeira, pedra, telhas etc.

## 4) Como usar num vídeo novo
1. Escolha o cenário mais parecido na tabela e copie `motor/<projeto>/` para a pasta de trabalho.
2. Copie por cima `kit/web/roman.js`, `toonbase.js`, `paint.js`, `placas.js` (são a versão mais completa) e rode `cat web/toonbase.js web/roman.js > web/toon.js`.
3. Escreva só o `story.js` novo (cenas, câmeras, atores, placas com PL.*) e ajuste o mundo no `main.js` se precisar.
4. Peça/roupa/placa nova que sirva para outros temas → acrescente no `kit/` e nesta tabela.
- VoM #5 (motor/meme67): PL.fig67 (palito fazendo o 6 7: vovo/kid/man), PL.vovo67 (vovó no ônibus), PL.crowd67, PL.copaTV (TV com jogo + bandeirinhas), PL.rank67 (ranking 'BUSCAS DO ANO', destaque 1º/7º), PL.meme1 (67 de coroa e medalha), PL.chat67 (celular, amigo responde tudo com 6 7).
- PM #18 (motor/pokemon): PL.guy (boneco palito genérico: boné, gravata-borboleta, véu de noiva, bigode, humores), PL.mon (monstrinho ORIGINAL azul com broto — nunca desenhar personagem de marca), PL.handheld (videogame portátil genérico "GAME"), PL.searchBar (barra de busca sem logo, digitando), PL.monSearch (gancho), PL.stuckKid (travado, "SEM SINAL"), PL.modernKid (caçando com celular), PL.primo (ligando pro primo no telefone de fio), PL.wedding (noivo jogando no celular, noiva brava).
- VoM #6 (motor/peixe): PL.fish (peixinho dourado de lado; specs, mood 'o'), PL.bowlHook (aquário com post-its), PL.lap ("OI! PRAZER!" a cada volta), PL.racao (mão jogando ração, peixe correndo), PL.lever (peixe aperta alavanca + calendário de meses), PL.tio (tio assobiando "QUE DINHEIRO?" + peixe de óculos com a anotação), PL.cozinha (amigo na geladeira "O QUE EU VIM FAZER AQUI?").
- PM #19 (motor/capitao): PL.pow (estouro POW! de gibi), PL.hero (herói ORIGINAL de palito: macacão verde, capa laranja, máscara, raio — nunca desenhar herói de marca), PL.comic (gibi genérico 'GIBI'), PL.capHook (plateia de cinema com óculos 3D e pipoca vendo POW!), PL.capSoldier (soldado + herói chegando, '1º A GUERRA / 2º O HERÓI?'), PL.capDesk (desenhista suando 'PODE ISSO?'), PL.capEarly (herói sozinho no campo 'CHEGUEI CEDO?', grilo), PL.capParty (amigo sozinho na festa 'CADÊ O ANIVERSARIANTE?').
- Rainha x Marilyn (motor/rainha-marilyn): PL.queenF, PL.divaF, PL.qmHook, PL.qmTea, PL.qmWind, PL.qmMeet, PL.qmAge (já no kit/web/placas.js desde 25/12).
- Pão x Mickey (motor/pao-mickey, 25/12): PL.loaf (pão de forma com carinha, fatiado), PL.screen1928 (telão de cinema com cortina, barquinho a vapor GENÉRICO e notas; q=true mostra "?"), PL.pmHook, PL.pmBreak (vovô + torradeira), PL.pmModern (criança no tablet), PL.pmCal (calendário 1928 JUL→NOV; limiares de tempo no código), PL.pmKnife (corte na faca, fatia gigante e fininha), PL.pmTorto (amigo com fatia torta). NUNCA desenhar o personagem da marca.
- Hino (motor/hino-letra, 25/12): PL.hnHook (partitura sem letra, losango amarelo), PL.hnCrowd (torcida de mão no peito, "OUVIRAM DO IPIRANGA..."), PL.hnBand (banda antiga com tuba e tambor, "LÁ, LÁ, LÁ"), PL.hnDecree (documento + carimbo "OFICIAL 1922"), PL.hnFriend (amigo que só sabe o começo, suando). staff() = pauta com notas.
- Lincoln x Darwin (motor/lincoln-darwin): PL.ldMan(g,x,y,s,"lin"|"dar",{arms,mood,tip,wag}) = Lincoln (cartola alta, barba preta no queixo) / Darwin (careca, barbona branca); PL.ldHook (pódio 1º), PL.ldOld, PL.ldYoung, PL.ldCal (calendário + 2 berços), PL.ldMap (EUA x Inglaterra, oceano), PL.ldParty (bolo metade cartola, metade barbona), PL.ldTwins (amigos de chapéu de festa).
- Vênus (motor/venus-dia, 01/01/2027): PL.vnPlanet(g,x,y,r,rot,face 'happy'|'sleepy'|'sweat'|null) = Vênus de desenho; PL.vnHook (boneco em Vênus, relógio e calendário "ANO ?"), PL.vnHuh (boneco "DIA > ANO ?!"), PL.vnSlow (Vênus com sono girando + caracol), PL.vnFast (Vênus suando em volta do Sol, "ZUUUM!"), PL.vnBars(p,t,stage) (barras 243 x 225 dias, "DIA > ANO!"), PL.vnBday (aniversário ao meio-dia), PL.vnTired (amigo "ESSE DIA NÃO ACABA!"). Sol com carinha e relógio internos (vnSun, vnClock).
- Imperador e telefone (motor/imperador-telefone, 01/01/2027): PL.itKing(g,x,y,s,{arms,mood,wag,jump}) = Dom Pedro II (barbona branca + coroa + faixa verde-amarela; jump faz a coroa pular); PL.itHook (imperador x telefone de 1876 na mesa), PL.itExpo (Exposição 1876, inventor de barba entrega o fone), PL.itTalk (coroa pulando, ondas do fone), PL.itYou (boneco de boné com fone antigo, "ALÔ?!"). Caixa de madeira com funil (itBox) e fone-funil (itHorn) internos.
