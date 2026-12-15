import { describe, expect, it } from 'vitest';
import { paraBase64 } from './sons';

const ler = (b64: string) => {
  const s = atob(b64);
  const v = new DataView(Uint8Array.from(s, (c) => c.charCodeAt(0)).buffer);
  return Array.from({ length: s.length / 2 }, (_, i) => v.getInt16(i * 2, true));
};

describe('paraBase64 (PCM para o som nativo)', () => {
  it('converte para 16 bits little-endian e corta o silêncio do fim', () => {
    expect(ler(paraBase64(new Float32Array([0, 1, -1, 0.5, 0, 0])))).toEqual([0, 32767, -32767, 16384]);
  });
  it('limita valores fora de [-1, 1]', () => {
    expect(ler(paraBase64(new Float32Array([2, -2])))).toEqual([32767, -32767]);
  });
});
