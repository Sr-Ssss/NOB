import type { InfoJogo } from '../../ui/infoJogo';
import { IcoAmpulheta, IcoAviso, IcoCerto, IcoChave, IcoEspiao, IcoFecho, IcoLapis, IcoPensa, IcoTrofeu, IcoWifi } from './icones';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/encriptado.md */
const AZ = '#2f6fde';
const LA = '#f08a24';
const AM = '#e0a100';
const VD = '#2e9e5b';
const VM = '#d9381e';

export const infoWifi: InfoJogo = {
  nome: { pt: 'Senha do Wi-Fi', en: 'Wi-Fi Password' },
  cor: AZ,
  ico: <IcoWifi />,
  objetivo: {
    pt: 'Duas equipes, cada uma com 4 palavras secretas numeradas de 1 a 4. Passe códigos para sua equipe usando pistas, sem deixar a outra equipe descobrir.',
    en: 'Two teams, each with 4 secret words numbered 1 to 4. Pass codes to your team with clues, without letting the other team crack them.',
  },
  pecas: {
    titulo: { pt: 'Quem é quem', en: "Who's who" },
    itens: [
      {
        ico: <IcoWifi />,
        cor: AZ,
        titulo: { pt: 'Azuis e Laranjas', en: 'Blues and Oranges' },
        texto: { pt: 'As duas equipes. Só sua equipe vê suas 4 palavras; elas não mudam durante o jogo.', en: 'The two teams. Only your team sees its 4 words; they never change.' },
      },
      {
        ico: <IcoChave />,
        cor: AM,
        titulo: { pt: 'Criptógrafo', en: 'Cryptographer' },
        texto: { pt: 'Recebe o código secreto (ex.: 3·1·4) e escreve uma pista para cada número. Muda a cada rodada.', en: 'Gets the secret code (e.g. 3·1·4) and writes one clue per number. Changes every round.' },
      },
      {
        ico: <IcoEspiao />,
        cor: LA,
        titulo: { pt: 'Interceptadores', en: 'Interceptors' },
        texto: { pt: 'A outra equipe. A partir da rodada 2 tenta adivinhar o seu código pelas pistas antigas.', en: 'The other team. From round 2 they try to guess your code from past clues.' },
      },
      {
        ico: <IcoFecho />,
        cor: VM,
        titulo: { pt: 'Pistas proibidas', en: 'Banned clues' },
        texto: { pt: 'Não pode usar a própria palavra (nem uma que a contenha). O app bloqueia.', en: "You can't use the word itself (or one containing it). The app blocks it." },
      },
    ],
  },
  passos: [
    {
      ico: <IcoLapis />,
      cor: AM,
      titulo: { pt: 'Pistas', en: 'Clues' },
      texto: { pt: 'Os dois Criptógrafos escrevem 3 pistas pela ordem do código, ao mesmo tempo.', en: 'Both Cryptographers write 3 clues in code order, at the same time.' },
    },
    {
      ico: <IcoPensa />,
      cor: AZ,
      titulo: { pt: 'Adivinhar', en: 'Guess' },
      texto: { pt: 'Sua equipe toca nos números 1–4 para montar o código. Fecha quando metade confirmar.', en: 'Your team taps 1–4 to build the code. Locks when half confirm.' },
    },
    {
      ico: <IcoEspiao />,
      cor: LA,
      titulo: { pt: 'Interceptar', en: 'Intercept' },
      texto: { pt: 'Ao mesmo tempo, a outra equipe tenta roubar o seu código (a partir da rodada 2).', en: 'Meanwhile the other team tries to steal your code (from round 2).' },
    },
    {
      ico: <IcoAmpulheta />,
      cor: '#6b5bd6',
      titulo: { pt: 'Revelar', en: 'Reveal' },
      texto: { pt: 'O código aparece e as pistas vão para o histórico, debaixo de cada palavra.', en: 'The code is shown and the clues go into the history, under each word.' },
    },
  ],
  fim: [
    {
      ico: <IcoCerto />,
      cor: VD,
      titulo: { pt: '2 interceptações = vitória', en: '2 intercepts = win' },
      texto: { pt: 'Acertar no código da outra equipe dá uma ficha de interceptação.', en: "Guessing the other team's code earns an intercept token." },
    },
    {
      ico: <IcoAviso />,
      cor: VM,
      titulo: { pt: '2 erros = derrota', en: '2 mistakes = loss' },
      texto: { pt: 'Errar o próprio código dá uma ficha de erro.', en: 'Getting your own code wrong earns a mistake token.' },
    },
    {
      ico: <IcoTrofeu />,
      cor: AM,
      titulo: { pt: 'Empate ou rodada 8', en: 'Tie or round 8' },
      texto: { pt: 'Conta interceptações menos erros; se ainda empatar, joga-se mais uma rodada. Equipe vencedora: +1000 cada.', en: 'Intercepts minus mistakes; still tied, play one more round. Winning team: +1000 each.' },
    },
  ],
};
