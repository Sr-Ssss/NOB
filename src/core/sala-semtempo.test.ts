import { describe, expect, it } from 'vitest';
import { SEM_FIM_S, infinito, rotuloTempo } from './jogo';
import { novaSala, reduzSala, type EstadoSala } from './sala';

function com(n: number): EstadoSala {
  let s = novaSala('ABCD', 'pt-BR');
  for (let i = 1; i <= n; i++) s = reduzSala(s, { tipo: 'entrar', id: `j${i}`, nome: `Nome${i}`, avatar: i, tag: `t${i}` }, i);
  return s;
}

describe('tempo infinito (opção ∞ nas listas de tempo)', () => {
  it('rótulo', () => {
    expect(rotuloTempo(SEM_FIM_S, ' s')).toBe('∞');
    expect(rotuloTempo(60, ' s')).toBe('60 s');
  });

  it('50/50 com escrever = ∞: não acaba pelo tempo; fecha quando todos enviam', () => {
    let s = reduzSala(com(4), { tipo: 'definir', id: 'j1', def: { escrever: SEM_FIM_S } }, 10);
    s = reduzSala(s, { tipo: 'comecar', id: 'j1', jogo: '5050' }, 1000);
    expect(infinito(s.jogo!.terminaEm - 1000)).toBe(true);
    s = reduzSala(s, { tipo: 'tick' }, 3_600_000);
    expect(s.jogo!.fase).toBe('escrever');
    for (let i = 1; i <= 4; i++) s = reduzSala(s, { tipo: 'jogo', acao: { tipo: 'enviar', id: `j${i}`, texto: `Pergunta ${i} ___?`, a: 'sim', b: 'não' } }, 3_600_100 + i);
    expect(s.jogo!.fase).not.toBe('escrever');
    // a fase seguinte (mostrar) tem relógio normal
    expect(infinito(s.jogo!.terminaEm - 3_600_200)).toBe(false);
  });

  it('sem ∞, o relógio é o normal', () => {
    const s = reduzSala(com(4), { tipo: 'comecar', id: 'j1', jogo: '5050' }, 1000);
    expect(infinito(s.jogo!.terminaEm - 1000)).toBe(false);
  });
});
