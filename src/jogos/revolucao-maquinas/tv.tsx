import { t, type Chave } from '../../core/i18n';
import { Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { Narra, Postos, type PropsMaquinas } from './comuns';
import { Cockpit, Espaco, Mesa, Parede, Vidro } from './ponte';

/** TV: janela (narração / quem ganhou) · cockpit (núcleos, chip da última carta, rejeitados) · robôs — igual em todas as fases */
export function TvMaquinas({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsMaquinas & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const fim = v.fase === 'fim';
  /* fim: Hackers ganham → janela em alarme; Tripulação ganha → janela calma, estrelas a passar */
  const modo = !fim ? 'jogo' : v.vencedor === 'amotinados' ? 'alarme' : 'calma';
  return (
    <div class={'pag tv jogo-maquinas fase-' + v.fase + (fim ? ' rm-tv-fim' : '')}>
      {/* cenário em camadas (cada uma pode ser animada sozinha) */}
      <Espaco modo={modo} />
      <Vidro />
      <Parede />
      <Mesa v={v} />
      <div class="topo">
        <span>{t('rmNome')}</span>
        {!fim && v.fase !== 'carta' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
      </div>
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      <div class="rm-tv">
        <div class="rm-tv-janela">
          {!fim ? (
            <Narra sala={sala} v={v} />
          ) : (
            <>
              {v.vencedor && (
                <div class={'rm-placa ' + v.vencedor}>
                  <h1>{t(('rmVence_' + v.vencedor) as Chave)}</h1>
                  {v.motivo && <p>{t(('rmMotivo_' + v.motivo) as Chave)}</p>}
                  <div class="rm-botoes">
                    <button class={'botao' + (selFim === 0 ? ' foco' : '')} onClick={onOutraVez}>
                      {t('jogarOutraVez')}
                    </button>
                    <button class={'botao sec' + (selFim === 1 ? ' foco' : '')} onClick={onMenu}>
                      {t('menu')}
                    </button>
                  </div>
                </div>
              )}
              <PodioEscada sala={sala} podio={v.podio} tv />
            </>
          )}
        </div>
        <Cockpit v={v} />
        <Postos sala={sala} v={v} />
      </div>
    </div>
  );
}
