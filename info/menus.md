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
