/**
 * Desenho no Ar (teste, 16/12): todos desenham no ar ao mesmo tempo e a TV mostra os traços.
 * Só tempo e fim: os traços não passam pela sala (vão direto à TV pelo canal `sala:ar-CODIGO`, src/ar/Ar.tsx).
 * Base da futura batalha de magos (info/jogos/desenho-no-ar.md).
 */
import { SEM_FIM_S, irPara } from '../../core/jogo';

export const MIN_JOGADORES = 1;
export const MAX_JOGADORES = 8;

export interface DefAr {
  /** duração em segundos (∞ = até o líder acabar) */
  segundos: number;
}
export const OPCOES_AR = [120, 300, SEM_FIM_S];
export const DEF_PADRAO_AR: DefAr = { segundos: 300 };

export interface EstadoAr {
  fase: 'desenho' | 'fim';
  terminaEm: number;
  pausaRestante: number | null;
  participantes: string[];
  audiencia: string[];
  usadas: string[];
  pontos: Record<string, number>;
  def: DefAr;
}

export type AcaoAr = { tipo: 'ar_acabar'; id: string } | { tipo: 'tick' };
export const TIPOS_AR = ['ar_acabar'];
export const SO_LIDER_AR = ['ar_acabar'];

export function novoAr(ids: string[], def: DefAr, agora: number, usadas: string[] = []): EstadoAr {
  const e: EstadoAr = { fase: 'desenho', terminaEm: 0, pausaRestante: null, participantes: [...ids], audiencia: [], usadas, pontos: {}, def };
  return irPara(e, 'desenho', def.segundos, agora);
}

export function reduzAr(e: EstadoAr, a: AcaoAr, agora: number): EstadoAr {
  if (e.fase === 'fim') return e;
  if (a.tipo === 'ar_acabar') return irPara(e, 'fim', 0, agora);
  if (a.tipo === 'tick' && e.pausaRestante === null && agora >= e.terminaEm) return irPara(e, 'fim', 0, agora);
  return e;
}

export type VistaAr = Pick<EstadoAr, 'fase' | 'terminaEm' | 'participantes' | 'def'>;

export function vistaAr(e: EstadoAr): VistaAr {
  return { fase: e.fase, terminaEm: e.terminaEm, participantes: e.participantes, def: e.def };
}
