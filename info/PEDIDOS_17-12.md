# Pedidos do utilizador (17/12/2026) por jogo

Estado: **só lista, nada feito**. `[P]` = precisa de pergunta/escolha do utilizador antes (fazer numa sessão por jogo). `[M]` = mostrar propostas (design) antes de implementar. `[V]` = verificar/investigar primeiro. Ligar ao `info/auditoria/2026-12-17-menos-texto.md`.

## Transversal (todos os jogos; fazer uma vez, em `src/ui/`)
- T1 Placar só **uma vez, no fim** (não no fim de cada ronda); em todo o sítio onde aparece o placar, **confeti** (uma vez, sem loop).
- T2 Mostrar sempre os **pontos totais do jogador** num canto do ecrã (componente comum, reaproveitar nos jogos).
- **Feito (sessão transversal, componentes em `src/ui/`):**
  - T1 confeti: `Confeti` em `podio.tsx` (dentro de `PodioEscada`, uma vez, 48 peças, some aos 4 s). **Falta por jogo**: mostrar o placar só no fim (lógica de cada jogo; retirar a fase `placar` entre rondas).
  - T2: `PontosCanto` em `pontosCanto.tsx` (`<PontosCanto pontos={n} />`, canto sup. direito, pulinho ao subir). **Falta ligar em cada jogo.**
  - T5: `dimGrelhaTV(n)` / `tamGrelhaTV(n,…)` em `grelhaTV.ts` + `.grelha-tv`; ligado em Se Vira (preparar, nota), Pensa-Dores (escrever), Mona Lixa (desenhar). Verificado só com 6 jogadores (a demo ignora `n`); testar com 16 em cada jogo.
  - T6: Se Vira e Pensa-Dores TV usam `var(--fundo)` (textura dos menus); classe `.fundo-menu-tv` disponível. Outros jogos por avaliar.
  - T7: `Pensando` (`src/ui/comuns.tsx`) já é comum; falta usá-lo nos jogos onde falta alguém (ex.: 50/50 escrever).
- T3 Cabeçalho do telemóvel/TV: tirar contagem de rondas e nome do jogo (ver auditoria C1/C2).
- T4 Jogos com 2+ rondas: [V] listar quais e porquê; ficar **1 ronda por defeito** + opção nas config para nº de rondas.
- T5 Muitos jogadores na TV: nada fora do ecrã nem scroll (Pensa-Dores, Se Vira, Mona Lixa, Pirata...). Solução comum de grelha que escala.
- T6 Fundo da TV com a **textura padrão dos menus** (Se Vira + Pensa-Dores; avaliar nos outros).
- T7 Pontinhos "a escrever" que ondulam (já existem noutro jogo; reaproveitar) onde falta alguém.
- T8 Ferramenta de ecrãs (`ecras`): faltam ecrãs no Rei; confirmar cobertura nos outros.

## Pirata
- Amanhecer (tel) e "vivos": texto maior + espaço entre o nome da pessoa e o texto.
- TV: faixa do papel de quem foi ao mar (texto + símbolo) um pouco maior.
- "mar" sempre em MAIÚSCULAS, em todo o lado.
- "Escolha alguém" → "Em segredo, escolha alguém".
- Sem TV, resultado: quem está no mar vê a **mesma grelha** dos vivos; só muda fundo + plaquinha de fantasma (sem texto "você é um fantasma").
- Mar: bonecos normais (não fantasmagóricos); colisão **só com as bordas do ecrã** (não com o cenário); raios de luz saem de **um ponto só** como a lua (mais feixes que de noite) — **[M] mostrar a luz antes de implementar**; peixes ao fundo a andar em frente, loop infinito, devagar, com pausa longa entre passagens.
- Nota: há uma sessão a trabalhar no Pirata (`pirata-semtv`); não mexer em paralelo.
- **Feito (18/12):** (a `pirata-semtv` já tinha acabado.)
  - Amanhecer (tel): nota com texto maior (27 px) e o espaço entre o nome e o texto (num flex o espaço perdia-se: "Fêé pirata!").
  - TV: fita do papel no diário maior (`clamp(24px, 2.6cqw, 50px)`).
  - "MAR" em maiúsculas em todos os textos PT (`pr*`, `ajudaPirata`, `info.tsx`, frases do tutorial; as vozes não mudaram, por isso não foi preciso gerar áudio); `realcaMar` procura "MAR". EN fica "overboard".
  - "Em segredo, escolha alguém" (EN "Secretly, pick someone").
  - Sem TV, resultado: quem está no MAR vê a mesma grelha (`ResultadoTel`) por cima do fundo do MAR, sem "Você é um fantasma" nem o palco.
  - Ecrã do MAR (telemóvel): bonecos normais (só aqui; TV, assombrar e fim continuam fantasminhas, escolha do utilizador); `useFlutuar(…, soBordas)` só ressalta nas bordas do ecrã (sem cenário nem choques entre eles); luz de dia = proposta B (sol no canto, 6 feixes a sair dele, como a lua); peixes passam devagar para a esquerda com pausa longa (só transform, CSS `pr-peixe`).
  - T1 já estava (sem placar entre noites). T2 não (pontos só existem no fim; escolha do utilizador). T3: tirado o topo "Pirata · Noite N" da TV (o tempo está na tabuleta).
  - Demo com `n=8..16`; e2e: `tv-scroll`/`tel-scroll` com `n=16`, quem está no MAR e sem TV; fases do Pirata em `desempenho.spec.ts`.

## 50/50
- Escrever: em vez de "Enviado! Esperando os outros…" → ecrã com todos os jogadores: visto nos que enviaram, pontinhos animados nos que faltam. [V] confirmar que a ronda 2 de escrever acaba sem votação (bug ou só falta na ferramenta?).
- Votar/revelar/mostrar: bonecos na balança **maiores** (se faltar espaço, em pirâmide por cima/mais apertados).
- Opções (Sim/Não ou escritas) e pergunta **maiores e mais destacadas**: **[M] 3 propostas de design** (tamanho, posição, tipo de letra; balança igual). **[M] mostrar também o sem-TV** (pergunta, opções, nº que votaram) ao lado da TV.
- Tirar a pausa "Prepare-se para votar": ir direto à votação.
- Tirar "Voto registrado"/"Vote!" de baixo; deixar só o "Confere" + x/x um pouco maior.
- Revelar: em vez de "Pergunta de X +1500…" → **boneco do autor (nome por baixo) + pontos** + cartaz em baixo ("Divisão perfeita!" etc.) com cartazes de cores diferentes e frases (**[M] mostrar opções**).
- Revelar: em vez de outra balança dentro da balança → boneco do dono da pergunta.
- T1/T2 (placar uma vez, pontos no canto).
- **Feito (18/12), tudo o que está acima:**
  - [V] ronda 2: **não é bug**. A montra só guarda 2 fotos por fase, por isso o votar/revelar da ronda 2 não aparece lá; no jogo há votação.
  - Escrever (tel): depois de enviar, grelha de todos (`Estado`: visto / pontinhos) + "Voltar e mudar".
  - Regras: tiradas as fases `mostrar` (sem "Prepare-se") e `placar` entre rondas; placar só no `fim`. `proximaRonda()` em `regras.ts`; ninguém enviou → ronda seguinte (ou fim).
  - Design escolhido **A**: pergunta em cartaz creme no topo (`.cartaz-pergunta` na TV; `.pergunta-tel` 26px no tel); nomes das opções maiores e coloridos nos pratos; botões de voto maiores. Balança igual.
  - Bonecos no prato maiores (92, pirâmide 4/3, `lugarNoPrato`).
  - Tel a votar: só "✓ x/x" (24px); saíram "Vote!"/"Voto registrado".
  - Revelar: boneco do autor no eixo da balança; por baixo `Revelado` = boneco + nome + pontos + cartaz (`cartazDe`): Divisão perfeita! (amarelo) · Todos iguais! (vermelho) · Quase! (verde, dif. ≤ 1/3) · Torto! (azul).
  - Pedido extra (18/12): opções (e contagens) **paradas por baixo da balança** (não mexem com os pratos; `opcao()` em `Balanca`, viewBox 1000×690), cor forte com contorno claro (`.texto-prato.a/.b`).
  - Pedido extra (18/12): o autor também vota e **o voto conta** (`votantes()` inclui o autor; `aVotar` = `votantes`).
  - T2: `PontosCanto` no tel (no 50/50 a `top: 62px`, porque o canto sup. direito tapa o relógio do `CabecalhoJogo`; **avisar a sessão transversal** para os outros jogos).

## Pensa-Dores
- TV com muitos jogadores: tudo visível sem scroll (T5).
- Todos os balões/nuvens: **animação das lombas exteriores a rodar devagar + leve sobe/desce**; sem mexer em tamanho/letras. Bonecos **fora do círculo, maiores**, ocupando o espaço do círculo.
- Textura de fundo padrão (T6).
- Votos/pontos/quem votou em quê: **muito pequeno** em tel e TV → aumentar.
- T1/T2.
- **Feito (18/12), tudo o que está acima** (secção sem [P]/[M]):
  - T5: TV com 16 sem scroll nem nada cortado. Escrever: `minmax(0,1fr)`, balãozinho ≤ 64% da célula, com 5+ colunas boneco e nome menores (`.largas`). Revelar: grelha até 4×4 com a altura que sobra (`.pd-grelha.rev`, `TAM_REV` por nº de linhas).
  - Balões: lombas dão a volta devagar (SMIL `animateMotion`, 40 s por volta, em `Nuvem`/`Bola`) + sobe/desce leve (`pd-flutua`, `translate`, atraso aleatório; desliga com reduced-motion).
  - Bonecos sem círculo branco, do tamanho todo (`Circulo`).
  - T6: já estava (`var(--fundo)`).
  - Revelar (TV e tel): `Revelada` = balão só com a resposta + rodapé com autor (boneco, nome, pontos) e quem votou (bonecos encavalitados, máx. 6 e "+n"; ou o nº). TV: boneco 80–150 px; tel: 40 px.
  - T1: sem fase `placar` entre rondas (`proximaRonda()` em `regras.ts`; `placar` só fica para salas antigas); placar só no `fim`. Testes ajustados.
  - T2: `PontosCanto` no tel dos jogadores (`.tel-pensa .pontos-canto { top: 62px; }` em `pensa.css`).
  - Demo: `#/demo-pensa?...&n=4..16`.

## Senha da Net
- Ronda 0 (tel): palavras secretas maiores, uma por linha/em cima uma da outra. TV: palavras um pouco maiores (frase longa vai por baixo, menor).
- [V] Na ferramenta, azuis intercetaram o código dos laranja 1 vez e ganharam: eram 2 intercetações? bug ou regra?
- Ao carregar "Pronto": **sem "Voltar e mudar"** (não se muda palavras). Ficam só as 4 palavras + "A sua frase secreta" + "Confere x/x" da equipa; nada mais.
- **[P] "Qual é o código"**: dicas pequenas e o "meu código" em cima confuso. Proposta do utilizador: um jogador vê só a lista de dicas e vota; outro vê os códigos + "vá até X (boneco + nome) e decidam o código"; os outros veem "junte-se a X"; quem escreveu as dicas vê "fique longe do grupo, não ajude" + boca com fecho. Equipa de 2 = como agora (com sugestão clara). Equipa 3+ = papéis separados. Atualizar tutorial.
- Revelar: não mostrar os códigos do grupo no telemóvel (com e sem TV).
- Fase de pistas: antes, ecrã "afaste-se do grupo e esconda o ecrã" + "Pronto"; começa quando os 2 estão prontos; palavras do grupo **por cima** das caixinhas e destacadas; **lápis** no canto das caixinhas. Quem não escreve: "Espere as pistas, os criptógrafos estão a escrever", sem códigos; em vez de "???" → boneco do criptógrafo + nome; "..." → pontinhos em onda.
- **[P] Lógica**: hoje enquanto um tenta roubar, o outro tenta o próprio código? Proposta: primeiro todos descobrem o próprio código, depois roubam. Confirmar com o utilizador e ajustar regras.
- Roubar: no telemóvel igual (só um vota; sem TV só um vê a lista da outra equipa).
- Sem TV: tirar "laranjas e azuis" em baixo nos ecrãs (pistas ronda 1 e quase todos).
- **Feito (18/12), tudo o que está acima** (respostas do utilizador: lógica "como no jogo original"; o 2.º jogador vê as 4 palavras e os papéis rodam; no revelar escondem-se as palavras; mockups A/B/C aprovados). Regras em `info/jogos/encriptado.md` → Ronda.
  - [V] Não é bug, é regra: ganha-se com 2 interceções **ou quando a outra equipa erra o próprio código 2 vezes** (`decidir` em `regras.ts`). Na montra os bots respondem ao calhas, por isso os Laranjas erraram o seu código 2× e os Azuis ganharam com 1 interceção.
  - Ronda 0: tel com as palavras uma por linha, grandes (`Palavras grandes`); depois do Pronto só ficam as palavras + título + "Confere n/t" da equipa (sem "Voltar e mudar" nem a imagem "???"). TV: nomes/campos maiores e a frase longa em baixo, menor (`.wf-titulo.baixo`).
  - Lógica (como no original): ronda ≥2, por cada equipa, primeiro a outra rouba e depois a dona descodifica, depois revela (`roubo`, `ativa`, `irDescodificar`).
  - "Qual é o código": papéis votante/guarda/juntar-se/Criptógrafo longe (`papeisDe`; só o votante vota e confirma). Igual a roubar (o guarda vê o histórico da outra equipa, com e sem TV).
  - Pistas: ecrã "Afaste-se do grupo e esconda a tela" + Pronto; o tempo começa com os 2 prontos (ou 30 s); palavra destacada por cima de cada caixinha + lápis; quem espera vê o boneco do Criptógrafo + `Pensando`.
  - Revelar: sem as palavras da equipa no tel. Sem TV: tirados os botões "Azuis/Laranjas" do histórico.
  - Tutorial: passo "Antes, os outros tentam roubar!" antes de "Depois, a equipe vota. O Criptógrafo não ajuda!" (Criptógrafo à parte, calado). As `voz` pt ficaram as gravadas (não gerei áudio novo); se se quiser a voz a dizer a ordem nova, gerar com `info/voz-tutorial/gerar.mjs`.
  - Demo: `#/demo-wifi?fase=palavras|afastar|cripto|resposta|descodificar|revelar|fim&ecra=tv|tel&n=4..16&eu=jN&semtv=1`. e2e: `tel-scroll` (todos os papéis, com/sem TV) e `tv-scroll` (6 e 16) verdes; `desempenho.spec.ts` verde (60 fps, 0 ms de tarefas longas com CPU 4×).

## Se Vira
- Preparar slides com muitos jogadores: sem scroll (T5); fundo TV com textura + foco de luz (T6).
- Apresentar: às vezes aparece emoji/desenho antes do gif → **pré-carregar** o gif.
- **[P] Mais variedade** de slides (hoje sempre imagem + texto). Pesquisar o jogo original e fazer proposta ao utilizador.
- **Feito (18/12), tudo o que está acima** (resposta do utilizador: os 8 tipos propostos **e** os antigos, todos no sorteio):
  - T5: preparar com 16 na TV sem scroll nem cortes (`minmax(0,1fr)`, mini-slides 16:9 e bonecos/nomes escalam com `--lin`/`--col`).
  - T6: textura (já estava) + **foco de luz** fixo no topo (`radial-gradient` por cima de `var(--fundo)` em `.sv-proj`, sem animação).
  - GIF antes do desenho: as imagens automáticas do deck da vez (e, na nota, do seguinte) são pré-carregadas (`aCarregar` → `preCarregar`/`usePreCarregar`); enquanto não chegam, moldura vazia; o desenho só se não houver imagem.
  - Slides novos: só imagem, antes/depois, número gigante, linha do tempo, "A nossa equipe" (bonecos da sala + cargos), fluxograma, pergunta à plateia (mão no ar no tel, `sv_mao`), citação assinada por um jogador. Tipos diferentes em cada deck; imagens do jogador só em slides com imagem. Regras em `info/jogos/apresentacao-surpresa.md`.
  - Fim com 16 na TV: o resto do placar em 2 colunas ao lado da escada (cabia só encolhendo o palco).
  - Desempenho: fases do Se Vira em `desempenho.spec.ts`, verdes (TV e tel, CPU 4×, 16 jogadores), sem otimizações extra.
  - Demo: `#/demo-sevira?...&n=3..16&tipo=imagem|antesdepois|numero|tempo|equipa|fluxo|pergunta|citajog[&maos=n]`. e2e: casos novos em `tel-scroll`/`tv-scroll` (16 jogadores, todos os tipos) e fases em `desempenho.spec.ts`.

## Mona Lixa
- Desenhar (TV, muitos jogadores): sem scroll (T5). Quem não escreveu: pontinhos a pular (T7).
- Votação (TV): todos em linha **em baixo (parte escura)**; bonecos, nomes e caixas de "…"/confere um pouco maiores.
- Revelar: sem sair do ecrã com muitos; bonecos e pontos ganhos maiores. **Pontos por voto: 1000 → 500** [P] confirmar.
- Retirar "enquanto falta alguém, ainda dá para mudar".
- Sem TV: quadros/obras **maiores**; com TV: ao aparecer o quadro, também maior.
- T1/T2.
- **Feito (18/12), tudo o que está acima** (resposta do utilizador: 500 por voto):
  - Pontos: acertar 500, artista 500 por acerto (enganar já era 500). `info.tsx` e tutorial com +500; `voz` dos passos 4 e 6 regravadas (Kokoro, `842e464e`/`2b3cf72a`; apagados `11f22a8e`/`33d64566`).
  - T1: sem fase `placar` entre rondas (`irParaDesenho` → ronda seguinte ou `fim`; `placar` só para salas antigas). Testes ajustados.
  - Desenhar (TV): ateliês com lado de `tamGrelhaTV` e filas equilibradas (16 → 6/6/4), medalha no canto do quadro, `Pensando` em quem ainda desenha.
  - Votar (TV): todos numa linha no chão escuro (`.ml-chao`, `.ml-sala.com-chao`), bonecos/nomes/marcas maiores; placas um pouco menores para caber.
  - Inventar (TV e sem TV) com 9+: escritores em 3 colunas.
  - Revelar (TV): quadro mais pequeno à esquerda, placas em até 4 colunas × 2 filas, bonecos (até 15 + "+n"), autor e pontos maiores.
  - Quadro maior: TV (coluna 1.2fr, limitado pela altura) e sem TV (34svh / 32svh).
  - Tirado "Mudou de ideia? Toque em outra enquanto falta alguém." (ainda dá para mudar).
  - T2: `PontosCanto` no tel (`.pag.jogo-mona:not(.tv) .pontos-canto { top: 62px; }`). Fim com 16 na TV: resto do placar em 2 colunas (como o Se Vira).
  - Demo: `#/demo-mona?...&n=3..16`. e2e: `tv-scroll`/`tel-scroll` com `n=16` e sem TV; fases em `desempenho.spec.ts` (60 fps, 0 ms de tarefas longas).

## Ideias Mirabolantes
- TV: o lápis está muito grande. Slogan na TV desapareceu: repor ("cadê o slogan").
- Problema: tirar texto a mais; placeholder "Fale um problema bizarro"; deve vir já um problema escrito (sugestão); manter só "Confere x/x" e enviar + contador de caracteres.
- Sem contagem de rondas no cabeçalho (T3).
- Área de desenho **ocupar o máximo possível** (sem mudar o enquadramento).
- Entregar: botão "Entregar" (não "entregar pedido") com **voltar e editar** para quem já enviou.
- Votação: **votar em cada apresentação** (como o Se Vira), com **moedas em vez de estrelas** (sem limite de moedas por pessoa; escolhe quantas merece). [P] confirmar regras e pontuação.
- Sem TV, apresentação: imagem em cima, texto em baixo; slogan visível. Revelar: nome + boneco à esquerda, moedas deitadas ao lado, um por linha.
- **Feito (18/12), tudo o que está acima** (respostas do utilizador: **1 a 5 moedas** por apresentação, +100 por moeda, sai o Investir, a plateia também dá):
  - Regras: fase nova `moedas` (15 s, `T_MOEDAS`) a seguir a cada pitch; ação `im_moedas` (n 1–5, muda-se até ao último; o inventor não dá); os pontos entram logo (`fecharMoedas`); sai o `investir` (fica no `avancar` só para salas antigas → revelar). Plateia que saiu conta como no resto (`faltaComPlateia`). Bots (`ia.ts`) dão 1–5. Testes reescritos.
  - "Cadê o slogan": no pitch estava; tinha saído do investir/revelar (03/12). Agora aparece nas moedas (TV e sem TV), no pitch sem TV e nas fichas do revelar na TV.
  - TV: lápis das fichas menor (34%); moedas = desenho + ficha da patente + bonecos de quem já deu (✓); revelar com pilhas à proporção (máx. 12; 5 com 9+), 9+ invenções em 2 filas; fim com 9+ = resto do placar em 2 colunas ao lado da escada e "Investimento" só com as 3 primeiras.
  - Tel: problema só com o campo (sorteado já escrito, placeholder "Fale um problema bizarro"), contador e Enviar (+ Confere x/x sem TV); cabeçalho sem nome do jogo nem "Invenção n de t" (T3; TV também sem a contagem); desenho com `max-height: max(22svh, 100svh − 600px)` (412×915: 378×284 em vez de 285×214); botão "Entregar" (o "Voltar e mudar" já existia); moedas = invenção + "Quantas moedas merece?" + 5 moedas (toca na n.ª = dá n); `PontosCanto` a 62 px.
  - Sem TV: pitch com desenho em cima e ficha (com slogan) em baixo; revelar uma por linha (boneco + nome + invenção, moedas deitadas, nº).
  - Tutorial passo 5 = "Dê 1 a 5 moedas!" (cena nova; voz regravada `24756b1a`, apagada `2088b9d9`); `info.tsx` atualizado.
  - Demo: `#/demo-ideias?fase=problema|inventar|pitch|moedas|revelar|fim&ecra=tv|tel&n=3..16[&todos=1][&semtv=1][&eu=jN|inv]`. e2e: `tel-scroll`/`tv-scroll` com n=16, todos e sem TV; fases em `desempenho.spec.ts` (60 fps, 0 ms de tarefas longas, sem otimizações extra).

## Revolução das Máquinas
- TV: cena de fundo um pouco mais escura (só o fundo).
- Contador de vírus a **vermelho** (hoje azul).
- Ao mostrar nome de alguém: **rosto da pessoa** na zona livre de cima (comandante atual; piloto quando aplicável).
- Mensagem "entrou um vírus" no "braço" do telemóvel: vermelha.
- "Escolha 1" → "**Bloqueie uma**" + animação da **firewall a queimar a carta** ao selecionar. [V] ver se a animação já existe.
- Sem TV: contadores update/vírus (rodinhas) **quase o dobro**.
- Tirar "Mudou de ideia? Toque em…" (texto desnecessário).
- Bug: no ecrã comandante/piloto os ícones de vírus/updates/falhas mudam; devem manter-se.
- **Feito (18/12), tudo o que está acima** (respostas do utilizador: Comandante e Piloto os dois com "Bloqueie uma"; a carta queima **ao Confirmar**; **sem** pontos no canto, porque os pontos estão escondidos até ao fim de propósito; rosto = monitor pequeno com a medalha ao lado da frase):
  - [V] Firewall: só existia no tutorial. Passou para `icones.tsx` (`Firewall`, usada pelo tutorial e pelo jogo). [V] Bug dos ícones: sem TV, fora de nomear/votar/votos/entrou/discussão/fim a consola trocava os núcleos por barras finas (falhas com bateria em vez de raio). Agora são sempre os mesmos `Medidores` (saiu o `PainelFino`).
  - TV: céu e parede mais escuros (`ponte.tsx`); núcleo dos Vírus todo vermelho (`.rm-ck-r { --h }`); topo sem o nome do jogo (T3). `Rostos` (`comuns.tsx`, `rostosNarra`): Comandante em nomear/poder/ver; Comandante + Piloto em votar/votos/comandante/piloto/veto/entrou; o ejetado/eleito na discussão. Na TV ao lado da narração, sem TV no topo da consola.
  - Tel: "Bloqueie uma" (`rmDescarta`/`rmEscolhe`); firewall por baixo das cartas; Confirmar → a carta cai e arde 0,9 s (`T_QUEIMA`) e só depois segue; o Piloto toca na que bloqueia (envia-se a outra em `rm_escolher`, regras iguais). "Entrou um Vírus" a vermelho. Sem "Mudou de ideia? Toque em…". Cabeçalho sem nome do jogo (T3). Sem TV: rodinhas 44 → 74 px (com os rostos, mais não cabe a 360×640; intervalos da consola a 6 px).
  - T1 já estava (sem placar entre rondas). T2 não se aplica (pontos escondidos). Jogo vai **até 10 jogadores**: demo com `n=5..10` e fase nova `entrou`. e2e: `maquinas.spec` (medidores iguais, rostos, Bloqueie uma), `tel-scroll`/`tv-scroll` com n=10 e sem TV, fases em `desempenho.spec.ts` (61 fps, 0 ms de tarefas longas; medido também com as animações ligadas, que a demo desliga: igual; sem otimizações extra). Correr o desempenho com `--workers=1` (em paralelo o "carregar" passa dos 8 s só por causa do Vite).

## Rei e Dragão
- Ferramenta de ecrãs: **faltam muitos ecrãs** (T8; o utilizador está à espera para avaliar o resto).
- Troca: no lugar de cada pessoa que vai trocar fica um **círculo esbatido a tracejado** até confirmar "já estou na outra sala"; só então sai da rodinha do meio e aparece no lugar do círculo.
- **Chave** com círculo dourado/amarelo à volta.
- Textos "Você foi escolhido" / "Você fica na sala": fonte de aspeto **antigo (legível)**, maior e a negrito.
- Sem TV, "Líderes sorteados": não mostrar o ecrã central com as bandeiras; mostrar só o que a TV mostraria (equivalente).
- Utilizador ainda a escrever os restantes pedidos deste jogo.
- Pedido 18/12: o **relógio fica fixo no canto superior direito em todos os ecrãs** (hoje muda de sítio conforme o ecrã).
- **Feito (18/12), tudo o que está acima** (respostas do utilizador: letra **MedievalSharp**; chave na **moeda escura com aro dourado**; relógio no canto **só nos telemóveis**; pedido extra: letras do telemóvel maiores/a negrito):
  - T8 montra (`src/jogos/rei-dragao/montra.ts`, ligado em `Montra.tsx` por `EXTRAS`/`TELS`): telemóveis por papel em cada fase (carta: Rei, Dragão, Traidor, Batata, Apostador, Arqueiro…; ronda: os 2 líderes, quem tem a batata e a quem pede; troca: quem muda, quem já chegou, quem fica; aposta: Apostador e Arqueiro; fim: ganhou/perdeu) e 3 fotos novas a seguir à 1.ª ronda: "batata pede", "votação", "reféns" (últimos 30 s, os líderes escolhem). A votação aparece no tel como o botão "Votação" (a lista abre-se ao tocar, estado local).
  - Troca (TV e sem TV): no lugar de quem muda fica um círculo esbatido a tracejado (`.rd-lugar`) até carregar em "Cheguei"; só então sai do meio e aparece no lugar.
  - Chave do líder: moeda escura com aro dourado (`Coroa` em `comuns.tsx`), um pouco maior.
  - Telemóvel: títulos e botões em MedievalSharp (`@fontsource/medievalsharp`) com contorno (negrito), maiores ("Você foi escolhido" 34 px, "Você fica na sala" 30 px, h3 21, nomes 18, Mostrar 19).
  - Sem TV, "Líderes sorteados": sem os 2 pregos com os líderes; só os estandartes (o que a TV mostra).
  - Relógio: sempre no canto sup. direito do `CabecalhoJogo` (na ronda saiu do topo ao lado da sala). TV mantém o relógio ao meio.
  - T3: sem nome do jogo no tel e sem o topo "O Rei e o Dragão · Ronda n/t" na TV (a fita subiu). T1 já estava (sem placar entre rondas). T2 não (pontos só no fim).
  - Com 24: na ronda, com uma escolha aberta (reféns/batata/votação) some a lista "Na sala" (não cabiam as duas); fim no tel com o resto do placar em 3 colunas e nomes claros (antes escuros no azul).
  - "Travava muito no celular" (18/12): o `desempenho.spec.ts` não o via (a demo desliga as animações e o PC não é um telemóvel). Medido com as animações ligadas e CPU 6×: a CPU estava ocupada 30–80% com o ecrã parado. Correções: parede de pedra desenhada uma vez num PNG (`PAREDE`, antes um SVG com centenas de tijolos repintado a cada mudança), fundo do tel numa camada própria (`will-change`, `contain`), o tick de 1 s do tel só na ronda e na aposta (antes redesenhava tudo, ~2400 elementos sem TV), e o relógio comum (`.tempo.pouco` em `src/ui/estilo.css`, todos os jogos) a pulsar só com `transform` (o `box-shadow` animado repintava a cada fotograma). Resultado: CPU ocupada 2–4× menos. Não testado num telemóvel real; o jogo a sério (Supabase) também não foi medido.
  - Demo: `#/demo-rei?...&n=6..24` (semente fixa: mudam sempre j8, j13, j20, j23). e2e: `tv-scroll`/`tel-scroll` com n=24, quem muda/fica, líder, batata e sem TV; fases em `desempenho.spec.ts` (≈60 fps, tarefas longas ≤ 61 ms).

## Plano de execução (para poupar tokens)
1. Primeiro T-comuns em `src/ui/` (T1, T2, T5, T6, T7), 1 sessão.
2. Depois **1 sessão por jogo** (máx. 2 em simultâneo), por esta ordem de impacto: 50/50, Pensa-Dores, Mona Lixa, Senha da Net, Ideias, Se Vira, Máquinas, Pirata (após a sessão atual), Rei (aguarda mais pedidos).
3. Cada sessão: fazer perguntas `[P]`, mostrar `[M]` por demo/mockup, implementar, `npm test` + `npm run lint`.
   - **Desempenho (pedido 18/12: "um dos jogos estava travando muito"; corre em browsers de TV e telemóveis):** cada sessão junta as fases da demo do seu jogo a `DEMOS` em `e2e/desempenho.spec.ts` (TV 1920×1080 e tel 412×915, `n=16`, CPU 4× mais lento), corre `npx playwright test e2e/desempenho.spec.ts` e otimiza o que passar dos limites (< 40 fps ou ≥ 300 ms de tarefas longas em 2 s parado). Suspeitos habituais: animações infinitas em muitos elementos, filtros/sombras animados, SMIL/`animateMotion` em muitos SVG, re-render a cada tick. Senha da Net feita (18/12).
4. Parar a cada 10% de limite semanal (ver CLAUDE.md).

---
## Resto dos pedidos (2.ª leva)

### Sem Juízo
- TV: não mostrar o **caso** antes de o juiz o escrever/confirmar; caso com **muito mais destaque** (frase longa, texto maior); menos texto.
- Caixa branca à volta dos personagens/provas/personagem **escurece** quando o fundo desse lado escurece.
- **[P] Repensar a pontuação** (afeta o total no torneio; o júri não faz nada nem ganha pontos): planear com o utilizador.
- Telemóvel com TV: não mostrar o caso aos outros antes de o juiz aprovar; acusador/acusado idem; tirar "opcional, enquanto o juiz escolhe…"; **a prova não aparece no telemóvel** (só na TV) — sem TV, a prova aparece no telemóvel de todos durante a explicação.
- Montra: faltam as fases `provas`, `objecao`, `objecao_res`, `testemunha`, `juri` (bots não chegam lá).
- **Feito (18/12):**
  - TV: na fase `caso` só o juiz + balão "a pensar" (sem caso nem "A acusa B"); depois o caso num cartão branco grande (2.6cqw, até 2 linhas).
  - O lado que não fala escurece todo (coluna com boneco/provas e fichas do canto), não só o fundo.
  - Pontuação (escolha do utilizador): jurado que votou como o veredito +50; juiz +50 sempre; acusador/réu como antes (100 pelos votos + 50); plateia vota sem pontos. `PONTOS_JURI`/`PONTOS_JUIZ` em `regras.ts` + teste.
  - Telemóvel: na fase `caso` os outros não veem o caso nem "A acusa B" (lados: só as suas provas; resto: selo); aviso da galeria sem "Opcional, enquanto o juiz…"; com TV a prova não aparece em nenhum telemóvel (nem do lado que explica nem do juiz na objeção); sem TV aparece a todos + caso no topo; na revelação juiz e jurados também veem os seus +pontos.
  - T3: tirado "Sem Juízo" do cabeçalho do telemóvel (a TV não tinha). T1/T2 não fazem falta (1 julgamento, pontos só no fim).
  - Montra: [V] já chega a todas as fases (`VOLTAS` com juiz/júri humanos, objeção e testemunha), com e sem TV, n=6.
  - e2e: `semjuizo` no `desempenho.spec.ts` (12 fases, tel+TV) + 2 casos sem TV no `tel-scroll`; tel/tv-scroll/desempenho 79/79 verdes. Com animações ligadas (CPU 6×): 60 fps e 0 tarefas longas em todas as fases → nada a otimizar.

### Ragerob
- TV (leilão): nomes dos equipamentos, personagens e dinheiro **maiores**. Aposta e instalar: robôs, nomes dos robôs, personagens e nomes **maiores** (tem de caber em qualquer TV).
- Luta: nomes, personagens, dinheiro maiores; **alerta de evento** maior e a durar **o mesmo tempo que o evento**.
- Resultados minúsculos: mostrar **robô + nome + quanto rendeu + lugar**, e por baixo os personagens (uma caixinha cada, com o que ganharam); igual no telemóvel.
- [V] Os robôs mantêm-se de uma luta à outra? Esperado: 8 robôs, 2 grupos de 4 todos-contra-todos, os 2 primeiros de cada vão à final; upgrades devem passar; **cada robô começa com 1 upgrade aleatório instalado**.
- Telemóvel (com e sem TV): nomes dos robôs maiores.
- **Sem TV: a luta nem acontece na montra**; deve ser **na vertical** (ocupa mais ecrã) e os controlos fazerem sentido ao tocar.

### Duelo
- [V] O **fundo escolhido** aparece no jogo mas não na ferramenta de teste.
- **Lag grande no telemóvel (tudo)**: perfilar e otimizar primeiro (prioridade).
- Telemóvel: zoom um pouco maior no tabuleiro (prioridade: casas jogáveis + tamanho do tabuleiro); tirar o tabuleiro da caixa dourada para ter espaço.
- Dados + faixa de madeira **em baixo, como rodapé**; habilidades do mago a sair de quadrados da faixa (**só o símbolo, melhor desenhado, preço por baixo**); cartas por cima; tabuleiro no topo.
- Bonecos dentro da bolinha com chapéu estão **cortados (só aparece a testa)**: corrigir enquadramento.
- Quando é a **minha vez** o destaque deve ser **vermelho** (os outros acendem amarelo).

## Feito já (17/12): ferramenta de ecrãs `#/montra` (`src/montra/Montra.tsx`)
- Passou a guardar **a 1.ª fase** antes de o líder agir (aparecem agora `ir`/`carta` do Rei, `carta` das Máquinas).
- N de jogadores por defeito que mostra todas as fases: **Rei 24** (`aposta`), **Pirata 12** (`artilheiro`, `disparo`); aplica-se ao mudar de jogo (continua editável).
- Continuam fora, por precisarem de um humano/escolha: Máquinas `veto`, Sem Juízo `provas/objecao/objecao_res/testemunha/juri`, Ragerob `montar`, Duelo `lobo`. Para esses, usar as demos `#/demo-<jogo>` ou forçar estado na montra (por fazer).
- `tsc` e `eslint` a 0. Montra "desatualizada": mostra só o líder parado + 2 bots (não os papéis específicos, p.ex. Comandante/Piloto, Criptógrafo, Vidente).
