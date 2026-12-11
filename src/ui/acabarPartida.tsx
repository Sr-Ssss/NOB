import { useState } from 'preact/hooks';
import type { AcaoSala, VistaSala } from '../core/sala';
import { t } from '../core/i18n';
import { Confirmar } from './confirmar';
import { Icone } from './icones';
import { SvgPausa, SvgPlay } from './iconesMenu';
import { IcoPausa } from './infoJogo';
import { PainelJogadores, useGerir } from './membros';

/** "Jogadores" do líder dentro do menu de pausa: expulsar e recarregar bots (src/ui/membros.tsx) */
function MenuJogadores({ voltar }: { voltar: () => void }) {
  const g = useGerir();
  return (
    <div class="popup" onClick={voltar}>
      <div class="cartao menu-partida" role="dialog" aria-modal="true" aria-label={t('mbJogadores')} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ margin: 0, textAlign: 'center' }}>{t('mbJogadores')}</h2>
        {g && <PainelJogadores {...g} />}
        <button class="botao sec" onClick={voltar} autoFocus>
          ← {t('voltar')}
        </button>
      </div>
    </div>
  );
}

/**
 * Fase 9 do feedback (20/11): menu do líder, junto do ⓘ de cada jogo no telemóvel (um só botão "parar").
 * Abre: "Pausar jogo" / "Continuar" (sala.pausaLider, src/core/sala.ts) e "Acabar partida" (pede Sim / Não
 * e manda `acabar` → a sala volta ao lobby).
 */
export function AcabarPartida({ sala, eu, enviar }: { sala: Pick<VistaSala, 'vipId' | 'pausaLider'>; eu: string; enviar: (a: AcaoSala) => void }) {
  const [menu, setMenu] = useState<'menu' | 'acabar' | 'jogadores' | null>(null);
  const gerir = useGerir();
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
              {sala.pausaLider ? <SvgPlay /> : <SvgPausa />} {sala.pausaLider ? t('continuarJogo') : t('pausarJogo')}
            </button>
            {gerir && (
              <button class="botao sec" onClick={() => setMenu('jogadores')}>
                <Icone n="pessoas" /> {t('mbJogadores')}
              </button>
            )}
            <button class="botao sec" onClick={() => setMenu('acabar')}>
              <Icone n="parar" /> {t('acabarPartida')}
            </button>
            <button class="botao sec" onClick={fechar} autoFocus>
              {t('cancelar')}
            </button>
          </div>
        </div>
      )}
      {menu === 'acabar' && <Confirmar texto={t('acabarPartidaConfirma')} sim={t('sim')} nao={t('nao')} aoSim={() => enviar({ tipo: 'acabar', id: '' })} fechar={fechar} />}
      {menu === 'jogadores' && <MenuJogadores voltar={() => setMenu('menu')} />}
    </>
  );
}

/**
 * Jogo pausado pelo líder: um véu por cima de tudo (no telemóvel e na TV). O líder tem lá o "Continuar";
 * os outros só esperam. `tv` = letra grande, sem botão.
 */
export function VeuPausa({ sala, eu, enviar, tv }: { sala: Pick<VistaSala, 'vipId' | 'pausaLider'>; eu?: string; enviar?: (a: AcaoSala) => void; tv?: boolean }) {
  const [acabar, setAcabar] = useState(false);
  const [jogadores, setJogadores] = useState(false);
  const gerir = useGerir();
  if (!sala.pausaLider) return null;
  const lider = !!eu && sala.vipId === eu && !!enviar;
  return (
    <div class={'popup veu-pausa' + (tv ? ' tv' : '')} role="status">
      <div class="cartao centro">
        <div class="veu-pausa-icone" aria-hidden="true">
          <Icone n="pausa" />
        </div>
        <h2>{t('jogoPausado')}</h2>
        {lider ? (
          <>
            <button class="botao grande" onClick={() => enviar!({ tipo: 'pausar', id: '', pausa: false })}>
              <SvgPlay /> {t('continuarJogo')}
            </button>
            {gerir && (
              <button class="botao sec" onClick={() => setJogadores(true)}>
                <Icone n="pessoas" /> {t('mbJogadores')}
              </button>
            )}
            <button class="botao sec" onClick={() => setAcabar(true)}>
              <Icone n="parar" /> {t('acabarPartida')}
            </button>
          </>
        ) : (
          <p>{t('jogoPausadoEspera')}</p>
        )}
      </div>
      {acabar && <Confirmar texto={t('acabarPartidaConfirma')} sim={t('sim')} nao={t('nao')} aoSim={() => enviar!({ tipo: 'acabar', id: '' })} fechar={() => setAcabar(false)} />}
      {jogadores && <MenuJogadores voltar={() => setJogadores(false)} />}
    </div>
  );
}
