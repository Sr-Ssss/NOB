import { useMemo } from 'preact/hooks';
import { t } from '../core/i18n';
import { CORES, GROSSURAS, envolvente, type Traco } from './tracos';

/** espaço do boneco (o mesmo viewBox dos 18) e a caixa onde o desenho cabe, deixando lugar à borda */
const CAIXA = 84;
/** borda branca do autocolante e espessura do cartão (unidades do boneco), como no Duelo de Rabiscos */
const BORDA = 6;

/**
 * Desenho da plateia no lugar de um boneco (18/12): autocolante recortado à volta dos riscos
 * (fundo branco = envolvente, sombra de cartão), como as criaturas do Duelo. O mesmo tamanho dos bonecos,
 * com a classe `boneco18` para balançar onde eles balançam; não pisca (não tem olhos).
 */
export function DesenhoBoneco({ tracos, tam = 64 }: { tracos: Traco[]; tam?: number }) {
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
          {x.riscos.map((r, i) => (
            <path key={i} d={r.d} stroke={r.cor} stroke-width={Math.max(r.g, 1.6 / x.k)} />
          ))}
        </g>
      )}
    </svg>
  );
}
