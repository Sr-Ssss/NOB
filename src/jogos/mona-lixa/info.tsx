import type { InfoJogo } from '../../ui/infoJogo';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/rabiscos.md. Ícones: museu (moldura dourada, placas de latão) */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#2a1a10', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const BORDO = '#7a1f2b';
const OURO = '#c99a2e';
const VD = '#2f9a4a';
const VM = '#d9381e';
const CZ = '#5f5e5a';

/** moldura dourada com rabisco */
const Moldura = () => (
  <svg {...P}>
    <rect x="8" y="12" width="84" height="76" rx="4" fill={OURO} />
    <rect x="20" y="24" width="60" height="52" fill="#fff" stroke-width="4" />
    <path d="M28 64 Q38 36 50 56 T72 40" stroke="#d85a30" />
  </svg>
);
/** placa de latão com linhas */
const Placa = ({ cor = '#e6c06a' }: { cor?: string }) => (
  <svg {...P}>
    <rect x="8" y="28" width="84" height="44" rx="8" fill={cor} />
    <circle cx="18" cy="50" r="3" fill="#2a1a10" stroke="none" />
    <circle cx="82" cy="50" r="3" fill="#2a1a10" stroke="none" />
    <path d="M30 44 H70 M30 58 H60" stroke-width="5" />
  </svg>
);
const Pincel = () => (
  <svg {...P}>
    <path d="M28 72 L72 18 L82 26 L38 80 Z" fill="#e0a26a" />
    <path d="M28 72 Q14 76 12 90 Q28 92 38 80 Z" fill="#d85a30" />
  </svg>
);
/** máscara: título falso */
const Mascara = () => (
  <svg {...P}>
    <path d="M10 34 Q50 20 90 34 Q88 70 50 80 Q12 70 10 34 Z" fill="#fff" />
    <ellipse cx="34" cy="46" rx="9" ry="6" fill="#2a1a10" />
    <ellipse cx="66" cy="46" rx="9" ry="6" fill="#2a1a10" />
  </svg>
);
const Certo = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="40" fill={VD} />
    <path d="M30 52 l14 14 l26 -28" stroke="#fff" stroke-width="9" />
  </svg>
);

export const infoMona: InfoJogo = {
  nome: { pt: 'Mona Lixa', en: 'Mona Lies' },
  cor: BORDO,
  ico: <Moldura />,
  objetivo: {
    pt: 'Desenhe em segredo o título que saiu. Depois todos inventam títulos falsos para cada desenho e tentam adivinhar o verdadeiro.',
    en: 'Secretly draw the title you got. Then everyone makes up fake titles for each drawing and tries to guess the real one.',
  },
  pecas: {
    titulo: { pt: 'As placas', en: 'The plaques' },
    itens: [
      { ico: <Placa cor="#9fd9a8" />, cor: VD, titulo: { pt: 'Verdadeira', en: 'Real' }, texto: { pt: 'O título que o artista desenhou.', en: 'The title the artist drew.' } },
      { ico: <Placa cor="#f1a3a3" />, cor: VM, titulo: { pt: 'Falsas', en: 'Fakes' }, texto: { pt: 'Inventadas pelos outros jogadores, mais uma da casa.', en: 'Made up by the other players, plus one from the house.' } },
    ],
  },
  passos: [
    { ico: <Pincel />, cor: OURO, titulo: { pt: 'Desenhar', en: 'Draw' }, texto: { pt: 'Desenhe o título que saiu (pode trocar) e envie.', en: 'Draw the title you got (you can change it) and send.' } },
    { ico: <Mascara />, cor: CZ, titulo: { pt: 'Inventar', en: 'Make up' }, texto: { pt: 'Para cada desenho, escreva um título falso que pareça verdadeiro.', en: 'For each drawing, write a fake title that sounds real.' } },
    { ico: <Placa />, cor: BORDO, titulo: { pt: 'Escolher', en: 'Pick' }, texto: { pt: 'Escolha a placa que acha verdadeira (nunca a sua). O artista não vota.', en: 'Pick the plaque you think is real (never your own). The artist doesn’t vote.' } },
    { ico: <Moldura />, cor: OURO, titulo: { pt: 'Revelar', en: 'Reveal' }, texto: { pt: 'Uma placa de cada vez; a verdadeira fica para o fim.', en: 'One plaque at a time; the real one comes last.' } },
  ],
  fim: [
    { ico: <Certo />, cor: VD, titulo: { pt: 'Acertar', en: 'Guess right' }, texto: { pt: '+1000.', en: '+1000.' } },
    { ico: <Mascara />, cor: VM, titulo: { pt: 'Enganar', en: 'Fool someone' }, texto: { pt: '+500 por cada pessoa que escolheu o seu título falso.', en: '+500 for each person who picked your fake title.' } },
    { ico: <Pincel />, cor: OURO, titulo: { pt: 'Artista', en: 'Artist' }, texto: { pt: '+500 por acerto, mas fica com 0 se todos acertarem.', en: '+500 per right guess, but 0 if everyone guesses right.' } },
  ],
};
