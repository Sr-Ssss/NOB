# Respostas Rápidas (Pensa-Dores, id `pensa`) ✅ regras novas programadas e aprovadas (03/12/2026)
Todos contra todos: em cada ronda, 3 perguntas iguais para todos; a sala vota na mais engraçada.
Objetivo das regras novas (decididas pelo utilizador a 03/12): menos tempo parado e mais variedade (achava o jogo "o mais chato").

- Jogadores: **mínimo 4**, máximo 16. A partir do 17.º entram como audiência (vota, não pontua).

## Definições (VIP)
| Opção | Valores | Padrão |
|---|---|---|
| Rondas | 1 · 2 · 3 | 2 |
| Escrever (total para as 3) | 60 · 90 · 120 s | 90 s |
| Votar (total para as 3) | 30 · 45 · 60 s | 45 s |
| Mostrar quem votou o quê | Sim · Não | Sim |

Sem duelos e sem ronda final (`DefPensa.final` ficou opcional e é ignorado, só para salas/demos antigas).

## Ronda
- **3 perguntas** (`POR_RONDA`), as mesmas para todos; não se repetem no jogo. Pool = todas as perguntas de `conteudo/pensa-dores.json` (também as antigas "final").
- Cartas de regra por pergunta ("só 3 palavras", "tem de rimar"…): experimentadas a 03/12 e **retiradas a pedido do utilizador** (não gostou). Não voltar a pôr sem ele pedir.
- **Escrever ao próprio ritmo**: cada um responde às 3 ("Seguinte" salta e volta depois); quem acaba espera. Fecha quando todos os ligados acabam ou o tempo total acaba (o telemóvel envia os rascunhos no fim). Até 150 caracteres; com mais de 8 jogadores, 80.
- **Votar ao próprio ritmo**: 3 grelhas seguidas, **1 voto por pergunta, nunca na própria** (a própria aparece em cinzento). Pode mudar-se (o reducer aceita). Quem só tem a própria numa pergunta salta-a. Votam jogadores e audiência ligados. O telemóvel vota pela posição `#i`.
- **Revelar**: a TV mostra as 3 seguidas (`T_REVELAR` 8 s cada; grelha por ordem de votos, com autores, votos e pontos; a que perdeu esbatida), depois o placar (8 s). Pergunta sem respostas salta-se.

## Pontos
- Por pergunta: `1000 × % de votos`; 100% = +250 "Arrasou". Só 1 resposta = 1000 sem bónus nem votação.
- **Última ronda ×2** (com 2+ rondas). Quem vota não ganha pontos.

## Código
- `regras.ts`: estado `perguntas[3]`, `respostas[q][autor]`, `ordem[q]` (posições da grelha), `votos[q][votante]`; `acabouEscrever`/`acabouVotar`/`votaveis`; fases `escrever → votar → revelar ×3 → placar → … → fim`. Ações `responder {q, texto}`, `votar {q, autor}`.
- Vista: `feitas[id]` (perguntas já respondidas/votadas), `opcoes[q]` (grelhas, só com tags), `resultados` (revelados até `atual`).
- Bots (`src/core/ia.ts`): respondem às 3 e votam nas 3. Demo: `#/demo-pensa?fase=escrever|votar|revelar|placar|podio&ecra=tv|tel`.

## Visual — "Balões de pensamento"
- **TV**: fundo escuro com brilho roxo; letra Luckiest Guy; pergunta amarelo-claro #fff59d (`.pd-letra.perg`); relógio redondo no canto.
  - escrever/votar: "Pensem!" / "Votem no celular!" + as 3 perguntas lado a lado + bonecos com balãozinho ("…", "2/3" ou ✓).
  - revelar: "1 / 3" + pergunta + grelha de balões (até 4×4) com votantes e autor.
  - placar / fim: `PodioEscada` + Outra vez / Menu.
- **Telemóvel** (`var(--fundo)`, sem scroll): escrever = "1 / 3" + pergunta num balão + boneco + caixa branca + Seguinte / Enviar; votar = "1 / 3" + pergunta + grelha 2 colunas (a própria em cinzento); revelar = grelha como a TV (sem TV, com quem votou); espera = boneco com balão "…"/✓.
- Texto dos balões ajusta-se sozinho (`src/ui/encaixar.ts`). Medir: `node prints-montra/medir-baloes.mjs`, `node prints-montra/medir-centralizar.mjs pensa`; e2e `npx playwright test e2e/tel-scroll.spec.ts e2e/tv-scroll.spec.ts -g pensa`. Capturas: `node prints-montra/prints-pensa.mjs` → `prints-montra/todos/pensa_*.png`.
- Nota: no Preact deste projeto `style={{ width: n }}` com número não aplica — usar `${n}px`.

## Conteúdo
- Perguntas família em pt-BR + EN (`conteudo/pensa-dores.json`).

## Ideias guardadas para depois (não pedidas)
- Aposta no vencedor, TV lê as respostas com vozes, reações com emojis ao vivo, adivinha quem escreveu.
