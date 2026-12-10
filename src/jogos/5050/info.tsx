import type { InfoJogo } from '../../ui/infoJogo';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/meio-a-meio.md. Ícones desenhados aqui (sem emojis) */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#1b1747', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const CORAL = '#d85a30';
const TEAL = '#1d9e75';
const AM = '#e0a100';
const RX = '#534ab7';
const CZ = '#5f5e5a';

/** balança equilibrada */
const Balanca = () => (
  <svg {...P}>
    <path d="M50 14 V84 M30 88 H70 M18 30 H82" />
    <path d="M18 30 L8 56 H28 Z M82 30 L72 56 H92 Z" fill="#fff" />
    <circle cx="50" cy="14" r="6" fill="#ffd23f" />
  </svg>
);
/** lápis a escrever */
export const Lapis = () => (
  <svg {...P}>
    <path d="M20 80 L26 60 L70 16 L84 30 L40 74 Z" fill="#ffd23f" />
    <path d="M20 80 L26 60 L40 74 Z" fill="#f6c89f" />
  </svg>
);
/** dois botões SIM / NÃO */
const SimNao = () => (
  <svg {...P}>
    <rect x="8" y="26" width="38" height="48" rx="10" fill={CORAL} />
    <rect x="54" y="26" width="38" height="48" rx="10" fill={TEAL} />
    <path d="M18 50 l7 8 l12 -16" stroke="#fff" />
    <path d="M65 40 l16 20 M81 40 l-16 20" stroke="#fff" />
  </svg>
);
/** barra dividida ao meio */
const Barra = () => (
  <svg {...P}>
    <rect x="8" y="34" width="42" height="32" rx="6" fill={CORAL} />
    <rect x="50" y="34" width="42" height="32" rx="6" fill={TEAL} />
    <path d="M50 22 V78" stroke-dasharray="6 6" />
  </svg>
);
/** máscara: autor anónimo */
const Mascara = () => (
  <svg {...P}>
    <path d="M10 34 Q50 20 90 34 Q88 70 50 80 Q12 70 10 34 Z" fill="#fff" />
    <ellipse cx="34" cy="46" rx="9" ry="6" fill="#1b1747" />
    <ellipse cx="66" cy="46" rx="9" ry="6" fill="#1b1747" />
  </svg>
);
/** estrela */
export const Estrela = () => (
  <svg {...P}>
    <path d="M50 8 L62 36 L92 38 L68 58 L76 88 L50 72 L24 88 L32 58 L8 38 L38 36 Z" fill="#ffd23f" />
  </svg>
);
/** ×2 */
export const Dobro = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="40" fill="#ffd23f" />
    <path d="M26 38 L46 62 M46 38 L26 62" />
    <path d="M56 40 Q66 30 74 38 Q80 46 56 64 H78" />
  </svg>
);

export const info5050: InfoJogo = {
  nome: '50/50',
  cor: CORAL,
  ico: <Balanca />,
  objetivo: {
    pt: 'Escreva uma pergunta com 2 respostas e tente dividir a sala exatamente ao meio: metade escolhe uma, metade escolhe a outra.',
    en: 'Write a question with 2 answers and try to split the room exactly in half: half pick one, half pick the other.',
  },
  pecas: {
    titulo: { pt: 'O que há na tela', en: "What's on screen" },
    itens: [
      { ico: <Lapis />, cor: AM, titulo: { pt: 'Sua pergunta', en: 'Your question' }, texto: { pt: 'Complete uma frase pronta ou escreva a sua. As respostas são Sim / Não, mas pode mudá-las.', en: 'Fill in a ready sentence or write your own. Answers are Yes / No, but you can change them.' } },
      { ico: <SimNao />, cor: TEAL, titulo: { pt: 'Os dois lados', en: 'The two sides' }, texto: { pt: 'Cada pergunta tem duas respostas; os outros votam numa delas.', en: 'Each question has two answers; the others vote for one.' } },
      { ico: <Mascara />, cor: CZ, titulo: { pt: 'Autor secreto', en: 'Secret author' }, texto: { pt: 'Ninguém sabe de quem é a pergunta até o resultado aparecer.', en: "Nobody knows whose question it is until the result shows." } },
    ],
  },
  passos: [
    { ico: <Lapis />, cor: AM, titulo: { pt: 'Escrever', en: 'Write' }, texto: { pt: 'Todos escrevem uma pergunta ao mesmo tempo e enviam. Quem não enviar não conta.', en: "Everyone writes a question at once and sends it. Not sent = doesn't count." } },
    { ico: <SimNao />, cor: TEAL, titulo: { pt: 'Votar', en: 'Vote' }, texto: { pt: 'Uma pergunta de cada vez: todos menos o autor escolhem um lado.', en: 'One question at a time: everyone but the author picks a side.' } },
    { ico: <Barra />, cor: RX, titulo: { pt: 'Revelar', en: 'Reveal' }, texto: { pt: 'A barra mostra como a sala se dividiu e de quem era a pergunta.', en: 'The bar shows how the room split and whose question it was.' } },
  ],
  fim: [
    { ico: <Balanca />, cor: CORAL, titulo: { pt: 'Só o autor pontua', en: 'Only the author scores' }, texto: { pt: 'Quanto mais perto de metade/metade, mais pontos (até 1000). Quem vota não ganha pontos.', en: 'The closer to half/half, the more points (up to 1000). Voters score nothing.' } },
    { ico: <Estrela />, cor: AM, titulo: { pt: 'Divisão perfeita', en: 'Perfect split' }, texto: { pt: 'Diferença de 1 voto ou menos: +500 de bônus.', en: '1 vote apart or less: +500 bonus.' } },
    { ico: <Dobro />, cor: RX, titulo: { pt: 'Última rodada', en: 'Last round' }, texto: { pt: 'Vale o dobro.', en: 'Counts double.' } },
  ],
};
