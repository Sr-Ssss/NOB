/**
 * Estilo "rabisco em standee" (aprovado 03/12): desenho a marcador recortado em cartão e de pé numa base de plástico.
 * Cada forma: espessura de cartão + borda branca fina, sombra tracejada em baixo-direita, luz em cima-esquerda, traço de tinta.
 * Árvores, arbustos e pedras: pés em (x,y), `f` = escala da perspetiva (~100 unidades = largura de uma casa).
 * Precisa de `<DefsRabisco />` dentro do mesmo <svg> (padrão do tracejado). Decorativo.
 */
import type { ComponentChildren } from 'preact';

const TINTA = '#2b2a33';
const CARTAO = '#c9bb9f';
const BORDA = 7;

/** escurece (k<1) ou clareia (k>1) uma cor #rrggbb */
export function tom(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return `rgb(${c.join(',')})`;
}

export const COR = {
  folha: '#4fa456',
  pinho: '#2f8a5a',
  arbusto: '#66b45a',
  madeira: '#a56d3d',
  tabua: '#c8955c',
  pedra: '#aeadbb',
  agua: '#5aa9dc',
  telhado: '#cf5a42',
  parede: '#f0dfba',
  neve: '#f2f6fb',
  palha: '#eac257',
  areia: '#e5cf98',
  magia: '#c9c3dc',
};

export function DefsRabisco() {
  return (
    <defs>
      <pattern id="dr-trac" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <path d="M0 0V6" stroke="#0002" stroke-width="2.2" />
      </pattern>
    </defs>
  );
}

let nClip = 0;
/** uma forma pintada a marcador; `f` = escala dos traços (1 dentro de um <g scale>), `luz` = desvio da parte iluminada */
export function Marcador({ d, cor, f = 1, luz = [-6, -5], linhas, borda = true }: { d: string; cor: string; f?: number; luz?: [number, number]; linhas?: string; borda?: boolean }) {
  const id = `dr-c${nClip++}`;
  return (
    <g stroke-linejoin="round" stroke-linecap="round">
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      {borda && <path d={d} transform={`translate(${2.5 * f} ${2.5 * f})`} fill={CARTAO} stroke={CARTAO} stroke-width={BORDA * f} />}
      {borda && <path d={d} fill="#fff" stroke="#fff" stroke-width={BORDA * f} />}
      <g clip-path={`url(#${id})`}>
        <path d={d} fill={tom(cor, 0.68)} />
        <path d={d} fill="url(#dr-trac)" />
        <path d={d} transform={`translate(${luz[0] * f} ${luz[1] * f})`} fill={cor} />
        <path d={d} transform={`translate(${luz[0] * 2.2 * f} ${luz[1] * 2.2 * f})`} fill={tom(cor, 1.35)} opacity="0.5" />
      </g>
      <path d={d} fill="none" stroke={TINTA} stroke-width={2.8 * f} />
      {linhas && <path d={linhas} fill="none" stroke={TINTA} stroke-width={1.8 * f} opacity="0.6" />}
    </g>
  );
}

const Traco = ({ d, w = 2.2, c = TINTA, op = 1 }: { d: string; w?: number; c?: string; op?: number }) => <path d={d} fill="none" stroke={c} stroke-width={w} stroke-linecap="round" stroke-linejoin="round" opacity={op} />;

/** nuvem com bossas (copa, arbusto, margem de lago) */
export function nuvem(cx: number, cy: number, rx: number, ry: number, n: number, sem = 0): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + sem;
    const k = 1 + 0.06 * Math.sin(i * 2.7 + sem * 5);
    return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  pts.forEach(([x, y], i) => {
    const [x2, y2] = pts[(i + 1) % n];
    const [mx, my] = [(x + x2) / 2, (y + y2) / 2];
    const [ox, oy] = [mx - cx, my - cy];
    const l = Math.hypot(ox, oy) || 1;
    const b = 0.42 * Math.hypot(x2 - x, y2 - y);
    d += `Q${(mx + (ox / l) * b).toFixed(1)} ${(my + (oy / l) * b).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  });
  return d + 'Z';
}

/** base de plástico do standee */
export const Base = ({ w = 30 }: { w?: number }) => (
  <>
    <ellipse cx="8" cy="3" rx={w * 1.2} ry={w * 0.28} fill="#0003" />
    <path d={`M${-w} 4Q0 -5 ${w} 4Q${w} 11 0 12Q${-w} 11 ${-w} 4Z`} fill="#3a3946" />
    <path d={`M${-w * 0.6} 3Q0 -2 ${w * 0.6} 3`} stroke="#56556a" stroke-width="2" fill="none" />
  </>
);

type Pe = { x: number; y: number; f: number };
const Em = ({ x, y, f, children }: Pe & { children: ComponentChildren }) => <g transform={`translate(${x} ${y}) scale(${f})`}>{children}</g>;

export function Folhosa({ x, y, f, alto = 150, semente = 0 }: Pe & { alto?: number; semente?: number }) {
  const s = alto / 150;
  const tronco = `M${-9 * s} 0Q${-6 * s} ${-30 * s} ${-7 * s} ${-62 * s}L${-22 * s} ${-80 * s}L${-16 * s} ${-84 * s}L${-4 * s} ${-72 * s}L${-3 * s} ${-90 * s}H${4 * s}L${5 * s} ${-70 * s}L${18 * s} ${-86 * s}L${23 * s} ${-80 * s}L${8 * s} ${-60 * s}Q${7 * s} ${-30 * s} ${11 * s} 0Z`;
  const tufos = [[-26, -112], [6, -128], [22, -100], [-6, -96], [-30, -88]].map(([a, b]) => `M${(a - 7) * s} ${b * s}q${7 * s} ${-7 * s} ${14 * s} 0`).join('');
  return (
    <Em x={x} y={y} f={f}>
      <Base w={26 * s} />
      <Marcador d={tronco} cor={COR.madeira} luz={[-3, 0]} />
      <Traco d={`M${-2 * s} ${-12 * s}v${-14 * s}M${3 * s} ${-36 * s}v${-10 * s}`} w={1.6} c="#5a3a1e" op={0.8} />
      <Marcador d={nuvem(0, -108 * s, 56 * s, 44 * s, 11, semente)} cor={COR.folha} />
      <Traco d={tufos} c="#2f7440" />
    </Em>
  );
}

export function Pinheiro({ x, y, f, alto = 160 }: Pe & { alto?: number }) {
  const s = alto / 160;
  const saia = (top: number, base: number, w: number) => {
    let d = `M0 ${top}L${w * 0.92} ${base - 4}`;
    const n = 4;
    for (let i = n; i >= 0; i--) {
      const xx = -w + (2 * w * i) / n;
      d += i === n ? `Q${w} ${base + 4} ${xx} ${base}` : `Q${xx + w / n} ${base + 9} ${xx} ${base}`;
    }
    return d + `L0 ${top}Z`;
  };
  return (
    <Em x={x} y={y} f={f}>
      <Base w={24 * s} />
      <Marcador d={`M${-7 * s} 0V${-34 * s}H${7 * s}V0Z`} cor={COR.madeira} luz={[-3, 0]} />
      {[[-160, -96, 30], [-122, -64, 42], [-86, -30, 54]].map(([t, b, w], i) => (
        <Marcador key={i} d={saia(t * s, b * s, w * s)} cor={COR.pinho} />
      ))}
      <Traco d={`M${-14 * s} ${-80 * s}l8 6M${12 * s} ${-50 * s}l-8 6M${-24 * s} ${-44 * s}l8 6`} w={2} c="#1d5c3f" op={0.9} />
    </Em>
  );
}

export function Arbusto({ x, y, f, semente = 1, flores = semente % 2 === 0 }: Pe & { semente?: number; flores?: boolean }) {
  return (
    <Em x={x} y={y} f={f}>
      <Base w={28} />
      <Marcador d={nuvem(0, -24, 38, 24, 9, semente)} cor={COR.arbusto} />
      <Traco d="M-10 -16q5 -5 10 0M6 -26q5 -5 10 0" w={2} c="#3e8343" />
      {flores &&
        [[-14, -28], [12, -34], [20, -16], [-24, -14]].map(([a, b], i) => (
          <g key={i}>
            <circle cx={a} cy={b} r="4.5" fill="#ff8a8a" stroke={TINTA} stroke-width="1.6" />
            <circle cx={a - 1.3} cy={b - 1.3} r="1.3" fill="#fff" />
          </g>
        ))}
    </Em>
  );
}

export function Pedras({ x, y, f, vira = false }: Pe & { vira?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${vira ? -f : f} ${f})`}>
      <Base w={34} />
      <Marcador d="M-36 0L-32 -24L-14 -42L8 -38L24 -18L26 0Z" cor={COR.pedra} />
      <Marcador d="M16 0L22 -16L38 -20L48 -6L46 0Z" cor={COR.pedra} />
      <Traco d="M-14 -42L-10 -22L-20 -10M-10 -22L6 -18M30 -18L34 -8" w={2} op={0.7} />
    </g>
  );
}
