# Operação N.P.N. (No One Poisons No One)

Fonte original: `Downloads\Operacao_NPN_Regras_OFICIAL_v2.docx` (já passado todo para aqui a 16/12). **Este ficheiro é a fonte de verdade**; onde difere do docx, vale o que está aqui.

**Estado (16/12/2026): regras fechadas e aprovadas.** Próximo passo: implementação (sessão de jogo própria).

## Requisito central
- **A vítima não pode saber quem a atacou.** Por isso a deteção tem de ser passiva (no bolso, sem gesto visível). QR / gesto explícito: **rejeitado**.
- Caminho técnico: BLE na app nativa Android (ver `info/regras/proximidade.md`).
- **iPhone (decidido 16/12): por enquanto não joga.** Rejeitados: browser (sem Bluetooth), câmara, som (o tom ouve-se), app iOS (paga ou sideload a cada 7 dias), Android velho emprestado e porta-chaves iTag.

## Agora: só o ecrã de teste "NPN" (Android, em desenvolvimento) — decidido 13/11
- O jogo NPN fica parado. Só se faz um ecrã de teste para ver se os telemóveis se encontram e se o alcance está certo.
- Onde: botão "NPN (teste)" escondido nas Definições; só aparece em builds de desenvolvimento ou com um interruptor de dev.
- O que faz: anuncia e faz scan por BLE (plugin nativo Kotlin, em foreground service, para funcionar com o ecrã desligado).
- Lista dos telemóveis NOB encontrados: nome, RSSI atual, mediana de 3 s e estado **PERTO / LONGE**. Vibra quando um telemóvel passa a PERTO.
- **Slider de alcance** (−50 a −90 dBm, padrão −65) para afinar o limite de PERTO à mão.
- Contra o ruído (decidido por mim): mediana de 3 s. Entra em PERTO acima do limite e só sai 4 dB abaixo (histerese), para não estar sempre a mudar.
- Boa prática: botão "Exportar registo" que guarda em CSV (hora, telemóvel, RSSI, distância anotada). Assim compara-se o alcance por modelo de telemóvel.
- Permissões: Android 12+ pede `BLUETOOTH_SCAN/ADVERTISE/CONNECT`; Android ≤11 precisa da Localização.

## Decisões (planeamento de 13/11)
- Android only. Modo NPN dentro da app NOB. Plugin nativo Kotlin: BLE em foreground service + MediaSession com VolumeProvider para apanhar o volume com o ecrã desligado (sem AccessibilityService, que a Play recusa). As regras correm no servidor (Supabase), não no telemóvel do criador.
- Duração: ver "Definições" abaixo.
- **Ação = 2 cliques no volume** com o ecrã desligado. 1 vibração curta = alguém ao alcance com a habilidade pronta; 2 vibrações = feito. Alvo = o mais próximo (RSSI mais forte). "Escolher da lista" fica como alternativa.
- Resultados (sintomas, scan, interceção) chegam com atraso aleatório de 1–4 min. Ninguém é eliminado.
- **Vitória: individual, por pontos.** Ganha quem tiver mais pontos no fim (o Assassino pode "perder" e mesmo assim ganhar). **Sem facção vencedora.**
- Gambler aposta se o Assassino vai ser intercetado (+50 se acertar). Apoiante N.P.N.: +20 se o Assassino for intercetado. Apoiante L.P.E.: +20 se nunca for.

## Sorteio
- Mínimo 4 jogadores. `P` = n.º de jogadores; `N = max(5, 100/P)`.
- 4–5 jogadores: 1 Assassino + 1 Agente, resto civis.
- 6+: 1 Assassino, 1 Ajudante (L.P.E.) + 1 Agente, 1 Detetive (N.P.N.), resto civis.
- **Todos os civis** recebem um papel especial ao acaso (aprovado 16/12). Pares (Político + Guarda-costas, Rivais) só saem juntos, se houver 2 lugares.
- Cobra (e papéis que dependem do Ajudante/Detetive) só com 6+.

## Papéis principais
| Papel | Facção | Ferramenta | Cooldown |
|---|---|---|---|
| Assassino | L.P.E. | Seringa letal: infeta. Dá POSITIVO no scanner. | 2 min |
| Ajudante | L.P.E. | Seringa falsa: dá sintomas, não infeta. Dá NEGATIVO no scanner. | 5 min |
| Detetive | N.P.N. | Scanner: POSITIVO no Assassino e em quem levou qualquer seringa. | 5 min |
| Agente | N.P.N. | Interceção: se acertar no Assassino ou Ajudante, a seringa dele fica desligada para sempre. Errar não custa pontos. | 10 min |

## Papéis especiais (civis)
- **Gambler**: no início aposta se o Assassino vai ser intercetado. Acerta: +50.
- **Apoiante N.P.N.**: +20 se o Assassino for intercetado. **Apoiante L.P.E.**: +20 se nunca for.
- **Cobra**: +30 se levar as duas seringas (letal e falsa).
- **Sobrevivente**: +20 se acabar sem levar nenhuma seringa (acumula com os +10 base).
- **Suspeito**: +20 se o Agente o intercetar por engano.
- **Político**: +20 se esteve 5 s ao alcance de ≥60% dos jogadores (sem botões).
- **Guarda-costas** (par do Político): +20 se o Político não for infetado nem intercetado.
- **Rivais** (par): cada um +20 se o rival for infetado e ele não.

## Pontuação
- Civil: `N/2` (ele e o outro) por 10 s ao alcance de alguém; o **mesmo par só volta a contar passados 15 min** (aprovado 16/12). +10 se acabar sem ser infetado.
- Os 4 papéis principais não ganham a passiva, mas o ecrã finge que ganham (para não se denunciarem).
- Assassino: +N por pessoa infetada; +2N se infetar o Agente ou o Detetive.
- Ajudante: 50% dos pontos do Assassino + N por cada inocente intercetado por engano pelo Agente.
- Agente: +N por cada sobrevivente limpo no fim; +2N por acertar no Assassino ou Ajudante.
- Detetive: 50% dos pontos do Agente + N por cada leitura POSITIVA (1 vez por pessoa).
- Batata Quente: −10 a quem a tiver no fim.

## Batata Quente com BLE (aprovado 16/12)
- Passa **sozinha** a quem ficar 10 s ao alcance (PERTO) de quem a tem. Ninguém carrega em nada.
- Quem a recebe sente 3 vibrações. Não volta a quem a passou nos 2 min seguintes.
- Ninguém vê quem a passou. Quem a tiver no fim perde 10.

## Calibração do Bluetooth (aprovado 16/12)
- Ritual no início: todos põem os telemóveis juntos na mesa 10 s. A app mede o sinal de cada um e acerta a diferença de cada modelo sozinha.
- O criador só escolhe o alcance: **Curto / Médio / Longo** (~1 / 2 / 4 m), padrão Médio.
- Mantém-se a mediana de 3 s e a histerese de 4 dB do ecrã de teste.

## Design (aprovado 16/12)
- Pedido do utilizador: **aparelho de espionagem antigo**, ecrã de LEDs verdes (monocromático, fundo preto).
- Decidido por mim: telemóvel = aparelho de bolso (caixa metálica com botões desenhada à volta do ecrã); TV = o monitor grande do mesmo aparelho.
- Letra de pixels/matriz de pontos, linhas de varrimento leves, só verde (claro/escuro). Bonecos desenhados em pontos verdes. Sem emojis.
- No fim, a TV "imprime" o relatório: quem atacou quem, por ordem, e o pódio.

## Definições (aprovado 16/12, só o criador mexe)
- Duração: 30 / 60 / 90 / 120 min (padrão 60).
- Alcance: Curto / Médio / Longo (padrão Médio).
- Batata Quente: ligada / desligada (padrão ligada).
- Papéis sorteados sozinhos pelo n.º de jogadores.
