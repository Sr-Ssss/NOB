import type { InfoJogo } from '../../ui/infoJogo';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/respostas-rapidas.md. Ícones: balões de pensamento */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#1b1747', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const RX = '#7f77dd';
const AM = '#e0a100';
const VD = '#1d9e75';
const CZ = '#5f5e5a';

/** balão de pensamento com bolinhas */
export const Balao = ({ txt = '' }: { txt?: string }) => (
  <svg {...P}>
    <path d="M22 62 Q6 58 12 42 Q10 22 32 22 Q42 8 60 16 Q82 10 86 30 Q98 44 84 58 Q80 72 60 68 Q44 76 34 66 Q26 68 22 62 Z" fill="#fff59d" />
    <circle cx="20" cy="78" r="6" fill="#fff59d" />
    <circle cx="10" cy="92" r="3.5" fill="#fff59d" />
    {txt && (
      <text x="50" y="52" text-anchor="middle" font-size="26" font-weight="900" fill="#1b1747" stroke="none">
        {txt}
      </text>
    )}
  </svg>
);
export const Lapis = () => (
  <svg {...P}>
    <path d="M20 80 L26 60 L70 16 L84 30 L40 74 Z" fill="#ffd23f" />
    <path d="M20 80 L26 60 L40 74 Z" fill="#f6c89f" />
  </svg>
);
/** dedo a tocar num voto */
export const Voto = () => (
  <svg {...P}>
    <rect x="14" y="14" width="72" height="56" rx="12" fill="#fff" />
    <path d="M32 42 l12 12 l24 -24" stroke={VD} stroke-width="9" />
  </svg>
);
export const Estrela = () => (
  <svg {...P}>
    <path d="M50 8 L61 36 L92 38 L68 58 L76 90 L50 72 L24 90 L32 58 L8 38 L39 36 Z" fill="#ffd23f" />
  </svg>
);
export const Proibido = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="38" fill="#fff" stroke="#d9381e" stroke-width="9" />
    <path d="M24 76 L76 24" stroke="#d9381e" stroke-width="9" />
  </svg>
);

export const infoPensa: InfoJogo = {
  nome: { pt: 'Pensa-Dores', en: 'Deep Thinkers' },
  cor: RX,
  ico: <Balao />,
  objetivo: {
    pt: 'Todos contra todos: escreva as respostas mais engraçadas para as mesmas perguntas e ganhe os votos da sala.',
    en: 'Everyone for themselves: write the funniest answers to the same questions and win the room’s votes.',
  },
  pecas: {
    titulo: { pt: 'Em cada rodada', en: 'Each round' },
    itens: [
      { ico: <Balao txt="3" />, cor: RX, titulo: { pt: '3 perguntas', en: '3 questions' }, texto: { pt: 'Iguais para todos. Não se repetem no jogo.', en: 'The same for everyone. Never repeated in a game.' } },
      { ico: <Proibido />, cor: '#d9381e', titulo: { pt: 'A sua resposta', en: 'Your answer' }, texto: { pt: 'Aparece em cinza: não pode votar nela.', en: 'Shows in grey: you can’t vote for it.' } },
    ],
  },
  passos: [
    { ico: <Lapis />, cor: AM, titulo: { pt: 'Escrever', en: 'Write' }, texto: { pt: 'Responda às 3 no seu ritmo. "Seguinte" pula e depois volta.', en: 'Answer all 3 at your own pace. "Next" skips and comes back later.' } },
    { ico: <Voto />, cor: VD, titulo: { pt: 'Votar', en: 'Vote' }, texto: { pt: '1 voto por pergunta na resposta mais engraçada (nunca na sua). Dá para mudar.', en: '1 vote per question for the funniest answer (never your own). You can change it.' } },
    { ico: <Balao txt="!" />, cor: CZ, titulo: { pt: 'Revelar', en: 'Reveal' }, texto: { pt: 'Olhem para a TV: quem escreveu cada uma e quantos votos levou.', en: 'Look at the TV: who wrote each one and how many votes it got.' } },
  ],
  fim: [
    { ico: <Estrela />, cor: AM, titulo: { pt: 'Pontos', en: 'Points' }, texto: { pt: '1000 × a parte dos votos. Todos os votos: +250 de bônus.', en: '1000 × your share of the votes. Every vote: +250 bonus.' } },
    { ico: <Balao txt="×2" />, cor: RX, titulo: { pt: 'Última rodada', en: 'Last round' }, texto: { pt: 'Vale o dobro. Ganha quem tiver mais pontos no fim.', en: 'Counts double. Most points at the end wins.' } },
  ],
};
