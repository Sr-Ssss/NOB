import { describe, expect, it } from 'vitest';
import { urlProvaOk } from '../semjuizo/regras';
import { creditoDe } from './imagens';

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
});
