import { describe, expect, it } from 'vitest';
import { ehTvPeloUA, ehTvPorSinais } from './aparelhoTv';

describe('ehTvPorSinais (browsers que não dizem TV)', () => {
  const chromeAndroid = 'Mozilla/5.0 (Linux; Android 11; SHIELD) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
  const chromePc = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
  it('Android sem toque (box / TV) é TV', () => expect(ehTvPorSinais({ ua: chromeAndroid, toques: 0, semPonteiro: false })).toBe(true));
  it('tablet Android (com toque) não é', () => expect(ehTvPorSinais({ ua: chromeAndroid, toques: 5, semPonteiro: false })).toBe(false));
  it('telemóvel Android não é', () => expect(ehTvPorSinais({ ua: chromeAndroid.replace('Safari', 'Mobile Safari'), toques: 0, semPonteiro: false })).toBe(false));
  it('só comando (sem ponteiro, sem toque) é TV', () => expect(ehTvPorSinais({ ua: chromePc, toques: 0, semPonteiro: true })).toBe(true));
  it('PC com rato não é', () => expect(ehTvPorSinais({ ua: chromePc, toques: 0, semPonteiro: false })).toBe(false));
  it('portátil tátil não é', () => expect(ehTvPorSinais({ ua: chromePc, toques: 10, semPonteiro: false })).toBe(false));
});

describe('ehTvPeloUA', () => {
  it.each([
    'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) 76.0.3809.146/6.0 TV Safari/537.36',
    'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36 WebAppManager',
    'Mozilla/5.0 (Linux; Android 9; AFTMM Build/PS7233) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.92 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 10; BRAVIA 4K VH2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 12; Google TV Streamer) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36 GoogleTV',
    'Mozilla/5.0 (Linux; VIDAA 6.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/94.0 Safari/537.36',
  ])('TV: %s', (ua) => expect(ehTvPeloUA(ua)).toBe(true));

  it.each([
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Tizen 2.3; SAMSUNG SM-R730) AppleWebKit/537.3 (KHTML, like Gecko) Version/2.3 Mobile Safari/537.3',
  ])('não é TV: %s', (ua) => expect(ehTvPeloUA(ua)).toBe(false));
});
