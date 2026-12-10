import type { InfoJogo } from '../../ui/infoJogo';
import { Martelo } from './desenhos';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras v2 em info/jogos/sem-juizo.md. Ícones: tribunal (martelo do jogo, saco de prova, peruca) */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#000', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const VM = '#e0413f';
const AZ = '#2f6fde';
const MAD = '#8a5a2b';
const AM = '#e0a100';
const CZ = '#5f5e5a';

/** dedo a apontar (acusação) */
export const Dedo = () => (
  <svg {...P}>
    <path d="M10 44 H60 Q68 44 68 52 Q68 60 60 60 H52 V72 Q52 80 44 80 H26 Q14 80 14 66 V52 Z" fill="#f6c89f" />
    <path d="M60 44 H86 Q92 50 86 56 H66" fill="#f6c89f" />
  </svg>
);
/** escudo (defesa) */
export const Escudo = () => (
  <svg {...P}>
    <path d="M50 8 L86 20 V48 Q86 76 50 92 Q14 76 14 48 V20 Z" fill="#fff" />
    <path d="M50 22 V78 M28 44 H72" stroke={AZ} stroke-width="8" />
  </svg>
);
/** peruca branca de juiz */
export const Peruca = () => (
  <svg {...P}>
    <path d="M20 84 Q10 60 18 40 Q20 14 50 12 Q80 14 82 40 Q90 60 80 84 Z" fill="#fff" />
    <circle cx="50" cy="48" r="18" fill="#f6c89f" />
    <path d="M24 56 Q18 66 24 76 M76 56 Q82 66 76 76" />
  </svg>
);
/** saco de prova com etiqueta */
export const Saco = () => (
  <svg {...P}>
    <path d="M18 24 H82 V86 H18 Z" fill="#eef4f8" />
    <path d="M18 24 H82 V36 H18 Z" fill={VM} />
    <rect x="30" y="50" width="40" height="24" rx="4" fill="#ffd84a" />
  </svg>
);
/** mão aberta: objeção */
export const Mao = () => (
  <svg {...P}>
    <path d="M30 90 Q20 70 22 50 V30 Q22 24 28 24 Q34 24 34 30 V46 V18 Q34 12 40 12 Q46 12 46 18 V44 V14 Q46 8 52 8 Q58 8 58 14 V44 V20 Q58 14 64 14 Q70 14 70 20 V56 L78 44 Q84 38 88 44 Q90 48 86 54 L70 82 Q66 90 58 90 Z" fill="#f6c89f" />
  </svg>
);
/** galinha: testemunha */
export const Galinha = () => (
  <svg {...P}>
    <path d="M30 40 Q30 18 48 18 Q62 18 62 34 Q86 30 88 54 Q86 82 54 84 Q24 84 22 62 Q20 50 30 40 Z" fill="#fff" />
    <path d="M44 18 Q46 6 54 10 Q56 4 62 10" fill={VM} stroke-width="4" />
    <path d="M30 38 L16 42 L30 46 Z" fill="#ffd84a" stroke-width="4" />
    <circle cx="44" cy="32" r="3.5" fill="#000" stroke="none" />
  </svg>
);
/** balança da justiça */
const Balanca = () => (
  <svg {...P}>
    <path d="M50 14 V84 M30 88 H70 M18 30 H82" />
    <path d="M18 30 L8 56 H28 Z" fill={VM} />
    <path d="M82 30 L72 56 H92 Z" fill={AZ} />
  </svg>
);

export const infoSemJuizo: InfoJogo = {
  nome: { pt: 'Sem Juízo', en: 'Out of Order' },
  cor: VM,
  ico: <Martelo cor={MAD} />,
  objetivo: {
    pt: 'Um julgamento absurdo: a acusação contra a defesa, cada uma com 3 provas explicadas em voz alta. O júri vota e o juiz dá a última palavra.',
    en: 'An absurd trial: prosecution against defence, each with 3 pieces of evidence explained out loud. The jury votes and the judge has the last word.',
  },
  pecas: {
    titulo: { pt: 'Quem é quem', en: "Who's who" },
    itens: [
      { ico: <Dedo />, cor: VM, titulo: { pt: 'Acusador', en: 'Prosecutor' }, texto: { pt: 'Quer provar que o réu é culpado.', en: 'Wants to prove the defendant guilty.' } },
      { ico: <Escudo />, cor: AZ, titulo: { pt: 'Réu', en: 'Defendant' }, texto: { pt: 'Quer provar que é inocente.', en: 'Wants to prove they are innocent.' } },
      { ico: <Peruca />, cor: MAD, titulo: { pt: 'Juiz', en: 'Judge' }, texto: { pt: 'Aprova o caso, decide as objeções e vota por último.', en: 'Approves the case, rules on objections and votes last.' } },
      { ico: <Balanca />, cor: CZ, titulo: { pt: 'Júri', en: 'Jury' }, texto: { pt: 'O resto: reage às provas e vota em segredo.', en: 'Everyone else: reacts to the evidence and votes in secret.' } },
    ],
  },
  passos: [
    { ico: <Peruca />, cor: MAD, titulo: { pt: 'Caso', en: 'Case' }, texto: { pt: 'O juiz aprova o caso, troca por outro ou escreve o seu.', en: 'The judge approves the case, swaps it or writes their own.' } },
    { ico: <Saco />, cor: VM, titulo: { pt: 'Provas', en: 'Evidence' }, texto: { pt: '3 rodadas: acusador e depois réu põem 1 prova e explicam em voz alta (25 s).', en: '3 rounds: prosecutor then defendant play 1 piece of evidence and explain it out loud (25 s).' } },
    { ico: <Mao />, cor: AM, titulo: { pt: 'Objeção', en: 'Objection' }, texto: { pt: '2 por lado, contra a prova do outro. O juiz decide: aceita = a prova não conta; recusa = o outro ganha +10 s.', en: '2 per side, against the other’s evidence. The judge rules: accepted = it doesn’t count; refused = the other gets +10 s.' } },
    { ico: <Galinha />, cor: CZ, titulo: { pt: 'Testemunha', en: 'Witness' }, texto: { pt: '1 por lado: um jurado à sorte fala 15 s a seu favor.', en: '1 per side: a random juror speaks 15 s in your favour.' } },
    { ico: <Martelo cor={MAD} />, cor: MAD, titulo: { pt: 'Veredito', en: 'Verdict' }, texto: { pt: 'O júri vota CULPADO ou INOCENTE; o juiz vota por último, vendo os votos.', en: 'The jury votes GUILTY or INNOCENT; the judge votes last, seeing the votes.' } },
  ],
  fim: [
    { ico: <Balanca />, cor: AM, titulo: { pt: 'Pontos', en: 'Points' }, texto: { pt: '100 pontos divididos pelos votos + 50 para quem ganha o veredito. Juiz e júri não pontuam.', en: '100 points split by the votes + 50 to whoever wins the verdict. Judge and jury don’t score.' } },
  ],
};
