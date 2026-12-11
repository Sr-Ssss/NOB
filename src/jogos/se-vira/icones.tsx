/** ícones do Se Vira! (sem emojis): autocolantes (borda branca + sombra) com o traço azul-escuro e o amarelo do tutorial; 1em por defeito, seguem o font-size */

const T = { stroke: '#1b1747', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
const AM = '#ffd23f';
const LJ = '#e8762b';
const AZ = '#1b1747';
const olhos = (y: number, d = 12) => (
  <>
    <circle cx={50 - d} cy={y} r="5" fill={AZ} stroke="none" />
    <circle cx={50 + d} cy={y} r="5" fill={AZ} stroke="none" />
  </>
);

/** uma mão aberta (dedos para cima, polegar à esquerda) */
const MAO = (
  <>
    <rect x="50" y="20" width="9" height="36" rx="4.5" />
    <rect x="59" y="14" width="9" height="42" rx="4.5" />
    <rect x="68" y="18" width="9" height="38" rx="4.5" />
    <rect x="77" y="28" width="8" height="30" rx="4" />
    <path d="M50 46h35v18q0 24-20 24h-2q-13 0-13-14z" />
    <rect x="38" y="46" width="9" height="28" rx="4.5" transform="rotate(-40 46 72)" />
  </>
);

/** estilo autocolante: borda branca grossa + sombra (o mesmo filtro repetido em cada svg; ids iguais com o mesmo conteúdo não fazem mal) */
const AUTOCOLANTE = (
  <filter id="sv-autocolante" x="-20%" y="-20%" width="140%" height="140%">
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

const ICONES = {
  // reações
  riso: (
    <g {...T}>
      <circle cx="50" cy="52" r="38" fill={AM} />
      <path d="M28 42l12 6-12 6M72 42l-12 6 12 6" fill="none" />
      <path d="M26 58h48q-2 26-24 26T26 58z" fill="#7a1f2b" />
      <path d="M30 60h40v6H30z" fill="#fff" stroke="none" />
      <path d="M38 78q12-8 24 0" fill="#ff7a8a" stroke="none" />
      <path d="M16 46q-10 10-4 22 10-2 8-14zM84 46q10 10 4 22-10-2-8-14z" fill="#5bb6ff" stroke-width="4" />
    </g>
  ),
  // duas mãos a bater (a segunda é a primeira ao espelho)
  palmas: (
    <g {...T} stroke-width="5">
      <g transform="rotate(-18 60 70) translate(-8 4)" fill={AM}>
        {MAO}
      </g>
      <g transform="translate(100 0) scale(-1 1) rotate(-18 60 70) translate(-8 4)" fill={AM}>
        {MAO}
      </g>
      <path d="M30 8l6 10M50 0v12M70 8l-6 10M14 26l10 4M86 26l-10 4" fill="none" stroke={LJ} stroke-width="6" />
    </g>
  ),
  // cabeça a explodir: fumo por cima, olhos arregalados
  uau: (
    <g {...T}>
      <path d="M22 40Q8 30 18 18q4-14 18-8 6-10 16-4 12-8 20 4 14-2 14 12 10 10-2 20z" fill={LJ} />
      <path d="M30 32q4-12 14-8 4-8 12-2 10-4 12 6" fill={AM} stroke-width="4" />
      <circle cx="50" cy="62" r="30" fill={AM} />
      <circle cx="38" cy="56" r="9" fill="#fff" />
      <circle cx="62" cy="56" r="9" fill="#fff" />
      <circle cx="38" cy="57" r="4" fill={AZ} stroke="none" />
      <circle cx="62" cy="57" r="4" fill={AZ} stroke="none" />
      <ellipse cx="50" cy="78" rx="7" ry="8" fill="#7a1f2b" />
    </g>
  ),
  // a dormir: bolha no nariz e ZZ
  zzz: (
    <g {...T}>
      <circle cx="44" cy="58" r="34" fill={AM} />
      <path d="M26 54q6 6 12 0M50 54q6 6 12 0" fill="none" />
      <ellipse cx="44" cy="74" rx="5" ry="4" fill="#7a1f2b" />
      <path d="M70 74q10 0 10 8t-8 8q-6 0-4-6" fill="#cfe8ff" stroke-width="4" />
      <path d="M66 8h18L66 26h18" fill="none" stroke="#5b8cff" />
      <path d="M82 30h10l-10 12h10" fill="none" stroke="#5b8cff" stroke-width="4" />
    </g>
  ),
  // botões
  galeria: (
    <g {...T}>
      <rect x="10" y="18" width="80" height="64" rx="8" fill="#fff" />
      <path d="M14 76l24-28 18 20 12-12 18 20z" fill="#3aa35a" />
      <circle cx="68" cy="36" r="8" fill={AM} />
    </g>
  ),
  gif: (
    <g {...T}>
      <rect x="10" y="20" width="80" height="60" rx="8" fill="#fff" />
      <path d="M10 34h80M10 66h80" fill="none" />
      <path d="M20 20v14M36 20v14M52 20v14M68 20v14M20 66v14M36 66v14M52 66v14M68 66v14" fill="none" stroke-width="4" />
      <path d="M42 42v16l14-8z" fill={LJ} />
    </g>
  ),
  link: (
    <g {...T} fill="none" stroke-width="9">
      <path d="M44 56l-10 10a12 12 0 0 1-17-17l12-12a12 12 0 0 1 17 0" />
      <path d="M56 44l10-10a12 12 0 0 1 17 17L71 63a12 12 0 0 1-17 0" />
      <path d="M40 60l20-20" />
    </g>
  ),
  lupa: (
    <g {...T}>
      <path d="M60 60l24 24" fill="none" stroke-width="12" />
      <circle cx="42" cy="42" r="26" fill="#cfe8ff" />
    </g>
  ),
  aviso: (
    <g {...T}>
      <path d="M50 10l42 76H8z" fill={AM} />
      <path d="M50 36v24" fill="none" stroke-width="8" />
      <circle cx="50" cy="73" r="5" fill={AZ} stroke="none" />
    </g>
  ),
  feito: (
    <g {...T}>
      <circle cx="50" cy="50" r="40" fill="#3aa35a" />
      <path d="M30 52l14 14 26-30" fill="none" stroke="#fff" stroke-width="9" />
    </g>
  ),
  meta: (
    <g {...T}>
      <path d="M22 90V10" fill="none" />
      <path d="M22 12h62v44H22z" fill="#fff" />
      <path d="M22 12h16v11H22zM54 12h15v11H54zM38 23h16v11H38zM69 23h15v11H69zM22 34h16v11H22zM54 34h15v11H54zM38 45h16v11H38zM69 45h15v11H69z" fill={AZ} stroke="none" />
    </g>
  ),
  // setas do comando do apresentador (triângulo gordo amarelo)
  recuar: (
    <g {...T}>
      <path d="M80 12L16 50l64 38z" fill={AM} />
      <path d="M66 34v14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" />
    </g>
  ),
  avancar: (
    <g {...T}>
      <path d="M20 12l64 38-64 38z" fill={AM} />
      <path d="M34 34v14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" />
    </g>
  ),
  // imagens de reserva dos slides (quando a pesquisa falha)
  peixe: (
    <g {...T}>
      <path d="M14 50q24-28 54-6l20-14v40L68 56q-30 22-54-6z" fill="#5bb6ff" />
      <circle cx="68" cy="46" r="5" fill={AZ} stroke="none" />
      <path d="M44 40q6 10 0 20" fill="none" />
    </g>
  ),
  pato: (
    <g {...T}>
      <path d="M16 54q0 26 36 26 32 0 32-28-10 8-22 4 4-8 0-16" fill={AM} />
      <circle cx="40" cy="32" r="18" fill={AM} />
      <path d="M22 34l-14 4 14 6z" fill={LJ} />
      <circle cx="40" cy="28" r="4" fill={AZ} stroke="none" />
    </g>
  ),
  gato: (
    <g {...T}>
      <path d="M18 40L20 10l20 16h20l20-16 2 30q6 40-32 40T18 40z" fill="#c9a27a" />
      {olhos(48, 14)}
      <path d="M44 60l6 6 6-6M8 56h22M8 66h22M70 56h22M70 66h22" fill="none" />
    </g>
  ),
  meia: (
    <g {...T}>
      <path d="M36 8h30v50q0 6 4 10l6 6q8 10-2 18-8 6-18-4L34 66q-4-4-2-10z" fill="#fff" />
      <path d="M36 8h30v12H36z" fill="#e5484d" />
      <path d="M35 34h31M34 46h32" fill="none" stroke="#e5484d" stroke-width="5" />
    </g>
  ),
  batata: (
    <g {...T}>
      <path d="M18 56q-6-30 24-38t40 18q8 26-20 36-36 12-44-16z" fill="#c9a27a" />
      <circle cx="38" cy="40" r="2.5" fill={AZ} stroke="none" />
      <circle cx="62" cy="58" r="2.5" fill={AZ} stroke="none" />
      <circle cx="48" cy="64" r="2.5" fill={AZ} stroke="none" />
    </g>
  ),
  pizza: (
    <g {...T}>
      <path d="M12 22q38-18 76 0L50 90z" fill={AM} />
      <path d="M12 22q38-18 76 0l-5 10q-33-14-66 0z" fill={LJ} />
      <circle cx="44" cy="42" r="6" fill="#e5484d" />
      <circle cx="60" cy="54" r="6" fill="#e5484d" />
      <circle cx="48" cy="66" r="5" fill="#e5484d" />
    </g>
  ),
  cato: (
    <g {...T}>
      <path d="M40 84V22a10 10 0 0 1 20 0v62z" fill="#3aa35a" />
      <path d="M40 56H28a8 8 0 0 1-8-8V36a6 6 0 0 1 12 0v8h8M60 46h10v-8a6 6 0 0 1 12 0v8a10 10 0 0 1-10 10H60" fill="#3aa35a" />
      <path d="M26 84h48l-6 12H32z" fill={LJ} />
    </g>
  ),
  foguete: (
    <g {...T}>
      <path d="M38 72l-14 14 4-20zM62 72l14 14-4-20z" fill="#e5484d" />
      <path d="M50 6q22 20 14 66H36Q28 26 50 6z" fill="#fff" />
      <circle cx="50" cy="36" r="8" fill="#5bb6ff" />
      <path d="M42 74q8 22 16 0" fill={LJ} />
    </g>
  ),
  balao: (
    <g {...T}>
      <path d="M50 70q-30-12-30-36a30 30 0 0 1 60 0q0 24-30 36z" fill="#e5484d" />
      <path d="M46 70h8l-4 6zM50 76q-8 8 0 16" fill="none" />
    </g>
  ),
  pinguim: (
    <g {...T}>
      <path d="M50 8q26 0 26 46 0 34-26 34T24 54Q24 8 50 8z" fill={AZ} />
      <path d="M50 30q16 0 16 28 0 22-16 22T34 58q0-28 16-28z" fill="#fff" />
      <circle cx="42" cy="24" r="4" fill="#fff" stroke="none" />
      <circle cx="58" cy="24" r="4" fill="#fff" stroke="none" />
      <path d="M44 32h12l-6 8z" fill={LJ} />
    </g>
  ),
} as const;

export type NomeIcone = keyof typeof ICONES;

/** as reações (`REACOES`) e os desenhos de reserva (`RESERVAS`) de regras.ts são nomes daqui */
export const eIcone = (n: string): n is NomeIcone => n in ICONES;

export function Icone({ n, tam, cls = '' }: { n: NomeIcone; tam?: number; cls?: string }) {
  const lado = tam ?? '1em';
  return (
    <svg class={'sv-ic ' + cls} width={lado} height={lado} viewBox="-8 -8 116 116" aria-hidden="true">
      <defs>{AUTOCOLANTE}</defs>
      <g filter="url(#sv-autocolante)">{ICONES[n]}</g>
    </svg>
  );
}
