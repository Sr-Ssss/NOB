/** ícones do Se Vira! (sem emojis): o traço azul-escuro e o amarelo dos desenhos do tutorial; 1em por defeito, seguem o font-size */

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

const ICONES = {
  // reações
  riso: (
    <g {...T}>
      <circle cx="50" cy="52" r="38" fill={AM} />
      <path d="M30 44q6-8 12 0M58 44q6-8 12 0" fill="none" />
      <path d="M28 58h44q-4 22-22 22T28 58z" fill="#fff" />
      <path d="M18 50q-8 6-6 16M82 50q8 6 6 16" fill="none" stroke="#5bb6ff" />
    </g>
  ),
  palmas: (
    <g {...T}>
      <rect x="22" y="26" width="26" height="54" rx="13" fill={AM} transform="rotate(-18 35 53)" />
      <rect x="52" y="26" width="26" height="54" rx="13" fill={AM} transform="rotate(18 65 53)" />
      <path d="M30 12l6 8M50 6v10M70 12l-6 8" fill="none" />
    </g>
  ),
  uau: (
    <g {...T}>
      <path d="M30 34L22 10l18 12L50 4l10 18 18-12-8 24z" fill={LJ} />
      <circle cx="50" cy="60" r="32" fill={AM} />
      {olhos(54)}
      <ellipse cx="50" cy="76" rx="7" ry="9" fill="#fff" />
    </g>
  ),
  zzz: (
    <g {...T}>
      <circle cx="44" cy="56" r="36" fill={AM} />
      <path d="M26 52q6 6 12 0M50 52q6 6 12 0M36 72h16" fill="none" />
      <path d="M70 8h20L70 30h20" fill="none" stroke-width="5" />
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
    <svg class={'sv-ic ' + cls} width={lado} height={lado} viewBox="0 0 100 100" aria-hidden="true">
      {ICONES[n]}
    </svg>
  );
}
