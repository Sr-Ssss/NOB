# Rabiscos ✅ planeado
Desenha algo secreto; os outros inventam títulos falsos; todos tentam adivinhar o verdadeiro.

- Jogadores: 3–16.

## Definições (VIP)
| Opção | Valores | Padrão |
|---|---|---|
| Rondas | 1 · 2 · 3 | 2 (≥9 jogadores: 1) |
| Desenhar | 45 · 75 · 120 s | 75 s |
| Inventar | 30 · 40 · 60 s | 40 s |
- Fixos: escolher 20 s, revelar ~10 s.

## Fluxo
1. **Desenhar**: título sorteado (editável), desenho no telemóvel, Enviar + caixinha ✅/❌. Quem não enviar fica fora dessa ronda.
2. Para cada desenho:
   - **Inventar**: título falso. Se for igual ao verdadeiro, a app pede outro.
   - **Escolher**: o verdadeiro + os falsos + 1 falso da casa.
     - Com >8 jogadores, a TV mostra no máximo 8: o verdadeiro + 7 sorteados.
     - Ninguém pode escolher o próprio; o autor não vota.
   - **Revelar**: um título de cada vez; o verdadeiro fica para o fim.
3. Placar.

## Pontos
- Acertar no verdadeiro: +1000.
- Título falso: +500 por cada pessoa enganada.
- Autor: +1000 por cada pessoa que acertou (como no Drawful 2; a regra "todos acertaram = 0" saiu a 10/12).

## Canvas (partilhado com Invenções Inúteis)
- 8 cores, 2 grossuras, desfazer e limpar. Formato 4:3.
- Traços simplificados (≤ 30 KB). A TV redesenha com animação.

## Revisão de ecrãs (03/12)
- Telemóvel de pé: tela na largura toda e as 12 cores numa fila por baixo (cores em `src/ui/tela.css`, para todos os jogos de desenhar; largura toda da Mona em `mona.css`); 390 px de largura → tela de 358×269 (antes 296×222).
- Lupa 🔍 na Tela partilhada (`src/ui/tela.tsx`/`tela.css`; também Ideias e Duelo): liga/desliga, fica lembrada (`localStorage nob:lupa`), desligada no início. Ao desenhar, um círculo por cima do dedo (por baixo junto ao topo) mostra a zona ampliada 2× com uma mira; some ao levantar o dedo. Ícone em traço (cor dos outros símbolos), botão laranja quando ligada. Aprovado.

## Visual — "museu"
- **TV**: fundo nas cores da app; o desenho aparece numa **moldura dourada** como obra-prima; os títulos aparecem como **placas de museu**; na revelação, os bonecos ficam junto à placa que escolheram.
- **Telemóvel**: desenhar = tela branca 4:3 com as ferramentas em baixo; inventar = caixa de texto + Enviar; escolher = **placas de museu grandes** em lista (a própria a cinzento). Cores da app, código em baixo.

## Design novo (02/12, aprovado — direção A "Autêntico ou Falso?")
Maquetes: `prints-montra/proposta-mona-galeria.html` (**escolhida**), recusadas `-leilao`, `-atelier` (+ `.png`; comum em `proposta-mona-comum.js`, gerar com `node prints-montra/proposta-mona.mjs <nome>`). Capturas do demo: `node prints-montra/prints-mona.mjs tv|tel [fases]`.
- **TV — "Autêntico ou Falso?"**: parede bordô com padrão ténue, chão de madeira, holofote sobre a obra, moldura dourada ornamentada, cordão de veludo à frente; títulos em **placas de latão numeradas**; relógio redondo; bonecos com ✓ em baixo.
- **Revelar (aprovado 02/12)**: título "Qual era o verdadeiro?"; placas em grelha 3×2 (uma a uma, a verdadeira no fim). **Sem texto extra nem carimbos**: o avatar do dono da frase num círculo no lugar do número; falsa = placa **vermelha**, verdadeira = **verde** com brilho; pontos num comprimido no canto (+500 verde / +1000 dourado). Dentro da placa, por baixo de uma linha, os bonecos de quem votou (sem nomes). Muitos votos: ≤4 numa fila grande; 5–10 em duas filas de 5 menores; >10 mostra 9 + "+N". Frase em letra grande e escura (pedido 02/12). (Recusado: lista em linhas com colunas Autor/Votaram; carimbos FALSO/AUTÊNTICO; rótulos "por"/"votaram nesta".)

- **Letra das placas (TV e telemóvel, aprovado 02/12)**: "desenhada" — enchimento **branco** (só o título do "Desenhe:" no telemóvel fica dourado-alaranjado `#f0a830`) com contorno grosso **preto** (pedido 02/12; antes era colorido); a própria a cinzento. Espaçamento de letras/palavras um pouco maior.
- **Restantes ecrãs (maquete `proposta-mona-final.html`, aprovado 02/12)**: TV desenhar = uma moldura pequena por jogador (tapada com pano de veludo = enviou, vazia com pincel = a desenhar) + boneco num círculo com ✓ + nome; TV inventar = obra à esquerda + placa por jogador (boneco, nome, "…" a escrever / linhas + ✓); fim = `PodioEscada` + restantes em placas + Outra vez / Menu. Telemóvel (`var(--fundo)`): desenhar = título numa placa com ✎ + tela em moldura dourada fina + ferramentas; inventar = placa com caixa de texto; escolher = placas 2 colunas (a própria a cinzento, escolhida com orla coral + ✓); espera = moldura tapada + holofote + cordão + "Olhem para a TV"; fim = `PodioEscada` + lista.

- **Aplicado (02/12, sem commit)**: `comuns.tsx` (`Titulo` com relógio, `Moldura`, `MolduraMini` tapada/pincel, `Placa` com círculo, `PlacaRevelada` + `Votos`, `PlacarMona` = `PodioEscada`, `fraseMona`; saiu `Topo`), `tv.tsx` (`.ml-sala` + fim com pódio), `telemovel.tsx` (letra desenhada, tela com moldura dourada, moldura tapada nos ecrãs de espera com TV, `PodioEscada`, "Fim! X venceu!"), `mona.css` (reescrito; `var(--fundo)` no telemóvel; `.ml-letra` = contorno preto por `text-shadow`), i18n `mlRevelarTv`, `mlVenceu`, `mlOlheTv`. `regras.ts` e `src/ui/tela.tsx` intactos. Lint 0, `npm test` verde, e2e tel/tv-scroll mona 24/24. Capturas: `prints-montra/mona-novo-tv.png`, `mona-novo-tel*.png`.

## Conteúdo
- 300 títulos para desenhar + 150 falsos da casa, família.

## Pausa
- Pausa abaixo de 3 participantes ligados; a audiência não conta (18/11). O mesmo nas Ideias Mirabolantes.

## Sem emojis (11/12)
- `icones.tsx` com `Icone({n, tam, cls})` (1.4em, `verticalAlign: -0.4em`): `museu` (placa da casa sem dono, antes 🏛), `feito` (visto verde com aro dourado, "Enviado!", antes ✅), `paleta` ("é o teu desenho", antes 🎨). Estilo galeria: tinta `#2c2117`, ouro/latão. `espero()` no telemóvel aceita JSX.
