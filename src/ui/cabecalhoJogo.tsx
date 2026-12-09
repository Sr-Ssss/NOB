import type { ComponentChildren } from 'preact';
import type { AcaoSala, VistaSala } from '../core/sala';
import { t } from '../core/i18n';
import { AcabarPartida } from './acabarPartida';
import { BotaoInfo, type InfoJogo } from './infoJogo';
import { OlhoSegredo } from './olhoSegredo';

/**
 * Cabeçalho do telemóvel igual em todos os jogos (pedido de 09/12): fundo transparente;
 * esquerda = pausa do líder + informação; meio = símbolo pode/não pode mostrar; direita = tempo;
 * por baixo, ao centro, uma linha pequena do jogo (nome / ronda / fichas) e o aviso de pausa.
 * Mudar aqui muda em todos os jogos.
 */
export function CabecalhoJogo(p: {
  sala: Pick<VistaSala, 'vipId' | 'pausaLider' | 'pausaSaida'>;
  eu: string;
  enviar: (a: AcaoSala) => void;
  /** conteúdo do popup de informação (src/jogos/<jogo>/info.tsx ou texto curto) */
  info: InfoJogo;
  segredo: boolean | null;
  /** relógio (ou nada quando a fase não tem tempo) */
  tempo?: ComponentChildren;
  /** linha pequena por baixo, ao centro */
  linha?: ComponentChildren;
  /** relógio do jogo parado (mostra "pausa"; a pausa por saída tem o aviso próprio) */
  pausa?: boolean;
}) {
  return (
    // `topo`: a centralização (estilo.css → .tel-jogo > .pag > .topo) põe-no em cima
    <header class="topo cab-jogo">
      <div class="cab-barra">
        <div class="cab-esq">
          <AcabarPartida sala={p.sala} eu={p.eu} enviar={p.enviar} />
          <BotaoInfo info={p.info} />
        </div>
        <div class="cab-meio">
          <OlhoSegredo segredo={p.segredo} />
        </div>
        <div class="cab-dir">{p.tempo}</div>
      </div>
      {p.linha && <div class="cab-linha">{p.linha}</div>}
      {p.pausa && !p.sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
    </header>
  );
}
