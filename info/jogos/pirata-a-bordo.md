# Pirata a Bordo ✅ planeado
Lobisomem clássico com tema de navio mercante. Os piratas atiram marinheiros ao mar à noite; de dia a tripulação vota.

- Jogadores: 5–16.

## Papéis
| Jogadores | Piratas | Especiais |
|---|---|---|
| 5–6 | 1 | Vigia, Médico |
| 7–10 | 2 | Vigia, Médico, Pescador |
| 11–14 | 3 | Vigia, Médico, Pescador |
| 15–16 | 4 | Vigia, Médico, Pescador |
- 🔭 **Vigia**: revista 1 pessoa por noite e descobre se é pirata.
- 🩹 **Médico**: protege 1 pessoa por noite (não pode repetir na noite seguinte; pode proteger-se a si próprio).
- 🎣 **Pescador** (ex-Artilheiro; no código continua `artilheiro`): quando cai ao mar (de noite ou de dia), pesca alguém com ele (20 s).
- ⚓ **Marinheiros**: o resto.

## Noite (sempre 45 s completos, mesmo que todos já tenham escolhido)
- O ecrã é igual para todos: lista de jogadores + "Confirmar". Todos os telemóveis vibram no início e no fim.
- Piratas: escolhem a vítima e veem os votos uns dos outros. No fim ganha a maioria; em empate há sorteio entre os empatados.
- Vigia e Médico: fazem a sua ação.
- **Marinheiros: escolhem quem vigiar.**
  - Só conta se **≥ N marinheiros** escolherem a mesma pessoa (N na config). Padrão (decisão do utilizador, 18/11): **jogo de 5 = sem vigia dos marinheiros**; depois N conta pelos **vivos**: 2 com ≤ 6 vivos, senão 3.
  - Nesse caso, **só esses marinheiros** ficam a saber, em privado, se o alvo **saiu da cabine** (= é Pirata, Vigia ou Médico).
  - Quem escolheu um alvo com menos de N votos não recebe nada.
  - Mais do que um alvo pode chegar a N.
  - As escolhas dos piratas e dos especiais não contam para a vigia.

## Dia
1. Amanhecer: a TV diz quem foi atirado ao mar ("ninguém" se o Médico salvou). O papel não é revelado (config).
2. Discussão (padrão 3 min; o VIP pode encurtar).
3. Votação (30 s): cada um vota em alguém ou em "ninguém". Caixinha ✅/❌. A maioria atira ao mar; empate = ninguém sai.

## Visual (A + B + C)
- **Noite (TV)**: barco rabiscado no mar com a lua; "Os piratas escolhem…" + timer.
- **Amanhecer (TV)**: **diário de bordo** em pergaminho conta o que aconteceu ("O Rui foi atirado ao mar").
- **Dia / votação (TV)**: **convés visto de cima** com os bonecos (os que saíram ficam esbatidos); quem é votado anda pela **prancha** até à água.
- **Telemóvel** (cores da app, código em baixo). **Regra: todos os papéis veem ecrãs com o mesmo aspeto e tempo**, só muda a frase de cima, para ninguém se denunciar pelo ecrã:
  - **Pergaminho**: sobre o fundo da app, um pergaminho enrolado que se abre e mostra **todos os jogadores** (bonecos + nomes). O **texto é igual para todos** (ex.: "Noite · escolhe alguém"), em qualquer papel.
  - **Botão "Identidade" em todos os ecrãs**: tem de se **segurar 3 s**; mostra um **símbolo pequeno + nome do papel**; ao tirar o dedo, some.
  1. **Carta** (início): pergaminho fechado + "Segura 3 s para veres quem és";
  2. **Noite**: pergaminho com a lista + Confirmar, igual para todos. A ação de cada papel (atirar ao mar, revistar, proteger, vigiar) é dita só no ecrã da Identidade. Os votos dos outros piratas e o bloqueio do Médico também **só aparecem enquanto se segura a Identidade**, para nada ficar visível a quem espreita;
  3. **Amanhecer**: resultado privado só para quem tem (Vigia: "A Ana é/não é pirata"; marinheiros que chegaram a N: "A Ana saiu/não saiu da cabine"); os outros veem "Nada a reportar". Depois do amanhecer, o resultado fica guardado no ecrã da Identidade ("Noite 1: Ana é pirata!"), só para o próprio;
  4. **Discussão**: "Conversem, olhem para a TV" + timer + botão 👁 "O meu papel";
  5. **Votação**: lista + "Ninguém" + Confirmar; o voto pode mudar (escolher outro e confirmar de novo) enquanto falta alguém votar (09/12, antes era fixo);
  6. **Fora do jogo**: ecrã do Fantasma (ver "Fantasmas") (Pescador: primeiro escolhe quem pesca, 20 s);
  7. **Fim**: "Ganhaste/Perdeste" + pontos; sem TV, o Painel mostra o convés.

## Fim
- Ganham os piratas quando são ≥ os outros vivos. Ganha a tripulação quando não restam piratas.
- A TV revela todos os papéis e o histórico das noites.
- Pontos: equipa vencedora +1000; vivo no fim +300.
- Atirados ao mar: ecrã "🌊 Estás no mar". Não veem os papéis e não falam.

## Definições (VIP)
| Opção | Valores | Padrão |
|---|---|---|
| Discussão | 1 · 2 · 3 · 5 min | 3 min |
| Marinheiros necessários para vigiar | 2 · 3 · 4 · 5 | 3 (2 com 5–6 jogadores) |
| Pescador | Sim · Não | Sim |
| Revelar o papel de quem sai | Sim · Não | Não |

## Narração
- Texto grande na TV + som do mar. Voz `speechSynthesis` pt-BR/en se existir.

## Segredo
- Papéis e resultados da vigia vão só pelo canal privado. A vista da TV nunca leva papéis.

## Design novo (27/11, aprovado e aplicado)
Maquetes: `prints-montra/proposta-pirata-cartazes.html` (TV no jogo) e `proposta-pirata-final.html` (fim, noite, amanhecer, telemóvel) (+ `.png`). Recusadas: `-conves`, `-mapa`.
- **TV — "Cartazes de Procurado"**: parede de tábuas da cabine (`var(--fundo)` por baixo), **vigia** redonda de latão à esquerda (mar de dia com barco; à noite lua e estrelas), **lanterna** pendurada à direita. Texto grande numa **tabuleta** de madeira pendurada por correntes; tempo num **lacre vermelho** ao lado.
- **Jogadores = cartazes "PROCURADO"** (papel envelhecido, bordas rasgadas, prego, ligeiramente rodados): boneco + nome. Votou = **selo de lacre** com ✓. Saiu = esbatido + carimbo **"AO MAR"**. Resultado: número de votos no lacre.
- **Noite**: a mesma parede escurecida (azul), vigia com lua, lanterna mais forte; tabuleta "Os piratas escolhem…".
- **Amanhecer/disparo**: página do **diário de bordo** pregada por cima da parede (linhas, "DIÁRIO DE BORDO · NOITE N", boneco e frase).
- **Fim**: tabuleta com o vencedor + frase; cartazes pequenos com **fita do papel** por baixo (Pirata vermelho ☠, Vigia azul 🔭, Médico verde 🩹, Pescador cinza 🎣, Marinheiro creme ⚓); `PodioEscada` ao meio; papel "Diário de bordo" com o histórico das noites.
- **Telemóvel**: carta = **cartaz enrolado** com lacre ☠; escolher = **mini-cartazes** em 2 colunas (escolhido com orla coral + ✓); Identidade = o **próprio cartaz** com a fita do papel + caixa com a ação/companheiros/votos; ecrãs vazios = **vigia grande** com o mar e o barco. Mesmo aspeto para todos os papéis.
- **Aplicado no código e aprovado pelo utilizador (27/11)**: `comuns.tsx` (`TABUAS`, `Vigia`, `Lanterna`, `Tabuleta` com o tempo em lacre, `Cartaz`/`Cartazes`, `Fita`, `Diario` pregado, `Historico`; saíram `Barco`, `Conves`, `PlacarPirata`, `Topo`), `tv.tsx` (fim: vigia · cartazes com fita · `PodioEscada`; diário + botões em baixo), `telemovel.tsx` (mini-cartazes, cartaz enrolado, Identidade = o próprio cartaz com a fita, vigia nos ecrãs vazios, `PodioEscada`), `pirata.css` (`var(--fundo)`), i18n (`prProcurado`, `prAoMar`, `prDiarioTit`). `regras.ts` e `demo.tsx` intactos. Capturas: `node prints-montra/prints-pirata.mjs tv|tel [fases]`. Lint 0, testes verdes, e2e tel/tv-scroll pirata 38/38.
- Barco da vigia assenta na água (casco um pouco por baixo das ondas), pedido do utilizador.
- **02/12**: na TV do fim, os restantes (4.º em diante) passam a aparecer por baixo do pódio, em 2 colunas compactas com lugar + pontos (antes `display: none`; pedido: todos os placares mostram lugar e pontos). `pirata.css` → `.pr-fim .podio.tv .podio-resto`.

## Revisão dos ecrãs (04/12, sem commit)
- **Sem "PROCURADO"** (só há um tipo de pirata): cartazes só com boneco (maior) + nome; rolo da carta com "?" grande ao meio e selo com **leme** (ex-☠) por cima.
- **Carta**: o rolo é o próprio botão de segurar (o botão "Identidade" de baixo some só nesta fase). Segurar = **2 s** (também Máquinas; `T_SEGURAR`), barra anima por `transform` (não travar).
- **Artilheiro → Pescador 🎣** (só textos/símbolo; no código continua `artilheiro`).
- **Sigilo**: depois de Confirmar não fica ninguém destacado (votar, noite, pescar).
- **Identidade**: caixa de texto abaixo da fita do papel (não tapa), letra 20/17.
- **Telemóvel vivo** = cabine (`NoBarco`: tábuas sem esticar + lanterna); janela grande só nos ecrãs de espera.
- **Vigia** (TV e telemóvel): ilha com coqueiro à esquerda, mesmo cenário de dia e de noite (ilha escurece), água em 2 camadas a balançar, pássaro de dia. TV: 27cqw, cortada pela parede à esquerda, sem tocar nos cartazes; no fim fica 12cqw.
- **No mar** (`NoMar`): ecrã todo debaixo de água; quem já caiu flutua com plaquinha (🏴‍☠️ noite · 🗳️ votado · 🎣 pescado · 🚪 saiu + nome); `useFlutuar` = física em JS (ressalta nas bordas, choques entre si, só `transform`, 60 fps); textos em placas de madeira.
- **09/12 — TV sem moldura**: a parede de madeira (`.pr-cabine`) cobre o ecrã todo em todas as fases (antes ficava a margem da `.pag.tv` + borda preta arredondada, com `var(--fundo)` à volta). `pirata.css`: `.pag.tv.jogo-pirata` sem padding; `.topo` e `.aviso` por cima (absolutos); cabine sem borda nem raio. Verificado 1280×720, 1920×1080, 1024×768.
- **09/12 — Identidade explica o papel**: a caixa da identidade (telemóvel) abre sempre com o que o papel faz (`prFaz_<papel>`, pt-BR + en), em qualquer fase. A linha "Esta noite: …" só fica para Marinheiro e Pescador (explica a vigia dos marinheiros); nos outros era repetida.
- Prints: `node prints-montra/prints-pirata.mjs` (fases)

## Fantasmas — quem caiu ao mar (aprovado 11/12, aplicado 12/12)
Objetivo: quem sai tem o que fazer no telemóvel e **nenhum motivo para falar/influenciar** os vivos. Nada passa informação (papéis, palpites) aos vivos.
1. **Assombração noturna**: 1× por noite (todos estão no telemóvel) o fantasma escolhe 1 vivo e **escreve o que diz** (texto livre, até 60 letras; decisão do utilizador 12/12, antes eram 6 frases prontas). O telemóvel do alvo vibra e aparece o fantasminha de quem assombra com o texto. Os palavrões passam pelo filtro geral da sala (`core/filtro.ts`).
2. **Vingança**: bónus por cada **pirata** eliminado depois da morte do fantasma (alinhado com a tripulação; sem alvo aleatório, que punha fantasmas contra colegas).
3. **Voto fantasma (secreto)**: na votação do dia vota no telemóvel; vale **0** na contagem. Se votar num pirata ganha pontos **uma única vez** na partida; o jogo nunca diz se acertou. Fantasmas que eram **piratas** não ganham pontos de investigação.
- Visual: fantasmas a flutuar na TV e nos telemóveis **sem ligação a ninguém**; na revelação final mostra quem cada fantasma assombrou/votou e os acertos. Ecrã "No mar" passa a ser o ecrã do Fantasma.
- Pontos: entram em `acabar()`, com limite (não valer mais que sobreviver). Valores a afinar (ex.: investigação +150, vingança +100 por pirata).
- Reaproveitar: padrão de apostas (RageRob `rr_apostar`, Rei-Dragão apostador), canal privado, `NoMar`/`useFlutuar`. · `papeis-pirata.mjs` (identidades + Pescador).
- **Como ficou no código**:
  - `regras.ts`: ações `pr_assombrar {alvo, texto}` (só fantasmas, só de noite, 1× por noite, alvo vivo, texto limpo por `textoAssombra`: espaços juntos, sem pontas, máx. `MAX_TEXTO_ASSOMBRA` = 60, vazio recusado) e `pr_voto_fantasma {alvo}` (só na votação, alvo vivo, pode mudar, não entra em `votos` nem fecha a votação). Estado `assombracoes` e `votosFantasma`. Fantasma = `eFantasma` (caiu ao mar a jogar; quem saiu da party não conta).
  - Pontos (`pontosFantasma`, somados em `acabar()`): investigação **+150** uma vez se algum voto fantasma caiu num pirata; vingança **+100** por pirata eliminado depois da sua queda (quem sai da party não conta); limite **250** (< +300 de sobreviver). Ex-piratas: 0 pontos de fantasma.
  - Sigilo: a vista pública só leva `fantasmas` no fim (quem assombrou/votou, acertos, vingança, pontos). Privado: `assombrado` (`{de, frase}` desta noite: **o alvo vê quem o assombra**, decisão do utilizador 11/12) e `fantasma` (o que o próprio já fez).
  - **Fantasminha** (escolhido 12/12 entre 4 propostas): o próprio boneco do jogador (desenho e cor), desbotado e translúcido, com brilho pálido e a base a desfazer-se em ondas a desvanecer (máscara CSS `ONDAS` em `fantasma.tsx`). Recusados: lençol branco com a cara esbatida; boneco com saia ondulada na cor dele; lençol por cima do boneco; rasto de fumo; olhos ocos + boca em O.
  - Telemóvel: `NoMar` = ecrã do Fantasma (fantasminhas a flutuar); noite = `Assombrar` (mini-cartazes + caixa de texto 0/60 + Confirmar); votação = "Voto fantasma · Secreto: não conta"; resto = "Você é um fantasma / Não fale com os vivos…". Vivo assombrado (`Assombrado`, pedido 11/12): **não tapa o ecrã**; o fantasminha de quem assombra aparece pequeno em baixo (por cima do botão Identidade), a flutuar por cima de tudo, sem apanhar toques, com o texto numa caixinha ao lado, letra 19 px (some em 8 s; o fantasminha fica até ao fim da noite); vibra.
  - TV: `FantasmasNoAr` (fantasminhas a flutuar por cima da cabine, sem plaquinha nem ligação a ninguém); fim: papel "Fantasmas" ao lado do diário (`FantasmasFim`; também no popup sem TV).
  - Ficheiros: `fantasma.tsx` (novo: `Fantasma`, `useFlutuar` mudado para cá, `FantasmasNoAr`, `FantasmasFim`), `telemovel.tsx`, `comuns.tsx`, `tv.tsx`, `pirata.css`, i18n (`prAssombr*` incl. `prAssombrarDica`, `prVotoFantasma*`, `prFant*`; `prMar`/`prMarTxt` com o texto do fantasma). Demo: `fase=votofantasma|assombrar|assombrado` (+ `fim` com fantasmas). Testes em `regras.test.ts` → "Fantasmas".
- 17/12: no pergaminho (noite e votação) o próprio e, para o Médico, quem salvou na noite anterior ficam desativados (antes dava para os escolher e o Confirmar era recusado em silêncio).
