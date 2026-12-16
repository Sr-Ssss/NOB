/**
 * Logo e ícone NOB (info/arquitetura.md → "Logo e ícone", revisto 16/12):
 * o N e o B são os telemóveis dos jogadores, o O é a TV (ecrã plano) — tal como se joga.
 * Cada ecrã tem a sua letra, nas cores dos bonecos: N vermelho, O verde, B nuvem. No ecrã inicial as 3 peças flutuam.
 * O ícone da app é a mesma cena (gerado por info/loja/gerar-icones.mjs a partir daqui).
 */
import { BONECOS } from './bonecos';

const T = '#1d1b26';
export const NOITE = '#26215C';
const CREME = '#F1EFE8';
const VERMELHO = BONECOS[0].cor;
const VERDE = BONECOS[3].cor;
const NUVEM = BONECOS[17].cor;

/** letra Baloo creme com contorno, a mesma nos 3 ecrãs */
function Letra({ l, x, y, tam }: { l: string; x: number; y: number; tam: number }) {
  return (
    <text
      x={x}
      y={y}
      text-anchor="middle"
      font-family="'Baloo 2', system-ui, sans-serif"
      font-weight={800}
      font-size={tam}
      fill={CREME}
      stroke={T}
      stroke-width={7}
      stroke-linejoin="round"
      paint-order="stroke fill"
    >
      {l}
    </text>
  );
}

/** telemóvel com uma letra no ecrã (viewBox 0 0 100 120) */
export function Telemovel({ l, tam = 100 }: { l: 'N' | 'B'; tam?: number }) {
  const cor = l === 'N' ? VERMELHO : NUVEM;
  return (
    <svg class="logo-tel" width={tam} height={tam * 1.2} viewBox="0 0 100 120" role="img" aria-label={l}>
      <rect x={18} y={6} width={64} height={102} rx={14} fill={T} transform="translate(5 6)" />
      <rect x={18} y={6} width={64} height={102} rx={14} fill={CREME} stroke={T} stroke-width={5} />
      <rect x={25} y={18} width={50} height={78} rx={7} fill={cor} stroke={T} stroke-width={3.5} />
      <path d="M43 12 H57" stroke={T} stroke-width={3} stroke-linecap="round" />
      <circle cx={50} cy={102} r={2.6} fill={T} />
      <Letra l={l} x={50} y={79} tam={62} />
    </svg>
  );
}

/** a TV: só um ecrã plano com moldura creme (como os telemóveis), sem pé nem antenas, e o O no ecrã (viewBox 0 0 120 120) */
export function Tela({ tam = 120 }: { tam?: number }) {
  return (
    <svg class="logo-tv" width={tam} height={tam} viewBox="0 0 120 120" role="img" aria-label="O">
      <rect x={6} y={24} width={108} height={70} rx={11} fill={T} transform="translate(5 6)" />
      <rect x={6} y={24} width={108} height={70} rx={11} fill={CREME} stroke={T} stroke-width={5} />
      <rect x={14} y={32} width={92} height={54} rx={6} fill={VERDE} stroke={T} stroke-width={3.5} />
      <circle cx={60} cy={90} r={1.8} fill={T} />
      <Letra l="O" x={60} y={79} tam={58} />
    </svg>
  );
}

/** telemóvel N + TV + telemóvel B do ecrã inicial, a flutuar */
export function Logo() {
  return (
    <h1 class="logo logo-v4" aria-label="NOB">
      <span class="letra-flutua" aria-hidden="true">
        <Telemovel l="N" tam={92} />
      </span>
      <span class="letra-flutua" aria-hidden="true">
        <Tela tam={128} />
      </span>
      <span class="letra-flutua" aria-hidden="true">
        <Telemovel l="B" tam={92} />
      </span>
    </h1>
  );
}
