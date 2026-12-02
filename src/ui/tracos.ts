/**
 * Traços do canvas partilhado (Mona Lixa e Ideias Mirabolantes): info/jogos/rabiscos.md → Canvas.
 * Puro (sem DOM), para o reducer e os testes.
 */

/** grelha lógica 4:3 */
export const LARGURA = 400;
export const ALTURA = 300;
export const MAX_BYTES = 30_000;
/**
 * 12 cores bem distintas (sem tons da mesma cor). A ordem não muda: os traços guardam o índice.
 * 0–7 originais (preto primeiro); 8 branco, 9 rosa, 10 ciano, 11 cinzento.
 */
export const CORES = ['#1B1B1B', '#E6194B', '#4363D8', '#3CB44B', '#FFE119', '#F58231', '#911EB4', '#9A6324', '#FFFFFF', '#F78FC8', '#42D4F4', '#9A9A9A'];
/** 2 grossuras (em unidades da grelha) */
export const GROSSURAS = [4, 12];

export interface Traco {
  /** índice em CORES */
  c: number;
  /** índice em GROSSURAS */
  g: number;
  /** pontos planos: x0,y0,x1,y1… (inteiros na grelha) */
  p: number[];
  /** 1 = balde de tinta: enche a zona fechada à volta de p[0],p[1] com a cor `c` (o `g` não conta) */
  b?: 1;
}

export function bytesTracos(t: Traco[]): number {
  return JSON.stringify(t).length;
}

const lim = (n: number, max: number) => Math.min(max, Math.max(0, Math.round(Number(n) || 0)));

/** distância de um ponto ao segmento a–b */
function distSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l = dx * dx + dy * dy;
  const k = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - (ax + k * dx), py - (ay + k * dy));
}

/** simplifica um traço (Ramer–Douglas–Peucker) */
export function simplificar(p: number[], tol = 1.2): number[] {
  const n = p.length / 2;
  if (n <= 2) return p;
  const manter = new Array<boolean>(n).fill(false);
  manter[0] = manter[n - 1] = true;
  const pilha: [number, number][] = [[0, n - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop()!;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = distSeg(p[2 * i], p[2 * i + 1], p[2 * a], p[2 * a + 1], p[2 * b], p[2 * b + 1]);
      if (d > max) [max, idx] = [d, i];
    }
    if (max > tol && idx > 0) {
      manter[idx] = true;
      pilha.push([a, idx], [idx, b]);
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (manter[i]) out.push(p[2 * i], p[2 * i + 1]);
  return out;
}

/** valida o que veio do telemóvel: limita valores e corta o que passar de MAX_BYTES */
export function limparTracos(t: unknown): Traco[] {
  if (!Array.isArray(t)) return [];
  const out: Traco[] = [];
  let bytes = 2;
  for (const x of t) {
    if (!x || !Array.isArray((x as Traco).p)) continue;
    const raw = (x as Traco).p;
    const p: number[] = [];
    for (let i = 0; i + 1 < raw.length; i += 2) p.push(lim(raw[i], LARGURA), lim(raw[i + 1], ALTURA));
    if (!p.length) continue;
    const balde = (x as Traco).b === 1;
    const tr: Traco = { c: lim((x as Traco).c, CORES.length - 1), g: lim((x as Traco).g, GROSSURAS.length - 1), p: balde ? p.slice(0, 2) : p };
    if (balde) tr.b = 1;
    const b = JSON.stringify(tr).length + 1;
    if (bytes + b > MAX_BYTES) break;
    bytes += b;
    out.push(tr);
  }
  return out;
}

/** nº total de pontos (para animar) */
export function totalPontos(t: Traco[]): number {
  return t.reduce((s, x) => s + x.p.length / 2, 0);
}

/** "#RRGGBB" → [r, g, b] */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1, 7), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Balde de tinta (como o do Paint) num buffer RGBA: enche a partir de (x, y) os píxeis parecidos com o de partida
 * (`tol` por canal: apanha a grelha da planta) e ainda 1 px de orla, para não ficar halo junto ao serrilhado dos traços.
 * Devolve quantos píxeis pintou.
 */
export function encher(d: Uint8ClampedArray, w: number, h: number, x: number, y: number, cor: [number, number, number], tol = 48): number {
  x = Math.min(w - 1, Math.max(0, Math.floor(x)));
  y = Math.min(h - 1, Math.max(0, Math.floor(y)));
  const i0 = (y * w + x) * 4;
  const [r0, g0, b0] = [d[i0], d[i0 + 1], d[i0 + 2]];
  if (Math.abs(r0 - cor[0]) <= 2 && Math.abs(g0 - cor[1]) <= 2 && Math.abs(b0 - cor[2]) <= 2) return 0;
  const parecido = (p: number) => Math.abs(d[p * 4] - r0) <= tol && Math.abs(d[p * 4 + 1] - g0) <= tol && Math.abs(d[p * 4 + 2] - b0) <= tol;
  // 1 = dentro, 2 = orla
  const marca = new Uint8Array(w * h);
  const pilha = new Int32Array(w * h);
  let topo = 0;
  pilha[topo++] = y * w + x;
  marca[y * w + x] = 1;
  const ver = (q: number) => {
    if (marca[q] === 1) return;
    if (parecido(q)) {
      marca[q] = 1;
      pilha[topo++] = q;
    } else marca[q] = 2;
  };
  while (topo) {
    const p = pilha[--topo];
    const px = p % w;
    if (px > 0) ver(p - 1);
    if (px < w - 1) ver(p + 1);
    if (p >= w) ver(p - w);
    if (p < w * (h - 1)) ver(p + w);
  }
  let n = 0;
  for (let p = 0; p < marca.length; p++) {
    if (!marca[p]) continue;
    d[p * 4] = cor[0];
    d[p * 4 + 1] = cor[1];
    d[p * 4 + 2] = cor[2];
    d[p * 4 + 3] = 255;
    n++;
  }
  return n;
}
