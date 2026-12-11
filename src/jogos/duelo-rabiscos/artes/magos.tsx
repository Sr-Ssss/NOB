import type { ComponentChildren } from 'preact';
import { Riscos, type Camada } from './lapis';

/** só o avatar com o chapéu do mago (sem corpo, pedido de 11/12): quadro 200×224; o avatar é grande (160) para se reconhecer, o chapéu encolhe (×0.95) e desce 18 para assentar na cabeça */
export const VB_MAGO = '0 -42 200 224';
export const ENCAIXE = { x: 20, y: 22, tam: 160 };
/** altura / largura do quadro; `CHAPEU` = transform do chapéu (também para quem desenha o mago à mão, ex. o tutorial) */
export const PROPORCAO = 224 / 200;
export const CHAPEU = 'translate(100 48) scale(0.95) translate(-100 -30)';

const OURO = '#ffe066';
const bico = (cor: string): Camada => ['M56 24Q74 -8 92 -42Q100 -62 126 -56Q116 -44 120 -30Q130 -4 144 24Z', cor, 5];
const aba = (cor: string): Camada => ['M36 26Q100 4 164 26Q170 36 150 36Q100 24 50 36Q30 36 36 26Z', cor, 5];
const fita = (cor: string): Camada => ['M64 8Q100 -2 136 8L142 22Q100 10 58 22Z', cor, 4];

export const MAGOS = {
  trovoada: [bico('#6f78b5'), fita('#eef0fa'), aba('#6f78b5'), ['M106 -44L92 -18L104 -18L96 2L120 -26L108 -26L116 -44Z', OURO, 4]],
  lencol: [bico('#fbf9ff'), fita('#c9b8ea'), aba('#fbf9ff'), ['M36 28Q22 60 30 96M164 28Q178 60 170 96', undefined, 4], ['M108 -34a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M94 -14a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', '#c9b8ea', 3]],
  pijama: [['M54 22Q66 -40 112 -48Q168 -46 178 22Q168 8 158 12Q150 -14 134 -14Q140 4 146 22Z', '#8fb4e6', 5], ['M162 26a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', '#fffdf2', 5], ['M46 16Q100 4 154 16Q162 34 148 36Q100 24 52 36Q38 34 46 16Z', '#f5c6d6', 5], ['M100 -34l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z', '#fff0a0', 3]],
  peles: [bico('#a8554a'), ['M40 34L34 22L46 18L48 6L62 12L72 2L84 10L100 0L114 10L128 2L138 12L152 6L154 18L166 22L160 34L148 28L138 38L124 28L112 36L100 28L88 36L76 28L62 38L52 28Z', '#d9b88f', 5], ['M106 -36L116 -24L106 -12L96 -24Z', '#cdd3d8', 4]],
  pedreiro: [bico('#b5674a'), ['M70 0L130 0M84 -22L122 -22M96 -44L118 -44M100 0L100 -22M80 0L78 16M122 0L124 16M108 -22L106 -44', undefined, 3], ['M60 14Q100 0 140 14L144 24Q100 10 56 24Z', '#e8c08a', 4], aba('#d98b5f')],
  ilusionista: [bico('#a868a8'), fita(OURO), aba('#5d3566'), ['M104 -30l7 10-7 10-7-10Z', OURO, 4], ['M140 -44l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM62 -24l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z', '#fff0a0', 3]],
} satisfies Record<string, Camada[]>;
export type RoupaMago = keyof typeof MAGOS;

/** `children` = avatar, p. ex. <Boneco18 n={n} tam={ENCAIXE.tam} /> */
export function Mago({ roupa, tam = 96, chapeu = true, children }: { roupa: RoupaMago; tam?: number; chapeu?: boolean; children?: ComponentChildren }) {
  return (
    <svg class="dr-mago" viewBox={VB_MAGO} width={tam} height={tam * PROPORCAO} aria-hidden="true">
      <g transform={`translate(${ENCAIXE.x} ${ENCAIXE.y})`}>{children}</g>
      {chapeu && (
        <g transform={CHAPEU}>
          <Riscos c={MAGOS[roupa]} />
        </g>
      )}
    </svg>
  );
}
