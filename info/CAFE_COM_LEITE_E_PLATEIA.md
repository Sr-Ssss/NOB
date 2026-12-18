# "Café com leite" e "Plateia" (planeamento, 17/12/2026)

Estado: **só plano**, nada implementado. Decisões em falta no fim.

## O que já existe (não reinventar)
- `audiencia: string[]` em `JogoComum` (`src/core/registo.ts`): **todos** os estados de jogo já o têm. Vota, não pontua, não escreve/desenha. Texto já traduzido: `audiencia` ("Você está na plateia: vota, mas não pontua") em `pt-BR.json`.
- Entra na audiência: quem passa de `max` (só nos jogos em `AUDIENCIA` de `src/core/jogos.ts`: 5050, pensa, mona, ideias) e quem entra a meio (`sala.ts` ~456, qualquer jogo).
- 50/50 e Pensa-Dores já tratam a audiência na votação (`regras.ts` filtra `[...participantes, ...audiencia]`); Senha da Net, Se Vira, Pirata, etc. têm o campo mas só o 50/50, Pensa-Dores e Se Vira o usam a sério.
- Falta: a **escolha explícita** (líder ou jogador) e um sítio onde guardar "quem é plateia / quem é café com leite". Proposta: `r.plateia: string[]` e `r.cafe: string[]` na sala (não por jogo), e `comecar` passa os plateia para `audiencia` em vez de `participantes`; `cafe` fica em `participantes` mas com flag lida pelo jogo.

## Proposta de mecânica (curta)
- **Plateia**: cada jogador, no lobby, toca no próprio boneco/ficha e liga "Só assistir" (o líder também pode ligar por outro). No início do jogo vai para `audiencia`. Jogos onde plateia não faz sentido: o líder vê aviso ("X não pode ser plateia neste jogo") e o jogo conta o jogador como normal.
- **Café com leite**: opção do líder (coroa) por **jogador** (ex.: "Marcar como pequeno") ou por **sala** ("Modo fácil"). Pontua e joga, mas o jogo suaviza-lhe o que é difícil. Em jogos "não se aplica" nada muda.
- `min` do jogo conta só participantes (plateia não conta), tal como já faz a audiência.

## Tabela por jogo (`feito: true`: todos os 12)
Legenda: CL = café com leite; PL = plateia. "n/a" = não se aplica.

| Jogo | CL (o que mudaria) | PL (o que faria) |
|---|---|---|
| 50/50 | Escrever com sugestões prontas (botões de perguntas feitas) + mais tempo; menos texto | **Já feito**: vota sim/não, não escreve, não pontua. Só falta o botão |
| Pensa-Dores | Resposta curta com **frases a meio para completar** / escolher entre 3 respostas; mais tempo | **Já feito**: vota na mais engraçada, não responde, não pontua |
| Se Vira! | Slides mais simples (só imagem, texto curto), mais tempo para preparar, frase-guia por slide | Vota na apresentação (já conta), não apresenta nem prepara slides |
| Mona Lixa | Tema mais fácil (animais/objetos), mais tempo a desenhar, **sem blefe**: só adivinhar o título (opções sem títulos falsos dos outros) | Vota no título verdadeiro, não desenha nem escreve títulos falsos, não pontua |
| Ideias Mirabolantes | Problema já escrito (sugestão) + mais tempo; só desenhar ou só falar | Vota por moedas nas apresentações, não desenha nem apresenta |
| Pirata | **Papel fácil** (sempre marinheiro, nunca pirata/vigia especial); sem blefe (não tem de mentir); votação simplificada | Vota em quem vai ao mar, não tem papel, não pode ser lançado ao mar. Só com 5+ jogadores restantes |
| Rei e Dragão | Sempre **escolhido nas trocas só se pedir**; nunca líder; papel sem blefe; tutorial curto | n/a (equipas e trocas dependem de todos, `podeSeguir` falha sem eles) |
| Revolução das Máquinas | Nunca vírus/rebelde (sem blefe), nunca comandante; ajuda visual da regra por turno | n/a (poucos jogadores, 5-10, e cada voto decide a missão) |
| Senha da Net | Nunca criptógrafo (só adivinha), sem escrever dicas; ou dicas em lista de palavras pré-feitas | Só vê (TV/telemóvel) e não vota; pode "palpitar" sem contar. Equipas precisam de 2+ cada: a plateia não conta |
| Ragerob | Robô com upgrades fixos e luta automática; controlos mais simples; **mais tempo** na aposta; sem leilão complexo | Pode apostar (se houver apostas) sem pilotar; ou só vê. Pontos nunca. Fácil: só assiste |
| Sem Juízo | Nunca juiz; frases curtas; menos fases (sem testemunha/objeção); provas já escritas | Faz de **júri**: vota culpado/inocente (já a falta do júri hoje; ver `PEDIDOS_17-12.md`: júri não faz nada). Encaixa bem |
| Duelo de Rabiscos | Desenho opcional (criatura da biblioteca); **sem lobo**; tabuleiro menor, mais tempo por turno | n/a (2-4 jogadores, 1 contra 1) |
| Desenho no Ar (teste) | Já simples; n/a | n/a |

Resumo: **CL** aplica-se a 10 jogos (mudar conteúdo/papel/tempo); **PL** só encaixa bem em 5050, Pensa-Dores, Se Vira, Mona Lixa, Ideias, Sem Juízo (e Pirata com cuidado).

## Impacto técnico (estimativa)
- Comum (1 sessão): `r.plateia`/`r.cafe` na sala, botões no lobby/menu do líder, `comecar` a repartir. Cada jogo ganha `plateia` opcional em `jogos.ts` (`aceitaPlateia: true`) e `cafe: 'simples' | 'n/a'`.
- Por jogo: PL = quase só ligar o que já existe; CL = ver tabela (regras e conteúdo; mais trabalho em Mona, Pirata, Senha, Ragerob, Sem Juízo).
- Testes: um por jogo para "plateia não pontua e não bloqueia fases"; um para "CL com `min` respeitado".

## Perguntas ao utilizador
1. **CL**: por jogador (líder marca quem) ou por sala ("Modo fácil" para todos)? Recomendo por jogador, com atalho "todos".
2. **CL**: o que é prioridade, **conteúdo mais fácil** (sugestões, temas) ou **papéis fáceis** (nunca pirata/vírus/criptógrafo)? Ou os dois?
3. **CL** nos jogos de blefe (Pirata, Máquinas, Rei, Senha): aceitas "sempre do lado dos bons" (a criança nunca mente) mesmo que desequilibre um pouco?
4. **PL**: é o próprio jogador a ligar "Só assistir" ou só o líder decide? E pode mudar a meio do jogo?
5. **PL** pontua no total do torneio? (Sugestão: não; fica a 0 sem prejuízo.)
6. **PL** nos jogos "n/a" (Rei, Máquinas, Duelo, Ragerob): esconder a opção ou mostrar "indisponível" com o motivo?
7. **PL** em Sem Juízo: aceitas que o júri seja a plateia (vota culpado/inocente), resolvendo o pedido "júri não faz nada"?
8. **PL** com poucos jogadores (ex.: 4 em 5050 com 2 plateia): bloquear o início (`min` só de participantes) ou aceitar o aviso?

---
## DECIDIDO pelo utilizador (17/12/2026) — substitui a tabela acima onde diferir
### Café com leite (só muda o que está listado; o resto igual aos outros jogadores; sem mais tempo em nenhum jogo)
| Jogo | CL |
|---|---|
| 50/50 | Só perguntas/frases **sugeridas**, sem poder alterar nem opção de alterar |
| Pensa-Dores, Se Vira, Mona Lixa, Ragerob, Duelo | Nada muda |
| Ideias Mirabolantes | Problema **fixo** (sugerido), não pode mudar |
| Pirata | Papel fácil, **nunca pirata** |
| Rei e Dragão | **Nunca líder**; papel sem blefe nem confusos |
| Máquinas | **Nunca comandante**, só piloto |
| Senha da Net | **Nunca criptógrafo** (só isso) |
| Sem Juízo | **Nunca acusador**; pode ser o culpado (mais fácil inventar defesa) |

### Plateia
- Só **participa nas votações, todas as de todos os jogos**; cada voto vale **o mesmo** que o de um jogador e conta para os resultados. Não joga, não ganha pontos, não apresenta.
- Escolha pelo líder (como escolhe a TV): CL e Plateia marcados **individualmente**, também para quem já estava na sala.
- Opção do líder "quem entrar agora vai para a plateia". Esses entram podendo escolher um **boneco já usado**, mas com **nome único** (não repetido).
- Perguntas 1 a 8 do plano: respondidas por esta secção (restantes: sem preferência, decidir ao implementar; plateia não conta para o mínimo).

## Estado da implementação
- **Fase 1 feita (17/12)**: `Jogador.plateia/cafe`, `EstadoSala.plateiaNovos`, ações `marcar` e `plateia_novos` (só líder, fora de jogo), `jogam(s)` em `sala.ts` (`comecar` põe a plateia em `audiencia`), botão "Plateia e café com leite" no menu da coroa (`src/ui/membros.tsx`), plateia nova repete bonecos (`Jogar.tsx`), teste `src/core/plateia.test.ts`.
- **Fase 2 por fazer**: confirmar em cada jogo que a `audiencia` vota em TODAS as votações com o mesmo peso (hoje só 50/50, Pensa-Dores, Se Vira o fazem; ver `grep audiencia src/jogos/*/regras.ts`) e que não pontua/escreve/desenha/apresenta.
- **Fase 3 por fazer**: café com leite por jogo (tabela "DECIDIDO"); ler `cafe` dos `jogadores` em `novo(...)` ou no reducer de cada jogo.

## Fases 2 e 3 feitas (17/12)
- **Plateia vota** (mesmo peso, não pontua): 50/50, Pensa-Dores, Mona, Ideias, Se Vira (já faziam), + **Sem Juízo** (júri = `votantes(e)`). **Pirata e Máquinas: a plateia NÃO vota (decidido 17/12)**. **Não aplicado**: Rei (votações dentro da sala/equipa), Senha, Ragerob, Duelo.
- **Café com leite**: `novo(..., cafe)` no registo. 50/50 (`Escrever facil`: pergunta sorteada qualquer, a criança só preenche a lacuna; sem escrever a sua nem trocar), Ideias (problema só leitura), Pirata (fim da ordem: nunca pirata), Rei (carta Corte/Rebelde, nunca líder), Máquinas (nunca comandante), Senha (nunca criptógrafo), Sem Juízo (nunca acusador). Pensa-Dores, Se Vira, Mona, Ragerob, Duelo: nada.
- **Por verificar no browser**: ecrã de plateia no Pirata/Máquinas, `EscreverFacil` do 50/50, TV do Sem Juízo com plateia (contadores do júri). Testes: `src/core/plateia.test.ts`.

## Nome "tv" (17/12)
- `ehNomeTv` (`sala.ts`): "tv", "Tv", "T.V"… entrando numa party **sem TV** (também o criador, que cria sem TV) fixa `novaTv` e o aparelho passa a TV (mecanismo existente de `passarATv`). Com TV na party é um nome normal.
- O líder pode tornar-se TV sozinho (regra "fica alguém a jogar" removida); o próximo a entrar fica líder (`escolherVip`).
- TV: botão pequeno "Deixar de ser TV" (canto do lobby, `tv-deixar`) → `deixarTv` em `ligacao.ts` grava o estado com `assumirSemTv` e vai a `#/criar`. **Por testar com 2 aparelhos** (passagem real não é coberta pelos testes).
- Rei e Dragão com café com leite: nunca Rei/Dragão (nem papéis especiais); a carta é trocada com Corte/Rebelde de alguém que não é CL.

## Design escolhido: C "bonecos com selo" (17/12)
- No **menu da coroa** (por baixo de "Passar a coroa" e "Tornar TV", só fora de jogo): grelha dos jogadores (humanos e bots); tocar roda normal → plateia → café com leite → normal. Selo em círculo branco: **olho** (plateia, `SvgOlho`) e **chávena** (café com leite, `SvgCafe`), SVG próprios em `src/ui/iconesMenu.tsx` (sem emojis). Por baixo, interruptor "Quem entrar agora vai para a plateia".
- Selo também no lobby (lista de bonecos e TV via `marcaJogador`; coroa e robô têm prioridade) e no **meu boneco grande** (`.selo-eu`) com o texto "Plateia: só vota" / "Café com leite".
- 50/50 café com leite: Sim/Não fixos (sem "toque para editar").
- Sem Juízo: os martelos do veredito incluem a plateia (`Votos` em `comuns.tsx`). Senha da Net: plateia sem TV vê "só assiste" (`plateiaSoVe`).
- Visto no browser (telemóvel 375 px): menu, ciclo de toques, selos no lobby, opções do jogo com linhas, 50/50 café com leite a enviar. Sem erros na consola.

## Menu da coroa em grelha 2×2 (17/12, substitui a grelha de bonecos que rodava)
- Botões: "Passar a coroa", "Tornar TV", "Café com leite", "Plateia" (estes 2 só fora de jogo); por baixo, o interruptor "Quem entrar agora vai para a plateia".
- "Café com leite" / "Plateia" abrem a lista de bonecos: toca para marcar/desmarcar; marcar um tira o outro.
- Nome "tv": ao carregar em Entrar numa party sem TV aparece um aviso ("Sim, virar TV" / "Mudar o nome").
- TV: "Deixar de ser TV" passou a pílula com contorno, ícone e texto maior (escala com a TV).
- Visto no browser: grelha, listas, exclusão plateia/café, aviso do nome tv, passagem para TV.

## Café com leite secreto (18/12)
- Só o **líder** vê quem é café com leite (menu da coroa e selo no lobby dele). Os outros, a TV e o próprio jogador não veem nada (`marcaJogador(..., verCafe)`; `selo-eu` só mostra chávena ao líder). Os ecrãs fáceis (50/50, Ideias) não dizem que são fáceis. Nota: o campo `cafe` vai na vista pública (precisa dele o telemóvel da criança); só não aparece no ecrã.

## Plateia: sem "Pronto" e votações esperam por ela (18/12)
- `todosProntos` ignora a plateia; o botão "Pronto" some para a plateia (lobby e `Preparar`); contagens "x/y prontos" (TV e telemóvel) sem a plateia.
- Votações só acabam antes do tempo quando também votou a plateia que saiu (ecrã bloqueado / sem rede): 50/50, Pensa-Dores, Mona (escolher), Se Vira (notas), Ideias (investir), Sem Juízo (júri). Se não voltar, acaba pelo tempo. Com tempo ∞ (50/50 e Pensa-Dores) não espera, senão nunca acabava.
- `comecar` passa logo os `ligados` ao jogo, para a plateia não começar como "saída".
