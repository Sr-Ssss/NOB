# Respostas Rápidas ✅ planeado
Duelos: cada pergunta vai para 2 jogadores e a sala vota na resposta mais engraçada.

- Jogadores: **mínimo 4**, máximo 16. A partir do 17.º entram como audiência (vota, não pontua).
- Com 4 jogadores há 2 votantes por duelo; com 3 só haveria 1, por isso não se permite.

## Definições (VIP)
| Opção | Valores | Padrão |
|---|---|---|
| Rondas normais | 1 · 2 · 3 | 2 |
| Ronda final | Sim · Não | Sim |
| Escrever | 60 · 90 · 120 s | 90 s |
| Votar | 10 · 15 · 30 s | 15 s |
| Mostrar quem votou o quê | Sim · Não | Sim |

## Distribuição
- 4–8 jogadores: `n` perguntas; a pergunta `i` vai para os jogadores `i` e `i+1`. Cada um responde a 2.
- 9–16 jogadores: 1 pergunta por jogador, em pares. Se `n` for ímpar, há um duelo a 3 (A/B/C).

## Escrever
- Perguntas uma a uma, com "Seguinte". Até 150 caracteres, sem filtro.
- Enviar + caixinha ✅/❌ na TV e nos telemóveis. A fase acaba quando todos enviam ou o tempo termina.
- Sem resposta = não conta. O adversário ganha 100% sem bónus. Se nenhum dos dois respondeu, o duelo salta-se.

## Votar
- A TV mostra A | B sem nomes. Votam todos menos os autores; pode mudar-se o voto; caixinha ✅/❌.
- Revelar: os avatares caem do lado escolhido, aparecem os autores e os pontos.
- Quem vota não ganha pontos.

## Pontos
- `1000 × % de votos`. 100% = +250 "Arrasou". **Última ronda normal ×2** (com 2+ rondas; confirmado pelo utilizador a 18/11). Votar na final dura 2× o tempo de votar.

## Final — todos contra todos
- A mesma pergunta para todos (60 s). Até 150 caracteres; com mais de 8 jogadores, 80 caracteres.
- A TV mostra todas as respostas anónimas (grelha até 4×4).
- Cada jogador tem 3 votos para distribuir (pode pô-los todos na mesma). **A própria resposta aparece em cinzento e não se pode votar nela.**
- Cada voto recebido vale +300.

## Visual — tema "quadro de giz" (escola)
- **TV**: quadro verde-escuro com moldura de madeira; letra tipo giz; pergunta no topo; respostas A) e B) em caixas tracejadas a giz; timer em baixo. Revelação: os bonecos aparecem na caixa que votaram, como desenhos a giz; nomes e pontos escritos a giz.
- **Final (todos contra todos)**: grelha de respostas no mesmo quadro.
- **Telemóvel — escrever (sala de aula)**: fundo = **carteira de madeira bege**; a resposta escreve-se num **papel pequeno tipo post-it, levemente rasgado nas pontas**; a **pergunta flutua por cima num balão de pensamento**; topo com "1/2" + timer + ⓘ; botões "Seguinte" e "Enviar" (coral).
- **Transição escrever → votar** (curta, ~1 s; só ideia — animações ficam para a fase de arte): o papel dobra-se e voa para cima, o balão de pensamento some, e a "câmara" levanta rápido para a frente, para o **quadro de giz**.
- **Telemóvel — votar (quadro de giz)**: pergunta + **2 caixas grandes de giz** (A / B), metade do ecrã cada uma; ✓ no voto escolhido.
- Sem TV: no fim de cada votação, o telemóvel mostra a revelação da TV.

## Design novo (02/12, em curso — direção C "Balões de pensamento")
Maquetes: `prints-montra/proposta-pensa-tv.html` (A Duelo, B Quadro de giz, **escolhida C**). Gerar: `node prints-montra/proposta-pensa.mjs <nome>`; capturas do demo: `node prints-montra/prints-pensa.mjs tv|tel [fases]`.
- **TV — votar**: fundo escuro com brilho radial roxo (como o Se Vira!); pergunta grande desenhada (branca, contorno preto) no topo; cada resposta num balão de pensamento branco gigante (texto azul-noite) a sair de uma "cabeça" "?" (A coral, B azul); votantes em círculos brancos em baixo com ✓ verde; relógio redondo no canto. O quadro de giz fica de lado.
- **Restantes (maquete `proposta-pensa-final.html`, aprovada 02/12)**: TV escrever = "Pensem!" + cada boneco num círculo com um balãozinho ("…" a pensar, ✓ verde = enviou); revelar = no lugar do "?" aparece o autor (círculo com anel coral/azul + nome), os votantes ficam dentro do balão que escolheram, pontos num comprimido (amarelo se ganhou) + "Arrasou!" verde; o balão perdedor fica esbatido; final = grelha de balões (3×2…4×4) + votantes com ✓; fim = `PodioEscada` + restantes + Outra vez / Menu. Telemóvel (`var(--fundo)`): escrever = "1 / 2" + pergunta num balão + boneco + caixa branca + Seguinte / Enviar; votar = pergunta desenhada + 2 balões grandes (o escolhido com ✓, o outro esbatido); autor = "O teu duelo!" + o seu balão + boneco; final = 3 bolinhas de votos + grelha de balões (o próprio em cinzento, contador amarelo); espera = boneco com balão "…" + "Olhem para a TV".
- **Aplicado (02/12, sem commit)**: `comuns.tsx` (`Nuvem` = SVG de 10 círculos esticável com `vector-effect`, `Circulo`, `Cabeca`, `Relogio`, `comp()` = letra menor para respostas compridas, `PlacarPensa` = `PodioEscada`, `frasePensa`), `tv.tsx` (sem `Quadro`; ecrãs `.pd-ecra`), `telemovel.tsx` (`Espera` com boneco a pensar, `Escrita` = balão + caixa branca), `pensa.css` reescrito (`var(--fundo)` no telemóvel). i18n: nova `pdPensem`. `regras.ts` e `src/ui/tela.tsx` intactos. Lint 0, `npm test` verde, e2e tel/tv-scroll pensa 20/20. Capturas: `prints-montra/pensa-novo-tv.png`, `pensa-novo-tel.png`. Nota: no Preact deste projeto `style={{ width: n }}` com número não aplica — usar `${n}px`.

## Conteúdo
- 400 perguntas família + 60 de final, em pt-BR + EN.
