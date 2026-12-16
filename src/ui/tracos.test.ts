import { describe, expect, it } from 'vitest';
import { CORES, encher, limparTracos, rgb } from './tracos';

/** buffer branco w×h com um quadrado preto (contorno) de x0..x1 */
function folha(w: number, h: number, quadrado?: [number, number]) {
  const d = new Uint8ClampedArray(w * h * 4).fill(255);
  if (quadrado) {
    const [a, b] = quadrado;
    for (let y = a; y <= b; y++)
      for (let x = a; x <= b; x++)
        if (x === a || x === b || y === a || y === b) d.set([0, 0, 0, 255], (y * w + x) * 4);
  }
  return d;
}
const px = (d: Uint8ClampedArray, w: number, x: number, y: number) => Array.from(d.slice((y * w + x) * 4, (y * w + x) * 4 + 3));

describe('balde (encher)', () => {
  it('enche só o interior da zona fechada (e 1 px de orla)', () => {
    const w = 20;
    const d = folha(w, w, [5, 14]);
    const n = encher(d, w, w, 9, 9, [255, 0, 0]);
    expect(px(d, w, 9, 9)).toEqual([255, 0, 0]);
    expect(px(d, w, 6, 6)).toEqual([255, 0, 0]);
    expect(px(d, w, 5, 9)).toEqual([255, 0, 0]); // orla
    expect(px(d, w, 2, 2)).toEqual([255, 255, 255]); // fora
    expect(n).toBe(8 * 8 + 4 * 8);
  });
  it('fora do quadrado enche o resto e não entra', () => {
    const w = 20;
    const d = folha(w, w, [5, 14]);
    encher(d, w, w, 0, 0, [0, 0, 255]);
    expect(px(d, w, 19, 19)).toEqual([0, 0, 255]);
    expect(px(d, w, 9, 9)).toEqual([255, 255, 255]);
  });
  it('mesma cor não faz nada; ponto fora do buffer é limitado', () => {
    const d = folha(4, 4);
    expect(encher(d, 4, 4, 1, 1, [255, 255, 255])).toBe(0);
    expect(encher(d, 4, 4, 99, -5, [0, 0, 0])).toBe(16);
  });
  it('tolerância apanha tons parecidos (serrilhado, grelha da planta)', () => {
    const d = folha(3, 1);
    d.set([230, 230, 230, 255], 4);
    expect(encher(d, 3, 1, 0, 0, [0, 0, 0])).toBe(3);
  });
  it('brecha minúscula no contorno: com fecho não foge, enche o interior todo (cantos incluídos)', () => {
    const w = 40;
    const furado = () => {
      const d = folha(w, w, [5, 34]);
      d.set([255, 255, 255, 255], (5 * w + 20) * 4); // brecha de 1 px no lado de cima
      return d;
    };
    const sem = furado();
    encher(sem, w, w, 20, 20, [255, 0, 0]);
    expect(px(sem, w, 1, 1)).toEqual([255, 0, 0]); // sem fecho foge para fora
    const com = furado();
    encher(com, w, w, 20, 20, [255, 0, 0], 48, 2);
    expect(px(com, w, 1, 1)).toEqual([255, 255, 255]);
    expect(px(com, w, 20, 2)).toEqual([255, 255, 255]);
    expect(px(com, w, 6, 6)).toEqual([255, 0, 0]);
    expect(px(com, w, 33, 33)).toEqual([255, 0, 0]);
    expect(px(com, w, 6, 20)).toEqual([255, 0, 0]);
  });
  it('borracha (e: 1) passa na limpeza do host; lixo no e não', () => {
    expect(limparTracos([{ c: 3, g: 1, p: [1, 1, 5, 5], e: 1 }])[0].e).toBe(1);
    expect(limparTracos([{ c: 3, g: 1, p: [1, 1, 5, 5], e: 7 }])[0].e).toBeUndefined();
  });
  it('com fecho, zona mais estreita que a brecha enche como o Paint', () => {
    const w = 10;
    const d = folha(w, w, [3, 6]); // interior 2×2
    encher(d, w, w, 4, 4, [0, 255, 0], 48, 3);
    expect(px(d, w, 5, 5)).toEqual([0, 255, 0]);
    expect(px(d, w, 0, 0)).toEqual([255, 255, 255]);
  });
});

describe('traços com balde', () => {
  it('limparTracos guarda o balde só com 1 ponto e limita a cor', () => {
    expect(limparTracos([{ c: 99, g: 5, p: [10, 20, 30, 40], b: 1 }])).toEqual([{ c: CORES.length - 1, g: 1, p: [10, 20], b: 1 }]);
    expect(limparTracos([{ c: 1, g: 0, p: [1, 2], b: 7 }])).toEqual([{ c: 1, g: 0, p: [1, 2] }]);
  });
  it('desenhos antigos (8 cores) mantêm os índices', () => {
    expect(CORES.slice(0, 8)).toEqual(['#1B1B1B', '#E6194B', '#4363D8', '#3CB44B', '#FFE119', '#F58231', '#911EB4', '#9A6324']);
    expect(new Set(CORES).size).toBe(CORES.length);
  });
  it('rgb lê hex', () => {
    expect(rgb('#42D4F4')).toEqual([0x42, 0xd4, 0xf4]);
  });
});
