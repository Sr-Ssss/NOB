import { describe, expect, it, vi } from 'vitest';
import { urlProvaOk } from '../semjuizo/regras';
import { creditoDe, guardado } from './imagens';

describe('imagens da net (GIPHY / Pixabay)', () => {
  it('crédito pela origem do link', () => {
    expect(creditoDe('https://media2.giphy.com/media/abc/giphy.gif')).toBe('svPowered');
    expect(creditoDe('https://pixabay.com/get/g1234_640.jpg')).toBe('svPixabay');
    expect(creditoDe('https://images.pexels.com/photos/1/a.jpeg')).toBeNull();
    expect(creditoDe('https://pixabay.com.mau.net/x.jpg')).toBeNull();
  });
  it('provas do Sem Juízo aceitam links da Pixabay', () => {
    expect(urlProvaOk('https://pixabay.com/get/g1234_640.jpg')).toBe(true);
    expect(urlProvaOk('https://mau.net/pixabay.com/x.jpg')).toBe(false);
  });
  it('pesquisas guardadas no aparelho: a mesma não volta à net; vazio não se guarda', async () => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    });
    const net = vi.fn(async () => ['https://media.giphy.com/a.gif']);
    expect(await guardado('giphy|gato', net)).toEqual(['https://media.giphy.com/a.gif']);
    expect(await guardado('giphy|gato', net)).toEqual(['https://media.giphy.com/a.gif']);
    expect(net).toHaveBeenCalledTimes(1);
    const vazio = vi.fn(async () => [] as string[]);
    await guardado('giphy|nada', vazio);
    await guardado('giphy|nada', vazio);
    expect(vazio).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
