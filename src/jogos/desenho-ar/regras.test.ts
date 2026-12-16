import { describe, expect, it } from 'vitest';
import { DEF_PADRAO_AR, novoAr, reduzAr, vistaAr } from './regras';

describe('Desenho no Ar', () => {
  it('acaba quando o tempo acaba', () => {
    const e = novoAr(['a', 'b'], DEF_PADRAO_AR, 0);
    expect(e.fase).toBe('desenho');
    expect(reduzAr(e, { tipo: 'tick' }, 1000).fase).toBe('desenho');
    expect(reduzAr(e, { tipo: 'tick' }, DEF_PADRAO_AR.segundos * 1000).fase).toBe('fim');
  });
  it('o líder pode acabar antes', () => {
    const e = novoAr(['a'], DEF_PADRAO_AR, 0);
    expect(reduzAr(e, { tipo: 'ar_acabar', id: 'a' }, 10).fase).toBe('fim');
  });
  it('a vista leva só fase, tempo, participantes e opções', () => {
    expect(Object.keys(vistaAr(novoAr(['a'], DEF_PADRAO_AR, 0))).sort()).toEqual(['def', 'fase', 'participantes', 'terminaEm']);
  });
});
