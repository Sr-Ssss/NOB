# Próxima sessão

## 18/12/2026 — Plateia desenha o boneco (FEITO; sem commit)
- Botão "Desenhar" para a plateia: no lobby (no lugar do Pronto) e em jogo/tutorial preso ao canto de baixo; some em votações (fases `votar`/`escolher`/`investir`/`nota`/`juri` e votação de jogos) e fecha a tela guardando o rascunho. `src/ui/desenharPlateia.tsx`.
- Ação `desenho` (`src/core/sala.ts`). O desenho ganha avatar ≥ 18 (`N_AVATARES + k`) e liberta o boneco de antes; todo `<Avatar>`/`Boneco18` mostra o desenho pelo registo de `src/core/desenhoPlateia.ts` (preenchido em `vistaSala` e na vista recebida). Máx. 8 KB. Tela com balde, borracha e "Limpar" (apaga tudo); o boneco pinta o desenho num canvas (papel branco → transparente) e mostra-o dentro da forma do autocolante (máscara), por isso baldes e borracha aparecem.
- Visual: autocolante como no Duelo (envolvente branca + sombra de cartão; `envolvente` passou para `src/ui/tracos.ts`), `src/ui/desenhoBoneco.tsx`. Balança no lobby como o boneco; não pisca.
- (2.ª volta) Desenho **obrigatório**: sem desenho a tela abre sozinha e não fecha até "Usar"; não há "Voltar ao boneco"; no lobby, tocar no meu boneco abre a tela. Sair da plateia (desmarcar) → `escolher: true` → ecrã de entrada (`EscolherBoneco`) para boneco e nome; o "entrar" limpa-o (bots não escolhem; com jogo a decorrer espera pelo fim). Testes em `src/core/plateia.test.ts`.
- Não testado no browser (precisa de 2 clientes).

## 17/12/2026 — Tutoriais, menu de jogos para todos (FEITO; sem commit)
- Leitor de tutoriais (`src/tutorial/Tutorial.tsx`, `ToquesTutorial`): como as histórias do Instagram — terço esquerdo recua, direito avança, meio: segurar pausa enquanto segura, toque curto liga/desliga pausa. Botões redondos saíram do leitor (`NavTutorial` continua no comando do líder com tutorial na TV, `src/ui/abertura.tsx`).
- Rei e o Dragão, cena 10 (troca de sala): distância `--d` agora medida no ecrã (a conta falhava com o ecrã deitado: bonecos paravam entre as salas).
- Menu de jogos (`src/jogar/MenuJogos.tsx`): não-líderes têm botão "Jogos" no lobby → mesma lista, popup com tutorial e info, sem modos/opções/"Jogar" ("Quem escolhe o jogo é o líder."). Info completa (`CorpoInfo`, `src/ui/infoJogo.tsx`; `infoDe` em `src/ui/ComoJogar.tsx`) embutida no popup do jogo, por baixo. Cartões: tempo no canto sup. esquerdo, jogadores no direito.
- Lobby: tirado o texto "Party fechada: ninguém novo entra…" (fica o cadeado com o título).
- Não testado no browser: a vista de um não-líder (precisa de 2 clientes).

## 16/12/2026 — Balde sem fugas + tipos de jogo (FEITO; sem commit)
- Balde: `encher` (`src/ui/tracos.ts`) ganhou `fecho`: enche só a zona a >fecho px dos traços e cresce de volta; brecha minúscula no contorno já não pinta a tela toda. Em `tela.tsx` fecho = 3×k (~6 unidades). Testes em `tracos.test.ts`.
- Tipos de jogo (6, gerais; 1–3 por jogo): Desenhar, Escrever, Falar, Blefe, Estratégia, Equipes (`tipos` no `CATALOGO`, `nomeTipo` em `src/core/jogos.ts`). Chips no popup do jogo (telemóvel) e no destaque da TV; tipo principal (`.tipo-tel`) nos cartões da lista do telemóvel.
- Borracha no lugar do lixo (`Tela`): traço `e: 1` (2× a grossura escolhida) que repõe o papel (planta com grelha incluída) por dentro do risco; tocar numa cor volta ao lápis. Validado em `limparTracos`.
- Lupa do desenho existe desde 03/12 (já no Pages): último botão da fila de ferramentas; agora **começa ligada** (só fica desligada se a pessoa a desligar: `nob:lupa=0`).

## 15/12/2026 — Burocracia, sons e voz (FEITO; sem commit)
- Privacidade (`app/public/privacidade.html`): Pixabay acrescentada (PT + EN), GIPHY também no Sem Juízo, data 15/12. **Faltam os campos do utilizador**: nome do responsável e e-mail de contacto.
- "Senha do Wi-Fi" → **"Senha da Net"** / "Net Password" (só os nomes visíveis: `core/i18n.ts`, `core/jogos.ts`, `senha-wifi/info.tsx`, `swOpcoesNome`). Id interno `wifi` e pastas ficam.
- Créditos e licenças: Definições → `#/creditos` (fontes OFL, GIPHY, Pixabay, sons e voz próprios), em `src/ui/PaginaSons.tsx`.
- Sons: `src/ui/sons.ts` (Web Audio, obra própria). Já tocam: toque/voltar/interruptor em todos os botões (`sonsNosBotoes` no `App`; `data-som="nenhum"` cala um botão), contagem e fim do tempo (`Temporizador`), vitória (`PodioEscada`), dados/golpe do Duelo. **Por ligar** (só no catálogo): enviado, entrou alguém, revelação, pontos, não deu.
- Página `#/sons` (Definições → "Ouvir sons e escolher voz"): cada som com nome e onde toca; lista de vozes do aparelho (melhor primeiro, toque = ouve e escolhe, guarda em `nob.voz.<lang>`). Voz comum `src/ui/voz.ts`, usada pelo Pirata.
- Feito com o utilizador: privacidade com nome e contacto; tabela `keepalive` criada; DPA da Supabase já incluído nos termos; GIPHY sem chave de produção grátis (fica a beta). Commit 7e4cb80 + push. Anúncios: ainda não há AdMob no código; UMP + não personalizados entram quando entrarem anúncios.
- Voz no APK: plugin `@capacitor-community/text-to-speech@8` (MIT) instalado e ligado em `src/ui/voz.ts` (`prepararVozes`, voz pelo `indice`; o manifesto do plugin já traz o `queries` TTS_SERVICE). Falta: `npx cap sync android` no próximo APK e ouvir num telemóvel.
- **Sons sem atraso (FEITO 15/12, tarde; commit + push):** `src/ui/sons.ts` cria o `AudioContext` (`latencyHint: 'interactive'`) e desbloqueia-o (resume + buffer mudo) em todos os gestos (`pointerdown/pointerup/touchend/click/keydown`: no telemóvel o `pointerdown` de um dedo não conta como gesto para o áudio, por isso o 1.º som ficava à espera); `visibilitychange` volta a pedir o resume; ataque das notas 2 ms. Browser: `running` logo após o 1.º toque (base 11 ms, saída 48 ms no PC). `estadoAudio()` para diagnóstico. **Falta ouvir no telemóvel.**
- **Voz dos tutoriais (FEITO 15/12; commit + push):** utilizador escolheu **Santa** (pm_santa) "por enquanto" (Alex/Dora ficam de fora). 106 frases `voz` pt-BR únicas → `app/public/voz-tutorial/santa/<idVoz>.mp3` (MP3 48 kbps mono, pontas cortadas, normalizado). `src/tutorial/vozTutorial.ts` (`idVoz` = FNV-1a do texto, `falarPasso`/`pausarVoz`/`pararVoz`); `Tutorial` com prop `falar`: lê ao entrar no passo, pausa com o tutorial; só pt (EN calado). Quem fala: a TV; sem TV só o celular do líder (`abertura.tsx`); popup do menu (`MenuJogos`). Respeita Definições → Som. Amostras (`app/public/amostras-voz/` e secção na `#/sons`) removidas; créditos com Kokoro "Santa".
  - **Frases compridas encurtadas (FEITO 15/12, pedido do utilizador; commit + push):** as 5 que passavam dos 7 s (Duelo: dados e batalha; Ragerob: lugar do robô; Sem Juízo: objeções e quem ganha) têm `voz` curta (PT e EN) e foram regravadas (4,4–5,8 s); pormenores cortados da voz: fogo do Dragãozinho, gema do dado que sobra, comprar dados com gemas, quem cai com mais escudos, ataque de longe, moedas exatas do Ragerob, 10 s extra da objeção recusada, pontos do Sem Juízo. Todas as 106 cabem agora no passo. Regra: `voz` com ≤ ~15 palavras.
  - **Frase `voz` mudada ou nova = gerar outra vez**: o teste `src/tutorial/vozTutorial.test.ts` falha se faltar um áudio. Script: `info/voz-tutorial/gerar.mjs` — numa pasta temporária fora do projeto: `npm i kokoro-js espeak-ng @breezystack/lamejs`, descarregar `https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/pm_santa.bin` para `node_modules/kokoro-js/voices/`, copiar o script e `node gerar.mjs <raiz do projeto>` (só gera os que faltam; apagar os mp3 velhos à mão).
- **5 sons ligados (FEITO 15/12; commit + push):** hooks em `src/ui/sons.ts` (`useSomAoMostrar`, `useSomAoSubir`, `useSomFase`). Enviado = ao aparecer o `BotaoMudar` (`src/ui/mudar.tsx`; votos sem esse botão não tocam). Entrou alguém = TV fora do jogo (`src/tv/Tv.tsx`) e lobby do celular só sem TV (`Jogar.tsx`). Revelação/Pontos = TV quando a fase do jogo passa a `revelar`/`resultado` / `placar`. Não deu = `Aviso` de expulso/party fechada (`membros.tsx`) e título recusado na Mona Lixa. Falta ouvir no telemóvel/TV.
- Sons ainda com 0,5–1 s de atraso no telemóvel (15/12, sem commit): não é silêncio no início (os sons são Web Audio, sem ficheiros); causa provável = a saída de áudio do Android adormece depois de uns segundos calada. `src/ui/sons.ts` → `manterAcordado`: sinal constante inaudível (1e-4) enquanto a app está à vista, para ao esconder. **Falta ouvir num telemóvel** (se continuar: ver se são auscultadores Bluetooth, que têm atraso próprio).
  - Lobby (15/12, sem commit): botão da coroa do líder = menu `MenuCoroa` (`src/ui/membros.tsx`) com "Passar a coroa" e "Tornar TV", cada um abre a lista dos jogadores; tocar num jogador agora só dá Expulsar. "+" do robô reduzido a 16 px (a regra `.fila-bonecos .escolha-boneco svg` punha-o a 40).
  - TV automática (15/12, commits 483d0f4 + seguinte): `src/core/aparelhoTv.ts` → ao abrir no ecrã inicial, numa TV vai para `#/tv` (1× por sessão). Browser: user agent de Smart TV (testado com Tizen no dev) e, se não disser, sinais (`ehTvPorSinais`): Android sem toque, ou sem ponteiro nem toque. Falha só num browser com cursor de rato que finja ser PC. App: plugin `Aparelho` (`AparelhoPlugin.kt`, UiModeManager/leanback/Fire TV) + manifesto com LEANBACK_LAUNCHER, banner `@drawable/splash`, touchscreen/leanback não obrigatórios. **Android não compilado**: ver no próximo APK (e se o banner fica bem no ecrã da Android TV).
  - Continuava ~1 s (15/12). Agora, na app Android, os sons tocam pelo plugin nativo `Sons` (`android/app/src/main/java/app/nob/party/SonsPlugin.kt`, AudioTrack estático de baixa latência; registado em `MainActivity.java`): o JS gera cada som com OfflineAudioContext à taxa nativa e manda-o em PCM no arranque (`prepararNativo` em `src/ui/sons.ts`). Browser/iPhone continuam com Web Audio. **Não compilado** (Gradle sem loopback na sessão): compilar no próximo APK e ouvir no telemóvel.
  - Atraso ainda presente (15/12, noite, sem commit). **Causa principal: o telemóvel ainda não tem nenhuma das correções.** O web vai dentro do APK (`capacitor.config.json` sem `server.url`) e o último APK local é de 18/11 (`android/app/build/outputs/apk/debug`). O `SonsPlugin` nunca tinha sido compilado. Gradle: precisa de `JAVA_HOME="C:/Program Files/Android/Android Studio/jbr"`; mesmo assim, dentro da sandbox da sessão falha ("Unable to establish loopback connection"), por isso compilar fora dela. Acrescentado ao `SonsPlugin.kt` o `acordar()`: faixa de silêncio de 100 ms em loop (mesmos atributos de baixa latência), ligada em `load`/`handleOnResume` e em pausa no `handleOnPause`. Assim a saída nativa não entra em espera (~3 s calada → o som seguinte esperava que ela reabrisse). O som já dispara no `pointerdown` (`sonsNosBotoes`). **Falta: novo APK e ouvir no telemóvel.**
  - 16/12: o utilizador já não faz APK, testa só no browser do telemóvel. Atraso de ~0,5 s em todos os toques, sem Bluetooth. Na página `#/sons`, os botões tocavam no `onClick`, que só chega quando o dedo levanta. Passaram a `onPointerDown`, como os outros botões (`sonsNosBotoes`). O utilizador confirmou: **quase instantâneo**. Sem commit.
- **FEITO (15/12, commit 1350f42 + push): tutorial da app** no "Como jogar" — 9 slides aprovados (criar/entrar/robôs/Pronto/escolher jogo, Tenho TV / Sem TV, Tornar TV), voz Santa gerada. Detalhe em `info/tutoriais.md` ("Estado"). Ficheiros: `src/tutorial/app/`, `src/ui/ComoJogar.tsx`, rota em `src/main.tsx`, teste/`gerar.mjs` a ler também o tutorial da app.

## 11/12/2026 — Símbolos de texto (◀ ▶ ↩ ❚❚ 🗑) trocados por SVG (FEITO, prints aprovados; sem commit)
- `iconesMenu.tsx`: `SvgTri`, `SvgPausa`, `SvgVoltar`; `icones.tsx`: `lixo`; Se Vira! `icones.tsx`: `recuar`/`avancar`. i18n: `anterior`/`seguinte` novos; `tnProximo`/`imAnterior`/`imSeguinte` sem símbolo. Comentários limpos. Prints: `prints-montra/prints-simbolos.mjs` → `todos/simb_comparar.png`. Textos das cenas dos tutoriais também em EN (`tx`, ver `info/tutoriais.md`).

## 11/12/2026 — e2e atualizados, tutoriais em EN + pré-carga, Pexels ligado (FEITO; sem commit)
- e2e (só seletores/textos, a app não mudou): o líder abre o menu de pausa antes de "Acabar partida" (`lobby`, `modos`); botões dos modos por role (`Aleatório`, `Torneio`, `Sortear`, `Começar torneio`); depois de acabar, o 2.º jogador volta a ter "Pronto"; "Como jogar" está no rodapé do início; balão `.pensando` testado na TV do 50/50 (o voto das Máquinas mostra "Votaram n/m"); desempate do juiz do Sem Juízo = `.sj-acoes-cima`; "TV ligada" é só um ícone com aria-label (`getByLabel`). "Tornar TV" ainda falha às vezes (a passagem à TV, problema já conhecido). Novo `e2e/tutorial.spec.ts` (pré-carga + EN).
- **Ecrãs que transbordavam: corrigidos (15/12, sem commit).** Pódio comum no telemóvel (`src/ui/podio.tsx` + `estilo.css`): com mais de 5 abaixo do 3.º, a lista passa a 2 colunas (`.podio-resto.muitos`, nomes com reticências); resolve 5050 `n=16` fim/placar e Rei fim sem TV. TV das Ideias a investir (`comuns.tsx` + `ideias.css`): colunas com `--por-linha` (até 6 numa fila, até 16 em duas), largura `min(16cqw, 92cqw/n − 1,8cqw)`; o palco encolhe 0,944. `tel-scroll` + `tv-scroll` de 5050/Rei/Ideias: 94/94 verdes.
- Tutoriais EN: cada passo tem `en: { frase, voz }` (em `src/jogos/*/tutorial.tsx`); `Tutorial.tsx` escolhe pelo idioma da app (`textoPasso`, `idiomaAtual()` em `src/core/i18n.ts`). Textos PT iguais. Falta (fora deste pedido): textos dentro das cenas e os aria-label de ◀ ❚❚ ▶ (`NavTutorial`) ainda só em PT.
- Pré-carga: medido no dev (CPU 6× mais lento) o 1.º slide aparece em <0,2 s; o atraso vinha da passagem barra 5 s → tutorial, que só chega quando o anfitrião muda a fase e a manda pela rede. Agora `src/ui/abertura.tsx` monta o tutorial escondido (`.abertura-tut.pre`) durante a barra e mostra o 1.º slide logo que a barra acaba no relógio local, sem voltar a montar. Demo: `#/demo-abertura?jogo=wifi&ecra=tel&barra=1`. Falta ver num telemóvel a sério.
- **Pixabay no lugar da Pexels (15/12, sem commit):** a Pexels continua com as chaves novas suspensas. `src/jogos/se-vira/imagens.ts` → fonte `pixabay` (`VITE_PIXABAY_KEY`, só fotos, `safesearch`, `webformatURL` dura 24 h) a alternar com a GIPHY; `creditoDe(url)` põe "Imagem: Pixabay" / "Powered by GIPHY" no canto (Se Vira e provas do Sem Juízo); `urlProvaOk` aceita `pixabay.com`. Chave da Pixabay ligada no `.env` (dev e APK usam-na). O secret `PIXABAY_KEY` ainda não foi criado: o site do Pages fica só com a GIPHY até lá. Para ligar no site: criar o secret no GitHub (Settings → Secrets and variables → Actions → New repository secret) e fazer push. Teste: `src/jogos/se-vira/imagens.test.ts`; visto na demo `#/demo-sevira?fase=apresentar&slide=N&ecra=tv` (fotos das duas fontes carregam).
- **Pexels — passos para o utilizador** (só se voltar a dar chaves) (o código lê `VITE_PEXELS_KEY` em `src/jogos/se-vira/imagens.ts`; sem chave usa só a GIPHY). Em 16/11 a Pexels tinha a emissão de chaves suspensa: ver se já reabriu.
  1. Entrar em https://www.pexels.com/api/ → "Your API Key" (conta grátis) → preencher o pedido (uso: jogo de festa, sem fins comerciais) → copiar a chave.
  2. No `.env` (raiz do projeto, não vai para o git) acrescentar a linha `VITE_PEXELS_KEY=<a chave>`; reiniciar o `npm run dev`.
  3. GitHub → repositório → Settings → Secrets and variables → Actions → "New repository secret": nome `PEXELS_KEY`, valor = a chave. O `.github/workflows/pages.yml` já passa `VITE_PEXELS_KEY: ${{ secrets.PEXELS_KEY }}`; o próximo push para `main` publica com fotos da Pexels.
  4. APK: o build local lê o `.env`, por isso o passo 2 chega.

## 11/12/2026 — VS nos tutoriais, menos texto, "Jogadores" na pausa, tempo infinito (FEITO; commit 71bd42d + push)
- Tutoriais: "X contra X" → "X vs X" nas frases; a cena 1 de Pirata, Rei, Revolução e Wi-Fi usa o VS grande amarelo do Sem Juízo (`.<prefixo>-c1 .<prefixo>-vs` + keyframe `<prefixo>-vs-surge`). A `voz` continua a dizer "contra".
- Menos texto (frases; a voz manteve o detalhe): Senha do Wi-Fi, Revolução das Máquinas, Sem Juízo.
- "👥 Jogadores" do líder saiu do topo: agora é um botão no menu de pausa (`AcabarPartida`) e no véu de pausa (`VeuPausa`), em `src/ui/acabarPartida.tsx` → `MenuJogadores`. Dados via `CtxGerir` (`src/ui/membros.tsx`, posto em `EcraJogador` de `src/jogar/Jogar.tsx`); `PainelJogadores` = expulsar + recarregar bots.
- Tempo infinito: opção "∞" nas listas de tempo das definições (valor `SEM_FIM_S` = 1e12 s, `src/core/jogo.ts`; rótulo `rotuloTempo`), sem mexer nas regras: o relógio fica tão longe que nunca acaba e a fase fecha quando todos acabam. Tem ∞: 50/50 escrever/votar, Pensa-Dores escrever/votar, Mona desenhar/inventar, Ideias inventar, Wi-Fi pistas/responder, discussão do Pirata e da Revolução. Sem ∞ (tempo de falar/apresentar): Ideias pitch, Se Vira tempo, Rei tempo; Duelo, Sem Juízo e Ragerob não têm opção de tempo. Relógios mostram ∞ (`Temporizador`, balança do 50/50); `useEnviarNoFim` e o envio automático do exército do Duelo não correm. Teste: `src/core/sala-semtempo.test.ts`.
- e2e: botão de bot agora `role=button[name="Adicionar um bot"]`. Ainda falham (texto antigo, não destas mudanças): `lobby.spec.ts` "criar party…" (popup) e `modos.spec.ts` ("🎲 Aleatório · 🏆 Torneio").

## 09/12/2026 — "Voltar e mudar" em todos os jogos + pausa do líder (FEITO; sem commit)
- Regra (pedido das crianças): enquanto falta alguém e há tempo, quem já enviou pode mudar; tempo a acabar (ou todos enviaram) = passa de vez. Botão comum `src/ui/mudar.tsx` (`BotaoMudar`, some em pausa e nos últimos 3,5 s por causa do envio automático do fim). O rascunho fica guardado depois de enviar (`useSoRascunho` já não depende de "enviado").
- Envios (tirar e voltar ao ecrã de edição; a fase espera): Mona `ml_desfazer` (desenho/falso), 50/50 `desfazer`, Ideias `im_desfazer` (problema/invenção/confirmação das notas, notas em rascunho), Se Vira `sv_desfazer`, Wi-Fi `voltar` (Pronto e pistas do Criptógrafo), Duelo `dr_voltar` (exército, desenhos, "Fico assim" dos dados).
- Votos/escolhas (tocar noutra substitui): Mona escolher, Pirata votação (`prVotoFixo` reescrito), Sem Juízo júri, Revolução Sim/Não, Se Vira nota, Pensa-Dores (rever as 3 respostas e os 3 votos).
- Já dava antes: 50/50 voto, Ragerob (montar/instalar), Rei votação de líder.
- **Rei e o Dragão** (feito): Apostador/Arqueiro mudam a escolha enquanto o outro não escolheu (`rd_apostar`/`rd_apontar` só recusam a mesma escolha; `telemovel.tsx` mostra "Voltar e mudar" na espera). Testes 18/18; visto no browser: `#/demo-rei?fase=apostado&ecra=tel&eu=j7&arq=1` (`arq=1` põe um Arqueiro na demo).
- Pausa do líder: no menu do ⏹ ("Pausar jogo"/"Continuar" + "Acabar partida"), `src/ui/acabarPartida.tsx`; véu `VeuPausa` no telemóvel (Jogar.tsx) e na TV (Tv.tsx). Sala: ação `pausar`, `pausaLider {em, meu}` (`src/core/sala.ts`, `pausarLider`); nada tira a pausa até "Continuar"; fases sem relógio continuam sem relógio; Ragerob para a física do combate. Testes: `src/core/sala-pausa.test.ts`. Demo: `#/demo-mona?fase=escolher&ecra=tel&eu=j1&pausa=1`.

## 10/12/2026 — Emojis que ainda restam na app (PRÓXIMO PASSO)
- Revisões de ecrãs dos jogos 1–10 acabadas, mas ainda há emojis (contagem por `\p{Extended_Pictographic}` em src, sem testes; parte são comentários ou setas ◀▶ de texto):
  - **Se Vira!**: FEITO e aprovado 11/12 (commit + push) — ícones autocolante em `src/jogos/se-vira/icones.tsx` (traço/cores do tutorial + borda branca e sombra), reações agora por nome (`riso/palmas/uau/zzz`), reservas por nome (`Visual.desenho`). Detalhe em `info/jogos/apresentacao-surpresa.md` → "Sem emojis (10/12)".
  - **50/50**: FEITO e aprovado 11/12 (commit + push) — ícones autocolante em `src/jogos/5050/icones.tsx` (lápis, trocar, feito, trevo, alvo, todos, relógio, balança). Detalhe em `info/jogos/meio-a-meio.md` → "Sem emojis (11/12)". O visto verde nos bonecos (`Feito` em `src/ui/comuns.tsx`) é da app comum.
  - **Duelo de Rabiscos**: FEITO e aprovado 11/12 (commit + push) — ícones autocolante em `src/jogos/duelo-rabiscos/icones.tsx`; mago só com avatar + chapéu (`artes/magos.tsx`); tábua da batalha sem nomes, moldura na cor do dono, bichos maiores. Seguinte: design do telemóvel do Duelo (sessão própria). Detalhe em `info/jogos/guerra-de-desenhos.md` → "Sem emojis (11/12)".
  - **Senha do Wi-Fi**: FEITO 11/12 (commit + push) — eram só comentários (já tinha `icones.tsx`); vistos ✓ de texto passaram a `IcoVisto`/`IcoCerto`. Detalhe em `info/jogos/encriptado.md` → "Sem emojis (11/12)".
  - Restos pequenos: Mona, Pirata e Rei FEITOS 11/12 (commit + push) — Mona com `src/jogos/mona-lixa/icones.tsx` (museu, feito, paleta; estilo galeria: tinta escura, latão/ouro; print `prints-montra/mona-icones.png`), Pirata e Rei eram só comentários (a regex da voz em `pirata/tv.tsx` fica). Ideias e Máquinas FEITAS 11/12 (commit + push) — Ideias com `src/jogos/ideias-mirabolantes/icones.tsx` (`feito` = carimbo verde com visto; print `prints-montra/ideias-icones.png`), Máquinas eram só comentários. Sem Juízo: FEITO 11/12 — a prova sem imagem mostra o ícone câmara/globo (`comuns.tsx` → `Reserva`); o campo `emoji` (🖼🌐❓ em `regras.ts`/`conteudo.ts`) ficou nos dados mas já não aparece.
  - **App comum**: FEITO e aprovado 11/12 (estilo A autocolante; commit + push) — `src/ui/icones.tsx` (`Icone({n})`: cadeado/aberto, coroa, pessoas, tv, dado, taça, recarregar, expulsar, pausa, parar, avançar, engrenagem, relógio, aviso, olhos, alvo, ouro/prata/bronze, feito). Emojis tirados das chaves i18n (bots, mb*, lb*, mj/tn*, sa*, rdInfo, ajuda*) e o ícone vai no componente: `jogar/{Jogar,MenuJogos}.tsx`, `tv/Tv.tsx`, `ui/{membros,modos,saidas,comuns,ecraunico,abertura,acabarPartida}.tsx`. `Feito` (bonecos) = visto autocolante. Prints: `prints-montra/prints-comum-icones.mjs [prefixo] [porta]`. Montra (só dev) FEITA 11/12: 👥 → `Icone pessoas`, 🔍 → lupa SVG (print `prints-montra/montra-barra.png`). Pódio do fim do torneio 11/12: agora é o `PodioEscada` comum (escadinha 2º·1º·3º com lugar e pontos no degrau, resto em lista com o lugar); entre jogos fica a lista. **Regra nova: medalha ouro/prata/bronze ao peito do boneco no pódio de todos os jogos** (`PodioEscada` em `src/ui/podio.tsx`, CSS `.podio-medalha` em `estilo.css`). Prints `prints-montra/torneio-podio.png`, `prints-montra/podio-medalha-5050.png`. Ficam só setas de texto ◀▶↩↶ e ❚❚ (não são emojis) e o 🗑 do apagar em `ui/tela.tsx`.
- Próxima sessão: um jogo de cada vez (ou a app comum), ícones SVG no estilo do jogo como no Sem Juízo (`src/jogos/semjuizo/icones.tsx`), prints antes/depois para aprovar.

## 10/12/2026 — Revisão dos ecrãs do Sem Juízo (FEITO, aprovado; commit + push)
- Sem emojis (ícones SVG em `src/jogos/semjuizo/icones.tsx`), fim = folha "Sentença" com lacre (TV e telemóvel), desempate do juiz com bonecos + nomes + total por lado, roupa por papel (juiz peruca, acusador gravata, réu gorro às riscas). Detalhe em `info/jogos/sem-juizo.md` → "Revisão dos ecrãs (10/12)".
- Ficheiros: `src/jogos/semjuizo/{comuns,telemovel,tv,desenhos,galeria,definicoes,icones}.tsx`, `semjuizo.css`; i18n só chaves sj* (sjSorte, sjPapel*, sjAprovar/Trocar/Escrever, + sjUmVoto/sjNVotos/sjSentenca); `prints-montra/prints-juizo.mjs`. Testes 24 verdes, eslint 0.

## 10/12/2026 — Revisão dos ecrãs do Ragerob (FEITO, aprovado; commit ff1bd85 + push)
- Estádio à noite com holofotes a balançar, arena de aço escura, cartas de metal, sem emojis (ícones em `src/jogos/ragerob/icones.tsx`). Detalhe em `info/jogos/rinha-de-robos.md` → "Revisão dos ecrãs (09–10/12)".
- 2.ª volta (10/12, aprovada): pernas de pistões; círculo de luz debaixo de cada robô (apaga no KO); portão de cima/baixo com nervuras e faixa em dentes fora do combate (sem holofotes); no combate o fundo é só a arena vista de cima (chão de betão com linha amarela, sem holofotes) com parede de vidro quadriculada; portão anima a fechar/abrir; robô de montar/instalar num quadrado de blueprint. Resultado/fim do telemóvel numa placa escura; botões de metal com relevo e pontas amarelo/preto. Testes 28 verdes, eslint 0, tsc sem erros no ragerob.
- Ficheiros: `src/jogos/ragerob/{comuns,telemovel,tv,desenho,icones,arenaCanvas}.tsx`, `pecas.ts`, `ragerob.css`; i18n só chaves rr* (tv.tsx e i18n têm linhas de outras sessões: no commit, só as desta).

## 09/12/2026 — Revisão dos ecrãs do Rei e o Dragão (FEITO, aprovado e commitado 09/12)
- Tudo aprovado pelo utilizador; detalhe em `info/jogos/dois-lados.md` → "Revisão 04–09/12". `npx vitest run src/jogos/rei-dragao` 18/18, eslint e tsc a 0.
- Ficheiros: `src/jogos/rei-dragao/{comuns,telemovel,tv,selo,simbolos,definicoes}.tsx`, `src/i18n/{pt-BR,en}.json` (só chaves rd*/ajudaRei; outras sessões também mexem nestes), `rei.css`; `package.json`/`package-lock.json` (+ `@fontsource/uncial-antiqua`).
- Prints: `node prints-montra/prints-rei-troca.mjs [nome] [n] [fase]` (TV), `node prints-montra/prints-rei-tel.mjs so-tel` (telemóvel), selos: 1.ª linha de `prints-montra/prints-rei-brasoes.mjs`. Maquetes: `prints-montra/proposta-rei-{tel,botoes,neutro}.html`.
- Sem emojis (09/12): `simbolos.tsx` (`SIMBOLO` dos 18 papéis, `SimboloPapel`, `Icone`: info/aviso/voto/relogio/lua/carta); textos rd*/ajudaRei sem emojis em `src/i18n/{pt-BR,en}.json`. Testes rei+core 144 verdes.

## 04/12/2026 — Revisão dos ecrãs da Revolução das Máquinas (FEITO e aprovado; commit 04/12)
- Feito (aprovado): cartas = chips (azul/vermelho, pinos dourados); identidade = holograma projetado (`.rm-holo`); medidor = Núcleo de energia (anel de segmentos + número, `Manometro` em `comuns.tsx`, 30cqh na TV); TV com detalhes discretos (juntas, rebites, LEDs `.rm-led`).
- Fundo do telemóvel (`Nave` em `telemovel.tsx`): braço do robô em baixo + pulso a projetar um holograma azul (#5ab8ff; vermelho em alarme) onde fica o conteúdo. Utilizador: "ficou melhor".
- Feito 04/12 (aprovado): 1) tudo no holograma em estilo holograma (bloco no fim de `maquinas.css`, cor `--h`, classe `alarme` no `.pag`); 2) sem emojis: ícones SVG em `icones.tsx` (`Icone`), `iconeNarra(v)` dá o ícone da narração; 3) cartas **Update**/**Vírus**, papel **Hacker** (escolha do utilizador; chaves i18n iguais, pt-BR e en); 4) `Vigia` → `NaveHolo` (nave em traço a flutuar); 5) fundo só hexágonos (mais visíveis).
- TV nova (04/12, aprovada): `ponte.tsx` em **camadas separadas** (assets, para animar um a um depois — ideia do utilizador: entrarem uma a uma "como a arrumar um teatro"; fazer igual nos outros jogos): `Espaco` → `Vidro` (só vidro, sem teto; dobras finas dos cantos da mesa aos cantos de cima + uma no topo) → `Parede` → `Mesa` (tampo em perspetiva + `Tela` de hexágonos + frente) → `Cockpit` (núcleos e encaixe projetados por cima da mesa, com um oval de luz por trás de cada peça, a cobri-la toda; sem círculo nem perspetiva; peças grandes, sobem um pouco para o vidro; enquanto Comandante/Piloto escolhem (comandante, veto, piloto) o encaixe fica vazio e sem "Última carta"). Igual em todas as fases: canópia de caça com um vidro só (sem divisões; o utilizador não quis as barras nem os outros 2 tipos); mesa de metal em perspetiva (CSS rotateX em `.rm-mesa`) com o ecrã holográfico embutido com hexágonos azuis/vermelhos na proporção Updates/Vírus, espalhados (`parteVermelha`; empate meio a meio; no fim só a cor de quem ganhou) com núcleo Update, encaixe com o chip da última carta (`v.entrou`) e "Governos rejeitados" (3 luzes) por cima, núcleo Vírus; parede com dutos e grelhas; robôs: Comandante e Piloto sem texto — monitor e moldura mudam de cor (laranja + estrela / ciano + volante) e quem está a escolher em destaque (`quemJoga`, luz amarela + "…"). Fim: placa + botões e pódio (sem a lista do resto) na janela. Prints: `node prints-montra/prints-maquinas-tv.mjs` (TV de cada fase da montra, sem repetidos).
- Prints só do telemóvel (12 fases pela demo): `node prints-montra/prints-maquinas-tel.mjs [nome]` → `prints-montra/todos/maquinas_tel_<nome>.png`.
- Ferramentas: `node prints-montra/prints-maquinas.mjs` (37 fases), `node prints-montra/medir-maquinas.mjs` (vigia/cartas por fase); exemplos em `prints-montra/exemplos-*.html` (apagar no fim). Enviar prints com SendUserFile sem os abrir.
- No fim: `npx vitest run src/jogos/revolucao-maquinas`, `npx eslint src/jogos/revolucao-maquinas`, atualizar `info/jogos/motim-em-orbita.md`. Commit só a pedido.

## 04/12/2026 — Símbolo "pode ver / segredo" no telemóvel (aprovado 04/12; sem commit)
- `src/ui/olhoSegredo.tsx` + `.css`: `<OlhoSegredo segredo={olhoFase(v.fase, [vermelhas], [verdes])} />` antes do ⓘ (Duelo e RageRob: antes do ⏹). Fase fora das listas = sem símbolo.
- Toque → popup (Entendi / Tirar o símbolo); "Tirar" grava `nob.semOlho=1` no localStorage (todos os jogos, nesse aparelho). Textos `olho*` no i18n.
- Lista por jogo aprovada a 04/12 (vermelho = escolhas/votos/cartas/mão secretas; verde = discussão, apresentar, revelar). RageRob: loja leilão verde, privada vermelha.
- Prints: `node prints-montra/prints-olho.mjs [jogo…]` → `prints-montra/todos/olho_<jogo>.png` + `olho_popup.png`.

## 03/12/2026 — "Centralização" (a testar no 50/50)
- Nome dado pelo utilizador. Telemóvel: topo em cima, o resto ao meio do espaço visível; com teclado, ao meio do que sobra por cima dele; não cabe → encosta em cima e a caixa de escrever fica à vista.
- Peças: `src/ui/centralizar.ts` (`--alt-visivel` pela visualViewport, iPhone), `interactive-widget=resizes-content` no `app/index.html` (Android), CSS "centralização" em `src/ui/estilo.css` (classe `.centralizar`; o 50/50 entra por `.tel-5050`).
- Adapta-se ao aparelho: `--esc` = min(largura/390, altura/844) entre 0,78 e 1,6 (zoom no `.pag`); só muda com a largura, não com o teclado.
- Cores do 50/50 (03/12): sim = azul, não = vermelho (`COR_SIM`/`COR_NAO` e `--sim`/`--nao`).
- **Já vale para todos os jogos** (03/12, pedido do utilizador): o telemóvel de cada jogo é montado dentro de `.tel-jogo` (`Jogar.tsx`, `Montra.tsx`, demos em `main.tsx`); CSS só em `estilo.css` (`.tel-jogo > .pag`): espaço livre metade por baixo do `.topo` (ou `.rr-topo-tel`), metade num `::after`; sem topo, antes do 1.º filho. Não usar `::after` no `.pag` dos jogos nem margens/`svh` para "descer" conteúdo. A montra fixa `--alt-visivel`/`--esc` na moldura `.montra-tel`.
- Verificar: `node prints-montra/medir-centralizar.mjs [jogo]` (todas as fases, 4 tamanhos, com/sem TV; só mostra casos maus). 03/12: 0 casos maus nos 12 jogos.
- Pensa Dores (03/12): letra Luckiest Guy em títulos, balões, nomes e pontos (`pensa.css`). Prints só do jogo: `node prints-montra/prints-pensa.mjs`.
- Pensa Dores — **regras novas programadas (03/12, aprovado pelo utilizador, commitado)**: sem duelos nem final; 3 perguntas por ronda (as cartas de regra foram retiradas a pedido do utilizador), escrever e votar ao próprio ritmo, TV revela as 3. Tudo em `info/jogos/respostas-rapidas.md`. Mexeu também em `src/core/{ia,ia.test,registo,jogos,sala-bots.test,sala-jogos.test}.ts`, `src/jogos/{mona-lixa,se-vira}/sala.test.ts` (`duelo`→`q`), i18n (`ajudaPensa`, `pdVotem`, `pdVotou`; saíram as chaves da final/duelos), `e2e/{tel,tv}-scroll.spec.ts` e `prints-montra/medir-baloes.mjs` (`final`→`placar`). Testes 484 verdes, lint/tsc 0, e2e pensa 20/20, centralizar 0 maus.
- Senha do Wi-Fi (03/12, aprovado e commitado; botões 1–4 acendem no toque): ritmo em simultâneo aprovado e programado — a dona das pistas descodifica enquanto a outra equipa rouba, as duas ao mesmo tempo (ronda 1: as duas descodificam as suas). Detalhe em `info/jogos/encriptado.md`. Mexeu em `src/jogos/senha-wifi/{regras,regras.test,telemovel,tv,demo}.ts(x)`, `wifi.css`, `src/core/ia.ts` (só `BOT_WIFI`), `src/jogos/ecras.tsx` (`vibrar`/`versaoPrivado` do wifi). Prints: `node prints-montra/prints-wifi.mjs`. Testes 485 verdes, lint 0. Falta: o utilizador continuar a rever os ecrãs.
- Se Vira! (03/12): ecrãs revistos e aprovados sem mudanças. O envio automático no fim do tempo (`useEnviarNoFim` em `telemovel.tsx`) já estava feito. Prints: `node prints-montra/prints-sevira.mjs` (refeito pelo modelo do Wi-Fi). Seguinte na ordem: mona.
- Mona Lixa (03/12, em revisão): tela maior (cores por baixo) e lupa 🔍 na Tela partilhada — detalhe em `info/jogos/rabiscos.md`. Prints: `node prints-montra/prints-mona.mjs`; medir a tela: `node prints-montra/medir-tela.mjs [mona,ideias,duelo]`. Tela larga + cores por baixo + lupa valem para todos os jogos de desenhar (Mona, Ideias, Duelo) em `src/ui/tela.css` (03/12). Aprovada pelo utilizador (lupa: ícone em traço, botão laranja quando ligada). Seguinte: ideias.
- Ideias Mirabolantes (03/12, ecrãs aprovados, sem commit): pitch com letra maior e só o essencial; desenho de todas as invenções no investir/revelar; moedas douradas no telemóvel — detalhe em `info/jogos/invencoes-inuteis.md`. Seguinte: pirata.
- Pirata (04/12, ecrãs em revisão, sem commit): sem "PROCURADO", Pescador 🎣, segurar 2 s, cabine no telemóvel, ilha na vigia, ecrã no mar com quem caiu a flutuar — detalhe em `info/jogos/pirata-a-bordo.md`. Símbolo "podes mostrar / segredo" (FEITO em todos os 12 jogos, commit 176fa0f) (olhos verde / vermelho riscado, à esquerda do (i), popup "Entendi" / "Tirar o símbolo"; maquete `node prints-montra/olho-onde.mjs`) para todos os jogos com segredos — à espera do sim do utilizador.
- Pedido em espera: opção "sem tempo" em todos os jogos (a preparação só acaba quando todos concluírem; apresentações mantêm o tempo).
- Prints de todos os ecrãs: `node prints-montra/prints-todos.mjs` → `prints-montra/todos/` (a montra `#/montra` faz o mesmo ao vivo).

## 25/11/2026 — Sem Juízo (jogo 10) programado, por commitar
- Estado, escolhas por confirmar e o que falta ver: `info/jogos/sem-juizo.md` → Estado. Testes: `src/jogos/semjuizo/regras.test.ts`, `e2e/semjuizo.spec.ts`. 460 vitest, tsc e lint a 0.
- Partilhados mexidos: `sala.ts` (`sj_foto`, `fotos`, `nFotos`, `semFotos`), `ligacao.ts` (cópias sem fotos), `registo.ts` (`novo` recebe `fotos`), `ia.ts`, `jogos.ts`, `i18n`, `ecras.tsx`, `main.tsx`, `Jogar.tsx` (botão da galeria no lobby).

## 20/11/2026 — Modos: Aleatório e Torneio (fase 5 de `info/FASES_FEEDBACK.md`)
- Decisões na Fase 5. Lógica pura em `src/core/modos.ts` (`Roleta`, `Torneio`, `pontosPorLugar`, `registarJogo`); sala: ações `aleatorio`, `torneio` (n = 3/5), `torneio_prox`; estado/vista `roleta` e `torneio`. A roleta (3 s) acaba no "Preparar" normal; só sorteia jogos que dão (`daAgora`: TV + mín./máx.); se o sorteado deixar de dar, sorteia outro.
- Torneio: no fim de cada jogo, `outra_vez` regista os pontos por lugar e passa ao placar; `menu`/`acabar` acabam o torneio. `jogar` fica bloqueado durante o torneio/roleta. Registo: `resultado` opcional (só o Ragerob: classificação dos jogadores); os outros usam `g.pontos`.
- UI `src/ui/modos.tsx`: botão "🎲 Aleatório · 🏆 Torneio" no topo do menu → `PopupModos` (marcar jogos, Sortear, 3/5 jogos); `Roleta` e `PlacarTorneio` no telemóvel (`Jogar.tsx`) e na TV (`Tv.tsx`). No torneio, `trocarTextos` (`src/core/i18n.ts`) muda "Jogar outra vez" → "🏆 Placar do torneio" e "Menu" → "Sair do torneio" nos fins de todos os jogos, sem mexer nos 10 jogos.
- Testes: `src/core/modos.test.ts`, `e2e/modos.spec.ts`. Por ver num ecrã a sério: o placar do torneio na TV (só CSS simples em `vw`, não está no palco 1920×1080).

## 20/11/2026 — 50/50: frases (fase 4 de `info/FASES_FEEDBACK.md`)
- 52 frases reescritas (PT-BR + EN, mesmos ids/tags): 37 em `conteudo/5050.json`, 15 na reserva `src/jogos/5050/conteudo.json`.
- Critério: a lacuna passa a pedir um **substantivo** qualquer (comida, objeto, pessoa, lugar…). Saíram lacunas que pediam verbo/oração ("um herói que ___"), número/hora ("começar às ___", "___ horas"), advérbio ("late ___", "chegar ___"), adjetivo ("é ___?") e frases sem sentido ("reunião por vídeo de ___"). Corrigidos também PT≠EN (`mvp-c06`, `cas-017`) e um duplicado (`fer-007` = `mvp-f01`).
- 354 vitest, tsc e lint a 0.

## 20/11/2026 — "À espera" e mensagens repetidas + Rei (fases 7 e 11 de `info/FASES_FEEDBACK.md`)
- **Balão de pensamento**: `Pensando` (3 pontinhos em onda, param e repetem; `aria-label` "Pensando…") e `Feito` (✅ ou balão) em `src/ui/comuns.tsx`; `.pensando` em `src/ui/estilo.css` (mede em `em`; parado com `prefers-reduced-motion` e `.sem-anim`). `Boneco.marca` aceita JSX. Substitui o ❌ de espera: 50/50 TV (`Estado`, usado por vários jogos), Wi-Fi, votos das Máquinas, Ragerob (`QuemEnviou`), "Preparar" do menu (era "…").
- **Repetidas** (varridas todas as demos no telemóvel, com/sem TV): Máquinas — discussão sem a 2.ª frase igual; sem TV a consola não repete a narração a quem está vivo (`Consola semNarra`), e a narração da discussão passa a "Conversem!". Pirata sem TV — "Conversem!" e nada de "Olhem para a TV" (o palco já está por baixo). Rei sem TV — as torres sem o título de narração. Wi-Fi sem TV — `Palco tel semRes`: não repete ronda/tempo/fase (topo) nem resultado/"Confirmaram" (parte do jogador). Textos novos `aPensar`, `conversem`.
- **Rei (Fase 11)**: saiu o botão de identidade (e `rdIdentidade`); na ronda, "Mostrar carta" já a revela — a ajuda diz isso (`rdVerCarta`). Sem TV, quem joga não vê as torres na ronda (tempo de conversa); espectadores continuam a ver.
- Por ver: Ragerob sem TV repete nomes de robôs no combate (arena + controlos; é da Fase 10).
- Testes: `e2e/espera.spec.ts` (balão + movimento reduzido; Máquinas sem repetidas; Rei). 354 vitest, tsc e lint a 0, Playwright 154 verdes.

## 20/11/2026 — Todos os jogos sem TV (fase 10 de `info/FASES_FEEDBACK.md`)
- `precisaTv: false` (Se Vira!, Ragerob) e saiu `soTv` do registo: com TV ou sem, todos dão. O mecanismo genérico (`precisaTv`/`soTv`/`motivo 'tv'`/`assumirSemTv`) ficou, mas nenhum jogo o usa.
- **Se Vira!** sem TV: o slide atual (`SlideBranco`) aparece em todos os telemóveis (`SlideTel` em `telemovel.tsx`, letra em `cqw` do próprio slide em `.sv-tel-slide`), com as reações a voar; setas/reações mais pequenas por baixo. A imagem da galeria (não vai na vista) segue pelo canal privado: `privadoSevira` (só sem TV, nunca a bots; `versaoPrivado` por slide). A vista leva agora `reacoes` (sem quem reagiu). `privado` do registo recebe um 3.º argumento `{ semTv, bot }`.
- **Ragerob** sem TV: a física corre no host. `Ecras.motor` (novo, `src/jogos/ecras.tsx`) é montado pelo `src/jogar/Criar.tsx` (telemóvel que tem a sala): `MotorRagerob` (`tv.tsx`, mesmo `useMotor` da TV) manda `rr_vidas`/`rr_fim` como antes e ~8 quadros/s `rr_quadro` (só o host, `SO_TV_RAGEROB`). `src/jogos/ragerob/quadro.ts`: `quadroDe` (arena compacta), `arenaDe`, `entre` (interpolação). `ArenaSvg` aceita `Arena` (Combate ou quadro). Telemóvel: `ArenaTel` por cima dos controlos (também a audiência); resultado = ordem; fim = classificação + "Jogar outra vez"/"Menu" do líder. Textos novos: `svEsTuSemTv`, `svEsperaPreparar`, `rrEsperaOutros`.
- Demos: `&semtv=1` em `#/demo-sevira` e `#/demo-ragerob` (no combate, um quadro calculado). Testes: `quadro.test.ts`, Se Vira! sem TV em `regras.test.ts`, testes antigos de "só com TV" atualizados; Playwright `e2e/sem-tv.spec.ts` (390×780, sem scroll horizontal; menu sem TV → Ragerob começa).
- Por ver num telemóvel a sério: fluidez da arena com Supabase (8 vistas/s do host durante o combate) e o peso das imagens da galeria no canal privado (≤100 KB por slide).

## 20/11/2026 — Bots com "IA jogável" (fase 8 de `info/FASES_FEEDBACK.md`)
- **Sala** (`src/core/sala.ts`): `Jogador.ia` (bots novos com `ia: true`, vai na vista); ação `bot_ia` (só o líder); `como` recusado se o bot tem IA. No `tick`, `jogarBots`: cada bot com IA, com probabilidade `P_BOT` (0,12 por tick de 250 ms ≈ 2 s a "pensar"), experimenta as jogadas candidatas do jogo por ordem aleatória e fica com a 1.ª que o reducer aceita (muda o estado). No máx. 1 jogada por "chave" (`iaBots` no estado do host; por defeito fase + `terminaEm`).
- **Jogadas** (`src/core/ia.ts`, ligadas no registo como `bot`): uma por jogo, ao acaso, sem validar (o reducer valida). Textos = palavra ao acaso ou o texto que já existe (problema sorteado nas Ideias); não desenha (Mona e Ideias: manda só um ponto; na Mona desde 25/11, para ninguém ficar à espera). Chaves com progresso nos jogos de várias jogadas (Se Vira! slide a slide, Ideias etapa a etapa, Wi-Fi resposta, Pensa um duelo de cada vez, Rei, Ragerob). O Ragerob não instala módulos nem conduz; o Wi-Fi só faz o que é dos jogadores (equipas = líder).
- **UI**: tocar num bot no lobby → `PopupBot` (`src/ui/membros.tsx`): interruptor "IA jogável" (bolinha verde/cinzenta, `role=switch`) + Expulsar. Em jogo, a barra de troca do líder só mostra os bots com IA desligada; saiu o aviso "Jogando como X / ← Eu" (texto `botComo` apagado). Textos novos `botIa*`.
- Testes: `src/core/ia.test.ts` (interruptor, `como` bloqueado, 50/50 com/sem IA, e cada um dos 10 jogos com o líder parado: partida inteira, ver 25/11). Testes de sala antigos desligam a IA (o líder joga por eles). Playwright: teste do interruptor e da troca em `e2e/lobby.spec.ts`. 350 vitest, 148 Playwright, tsc e lint a 0.
- **Verificado a 25/11**: o `ia.test.ts` joga agora a partida inteira dos 10 jogos e conta as jogadas dos bots por fase. Apanhou 2 bugs, corrigidos em `src/core/ia.ts`: Pensa (o bot reescrevia o duelo 0 e deixava o outro por responder) e Ideias (repetia a última etapa e não acabava o pitch). Fora do teste: jogadas que dependem de sorte/opções (ex.: aposta e 🥔 do Rei, loja privada do Ragerob).
- **Recarregar bots** (25/11): em jogo, líder → 👥 Jogadores → "🔄 Recarregar bots" (ação `bots_recarregar`: esquece o que cada bot já jogou e todos os bots com IA tentam jogar logo). Bots na audiência também passam a jogar (antes nunca votavam).
- **Palco da TV** (`novoEncolhe`, `src/ui/palco.tsx`): ignorava excessos < 0,5 % e ficavam até 5 px de scroll; era a falha intermitente do Rei fim (5 em 20; depois da correção, 40 em 40 verdes).
- Limites: a IA corre no host (quem tem a sala); bots contam sempre como "viram a identidade" nas Máquinas, com ou sem IA.

## 20/11/2026 — Página inicial + "Acabar partida" (fase 9 de `info/FASES_FEEDBACK.md`)
- Início (`src/main.tsx`): 📖? passou para o canto sup. esq., ao lado do ⚙️ (saiu do rodapé).
- **Acabar partida**: `src/ui/acabarPartida.tsx` — chip ⏹ só para o líder, junto do ⓘ no telemóvel de todos os jogos (no Ragerob, que não tem ⓘ, no topo fora do combate). Popup "Tem certeza que deseja acabar a partida? O progresso será perdido." + Sim / Não → ação `acabar` que já existia (volta todos ao lobby). `Confirmar` (`src/ui/confirmar.tsx`) aceita agora `nao` (texto do 2.º botão). Textos novos: `nao`, `acabarPartida`, `acabarPartidaConfirma`.
- Playwright: em `e2e/lobby.spec.ts`, o 1.º teste acaba a partida (Não fecha; Sim → lobby nos dois; o não-líder não vê o botão) + teste do 📖 no topo. 147 verdes; 337 vitest, tsc e lint a 0. Topos dos telemóveis a 375 px sem transbordo.

## 20/11/2026 — Revolução das Máquinas + barra de segurar (fase 6 de `info/FASES_FEEDBACK.md`)
- Fases 6–11 novas em `info/FASES_FEEDBACK.md` (feedback de 20/11, 2.ª ronda), com a ordem combinada e as decisões do sem TV (Se Vira!: slide em todos os telemóveis; Ragerob: arena pequena em cada telemóvel).
- **Fase 'carta' sem tempo**: só passa a 'nomear' quando todos os participantes ligados viram a identidade (ação `rm_vi`, enviada ao abrir a Identidade; bots contam como vistos; quem se desliga deixa de contar). Vista leva `viram` (✅ nos postos); sem temporizador nessa fase; quem já viu lê "Esperando todos verem a identidade…" (`rmEsperaVer`). Teste novo em `regras.test.ts`; a demo marca os vistos.
- **Barra de segurar** (todos os botões "segurar para ver"): `BarraSegurar` em `src/ui/comuns.tsx` + `.barra-segurar`/`.rotulo-segurar` em `src/ui/estilo.css` (amarelo→laranja, enche no tempo do botão). Usada nas Máquinas e no Pirata; o Rei já tinha barra (`rd-progresso`), só mudou a cor. O botão só fica coral quando mostra.
- **Medidores**: fora de nomear/votar/votos/entrou/discussão/fim passam a uma barra fina (🔧 · 🔋 · 💥, `PainelFino` em `comuns.tsx`).
- **Cartas** 🔧/💥: fundo apagado, borda clara grossa com filete escuro (design de cada carta fica para depois).
- Playwright: `e2e/maquinas.spec.ts` (barra fina vs manómetros; segurar → barra → identidade). Testes: 337 vitest verdes, tsc e lint a 0, Playwright verde (o Rei fim falhou 1 vez nas duas resoluções ; era o palco da TV, corrigido a 25/11).
- Visto de passagem para a Fase 7: no telemóvel do Comandante aparece "Descarte 1 cartão" e por baixo "Esperando o Comandante e o Piloto" (mensagem a mais).

## 20/11/2026 — TV e ecrã ligado (fase 3 de `info/FASES_FEEDBACK.md`)
- **Palco da TV** (`src/ui/palco.tsx`): a TV desenha num ecrã virtual ≥ 1920×1080 escalado ao ecrã real (720p = 1080p em pequeno). Usado em `src/tv/Tv.tsx` (lobby, abertura, jogos) e nas demos de TV (`src/main.tsx`). Rede de segurança: se ainda passar da altura, encolhe com `zoom` (`data-encolhe`).
- **Regra nova de CSS**: tamanhos relativos em `cqw`/`cqh` (não `vw`/`vh`); todos os `.css` convertidos. Fora do palco (telemóveis) valem como `svw`/`svh`.
- Ajustes: lobby da TV com a lista de jogos em 2 colunas sem scroll (comando: ↑↓ linha, ←→ coluna); Rei fim com placar em 5 colunas e castelos mais baixos; Wi-Fi fim com palavras e placar lado a lado; Ideias revelar com barras mais baixas.
- **Ecrã sempre ligado**: `src/ui/ecraLigado.ts` (Wake Lock, volta a pedir no `visibilitychange`), ligado no `App`; APK: `FLAG_KEEP_SCREEN_ON` em `MainActivity.java` (falta testar num APK).
- "Menos toques": medido, nenhum ecrã de jogo no telemóvel tem scroll (390×780); o utilizador não quis mais cortes por agora.
- **Playwright** (`npx playwright test`, usa o Edge instalado, Vite próprio na 5198): `e2e/tv-scroll.spec.ts` (todas as fases de todas as demos + lobby da TV, a 1280×720 e 1920×1080; falha se houver scroll ou se o palco encolher > 15 %) e `e2e/lobby.spec.ts` (criar, 2.º jogador, prontos, abertura; "Tornar TV" + scroll da TV no lobby e na abertura). 144 verdes. 5050 não tem demo (não entra no teste de scroll).
- Testes: 336 vitest verdes, tsc e lint a 0.
- **Por ver**: "Tornar TV" logo a seguir (< 1–2 s) a o aparelho entrar às vezes não passa (a TV fica no lobby do telemóvel); o teste espera 2 s. Investigar em `src/core/ligacao.ts` (envio da `copia` ao aparelho novo).

## 20/11/2026 — Lobby, menus e escolher jogo (fase 2 de `info/FASES_FEEDBACK.md`)
- Decisões do utilizador (20/11): o ecrã grande entra com o código como um jogador e o líder toca nele → "Tornar TV"; com TV já ligada, a nova substitui a antiga (a antiga volta ao início com aviso); com TV, o tutorial passa só na TV e os telemóveis dizem "Olhem para a TV"; o "Pronto" do lobby e o "Comando da TV" ficam; o 🔒 fica dentro da caixa branca do código.
- Início (`src/main.tsx`): ⚙️ no canto sup. esq.; "Como jogar" = 📖 com "?"; "Criar party" vai logo para `#/criar` (sai "Tenho TV/Sem TV"; a rota `#/tv` continua a existir).
- Lobby (`src/jogar/Jogar.tsx`, `src/ui/membros.tsx`): topo Sair · [código + 🔒] · 👑 Líder. Código → popup QR (`src/ui/qr.tsx`, link com a impressão do anfitrião). 👑 → `EscolherLider`. Fila com a party toda (eu incluído) e "+🤖" no fim; o líder toca num jogador (ou em si) → "📺 Tornar TV" (popup a explicar + Confirmar) / Expulsar. "Passar liderança" saiu do popup. Botão "🕹️ Escolher jogo" amarelo, com e sem TV (saiu `OpcoesComTv` e `lobbyTv.ts`).
- Menu (`src/jogar/MenuJogos.tsx`): sem pesquisa/filtros; `ordenarMenu` (`src/core/jogos.ts`): os que dão por duração, os que não dão no fim (também na TV). Popup do jogo: vídeo, ⚙️ (opções num 2.º popup), "Mostrar tutorial a todos", "Jogar". `Preparar`: quem está pronto + Pronto; líder com Cancelar / Forçar início.
- Sala (`src/core/sala.ts`): ações `jogar` (→ `preparar`; abre logo se todos prontos, bots contam como prontos), `preparar_cancelar`, `forcar`, `tornar_tv` (→ `novaTv`). Abertura = `tutorial` com `fase: 'carregar'` (5 s, `T_CARREGAR`) → `'tutorial'` (se `ver`) → jogo. `comecar` continua igual (testes antigos). `virarTv`, `assumirSemTv`, `todosProntos`. Guardas de segurança intactos.
- Ecrã de abertura (`src/ui/abertura.tsx`): nome + barra; pré-carrega fontes e o `precarregar?()` opcional de cada jogo (`src/jogos/ecras.tsx`; nenhum jogo o define ainda).
- Passar a party à TV (`src/core/ligacao.ts`, `src/core/protocolo.ts`): o anfitrião manda a cópia marcada `tv` ao aparelho escolhido (já sem esse jogador), que assume logo em `#/tv`; a vista anuncia-o com `prox` + `PASSA_JA` ("!", dentro da assinatura) e os telemóveis aceitam-no sem os 8 s de silêncio. O antigo passa a jogador (sem TV) ou volta ao início (era TV). Desiste ao fim de 12 s. Se é o próprio anfitrião: grava e muda para `#/tv` no mesmo separador. Também com TV há herdeiro agora: se a TV se calar, o telemóvel do líder assume sem TV (jogo "só TV" volta ao menu).
- Testes: `src/core/sala-lobby.test.ts` (10) + PASSA_JA em `protocolo.test.ts`; 329 verdes, tsc e lint a 0.
- Browser (telemóvel 375 px + TV 1280×720): início, criar, código/QR, 🔒, +🤖, menu, ⚙️, prontos, barra → tutorial (sem TV em todos; com TV "Olhem para a TV"), Tornar TV a outro, a si próprio (anfitrião) e a substituir uma TV ligada.
- Por fazer / limites: vídeos de tutorial; nenhum jogo declara `precarregar`; "Tornar TV" só no lobby; quem fica TV não pode voltar a jogador sem sair e entrar; ecrã da TV ainda com scroll (fase 3).

## 20/11/2026 — Se Vira! (fase 1 de `info/FASES_FEEDBACK.md`)
- "Terminar apresentação": no último slide o ▶ do apresentador vira 🏁 e passa logo à Nota (ação `sv_terminar` em `regras.ts`, só do apresentador, só no último slide, não em pausa; teste).
- Slides sempre com imagem: `Slide = { visual } & (foto|grafico|citacao|lista|conclusao)`; `visual` = imagem do jogador ou `auto` (busca + emoji). Lista = 1 tópico. `sortearTipos`: 1 de cada tipo (com 4 slides: conclusão + 3) e o resto sorteado com `baralhar`. Imagens do jogador em posições sorteadas do corpo.
- (Uma linha desta entrada foi apagada por engano pela sessão da auditoria §5/§8; o detalhe está no relatório da sessão "Fase 1 · Se Vira!: imagens e terminar".)
- Auditoria: aviso "Só N de M apresentam: o seu deck pode não ser apresentado" (Preparar) e ⓘ no telemóvel (usa a chave `ajudaSevira` que já existia). Textos novos `svTerminar`, `svTalvezNao`.
- Pexels: o código lê `VITE_PEXELS_KEY`; linha vazia com comentário em `.github/workflows/pages.yml`. Falta o utilizador criar a chave (grátis, pexels.com/api) e pô-la no `.env` e no workflow.
- Testes do Se Vira! verdes (321 no total), tsc e lint a 0. Browser: demo TV a 1280×720 e 1920×1080 sem scroll (gráfico, citação, tópico, foto, conclusão, todos com GIF); telemóvel com 🏁 e ⓘ. O aviso do deck não se vê na demo (6 jogadores = todos apresentam).

## 18–20/11/2026 — Auditoria §5/§8 (regras) — feita (menos o Se Vira!)
- Feito: v0.4.0 (commit 7115398, push, APK `NOB_v0.4.0.apk`). 50/50: texto "Voto registrado" (sem "pode mudar", key `votoFeito`); com "Mostrar quem votou = Não" a vista só leva contagens (+ teste).
- Decisões do utilizador (18/11): 50/50 tirar a promessa; Pensa-Dores ×2 = última ronda (corrigir `.md`); Pirata: vigia dos marinheiros nenhuma com 5 jogadores, 2 com 6 (e limiar pelos vivos); Ideias: autor do problema +500. Todas as "decisões tomadas sem o utilizador" dos jogos 1–8 ficam (Ideias: ao meu critério → ficam).
- Feito a 20/11 (sem commit): Pirata — histórico privado das noites na Identidade (`diario` em `privadoPirata`), limiar da vigia pelos vivos e sem vigia dos marinheiros em jogos de 5, aviso "o voto não muda"; Máquinas — com ≤ 5 vivos só o Piloto anterior fica bloqueado; Mona e Ideias — a pausa conta só participantes; Ideias — autor do problema +500, aviso "Faltam 15 s!" a quem ainda não enviou a invenção. Testes novos em cada `regras.test.ts`; `.md` dos jogos e ✅ na auditoria atualizados; demos vistas (Pirata votar + Identidade, Ideias inventar).
- Se Vira! (aviso do deck, ⓘ) passou para a sessão de `info/FASES_FEEDBACK.md` (fase 1).

## 18/11/2026 — Ragerob (jogo 9)
- `src/jogos/ragerob/`: `pecas.ts` (carroçarias, locomoções, cabeças, 10 módulos, preços, perigos, cores com nome), `regras.ts` (reducer puro: dinheiro, leilão/loja privada, apostas com entrada, torneio, liga Pilotos, controlar 5 s), `fisica.ts` (Matter.js, só na TV: cabeças, módulos com direção fixa, combos, 7 perigos, 3 eventos, arena a encolher a arder, IA por cabeça), `desenho.tsx` (robôs, arena, poças, efeitos em SVG), `tv.tsx`, `telemovel.tsx`, `comuns.tsx`, `definicoes.tsx`, `ragerob.css`, `demo.tsx`.
- Ligação: entrada `ragerob` em `src/core/registo.ts` (`soTv`, `rr_vidas`/`rr_fim` só da TV pelo `soLider`) e em `src/jogos/ecras.tsx`; `PropsTv` ganhou `acao` (a TV manda ações; passado em `src/tv/Tv.tsx`); `podeComecar` passou a usar o menor mínimo dos jogos (o Ragerob joga-se a 2); catálogo `feito: true`; textos `rr*` em `src/i18n/`; dependência `matter-js` (+ `@types/matter-js`).
- A física anda pelo relógio real (rAF + reserva de 100 ms), por isso continua com a TV escondida/abrandada.
- Decisões do utilizador (17/11): leilão 30 s, apostas 20 s, instalar 20 s, combate 90 s e depois a arena encolhe a arder até sobrar 1 (ou nenhum); colocação = ordem de KO (KO ao mesmo tempo = empate); Pilotos: cada um escolhe carroçaria + locomoção + cabeça (20 s; sem escolha = sorteio), bots e quem larga o comando = IA; 9–10 pilotos = 12 robôs; visual da proposta aprovado.
- Decisões tomadas sem o utilizador (confirmar):
  - modo normal: 2, 3 ou 4 rondas (4/8/16 robôs; 12 não dá grupos de 4 a passar 2);
  - o dinheiro gasto (leilão, trocas, controlar) vai para o bolo (assim conserva-se); no Pilotos desaparece;
  - sobra do bolo no fim: quem apostou no campeão → quem apostou na final → todos por igual;
  - trocar um módulo: o antigo perde-se; "Instalar" salta-se quando ninguém tem módulos; ofertas do leilão juntas não podem passar do dinheiro;
  - passam 2 por combate de 4: ordem de KO, empate pelo dano causado; final sem vencedor = mais dano;
  - Pilotos: recuperação +100 a todos os empatados em último no fim de cada ronda; a IA licita 1 módulo por ronda (preço + 0–50) e instala logo;
  - pausa fora do combate com menos de 2 ligados; resultado 8 s; rede de segurança: se a TV não mandar o fim em 200 s, ordena pela vida.
- Testes: `regras.test.ts` (18) + `fisica.test.ts` (3: o combate acaba sempre; a IA passa por todos os estados sem empurra-empurra; o humano conduz).
- IA (20/11, pedido do utilizador: "correm todos a direito e ficam a empurrar de frente"): máquina de estados rodear (flanco/costas do alvo) → alinhar (para e mira com o corpo, cabeça ou módulo) → atacar → recuar e trocar de lado; esquiva cargas de frente; larga o choque de frente ao fim de 0,45 s (Galo 0,9 s). Personalidade sorteada por robô (agressivo, paciência, distância, flanco, gosto por módulos, oportunista). Rino carrega de longe, Ouriço gira à distância e varre à volta, Bode põe o alvo entre si e um perigo. Knockback mais forte + "atordoado" (perde aderência uns instantes para o empurrão se ver).
- 20/11 (pedido do utilizador): aviso de evento por baixo da arena (riscas vermelhas/amarelas, ⚠️, pisca 3×); serra e parede com picos sólidas (Matter) e todos os perigos com knockback; Ouriço passou de mangual a tambor pequeno à frente (menos dano); Crocodilo arrasta a presa até ao perigo mais perto; apostas com consolação (ver `.md`). Testes: `fisica.test.ts` (4).
- Verificado no browser (TV + líder + 1 bot): partida inteira no modo Apostas (3 rondas; dinheiro conservado 1750 + 1250) e liga inteira no modo Pilotos (2 rondas; campeão o robô da Rita, 6 pts).
- Capturas: `info/progresso/9-ragerob/` (rota dev `#/demo-ragerob?fase=montar|loja|aposta|instalar|combate|resultado|fim&modo=normal|pilotos&ecra=tv|tel[&eu=j2][&zoom=…]`; Playwright + Edge, script no scratchpad da sessão).
- Por fazer / limites: sem som; o líder pode mandar `rr_vidas`/`rr_fim` (o `soLider` aceita o líder além da TV); sem ecrã ⓘ de ajuda próprio; IA simples (sem desvio fino de perigos).

## Coordenação (17/11, fim da sessão de auditoria)
- A sessão de auditoria ficou demasiado longa (~700k tokens) e foi arquivada; uma sessão nova "Auditoria · jogos e app" continua o trabalho.
- Estado (17/11, tarde, coordenação "Auditoria · jogos e app"):
  - "Segurança da sala" — ✅ acabada e verificada pela coordenação (284 testes, tsc e lint a 0; browser: código de 5 letras, expulsar, fechar/abrir, barrado com aviso);
  - "Registo de jogos: tirar o código repetido" — ✅ acabado a 18/11 (secção abaixo) e verificado pela coordenação (296 testes, tsc e lint a 0; Mona Lixa sem TV no browser);
  - "Textos 'Segure' com tocar para mostrar" — ✅ feito a 18/11: `chaveSegurar()` (`src/ui/acessibilidade.ts`) + chaves `prSeguraTocar`, `rmCartaTocar`, `rmVerTocar`, `idSegurar(Tocar)`; ajudas Pirata/Máquinas/Rei e `rdInfoRegras` com `{segurar}`; aviso "Segure 2 s" do Rei escondido no modo tocar. 298 testes, tsc e lint a 0; demos vistas no browser nos dois modos. Modo desligado: a frase das ajudas passou a ser igual nos 3 jogos ("Segure “Identidade” 3 s para ver quem você é.");
  - cartão "Auditoria: balanceamento dos jogos" — por começar (à espera do utilizador).
- Passagem do anfitrião sem TV (`src/core/passagem.ts`) e anfitrião a recarregar: ✅ verificados no browser pela coordenação (detalhes em `info/auditoria/2026-11-17.md` → "Verificado pela coordenação").
- Testes de rede no browser: `.claude/launch.json` → `nob-semhmr` (Vite sem HMR; config no scratchpad da coordenação, pode desaparecer; **não tem o `define` de `__VERSAO__`** do `vite.config.ts`: a app não arranca lá — usar `nob-5199` ou juntar o `define`). O pane do browser não mostra `confirm()` nativo (ver E6).
- Por propor/confirmar com o utilizador: decisões "tomadas sem o utilizador" dos jogos 1–8 (secções abaixo).
- Nada tem commit desde 2c4fe63. O utilizador ainda tem de fazer o que está em `info/auditoria/burocracia-playstore.md` (SQL do keep-alive, nome/e-mail na política, Play Console, chave GIPHY de produção, DPA da Supabase).

## 18/11/2026 — Passagem do anfitrião: relógio, rascunhos; nomes dos bonecos em EN
- ✅ Relógio: o herdeiro retomava na hora da **última vista** (os ~15 s sem anfitrião não contavam → relógio saltava para cima, 32 → 42 s). Agora retoma na hora que os telemóveis viam ao assumir (`Date.now() + desvio`) mais o tempo até `#/criar` arrancar: `horaRetoma(a, agoraLocal)` em `src/core/passagem.ts`, `guardarAssumir` em `useCliente` (`src/core/ligacao.ts`). Teste do caso real (50/50 a 3) em `passagem.test.ts`.
- ✅ Rascunhos: `src/ui/rascunho.ts` (`useRascunho` = `useState` guardado no `sessionStorage` por grupo código+jogo+ronda; `useSoRascunho(ativo)` no ecrã do jogo apaga o resto fora das fases de escrever, para o "jogar outra vez" começar limpo). Usado no 50/50 (frase sorteada, trocas, textos), Pensa (post-its + final), Mona (desenho + título; título falso), Ideias (problema; desenho + nome + slogan), Se Vira (título + imagens), Wi-Fi (pistas).
- ✅ Nomes dos bonecos: chave `nomesBonecos` (18 nomes separados por `|`) em `src/i18n/*.json`, `nomeBoneco(n)` em `src/ui/bonecos.tsx` (grelha de `Jogar.tsx` e `aria-label` do desenho).
- Verificado no browser (Supabase real, Vite sem HMR `nob-semhmr2` → 5196, config no scratchpad desta sessão): 50/50 Ana + Bruno + bot; fechar Ana → Bruno assume em 93 s e pausa, rascunho/frase/trocas iguais; Ana volta → retoma em ~92 s. Repetido ao contrário (fechar Bruno → Ana assume em 66 s, retoma ~65 s). O `nob-semhmr` antigo já não arranca (falta o `define` de `__VERSAO__`).
- 311 testes, tsc e lint a 0.

## 18/11/2026 — Auditoria E2, E3, E5, E6, T13 (lobby com TV, tutorial na TV, popups)
- Lobby do líder com TV: um cartão "Jogo e opções" (escolher jogo → só as opções dele, "Mostrar tutorial", "▶ Começar"): `OpcoesComTv` (`src/jogar/MenuJogos.tsx`) + `src/jogar/lobbyTv.ts`.
- TV: `TutorialTv` em `src/tv/Tv.tsx` (OK/Voltar = saltar). A TV passa a dar aos ecrãs dos jogos a hora do anfitrião (`agora` do `useHost`) em vez de `Date.now`: depois de recarregar a TV, o relógio dela ficava ~15 s atrás dos telemóveis.
- Popup da app `src/ui/confirmar.tsx` (`Confirmar`) em vez de `confirm()`; também em `src/ui/saidas.tsx` ("Acabar"). Já não há `confirm()` nativo no `src`.
- `Jogar.tsx`: 6 s à espera → "Party não encontrada" + Voltar (`useEsgotado`).
- Versão: `package.json` (0.3.0) → `__VERSAO__` (`vite.config.ts`, `define`). Ao subir a versão do APK, mudar só o `package.json`.
- CSS: `select` com o estilo dos `input`; checkboxes com tamanho próprio (antes esticavam a 100%).
- Por fazer: OK na TV sobre o jogo em destaque não sabe da caixa do tutorial (precisava de um campo na sala).

## 18/11/2026 — Registo de jogos (auditoria §9)
- **Jogo novo, como ligar** (nada mais em `sala.ts`, `Tv.tsx`, `Jogar.tsx`, `MenuJogos.tsx` ou `saidas.ts`):
  1. pasta `src/jogos/<jogo>/` com `regras.ts` (estado com `fase`, `terminaEm`, `pausaRestante`, `participantes`, `audiencia`, `usadas`), `tv.tsx`, `telemovel.tsx`, `definicoes.tsx`;
  2. entrada em `JOGOS` de `src/core/registo.ts`: `id`, `chave` (campo na sala), `chaveDef`, `definir` (ação das opções), `padrao`, `min`/`max`, `soTv?`, `novo`, `reduz`, `aceita` (as ações do jogo), `soLider?`, `vista`, `privado?`, `ganchos?` (saídas a meio). Os tipos de `EstadoSala`, `VistaSala` e `AcaoSala` saem daqui sozinhos;
  3. entrada em `ECRAS` de `src/jogos/ecras.tsx` (o TypeScript obriga): `tv`, `telemovel`, `opcoes` (nome + render), `vibrar`, `versaoPrivado?`;
  4. linha no menu: `CATALOGO` em `src/core/jogos.ts` (com `feito: true`).
- O teste `src/core/registo.test.ts` corre para todos os jogos do registo: a vista pública não leva tags nem segredos (papéis do Pirata/Máquinas, cartas do Rei, palavras do Wi-Fi, mão e pontos das Máquinas). Num jogo novo com segredos, juntar uma linha a `SEGREDOS`.
- Helpers comuns em `src/core/jogo.ts`: `podio`, `irPara`, `pausaPorFalta`, `quantosLigados`, `normalizar` (usados pelos 9 jogos; o `irPara` do Se Vira! e do Wi-Fi ficaram locais, porque tratam o relógio do fim de outra maneira).
- As opções do 50/50 passaram de `src/tv/Tv.tsx` para `src/jogos/5050/definicoes.tsx` (`Definicoes5050`).
- O Ragerob ainda não está ligado à sala: entra no registo quando for ligado.
- 296 testes verdes (12 novos), tsc e lint a 0. Browser: com TV (50/50: opções, enviar, "é a sua", voto de bot) e sem TV (menu, Pirata com papel pelo canal privado). Sem commit.

## 17/11/2026 — Segurança da sala (T8)
- Código da sala com 5 letras (`codigoSala`, `CODIGO_VALIDO` 4–6 em `src/core/ids.ts`).
- Fechar party e expulsar: regras puras em `src/core/membros.ts` (chamadas por `reduzSala`: `entrar`, `fechar`, `expulsar`; estado `fechada`/`barrados`/`expulsos`); o host barra id + chave (`ProtocoloHost.barrar`, chamado em `useHost.despachar`); UI em `src/ui/membros.tsx` (popup do jogador no lobby, botão fechar, "👥 Jogadores" em jogo, avisos de expulso/à porta).
- **Registo de jogos**: ao refazer `sala.ts`, manter o guarda de expulsos no topo de `reduzBase`, a `porta()` no `entrar` e o filtro de expulsos no `ligados`.
- 284 testes verdes (10 novos); tsc e lint a 0. Verificado no browser (TV + 3 telemóveis): fechar/abrir, barrado com aviso, expulsar no lobby e a meio do 50/50. Sem commit.

## 17/11/2026 — Auditoria + "Segredos e segurança"
- Relatório: `info/auditoria/2026-11-17.md` (achados por jogo e por tema; topo = o que já foi corrigido).
- Corrigido: sorteios com sal secreto (`src/core/ids.ts`); vista assinada pela TV, ações cifradas/autenticadas e sem repetição, privados cifrados por aparelho (`src/core/cripto.ts`, `protocolo.ts`, `ligacao.ts`, `privado.ts`; dependências novas `@noble/curves`, `@noble/ciphers`, `@noble/hashes`); marcas em vez de tags nas vistas (`contextoMarca`/`minhaMarca`); Wi-Fi pelo privado; Máquinas sem pontos a meio; Mona sem placa denunciada; 50/50 com o autor anónimo nas caixinhas.
- O QR da TV leva `&k=<impressão>`; links antigos sem `k` continuam a dar (confia na 1.ª TV).
- Jogos novos: segredos só em `privadoSala`; "és tu" só por `tagDe` (que já devolve a marca); nunca `agora` como única fonte de sorte (o `baralhar` já tem o sal).
- 222 testes verdes; tsc e lint a 0. Verificado no browser com o Supabase real. Sem commit.
- Ecrã único sem TV feito: `src/ui/ecraunico.tsx` (`Espera`, `Progresso`); sem separadores "Eu / Painel" em nenhum jogo. Jogos novos: à espera → `<Espera semTv texto palco>`; com ação → ação + `<Progresso>`; o palco compacto por baixo quando faz sentido.
- Saídas/entradas a meio feitas: `src/core/saidas.ts` (tolerância 10 s, pausa se faz falta, líder decide: trocar por espectador / seguir sem / acabar) + `src/ui/saidas.tsx`. **Jogo novo**: se alguém lhe faz falta, junta `importanteX`, `sairX` (e `foraX`/`podeSeguirSemX` se precisar) em `GANCHOS` de `saidas.ts`. Encravos do Rei, 50/50, Wi-Fi e Se Vira corrigidos.
- Acessibilidade feita: `src/ui/acessibilidade.ts` (teclado e "tocar para mostrar" nos botões de segurar, "texto grande"), contraste, foco, movimento reduzido, nomes acessíveis. **Jogo novo com "segurar para ver"**: usar `eventosSegurar`.
- Burocracia (parte do código) feita: fontes locais, política de privacidade (`app/public/privacidade.html`), links do Se Vira! desligados por defeito, filtro de palavrões (`src/core/filtro.ts`). O resto é do utilizador: `info/auditoria/burocracia-playstore.md`. **Decisão do utilizador (17/11): público-alvo 13+** (fora do programa "Famílias"; a GIPHY pode ficar).
- Keep-alive: `.github/workflows/keepalive.yml` (seg. e qui.) lê `public.keepalive`; o utilizador tem de criar a tabela (SQL em `info/auditoria/burocracia-playstore.md`) e fazer push.
- Copyright feito (decisões do utilizador): Máquinas com números próprios (7🔧/12💥, veto e IA-Piloto aos 4💥, poderes novos); Rei com nomes novos (Vidente, Caçador/Fugitivo/Sósia, Sapo Enfeitiçado); "Senha do Wi-Fi" mantém o nome.
- Próximo (do relatório): balanceamento; segurança do código da sala; registo de jogos.

## 17/11/2026 — O Rei e o Dragão (jogo 8)
- `src/jogos/rei-dragao/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (Eu/Painel sem TV; Identidade a segurar 3 s; ℹ️ Informações), `comuns.tsx` (`Castelos` = 2 torres + ponte + relógio; `Segurar` vem da Revolução), `definicoes.tsx`, `rei.css`, `demo.tsx`.
- Canal privado: o mesmo (`privadoSala` → `privadoRei`: carta, equipa real, batata, pedidos/trocas, voto, reféns do líder). A vista tem `seq` (muda a cada ação) para os telemóveis voltarem a pedir. Pirata e Revolução intactos.
- Sala: `EstadoSala.rei`/`defRei`, `definir_rei`, `comecar` com `jogo: 'rei'`; ações `rd_*`. Catálogo: `feito: true`, 6–24, com e sem TV. `src/core/jogos.test.ts`: o exemplo "em breve" passou do Rei para o Ragerob.
- Decisões do utilizador (17/11):
  - visual: **duas torres** (Sala 1 azul, Sala 2 vermelha) **ligadas por uma ponte**; à meia-noite o boneco do jogador Dragão vira dragão e cospe fogo na torre dele (não há dragão a dormir);
  - equipas: 🔵 **Corte / Court**, 🔴 **Rebeldes / Rebels**; o papel 😤 Rebelde chama-se **Duque Rebelde / Rebel Duke**;
  - Rei e Dragão sempre; o resto são membros simples da Corte/Rebeldes; extras ligam/desligam um a um nas opções avançadas; ajuste "Rebeldes a mais/menos" (−2…+2; padrão equilibrado);
  - Escudeiro/Domador: só objetivo próprio (+500), não decidem a vitória;
  - **sem troca mútua** (nem botão "Trocar com…"): quem tem a 🥔 segura "Mostrar carta", ao largar escolhe a quem mostrou, e essa pessoa aceita (fica com a batata) ou recusa;
  - "Mostrar cor" e "Mostrar carta" ficam em baixo; é preciso segurar 2 s (barra de progresso); toque curto = aviso "Segure 2 s para revelar"; a carta some ao largar;
  - o líder nunca é refém e continua líder; Traidor: carta de uma cor, joga pela outra; Gémeos e Rivais: um 🔵 e um 🔴.
- Decisões tomadas sem o utilizador (confirmar):
  - extras até metade dos lugares (sem Rei/Dragão), sorteados entre os ligados; extras de cor livre vão para a equipa a que faltam mais;
  - salas e líderes sorteados; "Pronto"/"OK" sem limite de tempo (quem desliga deixa de contar); líderes mostrados 6 s;
  - troca de reféns também na última ronda; fase da troca 30 s ou até todos os reféns carregarem "Cheguei";
  - votação de líder: pode mudar o voto; maioria absoluta dos que estão na sala; ao trocar de líder, os reféns escolhidos apagam-se;
  - os 🔵🔴 só ganham o +500 do papel se a equipa ganhou; quem fica com a batata no fim perde tudo (0 pontos);
  - Arqueiro: +1000 se apontar ao Alvo; aposta/alvo 30 s (acaba cedo); sem Apostador nem Arqueiro, salta direto para a meia-noite;
  - "Mostrar cor/carta" é só local (não muda o estado); quem pediu para passar a 🥔 pode cancelar; pausa abaixo de 3 ligados; sem sons ainda.
- Conteúdo: o jogo não precisa (só textos em `src/i18n/`, pt-BR + en).
- Testes: `regras.test.ts` (16) + `sala.test.ts` (2). 220 verdes; tsc e lint a 0.
- Verificado no browser (sem TV, Supabase real, líder + 5 bots): Pronto → cartas privadas certas para cada bot → líderes → votação de líder (2 de 3) → reféns nos últimos 30 s → troca com "Cheguei" → rondas seguintes pelo tempo até à meia-noite. A 🥔 só pelos testes e pela demo (não calhou no sorteio).
- Capturas: `info/progresso/8-rei-dragao/` (rota dev `#/demo-rei?fase=ir|carta|lider|ronda|refens|batata|votar|troca|aposta|fim&ecra=tv|tel[&eu=j1][&id=1][&semtv=1][&zoom=1.2136]`; Edge headless `--screenshot`, 500 px + zoom para o telemóvel).
- Próximo: jogo 9, Ragerob (visual por decidir: propor 2–3).

## 16/11/2026 — Revolução das Máquinas (jogo 7)
- `src/jogos/revolucao-maquinas/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (Eu/Painel sem TV; Identidade a segurar 3 s), `comuns.tsx` (`Consola`: 2 manómetros + bateria das falhas + fila de postos; `Segurar`), `definicoes.tsx`, `maquinas.css`, `demo.tsx`.
- Canal privado: o mesmo do Pirata (`privadoSala` → `privadoMaquinas`: papel, aliados, IA, mão de cartas, veto, resultado do 🔍/👀). Pirata intacto.
- Sala: `EstadoSala.maquinas`/`defMaquinas`, `definir_maquinas`, `comecar` com `jogo: 'maquinas'`; ações `rm_*` (`rm_seguir` só o líder). Catálogo: `feito: true`, 5–10, com e sem TV.
- Decisões do utilizador: 45 s por escolha (sem escolha = sorteio; voto em falta = Não; veto sem resposta = recusado); discussão 60 s (30 s–3 min) + "Seguir" do líder; pontos: equipa +1000, IA vencedora +500, **+100 por carta da sua cor que entra com você no governo** (Comandante e Piloto).
- Decisões tomadas sem o utilizador (o utilizador deixou ao meu critério ou não perguntei; confirmar): depois de 3 falhas ninguém fica bloqueado; se não houver ninguém elegível, ignoram-se os bloqueios; a votação acaba quando todos os vivos votam; voto só uma vez; "votos revelados" 6 s, "entrou a carta" 5 s, resultado do 🔍/👀 10 s (o Comandante pode tocar OK); 🔍 mostra a IA como 🔴 Amotinado; 👀 não tira as cartas; 📢 a rotação continua a seguir ao Comandante normal; veto aceite → falha +1 e discussão; pausa abaixo de 3 ligados; a carta de caos não dá pontos nem poder.
- Conteúdo: o jogo não precisa (só textos em `src/i18n/`, pt-BR + en).
- Testes: `regras.test.ts` (16) + `sala.test.ts` (2). 202 verdes; tsc e lint a 0.
- Verificado no browser: partida inteira sem TV (líder + 4 bots, Supabase real), jogada com um ciclo que toca nos botões de cada um: governos rejeitados e aprovados, sessão secreta, 👀 Espiar, até ao fim (Amotinados ganharam; IA 1700 = 1000 + 500 + 2 cartas). Com TV: só pela demo.
- Capturas: `info/progresso/7-revolucao-maquinas/` (rota dev `#/demo-maquinas?fase=carta|nomear|votar|votos|comandante|piloto|poder|ver|discussao|fim&ecra=tv|tel[&eu=j1][&id=1][&semtv=1][&zoom=1.2136]`; Edge headless com `--user-data-dir` próprio, senão fica pendurado).
- APK `NOB_v0.2.0.apk` (versionCode 200) foi feito **antes** deste jogo; o jogo 7 ainda não está no GitHub nem num APK.
- Próximo: jogo 8, O Rei e o Dragão.

## 16/11/2026 — Pirata (jogo 6)
- `src/jogos/pirata/`: `regras.ts` (reducer puro), `tv.tsx` (com voz `speechSynthesis`), `telemovel.tsx` (Eu/Painel sem TV; botão Identidade a segurar 3 s), `comuns.tsx` (`Barco`, `Diario`, `Conves` + prancha, `Revelacao`, `Palco`), `definicoes.tsx`, `pirata.css`, `demo.tsx`.
- **Canal privado (para os jogos 7 e 8)**: `src/core/privado.ts`. Um canal por jogador `p:<código>:<tag>` (a tag nunca vai na vista).
  - Host: `EmissorPrivado` (em `useHost`) abre/fecha os canais e só envia quando muda.
  - Telemóvel: `usePrivados(codigo, {id: tag}, versao)` volta a pedir quando a fase muda (recupera mensagens perdidas). O líder também ouve os canais dos seus bots.
  - Sem TV: `privadoDe` lê direto do estado.
  - Um jogo novo só tem de devolver os dados em `privadoSala` (`src/core/sala.ts`) e lê-los com a prop `privadoDe` do `Ecra`.
  - Limite: um cliente modificado podia ler as tags nas mensagens `entrar` (públicas). Para segredo a sério: ECDH + AES-GCM (por fazer).
- Sala: `EstadoSala.pirata`/`defPirata`, `definir_pirata`, `comecar` com `jogo: 'pirata'`; ações `pr_noite`, `pr_votar`, `pr_levar`, `pr_votar_ja` (só o líder). Catálogo: `feito: true`, 5–16, com e sem TV.
- Decisões do utilizador: votação do dia = mais votado ("Ninguém" conta; empate no topo = ninguém sai); noite sem escolha dos piratas = ninguém morre; Artilheiro sem escolha em 20 s = não leva ninguém; carta 20 s; visual A + B + C aprovado.
- Decisões tomadas sem o utilizador (confirmar):
  - amanhecer 10 s, resultado do dia 8 s, ecrã do disparo do Artilheiro 8 s;
  - a votação acaba mais cedo quando todos os vivos votaram; voto só uma vez;
  - os piratas sabem quem são os outros piratas (na Identidade); podem escolher outro pirata;
  - só o Médico se pode escolher a si próprio; o Artilheiro também vigia à noite, mas não conta para a vigia;
  - o Artilheiro escolhe depois do amanhecer (ou do resultado do dia); vê-se o fim só depois;
  - pausa abaixo de 3 ligados; sem som do mar (os sons ainda não têm fonte decidida).
- Conteúdo: o jogo não precisa de conteúdo (só textos da interface em `src/i18n/`).
- Testes: `regras.test.ts` (15) + `sala.test.ts` (5, inclui o canal privado com canais falsos). 184 verdes; tsc e lint a 0.
- Verificado no browser (Supabase real, TV + líder + 4 bots): cada um recebe só o seu papel, ao trocar para um bot vê-se o papel dele, noite → amanhecer (Vigia e vigia dos marinheiros certas) → discussão ("Votar já") → votação → prancha → fim com papéis e pontos. Na 1.ª tentativa um resultado privado não chegou; daí o "voltar a pedir" ao mudar de fase.
- Capturas: `info/progresso/6-pirata/` (rota dev `#/demo-pirata?fase=carta|noite|amanhecer|artilheiro|disparo|discussao|votar|resultado|fim&ecra=tv|tel[&eu=j1][&id=1][&semtv=1][&zoom=1.2136]`; Edge headless).
- Próximo: jogo 7, Revolução das Máquinas (visual por decidir: propor 2–3).

## 16/11/2026 — Ideias Mirabolantes (jogo 5)
- `src/jogos/ideias-mirabolantes/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (Eu/Painel sem TV), `comuns.tsx` (`Planta`, `Barras`, `Palco`), `definicoes.tsx`, `conteudo.ts` (lê `conteudo/ideias-mirabolantes.json`: 200 problemas), `ideias.css`, `demo.tsx`.
- Canvas: `pintar`/`Quadro`/`Tela` têm `planta` (papel azul quadriculado; o preto passa a branco). Por omissão nada muda (Mona Lixa intacta).
- Sala: `EstadoSala.ideias`/`defIdeias`, `definir_ideias`, `comecar` com `jogo: 'ideias'`; ações `im_problema`, `im_invencao`, `im_etapa`, `im_acabei`, `im_investir`. Catálogo: `feito: true`, com e sem TV; os a mais de 16 ficam na audiência.
- Decisões do utilizador: visual "planta" aprovado; pitch acaba no tempo ou com "Acabei" na última etapa; investir numa só fase de 30 s no fim, notas não postas perdem-se, acaba cedo quando todos confirmam as 3; empate = todos os empatados +1000 e os autores dos problemas +300; todos escrevem problema e investem (audiência sem pontos); 1 só ronda.
- Decisões tomadas sem o utilizador (confirmar): problema até 80 caracteres; derangement = roda sorteada sobre todos os jogadores (cada apresentador recebe o problema do seguinte); a audiência investe e o dinheiro conta para o inventor; ninguém investe = sem bónus; ninguém inventa = revelação vazia e fim; revelação 12 s; pausa abaixo de 3 ligados; na revelação só vão os traços das vencedoras.
- Testes: `regras.test.ts` (15) + `sala.test.ts` (3). 164 verdes; tsc e lint a 0.
- Verificado no browser: partida inteira sem TV com 2 bots (problema, inventar com desenho, pitch com etapas e "Acabei", investir, revelar) até ao pódio, pontos certos. Com TV: só pela demo e pelo reducer.
- Capturas: `info/progresso/5-ideias-mirabolantes/` (rota dev `#/demo-ideias?fase=problema|inventar|pitch|investir|revelar|fim&ecra=tv|tel[&etapa=0..2][&eu=j1][&semtv=1][&zoom=1.2136]`; Edge headless).
- Próximo: jogo 6, Pirata.

## 16/11/2026 — Bonecos com caras novas (app)
- `src/ui/bonecos.tsx`: `CARAS` (uma por boneco, segue a tabela de `arquitetura.md` → Bonecos): `olhos` (piscam) e `resto` (boca, sobrancelhas, bochechas, olheiras). Feijão e polvo DJ: pálpebra reta a meio; gosma: 3 olhos a piscar juntos; peludo: franja de pelo por cima dos olhos.
- Piscar: duração 6–9 s e atraso diferentes por boneco; parado com `prefers-reduced-motion` (estilo dentro do próprio SVG).
- Teste: `src/ui/bonecos.test.ts` (3). 146 verdes. Lint dos meus ficheiros a 0; `npm run lint` falha em `src/ui/tela.tsx` (da sessão Ideias Mirabolantes, não mexi).
- Captura: `info/progresso/app-bonecos/`.

## 16/11/2026 — Mona Lixa (jogo 4)
- `src/jogos/mona-lixa/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (separadores Eu/Painel sem TV), `comuns.tsx` (moldura dourada, placas, `Palco`), `definicoes.tsx`, `conteudo.ts` (lê `conteudo/mona-lixa.json`: 300 desenhos + 150 falsos), `mona.css`, `demo.tsx`.
- **Canvas partilhado** (para o jogo 5): `src/ui/tracos.ts` (grelha 400×300, 8 cores, 2 grossuras, simplificação RDP, `limparTracos` corta a 30 KB) e `src/ui/tela.tsx` (`Tela` = editor com desfazer/limpar; `Quadro` = mostra e anima traço a traço).
- Sala: `EstadoSala.mona`/`defMona`, `definir_mona`, `comecar` com `jogo: 'mona'`; ações `ml_desenho`, `ml_falso`, `ml_escolher`. Catálogo: `feito: true`, com e sem TV; os a mais de 16 ficam na audiência.
- Decisões do utilizador: visual "museu" do desenho aprovado; a "caixinha ✅/❌" = estado de envio; audiência escolhe sem pontos mas conta como enganada/acertou.
- Decisões tomadas sem o utilizador (confirmar):
  - quem não desenhou a tempo continua a inventar e a escolher nos desenhos dos outros;
  - falsos iguais (sem acentos/maiúsculas/pontuação) juntam-se numa placa e os autores ganham os dois; quem o escreveu não a pode escolher;
  - o falso da casa não se repete se for igual a outro título; com >8 opções, os 7 vão sorteados entre os falsos + a casa;
  - revelação: placas por ordem de menos escolhidas; a da casa só aparece se alguém a escolheu; o verdadeiro no fim;
  - placar no fim de cada rodada (8 s); pausa abaixo de 3 ligados; título editável até 60 caracteres;
  - sem TV, o desenho aparece também no separador "Eu" ao inventar/escolher.
- Testes: `regras.test.ts` (16) + `sala.test.ts` (3). 143 verdes; tsc e lint a 0.
- Verificado no browser: partida inteira sem TV com 2 bots (desenhar, recusa do título igual, placas, revelar) até ao pódio. Com TV: só pela demo e pelo reducer.
- Capturas: `info/progresso/4-mona-lixa/` (rota dev `#/demo-mona?fase=desenhar|inventar|escolher|revelar|placar|fim&ecra=tv|tel[&semtv=1][&zoom=1.2136]`; telemóvel com Edge headless 500 px + zoom).
- Próximo: jogo 5, Ideias Mirabolantes (reaproveita `Tela`/`Quadro`).

## 16/11/2026 — Bots para testar sozinho (app)
- Decisões do utilizador: "+ Bot" **sempre** visível (não só em dev); **só o líder** cria, remove e troca; bots **parados** (sem resposta ao calhas); TV só mostra a marca 🤖.
- Sala (`src/core/sala.ts`): `Jogador.bot`; ações `bot_add` (id `bot-…` e tag gerados no telemóvel do líder), `bot_del` (só no lobby), `como` (o líder age como bot: só `jogo` e `pronto`). Bots ficam sempre ligados e nunca são líderes.
- UI (`src/jogar/Jogar.tsx`): lobby com "🤖 + Bot" e 🤖 nos bonecos (tocar num bot = remover). Em jogo, o líder com bots vê a barra `TrocaJogador` (Eu / Bot 1…) e o aviso "Jogando como X · ← Eu". Tags dos bots em `sessionStorage` (`nob.bots`).
- Testes: `src/core/sala-bots.test.ts` (6). 124 verdes, lint 0.
- Verificado no browser: partida inteira de 50/50 sem TV com 3 bots, até ao pódio. Capturas: `info/progresso/app-bots/` (50/50, Pensa-Dores, Senha do Wi-Fi). Se Vira! precisa de TV: só testado pelo reducer (mesmo caminho `como` → jogo), não no browser.
- Limite: no fim, a agir como bot, não aparecem os botões do líder (voltar a "Eu").

## 16/11/2026 — Se Vira! (jogo 3)
- `src/jogos/se-vira/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (preparar, ◀ ▶, reações, slider de nota), `comuns.tsx` (slide branco, gráficos, pódio), `definicoes.tsx`, `imagens.ts` (GIPHY/Pexels + galeria → WebP 800 px ≤100 KB), `conteudo.ts` (lê `conteudo/se-vira.json`), `sevira.css`, `demo.tsx`.
- Sala: `EstadoSala.sevira`/`defSevira`, `definir_sevira`, `comecar` com `jogo: 'sevira'`; ações `sv_*`. Catálogo: `feito: true`.
- **Só com TV** (decisão do utilizador, segue `arquitetura.md`): sem TV não começa e o menu mostra "Precisa de TV" (`motivo(j, n, semTv)`).
- Imagens: `VITE_GIPHY_KEY` está no `.env` (chave beta grátis, sem prazo, 100 pedidos/hora; conta GIPHY do utilizador, app "NOB Party Games"). **Pexels: emissão de chaves novas suspensa** (16/11): `VITE_PEXELS_KEY` fica vazio e as fotos geradas vêm todas da GIPHY. Pesquisas em cache por termo. Sem chave nenhuma: emoji grande, e o telemóvel só tem Galeria + Link.
- Galeria: vai pelo canal só para a TV (ação `sv_imagem`); a vista publicada nunca leva os dados nem as reações (`extraTv`).
- Decisões tomadas sem o utilizador (confirmar):
  - todos preparam um deck, mesmo com "8 sorteados"; só os decks de quem calha na roda são usados;
  - derangement = roda sorteada: cada apresentador recebe o deck do seguinte;
  - quem não envia: tema sorteado **e sem as imagens** que já tinha posto;
  - slides: o último é sempre a conclusão; as imagens do jogador também levam legenda absurda; gráfico com Q1–Q4 (barras ou pizza);
  - palavras da conclusão (30, pt-BR + en) estão em `conteudo.ts`: o `conteudo/se-vira.json` não as tem;
  - pesquisa GIPHY do jogador também com classificação G (só família);
  - reações: 1 a cada 0,4 s por jogador conta; a audiência (quem entra a meio) também reage e dá nota;
  - slider da nota começa em 3 ⭐; nota só 1 vez; fase acaba quando todos os ligados derem;
  - pausa abaixo de 3 ligados; o apresentador não pode acabar mais cedo.
- Capturas: `info/progresso/3-se-vira/` (rota dev `#/demo-sevira?fase=preparar|tema|apresentar|nota|fim&ecra=tv|tel[&slide=0..5][&papel=apresentador]`).
- 118 testes verdes; tsc e lint a 0.
- `VITE_GIPHY_KEY` também em `.github/workflows/pages.yml` (aprovado pelo utilizador). Falta: Pexels quando reabrir. Regra do utilizador: só serviços grátis, sem free trials.
- Próximo: jogo 4, Mona Lixa (`info/PLANO_JOGOS.md`).

## 16/11/2026 — Senha do Wi-Fi (jogo 2)
- `src/jogos/senha-wifi/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx` (com separadores Eu/Painel sem TV), `comuns.tsx` (router, post-its, fichas), `definicoes.tsx`, `conteudo.ts` (lê `conteudo/senha-do-wifi.json`: 500 palavras, 10 temas), `wifi.css`, `demo.tsx`.
- Visual: router da sala com post-its (○ Brancos creme à esquerda, ● Pretos quase preto à direita; luzes 1–4 acendem na revelação).
- Sala: `EstadoSala.wifi`/`defWifi`, `definir_wifi`, `comecar` com `jogo: 'wifi'`; `mover`/`fechar_equipas` só do líder. Catálogo: `feito: true`.
- Decisões tomadas (o utilizador deixou ao critério; confirmar):
  - pistas por enviar no fim do tempo → "🤖 sem pista" e a ronda segue;
  - resposta sem confirmar no fim do tempo → vale como está; incompleta = errada;
  - própria equipa responde sem o Criptógrafo; interceção = a outra equipa toda;
  - preparação: 🔄 1× por palavra, acaba com metade de cada equipa em Pronto ou 45 s;
  - pausa se uma equipa ficar com menos de 2 ligados; revelação dura 8 s;
  - palavras e código vão na vista pública indexados pela tag secreta (canal privado só no Pirata).
- Capturas: `info/progresso/2-senha-wifi/` (rota dev `#/demo-wifi?fase=palavras|cripto|resposta|revelar|fim&ecra=tv|tel[&semtv=1]`).
- 93 testes verdes; tsc e lint a 0.
- Próximo: jogo 3, Se Vira! (`info/PLANO_JOGOS.md`).

## 16/11/2026 — Pensa-Dores (jogo 1) + modo sem TV
- `src/jogos/pensa-dores/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx`, `definicoes.tsx`, `comuns.tsx`, `pensa.css`, `conteudo.ts` (lê `conteudo/pensa-dores.json`: 400 normais + 60 de final).
- Visual escolhido: **B** = quadro de giz azul-noite com moldura creme e coral; telemóvel a escrever = carteira de madeira + balão + post-it.
- Decisões tomadas sem estar no `.md` (confirmar): ×2 só na última ronda normal (com 2+ rondas); votar na final dura 2× o tempo de votar; pausa abaixo de 3 ligados; o telemóvel vota pela posição (`#0`, `#1`…), a TV traduz para o autor.
- Sala genérica: `EstadoSala.pensa`/`defPensa`, `comecar` com `jogo`, `definir_pensa`.
- **Modo sem TV**: início → "Criar party" → "Tenho TV" (`#/tv`) ou "Sem TV" (`#/criar`). Sem TV, o telemóvel do criador é o host e joga como um jogador normal; o líder tem "Escolher jogo" (`src/jogar/MenuJogos.tsx`: vertical, sem vídeo, opções do jogo). Tutorial só se o líder marcar "Mostrar tutorial antes de jogar": passa a todos 15 s (vídeos por fazer), o líder pode "Pular".
- Falta no sem TV: separador "Painel" (o que a TV mostraria) para o 50/50 e o Pensa-Dores.
- Capturas: `info/progresso/1-pensa-dores/` (rota dev `#/demo-pensa?fase=…&ecra=tv|tel`, Edge headless).
- 73 testes verdes; tsc e lint a 0.
- Próximo: jogo 2, Senha do Wi-Fi (`info/PLANO_JOGOS.md`).


Estado (2026-11-13): MVP web do 50/50 jogável, só no browser, testado de ponta a ponta (TV + 3 jogadores em separadores, Supabase real).

Feito:
- Vite + TS + Preact (`app/index.html` → `src/main.tsx`; a raiz `index.html` é o protótipo antigo e não foi alterada).
- `src/core/`: `sala.ts` (reducer da sala), `canal.ts` (Supabase Broadcast + Presence), `ligacao.ts` (hooks `useHost` / `useCliente`), `i18n.ts`, `ids.ts`.
- `src/jogos/5050/`: `regras.ts` (reducer puro), `tv.tsx`, `telemovel.tsx`, 60 frases pt-BR + 60 en.
- Feito depois: Líder (passa a liderança tocando num jogador), nomes únicos (quem tem o nome de um desligado volta a ser essa pessoa; nome de alguém ligado leva um número), código fixo em baixo, vibração ao mudar de fase, olhos dos bonecos a piscar.
- Design v2 (segundo `arquitetura.md` → Ecrãs/Bonecos e `meio-a-meio.md` → Visual):
  - 18 bonecos rabiscados em `src/ui/bonecos.tsx`;
  - ecrã inicial B;
  - escolha de boneco em grelha 6×3, com os já escolhidos esbatidos e únicos por party;
  - lobby do telemóvel: lápis + popup, nome editável, Pronto, comando da TV do líder (D-pad, OK, Voltar, Menu, Recarregar);
  - lobby da TV: menu de jogos com destaque, lista, pesquisa, filtros e esbatidos com o porquê (`src/core/jogos.ts`), e faixa com QR + código + bonecos;
  - 50/50: balança meio 3D (relógio no eixo, bonecos caem um a um), botões vermelho/azul editáveis, votar com 2 botões gigantes, ⓘ.
- Conteúdo: lê `conteudo/<jogo>.json` `{id, pt, en, tags}`, com reserva em `src/jogos/5050/conteudo.json`.
- Ecrã de teste BLE "NPN": Definições → tocar 7× na versão → "NPN (teste)", só no Android. Plugin Kotlin em `android/app/src/main/java/app/nob/party/npn/`. Gradle 9.2.1 (o JBR do Android Studio é Java 25).
- Capturas: `info/progresso/0-mvp/`. Script Playwright (Edge do sistema) fora do repo, no scratchpad da sessão.
- Falta: som na TV, modos rápido/votação/torneio, Histórico, Como jogar, Definições por grupos, vídeos dos jogos, `VITE_LINK_JOGAR` (link do GitHub Pages para o QR).
- 41 testes Vitest verdes; tsc e lint a 0.
- Supabase: organização "NOB", projeto `nob` (eu-north-1). `.env` com o URL e a chave publishable (está no `.gitignore`).

Como testar:
- `npm run dev`, depois abrir `http://localhost:5173/#/tv` (TV).
- Jogadores: `#/jogar?sala=CODIGO&eu=1`, `&eu=2`… (`eu` dá um id diferente a cada separador). Também se joga noutro telemóvel na mesma rede, pelo IP que o Vite mostra.

Falta:
- APK: `npm run build`, `npx cap sync android`, depois `gradlew assembleDebug` com `JAVA_HOME` = JBR → `dist-apk/nob-debug.apk` (gerado a 13/11, design v2 + NPN). Falta testar em telemóveis reais.
- e2e com Playwright no repo.
- 300 frases (há 60 por idioma).
- Publicar no GitHub Pages: o build usa `base: './'`, por isso basta publicar `dist/`.

## Coordenação (sessão-mãe de trabalho, 16/11)
- mvp-nob: acabada e arquivada. Pensa-Dores ✅ (73 testes verdes, lint 0; capturas em `info/progresso/1-pensa-dores/`).
- Próximo: `Jogo · Senha do Wi-Fi` (jogo 2 de `info/PLANO_JOGOS.md`). Está proposto como cartão (task `task_5a47743e`) e **à espera do clique do utilizador**. Um jogo de cada vez.
- O utilizador tem de: clicar no cartão do jogo 2; testar `NOB_v0.1.0.apk` num telemóvel real; rever o conteúdo gerado (`conteudo/`, `src/jogos/*/conteudo.json`).
- Por fazer, para a filha `App · Menus e ecrãs` (não pode correr ao mesmo tempo que um jogo que mexa em `src/core/`): fechar o núcleo v3 (QR, D-pad, menu com pesquisa/filtros, `seq` + `snapshot`, e2e Playwright, GitHub Actions + keep-alive do Supabase, separador "Painel" do modo sem TV), modos rápido/votação/torneio, histórico, definições.
- APK a pedido: `NOB_vX.Y.Z.apk` na Área de Trabalho.

## 25/11 — passagem de sessão
- Ragerob: equilíbrio das cabeças e controlo 15 s feitos (sem commit). Leilão ao vivo, botões visuais e apostas por pódio em curso na sessão "Ragerob: leilão ao vivo e botões visuais"; não tocar em `src/jogos/ragerob/` enquanto trabalha.
- Novo jogo por decidir: `info/NOVO_JOGO.md`. Duelo de Rabiscos (magos): `info/jogos/guerra-de-desenhos.md`; regras aprovadas (25/11); plano aprovado (25/11), sem (P); artes na sessão "Duelo de Rabiscos: artes simples"; fase 1 (regras) e artes/cartas feitas, sem commit; decisões no fim do `.md`; fase 2 em sessão própria (25/11).

## Ícones dos jogos (26/11/2026)
- Um a um, pela ordem de PLANO_JOGOS.md: SVG em src/ui/icones/<id>.svg, aparece sozinho (src/ui/IconeJogo.tsx) no menu TV e telemóvel.
- Feito: pensa (A, cérebro de giz), wifi (B, router), sevira (C, slide ?), mona (A, retrato), ideias (B, lâmpada c/ hélice), pirata (B, navio ao luar), maquinas (D, traidor no meio), rei (livro iluminado + dragão; estilo manuscrito medieval pedido pelo utilizador). ragerob (croc vs rino, robôs reais do jogo). semjuizo (A, martelo e pato). duelo (varinha de madeira + raposa a meio). 5050 (A, meio a meio). TODOS os ícones feitos. Ficheiro = id do registo.
- Menu TV: 1 coluna com scroll, letra maior (estilo.css .tv-lobby/.lista-jogos).
- Montra (só dev): `npm run dev` → `localhost:5173/#/montra?jogo=<id>&n=6&semtv=0`. Joga sozinho com bots (motor de ia.test.ts) e mostra TV + 3 telemóveis em cada fase. src/montra/Montra.tsx. Usar para rever designs sem gastar tokens. 18/12: `VOLTAS` força as fases que os bots não alcançam (Máquinas veto, Sem Juízo provas/objecao/testemunha/juri com 2 humanos parados h-1/h-2, Ragerob montar numa 2.ª volta em modo Pilotos, Duelo lobo); teste `src/montra/montra.test.ts`.

## Telemóvel sem scroll (360×640) — feito (27/11)
- Regra: em 360×640 o fundo do conteúdo (sem o padding do `.pag` nem o que é fixo) ≤ 600 px; em Pirata, Máquinas e Rei acaba antes do botão fixo (Identidade / Mostrar, ~530 px).
- Teste: `e2e/tel-scroll.spec.ts` (155 casos: todas as fases, com e sem TV, vários papéis). Lobby, menu de jogos e 5050 medidos pelo fluxo real (criar sala + bots), sem teste fixo.
- Antes: 35 de 123 ecrãs passavam do limite (wifi cripto 1128, ideias investir 1243, mona revelar 1097, pirata votar 924, menu de jogos 1345, lobby c/ 12 927). Depois: todos cabem.
- Como: `src/ui/estilo.css` (`.pag:not(.tv)` gap/margens menores, `.botao.grande` mais baixo, placar compacto e em 2 colunas com 7+, lobby com o boneco ao lado do nome, menu de jogos em grelha de 3); listas de jogadores em 2 colunas (pirata, maquinas, rei); o que não cabe vai para popup: `src/ui/verPopup.tsx` (`BotaoPopup`, na revelação final do Pirata e do Rei sem TV) e os históricos 📶 do Wi-Fi.
- Perdeu-se no telemóvel: slogan e autor no investir das Ideias; a mesa das provas na revelação do Sem Juízo sem TV.
- Lobby da TV: a lista de jogos é um menu, pode rolar (1 coluna, letra grande; `e2e/medir.ts` ignora `.lista-jogos ol`). Cada jogo só com ícone + nome. À esquerda: vídeo (lugar do futuro vídeo) e por baixo a `.caixa-jogo` com nome, resumo, 👥/⏱ e o ⚠ motivo. Rodapé sem as letras pequenas ("Esperando jogadores…", "O líder escolhe…").
- Regra do utilizador: menus e listas de escolha podem dar scroll; os ecrãs de jogo não.
- 50/50 tem demo: `#/demo-5050?fase=escrever|mostrar|votar|revelar|placar|fim&ecra=tv|tel[&n=3..16][&eu=j1][&semtv=1]`; está em `tv-scroll` e `tel-scroll`.

- 15/12: entrar por código falhava em alguns telemóveis (QR ok). Causa provável: o campo reescrevia o valor (maiúsculas) a meio da escrita → Gboard/iPhone duplicavam letras. Corrigido em `src/main.tsx` (input guarda o texto bruto; autoCorrect off). Por confirmar em iPhone real. Se persistir: separadores antigos do Safari (sem aviso de versão) e 6 s até "sala não encontrada" com rede fraca.
- 15/12 (ligação): espera 15 s antes de "sala não encontrada" (canal Supabase 20 s); `src/core/canal.ts` refaz o canal ao voltar do bloqueio (>3 s escondido) ou quando a rede volta (faixa "Conectando de novo…"); "Compartilhar link" no popup do código (link com k, como o QR); ecrã sala não encontrada com o código + Tentar de novo / Corrigir código (`#/?codigo=`); aviso de versão nova (`versao.json` gerado no build, `src/ui/versaoNova.tsx`). Textos em `src/ui/ligacaoTextos.ts`. e2e: `e2e/ligacao.spec.ts`.
