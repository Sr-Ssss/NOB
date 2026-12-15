/**
 * Voz gravada dos tutoriais (15/12/2026): frases `voz` em pt-BR lidas pela voz de IA Kokoro "Santa"
 * (pm_santa, Apache 2.0), geradas no PC e guardadas em `app/public/voz-tutorial/santa/<id>.mp3`.
 * O nome do ficheiro é o `idVoz` do texto: mudar a frase = gerar outra vez (ver info/tutoriais.md).
 * Em inglês não há áudio (a voz é só pt-BR). Respeita Definições → Som.
 */
import { somLigado } from '../ui/acessibilidade';

/** FNV-1a 32 bits do texto (o mesmo cálculo do script que gera os ficheiros) */
export function idVoz(t: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export const urlVoz = (t: string): string => `./voz-tutorial/santa/${idVoz(t)}.mp3`;

const cache = new Map<string, HTMLAudioElement>();

/** áudio de uma frase (pré-carregado e reaproveitado) */
export function audioVoz(t: string): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  let a = cache.get(t);
  if (!a) {
    a = new Audio(urlVoz(t));
    a.preload = 'auto';
    cache.set(t, a);
  }
  return a;
}

let atual: HTMLAudioElement | null = null;

/** lê a frase (pára a anterior); sem som ligado ou sem ficheiro, fica calado */
export function falarPasso(t: string | undefined): void {
  pararVoz();
  if (!t || !somLigado()) return;
  const a = audioVoz(t);
  if (!a) return;
  a.currentTime = 0;
  atual = a;
  void a.play().catch(() => undefined);
}

export function pausarVoz(p: boolean): void {
  if (!atual) return;
  if (p) atual.pause();
  else if (somLigado() && !atual.ended) void atual.play().catch(() => undefined);
}

export function pararVoz(): void {
  if (!atual) return;
  atual.pause();
  atual = null;
}
