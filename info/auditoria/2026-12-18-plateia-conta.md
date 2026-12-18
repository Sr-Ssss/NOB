# Plateia conta para o mínimo (18/12, feito)

## Regra
- Jogos de votação (50/50, Pensa-Dores, Se Vira!, Mona Lixa, Ideias Mirabolantes): a plateia conta para o mínimo do jogo, mas tem de haver pelo menos 2 a jogar mesmo (`MIN_JOGAM_PLATEIA` em `src/core/jogo.ts`).
  - Exemplo: 2 crianças a jogar + 2 pais na plateia = 4, o que chega para o 50/50 (mín. 3) e para o Pensa-Dores (mín. 4).
- Sem Juízo: a plateia vota, mas os papéis precisam de 3 jogadores a sério. Fica com o olho, mas a plateia não conta para o mínimo.
- Os outros jogos: a plateia só assiste (olho riscado).

## Onde está
- Registo: `minJogam` em `src/core/registo.ts`. Catálogo: `minJogam` e `plateia` em `src/core/jogos.ts` (um teste confirma que batem certo).
- Início e sorteio dos modos: `chegaGente` em `src/core/sala.ts`.
- Pausa a meio: `faltaComPlateia` (`src/core/jogo.ts`) no reducer de `ligados` dos 5 jogos.
- Menu (telemóvel, popup, TV, modos): `motivo(j, jogadores, semTv, plateia)`. A TV passou a contar só quem joga em `n` (antes contava também a plateia).
- Ícone: `SvgPlateiaJogo` (`src/ui/iconesMenu.tsx`), à esquerda do relógio, com tooltip `comPlateia`/`semPlateia`.
