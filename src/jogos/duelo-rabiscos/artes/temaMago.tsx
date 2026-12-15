import type { RoupaMago } from './magos';
import { GRAFITE } from './lapis';

/**
 * 15/12: carta personalizada de cada mago (escolha do utilizador: A + B + C de `prints-montra/proposta-duelo-cartas-mago.mjs`):
 * A cor do mago + padrão do tema no fundo da carta; B cena atrás do mago; C faixa do nome na cor + selo com o símbolo no canto.
 */
export const COR_TEMA: Record<RoupaMago, [forte: string, clara: string]> = {
  trovoada: ['#6f78b5', '#e3e6f8'],
  lencol: ['#9f8bd0', '#f3eefc'],
  pijama: ['#5f8fd6', '#e3eefc'],
  peles: ['#a8554a', '#f5e7d4'],
  pedreiro: ['#c06a40', '#f8e4cd'],
  ilusionista: ['#7a3f86', '#f3e3f4'],
};

/** A: motivo repetido no fundo (quadro 40×40) */
const PADRAO: Record<RoupaMago, string> = {
  trovoada: `<path d='M22 4L12 20H20L16 36L30 16H22L26 4Z' fill='#f5d35c' opacity='.55'/>`,
  lencol: `<path d='M8 28Q6 20 15 19Q17 11 25 13Q33 12 33 20Q39 22 35 28Z' fill='#fff' opacity='.8'/>`,
  pijama: `<path d='M12 6l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z' fill='#fff0a0' opacity='.8'/><path d='M30 24a7 7 0 1 0 6 10a6 6 0 1 1 -6 -10Z' fill='#fffdf2' opacity='.8'/>`,
  peles: `<path d='M4 30Q8 18 12 30Q16 18 20 30Q24 18 28 30Q32 18 36 30' fill='none' stroke='#a8554a' opacity='.45'/>`,
  pedreiro: `<path d='M0 10H40M0 30H40M10 10V30M30 0V10M30 30V40' fill='none' stroke='#c06a40' opacity='.45' stroke-width='3'/>`,
  ilusionista: `<path d='M12 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z' fill='#ffd84a' opacity='.8'/><path d='M30 24l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z' fill='#fff' opacity='.9'/>`,
};

/** B: cena atrás do mago (quadro 100×80) */
const CENA: Record<RoupaMago, string> = {
  trovoada: `<rect width='100' height='80' fill='#9aa2d2' stroke='none'/><path d='M-4 26Q6 10 22 18Q32 4 48 14Q62 2 76 14Q92 8 104 22V-4H-4Z' fill='#5d6596'/><path d='M70 14L60 34H68L62 52L82 28H72L78 14Z' fill='#ffe066'/>`,
  lencol: `<rect width='100' height='80' fill='#ece3fd' stroke='none'/><path d='M6 30Q4 20 15 19Q18 9 29 12Q40 10 40 20Q48 22 44 30Z M58 18Q56 10 65 10Q68 3 77 5Q86 5 86 12Q93 14 90 20Z' fill='#fff'/><path d='M86 50a8 8 0 1 0 0.1 0Z' fill='#fffdf2'/>`,
  pijama: `<rect width='100' height='80' fill='#2f3f7e' stroke='none'/><path d='M78 10a12 12 0 1 0 10 18a10 10 0 1 1 -10 -18Z' fill='#fff6c2'/><path d='M14 10l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z M40 30l1.5 4 4 1-3 2.5 1 4-3.5-2-3.5 2 1-4-3-2.5 4-1Z M22 50l1.5 4 4 1-3 2.5 1 4-3.5-2-3.5 2 1-4-3-2.5 4-1Z' fill='#ffe066'/>`,
  peles: `<rect width='100' height='80' fill='#cfe6f5' stroke='none'/><path d='M-4 70L24 26L40 46L60 14L104 70Z' fill='#e9eef2'/><path d='M18 36L24 26L30 36Q24 32 18 36ZM54 24L60 14L66 24Q60 20 54 24Z' fill='#fff'/><path d='M84 70L84 60M84 34L74 60H94Z' fill='#5c9a5a'/><path d='M10 70L10 62M10 42L2 62H18Z' fill='#5c9a5a'/>`,
  pedreiro: `<rect width='100' height='80' fill='#d98b5f' stroke='none'/><path d='M0 16H100M0 32H100M0 48H100M0 64H100M20 0V16M60 0V16M40 16V32M80 16V32M20 32V48M60 32V48M40 48V64M80 48V64M20 64V80M60 64V80' fill='none' stroke='#f3d6b8' stroke-width='3'/>`,
  ilusionista: `<rect width='100' height='80' fill='#3b2340' stroke='none'/><path d='M-4 -4H34Q30 30 36 84H-4Z' fill='#c23a45'/><path d='M104 -4H66Q70 30 64 84H104Z' fill='#c23a45'/><path d='M10 0Q8 40 12 80M22 0Q20 40 26 80M90 0Q92 40 88 80M78 0Q80 40 74 80' fill='none' stroke='#8e2131'/><path d='M-4 -4H104V8Q50 16 -4 8Z' fill='#ffd84a'/>`,
};

/** C: símbolo do selo (quadro 24×24): raio, nuvem, lua, pelo, tijolos, cartola com varinha */
const SELO: Record<RoupaMago, string> = {
  trovoada: `<path d='M14 2L6 13H11L8 22L18 9H13L16 2Z' fill='#ffe066'/>`,
  lencol: `<path d='M4 16Q3 10 9 10Q10 4 15 6Q21 5 21 11Q24 12 22 16Z' fill='#fff'/>`,
  pijama: `<path d='M14 3a9 9 0 1 0 7 13a7 7 0 1 1 -7 -13Z' fill='#fff6c2'/>`,
  peles: `<path d='M4 18Q6 8 9 18Q11 6 14 18Q16 8 20 18Z' fill='#f5e7d4'/>`,
  pedreiro: `<path d='M3 6H21V12H3ZM3 12H21V18H3ZM12 6V12M8 12V18M16 12V18' fill='#f8e4cd'/>`,
  ilusionista: `<path d='M7 4H17V14H7ZM4 14H20V17H4Z' fill='#3b2340'/><path d='M17 20L22 15' stroke='#ffd84a' stroke-width='3'/>`,
};

const svgUrl = (vb: string, corpo: string, extra = '') =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' ${extra}><g stroke='${GRAFITE}' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'>${corpo}</g></svg>`)}")`;

/** variáveis CSS do tema (usadas em carta.css e duelo.css: `.dr-tema`) */
export const estiloTema = (r: RoupaMago) => ({
  '--mt-cor': COR_TEMA[r][0],
  '--mt-clara': COR_TEMA[r][1],
  '--mt-padrao': svgUrl('0 0 40 40', PADRAO[r]),
  '--mt-cena': svgUrl('0 0 100 80', CENA[r], "preserveAspectRatio='xMidYMid slice'"),
});

/** C: selo redondo na cor do mago com o seu símbolo (decorativo) */
export function SeloMago({ roupa, tam = 30 }: { roupa: RoupaMago; tam?: number }) {
  return (
    <svg class="dr-selo-mago" viewBox="-14 -14 52 52" width={tam} height={tam} aria-hidden="true">
      <circle cx="12" cy="12" r="23" fill={COR_TEMA[roupa][0]} stroke={GRAFITE} stroke-width="4" />
      <g stroke={GRAFITE} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="translate(-3 -3) scale(1.25)" dangerouslySetInnerHTML={{ __html: SELO[roupa] }} />
    </svg>
  );
}
