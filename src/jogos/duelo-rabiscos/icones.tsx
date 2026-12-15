import { GRAFITE } from './artes/lapis';

/** ícones do Duelo (sem emojis): autocolantes (borda branca + sombra, como no Se Vira! e no 50/50) com o traço de grafite e as cores pastel das cartas; 1.4em por defeito, seguem o font-size */

const K = GRAFITE;
const OURO = '#f5c542';
const PELE = '#ffdcc2';
const VERDE = '#9fd38c';
const T = { stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;

/** estrela de 4 pontas (brilhos), centrada em (cx, cy) */
const brilho = (cx: number, cy: number, s: number, cor: string) => (
  <path transform={`translate(${cx} ${cy}) scale(${s})`} d="M0-40Q4-4 40 0Q4 4 0 40Q-4 4-40 0Q-4-4 0-40Z" fill={cor} stroke-width={6 / s} />
);
const espada = (rot: number) => (
  <g transform={`rotate(${rot} 50 52)`}>
    <path d="M44 68V18L50 4L56 18V68Z" fill="#e9eef2" />
    <path d="M50 18V62" stroke-width="3" />
    <rect x="30" y="64" width="40" height="10" rx="5" fill={OURO} />
    <rect x="44" y="74" width="12" height="14" rx="3" fill="#9a6a44" stroke-width="5" />
    <circle cx="50" cy="93" r="5" fill={OURO} stroke-width="5" />
  </g>
);
const PUM = 'M50 4L60 20L78 12L78 30L96 36L84 50L96 66L78 70L78 90L60 82L48 96L40 80L22 88L22 70L4 62L18 48L6 32L24 30L24 12L40 20Z';
const DEDOS = 'M20.5 47a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M27.5 45a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M34.5 47a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0';

const ICONES = {
  feito: (
    <>
      <circle cx="50" cy="50" r="40" fill="#5cc16f" />
      <path d="M30 52l14 14 26-30" stroke="#fff" stroke-width="10" />
    </>
  ),
  dado: (
    <>
      <path d="M50 10L86 28L50 46L14 28Z" fill="#fffdf2" />
      <path d="M14 28L50 46L50 90L14 72Z" fill="#e6e1f5" />
      <path d="M86 28L50 46L50 90L86 72Z" fill="#cfc6ea" />
      {[[50, 28], [24, 44], [40, 74], [57, 74], [68, 59], [79, 44]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5.5" fill={K} stroke="none" />
      ))}
    </>
  ),
  // luta: duas espadas cruzadas
  espadas: (
    <>
      {espada(-42)}
      {espada(42)}
    </>
  ),
  trofeu: (
    <>
      <path d="M30 24Q12 22 14 36Q16 48 32 48M70 24Q88 22 86 36Q84 48 68 48" stroke-width="8" />
      <path d="M26 12H74V34Q74 62 50 62Q26 62 26 34Z" fill={OURO} />
      <path d="M50 22L54 31L63 32L56 38L58 47L50 42L42 47L44 38L37 32L46 31Z" fill="#fff3b0" stroke-width="3" />
      <rect x="43" y="61" width="14" height="13" fill="#d9a520" stroke-width="5" />
      <rect x="28" y="74" width="44" height="16" rx="4" fill="#a8673a" />
      <path d="M33 18V34" stroke="#fff" stroke-width="4" />
    </>
  ),
  // caiu: pum!
  explosao: (
    <>
      <path d={PUM} fill="#ff8a3d" />
      <path transform="translate(50 50) scale(.55) translate(-50 -50)" d={PUM} fill="#ffe066" stroke-width="7" />
    </>
  ),
  // criatura nova
  brilho: (
    <>
      {brilho(42, 50, 1, '#ffd84d')}
      {brilho(80, 20, 0.42, '#ffd84d')}
      {brilho(78, 80, 0.34, '#9fd8ff')}
    </>
  ),
  // andou: as pegadas da face Andar
  pegadas: (
    <g transform="translate(6 2)">
      <path d="M22 72Q20 56 31 54Q42 56 40 72Q39 84 31 84Q23 84 22 72Z" fill={VERDE} stroke-width="5" />
      <path d={DEDOS} fill={VERDE} stroke-width="3.5" />
      <path d="M50 40Q48 24 59 22Q70 24 68 40Q67 52 59 52Q51 52 50 40Z" fill={VERDE} stroke-width="5" />
      <path transform="translate(28 -32)" d={DEDOS} fill={VERDE} stroke-width="3.5" />
    </g>
  ),
  // poder do mago
  varinha: (
    <>
      <path d="M16 88L62 42" stroke-width="18" />
      <path d="M16 88L62 42" stroke="#6a4a8c" stroke-width="10" />
      <path d="M54 50L62 42" stroke="#fff" stroke-width="10" />
      <path d="M74 10L79 22L92 23L82 31L85 44L74 37L63 44L66 31L56 23L69 22Z" fill={OURO} stroke-width="5" />
      {brilho(30, 30, 0.28, '#ffd84d')}
      {brilho(88, 62, 0.24, '#c7a3f5')}
    </>
  ),
  pergaminho: (
    <>
      <path d="M26 22H74V80H26Z" fill="#f6e7c1" />
      <rect x="18" y="10" width="64" height="15" rx="7.5" fill="#e3c98d" />
      <rect x="18" y="76" width="64" height="15" rx="7.5" fill="#e3c98d" />
      <path d="M34 38H66M34 50H66M34 62H52" stroke-width="4" />
      <circle cx="64" cy="64" r="8" fill="#e0574a" stroke-width="4" />
    </>
  ),
  ampulheta: (
    <>
      <path d="M28 16Q28 42 46 50Q28 58 28 84H72Q72 58 54 50Q72 42 72 16Z" fill="#eaf5ff" />
      <path d="M35 30Q42 44 50 47Q58 44 65 30Z" fill="#ffcc5c" stroke-width="4" />
      <path d="M33 84Q36 68 50 66Q64 68 67 84Z" fill="#ffcc5c" stroke-width="4" />
      <path d="M50 50V66" stroke="#d99a2b" stroke-width="3" />
      <rect x="20" y="6" width="60" height="11" rx="4" fill="#a8673a" />
      <rect x="20" y="83" width="60" height="11" rx="4" fill="#a8673a" />
    </>
  ),
  // largar o dado
  lixo: (
    <>
      <path d="M24 36L30 90H70L76 36Z" fill="#cfd6dc" />
      <path d="M40 46L42 80M50 46V80M60 46L58 80" stroke-width="4" />
      <g transform="rotate(-14 30 30)">
        <rect x="18" y="24" width="64" height="11" rx="4" fill="#aab6c0" />
        <path d="M42 24Q42 15 50 15Q58 15 58 24" />
      </g>
    </>
  ),
  // mãozinha a apontar (o indicador à esquerda, o polegar por cima dos dedos dobrados)
  mao: (
    <>
      <path d="M28 52Q28 44 36 44H72Q82 44 82 54V72Q82 94 60 94H46Q28 94 28 76Z" fill={PELE} />
      <path d="M28 54V12Q28 4 36 4Q44 4 44 12V54" fill={PELE} />
      <path d="M44 48Q50 42 56 48Q62 42 69 48Q76 42 82 52M56 48V60M69 48V60" stroke-width="4" />
      <path d="M30 70Q48 60 66 66Q70 72 62 76Q46 80 32 80Z" fill={PELE} stroke-width="5" />
      <path d="M33 12H39" stroke="#e9a98a" stroke-width="3" />
    </>
  ),
  // poder sem alvo agora: mira riscada
  semAlvo: (
    <>
      <circle cx="50" cy="50" r="38" fill="#fffdf2" />
      <circle cx="50" cy="50" r="20" fill="#ffb3a8" />
      <circle cx="50" cy="50" r="6" fill={K} stroke="none" />
      <path d="M22 78L78 22" stroke="#e0453a" stroke-width="10" />
    </>
  ),
} as const;

export type NomeIcone = keyof typeof ICONES;

/** borda branca + sombra (o mesmo filtro repetido em cada svg; ids iguais com o mesmo conteúdo não fazem mal) */
const AUTOCOLANTE = (
  <filter id="dr-autocolante" x="-20%" y="-20%" width="140%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d" />
    <feFlood flood-color="#fff" />
    <feComposite in2="d" operator="in" result="w" />
    <feOffset in="d" dx="2" dy="5" result="o" />
    <feFlood flood-color="#000" flood-opacity=".35" />
    <feComposite in2="o" operator="in" result="sh" />
    <feMerge>
      <feMergeNode in="sh" />
      <feMergeNode in="w" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

/** `x`/`y` para pôr o ícone dentro de outro svg */
export function Icone({ n, tam, cls = '', x, y }: { n: NomeIcone; tam?: number; cls?: string; x?: number; y?: number }) {
  const lado = tam ?? '1.4em'; // um pouco maior que a letra: com a borda branca, a 1em ficava pequeno
  return (
    <svg class={'dr-ic ' + cls} x={x} y={y} width={lado} height={lado} viewBox="-8 -8 116 116" style={{ verticalAlign: '-0.4em' }} aria-hidden="true">
      <defs>{AUTOCOLANTE}</defs>
      <g filter="url(#dr-autocolante)">
        <g {...T}>{ICONES[n]}</g>
      </g>
    </svg>
  );
}
