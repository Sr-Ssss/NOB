import type { Idioma } from './sala';

/** tipos gerais de jogo (poucos de propósito): para saber do que o jogo se trata */
export type Tipo = 'desenhar' | 'escrever' | 'falar' | 'blefe' | 'estrategia' | 'equipes';
const TIPOS: Record<Tipo, { pt: string; en: string }> = {
  desenhar: { pt: 'Desenhar', en: 'Draw' },
  escrever: { pt: 'Escrever', en: 'Write' }, // respostas, títulos, perguntas
  falar: { pt: 'Falar', en: 'Talk' }, // apresentar, discutir, convencer
  blefe: { pt: 'Blefe', en: 'Bluff' }, // segredos, enganar, desconfiar
  estrategia: { pt: 'Estratégia', en: 'Strategy' }, // planejar, apostar
  equipes: { pt: 'Equipes', en: 'Teams' },
};
export function nomeTipo(t: Tipo, i: Idioma): string {
  return i === 'en' ? TIPOS[t].en : TIPOS[t].pt;
}

/** catálogo para o menu de jogos (nomes: info/arquitetura.md; jogadores: info/jogos/*.md) */
export interface InfoJogo {
  id: string;
  pt: string;
  en: string;
  descPt: string;
  descEn: string;
  min: number;
  /** jogos de votação (18/12): a plateia conta para o `min`; bastam estes a jogar mesmo (igual ao `minJogam` do registo) */
  minJogam?: number;
  /** a plateia participa (vota): olho no menu; sem isto, olho riscado */
  plateia?: boolean;
  max: number;
  minutos: number; // duração típica (estimada)
  precisaTv: boolean;
  feito: boolean; // já se pode jogar nesta versão
  tipos: Tipo[]; // do que se trata (1–3, o principal primeiro)
  /** jogo de teste: sempre no fim da lista e fora do aleatório/torneio por defeito */
  teste?: boolean;
}

export const CATALOGO: InfoJogo[] = [
  { id: '5050', pt: '50/50', en: '50/50', descPt: 'Escreva uma pergunta que divida a sala ao meio.', descEn: 'Write a question that splits the room in half.', min: 3, minJogam: 2, plateia: true, max: 16, minutos: 10, precisaTv: false, feito: true, tipos: ['escrever'] },
  { id: 'pensa', pt: 'Pensa-Dores', en: 'Deep Thinkers', descPt: '3 perguntas para todos: cada um responde e a sala vota na mais engraçada.', descEn: '3 prompts for everyone: answer them and the room votes for the funniest.', min: 4, minJogam: 2, plateia: true, max: 16, minutos: 15, precisaTv: false, feito: true, tipos: ['escrever'] },
  { id: 'sevira', pt: 'Se Vira!', en: 'Wing It!', descPt: 'Apresente slides que você nunca viu.', descEn: "Present slides you've never seen.", min: 3, minJogam: 2, plateia: true, max: 16, minutos: 20, precisaTv: false, feito: true, tipos: ['falar'] },
  { id: 'mona', pt: 'Mona Lixa', en: 'Mona Lies', descPt: 'Desenhe, invente títulos falsos e adivinhe o verdadeiro.', descEn: 'Draw, fake the titles, guess the real one.', min: 3, minJogam: 2, plateia: true, max: 16, minutos: 15, precisaTv: false, feito: true, tipos: ['desenhar', 'escrever', 'blefe'] },
  { id: 'ideias', pt: 'Ideias Mirabolantes', en: 'Harebrained Ideas', descPt: 'Invenções inúteis para problemas bobos.', descEn: 'Useless inventions for silly problems.', min: 3, minJogam: 2, plateia: true, max: 16, minutos: 20, precisaTv: false, feito: true, tipos: ['desenhar', 'falar'] },
  { id: 'pirata', pt: 'Pirata', en: 'Pirate', descPt: 'Há piratas a bordo. Descubra quem são antes que joguem você no mar.', descEn: 'Pirates on board. Find them before you walk the plank.', min: 5, max: 16, minutos: 20, precisaTv: false, feito: true, tipos: ['blefe', 'falar'] },
  { id: 'rei', pt: 'O Rei e o Dragão', en: 'The King and the Dragon', descPt: 'Duas salas, duas equipes e trocas de reféns.', descEn: 'Two rooms, two teams, hostage swaps.', min: 6, max: 24, minutos: 15, precisaTv: false, feito: true, tipos: ['equipes', 'blefe', 'falar'] },
  { id: 'maquinas', pt: 'Revolução das Máquinas', en: 'Machine Uprising', descPt: 'Robôs leais contra robôs rebeldes.', descEn: 'Loyal robots versus rebel robots.', min: 5, max: 10, minutos: 25, precisaTv: false, feito: true, tipos: ['blefe', 'equipes', 'estrategia'] },
  { id: 'wifi', pt: 'Senha da Net', en: 'Net Password', descPt: 'Dê pistas em código sem a outra equipe perceber.', descEn: 'Give coded clues without the other team cracking them.', min: 4, max: 16, minutos: 25, precisaTv: false, feito: true, tipos: ['equipes', 'estrategia'] },
  { id: 'ragerob', pt: 'Ragerob', en: 'Ragerob', descPt: 'Aposte, compre peças e pilote robôs de luta.', descEn: 'Bet, buy parts and pilot battle robots.', min: 2, max: 10, minutos: 20, precisaTv: false, feito: true, tipos: ['estrategia'] },
  { id: 'semjuizo', pt: 'Sem Juízo', en: 'Out of Order', descPt: 'Um julgamento absurdo com provas sem pé nem cabeça.', descEn: 'An absurd trial with nonsense exhibits.', min: 3, plateia: true, max: 10, minutos: 20, precisaTv: false, feito: true, tipos: ['falar', 'escrever'] },
  { id: 'duelo', pt: 'Duelo de Rabiscos', en: 'Doodle Duel', descPt: 'Desenhe suas criaturas e lute com elas numa colmeia.', descEn: 'Draw your creatures and battle them on a hive.', min: 2, max: 4, minutos: 30, precisaTv: false, feito: true, tipos: ['desenhar', 'estrategia'] },
  // teste (16/12): base da futura batalha de magos (info/jogos/desenho-no-ar.md)
  { id: 'ar', pt: 'Desenho no Ar (teste)', en: 'Air Drawing (test)', descPt: 'Aponte o celular para a TV como uma varinha e desenhe no ar.', descEn: 'Point your phone at the TV like a wand and draw in the air.', min: 1, max: 8, minutos: 5, precisaTv: false, feito: true, tipos: ['desenhar'], teste: true },
];

export function nome(j: InfoJogo, i: Idioma): string {
  return i === 'en' ? j.en : j.pt;
}

export function descricao(j: InfoJogo, i: Idioma): string {
  return i === 'en' ? j.descEn : j.descPt;
}

/** jogos onde os a mais entram como audiência */
const AUDIENCIA = ['5050', 'pensa', 'mona', 'ideias'];

export type Motivo = { tipo: 'em_breve' } | { tipo: 'tv' } | { tipo: 'poucos'; precisa: number; tem: number } | { tipo: 'muitos'; max: number; tem: number };

/** porque é que o jogo não dá (null = dá); `plateia`: quantos estão na plateia (contam nos jogos de votação) */
export function motivo(j: InfoJogo, jogadores: number, semTv = false, plateia = 0): Motivo | null {
  if (!j.feito) return { tipo: 'em_breve' };
  if (semTv && j.precisaTv) return { tipo: 'tv' };
  if (j.minJogam !== undefined) {
    const tem = jogadores + plateia;
    if (jogadores < j.minJogam || tem < j.min) return { tipo: 'poucos', precisa: Math.max(j.min, tem - jogadores + j.minJogam), tem };
  } else if (jogadores < j.min) return { tipo: 'poucos', precisa: j.min, tem: jogadores };
  if (jogadores > j.max && !AUDIENCIA.includes(j.id)) return { tipo: 'muitos', max: j.max, tem: jogadores };
  return null;
}

/**
 * Ordem do menu de jogos (20/11, sem filtros): primeiro os que dão para jogar agora, do mais curto ao mais longo;
 * no fim os que não dão (também por duração). Empates ficam pela ordem do catálogo.
 * Os jogos de teste vão sempre para o fim, mesmo que sejam os únicos que dão (pedido de 17/12).
 */
export function ordenarMenu(lista: InfoJogo[], jogadores: number, semTv = false, plateia = 0): InfoJogo[] {
  const nao = (j: InfoJogo) => Number(!!motivo(j, jogadores, semTv, plateia));
  return [...lista].sort((a, b) => Number(!!a.teste) - Number(!!b.teste) || nao(a) - nao(b) || a.minutos - b.minutos);
}
