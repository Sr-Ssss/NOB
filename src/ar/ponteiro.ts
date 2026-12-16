/**
 * Desenho no ar (teste): o telemóvel é um ponteiro, como um rato no ar.
 * Usa o giroscópio (`rotationRate`, graus/s): virar para os lados mexe o X, inclinar para cima/baixo mexe o Y.
 * Integrar a velocidade de rotação é relativo (não depende de como se segura o telemóvel) e desvia pouco em traços curtos.
 */

/** posição normalizada no ecrã da TV: 0..1 nos dois eixos */
export interface Pos {
  x: number;
  y: number;
}

/** um ponto enviado à TV: x, y (0..1, 3 casas) e caneta em baixo (1) ou levantada (0) */
export type Ponto = [number, number, 0 | 1];

/** graus de rotação que levam o ponteiro de uma ponta à outra do ecrã (na largura) */
export const GRAUS_ECRA = 50;
/** o ecrã da TV é 16:9: na altura cabem menos graus, para um círculo não sair achatado */
export const ALTURA_TV = 9 / 16;

export const CENTRO: Pos = { x: 0.5, y: 0.5 };

const limitar = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Nova posição a partir da rotação (graus/s) durante `dt` segundos.
 * `lado` = rotação à volta do eixo vertical do ecrã (alpha), `cima` = à volta do eixo horizontal (beta).
 * Virar para a esquerda (alpha > 0) leva o ponteiro para a esquerda; inclinar para cima (beta > 0) leva-o para cima.
 */
export function mover(p: Pos, lado: number, cima: number, dt: number, graus = GRAUS_ECRA): Pos {
  if (!Number.isFinite(lado) || !Number.isFinite(cima) || !(dt > 0) || dt > 0.5) return p;
  return { x: limitar(p.x - (lado * dt) / graus), y: limitar(p.y - (cima * dt) / (graus * ALTURA_TV)) };
}

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** junta pontos e devolve um pacote a cada `ms` (poupa mensagens no Supabase grátis: ~10/s por jogador) */
export class Pacotes {
  private pontos: Ponto[] = [];
  private desde = 0;
  constructor(private ms = 100) {}

  /** guarda um ponto; ignora repetidos (mesma posição e caneta) */
  juntar(p: Pos, caneta: boolean): void {
    const novo: Ponto = [r3(p.x), r3(p.y), caneta ? 1 : 0];
    const u = this.pontos[this.pontos.length - 1];
    if (u && u[0] === novo[0] && u[1] === novo[1] && u[2] === novo[2]) return;
    this.pontos.push(novo);
  }

  /** devolve o pacote se já passou o tempo e há pontos; senão null */
  tirar(agora: number): Ponto[] | null {
    if (!this.pontos.length || agora - this.desde < this.ms) return null;
    this.desde = agora;
    return this.pontos.splice(0);
  }
}

/** cores dos jogadores (LED, para a futura batalha de magos) */
export const CORES = ['#3cff7a', '#ff4d6d', '#4db8ff', '#ffd23c', '#c77dff', '#ff8c3c', '#3cf0ff', '#ff6ad5'];

/** cor do jogador pelo id (sempre a mesma) */
export function corDe(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CORES[h % CORES.length];
}
