import { t, type Chave } from '../../core/i18n';
import { Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { REP_VENCE, SAB_VENCE } from './regras';
import { Consola, Manometro, Ponte, Postos, type PropsMaquinas } from './comuns';

export function TvMaquinas({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsMaquinas & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const fim = v.fase === 'fim';
  /* fim: Amotinados ganham → janela em alarme; Tripulação ganha → janela calma, estrelas a passar */
  const modo = !fim ? 'jogo' : v.vencedor === 'amotinados' ? 'alarme' : 'calma';
  return (
    <div class={'pag tv jogo-maquinas fase-' + v.fase + (fim ? ' rm-tv-fim' : '')}>
      {fim ? <Ponte jan={24} tam={70} modo={modo} /> : <Ponte jan={40} tam={64} />}
      <div class="topo">
        <span>{t('rmNome')}</span>
        {!fim && v.fase !== 'carta' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
      </div>
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      {!fim ? (
        <Consola sala={sala} v={v} />
      ) : (
        <div class="rm-consola">
          <div class="rm-zona-janela">
            {v.vencedor && (
              <div class={'rm-placa ' + v.vencedor}>
                <h1>{t(('rmVence_' + v.vencedor) as Chave)}</h1>
                {v.motivo && <p>{t(('rmMotivo_' + v.motivo) as Chave)}</p>}
              </div>
            )}
          </div>
          <div class="rm-zona-tampo">
            <Manometro n={v.reparacoes} max={REP_VENCE} cor="#4fb0ff" rotulo={'🔧 ' + t('rmReparacao')} />
            <PodioEscada sala={sala} podio={v.podio} tv />
            <div class="rm-fim-dir">
              <Manometro n={v.sabotagens} max={SAB_VENCE} cor="#ff5a48" rotulo={'💥 ' + t('rmSabotagem')} />
              <div class="rm-botoes">
                <button class={'botao' + (selFim === 0 ? ' foco' : '')} onClick={onOutraVez}>
                  {t('jogarOutraVez')}
                </button>
                <button class={'botao sec' + (selFim === 1 ? ' foco' : '')} onClick={onMenu}>
                  {t('menu')}
                </button>
              </div>
            </div>
          </div>
          <Postos sala={sala} v={v} />
        </div>
      )}
    </div>
  );
}
