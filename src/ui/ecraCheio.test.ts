import { describe, expect, it } from 'vitest';
import { mostrarEcraCheio } from './ecraCheio';

const doc = (fullscreenEnabled: boolean, fullscreenElement: Element | null = null) => ({ fullscreenEnabled, fullscreenElement });

describe('botão Ecrã cheio', () => {
  it('aparece no browser fora do ecrã cheio', () => {
    expect(mostrarEcraCheio(doc(true), false, false)).toBe(true);
  });
  it('some dentro do ecrã cheio', () => {
    expect(mostrarEcraCheio(doc(true, {} as Element), false, false)).toBe(false);
  });
  it('não aparece sem a API (iPhone), em PWA standalone nem no APK', () => {
    expect(mostrarEcraCheio(doc(false), false, false)).toBe(false);
    expect(mostrarEcraCheio(doc(true), true, false)).toBe(false);
    expect(mostrarEcraCheio(doc(true), false, true)).toBe(false);
  });
});
