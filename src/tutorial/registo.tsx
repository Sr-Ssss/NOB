import type { JSX } from 'preact';
import { TutorialWifi } from '../jogos/senha-wifi/tutorial';
import type { PropsTutorial } from './Tutorial';

/** jogos com tutorial desenhado (o nº de passos de cada um está em PASSOS_TUTORIAL, src/core/sala.ts) */
export const TUTORIAIS: Partial<Record<string, (p: PropsTutorial) => JSX.Element>> = { wifi: TutorialWifi };
