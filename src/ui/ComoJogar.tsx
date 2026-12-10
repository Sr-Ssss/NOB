import { useState } from 'preact/hooks';
import { nomeJogo, t } from '../core/i18n';
import { CATALOGO, nome } from '../core/jogos';
import type { Idioma } from '../core/sala';
import { IconeJogo } from './IconeJogo';
import { SvgCoroa, SvgLivro, SvgPessoas, SvgPlay, SvgRobo, SvgSeta, SvgTv } from './iconesMenu';
import { PopupInfo, type InfoJogo } from './infoJogo';
import { info5050 } from '../jogos/5050/info';
import { infoPensa } from '../jogos/pensa-dores/info';
import { infoSevira } from '../jogos/se-vira/info';
import { infoMona } from '../jogos/mona-lixa/info';
import { infoIdeias } from '../jogos/ideias-mirabolantes/info';
import { infoPirata } from '../jogos/pirata/info';
import { infoRei } from '../jogos/rei-dragao/info';
import { infoMaquinas } from '../jogos/revolucao-maquinas/info';
import { infoWifi } from '../jogos/senha-wifi/info';
import { infoRagerob } from '../jogos/ragerob/info';
import { infoSemJuizo } from '../jogos/semjuizo/info';
import { infoDuelo } from '../jogos/duelo-rabiscos/info';

/** a info de cada jogo (a mesma do botão "i" dentro do jogo); funções = textos lidos na hora (idioma) */
const INFO: Record<string, InfoJogo | (() => InfoJogo)> = {
  '5050': info5050,
  pensa: infoPensa,
  sevira: infoSevira,
  mona: infoMona,
  ideias: infoIdeias,
  pirata: infoPirata,
  rei: infoRei,
  maquinas: infoMaquinas,
  wifi: infoWifi,
  ragerob: infoRagerob,
  semjuizo: infoSemJuizo,
  duelo: infoDuelo,
};

const NOME_COMO = { pt: 'Como funciona', en: 'How it works' };

/** o básico da app (criar, entrar, TV, robôs, começar), no mesmo popup das regras dos jogos */
const COMO_FUNCIONA: InfoJogo = {
  nome: NOME_COMO,
  cor: '#534ab7',
  ico: <SvgLivro />,
  objetivo: { pt: 'Cada um joga no seu celular. A TV é opcional.', en: 'Everyone plays on their own phone. A TV is optional.' },
  // em `pecas` (e não `passos`): o título dos passos no popup é "Como é uma rodada"
  pecas: { titulo: { pt: 'Passo a passo', en: 'Step by step' }, itens: [
    { ico: <SvgCoroa />, cor: '#ffd25a', titulo: { pt: '1. Criar party', en: '1. Create a party' }, texto: { pt: 'Toque em "Criar party", escolha boneco e nome. Quem cria é o líder.', en: 'Tap "Create party", pick a character and a name. Whoever creates it is the leader.' } },
    { ico: <SvgPessoas />, cor: '#f0997b', titulo: { pt: '2. Entrar', en: '2. Join' }, texto: { pt: 'Os outros escrevem o código de 5 letras na tela inicial. Tocar no código, no topo do lobby, mostra o QR.', en: 'The others type the 5-letter code on the home screen. Tap the code at the top of the lobby to show the QR.' } },
    { ico: <SvgTv />, cor: '#5dcaa5', titulo: { pt: '3. TV (opcional)', en: '3. TV (optional)' }, texto: { pt: 'Para todos verem numa tela grande: o líder toca num jogador e escolhe "Tornar TV". Essa tela sai do jogo e mostra perguntas, desenhos e placar.', en: 'To show the game on a big screen: the leader taps a player and picks "Make TV". That screen leaves the game and shows prompts, drawings and scores.' } },
    { ico: <SvgRobo ligado />, cor: '#97c459', titulo: { pt: '4. Robôs', en: '4. Bots' }, texto: { pt: 'Faltam pessoas? O líder toca no robô tracejado, no fim da fila do lobby.', en: 'Not enough people? The leader taps the dashed robot at the end of the lobby row.' } },
    { ico: <SvgPlay />, cor: '#afa9ec', titulo: { pt: '5. Jogar', en: '5. Play' }, texto: { pt: 'Todos tocam em "Pronto" e o líder escolhe: um jogo, Aleatório ou Torneio.', en: 'Everyone taps "Ready" and the leader picks: one game, Random or Tournament.' } },
  ] },
  fim: [{ ico: <SvgLivro />, cor: '#f1efe8', titulo: { pt: 'Dica', en: 'Tip' }, texto: { pt: 'Dentro de cada jogo, o botão "i" mostra as regras outra vez.', en: 'Inside each game, the "i" button shows the rules again.' } }],
};

/** Ecrã "Como jogar" (10/12, botão do ecrã inicial): grelha de todos os jogos; tocar abre a info do jogo */
export function ComoJogar({ idioma }: { idioma: Idioma }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const i = aberto === 'app' ? COMO_FUNCIONA : aberto ? INFO[aberto] : undefined;
  const info = typeof i === 'function' ? i() : i;
  return (
    <div class="pag menu-tel como-jogar">
      <div class="menu-tel-topo">
        <a href="#/" class="chip so-icone voltar-canto" aria-label={t('voltar')} title={t('voltar')}>
          <SvgSeta />
        </a>
        <h2>{t('comoJogar')}</h2>
      </div>
      <button class="cartao item-tel como-funciona" onClick={() => setAberto('app')}>
        <SvgLivro />
        <b>{nomeJogo(NOME_COMO)}</b>
      </button>
      <ol class="lista-tel">
        {CATALOGO.filter((j) => INFO[j.id]).map((j) => (
          <li key={j.id}>
            <button class="cartao item-tel" onClick={() => setAberto(j.id)}>
              <IconeJogo id={j.id} />
              <b>{nome(j, idioma)}</b>
            </button>
          </li>
        ))}
      </ol>
      {info && <PopupInfo info={info} fechar={() => setAberto(null)} />}
    </div>
  );
}
