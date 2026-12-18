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
  /** 1 = borracha: o risco volta ao papel (a cor `c` não conta; grossura = 2× a de `g`) */
  e?: 1;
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

/** valida o que veio do telemóvel: limita valores e corta o que passar de `max` (MAX_BYTES) */
export function limparTracos(t: unknown, max = MAX_BYTES): Traco[] {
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
    else if ((x as Traco).e === 1) tr.e = 1;
    const b = JSON.stringify(tr).length + 1;
    if (bytes + b > max) break;
    bytes += b;
    out.push(tr);
  }
  return out;
}

/** envolvente convexa de pontos, como caminho SVG (fundo do autocolante, sem buracos) */
export function envolvente(l: [number, number][]): string {
  const p = [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p.length ? `M${p[0][0]} ${p[0][1]}l.1 0` : '';
  const vira = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meia = (q: [number, number][]) => {
    const h: [number, number][] = [];
    for (const x of q) {
      while (h.length >= 2 && vira(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop();
      h.push(x);
    }
    return h.slice(0, -1);
  };
  const h = [...meia(p), ...meia([...p].reverse())];
  return h.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z';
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
 * `fecho` (px): brechas até ~2×fecho de largura contam como fechadas (o balde não foge por uma falha
 * minúscula no contorno). Enche primeiro só a zona a mais de `fecho` px dos traços e depois cresce `fecho` px
 * de volta até aos traços. Se o toque cair numa zona mais estreita que isso, enche como o Paint.
 * Devolve quantos píxeis pintou.
 */
export function encher(d: Uint8ClampedArray, w: number, h: number, x: number, y: number, cor: [number, number, number], tol = 48, fecho = 0): number {
  x = Math.min(w - 1, Math.max(0, Math.floor(x)));
  y = Math.min(h - 1, Math.max(0, Math.floor(y)));
  const i0 = (y * w + x) * 4;
  const [r0, g0, b0] = [d[i0], d[i0 + 1], d[i0 + 2]];
  if (Math.abs(r0 - cor[0]) <= 2 && Math.abs(g0 - cor[1]) <= 2 && Math.abs(b0 - cor[2]) <= 2) return 0;
  const total = w * h;
  // 1 = parecido com o píxel de partida (pode ser pintado)
  const ok = new Uint8Array(total);
  for (let p = 0; p < total; p++)
    if (Math.abs(d[p * 4] - r0) <= tol && Math.abs(d[p * 4 + 1] - g0) <= tol && Math.abs(d[p * 4 + 2] - b0) <= tol) ok[p] = 1;
  const semente = y * w + x;
  // 1 = dentro, 2 = orla
  const marca = new Uint8Array(total);
  const pilha = new Int32Array(total);
  /** flood fill (4 vizinhos) a partir da semente pelos píxeis que `pode` aceita */
  const inundar = (pode: (q: number) => boolean) => {
    let topo = 0;
    pilha[topo++] = semente;
    marca[semente] = 1;
    const ver = (q: number) => {
      if (marca[q] !== 1 && pode(q)) {
        marca[q] = 1;
        pilha[topo++] = q;
      }
    };
    while (topo) {
      const p = pilha[--topo];
      const px = p % w;
      if (px > 0) ver(p - 1);
      if (px < w - 1) ver(p + 1);
      if (p >= w) ver(p - w);
      if (p < total - w) ver(p + w);
    }
  };
  const dist = fecho > 0 ? distanciaAosTracos(ok, w, h, fecho + 1) : null;
  if (dist && dist[semente] > fecho) {
    inundar((q) => dist[q] > fecho);
    crescer(marca, ok, w, h, fecho + 1);
  } else inundar((q) => ok[q] === 1);
  // orla: 1 px à volta do que ficou dentro
  for (let p = 0; p < total; p++) {
    if (marca[p] !== 1) continue;
    const px = p % w;
    if (px > 0 && !marca[p - 1]) marca[p - 1] = 2;
    if (px < w - 1 && !marca[p + 1]) marca[p + 1] = 2;
    if (p >= w && !marca[p - w]) marca[p - w] = 2;
    if (p < total - w && !marca[p + w]) marca[p + w] = 2;
  }
  let n = 0;
  for (let p = 0; p < total; p++) {
    if (!marca[p]) continue;
    d[p * 4] = cor[0];
    d[p * 4 + 1] = cor[1];
    d[p * 4 + 2] = cor[2];
    d[p * 4 + 3] = 255;
    n++;
  }
  return n;
}

/** distância (em quadrados, 8 vizinhos) de cada píxel ao traço mais perto (`ok` = 0), até `max`; a borda não conta como traço */
function distanciaAosTracos(ok: Uint8Array, w: number, h: number, max: number): Uint16Array {
  const dist = new Uint16Array(w * h);
  for (let p = 0; p < dist.length; p++) dist[p] = ok[p] ? max : 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      let v = dist[p];
      if (!v) continue;
      if (x > 0) v = Math.min(v, dist[p - 1] + 1);
      if (y > 0) {
        v = Math.min(v, dist[p - w] + 1);
        if (x > 0) v = Math.min(v, dist[p - w - 1] + 1);
        if (x < w - 1) v = Math.min(v, dist[p - w + 1] + 1);
      }
      dist[p] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const p = y * w + x;
      let v = dist[p];
      if (!v) continue;
      if (x < w - 1) v = Math.min(v, dist[p + 1] + 1);
      if (y < h - 1) {
        v = Math.min(v, dist[p + w] + 1);
        if (x < w - 1) v = Math.min(v, dist[p + w + 1] + 1);
        if (x > 0) v = Math.min(v, dist[p + w - 1] + 1);
      }
      dist[p] = v;
    }
  return dist;
}

/** alarga a zona `marca === 1` por `passos` píxeis (8 vizinhos), só por píxeis `ok`; na diagonal não passa entre dois traços */
function crescer(marca: Uint8Array, ok: Uint8Array, w: number, h: number, passos: number) {
  let frente: number[] = [];
  for (let p = 0; p < marca.length; p++) if (marca[p] === 1) frente.push(p);
  for (let s = 0; s < passos && frente.length; s++) {
    const nova: number[] = [];
    for (const p of frente) {
      const px = p % w;
      const py = (p - px) / w;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const x = px + dx;
          const y = py + dy;
          if (x < 0 || y < 0 || x >= w || y >= h) continue;
          const q = y * w + x;
          if (marca[q] === 1 || !ok[q]) continue;
          if (dx && dy && !ok[p + dx] && !ok[p + dy * w]) continue;
          marca[q] = 1;
          nova.push(q);
        }
    }
    frente = nova;
  }
}
