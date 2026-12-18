# Sem Juízo / Out of Order — regras (25/11, APROVADAS, incluindo os (P); programado)
Julgamento de um crime parvo: réu e acusador defendem-se com provas absurdas em foto, em voz alta; o júri e o juiz decidem. Sem escrita durante o julgamento.
Itens com (P) = proposta da sessão, aprovada com o resto.

## Jogadores e papéis
- **3–10** (máximo (P)). Votantes sempre humanos: bots não são juiz nem júri (P).
- Por julgamento: 1 **réu**, 1 **acusador**, 1 **juiz**; todos os outros são o **júri**. O juiz não é júri.
- Cada pessoa tem **1 papel por partida** (réu ou acusador): ⌈jogadores ÷ 2⌉ julgamentos. Ser juiz ou júri não conta como papel.
- Número ímpar: no último julgamento, quem falta joga contra quem tiver menos pontos entre os que já jogaram (empate: à sorte); este faz o papel que ainda não fez e conta só o melhor dos seus dois julgamentos (P).
- O juiz roda entre quem não é réu nem acusador (primeiro quem foi juiz menos vezes) (P).

## Provas
- Fotos da net e do telemóvel, como no Se Vira! (`apresentacao-surpresa.md`, "Imagens"): GIPHY (classificação G, selo obrigatório) / Pexels; galeria reduzida a WebP de 800 px (≤100 KB), nada guardado.
- Provas próprias (02/12): só dentro do jogo, na fase em que o juiz escolhe o caso. Réu e acusador juntam até 3 cada, da galeria ou da net (termo de busca); vão direto para a mão de quem as juntou e o resto vem do monte. Nada na sala de espera.
- Se uma imagem falhar: outra fonte, depois emoji grande.
- Cada lado recebe **6** (03/12: era 5; 6 enche a grelha 3×2 do telemóvel) e joga **3**.
- Definição **Provas**: **Aleatórias** (padrão) ou **O júri escolhe**. Sem júri (3 jogadores) são sempre aleatórias.
- O júri escolhe: 20 s; os jurados enviam provas aos dois lados em partes iguais; o que faltar vem à sorte (P).

## Julgamento
1. **Caso**: crime parvo em desenho + 1 frase curta.
2. **3 rondas**: acusador e depois réu põem 1 prova na mesa e explicam-na em voz alta, 20 s cada. A partir da segunda prova, ligam-na com uma linha a uma já jogada. Sem escolha a tempo: prova e ligação à sorte (P).
3. **Interrupções**: cada lado tem 1 de cada por julgamento; só uma ativa de cada vez (P).
   - ✋ **Protesto**: durante a explicação do outro, a prova dele troca por uma à sorte e ele continua, com mais 10 s (P).
   - ⚡ **Contradição**: marca 2 provas do outro lado que não batem certo; ele tem 10 s para se safar; juiz e júri votam com as mesmas regras do veredito. Se falhar, a prova mais recente das duas deixa de poder receber estrela (P).
   - 🐔 **Testemunha**: juiz ou jurado à sorte fala 15 s no papel que quem chamou inventar em voz alta. Continua a votar (P).
4. **Veredito**: o júri vota culpado ou inocente em segredo (15 s (P)). Depois o **juiz vê, só ele, os votos** e decide por último (20 s). A TV mostra martelos tapados.
   - O voto do juiz vale **2** se o total de votantes (juiz + júri) for **par**; senão vale 1. Nunca há empate.
   - Jurado sem voto a tempo ou desligado: voto à sorte. Juiz sem voto: segue a maioria; empate ou sem júri, à sorte (P).
5. **Estrela**: juiz e jurados dão 1 estrela à melhor prova.
6. **Revelação** e sentença parva em desenho.

| Jogadores | Juiz + júri | Voto do juiz |
|---|---|---|
| 3 | 1 + 0 | 1 |
| 4 | 1 + 1 | 2 (decide sempre) |
| 5 | 1 + 2 | 1 |
| 6 | 1 + 3 | 2 |
| 7 | 1 + 4 | 1 |
| 8 | 1 + 5 | 2 |
| 9 | 1 + 6 | 1 |
| 10 | 1 + 7 | 2 |

## Pontos
- 100 pontos repartidos pelo peso dos votos: o réu fica com a parte "inocente", o acusador com a parte "culpado" (arredondado).
- Quem ganha o veredito: **+50**.
- Estrela: **+25** por estrela a quem jogou a prova, máximo **50** por julgamento.
- Juiz e júri não ganham pontos.

## Ecrãs
- TV: caso, mesa com provas e linhas, interrupções, martelos tapados, veredito.
- Telemóvel: mão secreta e botões; júri só com martelos e estrela.
- Sem TV: mesa em todos os telemóveis; mão e votos só para quem devem, pelo canal privado.
- Saída do réu ou do acusador: espera o tempo normal da app; se não voltar, o julgamento anula-se (P).

## Visual
- **Tribunal antigo**: madeira, perucas brancas e selos de lacre. Bonecos da app de peruca. Arte, casos e sentenças nossos.

## Inspirações (só ideias gerais)
- Jogos de tribunal com contradições e provas; jogos de improviso com cartas. Nada copiado.

## Estado (25/11)
- Nome: pesquisa na net sem nenhum jogo "Sem Juízo" nem "Out of Order" (há outros de tribunal: Camera Court, Prove It, All Rise!).
- **Programado**, com e sem TV: `src/jogos/semjuizo/` (`regras.ts`, `tv.tsx`, `telemovel.tsx`, `desenhos.tsx`, `galeria.tsx`…), id `semjuizo`. Demo `#/demo-semjuizo`. Capturas em `info/progresso/10-sem-juizo/`.
- Conteúdo: lote inicial em `conteudo/sem-juizo.json`: 30 casos, 22 sentenças, 60 termos de prova (pt-BR + en, família).
- Provas próprias: ação `sj_prova` (`foto` | `busca` | `tirar`) na fase `caso`, só réu/acusador, máx. 3 (`MAX_FOTOS`), fotos ≤35 KB em `EstadoSemJuizo.fotos`, ecrã `MinhasProvas` (`galeria.tsx`); as mãos completam-se ao sair do caso. A antiga `sj_foto`/`EstadoSala.fotos` saiu. As fotos vão pelo canal privado, nunca na vista, e **ficam fora da cópia da passagem do anfitrião** (`semFotos`, mensagens ≤256 KB): quem assume a party mostra o emoji no lugar delas.
- Por ver em aparelhos a sério: Supabase com fotos da galeria; perucas em bonecos baixos ficam soltas.
- Escolhas da sessão onde as regras não dizem (confirmadas pelo utilizador, 25/11): revelação 12 s, galeria com os limites acima, 15 s para escolher a prova (a explicação tem os seus 20 s), 15 s para a estrela, resultado da contradição 4 s, interrupções só durante uma explicação, sem juiz humano (só em testes com bots) o voto é à sorte.

## Por fazer
- Ver "Estado".

## Regras v2 (02/12, APROVADAS; substituem as de cima onde diferem)
Pedidos do utilizador: tirar a ⭐; mais interação júri ↔ partes; o juiz decide, como num tribunal real; sem sentença; manter Testemunha; sem pergunta do júri.
- **1 julgamento por partida.** Papéis: 1 acusador, 1 réu, 1 juiz, resto júri. Na sala o líder escolhe quem é o quê ou 🎲 Aleatório. "Jogar outra vez" volta à escolha.
- **Caso**: o juiz vê o caso (com acusador e réu) e aprova; pode 🔄 trocar por outro à sorte (várias vezes) ou escrever o seu (frase curta, filtro de palavrões, sem desenho).
- Provas: como antes (5 por lado, jogam 3; aleatórias ou dadas pelo júri).
- 3 rondas: acusador e depois réu põem 1 prova e explicam em voz alta **25 s**; liga-se com linha a partir da 2.ª.
- ✋ **Objeção** (2 por lado) → o juiz decide: aceite = prova do outro riscada (não conta); recusada = o outro +10 s.
- 🐔 **Testemunha** (1 por lado): jurado à sorte fala 15 s a favor de quem chamou, no papel que este inventa. Continua a votar. Sem pontos extra.
- Reações anónimas do júri na TV (😮 🤔 😂 👎).
- 🔨 **Veredito** (mudado 09/12 a pedido do utilizador): júri vota em segredo; depois o **juiz vota sempre, por último**, vendo os votos do júri (fase interna `desempate`). O voto do juiz vale 2 se júri + juiz for par (nunca há empate), senão 1. Juiz sem voto a tempo: segue a maioria do júri; empate ou sem júri, à sorte. Os pontos (100) dividem-se pelos votos ponderados. Sem juiz humano (só testes com bots): júri decide, empate à sorte.
- Revelação: CULPADO/INOCENTE + votos + pontos (sem sentença).
- Pontos: 100 pelos votos do júri + 50 a quem ganha; ~~juiz e júri sem pontos~~ (18/12: jurado que vota como o veredito +50, juiz +50 sempre; plateia sem pontos).
- Saem: ⭐ estrela, ⚡ Contradição, sentença parva, voto do juiz ×2, vários julgamentos.
- Estado atual capturado: `prints-montra/juizo-atual-tv.png`, `juizo-atual-tel.png` (`node prints-montra/prints-juizo.mjs tv|tel [fases]`).

### Estado da sessão (02/12) — próximo passo
- **Feito**: `regras.ts` reescrito com as Regras v2 (fases `caso` → [`provas`] → `escolher`/`explicar` ×6 (+ `objecao` → `objecao_res`, `testemunha`) → `juri` → [`desempate`] → `revelar` → `fim`; ações `sj_caso{trocar|texto}`, `sj_objecao`, `sj_decidir{aceite}`, `sj_testemunha`, `sj_reagir{r 0..3}`, `sj_votar`; `DefSemJuizo` com `acusador`/`reu`/`juiz` (vazio = à sorte); vista com `objecao`, `testemunha{id,quem}`, `empate`, `reacoes`; sem `julgamento`/`total`/estrelas/sentença). `regras.test.ts` reescrito: 20 verdes.
- **Partido (por fazer)**: `tv.tsx`, `telemovel.tsx`, `comuns.tsx`, `demo.tsx` (fases antigas: contra_*, juiz, estrela; `v.julgamento`), `definicoes.tsx` (escolha de papéis pelo líder: 3 linhas ⚖️ Juiz / 👉 Acusador / 🙈 Réu com 🎲 + avatares; juiz só humanos; precisa de `sala` → mudar a linha em `src/jogos/ecras.tsx` e tirar `v.julgamento` de `vibrar`/`versaoPrivado`), i18n (textos de objeção/testemunha/reações/desempate/caso do juiz; tirar sjEstrela, contradição, protesto, sentença), `e2e/semjuizo.spec.ts` e listas de fases em `e2e/tel-scroll.spec.ts`/`tv-scroll.spec.ts` (novas: caso, provas, escolher, explicar, objecao, objecao_res, testemunha, juri, desempate, revelar, fim).
- **Depois**: propostas de design da TV (`prints-montra/proposta-juizo-*.html` + `proposta-juizo.mjs`, ferramentas no brief), escolha do utilizador, aplicar. Estado antigo: `prints-montra/juizo-atual-tv.png`/`-tel.png` (fundo de madeira castanha, folha creme, mesa 3×2, bonecos de peruca; muito pequeno e vazio na TV).
- Fim com 1 julgamento: só acusador e réu têm pontos → pensar em vencedor em vez de pódio (decidir com o utilizador).
- **Design (02/12)**: rejeitadas A "sala de audiências" e B "balança" (`proposta-juizo-tv.html`) e C "sala de tribunal desenhada" (`proposta-juizo-sala.html`). Motivo da C: as pessoas estão **na mesma sala** (acusação de um lado, defesa do outro, juiz ao meio, TV na parede), por isso a TV não deve desenhar a sala nem as pessoas. Propostas novas em `proposta-juizo-monitor.html`: **D monitor de provas** (prova em jogo enorme ao centro, colunas esquerda vermelha = acusação, direita azul = defesa) e E dossiê aberto. Gerar: `node prints-montra/proposta-juizo.mjs <nome>`.
- Pedido seguinte: combinar D/E com o ambiente de um tribunal real + uma ideia própria → `proposta-juizo-tribunal.html`: **F monitor do tribunal** (parede de madeira, brasão, placa de latão com o caso, estandartes vermelho/azul com as provas, ecrã de moldura dourada, balaustrada do júri com reações) e **G tribunal em direto** (canal de notícias: AO VIVO, oráculo com quem fala, rodapé "ÚLTIMA HORA" com reações). À espera da escolha.
- Utilizador: "gostei mais do D, mas não passa vibe de tribunal (não precisa ser tudo madeira)" → `proposta-juizo-d2.html`: D + fachada de tribunal (frontão de mármore com ⚖️, friso com o caso, colunas, degraus) a emoldurar a prova; etiqueta "Nº 4" pendurada; provas dos lados em sacos de provas ("PROVA n"); boneco de peruca no topo de cada coluna. À espera de aprovação.
- Utilizador: fachada não; o resto gostou; "cadê o juiz e o júri?" → `proposta-juizo-d3.html`: sem fachada; juiz em cima ao centro (peruca, martelo, púlpito azul-noite; anel dourado quando decide); caso numa faixa branca; júri numa fila (cápsula azul-noite) em baixo ao centro, reações ao lado dela. À espera de aprovação.

## Design novo (02/12, D3 "Monitor de provas" — APROVADO e APLICADO)
- Maquete: `prints-montra/proposta-juizo-d3.html` (+ `proposta-juizo-comum.js`; gerar `node prints-montra/proposta-juizo.mjs d3`).
- TV = o ecrã na parede da sala (as pessoas estão lá: acusação de um lado, defesa do outro, juiz ao meio). Ecrã partido: **esquerda vermelha = acusação**, **direita azul = defesa** (fundo do menu na cor do lado; o lado que não fala esbatido).
- Topo ao centro: **juiz** (boneco de peruca num púlpito azul-noite + martelo; anel dourado quando decide). Por baixo, o **caso** numa faixa branca.
- Centro: **prova em jogo enorme** (orla da cor do lado), etiqueta amarela "Nº 4" pendurada por fio, "🔗 3" = a que liga.
- Colunas laterais: boneco de peruca + nome no topo; provas desse lado em **sacos de provas** (faixa da cor, "PROVA n"); vazios tracejados; riscada = X vermelho.
- Em baixo: frase em letra desenhada ("🗣️ Beto, explica!"), barra de tempo dourada, **júri** numa cápsula azul-noite com as reações ao lado; fichas ✋✋🐔 nos cantos.
- Objeção: carimbo "✋ OBJEÇÃO!" por cima da prova + "🔨 Caio decide: aceite ou recusada?".
- Rejeitadas: A/B (`proposta-juizo-tv`), C sala desenhada, E dossiê, F madeira, G canal de notícias, D2 fachada.
- **Aplicado e aprovado (02/12, sem commit)**: `regras.ts` v2 (20 testes), `comuns.tsx` reescrito (`Letra`, `Circ` com peruca/anel/✓, `Saco`, `Poderes`, `Coluna`, `ProvaGrande`, `FolhaCaso`, `Juri`, `Reacoes`, `Barra` só transform, `Votos`, `Carimbo`, `Selo`, `narrar`, `REACOES`), `tv.tsx` (grelha coluna-acusação | centro | coluna-defesa; lado aceso; fim = `PodioEscada` com acusador e réu), `telemovel.tsx` (fundo da cor do papel: vermelho acusador, azul réu, menu juiz/júri; papel em letra grande; juiz: aprovar/🔄/✏️ caso, ✅/❌ objeção, desempate com votos; lados: escolher (3×2) + 🔗 ligar, ✋ objeção só contra o outro, 🐔; júri: 4 reações grandes e CULPADO/INOCENTE; selo ⚖️ nos ecrãs de espera), `semjuizo.css` reescrito, `definicoes.tsx` (papéis pelo líder) + `ecras.tsx`, `demo.tsx` (fases novas; papéis fixos Ana acusa, Beto réu, Caio juiz), i18n (bloco `sj*` reescrito + `sjProva`), e2e (`semjuizo.spec.ts`, listas em `tel-scroll`/`tv-scroll`). Lint 0, `npm test` 486 verdes, e2e tel/tv-scroll semjuizo 80/80. Falha à parte: `semjuizo.spec.ts` "sala de espera: galeria" (não encontra "Provas da galeria"; não mexido aqui). Capturas: `prints-montra/juizo-novo-tv.png`, `juizo-novo-tel.png`.
- Fundo (02/12): textura do menu mais visível (traço branco a 16 % e 3.5 px, em vez de 5–6 %) nas cores dos lados; o mesmo no Wi-Fi.
- Fundos mais escuros (02/12, aprovado): acusação `#c0393a→#9e2a2a→#7d1f20`, defesa `#2c63c4→#1f4ea6→#173c85` (o mesmo azul no Wi-Fi).

## Revisão dos ecrãs (10/12, APROVADO; commit + push)
- Pedido do utilizador: tirar os emojis + melhorar o fim + no desempate o juiz vê, por baixo de cada botão, o boneco e o nome de quem votou nesse lado e o total de votos.
- Feito: `icones.tsx` (`Icone`, `NomeIcone`, `REACOES` = riso/espanto/pensa/vaia; traço castanho dos desenhos). `narrar` devolve `Frase {ic, txt}` (render com `Fr`). Emojis tirados de comuns/tv/telemovel/galeria/definicoes e das chaves sjSorte/sjPapel*/sjAprovar/sjTrocar/sjEscrever (pt-BR/en). Chaves novas: sjUmVoto, sjNVotos, sjSentenca. Desempate: `.sj-lado-voto` (contagem + `Circ` + nome) em `Votar`.
- Ícones em letra sobre fundo escuro ficam num círculo branco (`.sj-letra .sj-ic-txt`).
- Fim (escolhida a B, aplicada na TV e no telemóvel): `FimJulgamento` (comuns.tsx, `tel` para o telemóvel) = folha "Sentença" creme com lacre vermelho (balança); o **réu** em grande (gorro às riscas) + nome + carimbo CULPADO/INOCENTE (pedido do utilizador: o acusado e o veredito, não o acusador). Para isso a vista leva `resultado` também na fase `fim` (`regras.ts`, null = julgamento anulado → sem carimbo). Saiu o `PodioEscada` do jogo. Rejeitadas: A pódio de 2 degraus, C balança.
- Roupa por papel (pedido do utilizador): só o juiz tem peruca; acusador = gravata vermelha, réu = gorro às riscas preto/branco com pompom. `Emperucado({veste})`, `Veste` em desenhos.tsx; `Circ({veste})` e `vesteDe(v, id)` em comuns.tsx. O tutorial já tinha peruca só no juiz.
- Prints: `node prints-montra/prints-juizo.mjs [tel|tv|tudo] [nome]` → `prints-montra/todos/sj_<ecra>_<nome>.png`; montagens `sj-rev-tv.png`, `sj-rev-tel.png`.
- Por ver: as provas sem imagem (net falha) mostram o emoji da prova (`p.emoji`, conteúdo) — perguntar se quer desenho no lugar.
- Verificado: `npx vitest run src/jogos/semjuizo` 24/24, eslint 0, tsc sem erros no semjuizo.

## Bug 09/12: a prova escolhida não era a mostrada (corrigido, sem commit)
- Causa 1: na fase `escolher` (15 s) só valia carregar em "Mostrar"; tocar na prova e o tempo acabar → `aSorte` punha uma da mão à sorte. Sem ligação escolhida o servidor também recusava.
- Causa 2: cada ecrã pesquisava a imagem da net à parte (GIPHY/Pexels; limite de pedidos, ordem dos resultados) → a TV/outros podiam ver outra imagem.
- Correção: telemóvel entrega a prova escolhida sozinho antes do fim (`useEnviarNoFim`); `sj_jogar` com `liga: null` e mesa não vazia = ligação à sorte; `sj_jogar.url` leva a imagem que o jogador viu (só https giphy.com/pexels.com, `urlProvaOk`) e fica em `Prova.url`; `FotoProva` usa-a sem nova pesquisa.
- Testes: `regras.test.ts` "bug 09/12…" e "a imagem da net…" (falhavam antes).
