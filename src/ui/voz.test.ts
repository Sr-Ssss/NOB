import { describe, expect, it } from 'vitest';
import { pontosVoz } from './voz';

const v = (name: string, lang: string, localService = true) => ({ name, lang, localService });

describe('pontosVoz', () => {
  it('idioma certo primeiro; outro idioma fica de fora', () => {
    expect(pontosVoz(v('X', 'pt-BR'), 'pt-BR')).toBeGreaterThan(pontosVoz(v('X', 'pt-PT'), 'pt-BR'));
    expect(pontosVoz(v('X', 'en-US'), 'pt-BR')).toBeLessThan(0);
    expect(pontosVoz(v('X', 'pt_BR'), 'pt-BR')).toBeGreaterThanOrEqual(100);
  });
  it('voz natural/neural ou Google ganha à voz por defeito do sistema', () => {
    const base = pontosVoz(v('Microsoft Maria - Portuguese (Brazil)', 'pt-BR'), 'pt-BR');
    expect(pontosVoz(v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)', 'pt-BR', false), 'pt-BR')).toBeGreaterThan(base);
    expect(pontosVoz(v('Google português do Brasil', 'pt-BR', false), 'pt-BR')).toBeGreaterThan(base);
    expect(pontosVoz(v('Luciana (Melhorada)', 'pt-BR'), 'pt-BR')).toBeGreaterThan(base);
    expect(pontosVoz(v('eSpeak Portuguese', 'pt-BR'), 'pt-BR')).toBeLessThan(base);
  });
});
