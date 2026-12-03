import { conteudoDe } from '../../core/conteudo';
import type { Pergunta } from './regras';

/** perguntas de `conteudo/pensa-dores.json` (todas: as antigas "final" também servem, agora é sempre todos contra todos) */
export function perguntasPensa(): Pergunta[] {
  return conteudoDe('pensa-dores').map(({ id, pt, en }) => ({ id, pt, en }));
}
