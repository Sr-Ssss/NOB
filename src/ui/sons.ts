/**
 * Sons da app (15/12/2026): todos feitos na hora com Web Audio, sem ficheiros.
 * Origem e licença: obra própria do NOB (nada descarregado), por isso não há créditos a dar.
 * Catálogo em `SONS` (nome + onde toca), que a página Definições → Sons mostra para ouvir.
 * Respeita Definições → Som (`somLigado`). Se o browser não deixar, fica calado.
 */
import { somLigado } from './acessibilidade';

export type IdSom = 'toque' | 'voltar' | 'interruptor' | 'enviar' | 'entrar' | 'contagem' | 'fimTempo' | 'revelar' | 'pontos' | 'vitoria' | 'erro' | 'dados' | 'golpe';

type Txt = { pt: string; en: string };
export type InfoSom = { nome: Txt; onde: Txt; /** já toca na app (senão: lugar previsto) */ ligado: boolean };

let ctx: AudioContext | null = null;

function audio(forcar = false): AudioContext | null {
  if (!forcar && !somLigado()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** uma nota curta: frequência (pode deslizar até `ate`), início (s), duração, volume e forma */
function nota(a: AudioContext, o: { f: number; ate?: number; t?: number; d?: number; v?: number; forma?: OscillatorType }) {
  const t0 = a.currentTime + (o.t ?? 0);
  const d = o.d ?? 0.08;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = o.forma ?? 'triangle';
  osc.frequency.setValueAtTime(o.f, t0);
  if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(o.v ?? 0.12, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + d + 0.02);
}

const TOCAR: Record<IdSom, (a: AudioContext, extra?: boolean) => void> = {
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
  enviar: { nome: { pt: 'Enviado', en: 'Sent' }, onde: { pt: 'Quando você envia uma resposta, desenho ou voto.', en: 'When you send an answer, drawing or vote.' }, ligado: false },
  entrar: { nome: { pt: 'Entrou alguém', en: 'Someone joined' }, onde: { pt: 'TV e lobby, quando um jogador entra na party.', en: 'TV and lobby, when a player joins the party.' }, ligado: false },
  contagem: { nome: { pt: 'Contagem', en: 'Countdown' }, onde: { pt: 'Relógio dos jogos, a cada segundo nos últimos 5 s.', en: 'Game timer, every second in the last 5 s.' }, ligado: true },
  fimTempo: { nome: { pt: 'Acabou o tempo', en: "Time's up" }, onde: { pt: 'Quando o relógio chega a zero.', en: 'When the timer reaches zero.' }, ligado: true },
  revelar: { nome: { pt: 'Revelação', en: 'Reveal' }, onde: { pt: 'TV, quando se mostra a resposta certa, o papel de alguém ou o vencedor da ronda.', en: 'TV, when the right answer, a role or the round winner is shown.' }, ligado: false },
  pontos: { nome: { pt: 'Pontos', en: 'Points' }, onde: { pt: 'Placar, quando os pontos sobem.', en: 'Scoreboard, when points go up.' }, ligado: false },
  vitoria: { nome: { pt: 'Vitória', en: 'Victory' }, onde: { pt: 'Pódio do fim de cada jogo e do torneio.', en: 'Podium at the end of each game and tournament.' }, ligado: true },
  erro: { nome: { pt: 'Não deu', en: 'Nope' }, onde: { pt: 'Ação recusada (party fechada, nome repetido, palavra bloqueada).', en: 'Action refused (party closed, repeated name, blocked word).' }, ligado: false },
  dados: { nome: { pt: 'Dados a rolar', en: 'Rolling dice' }, onde: { pt: 'Duelo de Rabiscos, ao rodar os dados.', en: 'Doodle Duel, when rolling the dice.' }, ligado: true },
  golpe: { nome: { pt: 'Golpe', en: 'Hit' }, onde: { pt: 'Duelo de Rabiscos, quando uma criatura ataca (mais forte se alguém cai).', en: 'Doodle Duel, when a creature attacks (louder if one falls).' }, ligado: true },
};

/** toca um som (se o Som estiver ligado; `forcar` = página de ouvir sons, toca sempre) */
export function tocarSom(id: IdSom, o: { extra?: boolean; forcar?: boolean } = {}): void {
  const a = audio(o.forcar);
  if (a) TOCAR[id](a, o.extra);
}

/** botões que tocam "voltar" em vez de "toque" */
const VOLTAR = '.voltar-canto, .fechar, [data-som="voltar"]';

/** som de toque em todos os botões (chamar 1× ao arrancar; devolve a limpeza) */
export function sonsNosBotoes(): () => void {
  const ouvir = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const el = (e.target as Element | null)?.closest?.('button, a[href], [role="button"], [role="switch"]');
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
    const pedido = el.getAttribute('data-som');
    if (pedido === 'nenhum') return;
    tocarSom(el.matches(VOLTAR) ? 'voltar' : el.getAttribute('role') === 'switch' ? 'interruptor' : 'toque');
  };
  document.addEventListener('pointerdown', ouvir, true);
  return () => document.removeEventListener('pointerdown', ouvir, true);
}
