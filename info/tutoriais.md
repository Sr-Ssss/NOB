# Tutoriais — PADRÃO APROVADO (04/12/2026)

> Todos os tutoriais seguem este padrão. Modelo de referência (aprovado pelo utilizador): **Senha do Wi-Fi** — `src/jogos/senha-wifi/tutorial.tsx` + `tutorial.css`. Ver: `#/demo-tutorial-wifi?ecra=tel` (telemóvel) e `#/demo-tutorial-wifi` (TV).

## Formato
- Slides: **8 passos, ~60 s**; passa sozinho a cada ~7 s; barra de progresso em cima; **toques como no Instagram (17/12)**: terço esquerdo recua, direito avança, segurar o meio pausa (toque curto no meio liga/desliga a pausa); sem botões no leitor (◀ ❚❚ ▶ só no comando do líder quando o tutorial passa na TV).
- Só o **líder** controla; todos os ecrãs veem o mesmo slide (com TV: na TV).
- Aparece antes do jogo ("Mostrar tutorial") **e** no popup do jogo no menu, **já a rodar em pequeno** (`Miniatura`: desenhado a 1280×720 e encolhido; tocar abre em grande).
- Pode ter mais de 8 slides se o jogo precisar (o nº tem de bater com `PASSOS_TUTORIAL` em `src/core/sala.ts`).
- Barra: com a sala a mandar segue `passou` pela largura (um `animationDelay` mudado a cada render fazia a barra encher antes do slide passar); sem sala, a pausa guarda o tempo corrido.
- Cada passo: `{ frase, cena, voz? }`. `voz` = texto lido em voz alta (quando a frase tem desenhos, escrever a voz por extenso). Desde 15/12 a `voz` pt-BR é áudio gravado (Kokoro "Santa", `app/public/voz-tutorial/santa/`): **mudar ou criar uma `voz` = gerar o áudio** (`info/voz-tutorial/gerar.mjs`, passos em `info/PROXIMA_SESSAO.md`); o teste `vozTutorial.test.ts` avisa. Cabe nos 7 s do passo.
- Ordem típica: equipas/jogadores → o que cada um tem → papel especial → o que faz → o que os outros fazem → regras de pontos → como se ganha.

## Visual
- Fundo = **fundo normal da app**. Sem cenário, sem chão, sem caixas de balão.
- **Tudo grande**: tamanhos em `cqmin` da cena (`useLado(f)` para as pessoas, ~0.26–0.42).
- Frase no cartão branco do leitor: **curta, que uma criança perceba**; sem "Boa sorte" nem enchimento.
- **Nada de emojis** (nem na frase nem na cena): tudo desenhado em SVG — traço preto grosso, cores chapadas, `1em`.
- Quando a frase fala de um objeto do jogo (ficha, alvo, X…), **mostrar o desenho na frase** em vez da palavra; uma ideia por linha (`.tw-linha`).
- Usar **os mesmos desenhos do jogo** (ex.: fichas `IcoAlvo`/`IcoErro`); se o jogo ainda usa emoji, desenhar e trocar também no jogo.
- Texto branco sobre fundo → **contorno preto** (`-webkit-text-stroke: 0.16em #000; paint-order: stroke fill`).
- Animações leves: entrar com salto, `?` a abanar, seta amarela a pulsar ("Só ele vê!").
- Telemóvel (em pé) = coisas umas por cima das outras; TV (deitado) = lado a lado (`@container (min-aspect-ratio: 4/3)`).

## Personagens
- **Pessoas simples** (silhueta tipo foto de perfil vazia do WhatsApp), **cor = equipa** — não os avatares da app.
- Sem etiqueta com o nome da equipa por baixo: a cor diz a equipa. Na frase, o nome da equipa vai pintado na cor dela (`.tw-az` / `.tw-la`).
- **O rosto conta a história** (sem ícone/balão ao lado): `Jogador cor rosto` com `normal`, `contente`, `pensa`, `silencio` (olhos abertos + boca de fecho), `preocupado`, `espreita`, `espiao`. Nada de cara zangada; nada de mãos/dedos.
- Cuidado com papéis: se as duas equipas fazem o mesmo, **mostrar espelhado** (ex.: cada uma a espiar a outra), para não parecer que uma só ataca e a outra só defende.

## Código
- Leitor comum: `src/tutorial/Tutorial.tsx` + `tutorial.css` (`Tutorial`, `Jogador`, `Seta`, contexto `Tam` com o tamanho da cena).
- Desenhos comuns: `src/tutorial/icones.tsx` (`Pessoa` + rostos, `IcoCadeado`, `IcoAlvo`, `IcoErro`, `IcoTrofeu`, setas/pausa).
- Desenhos do jogo: `src/jogos/<jogo>/icones.tsx`. Cena e passos: `src/jogos/<jogo>/tutorial.tsx` + `.css` (prefixo de classes do jogo, ex. `tw-`).
- Rota de teste (só dev): `'/demo-tutorial-<jogo>'` no `DEMOS` de `src/main.tsx`.
- Ver no browser em 375×812 e 1280×720: nada fora do ecrã; lint e testes verdes.

## Estado
- Senha do Wi-Fi: 8 passos feitos e aprovados; jogo sem emojis no ecrã (ícones em `src/jogos/senha-wifi/icones.tsx`).
- Revolução das Máquinas (09/12): 13 passos aprovados (09/12; firewall com tijolos da cor das chamas). `src/jogos/revolucao-maquinas/tutorial.tsx` + `.css` (prefixo `tm-`), rota `#/demo-tutorial-maquinas`. Reutiliza o `Icone` do jogo numa pastilha escura (`Chip`) e as cartas creme; cargos (estrela dourada / volante prateado — coral/ciano confundiam-se com as equipas) por cima da cabeça.
- Pirata a Bordo (09/12): 11 passos **aprovados**. 10/12: passo 9 sem "Empate: ninguém sai"; passo 4 = Vigia com "Só ele vê!" ao lado dele → pirata; Vigia passou a **monóculo** (`luneta` em `icones.tsx`, também no jogo). `src/jogos/pirata/tutorial.tsx` + `.css` (prefixo `tp-`), rota `#/demo-tutorial-pirata`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (popup do menu e antes do jogo). Ícones `IcoP` sem moldura (o círculo de pergaminho encolhia o símbolo; recusado 09/12), caveira numa bandeira preta (`Selo`); frases aprovadas 09/12; Médico passou a **Salva-vidas** com ícone `boia` (também no jogo: `icones.tsx`, `info.tsx`, `telemovel.tsx`, i18n `prPapel_medico`/`ajudaPirata`; o id do papel continua `medico`); passo 9 sem urna; `Mar` = ondas por cima das pessoas (cair/boiar); prancha no passo 9; lua/sol nos passos 3/8. Papéis do bem (Vigia, Médico, Pescador, Marinheiros) a azul, como o pirata a vermelho (pedido 09/12). Visto a 375×812 e 1280×720 sem nada fora do ecrã (com o painel escondido as animações não correm: capturas tiradas com animações desligadas).
- O Rei e o Dragão (10/12): 11 passos **aprovados** (tirado o antigo passo 2 "afaste/junte": a vitória já está no último; passo 5 com pessoa branca neutra à parte; passo 6 = 2 celulares: cor "ou" carta). `src/jogos/rei-dragao/tutorial.tsx` + `.css` (prefixo `trd-`), rota `#/demo-tutorial-rei`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL`. Usa os desenhos do jogo: `SIMBOLO` sem moldura com contorno preto (`Simb`), `Selo` de cera no celular desenhado (`Cel`), `Coroa`, `Sol`/`Lua`; salas = moldura de pedra com sol/lua (`Sala`); fogo SVG no passo 11. Mudanças 09/12: salas às riscas do estandarte com o prego do jogo; passo 5 = pessoa dourada e verde com símbolo branco a sair; passo 7 sem "Só ele vê"; passo 10 troca de 2 com lugar vazio; **líder = chave** (`Coroa` em `comuns.tsx` agora desenha uma chave, também no jogo); **Dragão = 2 chifres curvos para dentro + pico no meio** (`SIMBOLO.dragao`, desenhado pelo utilizador). Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu ok.
- Sem Juízo (10/12): 12 passos **aprovados** (slides aprovados 10/12; passo 1 com "VS" grande amarelo com contorno). `src/jogos/semjuizo/tutorial.tsx` + `.css` (prefixo `tsj-`), rota `#/demo-tutorial-semjuizo`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (popup do menu e antes do jogo, vistos). Desenhos do jogo: ícones de `info.tsx` (agora exportados: `Dedo`, `Escudo`, `Peruca`, `Saco`, `Mao`, `Galinha`), `Peca` nova em `desenhos.tsx` (peça sozinha = prova), `Cena` (folha do caso), `Martelo` (tapado = voto secreto). Animações de ação correm uma vez (folha troca, tempo acaba, linha liga, X aparece). Pedidos 10/12: passos 1, 8 e 11 lado a lado também no celular; juiz com **peruca na cabeça** (`PerucaCabeca` como `marca` do `Jogador`); acusador do passo 1 com rosto novo `bravo` (comum, em `src/tutorial/icones.tsx`; exceção pedida à regra "nada de cara zangada"). Visto a 375×812 e 1280×720 sem nada fora do ecrã. O jogo ainda usa emojis nas reações do júri e botões.
- Pensa-Dores (10/12): **8 passos** (pedidos 10/12: tirados 'no seu ritmo', 'a sua em cinza' e 'dá para mudar o voto'; frases encurtadas (1 linha cada); respostas = nuvens brancas com rabiscos coloridos, inclinadas, entram a saltar e balançam; a história segue **só a pessoa roxa**; sem pessoa onde não faz sentido (votar = só o celular); mais vida: entram a saltar, perguntas caem, a roxa ri depois de escrever, votos voam para a resposta, confetes no fim); slides **aprovados** (10/12). `src/jogos/pensa-dores/tutorial.tsx` + `.css` (prefixo `tpd-`), rota `#/demo-tutorial-pensadores`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`pensa: 8`; o teste do tutorial em `sala-jogos.test.ts` usa agora `duracaoTutorial('pensa')`). Desenhos do popup (`info.tsx`, agora exportados: `Balao`, `Lapis`, `Voto`, `Estrela`, `Proibido`); cada pessoa da sua cor; resposta = cartão branco com rabiscos (cinzento = a sua). Animações de ação correm uma vez (o 2 salta para o fim, o voto muda, barras crescem). Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu ok.
- 50/50 (10/12): **7 passos** (tirado o "De quem é? Segredo!" a pedido; `'5050': 7`), slides **aprovados** (10/12). Passo 3 = 2 salas (Sim azul / Não vermelho) com 2 pessoas da cor da sala cada, a amarela no meio (no celular: em cima, ao meio). Pedido 10/12: menos texto → frases curtas ("Escreva uma pergunta!", "Complete ou escreva a sua.", "Os outros votam: Sim ou Não.", "De quem é? Segredo!", "Meio a meio? Muitos [estrela]!", "Tudo de um lado? Zero!", "Quase meio a meio? +500!", "Última rodada: [×2]"); o resto ficou na `voz` (o passo "Envie antes do tempo" saiu: o celular envia sozinho). `src/jogos/5050/tutorial.tsx` + `.css` (prefixo `t50-`), rota `#/demo-tutorial-5050`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`'5050': 8`; o teste do lobby usa agora `duracaoTutorial('5050')`). História segue a pessoa amarela; quem vota fica azul (Sim) / vermelho (Não); balança simplificada do jogo com pratos que ficam direitos, pessoas a cair uma a uma (`Balanca` + keyframes `t50-meio/tudo/quase`). Ícones de `info.tsx` exportados (`Lapis`, `Mascara`, `Estrela`, `Dobro`). Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu ok.
- Se Vira! (10/12): **7 passos**, slides **aprovados** (10/12; passo 4 refeito como o comando e o projetor do jogo). `src/jogos/se-vira/tutorial.tsx` + `.css` (prefixo `tsv-`), rota `#/demo-tutorial-sevira`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`sevira: 7`). História segue a pessoa roxa (`#7f77dd`); slide do jogo desenhado (`Folha`: cabeçalho azul-noite, foto/barras/conclusão), TV = projetor; roda do passo 2 com o cabeçalho de cada deck na cor de quem o fez; reações (riso do `info.tsx` + palmas, cabeça a explodir, sono desenhados só no tutorial: no jogo ainda são emoji); nota = slider vertical do jogo. Ícones de `info.tsx` exportados (`Slide`, `Imagem`, `Setas`, `Riso`, `Estrela`). Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu e antes do jogo ok.
- Mona Lixa (10/12): **7 passos** aprovados (proposta); slides feitos, à espera do ok final do utilizador. Pontos mudados no jogo (como no Drawful 2): artista +1000 por acerto, sem "todos acertaram = 0"; passo 6 = "Artista: +1000 por acerto!". `src/jogos/mona-lixa/tutorial.tsx` + `.css` (prefixo `tml-`), rota `#/demo-tutorial-mona`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`mona: 7`). História segue a artista laranja; celular como no jogo (placa "Desenhe:" com chip lápis, tela de moldura dourada onde o gato de chapéu se desenha, Enviar; placas de latão em 2 colunas com a sua em cinza); TV = parede bordô com chão de madeira e moldura dourada; placas reveladas verde/vermelha com dono no círculo e quem escolheu por baixo. `Pincel` exportado de `info.tsx`. Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu e antes do jogo ok.
- Ideias Mirabolantes (11/12): **7 passos** (11/12: saiu o slide "+1000"; vitória = planta PATENTEADO + troféu; `ideias: 7`); slides **aprovados** (11/12), commit 85c2904. Pontos sem bónus: +100 por moeda recebida. `src/jogos/ideias-mirabolantes/tutorial.tsx` + `.css` (prefixo `tim-`), rota `#/demo-tutorial-ideias`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL`. História segue a inventora vermelha (`#c0392b`); problema da amarela vai para ela (roda); celulares como no jogo (ficha de patente com campo, tira do problema + planta azul onde a meia com íman se desenha + nome/slogan + "Entregar pedido"; investir com 3 moedas douradas que ficam cinzentas e caem nas fichas, a sua em cinza); TV = mesa verde com régua e planta presa com fita-cola; revelar = pilhas de moedas; carimbo PATENTEADO cai na planta no slide da vitória. `Megafone`, `Moeda`, `Carimbo` exportados de `info.tsx`. Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu e antes do jogo ok.
- Ragerob (11/12): **7 passos**, slides **aprovados** (11/12). Modo Apostas (Pilotos só na voz do último). `src/jogos/ragerob/tutorial.tsx` + `.css` (prefixo `trr-`), rota `#/demo-tutorial-ragerob`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`ragerob: 7`). História segue a pessoa laranja (`#e8762b`); robôs e módulos do jogo (`RoboSvg`, `ModuloMini`, `Icone`, `Medalha`); ringue de aço com parede de vidro; celular com o portão fechado (betão no combate); leilão = placa de metal com lotes, cara de quem lidera e chapa amarela de lance (o meu verde), martelo bate; apostas = cartas de metal (a escolhida laranja); instalar = planta azul, o martelo sobe para o encaixe; combate = topo castanho + arena + "Controlar 15 s" → comando de metal (o Rino anda e gira); pódio de chapa 250/150/100/50; troféu + pilha de moedas + confetes. Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu e antes do jogo ok.
- Duelo de Rabiscos (11/12): **9 passos** (pedidos 11/12: sem slide dos dados de batalha, "é óbvio"; slide dos dados de ação e da batalha em fases no mesmo slide: cada cena entra por cima e a anterior sai, `Fases`); slides feitos, à espera do ok final. `src/jogos/duelo-rabiscos/tutorial.tsx` + `.css` (prefixo `tdr-`), rota `#/demo-tutorial-duelo`; ligado em `TUTORIAIS` e `PASSOS_TUTORIAL` (`duelo: 9`). História segue o mago azul (`CORES_MAGO[0]`; rival laranja); mago = `Pessoa` com o chapéu do jogo (`MagoP`; `chapeu()` serve com as duas formas de `MAGOS`). Usa os componentes reais: `CartaJogo` encolhida (`Carta`), `DadoRola`, `Molde`/`MOLDES` (o desenho faz-se por cima do tracejado), `ColmeiaDuelo placa` com uma partida de exemplo fixa (`novoDuelo` semente 7 + `reduzDuelo`), `Retrato` em cartão creme (borda na cor do mago) nas placas de madeira da batalha, sem nomes nem rótulos (pedido 11/12), gemas/tinta de `ICONES_STATUS`, poderes da Capa de trovoada. Visto a 375×812 e 1280×720 sem nada fora do ecrã; popup do menu e antes do jogo ok. No celular a colmeia (passo 4) fica pequena (limitada pela largura).
- **Tutorial da app (15/12): 9 passos aprovados.** Ecrã "Como jogar" (`src/ui/ComoJogar.tsx`): cartão no topo com o tutorial a rodar em pequeno (`Miniatura`) → toca e abre em grande com voz e ✕ (substituiu o popup "Como funciona" só em texto). `src/tutorial/app/tutorial.tsx` + `.css` (prefixo `tap-`), rota `#/demo-tutorial-app` (`?ecra=tel`). Não está em `TUTORIAIS`/`PASSOS_TUTORIAL` (não é jogo). Desenhos da app: `SvgCoroa` (líder), `SvgRobo`, `IconeJogo`; botões da app desenhados (`Bt`, pílula amarela) também na frase; código "GATOS" + QR desenhado (falso). Passos: 1 cada um no seu celular · 2 Tem TV? [Tenho TV] (TV mostra código + QR) · 3 Sem TV? [Sem TV] (quem cria = líder com coroa) · 4 entrar com código ou QR · 5 falta gente? robô tracejado → cheio · 6 todos tocam em [Pronto] · 7 líder escolhe o jogo · 8 o líder toca na coroa: [Passar a coroa] / [Tornar TV] (15/12, voz regravada) · 9 essa tela vira a TV (sai do jogo). O teste da voz e `gerar.mjs` leem também `src/tutorial/app/tutorial.tsx`. Capturas: `node prints-montra/tut-app.mjs 5199` (+ `tut-app-como.mjs`).
- Por fazer (todos os tutoriais): sincronizar pelo líder; ligar ao popup e ao "Mostrar tutorial". Falta EN nos textos dentro das cenas e nos aria-label de ◀ ❚❚ ▶.
- **Feito (11/12): ecrã de carregamento verdadeiro.** Medido (Playwright/Edge, `#/demo-abertura?barra=1`, 12 jogos): código, conteúdo, ícones e slides já vêm todos no arranque (sem `import()` à parte, ícones = SVG no código); durante a barra não havia pedidos. Faltavam as fontes próprias dos jogos (Luckiest Guy, Uncial Antiqua, Gochi Hand), que o browser só pedia quando o ecrã do jogo aparecia. Agora `precarregar(jogo)` (`src/ui/abertura.tsx`) carrega todas as `document.fonts` em falta + o `precarregar?()` do jogo; ficam carregadas ~1 s depois de a barra abrir. Imagens da net (Se Vira!, Sem Juízo) dependem das jogadas: não se adiantam. A barra fica nos 5 s fixos (`T_CARREGAR`): tudo carrega muito antes, e assim os ecrãs seguem a sala em sincronia.
- **Feito (11/12): i18n das frases** — cada passo tem `en: { frase, voz }` ao lado do PT; `Tutorial.tsx` escolhe pelo idioma da app (`textoPasso`). Tutorial novo = escrever também o `en`.
- **Feito (11/12): textos dentro das cenas** em EN com `tx(pt, en)` de `Tutorial.tsx` (50/50, Ideias, Mona Lixa, Ragerob, Rei, Wi-Fi, Pirata, Máquinas, Sem Juízo). Texto novo numa cena = `tx(...)`. Verificar com `node prints-montra/cenas-tutoriais.cjs` (lista `>texto<` soltos antes de `PASSOS`; só deve sobrar "VS").
- **Feito (11/12): pré-carga** — durante a barra de 5 s o tutorial já está montado, escondido (`.abertura-tut.pre`, `src/ui/abertura.tsx`); o 1.º slide aparece logo que a barra acaba, sem esperar pela sala. Teste: `e2e/tutorial.spec.ts`.
- Resto da app ainda com emojis (566, 155 distintos): uma sessão por jogo com `icones.tsx` no estilo do jogo, depois o comum + i18n; testes podem ficar com emojis.
- Textos brancos ainda sem contorno: nomes do pódio na TV (`PodioEscada`, comum) e as pistas no ecrã de resposta do telemóvel.

## Senha do Wi-Fi — os 8 passos (modelo)
1. Duas equipes: **Azuis** contra **Laranjas**! — 2 pessoas de cada cor
2. Cada equipe tem 4 palavras secretas — cartões 1–4
3. Só o Criptógrafo vê o código secreto! — telemóvel com 4·2·3 e cadeado; rosto `silencio`
4. Ele dá uma pista para cada número — post-its 4 noite · 2 miau · 3 festa
5. A equipe dele tenta acertar o código — pista → número; rostos `pensa`
6. E cada equipe tenta descobrir o código da outra! — espelhado
7. Errou o seu? [X] / Descobriu o dos outros? [alvo]
8. 2 [alvo] ganha. / 2 [X] perde. — troféu

## Próximo passo: pôr o tutorial no jogo (pedido 04/12, por fazer)
- Já existe a fase de abertura em `src/core/sala.ts`: `Abertura { jogo, ate, fase: 'carregar'|'tutorial', ver }`, `T_TUTORIAL = 15 s`, ação do líder para saltar; ecrã em `src/ui/abertura.tsx` (texto `tutorialEmBreve`), usado em `Tv.tsx` e `Jogar.tsx`.
- Popup do jogo no menu: `src/jogar/MenuJogos.tsx` ~linha 83, `<div class="video">` com "vídeo em breve" → trocar pelo `Tutorial` do jogo (sem sincronizar, cada um vê o seu).
- Antes do jogo: na fase `tutorial`, mostrar o `Tutorial` do jogo em vez do texto; duração = nº de passos × 7 s; slide atual calculado em todos os ecrãs por `(agora - inicio) / 7000` (sincronizado sem mensagens extra). ◀ ❚❚ ▶ só no líder → nova ação na sala que muda `inicio`/pausa (todos seguem).
- `Tutorial` precisa de modo controlado: props `i`/`pausa` vindas de fora + callbacks (hoje o estado é interno).
- Registo por jogo: mapa `jogo → componente de tutorial` (ex. `wifi → TutorialWifi`); jogos sem tutorial continuam com o texto atual.
- **Feito (04/12, sem commit):** `sala.ts` → `T_PASSO`, `PASSOS_TUTORIAL { wifi: 8 }`, `duracaoTutorial`, `Abertura.pausa`, ação `tutorial_passo { passo?, pausa? }` (só líder; tick não acaba em pausa). `Tutorial.tsx` → prop `ctl` (modo controlado) + `NavTutorial` exportado. `src/tutorial/registo.tsx` → `TUTORIAIS { wifi }`.
- **Falta:** (1) `src/ui/abertura.tsx` fase tutorial: se `TUTORIAIS[ab.jogo]`, passo = n − ceil(falta/T_PASSO), falta = `ab.pausa ?? ab.ate−agora`; mostrar `Tutorial ctl` em `position:absolute; inset:0; container-type:size`; com TV, telemóvel do líder mostra "olhem para a TV" + `NavTutorial`; nova prop `controlar` vinda do `Jogar.tsx` (só líder → `enviar({tipo:'tutorial_passo',...})`; Jogar.tsx tem trabalho de outra sessão: commitar só o meu hunk). (2) `MenuJogos.tsx` popup: `.video` vira botão "Tutorial" que abre o tutorial em ecrã inteiro com ✕. (3) testes de `tutorial_passo` em `sala-jogos.test.ts`; ver no browser; commit + push.
- **Feito (09/12): tutorial no jogo.** Antes do jogo (`src/ui/abertura.tsx`): se o jogo está em `TUTORIAIS` (`src/tutorial/registo.tsx`) e `PASSOS_TUTORIAL` (`src/core/sala.ts`), passam os slides desenhados em todos os ecrãs, sincronizados pelo tempo da sala; só o líder tem ◀ ❚❚ ▶ (ação `tutorial_passo`) e "Pular"; com TV os telemóveis dizem "Olhem para a TV!" e o do líder tem os botões. Popup do jogo no menu (`MenuJogos.tsx`): botão "Tutorial" abre os slides em ecrã inteiro com ✕. Teste em dev: `#/demo-abertura?ecra=tel` (`&tv=1`, `&lider=0`, `&menu=1`).
- **Novo tutorial num jogo** = `tutorial.tsx` do jogo + entrada em `TUTORIAIS` + nº de passos em `PASSOS_TUTORIAL` (os dois têm de bater certo).

## Revolução das Máquinas — os 13 passos (09/12)
Cargos: Comandante estrela dourada `#ffd23f`, Piloto volante prateado `#e8ecf5`; poderes em ciano `#5fd3e0`.
1. Duas equipes secretas — 3 azuis "contra" 2 vermelhas
2. Um Hacker é a IA Rebelde — roxa `espiao` + cabeça de robô; cinzentos `pensa`
3. O Comandante escolhe o Piloto — lado a lado, seta amarela a apontar para o Piloto
4. Todos votam: aceitam estes dois? — Comandante e Piloto em cima; votantes com Sim/Não por cima da cabeça
5. O Comandante queima 1 carta na firewall — 3 cartas, a do meio cai nas chamas (muro + chamas SVG)
6. O Piloto queima 1. A outra entra no jogo! — 1 cai na firewall, a outra sobe a brilhar
7. [Update] ajuda a Tripulação / [Vírus] ajuda os Hackers — espelhado
8. Cada [Vírus] dá um poder. Só o Comandante usa! — os 4 poderes
9. [lupa] Investigar: vê a equipe de alguém — "Só ele vê!"
10. [olho] Espiar: vê as 3 próximas cartas
11. [megafone] Escolhe o próximo Comandante — a estrela aparece no outro
12. [foguete] Ejetar: alguém sai do jogo. Era a IA? Ganha a Tripulação! — roxa a voar
13. 5 [Update] / 6 [Vírus] — troféu + 1 ícone e 2 pessoas por equipa (antes 11 ícones: demasiados)
- Ficou de fora: veto e 3 falhas.

### Versão anterior (8 passos)
Cores do jogo: Tripulação azul `#4fb0ff`, Hacker vermelho `#ff5a48`, IA roxa `#c07cff`; pessoas sem equipa conhecida = cinzento.
1. Duas equipes secretas: **Tripulação** contra **Hackers**! — 3 azuis "contra" 2 vermelhas
2. Um Hacker é a **IA Rebelde**. Ninguém sabe quem é! — pessoa roxa `espiao` com a cabeça de robô; cinzentos `pensa` + `?`
3. O Comandante [estrela] escolhe o Piloto [volante] — seta amarela entre os dois
4. Todos votam: Sim ou Não — 2 botões de consola + pastilha Sim/Não por cima de cada um
5. Eles escolhem uma carta em segredo — cadeado; Comandante risca 1 de 3, Piloto escolhe 1 de 2; rostos `silencio`
6. [Update] ajuda a Tripulação. / [Vírus] ajuda os Hackers. — espelhado: azul com Update, vermelho com Vírus
7. Cada [Vírus] dá um poder ao Comandante — lupa, olho, megafone, foguete (a voar)
8. 5 [Update]: ganha a Tripulação. / 6 [Vírus]: ganham os Hackers. — troféu + 5 e 6 pastilhas
- Ficou de fora (curto): veto, 3 falhas, "ejetar a IA = Tripulação ganha".

## Pirata a Bordo — os 11 passos (09/12, o utilizador mandou avançar)
Cores: Piratas vermelho-lacre (`#e2412e`), Tripulação azul (`#4fb0ff`); desconhecidos cinzentos. Prefixo `tp-`. Ícones: `IcoP` de `src/jogos/pirata/icones.tsx` (caveira, luneta, curativo, cana, ancora, onda, urna, porta) num selo de pergaminho.
1. **Piratas** contra **Tripulação**! — pessoas vermelhas contra azuis
2. Ninguém sabe quem é pirata! Segura 3 s para veres quem és — pessoas cinzentas com "?"
3. De noite, os Piratas atiram alguém ao mar — pirata → seta → pessoa a cair na onda
4. [luneta] Vigia: revista 1 pessoa e descobre se é pirata — seta "Só ele vê!"
5. [curativo] Médico: protege 1 pessoa, que não cai ao mar
6. [cana] Pescador: se cair ao mar, leva alguém com ele
7. Vários [ancora] Marinheiros escolhem a mesma pessoa: sabem se ela saiu da cabine
8. De dia, conversem: quem é o pirata?
9. Todos votam: o mais votado sai pela prancha (empate: ninguém)
10. Quem cai ao mar já não fala — rosto `silencio` na onda
11. Sem piratas: ganha a Tripulação. Piratas iguais aos outros: ganham os Piratas — troféu + 1 ícone e 2 pessoas por equipa (como o 13 da Revolução)
- Já feito (09/12, sem commit): `src/jogos/pirata/icones.tsx` e emojis trocados no jogo (`comuns.tsx` fitas/lacre/revelação, `telemovel.tsx` placas de quem flutua, botão da revelação, "no mar"; i18n `prConfirmado/prDisparo/prDisparoNada/prMar` sem emoji). `.pr-ic` no fim de `pirata.css`.

## O Rei e o Dragão — passos (10/12: o 2 saiu, ficam 11; aprovados)
Pedido: explicar o que cada um faz e para onde vai, com pouco texto; ninguém é obrigado a mostrar. Cores: equipe Dourada `#e0a92a` (interno `azul`), equipe Verde `#2f9a4a` (interno `vermelho`); desconhecidos cinzentos. Prefixo `trd-`. Desenhos do jogo: `SIMBOLO` (rei, dragão, outros papéis), `Selo` de cera, `Coroa`, `Sol`/`Lua` das salas, `Icone voto`.
1. Equipe **Dourada** contra equipe **Verde**! — 2 douradas "contra" 2 verdes
2. **Dourada**: afaste o [rei] Rei do [dragão] Dragão! / **Verde**: junte os dois! — Rei dourado e Dragão verde a afastar / a juntar
3. Seu celular diz sua sala. Vá para lá! — celular com [sol]; pessoa a andar para a sala [sol]
4. Veja sua carta escondido! Ela diz sua equipe. — pessoa a espreitar o celular com o selo; rosto `silencio`
5. Alguns têm uma missão extra. Está na carta! — 3 selos de papéis extra (ex.: gémeos, medroso, curioso) a aparecer
6. Na sala, conversem: quem é de qual equipe? — 3 cinzentos `pensa` + "?"
7. Pode mostrar sua cor ou sua carta a alguém. / Ninguém é obrigado! — celular com selo; seta "Só ele vê!"; outro de braços… (rosto `silencio`)
8. Cada sala tem um líder [coroa]. Não gostou? Votem em outro! — coroa salta de um para outro
9. No fim da rodada, o líder escolhe quem muda de sala — líder com coroa, seta para um
10. Foi escolhido? Vá para a outra sala! — pessoa a passar da sala [sol] para a [lua]; voz: "Isso se repete algumas rodadas. Só os líderes falam com a outra sala."
11. À meia-noite, o [dragão] Dragão queima a sala dele! — sala do Dragão com fogo, rostos `preocupado`
12. Rei longe do Dragão: ganha a **Dourada**! / Rei com o Dragão: ganha a **Verde**! — troféu + 1 selo e 2 pessoas por equipa
- Ficou de fora (pormenores): o líder nunca é refém; não espreitar o celular dos outros; pontos.

## Sem Juízo — os 12 passos (10/12, aprovados)
Cores: **Acusador** vermelho (`#e0413f`), **Réu** azul (`#2f6fde`), **Juiz** pessoa castanha com peruca branca, **júri** cinzento/branco. Prefixo `tsj-`. Desenhos do jogo: `Martelo`, `Cena` (folha do caso), e os de `info.tsx` (`Peruca`, `Dedo`, `Escudo`, `Saco`, `Mao`, `Galinha`, `Balanca`; passam a exportados). As reações do júri no jogo são emoji → no tutorial vão rostos (`contente`, `pensa`, `preocupado`).
1. **Acusador** contra **Réu**! — pessoa vermelha com [dedo] contra pessoa azul com [escudo]
2. Um é o [peruca] **Juiz**. Os outros são o **júri**. — juiz ao meio, 3 cinzentos por baixo
3. O juiz escolhe o crime: aprova, troca ou escreve outro. — juiz + folha do caso (`Cena`) a trocar uma vez
4. Cada lado recebe 6 [saco] provas no celular. — 2 celulares (vermelho e azul) com grelha 3×2; voz: "Antes, pode juntar até 3 fotos suas."
5. Na sua vez, mostre 1 prova na TV. Explique em voz alta! — acusador → seta → TV com prova grande; barra de 25 s
6. 3 rodadas: primeiro o acusador, depois o réu. — sacos a entrar alternados vermelho/azul (1-2, 3-4, 5-6)
7. Ligue cada prova nova a uma que já está na mesa. — 2 sacos e uma linha a desenhar-se
8. [mão] **Objeção!** O juiz decide. / Aceita: a prova não conta. Recusa: +10 s. — saco do outro riscado com X; 2 por lado
9. [galinha] **Testemunha**: alguém do júri fala 15 s por você! — jurado à sorte com rosto `contente` + seta para o lado que chamou; 1 por lado
10. O júri reage e vota em segredo: [martelo] culpado ou inocente. — 3 jurados com rostos diferentes + martelos tapados (lacre)
11. O [peruca] juiz vê os votos e vota por último. — seta amarela "Só ele vê!"
12. Mais votos **culpado**: ganha o **Acusador**! / Mais **inocente**: ganha o **Réu**! — troféu + 1 pessoa de cada cor; voz: "Os 100 pontos dividem-se pelos votos, e quem ganha leva mais 50."
- Fica de fora (pormenores): voto do juiz vale 2 se o nº de votantes for par; definição "O júri escolhe as provas"; reações anónimas; juiz e júri não pontuam.

## Pensa-Dores — passos (10/12: tirados 3 da lista abaixo, ficam 8; aprovados)
Todos contra todos: **cada pessoa tem a sua cor** (roxo `#7f77dd`, amarelo `#e0a100`, verde `#1d9e75`, coral). Prefixo `tpd-`. Desenhos do jogo (`info.tsx`, passam a exportados): `Balao` (balão de pensamento amarelo, com texto), `Lapis`, `Voto` (visto verde), `Estrela`, `Proibido`; perguntas no balão amarelo-claro `#fff59d` como no jogo.
1. Todos contra todos! Cada um por si. — 4 pessoas de cores diferentes, rosto `contente`
2. Cada rodada tem 3 [balão] perguntas. Iguais para todos! — 3 balões "1 2 3" a entrar; por baixo 3 celulares com o mesmo balão
3. Escreva no celular a resposta mais engraçada! — pessoa `pensa` + celular com balão da pergunta e caixa branca a encher de rabiscos + [lápis]
4. Responda no seu ritmo. Pulou uma? Ela volta depois. — 3 balões; o 2 salta para o fim da fila (uma vez); relógio a andar; voz: "Há um tempo só para as 3. Quem acaba, espera os outros."
5. Agora, vote na resposta mais engraçada! — celular com grelha de 4 balões; o [visto] aparece num (uma vez)
6. 1 voto por pergunta. Dá para mudar! — o [visto] passa de um balão para outro (uma vez)
7. A sua aparece em cinza: não pode votar nela! — grelha com 1 balão cinzento + [proibido] grande
8. Ninguém sabe quem escreveu… até o fim! — balões com "?" no lugar do autor; pessoas `espreita`
9. Na TV: quem escreveu e quantos votos levou. — TV com a pergunta + 2 balões; por baixo de cada um a pessoa autora e bolinhas das cores de quem votou; o que perdeu esbatido; voz: "Sem TV, aparece no celular."
10. Mais votos, mais [estrela] pontos! / Todos os votos: bônus! — 2 barras de pontos a crescer (uma enorme com "+250")
11. A última rodada vale o dobro! / Ganha quem tiver mais pontos. — balão "×2" + troféu com a pessoa que ganhou `contente`
- Fica de fora (pormenores): até 150 letras (80 com mais de 8); a partir do 17.º jogador entra a audiência (vota, não pontua); só 1 resposta = 1000 sem votação; 1000 × parte dos votos; opção "mostrar quem votou".

## 50/50 — passos (10/12: propostos 9; tirados o 3 e o 5 da lista abaixo, ficam 7 com frases curtas; aprovados — ver "Estado")
A história segue **uma pessoa amarela** (`#e0a100`, a autora). Quem vota = pessoas brancas que ficam **azuis** (Sim, `COR_SIM #3E63DD`) ou **vermelhas** (Não, `COR_NAO #E5484D`) ao votar. Prefixo `t50-`. Desenhos do jogo (`info.tsx`, passam a exportados): `Balanca`, `Lapis`, `SimNao`, `Mascara`, `Estrela`, `Dobro`; balança grande da TV (latão + madeira) simplificada.
1. Escreva uma pergunta com 2 respostas. — pessoa amarela `pensa` + celular com a pergunta e 2 botões **Sim** (azul) / **Não** (vermelho) + [lápis]
2. Complete uma frase pronta ou escreva a sua. — celular com "Completar | Escrever a minha"; a lacuna enche-se de rabiscos (uma vez); voz: "Pode trocar de frase até 2 vezes."
3. ~~Envie antes do tempo acabar~~ — **tirado (10/12)**: o celular envia sozinho quando o tempo acaba (`useEnviarNoFim`). Ficam **8 passos** (os de baixo sobem um número).
4. Os outros votam: **Sim** ou **Não**. / Votar não dá pontos. — 4 pessoas brancas saltam e ficam azuis/vermelhas; amarela à parte, `silencio` (não vota na sua)
5. Ninguém sabe de quem é a pergunta… até o fim! — [máscara] grande; pessoas `pensa` com "?"; depois a máscara sai e aparece a amarela
6. Metade de cada lado? Muitos [estrela] pontos! — balança direita, 2 azuis num prato e 2 vermelhos no outro (caem um a um); amarela `contente`
7. Todos do mesmo lado? Zero pontos! — balança a cair para um lado com 4 azuis; amarela `preocupado`
8. Diferença de 1 voto ou menos: **+500**! — balança quase direita (3 contra 2) + "+500" a saltar
9. A última rodada vale o dobro! / Ganha quem tiver mais pontos. — [×2] + troféu com a amarela `contente` + confetes
- Fica de fora (pormenores): até 150 letras; Sim/Não podem ser mudados; trocar de frase 2× (só na voz); audiência a partir do 17.º (vota, não pontua); com 10+ jogadores padrão 2 rodadas; "mostrar quem votou"; prémios do fim; pontos exatos (1000 × (1 − diferença/votos)).

## Se Vira! — passos (10/12: 7 aprovados; passo 2 sem "Segredo!")
A história segue **uma pessoa roxa** (`#534ab7`, cor do jogo); a plateia = pessoas de outras cores. Prefixo `tsv-`. Desenhos do jogo (`info.tsx`, a exportar): `Slide`, `Imagem`, `Setas`, `Estrela`; reações do jogo são emoji → desenhar 4 (riso, palmas, cabeça a explodir, sono) só no tutorial. Regras vistas em `regras.ts` (`sortearOrdem` = derangement, `pontosDe`, `plateia`).
1. Monte slides para outra pessoa! — roxa `pensa` + celular com slide branco: título com [lápis] e 3 quadrados que se enchem de [imagem]; voz: "Você recebe um tema. Pode mudar o título e pôr até 3 imagens. O resto o jogo completa."
2. Os slides trocam de dono. — 3 pessoas em roda, cada slide voa para a do lado; rostos `espreita`; voz: "Ninguém apresenta os seus slides, nem sabe de quem são."
3. Sua vez: slides que você nunca viu! — TV com slide; roxa à frente, `preocupado` → `contente`
4. Passe com [◀ ▶] e invente! — como no jogo: celular = comando ("Slide N de 6" + ◀ creme e ▶ coral gigantes, o ▶ carrega); TV = projetor com o slide 1 → 2 → 3 (uma vez) e a roxa no círculo do canto (refeito 10/12: a 1.ª versão não parecia o jogo); voz: "No último slide pode terminar antes do tempo."
5. Os outros reagem! — 3 pessoas da plateia; reações desenhadas sobem pelas margens
6. Depois, nota de 1 a 5 [estrela]. — celular com 5 estrelas a acender até 4; roxa `silencio` à parte; voz: "Ninguém dá nota a si mesmo."
7. Mais [estrela], mais pontos! — troféu com a roxa `contente` + confetes; voz: "Só quem apresenta pontua: média das estrelas vezes 200, mais 5 por reação. Ganha quem tiver mais."
- Fica de fora (pormenores): 60 s para preparar; tempo da apresentação 60/90/120 s; nº de slides 4/6/8; com mais de 8 jogadores apresentam 8 sorteados; galeria/busca/link; tipos de slide.

## Mona Lixa — passos (10/12: 7 aprovados)
A história segue **uma pessoa laranja** (a artista); os outros = pessoas de outras cores. Prefixo `tml-`. Desenhos do jogo: `MolduraMini`, moldura dourada, placas de latão (`.placa`), parede bordô da TV, placas reveladas verde/vermelha; ícones de `info.tsx` (`Moldura`, `Placa`, `Pincel`, `Mascara`, `Certo`, a exportar). Regras vistas em `regras.ts` (`pontuar`, `montarOpcoes`) e `telemovel.tsx`.
1. Desenhe em segredo o título que saiu! — laranja `silencio` + celular como no jogo: placa "Desenhe: Gato de chapéu" com [lápis] e tela de moldura dourada onde o desenho se faz (uma vez); voz: "Pode trocar o título antes de desenhar."
2. Os outros inventam um título falso. — TV (parede bordô) com o desenho na moldura dourada; 3 pessoas `pensa` + celular "Invente um título falso" a encher de rabiscos; laranja à parte `silencio`; voz: "Um título que pareça verdadeiro."
3. Escolha a placa verdadeira! — celular com placas de latão em 2 colunas, a sua em cinza; o visto salta para uma (uma vez); voz: "A sua não dá. A artista não escolhe. O jogo junta uma falsa."
4. Acertou? +1000! — placa verde (verdadeira) com 2 pessoas por baixo + "+1000" a saltar; rostos `contente`
5. Enganou alguém? +500 cada! — placa vermelha com o dono no círculo e 2 pessoas por baixo; "+500" ×2; dono `contente`, enganados `preocupado`
6. [pincel] Artista: +1000 por acerto! — laranja `contente` com "+1000" ×2 + placa verde com 2 pessoas (10/12: pontos como no Drawful 2; saiu "todos acertaram = 0")
7. Ganha quem tiver mais pontos! — troféu com a laranja `contente` + confetes; voz: "Cada um desenha uma vez por rodada."
- Fica de fora (pormenores): tempos (desenhar 75 s, inventar 40 s, escolher 20 s); falso igual ao verdadeiro é recusado; falsos iguais juntam-se; mais de 8 placas = sorteio; revelação das menos escolhidas para a verdadeira; audiência; rodadas 1–3.

## Ideias Mirabolantes — passos (11/12: 7; saiu o 7 "+1000")
A história segue **uma pessoa vermelha** (cor do jogo, `#c0392b`); os outros = pessoas de outras cores. Prefixo `tim-`. Desenhos do jogo: fichas de patente, planta azul quadriculada presa com fita-cola, moedas douradas com €, carimbo PATENTEADO, mesa verde da TV (`comuns.tsx`); ícones de `info.tsx` (`Ficha`, `Planta`, `Megafone`, `Moeda`, `Carimbo`, a exportar). Regras vistas em `regras.ts` (`novoIdeias` = roda, `notasValidas`, `dinheiro`, `vencedoras`, `pontuar`).
1. Escreva um problema bobo! — vermelha `pensa` + celular com a ficha de patente e o campo a encher; voz: "Ou fique com o sorteado."
2. Os problemas trocam de dono. — 3 pessoas em roda, cada ficha voa para a do lado; voz: "Você recebe o problema de outra pessoa, nunca o seu."
3. Desenhe a solução! — celular como no jogo: tira do problema + planta azul onde a engenhoca se desenha (uma vez) + nome/slogan + "Entregar pedido"; voz: "Dê um nome e um slogan. Quem não entregar não apresenta."
4. Sua vez: apresente! — TV (mesa verde) com a planta presa + ficha (problema, invenção, slogan); vermelha à frente `contente`; voz: "Passe as etapas no celular: problema, desenho, nome e slogan."
5. Invista 3 [moeda]! — celular de investir: 3 moedas em cima, fichas com − / € / +; as moedas saem uma a uma; voz: "Pode pôr todas na mesma. Na sua, não."
6. Mais [moeda], mais pontos! — pilhas de moedas a crescer por cima de 3 fichas; voz: "Cada moeda recebida vale 100 pontos."
7. Ganha quem tiver mais pontos! — planta da vermelha com o carimbo PATENTEADO a cair + troféu + vermelha `contente` + confetes (11/12: o antigo passo 7 "+1000" saiu; o bónus +1000 foi tirado do jogo). Sem bónus (11/12): só +100 por moeda recebida (voz do passo 6).
- Fica de fora (pormenores): tempos (problema 45 s, inventar 90/120/180 s, pitch 30/45/60 s, investir 30 s); "Faltam 15 s!"; mais de 8 jogadores = 8 sorteados apresentam; audiência investe sem pontos; empate na mais financiada = todas levam o bónus.

## Ragerob — passos (11/12: 7 aprovados)
A história segue **uma pessoa laranja** (`#e8762b`); os outros = pessoas de outras cores. Prefixo `trr-`. Modo mostrado: **Apostas** (o padrão); Pilotos só na `voz` do último. Desenhos do jogo: robôs e módulos de `desenho.tsx`, ringue de aço, cartas de metal com rebites, botões de metal, `Icone`/`Moeda`/`Medalha` de `icones.tsx`. Regras vistas em `regras.ts` (`novoRagerob` 500 moedas, `fecharLoja` → `abrirAposta` → `abrirInstalar` → `abrirCombate`, `fecharCombate` prémios/passam, `classificacao` = dinheiro).
1. Os robôs lutam sozinhos! — ringue de aço com 3 robôs do jogo a rodar e a bater (faíscas); voz: "Cada robô tem um corpo, rodas e uma cabeça que diz como luta. Todos começam com 500 moedas."
2. Leilão: dê lances nos módulos! — laranja `pensa` + celular do leilão como no jogo (módulos com a carinha de quem lidera + botão +50); a carinha laranja passa para a frente; martelo bate (uma vez); voz: "Ganha quem der mais quando o martelo bater. O módulo fica com você."
3. Aposte num robô! — celular das apostas: cartas de metal com os robôs do combate; a laranja toca numa (fica laranja) e a carinha aparece; voz: "Não custa nada. Dá para mudar até o tempo acabar."
4. Instale no seu robô! — robô grande na planta azul; o módulo voa para o encaixe a piscar; voz: "Só no robô em que apostou."
5. Controle por 15 s! — celular do comando (frente/trás à esquerda, girar à direita) + o robô a mexer-se na arena; laranja `contente`; voz: "Custa 100 moedas. A cabeça e os módulos atuam sozinhos."
6. Lugar do robô = [moeda]! — pódio: 1.º 250, 2.º 150, 3.º 100, 4.º 50 com moedas a cair; voz: "Os 2 primeiros passam. Na final: 400 e 150."
7. Ganha quem tiver mais [moeda]! — troféu + laranja `contente` + confetes; voz: "No modo Pilotos, cada um monta e conduz o seu robô e ganha por pontos."
- Fica de fora (pormenores): tempos (leilão 30 s +5 s por lance, apostas 20 s, instalar 20 s, combate 90 s); "Dar entrada" = preço base; trocar módulo +50%; fila do controlo; perigos e eventos da arena; combos; loja privada; nº de rodadas.

## Duelo de Rabiscos — passos (11/12: 9; slides feitos — ver "Estado")
A história segue **um mago azul** (`CORES_MAGO[0]` `#2f6fd0`); o rival laranja (`#d9571e`). Prefixo `tdr-`. Desenhos do jogo: magos (`artes/magos.tsx`), cartas (`CartaJogo`), dados de ação/batalha (`artes/dados.tsx`), gema/tinta (`ICONES_STATUS`), colmeia em perspetiva com obstáculos de rabisco (`artes/papel.tsx`), moldes tracejados (`artes/moldes.tsx`). Regras vistas em `regras.ts` (`DADOS_ACAO` 4, `FACES`, `resolver`, gemas +1 por rodada / tinta que sobra / criatura perdida) e `textosBR.ts`.
1. Mago vs mago! — 2 magos do jogo (azul e laranja) com o VS amarelo; voz: "Cada um escolhe um mago. Dá para jogar de 2 a 4."
2. Monte seu exército com [tinta]! — celular com 3 cartas de criaturas a entrar; a barra de tinta esvazia (uma vez); voz: "Até 3 tipos de criatura. A tinta que sobra vira gemas."
3. Desenhe suas criaturas! — celular com o molde tracejado; o desenho faz-se por cima (uma vez); voz: "Use o molde ou desenhe livre. Sem tempo, vale o que tiver."
4. Elas lutam na colmeia! — colmeia em perspetiva com as criaturas azuis num canto e as laranjas no outro (entram a saltar)
5. Role 4 [dado]. Use 1 por vez! — 4 dados (andar, fazer algo, habilidade, coringa); uma criatura anda pelo caminho tracejado; voz: "Andar, atirar ou usar a habilidade. A coringa vale qualquer um. Pode rolar 1 de novo de graça."
6. O que cada [dado] faz? — 4 fases de ~1,75 s numa fila de 3 casas: pegadas (o Duende anda 2 casas pelo caminho tracejado), raio (o Elfo atira a 2 casas, o Lobo cai), redemoinho (o Dragãozinho sopra fogo em 2 casas, 1 ferimento em cada), estrela = os outros 3
7. Colou? Batalha! — 3 placas de madeira, uma de cada vez (~2,3 s): 2 > 1 cai quem defende; 1 = 1 caem os dois; 1 < 2 cai quem atacou (um de cada vez); voz: "De longe, só quem é atacado arrisca."
8. [gema] Gemas = poderes do mago! — mago azul com os 2 poderes; uma gema voa para um (uma vez); voz: "Ganha 1 gema por rodada e quando perde uma criatura. 1 poder por vez, antes do dado."
9. Último mago com criaturas ganha! — troféu + mago azul + confetes
- Fica de fora (pormenores): tempos; especiais de cada criatura; ferimentos e dado de ferimento; obstáculos e muralhas; quem começa a rodada; Lobo anda depois de atacar; definições (tinta 15, desenhar 60 s).

- Regra (11/12): equipas/lados frente a frente escrevem-se "X vs X" (nunca "contra") na frase; na cena, o VS grande amarelo e itálico do Sem Juízo (`.tsj-c1 .tsj-vs`). A `voz` pode dizer "contra". Frases curtas: o detalhe vai na `voz`.
- **Dicas dos toques (18/12)**: no leitor com toques, 3 bolinhas amarelas a piscar em baixo, uma por terço ("Toque aqui para voltar / pausar / passar"); cada uma some quando a pessoa usa esse toque, e fica guardado no aparelho (`localStorage` `nob.dicasToques`). Código em `ToquesTutorial` (`src/tutorial/Tutorial.tsx`), CSS `.tut-dica*`.
