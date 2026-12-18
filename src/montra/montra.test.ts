import { expect, test } from 'vitest';
import { jogoEmCurso } from '../core/registo';
import { simularTudo } from './Montra';

/** fases que os bots sozinhos não alcançam: a montra força-as (`VOLTAS` em Montra.tsx) */
const PRECISA: [string, number, string[]][] = [
  ['ragerob', 6, ['montar']],
  ['duelo', 4, ['lobo']],
  ['maquinas', 5, ['veto']],
  ['maquinas', 10, ['veto']],
  ['semjuizo', 6, ['provas', 'objecao', 'objecao_res', 'testemunha', 'juri']],
];

test.each(PRECISA)('montra: %s com %i mostra %j', (jogo, n, fases) => {
  const vistas = new Set(simularTudo(jogo, n, false).map((f) => jogoEmCurso(f.s)?.g.fase));
  for (const f of fases) expect(vistas).toContain(f);
});
