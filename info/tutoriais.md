# Tutoriais — PADRÃO APROVADO (04/12/2026)

> Todos os tutoriais seguem este padrão. Modelo de referência (aprovado pelo utilizador): **Senha do Wi-Fi** — `src/jogos/senha-wifi/tutorial.tsx` + `tutorial.css`. Ver: `#/demo-tutorial-wifi?ecra=tel` (telemóvel) e `#/demo-tutorial-wifi` (TV).

## Formato
- Slides: **8 passos, ~60 s**; passa sozinho a cada ~7 s; barra de progresso em cima; botões ◀ ❚❚ ▶ (desenhados, sem caracteres/emoji).
- Só o **líder** controla; todos os ecrãs veem o mesmo slide (com TV: na TV).
- Aparece antes do jogo ("Mostrar tutorial") **e** no popup do jogo no menu, **já a rodar em pequeno** (`Miniatura`: desenhado a 1280×720 e encolhido; tocar abre em grande).
- Pode ter mais de 8 slides se o jogo precisar (o nº tem de bater com `PASSOS_TUTORIAL` em `src/core/sala.ts`).
- Barra: com a sala a mandar segue `passou` pela largura (um `animationDelay` mudado a cada render fazia a barra encher antes do slide passar); sem sala, a pausa guarda o tempo corrido.
- Cada passo: `{ frase, cena, voz? }`. `voz` = texto para leitura futura (quando a frase tem desenhos, escrever a voz por extenso).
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
- Por fazer (todos os tutoriais): sincronizar pelo líder; ligar ao popup e ao "Mostrar tutorial"; i18n das frases; pré-carregar (1.º slide demora ~2 s).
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
