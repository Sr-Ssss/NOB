import { T_REFENS, type EstadoRei, type PapelR } from './regras';

/**
 * Ferramenta de ecrãs (`#/montra?jogo=rei`, T8): que telemóveis mostrar em cada fase (os papéis que mudam o ecrã)
 * e as fotos que os bots não tiram sozinhos (batata, votação, reféns), feitas a partir da 1.ª ronda.
 */

/** ordem de interesse dos papéis na carta (os que têm ecrã ou texto próprio primeiro) */
const PAPEIS: PapelR[] = ['rei', 'dragao', 'traidor', 'batata', 'apostador', 'arqueiro', 'alvo', 'isco', 'gemeo', 'rival', 'escudeiro', 'domador', 'medroso', 'curioso', 'pajem', 'duque', 'corte', 'rebelde'];
const MAX_TELS = 6;

const unicos = (ids: (string | null | undefined)[]) => [...new Set(ids.filter((x): x is string => !!x))].slice(0, MAX_TELS);

/** telemóveis a mostrar (o líder da party, `eu`, quando não há melhor) */
export function telsRei(e: EstadoRei): string[] {
  const p = e.participantes;
  const de = (papel: PapelR) => p.find((id) => e.cartas[id]?.papel === papel);
  const naSala = (k: 0 | 1, sem: string[]) => p.find((id) => e.sala[id] === k && !sem.includes(id));
  switch (e.fase) {
    case 'carta':
      return unicos(PAPEIS.map(de));
    case 'lider':
      return unicos(['eu', ...e.lideres]);
    case 'ronda': {
      const t = e.trocas[0];
      const k = e.votacao[0] ? 0 : e.votacao[1] ? 1 : null;
      const votou = k === null ? undefined : Object.keys(e.votacao[k] ?? {})[0];
      const naoVotou = k === null ? undefined : p.find((id) => e.sala[id] === k && !(id in (e.votacao[k] ?? {})));
      return unicos([e.lideres[0], e.lideres[1], t?.de ?? e.batata, t?.para, votou, naoVotou, naSala(0, e.lideres)]);
    }
    case 'troca': {
      const falta = e.mudando.find((id) => !e.chegaram.includes(id));
      const chegou = e.chegaram[0];
      const fica = p.find((id) => !e.mudando.includes(id) && !e.lideres.includes(id));
      return unicos([falta, chegou, fica, e.lideres[0]]);
    }
    case 'aposta':
      return unicos([de('apostador'), de('arqueiro'), 'eu']);
    case 'fim': {
      const perdeu = p.find((id) => !e.ganhou[id]);
      const ganhou = p.find((id) => e.ganhou[id]);
      return unicos(['eu', ganhou, perdeu]);
    }
    default:
      return unicos(['eu', ...p.slice(1, 3)]);
  }
}

export interface ExtraFoto {
  rotulo: string;
  /** ações do jogo, por ordem (cada uma com o `id` de quem a faz) */
  acoes: object[];
  /** instante da foto, em ms a contar do fim da ronda (negativo) */
  antesDoFim?: number;
}

/** a partir do início de uma ronda: batata a pedir, votação a meio, últimos 30 s (líderes escolhem reféns) */
export function extrasRei(e: EstadoRei): ExtraFoto[] {
  if (e.fase !== 'ronda') return [];
  const fotos: ExtraFoto[] = [];
  const b = e.batata;
  const alvo = b ? e.participantes.find((id) => id !== b && e.sala[id] === e.sala[b]) : undefined;
  if (b && alvo) fotos.push({ rotulo: 'ronda · batata pede', acoes: [{ tipo: 'rd_pedir', id: b, alvo }] });
  const sala0 = e.participantes.filter((id) => e.sala[id] === 0);
  const [a, c, d] = sala0.filter((id) => id !== e.lideres[0]);
  if (a && c && d) fotos.push({ rotulo: 'ronda · votação', acoes: [{ tipo: 'rd_votacao', id: a }, { tipo: 'rd_votar', id: a, alvo: c }, { tipo: 'rd_votar', id: d, alvo: c }] });
  fotos.push({ rotulo: 'ronda · reféns', acoes: [], antesDoFim: -(T_REFENS - 10) * 1000 });
  return fotos;
}
