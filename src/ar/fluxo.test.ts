import { describe, expect, it } from 'vitest';
import { deslocamento, paraCinza, pxEcra, textura, type Cinza } from './fluxo';

/** uma "sala" com textura: manchas aleatórias suaves (determinísticas) */
function sala(W: number, H: number): Uint8Array {
  let s = 12345;
  const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const px = new Uint8Array(W * H);
  const manchas = Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * H, raio: 3 + r() * 10, v: r() * 255 }));
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 60;
      for (const m of manchas) if ((x - m.x) ** 2 + (y - m.y) ** 2 < m.raio ** 2) v = m.v;
      px[y * W + x] = v;
    }
  return px;
}

/** recorte w×h da sala a começar em (ox, oy) (a câmara a apontar para lá), com brilho extra */
function vista(base: Uint8Array, W: number, ox: number, oy: number, w = 64, h = 48, brilho = 0): Cinza {
  const px = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = Math.min(255, base[(y + oy) * W + x + ox] + brilho);
  return { w, h, px };
}

describe('deslocamento', () => {
  const W = 120;
  const base = sala(W, 100);

  it('virar a câmara para a direita faz a imagem deslizar para a esquerda', () => {
    const d = deslocamento(vista(base, W, 20, 20), vista(base, W, 23, 20))!;
    expect(d.dx).toBeCloseTo(-3, 0);
    expect(d.dy).toBeCloseTo(0, 0);
  });

  it('inclinar para cima faz a imagem descer', () => {
    const d = deslocamento(vista(base, W, 20, 20), vista(base, W, 18, 15))!;
    expect(d.dx).toBeCloseTo(2, 0);
    expect(d.dy).toBeCloseTo(5, 0);
  });

  it('aguenta uma mudança de brilho (exposição automática)', () => {
    const d = deslocamento(vista(base, W, 20, 20), vista(base, W, 24, 22, 64, 48, 15))!;
    expect(d.dx).toBeCloseTo(-4, 0);
    expect(d.dy).toBeCloseTo(-2, 0);
  });

  it('parada: zero', () => {
    const d = deslocamento(vista(base, W, 30, 30), vista(base, W, 30, 30))!;
    expect(Math.abs(d.dx) + Math.abs(d.dy)).toBeLessThan(0.3);
  });

  it('parede lisa: não mexe', () => {
    const liso: Cinza = { w: 64, h: 48, px: new Uint8Array(64 * 48).fill(120) };
    expect(textura(liso, 8)).toBe(0);
    expect(deslocamento(liso, liso)).toBeNull();
  });
});

it('paraCinza e pxEcra', () => {
  expect(paraCinza(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1).px).toEqual(new Uint8Array([255, 0]));
  expect(pxEcra({ w: 96, h: 128 })).toBeCloseTo((128 * 50) / 65);
});
