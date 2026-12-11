import { COR_NAO, COR_SIM } from '../../ui/comuns';

/** ícones do 50/50 (sem emojis): autocolantes (borda branca + sombra, como no Se Vira!) com o traço escuro e as cores da balança; 1.4em por defeito, seguem o font-size */

const K = '#1d1b26';
const OURO = '#f5c542';
const VD = '#3aa35a';
const T = { stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

/** setas: contorno escuro por baixo + cor por cima */
const arco = (d: string, cor: string) => (
  <>
    <path d={d} fill="none" stroke-width="18" />
    <path d={d} fill="none" stroke={cor} stroke-width="8" />
  </>
);

const ICONES = {
  lapis: (
    <g transform="rotate(40 50 50)">
      <rect x="40" y="16" width="20" height="56" fill={OURO} />
      <path d="M40 72h20l-10 22z" fill="#f0bf86" />
      <path d="M46.5 86h7l-3.5 8z" fill={K} />
      <rect x="40" y="4" width="20" height="14" rx="4" fill="#ff8fb1" />
      <path d="M50 18v54" fill="none" stroke-width="3" />
    </g>
  ),
  // trocar: seta azul (Sim) e seta vermelha (Não) em roda
  trocar: (
    <>
      {arco('M18 50a32 32 0 0 1 56-22', COR_SIM)}
      <path d="M62 14l22 4-8 20z" fill={COR_SIM} />
      {arco('M82 50a32 32 0 0 1-56 22', COR_NAO)}
      <path d="M38 86l-22-4 8-20z" fill={COR_NAO} />
    </>
  ),
  feito: (
    <>
      <circle cx="50" cy="50" r="40" fill={VD} />
      <path d="M30 52l14 14 26-30" fill="none" stroke="#fff" stroke-width="10" />
    </>
  ),
  // "é a tua": trevo da sorte
  trevo: (
    <>
      <path d="M50 52q10 20 4 40" fill="none" stroke-width="12" />
      <path d="M50 52q10 20 4 40" fill="none" stroke="#2f8a4a" stroke-width="5" />
      {[45, 135, 225, 315].map((a) => (
        <path key={a} transform={`rotate(${a} 50 50)`} d="M50 50C34 40 32 18 44 16q6-1 6 8q0-9 6-8c12 2 10 24-6 34z" fill={VD} />
      ))}
    </>
  ),
  // Mestre do Meio
  alvo: (
    <>
      <circle cx="46" cy="54" r="38" fill={COR_NAO} />
      <circle cx="46" cy="54" r="26" fill="#fff" />
      <circle cx="46" cy="54" r="13" fill={COR_NAO} />
      <path d="M46 54L86 14" fill="none" />
      <path d="M78 8l8 6 6 8-10 2z" fill={OURO} />
    </>
  ),
  // Unanimidade: todos do mesmo lado
  todos: (
    <>
      {[22, 50, 78].map((x, i) => (
        <g key={x} transform={`translate(0 ${i === 1 ? -6 : 4})`}>
          <path d={`M${x - 16} 88q0-26 16-26t16 26z`} fill={COR_SIM} />
          <circle cx={x} cy="48" r="13" fill="#f2c48d" />
        </g>
      ))}
      <path d="M50 4l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill={OURO} stroke-width="4" />
    </>
  ),
  // Último Segundo: cronómetro
  relogio: (
    <>
      <rect x="42" y="4" width="16" height="12" rx="3" fill={OURO} />
      <path d="M76 20l8 8" stroke-width="9" />
      <circle cx="50" cy="56" r="38" fill={OURO} />
      <circle cx="50" cy="56" r="29" fill="#fff" />
      <path d="M50 56a24 24 0 0 0 0-24z" fill={COR_NAO} stroke="none" opacity=".8" />
      <path d="M50 56V32" fill="none" />
      <circle cx="50" cy="56" r="4" fill={K} />
    </>
  ),
  balanca: (
    <>
      <path d="M50 14v66" fill="none" stroke-width="9" />
      <path d="M50 14v66" fill="none" stroke-width="3" stroke="#c98a1c" />
      <path d="M30 90h40l-6-10H36z" fill="#d4945a" />
      <path d="M14 26h72" fill="none" stroke-width="10" />
      <path d="M14 26h72" fill="none" stroke-width="4" stroke={OURO} />
      <circle cx="50" cy="16" r="7" fill={OURO} />
      <path d="M14 26L4 56M14 26l10 30M86 26L76 56M86 26l10 30" fill="none" stroke-width="3" />
      <path d="M2 56h24q-2 12-12 12T2 56z" fill={COR_SIM} />
      <path d="M74 56h24q-2 12-12 12T74 56z" fill={COR_NAO} />
    </>
  ),
} as const;

export type NomeIcone = keyof typeof ICONES;

/** borda branca + sombra (o mesmo filtro repetido em cada svg; ids iguais com o mesmo conteúdo não fazem mal) */
const AUTOCOLANTE = (
  <filter id="i5050-autocolante" x="-20%" y="-20%" width="140%" height="140%">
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

/** `x`/`y` para pôr o ícone dentro de outro svg (ex.: o relógio da balança) */
export function Icone({ n, tam, cls = '', x, y }: { n: NomeIcone; tam?: number; cls?: string; x?: number; y?: number }) {
  const lado = tam ?? '1.4em'; // um pouco maior que a letra: com a borda branca, a 1em ficava pequeno
  return (
    <svg class={'i5050-ic ' + cls} x={x} y={y} width={lado} height={lado} viewBox="-8 -8 116 116" style={{ verticalAlign: '-0.4em' }} aria-hidden="true">
      <defs>{AUTOCOLANTE}</defs>
      <g filter="url(#i5050-autocolante)">
        <g {...T}>{ICONES[n]}</g>
      </g>
    </svg>
  );
}
