import { useState } from 'preact/hooks';
import { t } from '../core/i18n';
import { CATALOGO, nome } from '../core/jogos';
import type { Idioma } from '../core/sala';
import { IconeJogo } from './IconeJogo';
import { SvgSeta } from './iconesMenu';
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

/** Ecrã "Como jogar" (10/12, botão do ecrã inicial): grelha de todos os jogos; tocar abre a info do jogo */
export function ComoJogar({ idioma }: { idioma: Idioma }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const i = aberto ? INFO[aberto] : undefined;
  const info = typeof i === 'function' ? i() : i;
  return (
    <div class="pag menu-tel como-jogar">
      <div class="menu-tel-topo">
        <a href="#/" class="chip so-icone voltar-canto" aria-label={t('voltar')} title={t('voltar')}>
          <SvgSeta />
        </a>
        <h2>{t('comoJogar')}</h2>
      </div>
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
