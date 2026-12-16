import { describe, expect, it } from 'vitest';
import { ALTURA_TV, CENTRO, CORES, GRAUS_ECRA, Pacotes, corDe, mover } from './ponteiro';

describe('mover', () => {
  it('virar para a esquerda leva o ponteiro para a esquerda; inclinar para cima leva-o para cima', () => {
    const p = mover(CENTRO, 100, 100, 0.1);
    expect(p.x).toBeCloseTo(0.5 - 10 / GRAUS_ECRA);
    expect(p.y).toBeCloseTo(0.5 - 10 / (GRAUS_ECRA * ALTURA_TV));
  });
  it('não sai do ecrã', () => {
    expect(mover(CENTRO, -1000, 1000, 0.4)).toEqual({ x: 1, y: 0 });
  });
  it('ignora leituras inválidas e pausas longas', () => {
    expect(mover(CENTRO, NaN, 5, 0.1)).toBe(CENTRO);
    expect(mover(CENTRO, 5, 5, 0)).toBe(CENTRO);
    expect(mover(CENTRO, 5, 5, 2)).toBe(CENTRO);
  });
});

describe('Pacotes', () => {
  it('junta pontos e só os entrega passado o intervalo', () => {
    const pk = new Pacotes(100);
    pk.juntar({ x: 0.1234, y: 0.5 }, true);
    expect(pk.tirar(1000)).toEqual([[0.123, 0.5, 1]]);
    pk.juntar({ x: 0.2, y: 0.5 }, false);
    expect(pk.tirar(1050)).toBeNull();
    expect(pk.tirar(1100)).toEqual([[0.2, 0.5, 0]]);
    expect(pk.tirar(1300)).toBeNull();
  });
  it('ignora pontos repetidos', () => {
    const pk = new Pacotes(0);
    pk.juntar({ x: 0.5, y: 0.5 }, true);
    pk.juntar({ x: 0.5, y: 0.5 }, true);
    pk.juntar({ x: 0.5, y: 0.5 }, false);
    expect(pk.tirar(1)).toHaveLength(2);
  });
});

it('cada jogador tem sempre a mesma cor', () => {
  expect(corDe('abc')).toBe(corDe('abc'));
  expect(CORES).toContain(corDe('xyz'));
});
