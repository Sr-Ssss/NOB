import type { JSX } from 'preact';

/** ícones do tribunal (sem emojis): o mesmo traço castanho dos desenhos dos casos; 1em por defeito, seguem o font-size */

const T = { stroke: '#2b1a10', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
const PELE = '#f2c48d';
const OURO = '#f2c230';

const ICONES = {
  // objeção: mão aberta
  mao: (
    <g {...T} fill={PELE}>
      <rect x="18" y="22" width="11" height="34" rx="5.5" />
      <rect x="29" y="10" width="11" height="44" rx="5.5" />
      <rect x="40" y="8" width="11" height="46" rx="5.5" />
      <rect x="51" y="14" width="11" height="40" rx="5.5" />
      <path d="M18 44h44v10q0 20-22 20T18 54z" />
      <path d="M18 54q-6-6-12-2 4 12 14 18" />
    </g>
  ),
  // testemunha: galinha
  galinha: (
    <g {...T}>
      <path d="M30 70l-4 6M46 70l4 6" fill="none" stroke="#e8833a" />
      <path d="M22 30q0-16 14-16t14 16v6q22-12 24 8 0 26-30 26-24 0-22-22z" fill="#fff" />
      <path d="M30 14q-2-8 4-8 2-6 8-2 6 0 4 8z" fill="#e5484d" />
      <path d="M22 30l-12 4 12 4z" fill={OURO} />
      <path d="M22 40q-2 8 4 8" fill="#e5484d" />
      <circle cx="34" cy="27" r="2.5" fill="#2b1a10" stroke="none" />
      <path d="M40 48q10 6 20-2" fill="none" />
    </g>
  ),
  // juiz decide: martelo
  martelo: (
    <g {...T}>
      <path d="M36 40L70 74" stroke="#2b1a10" stroke-width="13" />
      <path d="M36 40L70 74" stroke="#b07a43" stroke-width="6" />
      <rect x="8" y="14" width="40" height="26" rx="6" transform="rotate(45 28 27)" fill="#8a5a2b" />
      <path d="M8 66h30" fill="none" stroke-width="7" />
    </g>
  ),
  // juiz: balança
  balanca: (
    <g {...T}>
      <path d="M40 10v58M24 72h32M12 22h56" fill="none" />
      <path d="M12 22L4 46h16zM68 22l-8 24h16z" fill="none" stroke-width="3" />
      <path d="M2 46h20q0 10-10 10T2 46zM58 46h20q0 10-10 10t-10-10z" fill={OURO} />
      <circle cx="40" cy="12" r="6" fill={OURO} />
    </g>
  ),
  // acusador: dedo a apontar
  dedo: (
    <g {...T} fill={PELE}>
      <rect x="36" y="24" width="38" height="13" rx="6.5" />
      <path d="M12 30q0-8 10-8h20v40H22q-10 0-10-8z" />
      <path d="M22 37h22M22 47h22M22 57h20" fill="none" />
      <path d="M28 22q2-12 14-8l2 10" />
    </g>
  ),
  // réu: algemas
  algemas: (
    <g {...T} fill="none">
      <circle cx="20" cy="48" r="14" stroke="#7d8593" stroke-width="8" />
      <circle cx="60" cy="48" r="14" stroke="#7d8593" stroke-width="8" />
      <circle cx="20" cy="48" r="18" />
      <circle cx="60" cy="48" r="18" />
      <path d="M32 30q8-10 16 0" stroke-width="6" />
    </g>
  ),
  // júri: olho
  olho: (
    <g {...T}>
      <path d="M4 40q36-40 72 0-36 40-72 0z" fill="#fff" />
      <circle cx="40" cy="40" r="14" fill="#2f6fde" />
      <circle cx="40" cy="40" r="6" fill="#2b1a10" stroke="none" />
      <circle cx="45" cy="35" r="3" fill="#fff" stroke="none" />
    </g>
  ),
  // reações do júri (caras desenhadas)
  riso: (
    <g {...T}>
      <circle cx="40" cy="40" r="34" fill="#f6c945" />
      <path d="M20 32q6-8 12 0M48 32q6-8 12 0" fill="none" />
      <path d="M20 44h40q0 22-20 22T20 44z" fill="#b3261e" />
      <path d="M10 40q-4 8 2 12M70 40q4 8-2 12" fill="#5ab8ff" stroke="#2b1a10" stroke-width="3" />
    </g>
  ),
  espanto: (
    <g {...T}>
      <circle cx="40" cy="40" r="34" fill="#f6c945" />
      <circle cx="27" cy="32" r="6" fill="#fff" />
      <circle cx="53" cy="32" r="6" fill="#fff" />
      <path d="M20 20l12-4M60 20l-12-4" fill="none" />
      <ellipse cx="40" cy="56" rx="8" ry="10" fill="#b3261e" />
    </g>
  ),
  pensa: (
    <g {...T}>
      <circle cx="40" cy="40" r="34" fill="#f6c945" />
      <path d="M20 24l12 2M48 20l12 4" fill="none" />
      <circle cx="28" cy="34" r="3.5" fill="#2b1a10" stroke="none" />
      <circle cx="52" cy="34" r="3.5" fill="#2b1a10" stroke="none" />
      <path d="M30 54l20-4" fill="none" />
      <path d="M40 72q-4-10 6-12h10q6 2 2 8" fill={PELE} />
    </g>
  ),
  vaia: (
    <g {...T} fill={PELE}>
      <rect x="24" y="44" width="13" height="32" rx="6.5" />
      <path d="M34 8h26q10 0 10 10v18q0 10-10 10H34z" />
      <path d="M34 8q-10 0-10 10v18q0 10 10 10" />
      <path d="M46 18h22M46 28h22M46 38h20" fill="none" />
    </g>
  ),
  // aceite / recusada
  ok: (
    <g {...T}>
      <rect x="6" y="6" width="68" height="68" rx="14" fill="#3fae5a" />
      <path d="M22 40l12 13 24-26" fill="none" stroke="#fff" stroke-width="10" />
    </g>
  ),
  nao: (
    <g {...T}>
      <rect x="6" y="6" width="68" height="68" rx="14" fill="#e0413f" />
      <path d="M26 26l28 28M54 26L26 54" fill="none" stroke="#fff" stroke-width="10" />
    </g>
  ),
  // a prova liga a outra: elo de corrente
  elo: (
    <g {...T} fill="none">
      <rect x="6" y="26" width="38" height="24" rx="12" transform="rotate(-35 25 38)" stroke-width="8" />
      <rect x="36" y="30" width="38" height="24" rx="12" transform="rotate(-35 55 42)" stroke-width="8" />
    </g>
  ),
  tv: (
    <g {...T}>
      <rect x="6" y="14" width="68" height="46" rx="6" fill="#3f4654" />
      <rect x="14" y="21" width="52" height="32" rx="3" fill="#5ab8ff" />
      <path d="M28 72h24M40 60v12M30 4l10 10 10-10" fill="none" />
    </g>
  ),
  // explicar em voz alta: balão de fala
  fala: (
    <g {...T}>
      <path d="M10 14h60q6 0 6 6v30q0 6-6 6H34L18 72V56h-8q-6 0-6-6V20q0-6 6-6z" fill="#fff" />
      <path d="M18 28h44M18 40h30" fill="none" />
    </g>
  ),
  cadeado: (
    <g {...T}>
      <path d="M24 36V24q0-16 16-16t16 16v12" fill="none" stroke-width="8" />
      <rect x="14" y="34" width="52" height="40" rx="8" fill={OURO} />
      <path d="M40 48v12" fill="none" />
    </g>
  ),
  lapis: (
    <g {...T}>
      <path d="M56 6l18 18-40 40-22 6 6-22z" fill="#f6c945" />
      <path d="M48 14l18 18M18 48l14 14" fill="none" />
      <path d="M12 70l4-14 10 10z" fill="#2b1a10" />
    </g>
  ),
  dado: (
    <g {...T}>
      <rect x="8" y="8" width="64" height="64" rx="12" fill="#fff" />
      <g fill="#2b1a10" stroke="none">
        <circle cx="24" cy="24" r="6" />
        <circle cx="40" cy="40" r="6" />
        <circle cx="56" cy="56" r="6" />
      </g>
    </g>
  ),
  trocar: (
    <g {...T} fill="none" stroke-width="7">
      <path d="M14 36q2-22 26-22 14 0 22 10" />
      <path d="M66 44q-2 22-26 22-14 0-22-10" />
      <path d="M64 10v16H48M16 70V54h16" />
    </g>
  ),
  camara: (
    <g {...T}>
      <path d="M8 26h14l6-10h24l6 10h14v42H8z" fill="#3f4654" />
      <circle cx="40" cy="46" r="14" fill="#5ab8ff" />
    </g>
  ),
  globo: (
    <g {...T} fill="none">
      <circle cx="40" cy="40" r="32" fill="#5ab8ff" />
      <path d="M40 8q-18 32 0 64M40 8q18 32 0 64M10 30h60M10 50h60" />
    </g>
  ),
  aviso: (
    <g {...T}>
      <path d="M40 8l34 62H6z" fill={OURO} />
      <path d="M40 30v18M40 60v1" fill="none" stroke-width="7" />
    </g>
  ),
} satisfies Record<string, JSX.Element>;

export type NomeIcone = keyof typeof ICONES;

/** reações do júri (índice = `r` da ação) */
export const REACOES: NomeIcone[] = ['riso', 'espanto', 'pensa', 'vaia'];

export function Icone({ n, tam, cls = '' }: { n: NomeIcone; tam?: number; cls?: string }) {
  const lado = tam ?? '1em';
  return (
    <svg class={'sj-ic ' + cls} width={lado} height={lado} viewBox="0 0 80 80" aria-hidden="true">
      {ICONES[n]}
    </svg>
  );
}
