import { baralhar } from '../../core/ids';
import { irPara, pausaPorFalta, podio, quantosLigados, type Podio, SEM_FIM_S } from '../../core/jogo';

/** Pensa-Dores: regras em info/jogos/respostas-rapidas.md (todos contra todos, 3 perguntas por ronda) */

export interface DefPensa {
  rondas: number;
  escrever: number; // s, para as 3 perguntas
  votar: number; // s, para as 3 votações
  mostrarVotos: boolean;
  /** obsoleto (já não há ronda final): fica só para salas antigas */
  final?: boolean;
}

export const DEF_PADRAO_PENSA: DefPensa = { rondas: 2, escrever: 90, votar: 45, mostrarVotos: true };
export const OPCOES_PENSA = {
  rondas: [1, 2, 3],
  escrever: [60, 90, 120, SEM_FIM_S],
  votar: [30, 45, 60, SEM_FIM_S],
};
export const MIN_JOGADORES = 4;
export const MAX_JOGADORES = 16;
export const MIN_LIGADOS = 3; // abaixo disto o jogo pausa
export const POR_RONDA = 3;
export const MAX_RESPOSTA = 150;
export const MAX_GRANDE = 80; // com mais de 8 jogadores
export const T_REVELAR = 8; // por pergunta
export const BONUS_ARRASOU = 250;

export interface Pergunta {
  id: string;
  pt: string;
  en: string;
}

export interface ResOpcao {
  autor: string;
  texto: string;
  votos: string[];
  pontos: number;
  arrasou: boolean;
}

export interface ResPergunta {
  pergunta: Pergunta;
  opcoes: ResOpcao[]; // por ordem de votos
  /** só uma resposta: leva 1000 sem votação */
  semAdversario: boolean;
  ronda: number;
}

/** 'placar' já não se usa (18/12: placar só no fim); fica só para salas antigas */
export type FasePensa = 'escrever' | 'votar' | 'revelar' | 'placar' | 'fim';

export interface EstadoPensa {
  def: DefPensa;
  fase: FasePensa;
  ronda: number;
  terminaEm: number;
  pausaRestante: number | null;
  participantes: string[];
  audiencia: string[];
  ligados: string[];
  perguntas: Pergunta[]; // as 3 da ronda
  respostas: Record<string, string>[]; // [q] autor → texto
  /** [q] autores com resposta, baralhados (posição na grelha); feito ao fechar a escrita */
  ordem: string[][];
  votos: Record<string, string>[]; // [q] votante → autor
  /** revelar: a pergunta que a TV mostra */
  atual: number;
  resultados: ResPergunta[]; // da ronda atual
  pontos: Record<string, number>;
  usadas: string[];
  normais: Pergunta[];
}

export type AcaoPensa =
  | { tipo: 'responder'; id: string; q: number; texto: string }
  | { tipo: 'votar'; id: string; q: number; autor: string }
  | { tipo: 'ligados'; ids: string[] }
  | { tipo: 'tick' };

const vazias = <T>(): T[] => Array.from({ length: POR_RONDA }, () => ({}) as T);

function escolher<T extends { id: string }>(pool: T[], usadas: string[], k: number, seed: number): T[] {
  const livres = pool.filter((q) => !usadas.includes(q.id));
  const base = baralhar(livres.length >= k ? livres : pool, seed);
  const out: T[] = [];
  for (let i = 0; i < k && base.length; i++) out.push(base[i % base.length]);
  return out;
}

const novos = (lista: string[], mais: string[]) => [...lista, ...mais.filter((id) => !lista.includes(id))];

function prepararRonda(e: EstadoPensa, agora: number): EstadoPensa {
  const qs = escolher(e.normais, e.usadas, POR_RONDA, agora + e.ronda * 7);
  const sem = { id: '?', pt: '?', en: '?' };
  return {
    ...e,
    fase: 'escrever',
    terminaEm: agora + e.def.escrever * 1000,
    perguntas: Array.from({ length: POR_RONDA }, (_, i) => qs[i] ?? sem),
    respostas: vazias(),
    ordem: [],
    votos: vazias(),
    atual: 0,
    resultados: [],
    usadas: novos(
      e.usadas,
      qs.map((q) => q.id),
    ),
  };
}

export function novoPensa(ids: string[], def: Partial<DefPensa>, agora: number, perguntas: Pergunta[], usadas: string[] = []): EstadoPensa {
  const participantes = ids.slice(0, MAX_JOGADORES);
  const d = { ...DEF_PADRAO_PENSA, ...def };
  delete d.final; // obsoleto
  const base: EstadoPensa = {
    def: d,
    fase: 'escrever',
    ronda: 1,
    terminaEm: 0,
    pausaRestante: null,
    participantes,
    audiencia: ids.slice(MAX_JOGADORES),
    ligados: [...ids],
    perguntas: [],
    respostas: vazias(),
    ordem: [],
    votos: vazias(),
    atual: 0,
    resultados: [],
    pontos: Object.fromEntries(participantes.map((id) => [id, 0])),
    usadas,
    normais: perguntas,
  };
  return prepararRonda(base, agora);
}

/** ronda dupla: a última ronda (com 2+ rondas) vale ×2 */
export function multiplicador(e: Pick<EstadoPensa, 'ronda' | 'def'>): number {
  return e.def.rondas >= 2 && e.ronda === e.def.rondas ? 2 : 1;
}

/** 1000 × % de votos; 100% = +250 "Arrasou"; tudo × mult */
export function pontosVotos(votos: number[], mult: number): { pontos: number[]; arrasou: boolean[] } {
  const total = votos.reduce((a, b) => a + b, 0);
  const arrasou = votos.map((v) => total > 0 && v === total);
  const pontos = votos.map((v, i) => (total ? Math.round((1000 * v) / total) : 0) + (arrasou[i] ? BONUS_ARRASOU : 0)).map((p) => p * mult);
  return { pontos, arrasou };
}

export function maxResposta(e: Pick<EstadoPensa, 'participantes'>): number {
  return e.participantes.length > 8 ? MAX_GRANDE : MAX_RESPOSTA;
}

const todos = (e: EstadoPensa) => [...e.participantes, ...e.audiencia];

/** quem vota: ligado (jogadores e audiência) */
export function votantes(e: EstadoPensa): string[] {
  return todos(e).filter((id) => e.ligados.includes(id));
}

/** perguntas em que `id` pode votar: há pelo menos uma resposta que não é a sua */
export function votaveis(e: Pick<EstadoPensa, 'ordem'>, id: string): number[] {
  return e.ordem.map((o, q) => (o.some((a) => a !== id) ? q : -1)).filter((q) => q >= 0);
}

/** respondeu às 3 */
export function acabouEscrever(e: EstadoPensa, id: string): boolean {
  return e.respostas.every((r) => !!r[id]);
}

/** votou em todas as que pode (quem só tem a própria salta-a) */
export function acabouVotar(e: EstadoPensa, id: string): boolean {
  return votaveis(e, id).every((q) => !!e.votos[q]?.[id]);
}

function somar(pontos: Record<string, number>, opcoes: ResOpcao[]): Record<string, number> {
  const p = { ...pontos };
  for (const o of opcoes) p[o.autor] = (p[o.autor] ?? 0) + o.pontos;
  return p;
}

/** fim da ronda: sem placar entre rondas (18/12, placar só no fim) */
function proximaRonda(e: EstadoPensa, agora: number): EstadoPensa {
  return e.ronda < e.def.rondas ? prepararRonda({ ...e, ronda: e.ronda + 1 }, agora) : irPara(e, 'fim', 0, agora);
}

/** revelar a partir da pergunta `de`, saltando as que ninguém respondeu; depois, a ronda seguinte (ou o fim) */
function irParaRevelar(e: EstadoPensa, de: number, agora: number): EstadoPensa {
  const q = e.resultados.findIndex((r, i) => i >= de && r.opcoes.length > 0);
  if (q < 0) return proximaRonda(e, agora);
  return irPara({ ...e, atual: q }, 'revelar', T_REVELAR, agora);
}

function fecharEscrever(e: EstadoPensa, agora: number): EstadoPensa {
  const ordem = e.respostas.map((r, q) =>
    baralhar(
      e.participantes.filter((a) => r[a]),
      agora + q,
    ),
  );
  const s = { ...e, ordem };
  // ninguém tem em que votar (0 ou 1 resposta em cada): conta já
  if (votantes(s).every((id) => votaveis(s, id).length === 0)) return fecharVotar(s, agora);
  return irPara(s, 'votar', e.def.votar, agora);
}

function fecharVotar(e: EstadoPensa, agora: number): EstadoPensa {
  const validos = votantes(e);
  const mult = multiplicador(e);
  const resultados: ResPergunta[] = e.ordem.map((autores, q) => {
    const base = { pergunta: e.perguntas[q], ronda: e.ronda };
    if (autores.length === 1) {
      const autor = autores[0];
      return { ...base, semAdversario: true, opcoes: [{ autor, texto: e.respostas[q][autor], votos: [], pontos: 1000 * mult, arrasou: false }] };
    }
    const votos = autores.map((a) => validos.filter((v) => v !== a && e.votos[q]?.[v] === a));
    const { pontos, arrasou } = pontosVotos(
      votos.map((v) => v.length),
      mult,
    );
    const opcoes = autores.map((autor, i) => ({ autor, texto: e.respostas[q][autor], votos: votos[i], pontos: pontos[i], arrasou: arrasou[i] })).sort((a, b) => b.votos.length - a.votos.length);
    return { ...base, semAdversario: false, opcoes };
  });
  const pontos = resultados.reduce((p, r) => somar(p, r.opcoes), e.pontos);
  return irParaRevelar({ ...e, resultados, pontos }, 0, agora);
}

function avancar(e: EstadoPensa, agora: number): EstadoPensa {
  switch (e.fase) {
    case 'escrever':
      return fecharEscrever(e, agora);
    case 'votar':
      return fecharVotar(e, agora);
    case 'revelar':
      return irParaRevelar(e, e.atual + 1, agora);
    case 'placar': // salas antigas
      return proximaRonda(e, agora);
    default:
      return e;
  }
}

function todosAcabaram(e: EstadoPensa): boolean {
  if (e.fase === 'escrever') {
    const l = e.participantes.filter((id) => e.ligados.includes(id));
    return l.length > 0 && l.every((id) => acabouEscrever(e, id));
  }
  if (e.fase === 'votar') {
    // (18/12) a plateia que saiu também conta: a votação espera por ela até ao fim do tempo
    // (com tempo ∞ não espera, senão nunca acabava)
    const v = [...votantes(e), ...(e.def.votar === SEM_FIM_S ? [] : e.audiencia.filter((id) => !e.ligados.includes(id)))];
    return votantes(e).length > 0 && v.every((id) => acabouVotar(e, id));
  }
  return false;
}

/** o telemóvel não sabe os autores: manda a posição `#i` na grelha */
function porPosicao(ordem: string[], chave: string): string {
  return chave.startsWith('#') ? (ordem[Number(chave.slice(1))] ?? '') : chave;
}

export function pausadoPensa(e: EstadoPensa): boolean {
  return e.pausaRestante !== null;
}

const valida = (q: number) => Number.isInteger(q) && q >= 0 && q < POR_RONDA;

export function reduzPensa(e: EstadoPensa, acao: AcaoPensa, agora: number): EstadoPensa {
  switch (acao.tipo) {
    case 'ligados': {
      const s: EstadoPensa = { ...e, ligados: acao.ids };
      if (s.fase === 'fim') return s;
      return pausaPorFalta(s, quantosLigados(todos(s), acao.ids) < MIN_LIGADOS, agora);
    }
    case 'responder': {
      if (pausadoPensa(e) || e.fase !== 'escrever' || !valida(acao.q) || !e.participantes.includes(acao.id)) return e;
      const texto = acao.texto.trim().slice(0, maxResposta(e));
      if (!texto) return e;
      const respostas = e.respostas.map((r, q) => (q === acao.q ? { ...r, [acao.id]: texto } : r));
      const s = { ...e, respostas };
      return todosAcabaram(s) ? avancar(s, agora) : s;
    }
    case 'votar': {
      if (pausadoPensa(e) || e.fase !== 'votar' || !valida(acao.q) || !votantes(e).includes(acao.id)) return e;
      const ordem = e.ordem[acao.q] ?? [];
      const autor = porPosicao(ordem, acao.autor);
      if (autor === acao.id || !ordem.includes(autor)) return e; // nunca na própria
      const votos = e.votos.map((v, q) => (q === acao.q ? { ...v, [acao.id]: autor } : v));
      const s = { ...e, votos };
      return todosAcabaram(s) ? avancar(s, agora) : s;
    }
    case 'tick':
      if (pausadoPensa(e) || e.fase === 'fim') return e;
      return agora >= e.terminaEm ? avancar(e, agora) : e;
  }
}

export type PodioPensa = Podio;

export function podioPensa(e: Pick<EstadoPensa, 'participantes' | 'pontos'>): PodioPensa[] {
  return podio(e.participantes, e.pontos);
}

/** vista pública: os autores só aparecem na revelação (antes só vai a tag secreta, para "é a tua") */
export interface OpcaoVista {
  texto: string;
  tag?: string;
}

export interface VistaPensa {
  def: DefPensa;
  fase: FasePensa;
  ronda: number;
  terminaEm: number;
  restante: number | null;
  participantes: string[];
  audiencia: string[];
  perguntas: Pergunta[];
  /** quem já acabou a fase (escrever ou votar) */
  enviaram: string[];
  votaram: string[];
  votantes: string[];
  /** escrever: perguntas já respondidas por cada um; votar: já votadas */
  feitas: Record<string, number[]>;
  /** votar: a grelha de cada pergunta */
  opcoes: OpcaoVista[][];
  /** revelar: a pergunta mostrada */
  atual: number;
  resultados: ResPergunta[];
  maxResposta: number;
  pontos: Record<string, number>;
  podio: PodioPensa[];
  usadas: string[];
}

export function vistaPensa(e: EstadoPensa, tagDe: (id: string) => string | undefined): VistaPensa {
  const votar = e.fase === 'votar';
  const escrever = e.fase === 'escrever';
  const feitas: Record<string, number[]> = {};
  if (escrever) for (const id of e.participantes) feitas[id] = e.respostas.map((r, q) => (r[id] ? q : -1)).filter((q) => q >= 0);
  if (votar) for (const id of votantes(e)) feitas[id] = e.votos.map((v, q) => (v[id] ? q : -1)).filter((q) => q >= 0);
  const revelado = e.fase === 'revelar' ? e.resultados.slice(0, e.atual + 1) : e.fase === 'placar' || e.fase === 'fim' ? e.resultados : [];
  return {
    def: e.def,
    fase: e.fase,
    ronda: e.ronda,
    terminaEm: e.terminaEm,
    restante: e.pausaRestante,
    participantes: e.participantes,
    audiencia: e.audiencia,
    perguntas: e.perguntas,
    enviaram: escrever ? e.participantes.filter((id) => acabouEscrever(e, id)) : [],
    votaram: votar ? votantes(e).filter((id) => acabouVotar(e, id)) : [],
    votantes: votar ? votantes(e) : [],
    feitas,
    opcoes: votar ? e.ordem.map((o, q) => o.map((a) => ({ texto: e.respostas[q][a], tag: tagDe(a) }))) : [],
    atual: e.atual,
    resultados: revelado,
    maxResposta: maxResposta(e),
    pontos: e.pontos,
    podio: podioPensa(e),
    usadas: e.usadas,
  };
}
