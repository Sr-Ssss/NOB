# 🤖 Revolução das Máquinas (Machine Uprising) — antigo "Motim em Órbita" ✅ planeado
- Tema: os humanos estão a dormir e **todos os jogadores são robôs**.
- Os papéis, cargos, cartas e ações **ficam com os nomes de antes**: Tripulação, Amotinados, IA Rebelde, Comandante, Piloto, Reparação, Sabotagem, Ejetar.
- **Nomes novos no ecrã (04/12, utilizador):** carta Reparação → **Update**, Sabotagem → **Vírus**, papel Amotinado → **Hacker** (só textos i18n; no código continuam `R`/`S`/`amotinado`). Sem emojis em todo o jogo: ícones SVG em traço de holograma (`icones.tsx`). Telemóvel: tudo no holograma do braço em estilo holograma; esperas com nave holográfica a flutuar (`NaveHolo`, substitui a vigia); fundo do holograma só com hexágonos.

Governo secreto numa nave: a Tripulação repara o motor, os Amotinados sabotam e escondem a IA Rebelde. Mecânica do género "governo secreto"; texto e nomes nossos (nada do material do Secret Hitler, que tem licença não comercial).

- Jogadores: 5–10. Funciona com ou sem TV.

## Papéis
| Jogadores | Amotinados 🔴 | IA 🤖 | Tripulação 🔵 |
|---|---|---|---|
| 5–6 | 1 | 1 (sabe quem são os Amotinados) | o resto |
| 7–8 | 2 | 1 (não sabe) | o resto |
| 9–10 | 3 | 1 (não sabe) | o resto |
- Os Amotinados sabem quem são uns aos outros e quem é a IA.
- Carta: só texto + bolinha de cor; botões OK e ℹ️ (como no Dois Lados).

## Ronda
1. O **Comandante** escolhe o **Piloto**. Quem foi Comandante ou Piloto no último governo aprovado aparece bloqueado; **com 5 vivos ou menos só o Piloto** fica bloqueado.
2. **Votação** secreta Sim/Não, com caixinha ✅/❌. No fim os votos são revelados.
   - Mais Sim: o governo é aprovado.
   - Empate ou mais Não: o Comandante passa ao seguinte e o contador de falhas sobe 1.
   - 3 falhas: a carta do topo entra sem poder e o contador volta a 0.
3. **Sessão secreta** (🤫): o Comandante recebe 3 cartas e descarta 1; o Piloto recebe 2 e escolhe 1, que entra em jogo.
   - Baralho: 7 🔧 Reparação + 12 💥 Sabotagem (números próprios, decisão de 17/11). Quando acaba, volta a baralhar-se com os descartes.
4. Discussão livre (pode-se mentir).
5. O Comandante passa ao seguinte na ordem.

## Poderes (quando entra uma Sabotagem; quem os usa é o Comandante)
| Sabotagens | 5–6 | 7–8 | 9–10 |
|---|---|---|---|
| 1 | — | — | — |
| 2 | 🔍 | 🔍 | 🔍 |
| 3 | 👀 | 📢 | 📢 |
| 4 | 🚀 | 🚀 | 🚀 |
| 5 | 🚀 | 🚀 | 🚀 |
- 🔍 Investigar: vê em privado a equipa de um jogador.
- 👀 Espiar: vê as 3 cartas do topo.
- 📢 Escolher o próximo Comandante.
- 🚀 Ejetar: o jogador deixa de votar e de falar. Se for a IA, a Tripulação ganha.
- **Veto** (a partir de 4 Sabotagens): o Piloto propõe descartar as 2 cartas; se o Comandante aceitar, o contador de falhas sobe 1.

## Vitória
- 🔵 5 Reparações, ou ejetar a IA.
- 🔴 6 Sabotagens, ou a IA aprovada como Piloto com ≥4 Sabotagens em jogo.

## Fim
- TV: revela tudo + animação da nave + pontos. Telemóveis: Ganhaste/Perdeste + pontos.
- Equipa vencedora +1000; IA vencedora +500.

## Painel público (TV, ou separador "Painel" no telemóvel quando não há TV)
- Reparações 0–5, Sabotagens 0–6, contador de falhas, Comandante e Piloto atuais, ordem dos jogadores, último resultado de votação.

## Visual — "sala de controlo"
- **TV** (fundo azul-noite da app, traço rabiscado como os bonecos):
  - consola da nave vista de frente; **não aparecem humanos** (só os robôs);
  - **2 manómetros**: à esquerda Reparação 0–5 (azul), à direita Sabotagem 0–6 (vermelho). O ponteiro sobe uma marca por carta;
  - junto a cada marca do manómetro da Sabotagem fica o **ícone do poder** (🔍 👀 📢 🚀), conforme o n.º de jogadores;
  - **ao centro, uma bateria de pé** com 3 células = **contador de falhas** (substitui as alavancas). Cada falha acende 1 célula (coral); à 3.ª esvazia e entra a carta do topo;
  - em baixo, a **fila de postos da consola**, com os bonecos (todos robôs) por ordem; etiquetas "Comandante" (coral) e "Piloto" (creme); quem fica bloqueado aparece esbatido; ejetado = posto vazio, boneco esbatido;
  - votação revelada: "sim"/"não" por cima de cada boneco até à ronda seguinte;
  - fim: revela todos os papéis + animação da nave + pontos.
- **Telemóvel** (cores da app, código em baixo; sem TV o Painel mostra a consola):
  - **texto igual para todos** em cada fase + botão **"Identidade" (segurar 3 s)**: bolinha de cor + papel; aos Amotinados mostra os aliados e a IA; à IA de 5–6 mostra os Amotinados; ao largar, some;
  1. **Carta** (início): "Segura 3 s para veres quem és"; só avança quando todos os ligados viram a identidade (sem tempo; bots contam como vistos — 20/11);
  2. **Comandante escolhe o Piloto**: o Comandante vê a lista (bloqueados esbatidos) + Confirmar; os outros veem "A Rita está a escolher o Piloto";
  3. **Votação**: "Comandante: Rita · Piloto: Ana" + Sim / Não + "Votaram 4/6" (caixinhas ✅/❌);
  4. **Sessão secreta**: Comandante "Descarta 1 cartão" (3 cartões creme 🔧/💥); Piloto "Escolhe 1" (2 cartões); os outros "À espera do Comandante e do Piloto". Os cargos são públicos, por isso isto não denuncia ninguém;
  5. **Poder**: só o Comandante escolhe (lista + Confirmar); o resultado de 🔍/👀 aparece só a ele, dentro de um ecrã que se segura como a Identidade;
  6. **Veto**: Piloto "Propor veto"; Comandante "Aceitar / Recusar";
  7. **Discussão**: "Conversem, olhem para a TV" + Identidade;
  8. **Ejetado**: "Foste ejetado. Não votes nem fales.";
  9. **Fim**: "Ganhaste/Perdeste" + pontos + "Olha para a TV".
- Boa prática: Reparação e Sabotagem distinguem-se pelo **ícone** (🔧/💥) e pelo lado da consola, não só pela cor (daltonismo).
- Boa prática: ecrãs da sessão secreta e do poder têm **o mesmo tamanho e tempo mínimo** que o "À espera", para não se ler nada pela duração.

## Design novo (27/11, aprovado)
Maquetes: `prints-montra/proposta-revolucao-ponte.html` (TV no jogo) e `proposta-revolucao-final.html` (fim + telemóvel) (+ `.png`). Alternativas recusadas: `-circuito`, `-motor`.
- **TV — "Ponte da nave"**: em cima a **janela** da ponte (céu estrelado, planeta, caixilho metálico com rebites, pilar ao meio); em baixo o **tampo da consola** inclinado (metal) com faixa amarela/preta de perigo; por baixo, a fila dos robôs.
- **Manómetros metálicos** redondos (aro prateado com parafusos, mostrador escuro): Reparação azul 🔧 à esquerda, Sabotagem vermelha 💥 à direita, ícones dos poderes nas marcas; placa por baixo com ícone + nome. **Bateria de falhas** ao centro (3 células, acendem a coral).
- **Robôs em monitores** (ecrã verde-azulado com linhas de varrimento, nome no rebordo, pé). Orla **cinzenta** no jogo; na revelação a orla fica **azul 🔧 Tripulação / vermelha 💥 Amotinado / roxa 🤖 IA** + fita com o papel. Comandante (**dourado**, estrela) e Piloto (**prateado**, volante) em etiqueta por cima (09/12: laranja/ciano confundiam-se com as equipas); cargo no **canto de cima à esquerda** e votos "Sim/Não" no **canto de cima à direita** (ao centro o voto tapava o cargo; a meio da borda tapava o nome); a demo (`demo.tsx`) agora responde aos botões do telemóvel; ejetado = monitor esbatido.
- **Fim**: título na janela; se ganham os Amotinados a janela fica em **alarme vermelho** (rachas, luz de alarme); se ganha a Tripulação, janela calma com estrelas a passar. `PodioEscada` no tampo da consola; manómetros pequenos dos lados.
- **Telemóvel**: Identidade = **monitor grande** com o robô, orla/ecrã da cor da equipa, papel + objetivo, aliados por baixo. Votar = **2 botões de consola** redondos (Sim verde / Não coral) num painel metálico com faixa de perigo + LEDs "Votaram 4/6". Ecrãs vazios (à espera) = **vigia redonda** com estrelas, planeta e um **cometa** a passar (pedido do utilizador; parado com reduzir movimento).
- **Aplicado no código e aprovado pelo utilizador (27/11)**: `comuns.tsx` (`Ponte`, `Vigia`, `Manometro`/`Bateria` metálicos, `Medidores`, `Monitor`, `Postos` com orla da equipa no fim), `tv.tsx` (grelha janela/tampo/fila; fim com placa, `PodioEscada` no tampo e janela em alarme/calma), `telemovel.tsx` (Identidade em monitor grande + "Sua equipe" com bonecos, botões de consola + LEDs, vigia com cometa nos ecrãs de espera, `PodioEscada` no fim), `maquinas.css`, i18n (`rmAliadosTit`, `rmAprovas`; saíram `rmAliados`, `rmIaE`). `regras.ts` intacto. Capturas: `node prints-montra/prints-revolucao.mjs` (TV, montra com 10, telemóvel 360×640).
- Por ver: `#/demo-maquinas?fase=fim` não chega ao fim (fica em "comandante"; já era assim) — a montra mostra o fim bem.
