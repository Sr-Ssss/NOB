/** colunas e linhas de uma grelha de `n` células num ecrã 16:9 (para `grid-template-columns: repeat(colunas, 1fr)`) */
export function dimGrelhaTV(n: number, razao = 16 / 9): { colunas: number; linhas: number } {
  const colunas = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(Math.max(1, n) * razao))));
  return { colunas, linhas: Math.ceil(Math.max(1, n) / colunas) };
}

/**
 * Grelha de bonecos na TV que escala com o nº de jogadores (até 16+) e nunca sai do ecrã nem faz scroll.
 * A TV desenha num ecrã virtual de 1920×1080 (palco.tsx): dá a área livre e o nº de células e recebe o lado (px)
 * da maior célula quadrada que ainda cabe tudo. Usar com a classe `.grelha-tv` no contentor (centra e corta o excesso).
 *
 * `extraAlt`: altura a mais por célula, em múltiplos do lado (ex.: 0.35 = espaço do nome por baixo do boneco).
 */
export function tamGrelhaTV(n: number, opc: { larg?: number; alt?: number; max?: number; min?: number; folga?: number; extraAlt?: number } = {}): number {
  const { larg = 1700, alt = 560, max = 220, min = 40, folga = 24, extraAlt = 0 } = opc;
  const total = Math.max(1, n);
  let melhor = min;
  for (let colunas = 1; colunas <= total; colunas++) {
    const linhas = Math.ceil(total / colunas);
    const lado = Math.min((larg - folga * (colunas - 1)) / colunas, (alt - folga * (linhas - 1)) / (linhas * (1 + extraAlt)));
    if (lado > melhor) melhor = lado;
  }
  return Math.floor(Math.min(max, melhor));
}
