import type { Camada } from './lapis';

/** hexágono de bico para cima, centrado em (0,0), raio ~50 */
export const PASSO_X = 88;
export const PASSO_Y = 76;
const FORMA = 'M0 -49Q22 -38 43 -25Q42 0 43 24Q21 37 0 49Q-22 38 -43 25Q-42 0 -43 -24Q-21 -37 0 -49Z';
const DENTRO = 'M0 -39L34 -20L34 19L0 39L-34 20L-34 -19Z';

export const HEXAGONOS = {
  normal: [[FORMA, '#fffdf2', 2.5], ['M-28 22L-22 25M20 -24L26 -21', undefined, 1]],
  aceso: [[FORMA, '#fff0a0', 5], [DENTRO, undefined, 3, '7 7'], ['M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', '#2b2a33', 2]],
  alvo: [[FORMA, '#ffd0c4', 5], ['M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0M0 -32L0 -10M0 10L0 32M-32 0L-10 0M10 0L32 0', undefined, 4]],
  bloqueado: [[FORMA, '#cfccc4', 3], ['M-39 6L4 -41M-39 24L34 -27M-22 34L40 -4M2 42L40 18', undefined, 1.5], ['M-18 -18L18 18M18 -18L-18 18', undefined, 8]],
} satisfies Record<string, Camada[]>;
export type EstadoHex = keyof typeof HEXAGONOS;

/** 3B (15/12): na vez, as casas acesas levam a cor do dado da ação (contorno + símbolo): andar verde/pegadas, atacar vermelho/mira, especial roxo/redemoinho */
export type AcaoCasa = 'andar' | 'atacar' | 'especial';
/** as mesmas cores das faces em `artes/dados.tsx` (andar, ataque, habilidade) */
export const COR_ACAO: Record<AcaoCasa, string> = { andar: '#62b84a', atacar: '#ef5b4c', especial: '#8f5cf0' };
const FUNDO_ACAO: Record<AcaoCasa, string> = { andar: '#eaffdc', atacar: '#ffe4de', especial: '#f0e8ff' };
const SIMBOLO_ACAO: Record<AcaoCasa, Camada[]> = {
  andar: [['M-15 9a6 9 0 1 0 12 0a6 9 0 1 0 -12 0', COR_ACAO.andar, 3], ['M3 -7a6 9 0 1 0 12 0a6 9 0 1 0 -12 0', COR_ACAO.andar, 3]],
  atacar: [['M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M0 -23L0 -8M0 8L0 23M-23 0L-8 0M8 0L23 0', undefined, 5]],
  especial: [['M1 0Q1 -5 6 -4Q12 -2 10 5Q7 12 -2 11Q-12 9 -11 -2Q-9 -14 5 -15Q20 -14 21 2', undefined, 5]],
};
/** chão de uma casa acesa com ação (traço grafite) */
export const chaoAcao = (a: AcaoCasa): Camada[] => [[FORMA, FUNDO_ACAO[a], 5]];
/** o que vai na cor da ação por cima do chão: contorno por dentro + símbolo (sem símbolo se há criatura na casa) */
export const corAcao = (a: AcaoCasa, ocupada: boolean): Camada[] => [[DENTRO, undefined, 7], ...(ocupada ? [] : SIMBOLO_ACAO[a])];

/** as camadas do hexágono, com outra cor de fundo (`cor`: casa ocupada) */
export const camadasHex = (estado: EstadoHex, cor?: string): Camada[] => (cor ? HEXAGONOS[estado].map((l, i) => (i ? l : ([l[0], cor, l[2], l[3]] as Camada))) : HEXAGONOS[estado]);

/** centro de um hexágono (linhas ímpares meio passo à direita) */
export const centroHex = (col: number, lin: number) => ({ x: 46 + col * PASSO_X + (lin % 2) * (PASSO_X / 2), y: 52 + lin * PASSO_Y });
