# Apresentação Surpresa ✅ planeado
Um jogador de cada vez apresenta na TV slides que nunca viu; os outros dão nota.

- Jogadores: 3–16. Com mais de 8, o padrão é "apresentam 8 sorteados" (o VIP pode escolher "todos").

## Definições (VIP)
| Opção | Valores | Padrão |
|---|---|---|
| Tempo de apresentação | 60 · 90 · 120 s | 90 s |
| Nº de slides | 4 · 6 · 8 | 6 |
| Quem apresenta | Todos · 8 sorteados | ≤8: todos; >8: sorteados |

## Fluxo
1. **Preparar (60 s)**: cada jogador recebe o tema de outra pessoa (derangement, sem saber de quem).
   - O título sorteado vem por defeito e pode ser editado.
   - Até 3 imagens: da galeria, de uma pesquisa GIPHY ou de um link colado.
   - Enviar + caixinha ✅/❌. Quem não enviar fica com o tema sorteado.
   - Se nem todos apresentam (8 sorteados), o telemóvel avisa "Só N de M apresentam: o seu deck pode não ser apresentado".
   - ⓘ no topo do telemóvel: resumo das regras.
2. Para cada apresentador:
   - **Tema** (10 s);
   - **Apresentar** (padrão 90 s): ◀ ▶ no telemóvel; os outros mandam reações 😂 👏 🤯 😴 que voam na TV;
     - no último slide, o ▶ do apresentador passa a **"Terminar apresentação"** (🏁): acaba antes do tempo e passa logo à Nota (ação `sv_terminar`, só do apresentador e só no último slide);
   - **Nota** (12 s): 1–5 ⭐, ninguém se avalia a si próprio; caixinha ✅/❌.
3. Pódio.

## Slides (feedback de 20/11: nada de slides só de texto)
- Tipos com imagem + texto: legenda absurda ("foto"), gráfico absurdo, citação inventada (metade das vezes assinada por um jogador da sala: boneco + "— Nome"), **1 tópico**, conclusão (1 palavra gigante).
- **Tipos novos (18/12)**: só imagem (sem texto), antes/depois (2 imagens), número gigante ("87% dos patos…"), linha do tempo (3 datas absurdas por ordem + frase), "A nossa equipe" (3 bonecos da sala com cargos absurdos), fluxograma (3 caixas com setas), pergunta à plateia (a plateia levanta/baixa a mão no telemóvel, `sv_mao`; a TV mostra quantas e quem). Textos em `conteudo.ts`; salas antigas sem esse conteúdo só sorteiam os tipos possíveis.
- A imagem é a do jogador (até 3, obrigatórias, em posições sorteadas **só nos slides que mostram imagem**, nunca na conclusão) ou uma automática (GIPHY; Pexels se houver chave), com um termo diferente em cada slide do deck. As automáticas do deck da vez são **pré-carregadas** (`aCarregar` na vista → `preCarregar`); enquanto a pesquisa não chega, moldura vazia (o desenho de reserva só se não houver imagem).
- Se a pesquisa não der nada: a outra fonte, depois outro termo ("funny", "office"); só no fim o emoji grande. Uma imagem que não carrega também cai no emoji.
- Cada apresentação sorteia tipos **diferentes entre si** de entre os 11 do corpo (`CORPO`; `baralhar`, com o sal), com slides de imagem suficientes para as do jogador. O último é sempre a conclusão.
- TV: "foto" = imagem grande + legenda por baixo; os outros = imagem à esquerda (42%) e texto à direita. Cabe em 16:9 (720p e 1080p) sem scroll.

## Imagens (só links, nada guardado na app)
- (18/12) Chave GIPHY beta = 100 pedidos/hora para todos (email de limite). Por isso: imagens sorteadas vêm da Pixabay/Pexels (GIPHY só se não houver chave delas; a GIPHY fica para a pesquisa à mão); pesquisas guardadas no aparelho 12 h (`guardado` em `imagens.ts`, `localStorage` `nob-img|…`, vazio não se guarda); testes Playwright com `--mode e2e` (`.env.e2e` sem chaves). Por fazer: só a TV pesquisar e mandar o link pelo canal.
- GIPHY e Pexels: pesquisados pela API e mostrados pelo link direto. As que o jogo sorteia usam classificação **G**. O selo "Powered by GIPHY" tem de aparecer.
- Link colado pelo jogador: usado tal como está, sem filtro.
- Galeria: reduzida no telemóvel para WebP de 800 px (≤100 KB) e enviada pelo canal da sala diretamente para a TV. Não fica guardada em lado nenhum.
- **Sem TV** (feito 20/11, Fase 10): o slide atual aparece em todos os telemóveis (apresentador e plateia), sincronizado com o ◀ ▶ do apresentador, com as reações a voar por cima. A imagem da galeria do slide atual vai pelo canal privado, cifrada para cada telemóvel (`privadoSevira`; nunca aos bots); as reações vão na vista, sem quem reagiu. Sem TV, o tema aparece no cartão "Vai apresentar".
- Chaves grátis GIPHY + Pexels: criadas pelo utilizador. `VITE_GIPHY_KEY` já existe; `VITE_PEXELS_KEY` está vazia no `.env` e em `.github/workflows/pages.yml` até o utilizador criar a chave (pexels.com/api).

## Pontos
- Só o apresentador pontua: média das ⭐ × 200 (até 1000) + 5 por reação (até +200).

## Visual — "reunião de escritório"
- **TV**: fundo com as **cores da app** (azul-noite #26215C, como o 50/50); no centro, slide branco "sério" de empresa (cantos retos, letra limpa) com conteúdo absurdo; topo "Reunião urgente · <nome>" + timer; reações a voar por baixo.
- **Telemóvel** (cores da app, código em baixo):
  - **Preparar**: título sorteado editável (✎) + 3 quadrados "+" para imagens (Galeria · GIPHY · Link) + Enviar;
  - **Apresentador**: "Slide 3 de 6" + botões ◀ ▶ gigantes;
  - **Plateia**: 4 reações grandes (😂 👏 🤯 😴);
  - **Nota**: **slider vertical**; à **esquerda**, 5 níveis, cada um com **uma só estrela** e um **tracinho** a marcar a posição na barra; estrelas acima da nota escolhida ficam **cinzentas**; a barra só tem cor **por baixo** do slider (degradê **vermelho em baixo → verde em cima**, até à posição) e fica **cinzenta por cima**; o slider só para nas estrelas: largado entre duas, **volta à estrela anterior** (arredonda para baixo); botão "Enviar nota".

## Design novo (02/12, aprovado — direção E "Projetor" + slides A "Corporativo exagerado")
Maquetes: `prints-montra/proposta-sevira-limpo.html` (D/E/F; **escolhida E**); recusadas `-palco`, `-reuniao`, `-cortica` (pedido: "o importante é a apresentação, não deve ter muitas coisas em volta"). Gerar: `node prints-montra/proposta-sevira.mjs <nome>`; capturas do demo: `node prints-montra/prints-sevira.mjs tv|tel [fases]`.
- **TV — "Projetor"**: fundo escuro com brilho radial roxo (#4a43a0 → #0e0b24); o slide ocupa quase todo o ecrã, com uma auréola clara suave; apresentador num círculo branco no canto inferior direito do slide; "3 / 6" num comprimido branco em baixo à esquerda; relógio redondo pequeno no canto; reações a subir pelas margens.
- **Restantes (maquete `proposta-sevira-final.html`, aprovada 02/12)**: tema = "Agora apresenta…" + boneco + nome + título grande desenhado; TV preparar = um slide pequeno por jogador (tracejado com "…" = a preparar; slide pronto + ✓ = enviou) com o boneco num círculo e o nome; TV nota = "Nota para X" desenhado + boneco grande num círculo + 5 estrelas + bonecos da plateia com ✓; fim = `PodioEscada` + restantes + Outra vez / Menu. Telemóvel (`var(--fundo)`): preparar = o deck como slide branco (título ✎ + 3 imagens) + Enviar; apresentador = miniatura do slide atual + "3 / 6" + ◀ ▶ gigantes; plateia = "Reaja!" desenhado + 4 reações em círculos brancos; nota = boneco + slider (igual ao antigo); espera com TV = projetor a projetar o slide + "Olhem para a TV".
- **Aplicado (02/12, sem commit)**: `comuns.tsx` (`Circulo`, `Relogio`, `Projetor`, `fraseSevira`, `PlacarSevira` = `PodioEscada`; slide com cabeçalho azul-noite, sem rodapé "NOB Corp."), `tv.tsx` (`.sv-proj`; reações sobem pelas margens: `Reacoes margens`), `telemovel.tsx` (letra desenhada, deck como slide branco, reações em círculos, `Espera` com projetor, `PodioEscada`), `sevira.css` (`var(--fundo)` no telemóvel). i18n: reaproveitadas `mlVenceu`/`mlOlheTv`, sem chaves novas. `regras.ts` e `src/ui/tela.tsx` intactos. Lint 0, `npm test` verde, e2e tel/tv-scroll + sem-tv sevira 35/35. Capturas: `prints-montra/sevira-novo-tv.png`, `sevira-novo-tel.png`.
- **Slides em si (02/12, escolhido A "Corporativo exagerado")**: maquete `prints-montra/proposta-sevira-slides.html` (recusados B cartolina, C keynote). Cabeçalho azul-noite com bolinha laranja + título branco + "n/t" laranja; **foto** = imagem a ocupar o slide todo + faixa azul-noite em baixo com a legenda branca grande; restantes = imagem a ocupar a **metade esquerda inteira** (cortada, sem margens) + risca laranja + texto grande azul-noite à direita; barras azul-noite (a maior vermelha); tópico com quadrado vermelho; conclusão = painel azul-noite com a palavra laranja gigante. Demo: `&tipo=foto|barras|pizza|citacao|lista|conclusao`. **Aplicado 02/12** (`sevira.css` bloco "o slide em si", `comuns.tsx` classe `t-<tipo>` no texto; as imagens passam a `object-fit: cover`); lint 0, testes verdes, e2e sevira 35/35. Capturas: `prints-montra/sevira-slides.png`, `sevira-slides-tel.png`.
- Diferença da maquete: com TV, o telemóvel do apresentador **não** mostra a miniatura do slide (as imagens da galeria só chegam à TV, e os GIFs automáticos fariam pesquisas extra em cada telemóvel); fica só "Slide N de M" + ◀ ▶.

## Revisão de ecrãs (03/12)
- Aprovados sem mudanças. Fim do tempo: o telemóvel envia sozinho o que já escolheu (`useEnviarNoFim`); as imagens já vão para a TV à medida que se escolhem.

## Conteúdo
- 150 títulos família, 200 legendas, 150 tópicos, 80 citações, 120 rótulos de gráfico.

## Sem emojis (10/12)
- Ícones SVG em `src/jogos/se-vira/icones.tsx` (`<Icone n=… />`, 1em), no estilo do tutorial: traço #1b1747, amarelo #ffd23f, laranja #e8762b.
- Reações: `REACOES = ['riso','palmas','uau','zzz']` (nomes dos ícones; o reducer continua a validar por string).
- Imagem de reserva (pesquisa falhou): `Visual.desenho` = um de 10 desenhos (peixe, pato, gato, meia, batata, pizza, cato, foguete, balão, pinguim).
- Botões: galeria, gif, link, lupa, aviso, feito (Enviado/Nota enviada), meta (Terminar). Ficam como texto: ★ ✓ ✕ ✎ ◀ ▶.
- Prints: `node prints-montra/prints-sevira-icones.mjs <antes|depois>` → `prints-montra/todos/svi_*.png`.
- 1.ª versão "sem sal" → escolhido o estilo B "autocolante" (filtro `sv-autocolante`: borda branca + sombra, em todos os ícones); reações com mais expressão (lágrimas, palmas = duas mãos com dedos, cabeça a explodir em fumo, bolha a dormir). Aprovado 11/12. O tutorial (passo 5) e o "Como jogar" (`info.tsx` → `Riso`) usam os mesmos ícones.
