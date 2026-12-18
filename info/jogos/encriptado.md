# 🔐 Encriptado ✅ planeado
2 equipas com 4 palavras secretas; o Criptógrafo dá pistas para um código de 3 números; a outra equipa tenta intercetar.
Nomes genéricos (nada de "Decrypto" nem do aspeto visual dele).

- Jogadores: 4–16 (≥2 por equipa). Funciona com ou sem TV.

## Configuração (criador da sala)
| Opção | Padrão |
|---|---|
| Pistas | 90 s (60 · 90 · 120) |
| Responder | 60 s (45 · 60 · 90) |
| Equipas | Sorteio / à mão |
| Temas | Todos |

## Preparação
- Equipas ⚪ Brancos / ⚫ Pretos.
- 4 palavras secretas numeradas por equipa (do pacote; 🔄 1× por palavra antes de começar). Só a equipa as vê; não mudam.
- O Criptógrafo roda pela equipa a cada ronda.

## Ronda (como no Decrypto original, 18/12)
1. Os Criptógrafos veem "Afaste-se do grupo e esconda a tela" + Pronto; o tempo das pistas só começa quando os 2 carregam (ou ao fim de `T_AFASTAR` = 30 s). Só então recebem o código de 3 números diferentes entre 1 e 4 (`escrever`).
2. Escreve 3 pistas pela ordem do código (palavra da equipa por cima de cada caixinha, lápis no canto). A app bloqueia a própria palavra ou uma palavra que a contenha. Os outros veem o boneco do Criptógrafo + pontinhos em onda (sem palavras nem código).
3. Pistas dos ⚪ (ronda ≥2): **primeiro os ⚫ tentam roubar** (a equipa toda, Criptógrafo incluído; os ⚪ esperam), **depois os ⚪ descodificam** (sem o Criptógrafo). Cada passo tem o tempo `responder`. `roubo` no estado; `ativa(e, l)` diz quem joga agora.
   - Papéis (`papeisDe`, rodam a cada ronda, saltam desligados): **votante** (pistas + botões 1–4; só ele mexe e confirma) e **guarda** (descodificar: as 4 palavras grandes + histórico da equipa; roubar: histórico da outra equipa) com "Vá até X e decidam o código". Os outros: "Junte-se a X". Criptógrafo das pistas em jogo: "Fique longe do grupo. Não ajude!" (cara com fecho). Equipa de 2 a descodificar: só há votante, que vê palavras + pistas ("Ligue cada pista a uma palavra").
   - Ronda 1 (nada para roubar): as duas equipas descodificam as suas pistas ao mesmo tempo; depois revela-se ⚪ e logo a seguir ⚫.
4. Revelar: um erro no próprio código dá ❌ ficha de Erro; acertar no código dos outros dá 🎯 ficha de Interceção.
5. O mesmo para as pistas dos ⚫.
- (Histórico, substituído a 18/12 pela ordem do original) Ritmo em simultâneo (03/12, pedido: acabar com esperas): ronda ≥2 passa de ~5 min 46 s para ~3 min 46 s (tempos padrão); só se espera nas pistas. Código: `passoDe`/`alvoDe`/`respondentesDe` em `regras.ts`, `respostas: Record<Lado, Resposta>`; vista só leva `passos`/`respondentes`/`confirmados`/`precisa` por equipa; TV mostra 🕵️ + quem rouba na metade da outra equipa. Botões 1–4 acendem logo no toque (pendente local até a TV confirmar; recusado = volta ao fim de 2 s).
6. As pistas entram no histórico público (tabela por equipa, colunas 1–4).

## Vitória
- 2 🎯 ganha; 2 ❌ perde.
- Se acontecer às duas na mesma ronda (ou se chegarem ao limite de 8 rondas): conta 🎯 − ❌; se ainda houver empate, joga-se mais uma ronda.

## Pontos
- Equipa vencedora: +1000 a cada jogador.
- Cada 🎯: +200 a cada membro da equipa que intercetou.

## Ecrãs
- TV/Painel: históricos, fichas, tempo, Criptógrafo.
- Telemóvel: as palavras da equipa, os históricos, o ecrã de Criptógrafo e a resposta partilhada.

## Visual — "router da sala com post-its"
Ideia: a senha do Wi-Fi colada num post-it ao router. Escolhido a 16/11/2026.
- **TV** (fundo azul-noite da app, traço rabiscado como os bonecos):
  - 2 metades: ○ Brancos à esquerda, ● Pretos à direita;
  - em cada metade, um **router** (creme para os Brancos, quase preto para os Pretos) com **4 luzes numeradas 1–4** = as 4 colunas do histórico;
  - por baixo de cada luz, as pistas dessa palavra em **post-its amarelos** ligeiramente tortos, empilhados ronda a ronda;
  - fichas no topo de cada metade: 2 lugares 🎯 (alvo) + 2 lugares ❌ (Wi-Fi riscado, "sem sinal"); vazio = círculo tracejado, ganho = coral;
  - ao centro: ronda (ex. 3/8), tempo grande, fase ("pistas" / "a responder"), os 2 Criptógrafos (boneco + nome + equipa);
  - revelação: as luzes do código acendem pela ordem e cada pista cola-se na sua coluna;
  - código da party em baixo.
- **Telemóvel** (cores da app, código em baixo; sem TV o Painel mostra os 2 routers):
  - topo: as **4 palavras da equipa em post-its** numerados (sempre visíveis à equipa);
  - **Criptógrafo**: "o teu código" grande (ex. 3 · 1 · 4) + 3 campos (número → pista) + Enviar + ✅/❌ do outro Criptógrafo;
  - **resposta partilhada**: cada pista com botões 1–4; o escolhido fica coral; números já usados noutra linha ficam esbatidos; "Ana mudou" junto à linha alterada; Confirmar + "Confirmaram 1/2" com ✅/❌ por nome;
  - interceção: o mesmo ecrã, mas por cima o histórico da outra equipa em vez das palavras;
  - à espera: "Os Pretos estão a responder" + históricos.
- Boa prática: equipas distinguem-se por **símbolo ○/●** e lado do ecrã, não só pela cor; 🎯 e ❌ por ícone (daltonismo).
- Boa prática: botões 1–4 com ≥ 48 dp; números repetidos bloqueados na própria resposta.
- Boa prática: quando alguém muda a resposta partilhada, os "Confirmar" já dados apagam-se (evita fechar com uma resposta que a equipa não viu).
- Boa prática: post-its parados (só decoração inclinada, nada a mexer).

## Design novo (02/12, aprovado e aplicado — v2 "Campos de senha" Azuis × Laranjas)
Maquetes: `prints-montra/proposta-wifi-tv.html` (A routers grandes, B duas redes, **C escolhida**; comum em `proposta-wifi-comum.js`; gerar com `node prints-montra/proposta-wifi.mjs <nome>`). Capturas do demo: `node prints-montra/prints-wifi.mjs tv|tel [fases]`; estado antigo em `wifi-atual-tv.png`/`-tel.png`.
- **TV — "Campos de senha"**: ecrã partido ao meio, metade clara (○ Brancos) e metade escura (● Pretos), sem rótulos de equipa; em cima de cada metade o Criptógrafo num círculo + fichas (2 🎯 + 2 Wi-Fi riscado; vazio tracejado); 4 campos de senha numerados com "••••" que acendem a coral no código; pistas em etiquetas penduradas por baixo de cada campo (a nova com orla coral); ao centro ronda "3 / 8" num comprimido + relógio redondo; código revelado em letra desenhada coral.
- **v2 (02/12, após jogar: "muito confuso")**: pedido = menos coisas, equipas com cores mais claras, papel de cada um evidente. Maquete `prints-montra/proposta-wifi-final.html`: equipas **Azuis × Laranjas** (metade da TV com a cor; a que não joga fica esbatida); 🔑 no Criptógrafo; pistas em jogo numa caixa branca "? pista"; telemóvel com fundo da cor da equipa e o papel em letra grande ("🔑 Dá as pistas!", "🤔 Qual é o código?", "🕵️ Roubem o código!", "👀 Olhem para a TV" + próximo Criptógrafo). Respondido: o Criptógrafo roda a cada ronda (como no original). **Aprovada 02/12.**
- **Aplicado (02/12, sem commit)**: `comuns.tsx` reescrito (`Letra`, `Circulo` com ✓/🔑, `Fichas` 🎯/✖, `Campos` = 4 campos "••••" + pistas por baixo, `Relogio`, `proximoCripto`, `palavrasDe`; saíram `Router`, `Cripto`, `PlacarWifi`, `SIMBOLO`), `tv.tsx` (`Metade` por cor, a outra esbatida em responder/revelar; caixa branca "? pista" com quem responde; código desenhado + resultado; palavras = bonecos por metade com ✓; fim = `PodioEscada` + faixas com as palavras e fichas), `telemovel.tsx` (fundo da cor da equipa; `Papel` em letra grande: 🤫/🔑/✍️/🤔/🕵️/🤐/👀; histórico da outra equipa em miniatura ao intercetar; revelar mostra o próximo Criptógrafo; imagem "? ? ?" nos ecrãs de espera; sem TV, botões 📶 abrem os históricos), `wifi.css` reescrito. i18n: `swBrancos`/`swPretos` = Azuis/Laranjas (Blues/Oranges) + `swPapelPalavras`, `swPapelCripto`, `swSoVoce`, `swPapelEspera`, `swPapelRoubar`, `swPistasDe`, `swPapelAssista`, `swProximo`. `regras.ts` e `src/ui/tela.tsx` intactos. Lint 0, `npm test` verde, e2e tel/tv-scroll wifi 22/22. Capturas: `prints-montra/wifi-novo-tv.png`, `wifi-novo-tel.png`.
- **Fundo (pedido 02/12)**: o fundo do menu (mesma textura + luz ao centro) mas na cor da equipa: `--fundo-eq` em `.eq-b`/`.eq-p` (azul `#4a8cf5→#2f6fde→#2457b8`, laranja `#f9a64e→#f08a24→#d06c12`); TV em cada metade, telemóvel por `::before` fixo atrás do conteúdo (audiência fica com `var(--fundo)`). Textura mais visível (02/12, pedido no Sem Juízo): traço a 16 % e 3.5 px. Fundos mais escuros (02/12, aprovado): azul `#2c63c4→#1f4ea6→#173c85`, laranja `#d9832c→#b8650f→#8f4c08`.

## Sem emojis (11/12)
- Os emojis das notas acima já tinham saído antes: o jogo desenha tudo com `src/jogos/senha-wifi/icones.tsx` (traço preto grosso, cores chapadas). Os 🤖🎯❌🔄 que restavam eram só comentários (limpos; nos testes ficam).
- Vistos ✓ de texto trocados: `IcoVisto` (novo, cor do texto) no círculo do boneco (`Circulo` → `.wf-ok`) e nos botões de equipa; `IcoCerto` em "Confirmar", "à espera dos prontos" e "enviado" (`Papel.sub` aceita JSX).
- Escolha do utilizador: só limpar, sem redesenhar em autocolante.

## Conteúdo
- 500 palavras família, por temas.
