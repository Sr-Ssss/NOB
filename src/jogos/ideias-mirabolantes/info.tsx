import type { InfoJogo } from '../../ui/infoJogo';
import { BONUS_PROBLEMA, BONUS_VENCEDORA } from './regras';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/invencoes-inuteis.md. Ícones: pedido de patente (planta azul, moedas, carimbo) */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#1b2a3a', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const VM = '#c0392b';
const AZ = '#1f5f99';
const VD = '#2f7a4a';
const AM = '#e0a100';
const CZ = '#5f5e5a';

/** ficha de patente com linhas */
const Ficha = () => (
  <svg {...P}>
    <rect x="16" y="8" width="68" height="84" rx="6" fill="#fffbe8" />
    <path d="M28 28 H72 M28 44 H72 M28 60 H58" stroke-width="5" />
  </svg>
);
/** planta azul quadriculada com engenhoca */
const Planta = () => (
  <svg {...P}>
    <rect x="8" y="14" width="84" height="72" rx="4" fill={AZ} />
    <path d="M8 38 H92 M8 62 H92 M36 14 V86 M64 14 V86" stroke="#4f8fcf" stroke-width="2" />
    <circle cx="38" cy="58" r="12" stroke="#fff" />
    <path d="M50 58 H74 V34 M66 34 H82" stroke="#fff" />
  </svg>
);
/** megafone do pitch */
const Megafone = () => (
  <svg {...P}>
    <path d="M14 40 H30 L74 18 V82 L30 60 H14 Z" fill="#ffd23f" />
    <path d="M30 60 L36 84 H48 L44 64" fill="#fff" />
    <path d="M84 38 Q92 50 84 62" />
  </svg>
);
/** moeda com € gravado */
const Moeda = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="40" fill="#f2c94c" />
    <circle cx="50" cy="50" r="30" stroke="#b8860b" stroke-width="4" />
    <path d="M62 36 Q52 28 42 36 Q34 50 42 64 Q52 72 62 64 M32 46 H54 M32 56 H54" stroke="#8a5a00" stroke-width="5" />
  </svg>
);
/** carimbo PATENTEADO */
const Carimbo = () => (
  <svg {...P}>
    <rect x="10" y="26" width="80" height="48" rx="6" stroke={VM} stroke-width="7" transform="rotate(-10 50 50)" />
    <path d="M24 52 H76" stroke={VM} stroke-width="9" transform="rotate(-10 50 50)" />
  </svg>
);

export const infoIdeias: InfoJogo = {
  nome: { pt: 'Ideias Mirabolantes', en: 'Harebrained Ideas' },
  cor: VM,
  ico: <Planta />,
  objetivo: {
    pt: 'Invente e desenhe uma solução para o problema bobo de outra pessoa, apresente a ideia e convença a sala a investir nela.',
    en: 'Invent and draw a fix for someone else’s silly problem, pitch it and get the room to invest in it.',
  },
  pecas: {
    titulo: { pt: 'Na mesa', en: 'On the table' },
    itens: [
      { ico: <Ficha />, cor: CZ, titulo: { pt: 'Problema', en: 'Problem' }, texto: { pt: 'Cada um escreve um; vai parar a outra pessoa.', en: 'Everyone writes one; it goes to someone else.' } },
      { ico: <Planta />, cor: AZ, titulo: { pt: 'Invenção', en: 'Invention' }, texto: { pt: 'Desenho + nome + slogan. Quem não entregar não apresenta.', en: 'Drawing + name + slogan. No delivery, no pitch.' } },
      { ico: <Moeda />, cor: AM, titulo: { pt: '3 moedas de 100 €', en: '3 coins of €100' }, texto: { pt: 'Para investir nas invenções dos outros.', en: 'To invest in other people’s inventions.' } },
    ],
  },
  passos: [
    { ico: <Ficha />, cor: CZ, titulo: { pt: 'Problema', en: 'Problem' }, texto: { pt: 'Escreva um problema bobo (ou fique com o sorteado).', en: 'Write a silly problem (or keep the random one).' } },
    { ico: <Planta />, cor: AZ, titulo: { pt: 'Inventar', en: 'Invent' }, texto: { pt: 'Desenhe a solução para o problema que recebeu e dê nome e slogan.', en: 'Draw a fix for the problem you got and give it a name and slogan.' } },
    { ico: <Megafone />, cor: AM, titulo: { pt: 'Pitch', en: 'Pitch' }, texto: { pt: 'Na sua vez, apresente a invenção e passe as etapas no celular.', en: 'On your turn, pitch it and move through the steps on your phone.' } },
    { ico: <Moeda />, cor: AM, titulo: { pt: 'Investir', en: 'Invest' }, texto: { pt: 'Ponha as 3 moedas onde quiser (pode ser tudo na mesma), nunca na sua.', en: 'Put your 3 coins anywhere (even all on one), never on your own.' } },
  ],
  fim: [
    { ico: <Moeda />, cor: AM, titulo: { pt: 'Inventor', en: 'Inventor' }, texto: { pt: '€ recebidos × 10 em pontos.', en: '€ raised × 10 in points.' } },
    { ico: <Carimbo />, cor: VM, titulo: { pt: 'Mais financiada', en: 'Top funded' }, texto: { pt: `+${BONUS_VENCEDORA}, e +${BONUS_PROBLEMA} para quem escreveu o problema dela.`, en: `+${BONUS_VENCEDORA}, and +${BONUS_PROBLEMA} to whoever wrote its problem.` } },
    { ico: <Ficha />, cor: VD, titulo: { pt: 'Quem ganha', en: 'Who wins' }, texto: { pt: 'Quem tiver mais pontos no fim.', en: 'Most points at the end.' } },
  ],
};
