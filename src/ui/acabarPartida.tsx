import { useState } from 'preact/hooks';
import type { AcaoSala, VistaSala } from '../core/sala';
import { t } from '../core/i18n';
import { Confirmar } from './confirmar';
import { IcoPausa } from './infoJogo';

/**
 * Fase 9 do feedback (20/11): menu do líder, junto do ⓘ de cada jogo no telemóvel (um só botão ⏹).
 * Abre: "Pausar jogo" / "Continuar" (sala.pausaLider, src/core/sala.ts) e "Acabar partida" (pede Sim / Não
 * e manda `acabar` → a sala volta ao lobby).
 */
export function AcabarPartida({ sala, eu, enviar }: { sala: Pick<VistaSala, 'vipId' | 'pausaLider'>; eu: string; enviar: (a: AcaoSala) => void }) {
  const [menu, setMenu] = useState<'menu' | 'acabar' | null>(null);
  if (sala.vipId !== eu) return null;
  const fechar = () => setMenu(null);
  return (
    <>
      <button class="botao-topo acabar-partida" aria-label={t('menuPartida')} title={t('menuPartida')} onClick={() => setMenu('menu')}>
        <IcoPausa />
      </button>
      {menu === 'menu' && (
        <div class="popup" onClick={fechar}>
          <div class="cartao centro menu-partida" role="dialog" aria-modal="true" aria-label={t('menuPartida')} onClick={(e) => e.stopPropagation()}>
            <button
              class="botao"
              onClick={() => {
                enviar({ tipo: 'pausar', id: '', pausa: !sala.pausaLider });
                fechar();
              }}
            >
              {sala.pausaLider ? '▶ ' + t('continuarJogo') : '❚❚ ' + t('pausarJogo')}
            </button>
            <button class="botao sec" onClick={() => setMenu('acabar')}>
              ⏹ {t('acabarPartida')}
            </button>
            <button class="botao sec" onClick={fechar} autoFocus>
              {t('cancelar')}
            </button>
          </div>
        </div>
      )}
      {menu === 'acabar' && <Confirmar texto={t('acabarPartidaConfirma')} sim={t('sim')} nao={t('nao')} aoSim={() => enviar({ tipo: 'acabar', id: '' })} fechar={fechar} />}
    </>
  );
}

/**
 * Jogo pausado pelo líder: um véu por cima de tudo (no telemóvel e na TV). O líder tem lá o "Continuar";
 * os outros só esperam. `tv` = letra grande, sem botão.
 */
export function VeuPausa({ sala, eu, enviar, tv }: { sala: Pick<VistaSala, 'vipId' | 'pausaLider'>; eu?: string; enviar?: (a: AcaoSala) => void; tv?: boolean }) {
  const [acabar, setAcabar] = useState(false);
  if (!sala.pausaLider) return null;
  const lider = !!eu && sala.vipId === eu && !!enviar;
  return (
    <div class={'popup veu-pausa' + (tv ? ' tv' : '')} role="status">
      <div class="cartao centro">
        <div class="veu-pausa-icone" aria-hidden="true">
          ❚❚
        </div>
        <h2>{t('jogoPausado')}</h2>
        {lider ? (
          <>
            <button class="botao grande" onClick={() => enviar!({ tipo: 'pausar', id: '', pausa: false })}>
              ▶ {t('continuarJogo')}
            </button>
            <button class="botao sec" onClick={() => setAcabar(true)}>
              ⏹ {t('acabarPartida')}
            </button>
          </>
        ) : (
          <p>{t('jogoPausadoEspera')}</p>
        )}
      </div>
      {acabar && <Confirmar texto={t('acabarPartidaConfirma')} sim={t('sim')} nao={t('nao')} aoSim={() => enviar!({ tipo: 'acabar', id: '' })} fechar={() => setAcabar(false)} />}
    </div>
  );
}
