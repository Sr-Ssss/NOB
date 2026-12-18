import { t } from '../../core/i18n';
import { fraseMona, Palco, PlacarMona, Titulo, type PropsMona } from './comuns';

export function TvMona({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsMona & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  return (
    <div class="pag tv jogo-mona">
      <div class={'ml-sala' + (v.fase === 'escolher' ? ' com-chao' : '')}>
        <Titulo v={v} agora={agora} texto={fraseMona(sala, v)} />
        {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
        {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
        {v.fase !== 'fim' ? (
          <Palco sala={sala} v={v} />
        ) : (
          <div class="ml-fim">
            <PlacarMona sala={sala} v={v} tv />
            <div class="linha centro">
              <button class={'botao' + (selFim === 0 ? ' foco' : '')} onClick={onOutraVez}>
                {t('jogarOutraVez')}
              </button>
              <button class={'botao sec' + (selFim === 1 ? ' foco' : '')} onClick={onMenu}>
                {t('menu')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
