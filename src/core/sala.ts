import { MIN_LIGADOS } from '../jogos/5050/regras';
import { LISTA, jogoEmCurso, jogoPorId, type AcaoDefinir, type AcaoJogo, type DefsJogos, type EstadosJogos, type JogoComum, type JogoQualquer, type VistasJogos } from './registo';
import { marca } from './cripto';
import { filtrarTextos } from './filtro';
import { idAleatorio } from './ids';
import { baralharR, hashTexto, sorteDe } from './ia';
import { TOLERANCIA, calcularAusentes, espectadores, jogoDe, seguirSem, trocarJogador, type Ausente } from './saidas';
import { barrar, expulsar, expulso, fecharParty, porta } from './membros';
import { MAX_DESENHO, emVotacao, registarDesenhos } from './desenhoPlateia';
import { limparTracos, type Traco } from '../ui/tracos';
import { MAX_VOTACAO, N_TORNEIO, T_ROLETA, pontosPorLugar, registarJogo, somarPontos, sortear, vencedorVotacao, type Roleta, type Torneio, type Votacao } from './modos';

export const ID_TV = 'tv';
export const MAX_NOME = 12;
export const N_AVATARES = 18;
export const TEMPO_DESLIGADO = 5 * 60 * 1000;
/** duração do tutorial antes do jogo (os vídeos ficam para o fim do projeto) */
export const T_TUTORIAL = 15 * 1000;
/** cada slide dos tutoriais desenhados (src/tutorial) */
export const T_PASSO = 7 * 1000;
/** jogos com tutorial desenhado: nº de passos (tem de bater com a lista do `tutorial.tsx` do jogo) */
export const PASSOS_TUTORIAL: Record<string, number> = { wifi: 8, maquinas: 13, pirata: 11, rei: 11, semjuizo: 12, pensa: 8, '5050': 7, sevira: 7, mona: 7, ideias: 7, ragerob: 7, duelo: 9 };
/** duração do tutorial de um jogo: slides × 7 s, ou o tempo antigo */
export const duracaoTutorial = (jogo: string) => (PASSOS_TUTORIAL[jogo] ? PASSOS_TUTORIAL[jogo] * T_PASSO : T_TUTORIAL);
/** antes de cada jogo, em todos os ecrãs: nome do jogo + barra (pré-carrega o que o jogo precisa) */
export const T_CARREGAR = 5 * 1000;

/** antes do jogo: `carregar` (barra de 5 s) e depois `tutorial` (se `ver`); sem `fase` = tutorial (pedido com `comecar`) */
/** `pausa` = ms que faltavam quando o líder pausou (o tempo não corre) */
export type Abertura = { jogo: string; ate: number; fase?: 'carregar' | 'tutorial'; ver?: boolean; pausa?: number };

export type Idioma = 'pt-BR' | 'en';
export type Tecla = 'cima' | 'baixo' | 'esq' | 'dir' | 'ok' | 'voltar' | 'menu' | 'recarregar';

/** o comando só vale se vier do líder */
export function comandoValido(s: EstadoSala, id: string): boolean {
  return id === s.vipId;
}

export interface Jogador {
  id: string;
  nome: string;
  avatar: number;
  /** segredo do jogador: deixa o telemóvel saber "és tu o autor" sem revelar o autor aos outros */
  tag: string;
  ligado: boolean;
  desligadoEm: number | null;
  /** carregou em "Pronto" no lobby */
  pronto: boolean;
  /** jogador falso criado pelo líder para testar sozinho: está sempre ligado e só age pelo líder */
  bot?: boolean;
  /** bot com "IA jogável" (src/core/ia.ts): joga sozinho e o líder já não joga por ele. Ligada por defeito */
  ia?: boolean;
  /** plateia (17/12): só vota (não joga, não pontua); marcada pelo líder fora de jogo */
  plateia?: boolean;
  /** café com leite (17/12): joga normal, mas o jogo tira-lhe o que é difícil (src/core/cafe.ts) */
  cafe?: boolean;
  /** desenho da plateia (18/12, src/core/desenhoPlateia.ts): obrigatório; o `avatar` passa a N_AVATARES + k e o boneco de antes fica livre */
  desenho?: Traco[];
  /** saiu da plateia: escolhe boneco e nome de novo, no ecrã de entrada (limpa-se ao "entrar") */
  escolher?: boolean;
}

/** os campos de cada jogo (`jogo`, `pensa`… e `def`, `defPensa`…) vêm do registo (src/core/registo.ts) */
export interface EstadoSala extends EstadosJogos, DefsJogos {
  codigo: string;
  idioma: Idioma;
  jogadores: Jogador[]; // por ordem de entrada
  vipId: string | null;
  /** criada no telemóvel, sem TV */
  semTv?: boolean;
  /** abertura do jogo a passar para todos: barra de 5 s e tutorial (null = nenhuma) */
  tutorial?: Abertura | null;
  /** o líder carregou em "Jogar": à espera de que todos estejam prontos (ou de "Forçar início") */
  preparar?: { jogo: string; tutorial: boolean } | null;
  /** o líder escolheu este jogador para ser a TV: o anfitrião passa a party para o aparelho dele (src/core/ligacao.ts) */
  novaTv?: string | null;
  /** id do dispositivo → id do jogador */
  aliases: Record<string, string>;
  /** segredo do host (nunca sai): marcas falsas que não se distinguem das verdadeiras */
  segredo?: string;
  /** quem saiu a meio do jogo e ainda conta (src/core/saidas.ts) */
  ausentes?: Ausente[];
  /** o líder decidiu seguir sem eles (não voltam a pausar o jogo) */
  dispensados?: string[];
  /** o jogo está em pausa porque saiu alguém que faz falta */
  pausaSaida?: boolean;
  /**
   * o líder pausou o jogo (menu do botão parar): `em` = quando; `meu` = foi esta pausa que parou o relógio do jogo
   * (se o jogo já estava parado por conta própria, ao continuar fica como estava)
   */
  pausaLider?: { em: number; meu: boolean } | null;
  /** quem pode entrar (src/core/membros.ts): party fechada pelo líder, aparelhos à porta e expulsos */
  fechada?: boolean;
  barrados?: string[];
  expulsos?: string[];
  /** IA dos bots: a última chave em que cada bot jogou e quantas vezes (só no host) */
  iaBots?: Record<string, { k: string; n: number }>;
  /** modos (src/core/modos.ts): a roleta a girar e o torneio em curso */
  roleta?: Roleta | null;
  torneio?: Torneio | null;
  /** votação de jogos em curso (src/core/modos.ts) */
  votacao?: Votacao | null;
  /** quem entrar agora vai para a plateia (opção do líder, 17/12) */
  plateiaNovos?: boolean;
  /** placar da sala (17/12): cada jogo acabado dá pontos por lugar (1.º = nº de jogadores…); só vive nesta sala */
  placarSala?: Record<string, number>;
}

export type AcaoSala =
  /** Sem Juízo: junta uma foto (a lista limpa-se com `url: null`) */
  | { tipo: 'entrar'; id: string; nome: string; avatar: number; tag: string }
  | { tipo: 'ligados'; ids: string[] }
  /** opções de um jogo: 'definir' (50/50), 'definir_pensa'… (ver `definir` no registo) */
  | AcaoDefinir
  | { tipo: 'idioma'; id: string; idioma: Idioma }
  /** jogo: o `id` do registo ('5050' é o padrão) */
  | { tipo: 'comecar'; id: string; jogo?: string; tutorial?: boolean }
  /** "Jogar" no menu: espera que todos estejam prontos, depois a abertura (barra de 5 s + tutorial) e o jogo */
  | { tipo: 'jogar'; id: string; jogo: string; tutorial?: boolean }
  /** modos (src/core/modos.ts): roleta entre `jogos`; torneio de `n` jogos sorteados de `jogos`; o próximo jogo do torneio */
  | { tipo: 'aleatorio'; id: string; jogos: string[]; tutorial?: boolean }
  | { tipo: 'torneio'; id: string; jogos: string[]; n: number }
  | { tipo: 'torneio_prox'; id: string }
  /** votação: o líder abre com até 6 `jogos` (vazio = cancelar); cada pessoa vota; o líder pode fechar antes de todos votarem */
  | { tipo: 'votacao'; id: string; jogos: string[] }
  | { tipo: 'votar'; id: string; jogo: string }
  | { tipo: 'votacao_fechar'; id: string }
  | { tipo: 'preparar_cancelar'; id: string }
  | { tipo: 'forcar'; id: string }
  /** o líder escolhe quem passa a ser a TV (null = desistir) */
  | { tipo: 'tornar_tv'; id: string; alvo: string | null }
  /** o líder marca (ou desmarca) um jogador como plateia ou café com leite; só fora de jogo */
  | { tipo: 'marcar'; id: string; alvo: string; marca: 'plateia' | 'cafe'; valor: boolean }
  | { tipo: 'plateia_novos'; id: string; valor: boolean }
  /** a plateia desenha o seu boneco (não há volta a um dos 18); nunca durante votações */
  | { tipo: 'desenho'; id: string; tracos: Traco[] }
  | { tipo: 'outra_vez'; id: string }
  | { tipo: 'menu'; id: string }
  /** o líder salta o tutorial: o jogo começa já */
  | { tipo: 'saltar'; id: string }
  /** o líder mexe nos slides do tutorial (todos os ecrãs seguem): ir para o passo `passo`, pausar/continuar */
  | { tipo: 'tutorial_passo'; id: string; passo?: number; pausa?: boolean }
  | { tipo: 'lideranca'; id: string; para: string }
  | { tipo: 'pronto'; id: string; pronto: boolean }
  /** tecla do comando virtual da TV (só o líder); não muda o estado, a TV trata-a */
  | { tipo: 'comando'; id: string; tecla: Tecla }
  | { tipo: 'jogo'; acao: AcaoJogo }
  /** o líder cria um bot (id e tag gerados no telemóvel do líder, que guarda a tag) */
  | { tipo: 'bot_add'; id: string; bot: string; tag: string }
  | { tipo: 'bot_del'; id: string; bot: string }
  /** o líder liga/desliga a "IA jogável" de um bot */
  | { tipo: 'bot_ia'; id: string; bot: string; ia: boolean }
  /** os bots com IA ficaram parados: o líder manda-os tentar outra vez, já */
  | { tipo: 'bots_recarregar'; id: string }
  /** o líder age como um bot (só ações de jogo e "Pronto") */
  | { tipo: 'como'; id: string; bot: string; acao: AcaoSala }
  /** saídas a meio (src/core/saidas.ts), só o líder: seguir sem quem saiu, ou pôr um espectador no lugar dele */
  | { tipo: 'ausente_seguir'; id: string; alvo: string }
  | { tipo: 'ausente_trocar'; id: string; alvo: string; por: string }
  /** o líder acaba o jogo a meio e volta ao menu */
  | { tipo: 'acabar'; id: string }
  /** o líder pausa (true) ou continua (false) o jogo em curso */
  | { tipo: 'pausar'; id: string; pausa: boolean }
  /** quem pode entrar (src/core/membros.ts), só o líder: fechar/abrir a party e expulsar um jogador */
  | { tipo: 'fechar'; id: string; fechada: boolean }
  | { tipo: 'expulsar'; id: string; alvo: string }
  | { tipo: 'tick' };

export const PREFIXO_BOT = 'bot-';

/** nome "tv" (TV, Tv, t.v, "T V"…): quem entra assim numa party sem TV passa a ser a TV (17/12) */
export const ehNomeTv = (nome: string): boolean => nome.toLowerCase().replace(/[^a-z0-9]/g, '') === 'tv';

export function novaSala(codigo: string, idioma: Idioma): EstadoSala {
  const jogos = Object.fromEntries(LISTA.flatMap((j) => [[j.chaveDef, { ...(j.padrao as object) }], [j.chave, null]]));
  return { codigo, idioma, jogadores: [], vipId: null, ...(jogos as unknown as DefsJogos), aliases: {}, segredo: idAleatorio() };
}

export function ligados(s: EstadoSala): string[] {
  return s.jogadores.filter((j) => j.ligado).map((j) => j.id);
}

/**
 * Saiu da plateia: perde o desenho e (pessoas, não bots) volta ao ecrã de entrada para escolher boneco e nome.
 * Até lá fica com o primeiro boneco livre.
 */
function sairPlateia(s: EstadoSala, id: string): EstadoSala {
  const eu = s.jogadores.find((j) => j.id === id);
  if (!eu) return s;
  const ocupados = new Set(s.jogadores.filter((j) => j.id !== id).map((j) => j.avatar));
  const avatar = eu.avatar < N_AVATARES ? eu.avatar : (Array.from({ length: N_AVATARES }, (_, i) => i).find((i) => !ocupados.has(i)) ?? 0);
  return { ...s, jogadores: s.jogadores.map((j) => (j.id === id ? { ...j, avatar, desenho: undefined, ...(j.bot ? {} : { escolher: true }) } : j)) };
}

/** os ligados que jogam (sem a plateia) */
export function jogam(s: EstadoSala): string[] {
  return s.jogadores.filter((j) => j.ligado && !j.plateia).map((j) => j.id);
}

/** se o líder sair, a liderança passa ao membro ligado mais antigo (com `agora`, só depois da tolerância: um ecrã bloqueado não conta) */
function escolherVip(s: EstadoSala, agora?: number): EstadoSala {
  const atual = s.jogadores.find((j) => j.id === s.vipId);
  if (atual?.ligado && !atual.bot) return s;
  if (atual && !atual.bot && agora !== undefined && atual.desligadoEm !== null && agora - atual.desligadoEm < TOLERANCIA) return s;
  const prox = s.jogadores.find((j) => j.ligado && !j.bot);
  const vipId = prox ? prox.id : (atual?.id ?? null);
  return vipId === s.vipId ? s : { ...s, vipId };
}

/** um jogo novo começa sem ninguém "saído" */
const limparSaidas = (s: EstadoSala): EstadoSala =>
  s.dispensados?.length || s.ausentes?.length || s.pausaSaida || s.pausaLider ? { ...s, dispensados: [], ausentes: [], pausaSaida: false, pausaLider: null } : s;

/**
 * Quem saiu a meio (src/core/saidas.ts): atualiza a lista e, se alguém que faz falta saiu, pausa o jogo
 * até ele voltar ou o líder decidir. Devolve o mesmo objeto quando nada muda.
 */
function aplicarSaidas(s: EstadoSala, agora: number): EstadoSala {
  const aus = calcularAusentes(s, agora);
  let r = JSON.stringify(aus) === JSON.stringify(s.ausentes ?? []) ? s : { ...s, ausentes: aus };
  const j = jogoDe(r);
  if (j && aus.some((x) => x.importante)) {
    if (j.g.pausaRestante === null) r = { ...r, [j.chave]: { ...j.g, pausaRestante: Math.max(0, j.g.terminaEm - agora) } };
    if (!r.pausaSaida) r = { ...r, pausaSaida: true };
  } else if (r.pausaSaida) {
    r = { ...r, pausaSaida: false };
    // o jogo decide se continua (pode ter a sua própria pausa, ex.: menos de 3 ligados)
    if (j) r = passarAoJogo(r, { tipo: 'ligados', ids: ligados(r) }, agora);
  }
  return r;
}

function manda(s: EstadoSala, id: string): boolean {
  return id === ID_TV || id === s.vipId;
}

/** o estado da sala como mapa (para ler/escrever os campos de um jogo pela chave do registo) */
const campos = (s: EstadoSala) => s as unknown as Record<string, unknown>;
const com = (s: EstadoSala, chave: string, valor: unknown): EstadoSala => ({ ...s, [chave]: valor });
const opcoesDe = (s: EstadoSala, j: JogoQualquer) => campos(s)[j.chaveDef] ?? j.padrao;

/** passa a ação ao jogo em curso (pelo registo: as ações que ele aceita, as que só o líder manda) */
function passarAoJogo(s: EstadoSala, acao: AcaoJogo | { tipo: 'ligados'; ids: string[] } | { tipo: 'tick' }, agora: number): EstadoSala {
  const ativo = jogoEmCurso(s);
  if (!ativo) return s;
  const { j, g } = ativo;
  if (acao.tipo !== 'ligados' && acao.tipo !== 'tick' && !j.aceita(acao)) return s;
  if ('id' in acao && j.soLider?.includes(acao.tipo) && !manda(s, acao.id)) return s;
  if ('id' in acao && j.soTvManda?.includes(acao.tipo) && acao.id !== ID_TV) return s;
  const novo = j.reduz(g, acao, agora);
  // pausa do líder: nada (ex.: alguém voltar a ligar-se) põe o relógio a andar até ele carregar em "Continuar"
  if (s.pausaLider && novo.fase !== 'fim' && novo.pausaRestante === null) {
    return { ...com(s, j.chave, { ...novo, pausaRestante: Math.max(0, novo.terminaEm - agora) }), pausaLider: { ...s.pausaLider, meu: true } };
  }
  return com(s, j.chave, novo);
}

/**
 * Pausa do líder (menu do botão parar no telemóvel): para o relógio do jogo em curso; "Continuar" retoma-o com o tempo
 * que faltava. Fases sem relógio continuam sem relógio. Com uma pausa por saída ativa, essa decide o resto.
 */
function pausarLider(s: EstadoSala, pausa: boolean, agora: number): EstadoSala {
  const ativo = jogoEmCurso(s);
  if (!ativo || ativo.g.fase === 'fim' || s.tutorial) return s.pausaLider && !pausa ? { ...s, pausaLider: null } : s;
  const { j, g } = ativo;
  if (pausa) {
    if (s.pausaLider) return s;
    const meu = g.pausaRestante === null;
    const r: EstadoSala = { ...s, pausaLider: { em: agora, meu } };
    return meu ? com(r, j.chave, { ...g, pausaRestante: Math.max(0, g.terminaEm - agora) }) : r;
  }
  if (!s.pausaLider) return s;
  const { em, meu } = s.pausaLider;
  let r: EstadoSala = { ...s, pausaLider: null };
  if (!meu || r.pausaSaida || g.pausaRestante === null) return r;
  // relógio parado antes da pausa (fase sem relógio): fica como estava
  const terminaEm = g.terminaEm > em ? agora + g.pausaRestante : g.terminaEm;
  r = com(r, j.chave, { ...g, terminaEm, pausaRestante: null });
  // o jogo vê se pode mesmo continuar (ex.: menos de 3 ligados volta a pausar)
  return passarAoJogo(r, { tipo: 'ligados', ids: ligados(r) }, agora);
}

/** por tick, cada bot com IA joga com esta probabilidade (tick = 250 ms → ~2 s de "pensar") */
export const P_BOT = 0.12;
/** jogadas por chave (src/core/ia.ts) */
const MAX_POR_CHAVE = 1;

/** "IA jogável": cada bot com a IA ligada experimenta jogadas ao acaso; fica a primeira que o jogo aceita */
function jogarBots(s: EstadoSala, agora: number, ja = false): EstadoSala {
  if (s.tutorial || s.pausaSaida || s.pausaLider) return s;
  for (const b of s.jogadores) {
    const ativo = jogoEmCurso(s);
    if (!ativo?.j.bot || ativo.g.fase === 'fim') return s;
    if (!b.bot || !b.ia || !(ativo.g.participantes.includes(b.id) || ativo.g.audiencia.includes(b.id))) continue;
    const r = sorteDe(hashTexto(b.id) ^ agora);
    if (r() >= P_BOT && !ja) continue;
    const { g } = ativo;
    const ia = ativo.j.bot;
    const k = ia.chave?.(g, b.id) ?? `${g.fase}:${g.terminaEm}`;
    const reg = s.iaBots?.[b.id];
    const n = reg?.k === k ? reg.n : 0;
    if (n >= MAX_POR_CHAVE) continue;
    for (const c of baralharR(ia.jogadas(g, b.id, r) as object[], r)) {
      const novo = passarAoJogo(s, { ...c, id: b.id } as AcaoJogo, agora);
      if (jogoEmCurso(novo)?.g === g) continue;
      s = { ...novo, iaBots: { ...s.iaBots, [b.id]: { k, n: n + 1 } } };
      break;
    }
  }
  return s;
}

/** o jogo em curso (qualquer um) */
export function jogoAtivo(s: EstadoSala | VistaSala): JogoComum | null {
  return jogoEmCurso(s)?.g ?? null;
}

/** chega gente para `j` (`n` = os que jogam)? Jogos de votação (18/12): a plateia conta para o mínimo, mas há de haver `minJogam` a jogar mesmo */
const chegaGente = (s: EstadoSala, j: JogoQualquer, n: number): boolean =>
  j.minJogam !== undefined ? n >= j.minJogam && ligados(s).length >= j.min : n >= j.min;

/** começa `j` com os ligados (respeitando os mínimos/máximos e "só com TV" do registo) */
function comecar(s: EstadoSala, j: JogoQualquer, agora: number, usadas: string[]): EstadoSala {
  const ids = jogam(s);
  const n = ids.length;
  if ((j.soTv && s.semTv) || !chegaGente(s, j, n) || (j.max !== undefined && n > j.max)) return s;
  const g = j.novo(ids, opcoesDe(s, j), agora, usadas, s.idioma, s.jogadores.filter((x) => x.cafe && ids.includes(x.id)).map((x) => x.id));
  // a plateia vota em todos os jogos: entra na audiência, ao lado dos que passaram do máximo
  const plateia = ligados(s).filter((id) => !ids.includes(id));
  if (!plateia.length) return com(s, j.chave, g);
  // o jogo passa a saber que a plateia está ligada (senão as votações esperavam por ela como se tivesse saído)
  return passarAoJogo(com(s, j.chave, { ...g, audiencia: [...g.audiencia, ...plateia] }), { tipo: 'ligados', ids: ligados(s) }, agora);
}

/** começa o jogo pedido (desconhecido = o 50/50) */
function comecarJogo(s: EstadoSala, jogo: string | undefined, agora: number): EstadoSala {
  return comecar(s, jogoPorId(jogo) ?? jogoPorId('5050')!, agora, []);
}

export function podeComecar(s: EstadoSala): boolean {
  // o mínimo de cada jogo vê-se ao começar (o Ragerob joga-se a 2)
  return ligados(s).length >= Math.min(MIN_LIGADOS, ...LISTA.map((j) => j.min));
}

/** todos os humanos ligados carregaram em "Pronto" (os bots contam como prontos) */
export function todosProntos(s: Pick<EstadoSala, 'jogadores'>): boolean {
  // a plateia não entra no "Pronto" (18/12)
  const h = s.jogadores.filter((j) => j.ligado && !j.bot && !j.plateia);
  return h.length > 0 && h.every((j) => j.pronto);
}

/** o jogo `id` pode começar agora (existe, não precisa de TV sem TV, há gente que chegue) */
function podeJogar(s: EstadoSala, id: string): boolean {
  const j = jogoPorId(id);
  return !!j && !(j.soTv && s.semTv) && podeComecar(s);
}

/** abre o jogo: barra de 5 s em todos os ecrãs; o tutorial vem depois, se pedido */
const abrir = (s: EstadoSala, jogo: string, ver: boolean, agora: number): EstadoSala => ({
  ...s,
  preparar: null,
  tutorial: { jogo, ate: agora + T_CARREGAR, fase: 'carregar', ver },
});

/** "Jogar": todos prontos → abre; senão espera por eles */
const jogarJa = (s: EstadoSala, jogo: string, ver: boolean, agora: number): EstadoSala =>
  todosProntos(s) ? abrir({ ...s, roleta: null }, jogo, ver, agora) : { ...s, roleta: null, preparar: { jogo, tutorial: ver } };

/** o jogo dá agora (existe, TV, nº de ligados entre o mínimo e o máximo): os modos só sorteiam destes */
function daAgora(s: EstadoSala, id: string): boolean {
  const j = jogoPorId(id);
  const n = jogam(s).length;
  return !!j && podeJogar(s, id) && chegaGente(s, j, n) && (j.max === undefined || n <= j.max);
}

/** gira a roleta entre os `jogos` que dão (do torneio: os ainda não jogados); null = nenhum dá */
function girar(s: EstadoSala, jogos: string[], tutorial: boolean, agora: number): EstadoSala | null {
  const opcoes = [...new Set(jogos)].filter((id) => daAgora(s, id) && !s.torneio?.feitos.includes(id));
  const jogo = sortear(opcoes, sorteDe(hashTexto(s.codigo) ^ agora));
  return jogo ? { ...s, preparar: null, roleta: { jogo, opcoes, ate: agora + T_ROLETA, tutorial } } : null;
}

/** fim de um jogo do torneio: pontos por lugar, o jogo sai e segue o placar (ou o pódio) */
function fecharJogoTorneio(s: EstadoSala, contar = true): EstadoSala {
  const ativo = jogoEmCurso(s);
  if (!ativo || !s.torneio) return s;
  // jogo acabado a meio (botão parar): conta como jogado, sem pontos para ninguém
  const ganhos = contar ? ganhosDoJogo(s) : {};
  const torneio = registarJogo(s.torneio, ativo.j.id, ganhos);
  return limparSaidas({ ...s, [ativo.j.chave]: null, torneio, placarSala: somarPontos(s.placarSala ?? {}, ganhos) });
}

/** pontos por lugar do jogo em curso (1.º = nº de participantes…) */
function ganhosDoJogo(s: EstadoSala): Record<string, number> {
  const ativo = jogoEmCurso(s);
  if (!ativo) return {};
  const { j, g } = ativo;
  const pontos = (j.resultado as ((x: JogoComum) => Record<string, number>) | undefined)?.(g) ?? (g as JogoComum & { pontos?: Record<string, number> }).pontos ?? {};
  return pontosPorLugar(g.participantes, pontos);
}

/** fora do torneio: o jogo acabado soma ao placar da sala */
const somarSala = (s: EstadoSala): EstadoSala => (jogoAtivo(s)?.fase === 'fim' ? { ...s, placarSala: somarPontos(s.placarSala ?? {}, ganhosDoJogo(s)) } : s);

/** votação: os humanos ligados que votam (os bots não votam) */
const votantes = (s: EstadoSala) => s.jogadores.filter((j) => j.ligado && !j.bot).map((j) => j.id);

/** fecha a votação: o mais votado (empate → sorteio) */
function fecharVotacao(s: EstadoSala, agora: number): EstadoSala {
  const v = s.votacao;
  if (!v || v.jogo) return s;
  const jogo = vencedorVotacao(v, sorteDe(hashTexto(s.codigo) ^ agora));
  return jogo ? { ...s, votacao: { ...v, jogo } } : s;
}

/**
 * Este jogador passa a ser a TV (pedido de 20/11): sai da party (deixa de jogar), a liderança passa se era ele,
 * e a party passa a ter TV. O anfitrião aplica isto à cópia que manda ao aparelho da TV (src/core/ligacao.ts).
 */
export function virarTv(s: EstadoSala, alvo: string, agora?: number): EstadoSala {
  const aliases = Object.fromEntries(Object.entries(s.aliases).filter(([k, v]) => k !== alvo && v !== alvo));
  return escolherVip({ ...s, semTv: false, novaTv: null, preparar: null, jogadores: s.jogadores.filter((j) => j.id !== alvo), aliases }, agora);
}

/**
 * Um telemóvel assume a party sem TV (a TV calou-se: src/core/passagem.ts). Um jogo que precisa de TV não continua:
 * volta ao menu.
 */
export function assumirSemTv(s: EstadoSala, agora: number): EstadoSala {
  const r: EstadoSala = { ...s, semTv: true, novaTv: null };
  return jogoEmCurso(r)?.j.soTv || (r.tutorial && jogoPorId(r.tutorial.jogo)?.soTv) ? reduzSala({ ...r, tutorial: null }, { tipo: 'acabar', id: ID_TV }, agora) : r;
}

/** sem as fotos da galeria do Sem Juízo: cópias ao herdeiro (limite do canal); quem assume mostra o emoji no lugar delas */
export const semFotos = (s: EstadoSala): EstadoSala => ({ ...s, ...(s.semjuizo ? { semjuizo: { ...s.semjuizo, fotos: {} } } : {}) });

const igual = (x: string, y: string) => x.trim().toLowerCase() === y.trim().toLowerCase();

/** troca ids de dispositivo pelo id do jogador (quem voltou pelo nome noutro telemóvel) */
function traduzir(s: EstadoSala, a: AcaoSala): AcaoSala {
  const r = (id: string) => s.aliases[id] ?? id;
  if (a.tipo === 'ligados') return { ...a, ids: [...new Set(a.ids.map(r))] };
  if (a.tipo === 'jogo') return { ...a, acao: { ...a.acao, id: r(a.acao.id) } };
  if (a.tipo === 'tick') return a;
  if (a.tipo === 'como') return { ...a, id: r(a.id) };
  return { ...a, id: r(a.id) };
}

export function reduzSala(s: EstadoSala, acao: AcaoSala, agora: number): EstadoSala {
  // texto livre dos jogadores passa pelo filtro de palavrões (src/core/filtro.ts) no host
  const a = acao.tipo === 'tick' || acao.tipo === 'ligados' ? acao : filtrarTextos(acao);
  return aplicarSaidas(reduzBase(s, a, agora), agora);
}

/** quem fez a ação (depois dos aliases); null = o próprio host (tick, presença) */
const autor = (a: AcaoSala): string | null => (a.tipo === 'jogo' ? a.acao.id : 'id' in a ? a.id : null);

function reduzBase(s: EstadoSala, acao: AcaoSala, agora: number): EstadoSala {
  const a = traduzir(s, acao);
  // um expulso já não faz nada aqui (o host também deixa de abrir as ações dele: ProtocoloHost.barrar)
  const quem = autor(a);
  if (quem !== null && a.tipo !== 'entrar' && (expulso(s, quem) || expulso(s, autor(acao) ?? ''))) return s;
  switch (a.tipo) {
    case 'entrar': {
      let nome = a.nome.trim().slice(0, MAX_NOME) || '?';
      let avatar = Math.abs(Math.floor(a.avatar)) % N_AVATARES;
      const mesmoNome = s.jogadores.find((j) => j.id !== a.id && igual(j.nome, nome));
      // voltar pelo nome só para quem estava desligado, e nunca para o lugar de um expulso
      const voltaPeloNome = !!mesmoNome && !mesmoNome.ligado && !mesmoNome.bot && !expulso(s, mesmoNome.id) && !s.jogadores.some((j) => j.id === a.id);
      // party fechada / expulso (src/core/membros.ts): `acao.id` é o aparelho, `a.id` o jogador
      const aparelho = (acao as typeof a).id;
      const entrada = porta(s, aparelho, a.id, voltaPeloNome);
      if (entrada === 'expulso') return s;
      if (entrada === 'fechada') return barrar(s, aparelho);
      if (mesmoNome && voltaPeloNome) {
        // voltou pelo nome noutro dispositivo: passa a ser essa pessoa
        const r: EstadoSala = { ...s, aliases: { ...s.aliases, [a.id]: mesmoNome.id } };
        return reduzSala(r, { ...a, nome: mesmoNome.nome, avatar: mesmoNome.avatar }, agora);
      }
      if (mesmoNome) {
        let h = 0;
        for (const c of a.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        const n = String(2 + (h % 98));
        nome = nome.slice(0, MAX_NOME - n.length - 1) + ' ' + n;
      }
      // cada boneco só uma vez por party: se já está escolhido, fica o primeiro livre
      // (a plateia nova pode repetir bonecos: o nome é que não se repete)
      const novaPlateia = !!s.plateiaNovos && !s.jogadores.some((j) => j.id === a.id);
      const existe = s.jogadores.find((j) => j.id === a.id);
      // desenho da plateia: fica enquanto for plateia (voltar a entrar não o tira)
      const manterDesenho = !!existe?.desenho && !!existe.plateia;
      const ocupados = new Set(s.jogadores.filter((j) => j.id !== a.id && j.avatar < N_AVATARES).map((j) => j.avatar));
      if (manterDesenho) avatar = existe!.avatar;
      else if (!novaPlateia && ocupados.has(avatar) && ocupados.size < N_AVATARES) {
        avatar = Array.from({ length: N_AVATARES }, (_, i) => i).find((i) => !ocupados.has(i))!;
      }
      let r: EstadoSala;
      if (existe) {
        r = {
          ...s,
          jogadores: s.jogadores.map((j) =>
            j.id === a.id ? { ...j, nome, avatar, tag: a.tag, ligado: true, desligadoEm: null, escolher: undefined, ...(manterDesenho ? {} : { desenho: undefined }) } : j,
          ),
        };
      } else {
        const novo: Jogador = { id: a.id, nome, avatar, tag: a.tag, ligado: true, desligadoEm: null, pronto: false, ...(novaPlateia ? { plateia: true } : {}) };
        r = { ...s, jogadores: [...s.jogadores, novo] };
        // entrou a meio: vota como audiência
        const ativo = jogoEmCurso(r);
        if (ativo && ativo.g.fase !== 'fim') r = com(r, ativo.j.chave, { ...ativo.g, audiencia: [...ativo.g.audiencia, a.id] });
      }
      r = escolherVip(r, agora);
      // chamou-se "tv" e a party não tem TV: este aparelho passa a ser a TV (como se o líder o tivesse escolhido)
      if (!existe && r.semTv && ehNomeTv(nome) && !jogoAtivo(r) && !r.tutorial && !r.novaTv) r = { ...r, novaTv: a.id, preparar: null };
      return passarAoJogo(r, { tipo: 'ligados', ids: ligados(r) }, agora);
    }
    case 'ligados': {
      const r = escolherVip(
        {
        ...s,
        jogadores: s.jogadores.map((j) => {
          // um expulso pode continuar no canal (a ver o aviso), mas para a party está desligado
          const on = !!j.bot || (a.ids.includes(j.id) && !expulso(s, j.id));
          if (on === j.ligado) return j;
          return { ...j, ligado: on, desligadoEm: on ? null : agora };
        }),
        },
        agora,
      );
      return passarAoJogo(r, { tipo: 'ligados', ids: ligados(r) }, agora);
    }
    case 'idioma':
      if (!manda(s, a.id) || jogoAtivo(s)) return s;
      return { ...s, idioma: a.idioma };
    case 'comecar':
      if (!manda(s, a.id) || jogoAtivo(s) || s.tutorial || !podeComecar(s)) return s;
      if (a.tutorial) return { ...s, tutorial: { jogo: a.jogo ?? '5050', ate: agora + duracaoTutorial(a.jogo ?? '5050') } };
      return limparSaidas(comecarJogo(s, a.jogo, agora));
    case 'jogar':
      if (!manda(s, a.id) || jogoAtivo(s) || s.tutorial || s.novaTv || s.roleta || s.torneio || !podeJogar(s, a.jogo)) return s;
      // "Jogar" (ou "Mostrar tutorial") no resultado da votação também fecha a votação
      s = s.votacao ? { ...s, votacao: null } : s;
      return todosProntos(s) ? abrir(s, a.jogo, !!a.tutorial, agora) : { ...s, preparar: { jogo: a.jogo, tutorial: !!a.tutorial } };
    case 'votacao': {
      if (!manda(s, a.id)) return s;
      if (!a.jogos.length) return s.votacao ? { ...s, votacao: null } : s;
      if (jogoAtivo(s) || s.tutorial || s.novaTv || s.roleta || s.torneio || s.preparar) return s;
      const opcoes = [...new Set(a.jogos)].filter((id) => daAgora(s, id)).slice(0, MAX_VOTACAO);
      return opcoes.length ? { ...s, votacao: { opcoes, votos: {} } } : s;
    }
    case 'votar': {
      const v = s.votacao;
      if (!v || v.jogo || !v.opcoes.includes(a.jogo) || !votantes(s).includes(a.id)) return s;
      const r = { ...s, votacao: { ...v, votos: { ...v.votos, [a.id]: a.jogo } } };
      // todos votaram: fecha logo
      return votantes(r).every((id) => r.votacao.votos[id]) ? fecharVotacao(r, agora) : r;
    }
    case 'votacao_fechar':
      return manda(s, a.id) ? fecharVotacao(s, agora) : s;
    case 'aleatorio':
      if (!manda(s, a.id) || jogoAtivo(s) || s.tutorial || s.novaTv || s.roleta || s.torneio) return s;
      return girar(s, a.jogos, !!a.tutorial, agora) ?? s;
    case 'torneio': {
      if (!manda(s, a.id) || jogoAtivo(s) || s.tutorial || s.novaTv || s.roleta || s.torneio || !(N_TORNEIO as readonly number[]).includes(a.n)) return s;
      const jogos = [...new Set(a.jogos)].filter((id) => daAgora(s, id));
      if (!jogos.length) return s;
      const torneio: Torneio = { total: Math.min(a.n, jogos.length), jogos, feitos: [], placar: Object.fromEntries(ligados(s).map((id) => [id, 0])), ultimo: {}, fase: 'jogo' };
      return girar({ ...s, torneio }, jogos, false, agora) ?? s;
    }
    case 'torneio_prox': {
      if (!manda(s, a.id) || s.torneio?.fase !== 'placar' || jogoAtivo(s) || s.tutorial || s.roleta) return s;
      const r = { ...s, torneio: { ...s.torneio, fase: 'jogo' as const } };
      // nenhum dos que faltam dá (mudou o nº de jogadores): acaba com o pódio
      return girar(r, r.torneio.jogos, false, agora) ?? { ...s, torneio: { ...s.torneio, fase: 'fim' } };
    }
    case 'preparar_cancelar':
      // no torneio, cancelar o "Preparar" volta ao placar (o torneio continua)
      if (manda(s, a.id) && s.preparar && s.torneio?.fase === 'jogo' && s.torneio.feitos.length) return { ...s, preparar: null, torneio: { ...s.torneio, fase: 'placar' } };
      return manda(s, a.id) && s.preparar ? { ...s, preparar: null, torneio: s.torneio?.feitos.length ? s.torneio : null } : s;
    case 'forcar':
      if (!manda(s, a.id) || !s.preparar || !podeJogar(s, s.preparar.jogo)) return s;
      return abrir(s, s.preparar.jogo, s.preparar.tutorial, agora);
    case 'tornar_tv': {
      if (!manda(s, a.id)) return s;
      if (a.alvo === null) return s.novaTv ? { ...s, novaTv: null } : s;
      const alvo = s.jogadores.find((j) => j.id === a.alvo);
      if (jogoAtivo(s) || s.tutorial || s.novaTv || !alvo?.ligado || alvo.bot) return s;
      // (17/12) o líder pode ser TV mesmo sozinho: o próximo a entrar fica líder
      return { ...s, novaTv: alvo.id, preparar: null };
    }
    case 'marcar': {
      const alvo = s.jogadores.find((j) => j.id === a.alvo);
      if (!manda(s, a.id) || !alvo || jogoAtivo(s) || s.tutorial) return s;
      if (alvo[a.marca] === a.valor || (!alvo[a.marca] && !a.valor)) return s;
      // entrar na plateia: já não escolhe boneco (vai desenhar, src/ui/desenharPlateia.tsx)
      const r = { ...s, jogadores: s.jogadores.map((j) => (j.id === a.alvo ? { ...j, [a.marca]: a.valor || undefined, ...(a.marca === 'plateia' && a.valor ? { escolher: undefined } : {}) } : j)) };
      // saiu da plateia: escolhe boneco e nome de novo, como quem entra
      return a.marca === 'plateia' && !a.valor ? sairPlateia(r, a.alvo) : r;
    }
    case 'plateia_novos':
      return manda(s, a.id) && !!s.plateiaNovos !== a.valor ? { ...s, plateiaNovos: a.valor } : s;
    case 'desenho': {
      const eu = s.jogadores.find((j) => j.id === a.id);
      if (!eu?.plateia || emVotacao(s)) return s;
      const tracos = limparTracos(a.tracos, MAX_DESENHO);
      if (!tracos.length) return s;
      // número próprio a partir de N_AVATARES (o desenho não ocupa nenhum dos 18)
      const usados = new Set(s.jogadores.map((j) => j.avatar));
      const avatar = eu.desenho ? eu.avatar : Array.from({ length: usados.size + 1 }, (_, i) => N_AVATARES + i).find((n) => !usados.has(n))!;
      return { ...s, jogadores: s.jogadores.map((j) => (j.id === a.id ? { ...j, desenho: tracos, avatar } : j)) };
    }
    case 'outra_vez': {
      const j = jogoAtivo(s);
      if (!manda(s, a.id) || j?.fase !== 'fim') return s;
      // no torneio, o botão do fim do jogo segue para o placar do torneio (texto trocado: src/ui/modos.tsx)
      if (s.torneio) return fecharJogoTorneio(s);
      if (!podeComecar(s)) return s;
      s = limparSaidas(somarSala(s));
      return comecar(s, jogoEmCurso(s)!.j, agora, j.usadas);
    }
    case 'menu':
    case 'acabar': {
      const j = jogoAtivo(s);
      // "menu" só no fim; "acabar" é a saída do líder a qualquer momento (ex.: saiu alguém de quem o jogo depende)
      if (!manda(s, a.id) || (a.tipo === 'menu' && j && j.fase !== 'fim')) return s;
      const semJogo = Object.fromEntries(LISTA.map((x) => [x.chave, null]));
      // torneio a meio: parar fecha só o jogo em curso (segue o placar); "Sair do torneio" mostra o pódio final
      if (s.torneio && s.torneio.fase !== 'fim') {
        const r = j ? fecharJogoTorneio(s, j.fase === 'fim') : s;
        const tn = r.torneio!;
        const fase = a.tipo === 'menu' || !j ? 'fim' : tn.fase;
        if (tn.feitos.length) return limparSaidas({ ...r, ...semJogo, preparar: null, roleta: null, torneio: { ...tn, fase } });
      }
      // sair para o menu (do pódio, ou sem nenhum jogo feito) acaba o torneio
      return limparSaidas({ ...somarSala(s), ...semJogo, preparar: null, roleta: null, torneio: null, votacao: null, jogadores: s.jogadores.map((j) => ({ ...j, pronto: false })) });
    }
    case 'pausar':
      return manda(s, a.id) ? pausarLider(s, !!a.pausa, agora) : s;
    case 'fechar':
      return manda(s, a.id) ? fecharParty(s, !!a.fechada) : s;
    case 'expulsar': {
      if (!manda(s, a.id) || a.alvo === a.id) return s;
      const r = expulsar(s, a.alvo, agora);
      // o jogo sabe já quem ficou (ex.: menos de 3 ligados pausa)
      return r !== s && jogoAtivo(r) ? passarAoJogo(r, { tipo: 'ligados', ids: ligados(r) }, agora) : r;
    }
    case 'ausente_seguir':
      if (!manda(s, a.id) || !(s.ausentes ?? []).some((x) => x.id === a.alvo && x.podeSeguir)) return s;
      return seguirSem(s, a.alvo, agora);
    case 'ausente_trocar':
      if (!manda(s, a.id) || !(s.ausentes ?? []).some((x) => x.id === a.alvo)) return s;
      return trocarJogador(s, a.alvo, a.por);
    case 'saltar':
      if (!manda(s, a.id) || !s.tutorial) return s;
      // durante a barra, "saltar" tira só o tutorial (a barra pré-carrega o jogo)
      if (s.tutorial.fase === 'carregar') return s.tutorial.ver ? { ...s, tutorial: { ...s.tutorial, ver: false } } : s;
      return reduzSala({ ...s, tutorial: { ...s.tutorial, ate: agora, pausa: undefined } }, { tipo: 'tick' }, agora);
    case 'tutorial_passo': {
      const tu = s.tutorial;
      const n = tu ? PASSOS_TUTORIAL[tu.jogo] : 0;
      if (!manda(s, a.id) || !tu || tu.fase === 'carregar' || !n) return s;
      let falta = tu.pausa ?? Math.max(0, tu.ate - agora);
      if (a.passo != null) falta = (n - Math.max(0, Math.min(n - 1, a.passo))) * T_PASSO;
      const pausar = a.pausa ?? tu.pausa != null;
      return { ...s, tutorial: pausar ? { ...tu, pausa: falta } : { jogo: tu.jogo, fase: tu.fase, ate: agora + falta } };
    }
    case 'comando':
      return s;
    case 'pronto': {
      const r = { ...s, jogadores: s.jogadores.map((j) => (j.id === a.id ? { ...j, pronto: a.pronto } : j)) };
      // à espera de "Jogar": o último a ficar pronto abre o jogo
      return r.preparar && todosProntos(r) && podeJogar(r, r.preparar.jogo) ? abrir(r, r.preparar.jogo, r.preparar.tutorial, agora) : r;
    }
    case 'lideranca': {
      const alvo = s.jogadores.find((j) => j.id === a.para);
      if (!manda(s, a.id) || !alvo?.ligado || alvo.bot) return s;
      return { ...s, vipId: alvo.id };
    }
    case 'jogo':
      return passarAoJogo(s, a.acao, agora);
    case 'bot_add': {
      if (!manda(s, a.id) || jogoAtivo(s) || !a.bot.startsWith(PREFIXO_BOT) || s.jogadores.some((j) => j.id === a.bot)) return s;
      const nomes = new Set(s.jogadores.map((j) => j.nome.toLowerCase()));
      let n = 1;
      while (nomes.has('bot ' + n)) n++;
      const ocupados = new Set(s.jogadores.map((j) => j.avatar));
      const avatar = Array.from({ length: N_AVATARES }, (_, i) => i).find((i) => !ocupados.has(i)) ?? 0;
      const novo: Jogador = { id: a.bot, nome: 'Bot ' + n, avatar, tag: a.tag, ligado: true, desligadoEm: null, pronto: false, bot: true, ia: true };
      return { ...s, jogadores: [...s.jogadores, novo] };
    }
    case 'bot_del':
      if (!manda(s, a.id) || jogoAtivo(s) || !s.jogadores.some((j) => j.id === a.bot && j.bot)) return s;
      return { ...s, jogadores: s.jogadores.filter((j) => j.id !== a.bot) };
    case 'bot_ia': {
      if (!manda(s, a.id) || !s.jogadores.some((j) => j.id === a.bot && j.bot)) return s;
      return { ...s, jogadores: s.jogadores.map((j) => (j.id === a.bot ? { ...j, ia: !!a.ia } : j)) };
    }
    case 'bots_recarregar':
      return manda(s, a.id) ? jogarBots({ ...s, iaBots: {} }, agora, true) : s;
    case 'como': {
      const bot = s.jogadores.find((j) => j.id === a.bot && j.bot);
      // com a IA ligada, o bot joga sozinho: o líder já não joga por ele
      if (!manda(s, a.id) || !bot || bot.ia) return s;
      if (a.acao.tipo === 'jogo') return passarAoJogo(s, { ...a.acao.acao, id: bot.id }, agora);
      if (a.acao.tipo === 'pronto') return reduzSala(s, { ...a.acao, id: bot.id }, agora);
      return s;
    }
    case 'tick': {
      const j = jogoAtivo(s);
      const emJogo = new Set(j ? [...j.participantes, ...j.audiencia] : []);
      const ficam = s.jogadores.filter(
        (j) => j.ligado || j.desligadoEm === null || agora - j.desligadoEm < TEMPO_DESLIGADO || emJogo.has(j.id),
      );
      const r = escolherVip(ficam.length === s.jogadores.length ? s : { ...s, jogadores: ficam }, agora);
      // a roleta parou: o jogo sorteado (ou outro, se este deixou de dar) segue para o "Preparar"
      if (r.roleta && agora >= r.roleta.ate) {
        const { jogo, opcoes, tutorial } = r.roleta;
        if (daAgora(r, jogo)) return jogarJa(r, jogo, tutorial, agora);
        const outra = girar({ ...r, roleta: null }, opcoes, tutorial, agora);
        if (outra) return outra;
        return { ...r, roleta: null, torneio: r.torneio?.feitos.length ? { ...r.torneio, fase: 'fim' } : null };
      }
      // quem não estava pronto saiu: os que ficaram já estão todos prontos
      if (r.preparar && !r.tutorial && todosProntos(r) && podeJogar(r, r.preparar.jogo)) return abrir(r, r.preparar.jogo, r.preparar.tutorial, agora);
      if (r.tutorial && r.tutorial.pausa == null && agora >= r.tutorial.ate) {
        const jogo = r.tutorial.jogo;
        // fim da barra: segue o tutorial, se pedido
        if (r.tutorial.fase === 'carregar' && r.tutorial.ver) return { ...r, tutorial: { jogo, ate: agora + duracaoTutorial(jogo), fase: 'tutorial' } };
        const sem = { ...r, tutorial: null };
        if (!podeComecar(sem)) return sem;
        return limparSaidas(comecarJogo(sem, jogo, agora));
      }
      return jogarBots(passarAoJogo(r, { tipo: 'tick' }, agora), agora);
    }
    default: {
      // opções de um jogo (`definir` no registo): só o líder, e só fora do jogo
      const j = LISTA.find((x) => x.definir === a.tipo);
      if (!j || !('def' in a) || !manda(s, a.id) || jogoAtivo(s)) return s;
      return com(s, j.chaveDef, { ...(opcoesDe(s, j) as object), ...a.def });
    }
  }
}

/** o que a TV publica no canal; os campos de cada jogo (opções e vista) vêm do registo */
export interface VistaSala extends VistasJogos {
  codigo: string;
  idioma: Idioma;
  jogadores: Omit<Jogador, 'tag'>[];
  vipId: string | null;
  semTv: boolean;
  tutorial: Abertura | null;
  /** à espera de que todos estejam prontos para este jogo */
  preparar?: { jogo: string; tutorial: boolean } | null;
  /** a TV está a passar para o aparelho deste jogador */
  novaTv?: string | null;
  roleta?: Roleta | null;
  torneio?: Torneio | null;
  votacao?: Votacao | null;
  placarSala?: Record<string, number>;
  plateiaNovos?: boolean;
  aliases: Record<string, string>;
  /** saídas a meio: quem saiu, quem pode entrar no lugar (espectadores) e se o jogo está à espera */
  ausentes?: Ausente[];
  espectadores?: string[];
  pausaSaida?: boolean;
  /** o líder pausou o jogo */
  pausaLider?: boolean;
  /** quem pode entrar (src/core/membros.ts): o telemóvel barrado ou expulso mostra o aviso */
  fechada?: boolean;
  barrados?: string[];
  expulsos?: string[];
}

/**
 * Contexto das marcas de "és tu": muda a cada fase/ronda/item, por isso uma marca não liga o jogador
 * a outra fase. O host calcula-o do estado e o telemóvel da vista (os campos são os mesmos).
 */
export function contextoMarca(s: Pick<EstadoSala, 'codigo'>): string {
  const ativo = jogoEmCurso(s);
  if (!ativo) return `${s.codigo}:lobby`;
  const g = ativo.g as JogoComum & { ronda?: number; atual?: number };
  return `${s.codigo}:${ativo.j.id}:${g.fase}:${g.ronda ?? ''}:${g.atual ?? ''}`;
}

/** a marca que este telemóvel procura na vista (com a sua tag secreta) */
export const minhaMarca = (v: VistaSala, tag: string): string => (tag ? marca(tag, contextoMarca(v)) : '');

export function vistaSala(s: EstadoSala): VistaSala {
  const ctx = contextoMarca(s);
  const segredo = s.segredo ?? s.codigo;
  const porId = new Map(s.jogadores.map((j) => [j.id, j.tag]));
  // a tag nunca sai: só a marca dela neste contexto; ids sem tag (ex.: '#verdadeiro') levam uma marca falsa
  const tags = { get: (id: string) => marca(porId.get(id) || segredo + '|' + id, ctx) };
  // os desenhos da plateia ficam à mão do Boneco18 (TV e telemóvel sem TV)
  registarDesenhos(s.jogadores);
  return {
    codigo: s.codigo,
    idioma: s.idioma,
    jogadores: s.jogadores.map(({ id, nome, avatar, ligado, desligadoEm, pronto, bot, ia, plateia, cafe, desenho, escolher }) => ({ id, nome, avatar, ligado, desligadoEm, pronto, ...(bot ? { bot, ia: !!ia } : {}), ...(plateia ? { plateia } : {}), ...(cafe ? { cafe } : {}), ...(desenho ? { desenho } : {}), ...(escolher ? { escolher } : {}) })),
    vipId: s.vipId,
    // cada jogo: as opções e a sua vista pública (null = não está a ser jogado)
    ...(Object.fromEntries(
      LISTA.flatMap((j) => {
        const g = campos(s)[j.chave] as JogoComum | null | undefined;
        return [
          [j.chaveDef, opcoesDe(s, j)],
          [j.chave, g ? j.vista(g, (id) => tags.get(id)) : null],
        ];
      }),
    ) as VistasJogos),
    semTv: !!s.semTv,
    tutorial: s.tutorial ?? null,
    preparar: s.preparar ?? null,
    novaTv: s.novaTv ?? null,
    roleta: s.roleta ?? null,
    torneio: s.torneio ?? null,
    votacao: s.votacao ?? null,
    placarSala: s.placarSala ?? {},
    plateiaNovos: !!s.plateiaNovos,
    aliases: s.aliases,
    ausentes: s.ausentes ?? [],
    espectadores: espectadores(s),
    pausaSaida: !!s.pausaSaida,
    pausaLider: !!s.pausaLider,
    fechada: !!s.fechada,
    barrados: s.barrados ?? [],
    expulsos: s.expulsos ?? [],
  };
}

/**
 * Canal privado (jogos de papéis secretos): o que só o telemóvel do jogador `id` pode receber.
 * null = nada de privado (o host não abre canal). Cada jogo diz o seu (`privado` no registo).
 */
export function privadoSala(s: EstadoSala, id: string): unknown {
  const ativo = jogoEmCurso(s);
  return ativo?.j.privado ? ativo.j.privado(ativo.g, id, { semTv: !!s.semTv, bot: s.jogadores.some((j) => j.id === id && j.bot) }) : null;
}
