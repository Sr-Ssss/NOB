import type { JSX } from 'preact';
import { Tutorial5050 } from '../jogos/5050/tutorial';
import { TutorialPirata } from '../jogos/pirata/tutorial';
import { TutorialRei } from '../jogos/rei-dragao/tutorial';
import { TutorialMaquinas } from '../jogos/revolucao-maquinas/tutorial';
import { TutorialSemJuizo } from '../jogos/semjuizo/tutorial';
import { TutorialPensaDores } from '../jogos/pensa-dores/tutorial';
import { TutorialWifi } from '../jogos/senha-wifi/tutorial';
import { TutorialSeVira } from '../jogos/se-vira/tutorial';
import { TutorialMona } from '../jogos/mona-lixa/tutorial';
import { TutorialIdeias } from '../jogos/ideias-mirabolantes/tutorial';
import { TutorialRagerob } from '../jogos/ragerob/tutorial';
import { TutorialDuelo } from '../jogos/duelo-rabiscos/tutorial';
import type { PropsTutorial } from './Tutorial';

/** jogos com tutorial desenhado (o nº de passos de cada um está em PASSOS_TUTORIAL, src/core/sala.ts) */
export const TUTORIAIS: Partial<Record<string, (p: PropsTutorial) => JSX.Element>> = { wifi: TutorialWifi, maquinas: TutorialMaquinas, pirata: TutorialPirata, rei: TutorialRei, semjuizo: TutorialSemJuizo, pensa: TutorialPensaDores, '5050': Tutorial5050, sevira: TutorialSeVira, mona: TutorialMona, ideias: TutorialIdeias, ragerob: TutorialRagerob, duelo: TutorialDuelo };
