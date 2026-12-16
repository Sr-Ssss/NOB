/**
 * A câmara como "rato óptico" (16/12): compara cada imagem pequena da câmara com a anterior e calcula
 * quanto a sala "deslizou". Virar o celular para a direita faz a imagem deslizar para a esquerda.
 * Sem giroscópio: serve também no Brave, que bloqueia os sensores de movimento.
 */

/** imagem a preto e branco: `px[y * w + x]` de 0 a 255 */
export interface Cinza {
  w: number;
  h: number;
  px: Uint8Array;
}

/** RGBA (ImageData.data) → cinza */
export function paraCinza(rgba: Uint8ClampedArray, w: number, h: number): Cinza {
  const px = new Uint8Array(w * h);
  for (let i = 0, j = 0; j < px.length; i += 4, j++) px[j] = (rgba[i] * 77 + rgba[i + 1] * 150 + rgba[i + 2] * 29) >> 8;
  return { w, h, px };
}

/** desvio padrão do centro: pouco = parede lisa ou escuro, sem onde a câmara se agarrar */
export function textura(c: Cinza, margem: number): number {
  let s = 0;
  let s2 = 0;
  let n = 0;
  for (let y = margem; y < c.h - margem; y += 2)
    for (let x = margem; x < c.w - margem; x += 2) {
      const v = c.px[y * c.w + x];
      s += v;
      s2 += v * v;
      n++;
    }
  if (!n) return 0;
  const m = s / n;
  return Math.sqrt(Math.max(0, s2 / n - m * m));
}

export const TEXTURA_MIN = 6;

/**
 * Quanto `atual` está deslocada em relação a `antes` (px): o conteúdo que estava em (x, y) está agora em (x + dx, y + dy).
 * Procura em ±`raio` px a diferença absoluta média mais pequena (com o brilho médio igualado),
 * com afinação sub-pixel por parábola. `null` se não houver textura ou o resultado for duvidoso.
 */
export function deslocamento(antes: Cinza, atual: Cinza, raio = 8): { dx: number; dy: number } | null {
  const { w, h } = atual;
  if (antes.w !== w || antes.h !== h) return null;
  if (textura(atual, raio) < TEXTURA_MIN) return null;
  const passo = 2;
  const lado = 2 * raio + 1;
  const custos = new Float64Array(lado * lado);
  // brilho médio de cada uma (a exposição automática muda o brilho de uma imagem para a outra)
  const media = (c: Cinza) => {
    let s = 0;
    for (let i = 0; i < c.px.length; i++) s += c.px[i];
    return s / c.px.length;
  };
  const corr = Math.round(media(atual) - media(antes));
  let melhor = Infinity;
  let mx = 0;
  let my = 0;
  let soma = 0;
  for (let dy = -raio; dy <= raio; dy++)
    for (let dx = -raio; dx <= raio; dx++) {
      let sad = 0;
      let n = 0;
      for (let y = raio; y < h - raio; y += passo) {
        const la = y * w;
        const lb = (y + dy) * w;
        for (let x = raio; x < w - raio; x += passo) {
          const d = antes.px[la + x] - atual.px[lb + x + dx] + corr;
          sad += d < 0 ? -d : d;
          n++;
        }
      }
      const c = sad / n;
      custos[(dy + raio) * lado + dx + raio] = c;
      soma += c;
      if (c < melhor) {
        melhor = c;
        mx = dx;
        my = dy;
      }
    }
  // duvidoso: o melhor quase igual à média (imagem tremida, tudo parecido)
  if (melhor > 0.85 * (soma / custos.length)) return null;
  const custo = (dx: number, dy: number) => custos[(dy + raio) * lado + dx + raio];
  const parabola = (a: number, b: number, c: number) => {
    const den = a - 2 * b + c;
    return den > 0 ? Math.max(-0.5, Math.min(0.5, (a - c) / (2 * den))) : 0;
  };
  const fx = mx > -raio && mx < raio ? parabola(custo(mx - 1, my), melhor, custo(mx + 1, my)) : 0;
  const fy = my > -raio && my < raio ? parabola(custo(mx, my - 1), melhor, custo(mx, my + 1)) : 0;
  return { dx: mx + fx, dy: my + fy };
}

/**
 * px da câmara que levam o ponteiro de uma ponta à outra do ecrã da TV.
 * O lado maior da câmara de um celular vê ~65°; o ecrã da TV vale 50° (como no giroscópio, GRAUS_ECRA).
 */
export const pxEcra = (c: { w: number; h: number }): number => (Math.max(c.w, c.h) * 50) / 65;
