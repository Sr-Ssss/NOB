# Desenho no ar (teste) — base da futura batalha de magos

Criado a 16/12/2026. Só teste: sem party, sem pontos. Quando virar jogo: batalha de magos (feitiços desenhados no ar).

## Como abrir
- **Na lista de jogos** (16/12): "Desenho no Ar (teste)", 1–8 jogadores, duração 2 / 5 min / ∞; o líder tem "Acabar". Id `ar` (`src/jogos/desenho-ar/`: regras só com tempo e fim; ecrãs usam `QuadroAr` / `VarinhaAr`). Mínimo 1 jogador: por isso a sala já deixa escolher jogo com 1.
- Fora da party: Definições → tocar 7× na versão (modo dev) → "Desenho no ar (teste)". Ou direto: `#/ar`.
- TV: "Ser a TV" (`#/ar?ecra=tv`) mostra código + QR. Telemóvel: lê o QR (`#/ar?c=CODIGO`) ou escreve o código.
- iPhone e Android, pelo browser (HTTPS). Botão "Ativar movimento" pede a licença (iOS e Chrome novo pedem).

## Como funciona
- Giroscópio (`devicemotion.rotationRate`), como um rato no ar: virar para os lados = X, inclinar = Y. 50° = ecrã inteiro (`GRAUS_ECRA`).
- "Virar para os lados" usa a gravidade como vertical: serve com o telemóvel deitado ou de pé. O iOS dá a gravidade com o sinal trocado (corrigido).
- Segurar o dedo na área grande = caneta em baixo. "Centro" volta o ponteiro ao meio. "Limpar" apaga só os traços desse jogador.
- Pacotes de pontos a cada 100 ms pelo canal `sala:ar-CODIGO`, evento `acao` (~10 mensagens/s por jogador, cabe no Supabase grátis).
- TV: traço com brilho (LED) na cor do jogador + círculo do cursor.
- Celular (16/12, escolha do utilizador: "só cópia no ecrã", sem câmara): quadro preto 16:9 em cima com o próprio traço e o cursor (cheio com a caneta em baixo). "Limpar" apaga também a cópia.
- Brave bloqueia os sensores de movimento por defeito: as mensagens de erro dizem para permitir "Sensores de movimento" nas configurações do site.
- Interruptores "inverter ←→ / ↑↓" no telemóvel: para afinar se algum modelo mexer ao contrário.

## Ficheiros
- `src/ar/ponteiro.ts` (+ teste), `src/ar/Ar.tsx`, `src/ar/ar.css`; rota em `src/main.tsx`; link dev em `src/ui/Definicoes.tsx`.

## Por testar em telemóveis reais
- Direção dos eixos (iPhone e Android) e sensibilidade (50°).
- Desvio do ponteiro com o tempo (usar "Centro").
- Atraso até à TV.
