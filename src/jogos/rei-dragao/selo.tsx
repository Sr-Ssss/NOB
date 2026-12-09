import { ORLA, ORLA_DE } from './comuns';
import type { Cor, PapelR } from './regras';
import { SIMBOLO } from './simbolos';

/** contorno de cera derramada (fixo): círculo com bordas irregulares */
const CERA = (() => {
  const n = 18;
  const r = [62, 58, 64, 60, 57, 63, 61, 56, 62, 65, 59, 61, 57, 63, 60, 58, 64, 59];
  const p = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return [Math.cos(a) * r[k], Math.sin(a) * r[k]];
  });
  const meio = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (x: number[]) => x[0].toFixed(1) + ' ' + x[1].toFixed(1);
  let d = 'M' + f(meio(p[n - 1], p[0]));
  p.forEach((q, k) => (d += ' Q' + f(q) + ' ' + f(meio(q, p[(k + 1) % n]))));
  return d + 'Z';
})();

/** selo de cera na cor da equipa (com o símbolo do papel em relevo); sem `papel` ("Mostrar cor") só a cera */
export function Selo({ cor, papel }: { cor: Cor; papel?: PapelR }) {
  const [o, oe, oc] = ORLA[ORLA_DE[cor]];
  return (
    <svg class="rd-selo" viewBox="-70 -70 140 140" aria-hidden="true">
      <path d={CERA} fill="#000" opacity=".35" transform="translate(4 5)" />
      <path d={CERA} fill={o} stroke={oe} stroke-width="3" />
      <path d={CERA} fill={oc} opacity=".2" transform="translate(-3 -3) scale(.92)" />
      <circle r="44" fill={oe} opacity=".35" />
      <circle r="42" fill={o} />
      <circle r="42" fill="none" stroke={oc} stroke-width="3" opacity=".6" transform="translate(-1.5 -1.5)" />
      <circle r="35" fill="none" stroke={oe} stroke-width="1.5" opacity=".5" />
      {papel && (
        <>
          <g transform="translate(-30 -29) scale(.6)" fill={oc} style={{ color: oc }} opacity=".8">
            {SIMBOLO[papel]}
          </g>
          <g transform="translate(-29 -28) scale(.6)" fill={oe} style={{ color: oe }}>
            {SIMBOLO[papel]}
          </g>
        </>
      )}
    </svg>
  );
}
