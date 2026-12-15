/**
 * Voz que lê textos (15/12/2026), grátis e sem servidor:
 * - browser (TV, iPhone, PC): vozes do próprio aparelho (`speechSynthesis`);
 * - APK (Android): o WebView não tem `speechSynthesis`, por isso usa o plugin `@capacitor-community/text-to-speech`
 *   (MIT), que fala com o motor de voz do telemóvel (normalmente as vozes da Google).
 * Antes ficava a voz por defeito do sistema (robótica). Agora escolhe a mais natural que existir
 * (Edge: "… Online (Natural)", Chrome: "Google …", iPhone/Mac: "… (Melhorada/Premium)") e a pessoa pode
 * trocar em Definições → Sons. Só textos neutros (nunca papéis secretos). Respeita Definições → Som.
 */
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { somLigado } from './acessibilidade';

/** uma voz, venha do browser ou do plugin (`indice` = posição na lista do plugin) */
export type Voz = { name: string; lang: string; localService: boolean; indice?: number; web?: SpeechSynthesisVoice };

const CHAVE = (lang: string) => 'nob.voz.' + lang;
const nativo = (): boolean => Capacitor.isNativePlatform();

/** vozes do plugin (APK), lidas uma vez por `prepararVozes` */
let doPlugin: Voz[] = [];

const temWeb = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const temVoz = (): boolean => nativo() || temWeb();

/** no APK, pede a lista de vozes ao telemóvel (assíncrono; chamar antes de mostrar a lista) */
export async function prepararVozes(): Promise<void> {
  if (!nativo() || doPlugin.length) return;
  try {
    const { voices } = await TextToSpeech.getSupportedVoices();
    doPlugin = voices.map((v, indice) => ({ name: v.name, lang: v.lang, localService: v.localService, indice }));
  } catch {
    /* sem motor de voz */
  }
}

/** pontos de uma voz: idioma certo primeiro, depois as vozes neurais/online, depois as locais */
export function pontosVoz(v: Pick<Voz, 'name' | 'lang' | 'localService'>, lang: string): number {
  const l = v.lang.replace('_', '-').toLowerCase();
  const pedida = lang.toLowerCase();
  let p = l === pedida ? 100 : l.startsWith(pedida.slice(0, 2)) ? 50 : -1000;
  const n = v.name.toLowerCase();
  if (/natural|neural|online|network/.test(n)) p += 40;
  if (/premium|enhanced|melhorad|aprimorad/.test(n)) p += 35;
  if (/google/.test(n)) p += 25;
  if (/compact|espeak|robot/.test(n)) p -= 30;
  if (!v.localService) p += 5;
  return p;
}

/** vozes do aparelho para um idioma, da melhor para a pior */
export function vozesDe(lang: string): Voz[] {
  const todas: Voz[] = nativo()
    ? doPlugin
    : temWeb()
      ? speechSynthesis.getVoices().map((w) => ({ name: w.name, lang: w.lang, localService: w.localService, web: w }))
      : [];
  return todas.filter((v) => pontosVoz(v, lang) > 0).sort((a, b) => pontosVoz(b, lang) - pontosVoz(a, lang));
}

/** a voz escolhida em Definições → Sons, ou a melhor */
export function vozEscolhida(lang: string): Voz | undefined {
  const lista = vozesDe(lang);
  let nome: string | null = null;
  try {
    nome = localStorage.getItem(CHAVE(lang));
  } catch {
    /* sem armazenamento */
  }
  return lista.find((v) => v.name === nome) ?? lista[0];
}

export function escolherVoz(lang: string, nome: string) {
  try {
    localStorage.setItem(CHAVE(lang), nome);
  } catch {
    /* sem armazenamento */
  }
}

const limpar = (texto: string) => texto.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '');

/** lê um texto em voz alta (`voz` = forçar uma voz, para experimentar) */
export function falar(texto: string, lang: string, o: { voz?: Voz; forcar?: boolean } = {}) {
  if (!texto || (!o.forcar && !somLigado())) return;
  if (nativo()) {
    void prepararVozes().then(() => {
      const v = o.voz ?? vozEscolhida(lang);
      TextToSpeech.speak({ text: limpar(texto), lang, voice: v?.indice, rate: 1, pitch: 1 }).catch(() => {});
    });
    return;
  }
  if (!temWeb()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(limpar(texto));
  u.lang = lang;
  const v = o.voz ?? vozEscolhida(lang);
  if (v?.web) u.voice = v.web;
  u.rate = 1;
  u.pitch = 1;
  speechSynthesis.speak(u);
}
