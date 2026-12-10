import type { InfoJogo } from '../../ui/infoJogo';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/apresentacao-surpresa.md. Ícones: slides de empresa */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#1b1747', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const NOITE = '#26215c';
const LJ = '#e8762b';
const RX = '#534ab7';
const AM = '#e0a100';
const VD = '#1d9e75';

/** slide branco com cabeçalho azul-noite */
export const Slide = () => (
  <svg {...P}>
    <rect x="8" y="18" width="84" height="64" rx="4" fill="#fff" />
    <path d="M8 22 Q8 18 12 18 H88 Q92 18 92 22 V36 H8 Z" fill={NOITE} />
    <circle cx="20" cy="27" r="4" fill={LJ} stroke="none" />
    <rect x="16" y="46" width="30" height="26" fill="#9fc5e8" stroke-width="4" />
    <path d="M54 52 H84 M54 64 H76" stroke={LJ} />
  </svg>
);
/** imagem (montanha e sol) */
export const Imagem = () => (
  <svg {...P}>
    <rect x="10" y="16" width="80" height="68" rx="8" fill="#9fc5e8" />
    <circle cx="68" cy="36" r="8" fill="#ffd23f" />
    <path d="M10 76 L38 44 L58 66 L68 56 L90 76" fill="#7fb069" />
  </svg>
);
/** setas ◀ ▶ do apresentador */
export const Setas = () => (
  <svg {...P}>
    <rect x="6" y="26" width="40" height="48" rx="10" fill={RX} />
    <rect x="54" y="26" width="40" height="48" rx="10" fill={RX} />
    <path d="M32 40 L20 50 L32 60 Z M68 40 L80 50 L68 60 Z" fill="#fff" stroke="#fff" stroke-width="4" />
  </svg>
);
/** carinha a rir (reação) */
export const Riso = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="40" fill="#ffd23f" />
    <path d="M30 40 q6 -8 12 0 M58 40 q6 -8 12 0" />
    <path d="M28 56 Q50 84 72 56 Z" fill="#fff" />
  </svg>
);
export const Estrela = () => (
  <svg {...P}>
    <path d="M50 8 L61 36 L92 38 L68 58 L76 90 L50 72 L24 90 L32 58 L8 38 L39 36 Z" fill="#ffd23f" />
  </svg>
);
/** pódio */
const Podio = () => (
  <svg {...P}>
    <rect x="36" y="30" width="28" height="56" fill="#ffd23f" />
    <rect x="8" y="50" width="28" height="36" fill="#e8e4da" />
    <rect x="64" y="62" width="28" height="24" fill="#e0a26a" />
  </svg>
);

export const infoSevira: InfoJogo = {
  nome: { pt: 'Se Vira!', en: 'Wing It!' },
  cor: RX,
  ico: <Slide />,
  objetivo: {
    pt: 'Monte slides para outra pessoa e depois apresente, de improviso, slides que você nunca viu. A plateia dá a nota.',
    en: 'Make slides for someone else, then improvise a talk on slides you have never seen. The audience scores you.',
  },
  pecas: {
    titulo: { pt: 'Os slides', en: 'The slides' },
    itens: [
      { ico: <Slide />, cor: NOITE, titulo: { pt: 'Tema', en: 'Topic' }, texto: { pt: 'Cada um recebe o tema de outra pessoa, sem saber de quem. Pode editar o título.', en: 'Everyone gets someone else’s topic, without knowing whose. You can edit the title.' } },
      { ico: <Imagem />, cor: VD, titulo: { pt: 'Imagens', en: 'Pictures' }, texto: { pt: 'Até 3: da galeria, de uma busca ou de um link. O resto o jogo completa sozinho.', en: 'Up to 3: from the gallery, a search or a link. The game fills in the rest.' } },
    ],
  },
  passos: [
    { ico: <Imagem />, cor: VD, titulo: { pt: 'Preparar', en: 'Prepare' }, texto: { pt: 'Escolha o título e as imagens do deck e envie.', en: 'Pick the title and pictures for the deck and send.' } },
    { ico: <Setas />, cor: RX, titulo: { pt: 'Apresentar', en: 'Present' }, texto: { pt: 'Na sua vez, passe os slides com ◀ ▶ e invente a apresentação. No último pode terminar antes.', en: 'On your turn, flip slides with ◀ ▶ and make it up. On the last one you can finish early.' } },
    { ico: <Riso />, cor: LJ, titulo: { pt: 'Reagir', en: 'React' }, texto: { pt: 'Quem assiste manda reações que voam na tela.', en: 'The audience sends reactions that fly across the screen.' } },
    { ico: <Estrela />, cor: AM, titulo: { pt: 'Nota', en: 'Score' }, texto: { pt: 'Todos dão de 1 a 5 estrelas (ninguém avalia a si mesmo).', en: 'Everyone gives 1 to 5 stars (nobody rates themselves).' } },
  ],
  fim: [
    { ico: <Podio />, cor: AM, titulo: { pt: 'Pontos', en: 'Points' }, texto: { pt: 'Só quem apresenta pontua: média das estrelas × 200 + 5 por reação. Ganha quem tiver mais.', en: 'Only the presenter scores: average stars × 200 + 5 per reaction. Most points wins.' } },
  ],
};
