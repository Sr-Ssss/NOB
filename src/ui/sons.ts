/**
 * Sons da app (15/12/2026): todos feitos na hora com Web Audio, sem ficheiros.
 * Origem e licença: obra própria do NOB (nada descarregado), por isso não há créditos a dar.
 * Catálogo em `SONS` (nome + onde toca), que a página Definições → Sons mostra para ouvir.
 * Respeita Definições → Som (`somLigado`). Se o browser não deixar, fica calado.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useRef } from 'preact/hooks';
import { somLigado } from './acessibilidade';

export type IdSom = 'toque' | 'voltar' | 'interruptor' | 'enviar' | 'entrar' | 'contagem' | 'fimTempo' | 'revelar' | 'pontos' | 'vitoria' | 'erro' | 'dados' | 'golpe';

type Txt = { pt: string; en: string };
export type InfoSom = { nome: Txt; onde: Txt; /** já toca na app (senão: lugar previsto) */ ligado: boolean };

let ctx: AudioContext | null = null;
let desbloqueado = false;

/** cria o contexto (uma vez) e pede para o pôr a correr; mantém-se vivo até a app fechar */
function contexto(): AudioContext | null {
  try {
    ctx ??= new AudioContext({ latencyHint: 'interactive' });
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Desbloqueio no 1.º gesto: resume + buffer mudo. No telemóvel o `pointerdown` de um dedo
 * não conta como gesto para o áudio (só o `pointerup`/`touchend`/`click`), por isso ouvimos todos.
 */
function desbloquear(): void {
  const a = contexto();
  if (!a) return;
  if (!desbloqueado) {
    const b = a.createBufferSource();
    b.buffer = a.createBuffer(1, 1, a.sampleRate);
    b.connect(a.destination);
    b.start(0);
  }
  if (a.state === 'running') desbloqueado = true;
  manterAcordado(true);
}

/**
 * Saída de áudio sempre acordada (15/12): no Android, depois de uns segundos só com silêncio, o browser/sistema
 * fecha a saída e o som seguinte espera 0,5–1 s que ela volte a abrir. Um sinal contínuo e inaudível
 * (corrente constante de 1e-4, ≈ −80 dB) mantém-na aberta enquanto a app está à vista; ao esconder, para.
 */
let acordado: ConstantSourceNode | null = null;
function manterAcordado(ligar: boolean): void {
  if (!ligar) {
    try {
      acordado?.stop();
    } catch {
      /* já parado */
    }
    acordado = null;
    return;
  }
  if (acordado || !ctx || !somLigado() || document.visibilityState !== 'visible') return;
  try {
    const c = ctx.createConstantSource();
    c.offset.value = 1e-4;
    c.connect(ctx.destination);
    c.start();
    acordado = c;
  } catch {
    acordado = null;
  }
}

function audio(forcar = false): AudioContext | null {
  if (!forcar && !somLigado()) return null;
  return contexto();
}

/** estado do áudio (testes e diagnóstico) */
export function estadoAudio(): { estado: string; base?: number; saida?: number } | null {
  return ctx ? { estado: ctx.state, base: ctx.baseLatency, saida: (ctx as AudioContext & { outputLatency?: number }).outputLatency } : null;
}

/** uma nota curta: frequência (pode deslizar até `ate`), início (s), duração, volume e forma */
function nota(a: BaseAudioContext, o: { f: number; ate?: number; t?: number; d?: number; v?: number; forma?: OscillatorType }) {
  const t0 = a.currentTime + (o.t ?? 0);
  const d = o.d ?? 0.08;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = o.forma ?? 'triangle';
  osc.frequency.setValueAtTime(o.f, t0);
  if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t0 + d);
  // ataque de 2 ms: só tira o estalido, não se nota atraso
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(o.v ?? 0.12, t0 + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + d + 0.02);
}

const TOCAR: Record<IdSom, (a: BaseAudioContext, extra?: boolean) => void> = {
  toque: (a) => nota(a, { f: 880, ate: 1200, d: 0.05, v: 0.07 }),
  voltar: (a) => nota(a, { f: 900, ate: 500, d: 0.08, v: 0.07 }),
  interruptor: (a) => (nota(a, { f: 660, d: 0.04, v: 0.08 }), nota(a, { f: 990, t: 0.05, d: 0.05, v: 0.08 })),
  enviar: (a) => (nota(a, { f: 523, d: 0.09 }), nota(a, { f: 784, t: 0.08, d: 0.14 })),
  entrar: (a) => [392, 523, 659].forEach((f, i) => nota(a, { f, t: i * 0.07, d: 0.12, v: 0.1, forma: 'sine' })),
  contagem: (a) => nota(a, { f: 1400, d: 0.04, v: 0.09, forma: 'square' }),
  fimTempo: (a) => (nota(a, { f: 330, d: 0.25, v: 0.12, forma: 'sawtooth' }), nota(a, { f: 247, t: 0.22, d: 0.35, v: 0.12, forma: 'sawtooth' })),
  revelar: (a) => (nota(a, { f: 200, ate: 1200, d: 0.35, v: 0.08, forma: 'sine' }), nota(a, { f: 1568, t: 0.34, d: 0.25, v: 0.1, forma: 'sine' })),
  pontos: (a) => [988, 1319].forEach((f, i) => nota(a, { f, t: i * 0.08, d: 0.18, v: 0.1, forma: 'square' })),
  vitoria: (a) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(a, { f, t: i * 0.11, d: i === 5 ? 0.5 : 0.13, v: 0.11 })),
  erro: (a) => (nota(a, { f: 220, d: 0.1, v: 0.1, forma: 'square' }), nota(a, { f: 185, t: 0.11, d: 0.16, v: 0.1, forma: 'square' })),
  // Duelo de Rabiscos: toques secos que abrandam
  dados: (a) => {
    for (let i = 0; i < 7; i++) nota(a, { f: 700 + ((i * 137) % 500), t: i * 0.05 + i * i * 0.006, d: 0.06, v: 0.12 });
  },
  // Duelo de Rabiscos: grave a descer; `extra` = alguém caiu (mais forte)
  golpe: (a, caiu) => nota(a, { f: caiu ? 220 : 160, ate: 50, d: 0.35, v: caiu ? 0.2 : 0.1, forma: 'square' }),
};

/** catálogo para a página de sons (Definições → Sons) */
export const SONS: Record<IdSom, InfoSom> = {
  toque: { nome: { pt: 'Toque', en: 'Tap' }, onde: { pt: 'Qualquer botão da app, no celular e na TV.', en: 'Any button in the app, on phone and TV.' }, ligado: true },
  voltar: { nome: { pt: 'Voltar', en: 'Back' }, onde: { pt: 'Botões de voltar (seta no canto) e de fechar.', en: 'Back (corner arrow) and close buttons.' }, ligado: true },
  interruptor: { nome: { pt: 'Interruptor', en: 'Switch' }, onde: { pt: 'Ligar e desligar opções (Configurações, opções dos jogos).', en: 'Turning options on and off (Settings, game options).' }, ligado: true },
  enviar: { nome: { pt: 'Enviado', en: 'Sent' }, onde: { pt: 'Quando você envia uma resposta ou desenho (aparece "Voltar e mudar").', en: 'When you send an answer or drawing ("Go back and change" shows up).' }, ligado: true },
  entrar: { nome: { pt: 'Entrou alguém', en: 'Someone joined' }, onde: { pt: 'Lobby, quando um jogador entra na party (na TV; sem TV, no celular).', en: 'Lobby, when a player joins the party (on the TV; without a TV, on the phone).' }, ligado: true },
  contagem: { nome: { pt: 'Contagem', en: 'Countdown' }, onde: { pt: 'Relógio dos jogos, a cada segundo nos últimos 5 s.', en: 'Game timer, every second in the last 5 s.' }, ligado: true },
  fimTempo: { nome: { pt: 'Acabou o tempo', en: "Time's up" }, onde: { pt: 'Quando o relógio chega a zero.', en: 'When the timer reaches zero.' }, ligado: true },
  revelar: { nome: { pt: 'Revelação', en: 'Reveal' }, onde: { pt: 'TV, quando o jogo mostra os resultados da rodada.', en: 'TV, when the game shows the round results.' }, ligado: true },
  pontos: { nome: { pt: 'Pontos', en: 'Points' }, onde: { pt: 'TV, quando aparece o placar.', en: 'TV, when the scoreboard shows up.' }, ligado: true },
  vitoria: { nome: { pt: 'Vitória', en: 'Victory' }, onde: { pt: 'Pódio do fim de cada jogo e do torneio.', en: 'Podium at the end of each game and tournament.' }, ligado: true },
  erro: { nome: { pt: 'Não deu', en: 'Nope' }, onde: { pt: 'Ação recusada (party fechada, expulso, título recusado na Mona Lixa).', en: 'Action refused (party closed, kicked out, title refused in Mona Lixa).' }, ligado: true },
  dados: { nome: { pt: 'Dados a rolar', en: 'Rolling dice' }, onde: { pt: 'Duelo de Rabiscos, ao rodar os dados.', en: 'Doodle Duel, when rolling the dice.' }, ligado: true },
  golpe: { nome: { pt: 'Golpe', en: 'Hit' }, onde: { pt: 'Duelo de Rabiscos, quando uma criatura ataca (mais forte se alguém cai).', en: 'Doodle Duel, when a creature attacks (louder if one falls).' }, ligado: true },
};

/**
 * App Android (15/12): a WebView punha ~1 s entre o toque e o som (os sons não têm silêncio no início:
 * são gerados a partir do instante 0). Lá, cada som é gerado uma vez com OfflineAudioContext em PCM
 * e tocado pelo plugin nativo `Sons` (android/.../SonsPlugin.kt, AudioTrack de baixa latência).
 * Enquanto não está pronto (ou se falhar), toca pelo Web Audio como no browser.
 */
interface SonsNativo {
  taxa(): Promise<{ taxa: number }>;
  carregar(o: { id: string; pcm: string; taxa: number }): Promise<void>;
  tocar(o: { id: string }): Promise<void>;
}
const SonsN = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android' ? registerPlugin<SonsNativo>('Sons') : null;
const prontos = new Set<string>();
let aPreparar = false;

const chaveNativa = (id: IdSom, extra?: boolean) => (extra ? `${id}+` : id);

/** PCM 16 bits little-endian em base64, sem o silêncio do fim */
export function paraBase64(f: Float32Array): string {
  let fim = f.length;
  while (fim > 0 && Math.abs(f[fim - 1]) < 1e-4) fim--;
  const b = new Uint8Array(fim * 2);
  const v = new DataView(b.buffer);
  for (let i = 0; i < fim; i++) v.setInt16(i * 2, Math.round(Math.max(-1, Math.min(1, f[i])) * 32767), true);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

async function prepararNativo(): Promise<void> {
  if (!SonsN || aPreparar || typeof OfflineAudioContext === 'undefined') return;
  aPreparar = true;
  try {
    const { taxa } = await SonsN.taxa();
    const lista: [IdSom, boolean][] = (Object.keys(TOCAR) as IdSom[]).map((id) => [id, false]);
    lista.push(['golpe', true]);
    for (const [id, extra] of lista) {
      const off = new OfflineAudioContext(1, Math.ceil(taxa * 1.3), taxa);
      TOCAR[id](off, extra);
      const buf = await off.startRendering();
      const chave = chaveNativa(id, extra);
      await SonsN.carregar({ id: chave, pcm: paraBase64(buf.getChannelData(0)), taxa });
      prontos.add(chave);
    }
  } catch {
    /* fica o Web Audio */
  }
}

/** toca um som (se o Som estiver ligado; `forcar` = página de ouvir sons, toca sempre) */
export function tocarSom(id: IdSom, o: { extra?: boolean; forcar?: boolean } = {}): void {
  if (!o.forcar && !somLigado()) return;
  const chave = chaveNativa(id, o.extra);
  if (SonsN && prontos.has(chave)) {
    void SonsN.tocar({ id: chave }).catch(() => undefined);
    return;
  }
  const a = audio(o.forcar);
  if (a) TOCAR[id](a, o.extra);
}

/** toca ao montar (ecrã de "enviado", aviso de recusa…) */
export function useSomAoMostrar(id: IdSom): void {
  useEffect(() => tocarSom(id), []);
}

/** toca quando o número sobe (ex.: jogadores no lobby); `ativo = false` só acompanha, sem tocar */
export function useSomAoSubir(id: IdSom, n: number, ativo = true): void {
  const ant = useRef(n);
  useEffect(() => {
    if (ativo && n > ant.current) tocarSom(id);
    ant.current = n;
  }, [n]);
}

/** fases dos jogos com som na TV: revelação e placar */
const SOM_FASE: Record<string, IdSom> = { revelar: 'revelar', resultado: 'revelar', placar: 'pontos' };

/** toca o som da fase quando o jogo entra nela (TV) */
export function useSomFase(fase: string | undefined): void {
  const ant = useRef(fase);
  useEffect(() => {
    const id = fase && fase !== ant.current ? SOM_FASE[fase] : undefined;
    if (id) tocarSom(id);
    ant.current = fase;
  }, [fase]);
}

/** botões que tocam "voltar" em vez de "toque" */
const VOLTAR = '.voltar-canto, .fechar, [data-som="voltar"]';

/** som de toque em todos os botões (chamar 1× ao arrancar; devolve a limpeza) */
export function sonsNosBotoes(): () => void {
  void prepararNativo();
  const ouvir = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const el = (e.target as Element | null)?.closest?.('button, a[href], [role="button"], [role="switch"]');
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
    const pedido = el.getAttribute('data-som');
    if (pedido === 'nenhum') return;
    tocarSom(el.matches(VOLTAR) ? 'voltar' : el.getAttribute('role') === 'switch' ? 'interruptor' : 'toque');
  };
  // desbloquear nos gestos (o 1.º toque já deixa o 2.º sem atraso); depois só confirma que
  // continua a correr (o iPhone pode interromper o contexto e só o deixa voltar com um gesto)
  const gestos = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;
  const gesto = () => {
    if (SonsN && prontos.size) return; // som nativo: o Web Audio não é preciso
    if (!desbloqueado || ctx?.state !== 'running' || !acordado) desbloquear();
  };
  // ao voltar à app (ecrã bloqueado, outra app) o sistema pode ter suspendido o contexto; escondida, a saída descansa
  const visivel = () => {
    if (document.visibilityState !== 'visible') return manterAcordado(false);
    if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined);
    manterAcordado(true);
  };
  gestos.forEach((g) => document.addEventListener(g, gesto, true));
  document.addEventListener('pointerdown', ouvir, true);
  document.addEventListener('visibilitychange', visivel);
  return () => {
    gestos.forEach((g) => document.removeEventListener(g, gesto, true));
    document.removeEventListener('pointerdown', ouvir, true);
    document.removeEventListener('visibilitychange', visivel);
  };
}
