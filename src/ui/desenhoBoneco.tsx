import { useMemo } from 'preact/hooks';
import { t } from '../core/i18n';
import { ALTURA, CORES, GROSSURAS, LARGURA, envolvente, type Traco } from './tracos';
import { pintar } from './tela';

/** espaço do boneco (o mesmo viewBox dos 18) e a caixa onde o desenho cabe, deixando lugar à borda */
const CAIXA = 84;
/** borda branca do autocolante e espessura do cartão (unidades do boneco), como no Duelo de Rabiscos */
const BORDA = 6;

/** imagem do desenho (com baldes e borracha, como na tela) com o papel transparente; uma vez por desenho */
const imagens = new WeakMap<Traco[], string | null>();
function imagemDe(tracos: Traco[]): string | null {
  if (imagens.has(tracos)) return imagens.get(tracos)!;
  let url: string | null = null;
  try {
    const cv = document.createElement('canvas');
    cv.width = LARGURA * 2;
    cv.height = ALTURA * 2;
    pintar(cv, tracos);
    const ctx = cv.getContext('2d');
    if (ctx) {
      // o branco do papel (e o que é branco) fica transparente: por baixo está o branco do autocolante
      const img = ctx.getImageData(0, 0, cv.width, cv.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 255 && d[i + 2] === 255) d[i + 3] = 0;
      ctx.putImageData(img, 0, 0);
      url = cv.toDataURL('image/png');
    }
  } catch {
    url = null; // sem canvas (testes): ficam os riscos em SVG
  }
  imagens.set(tracos, url);
  return url;
}

/** ids únicos das máscaras (vários desenhos na mesma página) */
let nClip = 0;

/**
 * Desenho da plateia no lugar de um boneco (18/12): autocolante recortado à volta dos riscos
 * (fundo branco = envolvente, sombra de cartão), como as criaturas do Duelo. O mesmo tamanho dos bonecos,
 * com a classe `boneco18` para balançar onde eles balançam; não pisca (não tem olhos).
 * Os baldes e a borracha vêm da imagem pintada como na tela, cortada pela forma do autocolante.
 */
export function DesenhoBoneco({ tracos, tam = 64 }: { tracos: Traco[]; tam?: number }) {
  const clip = useMemo(() => 'desenho-clip-' + ++nClip, []);
  const x = useMemo(() => {
    const riscos = tracos.filter((r) => !r.b && r.p.length);
    const pts: [number, number][] = [];
    for (const r of riscos) for (let i = 0; i + 1 < r.p.length; i += 2) pts.push([r.p[i], r.p[i + 1]]);
    if (!pts.length) return null;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const gMax = Math.max(...riscos.map((r) => (GROSSURAS[r.g] ?? GROSSURAS[0]) * (r.e ? 2 : 1)));
    // cabe na caixa (com a grossura dos riscos); um rabisco pequeno não cresce mais de ~3×
    const k = CAIXA / Math.max(x1 - x0 + gMax, y1 - y0 + gMax, 40);
    return {
      k,
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2,
      gMax,
      fundo: envolvente(pts),
      imagem: imagemDe(tracos),
      riscos: riscos.map((r) => {
        let d = '';
        for (let i = 0; i + 1 < r.p.length; i += 2) d += (i ? 'L' : 'M') + r.p[i] + ' ' + r.p[i + 1];
        // um ponto só também se vê; a borracha volta ao branco do autocolante
        return { d: r.p.length === 2 ? d + 'l.1 0' : d, cor: r.e ? '#fff' : (CORES[r.c] ?? CORES[0]), g: (GROSSURAS[r.g] ?? GROSSURAS[0]) * (r.e ? 2 : 1) };
      }),
    };
  }, [tracos]);
  return (
    <svg class="boneco18 desenho-boneco" width={tam} height={tam} viewBox="-4 -4 108 108" role="img" aria-label={t('lbDesenho')}>
      {x && (
        <g transform={`translate(50 50) scale(${x.k}) translate(${-x.cx} ${-x.cy})`} fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d={x.fundo} transform={`translate(${3 / x.k} ${2 / x.k})`} fill="#b9ad98" stroke="#b9ad98" stroke-width={x.gMax + BORDA / x.k} />
          <path d={x.fundo} fill="#fff" stroke="#fff" stroke-width={x.gMax + BORDA / x.k} />
          {x.imagem ? (
            <>
              {/* só o que está dentro do autocolante (um balde no papel de fora não sai dele) */}
              <mask id={clip} maskUnits="userSpaceOnUse" x={0} y={0} width={LARGURA} height={ALTURA}>
                <path d={x.fundo} fill="#fff" stroke="#fff" stroke-width={x.gMax} />
              </mask>
              <image href={x.imagem} x={0} y={0} width={LARGURA} height={ALTURA} mask={`url(#${clip})`} />
            </>
          ) : (
            x.riscos.map((r, i) => <path key={i} d={r.d} stroke={r.cor} stroke-width={Math.max(r.g, 1.6 / x.k)} />)
          )}
        </g>
      )}
    </svg>
  );
}
