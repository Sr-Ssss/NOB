# Redesenho dos menus (10/12/2026)

## Feito (sem commit)
- **Menu de jogos do telemóvel** (`src/jogar/MenuJogos.tsx`, `src/ui/estilo.css` bloco "menu A"): centrado, título ao meio + ✕ no canto, botões Aleatório/Torneio (dado/taça SVG), grelha 2 colunas, motivo curto ("Mín. 6") nos esbatidos. Cabe sem rolar em 360×640 e 375×812.
- **Menu da TV** (`src/tv/Tv.tsx`, `estilo.css` bloco "menu da TV (10/12)"): esquerda = título grande (contorno/sombra) → trailer 56cqh com jogadores (canto sup. esq.) e tempo (canto sup. dir.) e resumo por cima em baixo → placa laranja de alerta (`.placa-alerta`, `SvgAlerta`) ou "Jogar · OK". Direita = roda 3D (`.roda-jogos`, `distRoda`), ↑↓ rodam com volta, roda do rato também. QR 128.
- Ícones partilhados sem emojis: `src/ui/iconesMenu.tsx` (relógio, pessoas, dado, taça, TV, play, alerta).
- i18n: `mjAleatorio`/`mjTorneio` sem emoji; novos `mjCurtoMin/Max/Tv/EmBreve`.

## Feito depois (10/12, sem commit)
- Robô (`SvgRobo`, `marcaJogador` em `iconesMenu.tsx`): olhos verdes com brilho = IA ligada; pretos = desligada. Na fila do lobby, faixa da TV e popup do bot. Coroa SVG no lugar de 👑.
- Lobby "espera B" (`Jogar.tsx` → `Lobby`, CSS `.lobby-b`): como descrito abaixo. Jogador vê os outros + pílula "[líder] coroa escolhendo..."; líder vê todos + robô tracejado, Pronto discreto, Escolher jogo + comando (ícone). Cabe em 360×640.
- Ecrã inicial (`main.tsx` → `Inicio`, CSS `.inicio-b`): caixinhas por letra (input invisível por cima), Criar party amarelo, barra de 3 ícones em baixo.
- Teste no browser com 2 jogadores: 2.º separador com `&eu=2` no URL (`meuId` usa outra chave).

Commits: `e457362` (menus jogos/TV), `17f9563` (lobby B, inicial, robô). Tudo publicado.

## Pedido seguinte (10/12) — por fazer
1. Separar o popup "Aleatório" do "Torneio" (hoje os 2 botões do menu abrem o mesmo `PopupModos` em `src/ui/modos.tsx`).
2. Concluir o Torneio: o utilizador diz que não mostra ecrã final e não passa vários jogos. Lógica em `src/core/modos.ts` + `sala.ts` (`torneio`, `torneio_prox`, `outra_vez` → `fecharJogoTorneio`, roleta no tick ~l.585). Suspeitas por confirmar: depois do 1.º jogo o "Preparar" fica à espera de "Pronto" de todos; o `menu` de algum fim de jogo acaba o torneio. Reproduzir antes de mexer (e2e `e2e/modos.spec.ts` só cobre 1 jogo).
3. Reorganizar o menu de configuração dos jogos (melhor dividido) — mostrar mockup antes.
- Feito: torneio — ⏹ "Acabar partida" fecha só o jogo (conta como jogado, 0 pontos) e vai ao placar; "Sair do torneio" mostra o pódio; só o "Menu" do pódio apaga o torneio (`sala.ts` case `menu`/`acabar`, teste em `modos.test.ts`). Verificado no browser: 2 jogos + pódio.
- Feito: botões roxo-claro (`--noite-2`) passaram a creme com sombra (ícones redondos, cartões de jogos, linhas das Configurações) — bloco no fim de `estilo.css`. Utilizador escolheu o creme entre 4 opções.
- Feito: cartão "Como funciona" no topo do Como jogar (criar, entrar, TV, robôs, jogar) — `COMO_FUNCIONA` em `ComoJogar.tsx`, mesmo `PopupInfo`.
- Feito: Configurações → Som, Vibração (ligados por defeito) e Menos animações (classe `menos-animacoes` no <html>, CSS no fim de `estilo.css`). Em `ui/acessibilidade.ts`: `vibrar()` (usar sempre em vez de `navigator.vibrate`) e `somLigado()` (sons do Duelo). Textos PT/EN em `TXT` no `Definicoes.tsx`, fora dos i18n.
- Ideias de configurações por fazer: boneco/nome padrão, cores para daltónicos, apagar os meus dados, enviar opinião, manter ecrã ligado.
- Feito 11/12: placar do torneio com SVG (`Icone` taça); o fim do torneio usa o `PodioEscada` comum (escadinha + lista), com a medalha ao peito do boneco como em todos os jogos.

## 17/12 — feito (sem commit)
- Menu de jogos do telemóvel em lista de 1 coluna (proposta C): arte 60–84px à esquerda, tempo+jogadores no canto sup. dir., todos os tipos em baixo; cartões continuam creme.
- "Aleatório" passou a **Indecisos** (`PopupIndecisos`): abas Sortear (roleta) / Votar (líder marca até 6, `MAX_VOTACAO`). "Torneio" tem popup próprio (`PopupTorneio`) com "Ver placar".
- **Votação** (`sala.ts`: `votacao`, `votar`, `votacao_fechar`; ecrã `Votacao` no telemóvel e na TV): só humanos ligados votam; todos votaram → fecha; empate → sorteio entre empatados. Resultado: líder tem "Jogar", "Mostrar tutorial" (`jogar` com `tutorial`) e "Cancelar".
- **Placar da sala** (`placarSala`): cada jogo acabado (fora e dentro do torneio) soma pontos por lugar (1.º = nº de participantes … último = 1). Só vive na sala (não vai para o histórico). Testes em `modos.test.ts`.
- Por fazer: e2e `e2e/modos.spec.ts` ainda espera o popup antigo.

## Pedido (17/12) — feito: escolher boneco com palco
- Utilizador escolheu "palco + grelha" (das 4 propostas: carrossel, palco+fita, só boneco, grelha 3×3).
- O escolhido (`.palco`, já **sem** o disco de fundo — o utilizador tirou-o) **balança** (`palco-balanca`, ±6°) e **pisca**; ao trocar entra com um pulo (`key={avatar}`).
- Grelha **3×3 paginada** (`POR_PAG = 9`, 2 páginas; abre na página do boneco escolhido): seta grande creme `.seta-pag` à direita ("Próximo") e à esquerda ("Anterior") só quando há para onde ir; `.seta-pag-vaga` guarda o lugar. Grelha **parada**: tem `sem-anim` (o `piscar.ts` salta-a). Sem animação com `prefers-reduced-motion`.
- Nome e grelha em caixas translúcidas (`#ffffff10`, borda `#ffffff1c`) com a **mesma largura** `--larg` e alinhadas ao centro; setas fora da caixa (absolutas), não desalinham. Versão `--noite-2` com sombra foi recusada ("feia, desalinhada"). Borda coral ao escrever. Só em `.boneco-b`.
- Cabe sem rolar em 375×812 e 360×640.

## Pedido (10/12) — feito
- Escolher boneco: `form.pag.lobby-b.boneco-b` (← · código; boneco 140px + nome com lápis; grelha 6×3; Entrar). e2e espera `.boneco-b` (já não há o texto "Escolha seu boneco").
- Configurações: `.definicoes-b` (grupos `.def-grupo` de `.def-linha`: idioma PT/EN, 2 interruptores `role=switch`, privacidade/NPN com seta). Ícones novos em `iconesMenu.tsx`: Globo, Toque, Letra, Cadeado, Antena, Segue.
- Como jogar: `src/ui/ComoJogar.tsx`, rota `#/como-jogar`, reaproveita `.menu-tel` e `PopupInfo` (mapa id → info de cada jogo; jogo novo = acrescentar lá).
- Por ver: o cadeado do lobby ainda é emoji (`CadeadoParty` em `ui/membros.tsx`).

### Texto original do pedido
Regras do utilizador: bonito, simples, **pouco texto**, centrado, sem emojis (SVG de `src/ui/iconesMenu.tsx`, cores do app: `--noite`, `--noite-2`, `--creme`, `--coral`, amarelo `#ffd25a`). Mostrar mockup antes se a mudança for grande; o utilizador escolhe.
1. **Escolher boneco** (`EscolherBoneco` em `src/jogar/Jogar.tsx:94`, rota `#/criar` e entrar com código): hoje grelha 6×3 colada ao topo, "← Voltar" texto, "Escolha seu boneco", campo "Seu nome", Entrar. Centrar na vertical (como `.lobby-b`/`.inicio-b`), seta SVG em vez de "← Voltar", menos texto.
2. **Configurações gerais da app** (`src/ui/Definicoes.tsx`, rota `#/definicoes`; não as dos jogos): redesenhar no mesmo estilo (centrado, linhas/interruptores limpos, ícones SVG, menos texto).
3. **"Como jogar" novo**: ecrã com a info de **todos os jogos** (botão "Como jogar" do ecrã inicial, hoje `emBreve` em `Inicio`/`src/main.tsx`). Usar a info existente de cada jogo (`PopupInfo`/`InfoJogo` em `src/ui/infoJogo.tsx`, conteúdo em `src/jogos/*/info.tsx`) **sem alterar o conteúdo nem o componente da info**: só uma lista bonita dos jogos (ícone `IconeJogo` + nome) que abre a info de cada um. Rota nova p.ex. `#/como-jogar`.
4. Verificar no browser (375×812 e 360×640), `npm test`, `npm run lint`. Commit+push só dos ficheiros desta tarefa (outras sessões mexem em `main.tsx`, i18n: separar hunks com `git apply --cached`).

## Pedido original (já feito, para referência)
1. **Robô SVG** (substitui 🤖 em `Jogar.tsx:260,265`, `Tv.tsx` faixa-bonecos, `ui/membros.tsx:67`): olhos **verdes acesos** quando `j.ia` (joga sozinho), **pretos sem luz** quando não. Pôr em `iconesMenu.tsx` como `SvgRobo({ ligado })`. O "+ bot" = círculo tracejado com robô.
2. **Lobby "Espera B"** (`Lobby` em `src/jogar/Jogar.tsx`, serve jogador e líder). Menos texto possível:
   - Topo: seta ← (sair) | código (+cadeado se líder, + ícone TV em vez do texto "TV ligada") | líder: botão coroa (passar liderança).
   - Centro (vertical): o meu boneco grande (~110px) + nome com lápis; fila dos outros (coroa no líder, ✓ nos prontos; líder vê "+ robô" tracejado no fim). Tirar a dica "Toque num jogador…".
   - Jogador: faixa "[boneco do líder] 👑 a escolher..." (coroa SVG, sem emoji). Em baixo "Pronto".
   - Líder: coroa por cima do próprio boneco; em baixo "Pronto" discreto (creme) e "Escolher jogo" amarelo grande + botão só-ícone do comando da TV ao lado.
3. **Ecrã inicial** (`Inicio` em `src/main.tsx` — outra sessão também mexe neste ficheiro: editar só esse bloco): logo + 3 bonecos ao centro, caixa do código (5 caixinhas por letra), Entrar, "ou", Criar party (amarelo); em baixo barra de 3 ícones SVG (Definições, Como jogar, Histórico) em vez de ⚙️📖🕘.
4. Verificar no browser (telemóvel 375×812 e 360×640), `npm test`, `npm run lint`.

## Notas
- A app em dev esteve partida por outra sessão (tutorial do Pensa-Dores: `registo.tsx` importa `TutorialPensaDores` que ainda não existia). 1 teste falha em `sala-jogos.test.ts` (duração do tutorial pensa) — dessa sessão, não destes menus.
- Para ter um 2.º jogador no browser: separador novo em `#/jogar?sala=<código>`.
