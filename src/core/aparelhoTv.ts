/**
 * Este aparelho é uma TV? (15/12/2026) Se for, a app abre logo como TV (`#/tv`), sem ninguém ter de ser líder.
 * - App Android: pergunta ao sistema (plugin `Aparelho`, android/.../AparelhoPlugin.kt): Android TV, Google TV, Fire TV.
 * - Browser: o user agent das Smart TV (Samsung Tizen, LG webOS, Fire TV, Android TV, Hisense VIDAA, Philips, Sony…)
 *   e, se não disser, os sinais do aparelho (`ehTvPorSinais`).
 * Um telemóvel ligado à TV (Chromecast, espelhar) não se distingue: aí continua o "Tornar TV" da coroa.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';

const UA_TV = /smart-?tv|smarttv|\btizen\b|web0s|webos|netcast|hbbtv|bravia|\baft[a-z]{1,4}\b|googletv|android ?tv|\bcrkey\b|appletv|roku|vidaa|opera tv|philipstv|viera/i;

/** pelo user agent; Tizen/webOS de relógios e telemóveis antigos dizem "Mobile" */
export function ehTvPeloUA(ua: string): boolean {
  return UA_TV.test(ua) && !/mobile|watch/i.test(ua);
}

/**
 * Sinais do aparelho (15/12), para os browsers que não dizem "TV" no user agent (Chrome, TV Bro… numa Android TV):
 * - Android sem ecrã tátil: telemóveis e tablets têm sempre toque, uma box/TV Android não;
 * - nenhum ponteiro (`pointer: none`) e sem toque: só comando (TV); um PC tem rato ou trackpad.
 * Um browser de TV com cursor de rato a fingir ser PC continua sem se distinguir.
 */
export function ehTvPorSinais(s: { ua: string; toques: number; semPonteiro: boolean }): boolean {
  if (ehTvPeloUA(s.ua)) return true;
  if (s.toques > 0 || /mobile|watch|iphone|ipad/i.test(s.ua)) return false;
  return /android/i.test(s.ua) || s.semPonteiro;
}

function sinaisDoBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const semPonteiro = typeof matchMedia === 'function' && matchMedia('(any-pointer: none)').matches;
  return ehTvPorSinais({ ua: navigator.userAgent, toques: navigator.maxTouchPoints ?? 0, semPonteiro });
}

const Aparelho =Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android' ? registerPlugin<{ ehTv(): Promise<{ tv: boolean }> }>('Aparelho') : null;

export async function ehTv(): Promise<boolean> {
  if (Aparelho) {
    try {
      return (await Aparelho.ehTv()).tv;
    } catch {
      return false;
    }
  }
  return sinaisDoBrowser();
}

const CHAVE = 'nob.tvAuto';

/**
 * Ao abrir no ecrã inicial, numa TV, vai para `#/tv`. Só uma vez por sessão: quem voltar ao início
 * (ex.: esta TV foi substituída) fica lá.
 */
export async function abrirComoTvSeFor(): Promise<void> {
  try {
    if (sessionStorage.getItem(CHAVE)) return;
    sessionStorage.setItem(CHAVE, '1');
  } catch {
    return;
  }
  const inicio = () => (location.hash.replace(/^#/, '').split('?')[0] || '/') === '/' && !location.hash.includes('?');
  if (!inicio() || !(await ehTv())) return;
  if (inicio()) location.hash = '#/tv';
}
