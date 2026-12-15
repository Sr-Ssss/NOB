/** Sons do Duelo (dados a rolar e o golpe): vêm do catálogo comum `src/ui/sons.ts`. */
import { tocarSom } from '../../ui/sons';

/** dados a rolar: toques secos que abrandam */
export const somDados = (): void => tocarSom('dados');

/** o golpe: grave a descer; `caiu` = alguém caiu (mais forte) */
export const somGolpe = (caiu: boolean): void => tocarSom('golpe', { extra: caiu });
