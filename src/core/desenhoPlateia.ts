/**
 * Desenho da plateia (18/12): em vez de um dos 18 bonecos, quem está na plateia pode desenhar o seu
 * (fica como autocolante recortado, como no Duelo de Rabiscos). O boneco que tinha fica livre.
 *
 * O desenho ocupa um número de avatar a partir de N_AVATARES (18, 19…): assim todos os sítios que mostram
 * `<Avatar n={...}>` mostram o desenho sem mudar nada. Os traços vão na vista (`jogadores[].desenho`) e
 * o registo abaixo liga cada número ao seu desenho (o Boneco18 lê-o).
 */
import type { Traco } from '../ui/tracos';
import { jogoEmCurso } from './registo';

/** o desenho da plateia vai em todas as vistas: pequeno */
export const MAX_DESENHO = 8000;

/** fases em que a plateia vota (50/50, Pensa-Dores, Mona Lixa, Ideias, Se Vira, Sem Juízo; Pirata e Máquinas também se chamam "votar") */
const FASES_VOTO = new Set(['votar', 'escolher', 'investir', 'nota', 'juri']);

/** há uma votação a decorrer (de um jogo ou dos jogos no menu): a plateia não desenha */
export function emVotacao(s: object & { votacao?: { jogo?: string } | null }): boolean {
  if (s.votacao && !s.votacao.jogo) return true;
  const fase = (jogoEmCurso(s)?.g as { fase?: string } | undefined)?.fase;
  return !!fase && FASES_VOTO.has(fase);
}

const registo = new Map<number, Traco[]>();

/** guarda os desenhos da vista (chamado quando chega ou se publica uma vista) */
export function registarDesenhos(jogadores: { avatar: number; desenho?: Traco[] }[]) {
  registo.clear();
  for (const j of jogadores) if (j.desenho?.length) registo.set(j.avatar, j.desenho);
}

export const desenhoDoAvatar = (n: number): Traco[] | undefined => registo.get(n);
