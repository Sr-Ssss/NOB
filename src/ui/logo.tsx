/**
 * Logo e ícone NOB (info/arquitetura.md → "Logo e ícone", revisto 15/12):
 * cada letra é um boneco da party com a sua personalidade (cores de `BONECOS` em bonecos.tsx):
 * N = o vermelho amassado (olhos desiguais bem afastados, boca torta),
 * O = o verde das bolhas (o buraco é um olho só, língua de fora),
 * B = a nuvem dorminhoca (cada buraco é um olho semicerrado, boca em "o", zZz).
 * Os bonecos escolhíveis não mudam. Traço de rabisco como os bonecos. O ícone da app é o N.
 */
import { BONECOS } from './bonecos';

const T = '#1d1b26';
export const NOITE = '#26215C';
export const ANEL = 'M14 48 A36 36 0 1 0 86 48 A36 36 0 1 0 14 48 Z M38 48 A12 12 0 1 0 62 48 A12 12 0 1 0 38 48 Z';
/** N grosso e amassado (cantos tortos como o vermelho) */
export const LETRA_N = 'M10 92 L14 12 L40 8 L64 46 L60 10 L88 14 L90 90 L62 93 L38 54 L38 88 Z';
/** B fofo como a nuvem (bojos redondos); os buracos são desenhados como olhos */
export const LETRA_B = 'M12 10 H52 Q82 8 82 30 Q82 42 72 47 Q92 52 92 70 Q92 92 62 92 H12 Z';
const BURACO_B1 = 'M33 19 H51 Q62 19 62 28 Q62 38 51 38 H33 Z';
const BURACO_B2 = 'M33 55 H56 Q69 55 69 64.5 Q69 74 56 74 H33 Z';

const VERMELHO = BONECOS[0].cor;
const VERDE = BONECOS[3].cor;
const NUVEM = BONECOS[17].cor;

const linha = (d: string, w = 3.5) => <path d={d} fill="none" stroke={T} stroke-width={w} stroke-linecap="round" stroke-linejoin="round" />;
/** pupila com brilho */
const pupila = (x: number, y: number, r: number) => (
  <>
    <circle cx={x} cy={y} r={r} fill={T} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={Math.max(1.1, r * 0.33)} fill="#fff" />
  </>
);
/** olho da nuvem dentro de um buraco do B: pálpebra roxa a meio, pupila em baixo */
const olhoBuraco = (d: string, palpebra: string, yMeio: number, x0: number, x1: number, px: number, py: number) => (
  <>
    <path d={d} fill="#fff" stroke={T} stroke-width={3.5} stroke-linejoin="round" />
    <circle cx={px} cy={py} r={3.4} fill={T} />
    <path d={palpebra} fill={NUVEM} stroke={T} stroke-width={3.5} stroke-linejoin="round" />
    {linha(`M${x0 - 2} ${yMeio} H${x1 + 2}`, 4)}
  </>
);

type Letra = 'N' | 'O' | 'B';
const DEF: Record<Letra, { d: string; cor: string; evenodd?: boolean }> = {
  N: { d: LETRA_N, cor: VERMELHO },
  O: { d: ANEL, cor: VERDE, evenodd: true },
  B: { d: LETRA_B, cor: NUVEM },
};

function Olhos({ l }: { l: Letra }) {
  if (l === 'N')
    return (
      <>
        <ellipse cx={25} cy={40} rx={9} ry={10.5} fill="#fff" stroke={T} stroke-width={3} />
        {pupila(26.5, 41.5, 4.3)}
        <ellipse cx={76} cy={70} rx={6} ry={7} fill="#fff" stroke={T} stroke-width={3} />
        {pupila(75, 68.5, 2.9)}
      </>
    );
  if (l === 'O')
    return (
      <>
        <circle cx={50} cy={48} r={12} fill="#fff" stroke={T} stroke-width={4} />
        {pupila(52, 50, 5.6)}
      </>
    );
  return (
    <>
      {olhoBuraco(BURACO_B1, 'M33 19 H51 Q62 19 62 28.5 H33 Z', 28.5, 33, 62, 47, 32.5)}
    </>
  );
}

function Resto({ l }: { l: Letra }) {
  // boca torta deitada ao longo da diagonal do N
  if (l === 'N') return <g transform="translate(50 51) rotate(58)">{linha('M-12 0 Q-8 -6 -4 0 Q0 6 4 0 Q8 -5 12 -1')}</g>;
  if (l === 'O')
    return (
      <>
        {linha('M40 72 Q50 82 60 72')}
        <path d="M53 77 Q61 88 64 74" fill={VERMELHO} stroke={T} stroke-width={2.5} stroke-linejoin="round" />
      </>
    );
  return (
    <>
      {/* o buraco de baixo é a boca aberta num bocejo */}
      <path d={BURACO_B2} fill={T} stroke={T} stroke-width={3.5} stroke-linejoin="round" />
      <path d="M40 73 Q47 64 56 68 Q62 71 60 73 Z" fill="#FF7FAF" />
      <g fill="none" stroke="#F1EFE8" stroke-width={3} stroke-linecap="round" stroke-linejoin="round">
        <path d="M78 -2 H86 L78 7 H86" />
        <path d="M91 -12 H96 L91 -6 H96" stroke-width={2.5} />
      </g>
    </>
  );
}

/** uma letra-personagem (viewBox como os bonecos, com espaço em cima para o zZz); os olhos (.olhos) piscam com src/ui/piscar.ts */
export function LetraNOB({ l, tam = 64 }: { l: Letra; tam?: number }) {
  const d = DEF[l];
  const f = `rabisco-${l}`;
  return (
    <svg class="logo-o" width={tam} height={tam} viewBox="-4 -16 112 124" role="img" aria-label={l}>
      <defs>
        <filter id={f} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={l.charCodeAt(0)} />
          <feDisplacementMap in="SourceGraphic" scale="3.5" />
        </filter>
      </defs>
      <g filter={`url(#${f})`}>
        <path d={d.d} fill={d.cor} fill-rule={d.evenodd ? 'evenodd' : 'nonzero'} stroke={T} stroke-width={5} stroke-linejoin="round" />
        <Resto l={l} />
      </g>
      <g class="olhos">
        <Olhos l={l} />
      </g>
    </svg>
  );
}

/** N + O + B do ecrã inicial: 3 personagens a flutuar */
export function Logo() {
  return (
    <h1 class="logo logo-v3" aria-label="NOB">
      {(['N', 'O', 'B'] as const).map((l) => (
        <span key={l} class="letra-flutua" aria-hidden="true">
          <LetraNOB l={l} tam={124} />
        </span>
      ))}
    </h1>
  );
}
