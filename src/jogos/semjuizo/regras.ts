import { baralhar } from '../../core/ids';
import { irPara, pausaPorFalta, podio, quantosLigados, type Podio } from '../../core/jogo';

/** Sem Juízo: regras em info/jogos/sem-juizo.md ("Regras v2") — 1 julgamento por partida */

/** papéis escolhidos pelo líder na sala (vazio = à sorte) */
export interface DefSemJuizo {
  provas: 'aleatorias' | 'juri';
  acusador: string;
  reu: string;
  juiz: string;
}
export const DEF_PADRAO_SEMJUIZO: DefSemJuizo = { provas: 'aleatorias', acusador: '', reu: '', juiz: '' };

export const MIN_JOGADORES = 3;
export const MAX_JOGADORES = 10;
export const MAO = 6;
export const RONDAS = 3;
/** o juiz aprova, troca ou escreve o caso */
export const T_CASO = 30;
export const T_PROVAS = 20;
export const T_ESCOLHER = 15;
export const T_EXPLICAR = 25;
/** o juiz decide a objeção */
export const T_OBJECAO = 10;
export const T_OBJECAO_RES = 3;
/** objeção recusada: mais tempo a quem explicava */
export const MAIS_RECUSADA = 10;
export const OBJECOES = 2;
export const T_TESTEMUNHA = 15;
export const T_JURI = 15;
export const T_DESEMPATE = 15;
export const T_REVELAR = 12;
export const PONTOS_VOTOS = 100;
export const PONTOS_VEREDITO = 50;
/** (18/12) jurado que votou como o veredito final; a plateia vota mas não pontua */
export const PONTOS_JURI = 50;
/** (18/12) o juiz ganha sempre: conduziu o julgamento */
export const PONTOS_JUIZ = 50;
/** caso escrito pelo juiz */
export const MAX_CASO = 90;
/** reações do júri: quantas guardar e intervalo mínimo por pessoa */
export const N_REACOES = 4;
const GUARDA_REACOES = 12;
const MS_REACAO = 1200;

/** provas próprias de cada lado (galeria ou net), juntadas enquanto o juiz escolhe o caso */
export const MAX_FOTOS = 3;
export const MAX_BUSCA = 40;
/** WebP de 800 px reduzido a isto (o limite do jogo é 100 KB): várias cabem numa mensagem cifrada do canal */
export const BYTES_FOTO = 35_000;
export const MAX_URL_FOTO = 50_000;

export interface Txt {
  id: string;
  pt: string;
  en: string;
}
/** `cena`: as peças do desenho (src/jogos/semjuizo/desenhos.tsx); vazia = caso escrito pelo juiz */
export interface Caso extends Txt {
  cena: string[];
}
export interface ProvaNet extends Txt {
  emoji: string;
}
export interface Conteudo {
  casos: Caso[];
  provas: ProvaNet[];
  culpado: Caso[];
  inocente: Caso[];
}

/** uma prova: da net (`busca`) ou da galeria (`foto`, a chave em `fotos`) */
export interface Prova {
  id: string;
  busca: string;
  emoji: string;
  foto?: string;
  /** a imagem da net que quem a jogou estava a ver (assim todos os ecrãs mostram a mesma) */
  url?: string;
}
/** só links de imagens das fontes que o jogo usa (GIPHY/Pixabay/Pexels) */
export const urlProvaOk = (u: unknown): u is string => typeof u === 'string' && u.length <= 500 && /^https:\/\/([a-z0-9-]+\.)*(giphy\.com|pixabay\.com|pexels\.com)\//.test(u);
export type Lado = 'reu' | 'acusador';
export interface NaMesa {
  prova: Prova;
  lado: Lado;
  /** posição na mesa a que se liga (null = a primeira) */
  liga: number | null;
  /** objeção aceite: deixa de contar */
  riscada?: boolean;
}
export type Poder = 'objecao' | 'testemunha';
export type FaseSemJuizo = 'caso' | 'provas' | 'escolher' | 'explicar' | 'objecao' | 'objecao_res' | 'testemunha' | 'juri' | 'desempate' | 'revelar' | 'fim';

export interface Resultado {
  culpado: boolean;
  votos: Record<string, boolean>;
  /** o juiz votou (sempre que há juiz: vota por último, depois do júri) */
  desempate: boolean;
  pontos: Record<Lado, number>;
}

export interface Objecao {
  /** quem objetou */
  quem: Lado;
  /** a prova contestada (posição na mesa) */
  i: number;
  aceite?: boolean;
}
export interface Testemunha {
  id: string;
  /** quem a chamou (fala a favor deste lado) */
  quem: Lado;
}
export interface Reacao {
  k: number;
  r: number;
}

export interface EstadoSemJuizo {
  def: DefSemJuizo;
  fase: FaseSemJuizo;
  terminaEm: number;
  pausaRestante: number | null;
  participantes: string[];
  audiencia: string[];
  ligados: string[];
  /** quem o líder deixou para trás */
  fora: string[];
  reu: string;
  acusador: string;
  juiz: string | null;
  juri: string[];
  caso: Caso;
  /** por tirar do monte */
  monte: Prova[];
  maos: Record<string, Prova[]>;
  ofertas: Record<string, Prova[]>;
  /** o que cada jurado já deu a cada lado */
  dadas: Record<string, Record<Lado, number>>;
  mesa: NaMesa[];
  usados: Record<Lado, Poder[]>;
  /** tempo que faltava à explicação quando foi interrompida */
  resto: number;
  objecao: Objecao | null;
  testemunha: Testemunha | null;
  votos: Record<string, boolean>;
  resultado: Resultado | null;
  pontos: Record<string, number>;
  reacoes: Reacao[];
  ultimaReacao: Record<string, number>;
  /** a chave da foto → data URL (nunca na vista) */
  fotos: Record<string, string>;
  conteudo: Conteudo;
  usadas: string[];
  seed: number;
  n: number;
}

export type AcaoSemJuizo =
  | { tipo: 'sj_caso'; id: string; trocar?: boolean; texto?: string }
  /** réu/acusador, na fase do caso: junta uma prova sua (foto da galeria ou busca na net) ou tira uma (`tirar` = id) */
  | { tipo: 'sj_prova'; id: string; foto?: string; busca?: string; tirar?: string }
  | { tipo: 'sj_dar'; id: string; prova: string; lado: Lado }
  | { tipo: 'sj_jogar'; id: string; prova: string; liga: number | null; url?: string }
  | { tipo: 'sj_objecao'; id: string }
  | { tipo: 'sj_decidir'; id: string; aceite: boolean }
  | { tipo: 'sj_testemunha'; id: string }
  | { tipo: 'sj_reagir'; id: string; r: number }
  /** sim = culpado */
  | { tipo: 'sj_votar'; id: string; sim: boolean }
  | { tipo: 'ligados'; ids: string[] }
  | { tipo: 'tick' };

export const TIPOS_SEMJUIZO = ['sj_caso', 'sj_prova', 'sj_dar', 'sj_jogar', 'sj_objecao', 'sj_decidir', 'sj_testemunha', 'sj_reagir', 'sj_votar'];

const ehBot = (id: string) => id.startsWith('bot-');
export const pausado = (e: EstadoSemJuizo) => e.pausaRestante !== null;
export const ladoDe = (e: Pick<EstadoSemJuizo, 'reu' | 'acusador'>, id: string): Lado | null => (id === e.reu ? 'reu' : id === e.acusador ? 'acusador' : null);
const donoDe = (e: Pick<EstadoSemJuizo, 'reu' | 'acusador'>, l: Lado) => (l === 'reu' ? e.reu : e.acusador);

/** quem fala (ou escolhe) agora: na explicação a última prova da mesa, na escolha a seguinte */
export function ladoDaVez(e: Pick<EstadoSemJuizo, 'fase' | 'mesa'>): Lado {
  const i = e.fase === 'escolher' ? e.mesa.length : e.mesa.length - 1;
  return i % 2 === 0 ? 'acusador' : 'reu';
}

/** quantas provas cada jurado dá a cada lado */
export const quotaJurado = (nJuri: number): number => Math.max(1, Math.floor(MAO / Math.max(1, nJuri)));

/** objeções que um lado ainda tem */
export const objecoesPorGastar = (e: Pick<EstadoSemJuizo, 'usados'>, l: Lado): number => OBJECOES - e.usados[l].filter((p) => p === 'objecao').length;

/** cada sorteio usa uma semente nova */
function sorteio<T>(e: EstadoSemJuizo, lista: T[]): [EstadoSemJuizo, T[]] {
  return [{ ...e, n: e.n + 1 }, baralhar(lista, e.seed + e.n * 7919)];
}

/** papéis: os do líder se servirem (distintos, presentes, juiz humano); o resto à sorte */
function papeis(ids: string[], def: DefSemJuizo, seed: number, cafe: string[] = []): { acusador: string; reu: string; juiz: string | null } {
  const ok = (id: string, humano = false) => !!id && ids.includes(id) && (!humano || !ehBot(id));
  const fixos: { acusador?: string; reu?: string; juiz?: string } = {};
  if (ok(def.acusador)) fixos.acusador = def.acusador;
  if (ok(def.reu) && def.reu !== fixos.acusador) fixos.reu = def.reu;
  if (ok(def.juiz, true) && def.juiz !== fixos.acusador && def.juiz !== fixos.reu) fixos.juiz = def.juiz;
  const livres = baralhar(
    ids.filter((id) => !Object.values(fixos).includes(id)),
    seed,
  );
  // o juiz é humano: tirado primeiro dos humanos livres
  const juiz = fixos.juiz ?? livres.find((id) => !ehBot(id)) ?? null;
  // café com leite nunca é acusador: fica para o fim da fila (pode ser o réu)
  const sem = livres.filter((id) => id !== juiz);
  const resto = [...sem.filter((id) => !cafe.includes(id)), ...sem.filter((id) => cafe.includes(id))];
  const acusador = fixos.acusador ?? resto.shift()!;
  const reu = fixos.reu ?? resto.shift()!;
  return { acusador, reu, juiz };
}

export function novoSemJuizo(ids: string[], def0: Partial<DefSemJuizo>, agora: number, conteudo: Conteudo, usadas: string[] = [], cafe: string[] = []): EstadoSemJuizo {
  const seed = (agora ^ (ids.length * 2654435761)) >>> 0;
  const def = { ...DEF_PADRAO_SEMJUIZO, ...def0 };
  const { acusador, reu, juiz } = papeis(ids, def, seed, cafe);
  let e: EstadoSemJuizo = {
    def,
    fase: 'caso',
    terminaEm: 0,
    pausaRestante: null,
    participantes: [...ids],
    audiencia: [],
    ligados: [...ids],
    fora: [],
    reu,
    acusador,
    juiz,
    juri: ids.filter((id) => id !== reu && id !== acusador && id !== juiz && !ehBot(id)),
    caso: conteudo.casos[0],
    monte: [],
    maos: { [reu]: [], [acusador]: [] },
    ofertas: {},
    dadas: {},
    mesa: [],
    usados: { reu: [], acusador: [] },
    resto: 0,
    objecao: null,
    testemunha: null,
    votos: {},
    resultado: null,
    pontos: Object.fromEntries(ids.map((id) => [id, 0])),
    reacoes: [],
    ultimaReacao: {},
    fotos: {},
    conteudo,
    usadas: [...usadas],
    seed,
    n: 1,
  };
  e = sortearCaso(e);

  // o monte: as da net à sorte (as próprias de cada lado entram na mão durante o caso)
  const netsS = sorteio(e, e.conteudo.provas);
  e = { ...netsS[0], monte: netsS[1].map((p, i) => ({ id: `n${i}`, busca: p.en, emoji: p.emoji })) };
  return irPara(e, 'caso', T_CASO, agora);
}

/** um caso pronto ainda não usado (diferente do atual) */
function sortearCaso(e0: EstadoSemJuizo): EstadoSemJuizo {
  const todos = e0.conteudo.casos.filter((c) => c.id !== e0.caso?.id || e0.conteudo.casos.length === 1);
  const livres = todos.filter((c) => !e0.usadas.includes(c.id));
  const [e, l] = sorteio(e0, livres.length ? livres : todos);
  return { ...e, caso: l[0], usadas: [...e.usadas, l[0].id] };
}

const juriEscolhe = (e: EstadoSemJuizo) => e.def.provas === 'juri' && e.juri.length > 0;

function tirar(e: EstadoSemJuizo, k: number): [EstadoSemJuizo, Prova[]] {
  return [{ ...e, monte: e.monte.slice(k) }, e.monte.slice(0, k)];
}

/** o que falta nas mãos vem à sorte */
function completarMaos(e0: EstadoSemJuizo): EstadoSemJuizo {
  let e = e0;
  for (const id of [e.reu, e.acusador]) {
    const [s, p] = tirar(e, MAO - e.maos[id].length);
    e = { ...s, maos: { ...s.maos, [id]: [...s.maos[id], ...p] } };
  }
  return e;
}

function abrirProvas(e0: EstadoSemJuizo, agora: number): EstadoSemJuizo {
  let e = e0;
  const q = quotaJurado(e.juri.length);
  for (const id of e.juri) {
    const [s, p] = tirar(e, 2 * q + 2);
    e = { ...s, ofertas: { ...s.ofertas, [id]: p }, dadas: { ...s.dadas, [id]: { reu: 0, acusador: 0 } } };
  }
  return irPara(e, 'provas', T_PROVAS, agora);
}

/** já não pode dar mais nada (a quota dele ou as mãos cheias) */
export function juradoAcabou(e: EstadoSemJuizo, id: string): boolean {
  const q = quotaJurado(e.juri.length);
  const cheio = (l: Lado) => (e.dadas[id]?.[l] ?? q) >= q || (e.maos[donoDe(e, l)]?.length ?? MAO) >= MAO;
  return cheio('reu') && cheio('acusador');
}

const aEscolher = (e: EstadoSemJuizo, agora: number) => irPara(e, 'escolher', T_ESCOLHER, agora);

function porNaMesa(e: EstadoSemJuizo, prova: Prova, liga: number | null, agora: number): EstadoSemJuizo {
  const lado = ladoDaVez(e);
  const dono = donoDe(e, lado);
  const maos = { ...e.maos, [dono]: e.maos[dono].filter((p) => p.id !== prova.id) };
  return irPara({ ...e, maos, mesa: [...e.mesa, { prova, lado, liga: e.mesa.length ? liga : null }] }, 'explicar', T_EXPLICAR, agora);
}

/** prova da net com a imagem que o jogador viu (a da galeria já é a mesma em todo o lado) */
const comUrl = (p: Prova, url: unknown): Prova => (!p.foto && urlProvaOk(url) ? { ...p, url } : p);

function aSorte(e0: EstadoSemJuizo, agora: number): EstadoSemJuizo {
  const [e1, mao] = sorteio(e0, e0.maos[donoDe(e0, ladoDaVez(e0))]);
  const [e, ligas] = sorteio(e1, e1.mesa.map((_, i) => i));
  return porNaMesa(e, mao[0], ligas[0] ?? null, agora);
}

const voltarAExplicar = (e: EstadoSemJuizo, agora: number, mais = 0): EstadoSemJuizo => ({ ...e, fase: 'explicar', terminaEm: agora + e.resto + mais * 1000, objecao: null, testemunha: null });

/** depois de uma explicação: a escolha seguinte ou o veredito */
const depoisDeExplicar = (e: EstadoSemJuizo, agora: number) => (e.mesa.length >= 2 * RONDAS ? abrirVoto(e, agora) : aEscolher(e, agora));

/** quem vota nesta fase */
/** quem vota o veredito: o júri e a plateia (17/12; o voto vale o mesmo, a plateia não pontua) */
export const votantes = (e: Pick<EstadoSemJuizo, 'juri' | 'audiencia'>): string[] => [...e.juri, ...e.audiencia];

export function aVotar(e: Pick<EstadoSemJuizo, 'fase' | 'juiz' | 'juri' | 'audiencia'>): string[] {
  if (e.fase === 'juri') return votantes(e);
  if (e.fase === 'desempate') return e.juiz ? [e.juiz] : [];
  return [];
}

/** abre o veredito (sem júri, decide logo o juiz) */
const abrirVoto = (e: EstadoSemJuizo, agora: number): EstadoSemJuizo =>
  votantes(e).length ? irPara({ ...e, votos: {} }, 'juri', T_JURI, agora) : irPara({ ...e, votos: {} }, 'desempate', T_DESEMPATE, agora);

/** quem não votou a tempo: à sorte */
function fecharVotos(e0: EstadoSemJuizo, ids: string[]): EstadoSemJuizo {
  let e = e0;
  for (const id of ids) {
    if (id in e.votos) continue;
    const [s, m] = sorteio(e, [true, false]);
    e = { ...s, votos: { ...s.votos, [id]: m[0] } };
  }
  return e;
}

/** chave do voto do juiz quando não há juiz humano (partidas de teste com bots) */
const SEM_JUIZ = '#juiz';
const idJuiz = (e: Pick<EstadoSemJuizo, 'juiz'>) => e.juiz ?? SEM_JUIZ;

/** o voto do juiz vale 2 se júri + juiz der par (nunca há empate), senão 1 */
export const pesoJuiz = (nJuri: number): number => ((nJuri + 1) % 2 === 0 ? 2 : 1);

/** votos de "culpado" e o total (o juiz conta com o seu peso quando já votou) */
export function contar(e: Pick<EstadoSemJuizo, 'votos' | 'juri' | 'juiz' | 'audiencia'>): { sim: number; total: number } {
  const j = idJuiz(e);
  const peso = j in e.votos ? pesoJuiz(votantes(e).length) : 0;
  const sim = votantes(e).filter((id) => e.votos[id]).length + (e.votos[j] ? peso : 0);
  return { sim, total: votantes(e).length + peso };
}

/** juiz sem voto a tempo: segue a maioria do júri; empate ou sem júri, à sorte */
function fecharJuiz(e: EstadoSemJuizo): EstadoSemJuizo {
  const j = idJuiz(e);
  if (j in e.votos) return e;
  const sim = votantes(e).filter((id) => e.votos[id]).length;
  const nao = votantes(e).length - sim;
  return sim === nao ? fecharVotos(e, [j]) : { ...e, votos: { ...e.votos, [j]: sim > nao } };
}

function revelar(e: EstadoSemJuizo, agora: number): EstadoSemJuizo {
  const { sim, total } = contar(e);
  const culpado = sim * 2 > total;
  const parteReu = Math.round((PONTOS_VOTOS * (total - sim)) / total);
  const pontosJ: Record<Lado, number> = {
    reu: parteReu + (culpado ? 0 : PONTOS_VEREDITO),
    acusador: PONTOS_VOTOS - parteReu + (culpado ? PONTOS_VEREDITO : 0),
  };
  const pontos = { ...e.pontos, [e.reu]: pontosJ.reu, [e.acusador]: pontosJ.acusador };
  for (const id of e.juri) pontos[id] = e.votos[id] === culpado ? PONTOS_JURI : 0;
  if (e.juiz) pontos[e.juiz] = PONTOS_JUIZ;
  const resultado: Resultado = { culpado, votos: e.votos, desempate: idJuiz(e) in e.votos, pontos: pontosJ };
  return irPara({ ...e, pontos, resultado }, 'revelar', T_REVELAR, agora);
}

function avancar(e: EstadoSemJuizo, agora: number): EstadoSemJuizo {
  switch (e.fase) {
    case 'caso':
      return juriEscolhe(e) ? abrirProvas(e, agora) : aEscolher(completarMaos(e), agora);
    case 'provas':
      return aEscolher({ ...completarMaos(e), ofertas: {} }, agora);
    case 'escolher':
      return aSorte(e, agora);
    case 'explicar':
      return depoisDeExplicar(e, agora);
    case 'objecao':
      // o juiz não decidiu: recusada
      return decidir(e, false, agora);
    case 'objecao_res':
      return e.objecao?.aceite ? depoisDeExplicar({ ...e, objecao: null }, agora) : voltarAExplicar(e, agora, MAIS_RECUSADA);
    case 'testemunha':
      return voltarAExplicar(e, agora);
    case 'juri': {
      const s = fecharVotos(e, e.juri);
      // o juiz vota sempre, por último (vê os votos do júri); sem juiz (só testes com bots) só desempata
      if (s.juiz) return irPara(s, 'desempate', T_DESEMPATE, agora);
      const { sim, total } = contar(s);
      return sim * 2 === total ? irPara(s, 'desempate', T_DESEMPATE, agora) : revelar(s, agora);
    }
    case 'desempate':
      return revelar(fecharJuiz(e), agora);
    case 'revelar':
      return { ...e, fase: 'fim', terminaEm: 0 };
    default:
      return e;
  }
}

function decidir(e: EstadoSemJuizo, aceite: boolean, agora: number): EstadoSemJuizo {
  const o = e.objecao!;
  const mesa = aceite ? e.mesa.map((m, i) => (i === o.i ? { ...m, riscada: true } : m)) : e.mesa;
  return irPara({ ...e, mesa, objecao: { ...o, aceite } }, 'objecao_res', T_OBJECAO_RES, agora);
}

/** acaba antes do tempo quando todos os ligados já fizeram a sua parte */
function todosFeito(e: EstadoSemJuizo): boolean {
  if (e.fase === 'provas') {
    const l = e.juri.filter((id) => e.ligados.includes(id));
    return l.length > 0 && l.every((id) => juradoAcabou(e, id));
  }
  // (18/12) a plateia que saiu também conta: o veredito espera por ela até ao fim do tempo
  const ids = aVotar(e).filter((id) => e.ligados.includes(id) || e.audiencia.includes(id));
  return ids.length > 0 && ids.every((id) => id in e.votos);
}

const seTodos = (e: EstadoSemJuizo, agora: number) => (todosFeito(e) ? avancar(e, agora) : e);

/** objeção: contra a explicação do outro lado, 2 por lado, com juiz; testemunha: 1 por lado, durante qualquer explicação */
export function podeInterromper(e: Pick<EstadoSemJuizo, 'fase' | 'mesa' | 'usados' | 'juiz' | 'juri'>, lado: Lado, p: Poder): boolean {
  if (e.fase !== 'explicar') return false;
  if (p === 'objecao') return !!e.juiz && ladoDaVez(e) !== lado && objecoesPorGastar(e, lado) > 0;
  return !e.usados[lado].includes('testemunha') && (e.juri.length > 0 || !!e.juiz);
}

const gastar = (e: EstadoSemJuizo, lado: Lado, p: Poder): EstadoSemJuizo => ({ ...e, usados: { ...e.usados, [lado]: [...e.usados[lado], p] } });

/** reações só enquanto alguém fala */
const FALA: FaseSemJuizo[] = ['explicar', 'objecao', 'objecao_res', 'testemunha'];

export function reduzSemJuizo(e: EstadoSemJuizo, acao: AcaoSemJuizo, agora: number): EstadoSemJuizo {
  if (acao.tipo === 'ligados') {
    const s = { ...e, ligados: acao.ids };
    return pausaPorFalta(s, s.fase !== 'fim' && quantosLigados(s.participantes, s.ligados) < MIN_JOGADORES, agora);
  }
  if (pausado(e) || e.fase === 'fim') return e;
  if (acao.tipo === 'tick') return agora >= e.terminaEm ? avancar(e, agora) : seTodos(e, agora);
  const lado = ladoDe(e, acao.id);
  switch (acao.tipo) {
    case 'sj_caso': {
      if (e.fase !== 'caso' || acao.id !== e.juiz) return e;
      if (acao.trocar) return sortearCaso(e);
      if (typeof acao.texto === 'string') {
        const t = acao.texto.replace(/\s+/g, ' ').trim().slice(0, MAX_CASO);
        if (t.length < 3) return e;
        return avancar({ ...e, caso: { id: 'juiz', pt: t, en: t, cena: [] } }, agora);
      }
      return avancar(e, agora);
    }
    case 'sj_prova': {
      if (e.fase !== 'caso' || !lado) return e;
      const minhas = e.maos[acao.id] ?? [];
      if (typeof acao.tirar === 'string') {
        const p = minhas.find((x) => x.id === acao.tirar);
        if (!p) return e;
        const fotos = { ...e.fotos };
        if (p.foto) delete fotos[p.foto];
        return { ...e, fotos, maos: { ...e.maos, [acao.id]: minhas.filter((x) => x !== p) } };
      }
      if (minhas.length >= MAX_FOTOS) return e;
      const id = `p${e.n}`;
      if (typeof acao.foto === 'string') {
        if (!/^data:image\/(webp|jpeg);base64,/.test(acao.foto) || acao.foto.length > MAX_URL_FOTO) return e;
        const chave = `${acao.id}/${id}`;
        return { ...e, n: e.n + 1, fotos: { ...e.fotos, [chave]: acao.foto }, maos: { ...e.maos, [acao.id]: [...minhas, { id, busca: '', emoji: '🖼️', foto: chave }] } };
      }
      if (typeof acao.busca === 'string') {
        const b = acao.busca.replace(/\s+/g, ' ').trim().slice(0, MAX_BUSCA);
        if (b.length < 2) return e;
        return { ...e, n: e.n + 1, maos: { ...e.maos, [acao.id]: [...minhas, { id, busca: b, emoji: '🌐' }] } };
      }
      return e;
    }
    case 'sj_dar': {
      if (e.fase !== 'provas' || !e.juri.includes(acao.id) || (acao.lado !== 'reu' && acao.lado !== 'acusador')) return e;
      const p = e.ofertas[acao.id]?.find((x) => x.id === acao.prova);
      const dono = donoDe(e, acao.lado);
      const d = e.dadas[acao.id];
      if (!p || !d || d[acao.lado] >= quotaJurado(e.juri.length) || e.maos[dono].length >= MAO) return e;
      return seTodos(
        {
          ...e,
          ofertas: { ...e.ofertas, [acao.id]: e.ofertas[acao.id].filter((x) => x !== p) },
          dadas: { ...e.dadas, [acao.id]: { ...d, [acao.lado]: d[acao.lado] + 1 } },
          maos: { ...e.maos, [dono]: [...e.maos[dono], p] },
        },
        agora,
      );
    }
    case 'sj_jogar': {
      if (e.fase !== 'escolher' || lado !== ladoDaVez(e)) return e;
      const p = e.maos[acao.id].find((x) => x.id === acao.prova);
      if (!p) return e;
      // sem ligação (entregue sozinha no fim do tempo): a prova é a escolhida, a ligação vem à sorte
      if (e.mesa.length && acao.liga === null) {
        const [s, ligas] = sorteio(e, e.mesa.map((_, i) => i));
        return porNaMesa(s, comUrl(p, acao.url), ligas[0], agora);
      }
      if (e.mesa.length && (!Number.isInteger(acao.liga) || acao.liga! < 0 || acao.liga! >= e.mesa.length)) return e;
      return porNaMesa(e, comUrl(p, acao.url), acao.liga, agora);
    }
    case 'sj_objecao': {
      if (!lado || !podeInterromper(e, lado, 'objecao')) return e;
      const s = { ...gastar(e, lado, 'objecao'), resto: Math.max(0, e.terminaEm - agora), objecao: { quem: lado, i: e.mesa.length - 1 } };
      return irPara(s, 'objecao', T_OBJECAO, agora);
    }
    case 'sj_decidir': {
      if (e.fase !== 'objecao' || acao.id !== e.juiz || typeof acao.aceite !== 'boolean') return e;
      return decidir(e, acao.aceite, agora);
    }
    case 'sj_testemunha': {
      if (!lado || !podeInterromper(e, lado, 'testemunha')) return e;
      const todos = e.juri.length ? e.juri : [e.juiz!];
      const on = todos.filter((id) => e.ligados.includes(id));
      const [s, l] = sorteio(e, on.length ? on : todos);
      return irPara({ ...gastar(s, lado, 'testemunha'), resto: Math.max(0, e.terminaEm - agora), testemunha: { id: l[0], quem: lado } }, 'testemunha', T_TESTEMUNHA, agora);
    }
    case 'sj_reagir': {
      if (!FALA.includes(e.fase) || !e.juri.includes(acao.id) || !Number.isInteger(acao.r) || acao.r < 0 || acao.r >= N_REACOES) return e;
      if (agora - (e.ultimaReacao[acao.id] ?? -Infinity) < MS_REACAO) return e;
      const k = (e.reacoes.at(-1)?.k ?? 0) + 1;
      return { ...e, reacoes: [...e.reacoes, { k, r: acao.r }].slice(-GUARDA_REACOES), ultimaReacao: { ...e.ultimaReacao, [acao.id]: agora } };
    }
    case 'sj_votar': {
      // pode mudar o voto enquanto falta alguém (o último a votar fecha)
      if (!aVotar(e).includes(acao.id) || typeof acao.sim !== 'boolean' || e.votos[acao.id] === acao.sim) return e;
      return seTodos({ ...e, votos: { ...e.votos, [acao.id]: acao.sim } }, agora);
    }
  }
}

export interface VistaSemJuizo {
  def: DefSemJuizo;
  fase: FaseSemJuizo;
  terminaEm: number;
  restante: number | null;
  participantes: string[];
  audiencia: string[];
  usadas: string[];
  reu: string;
  acusador: string;
  juiz: string | null;
  juri: string[];
  caso: Caso;
  mesa: NaMesa[];
  usados: Record<Lado, Poder[]>;
  objecao: Objecao | null;
  testemunha: Testemunha | null;
  /** quem já votou / acabou de dar provas */
  feitos: string[];
  /** no desempate: quantos votaram culpado / inocente (o juiz vê os votos no privado) */
  empate: { sim: number; nao: number } | null;
  reacoes: Reacao[];
  resultado: Resultado | null;
  pontos: Record<string, number>;
  podio: Podio[];
}

export function vistaSemJuizo(e: EstadoSemJuizo): VistaSemJuizo {
  const feitos = e.fase === 'provas' ? e.juri.filter((id) => juradoAcabou(e, id)) : aVotar(e).filter((id) => id in e.votos);
  const sim = votantes(e).filter((id) => e.votos[id]).length;
  return {
    def: e.def,
    fase: e.fase,
    terminaEm: e.terminaEm,
    restante: e.pausaRestante,
    participantes: e.participantes,
    audiencia: e.audiencia,
    usadas: e.usadas,
    reu: e.reu,
    acusador: e.acusador,
    juiz: e.juiz,
    juri: e.juri,
    caso: e.caso,
    mesa: e.mesa,
    usados: e.usados,
    objecao: e.objecao,
    testemunha: e.testemunha,
    feitos,
    empate: e.fase === 'desempate' ? { sim, nao: e.juri.length - sim } : null,
    reacoes: e.reacoes,
    // no fim também: a sentença mostra o réu com o veredito (null = julgamento anulado)
    resultado: e.fase === 'revelar' || e.fase === 'fim' ? e.resultado : null,
    pontos: e.pontos,
    podio: e.fase === 'fim' ? podio(e.participantes, e.pontos) : [],
  };
}

/** só deste telemóvel: a mão, a oferta do jurado, o próprio voto e, só o juiz no desempate, os votos do júri */
export interface PrivadoSemJuizo {
  mao: Prova[];
  oferta: Prova[];
  dadas: Record<Lado, number> | null;
  maos: Record<Lado, number> | null;
  quota: number;
  voto: boolean | null;
  votosJuri: Record<string, boolean> | null;
  /** fotos da galeria que este telemóvel pode ver: as suas e as da mesa */
  fotos: Record<string, string>;
}

const fotosDe = (e: EstadoSemJuizo, provas: Prova[]): Record<string, string> =>
  Object.fromEntries(provas.filter((p) => p.foto && e.fotos[p.foto]).map((p) => [p.foto!, e.fotos[p.foto!]]));

export function privadoSemJuizo(e: EstadoSemJuizo, id: string, ctx: { semTv: boolean; bot: boolean }): PrivadoSemJuizo | null {
  if (e.fase === 'fim') return null;
  const mao = e.maos[id] ?? [];
  const oferta = e.fase === 'provas' ? (e.ofertas[id] ?? []) : [];
  return {
    mao,
    oferta,
    dadas: oferta.length ? (e.dadas[id] ?? null) : null,
    maos: oferta.length ? { reu: e.maos[e.reu].length, acusador: e.maos[e.acusador].length } : null,
    quota: quotaJurado(e.juri.length),
    voto: e.votos[id] ?? null,
    votosJuri: id === e.juiz && e.fase === 'desempate' ? Object.fromEntries(votantes(e).map((x) => [x, e.votos[x]])) : null,
    // aos bots não: o líder recebia-as uma vez por bot
    fotos: ctx.bot ? {} : fotosDe(e, [...mao, ...oferta, ...e.mesa.map((m) => m.prova)]),
  };
}

/** a TV (host) vê as fotos da mesa direto do estado */
export const fotosMesa = (e: EstadoSemJuizo): Record<string, string> => fotosDe(e, e.mesa.map((m) => m.prova));

/* ---------- saídas a meio (src/core/saidas.ts) ---------- */

/** o réu e o acusador fazem falta */
export const importanteSemJuizo = (e: EstadoSemJuizo, id: string): boolean => e.fase !== 'revelar' && e.fase !== 'fim' && ladoDe(e, id) !== null;

/** o líder decidiu seguir sem ele: réu ou acusador anula o julgamento; o juiz passa a um jurado; o jurado sai do júri */
export function sairSemJuizo(e: EstadoSemJuizo, id: string, agora: number): EstadoSemJuizo {
  if (e.fase === 'fim' || e.fora.includes(id)) return e;
  const s: EstadoSemJuizo = { ...e, fora: [...e.fora, id] };
  if (importanteSemJuizo(e, id)) return { ...s, fase: 'fim', terminaEm: 0, pausaRestante: null, resultado: null };
  if (id === e.juiz) {
    const on = e.juri.filter((x) => e.ligados.includes(x));
    const [r, l] = sorteio(s, on.length ? on : e.juri);
    const juiz = l[0] ?? null;
    return { ...r, juiz, juri: e.juri.filter((x) => x !== juiz) };
  }
  if (e.juri.includes(id)) {
    const r = { ...s, juri: e.juri.filter((x) => x !== id) };
    return agora < r.terminaEm ? seTodos(r, agora) : r;
  }
  return s;
}
