import { useEffect, useState } from 'preact/hooks';
import { t } from '../core/i18n';
import { MAX_DESENHO, emVotacao } from '../core/desenhoPlateia';
import type { AcaoSala, VistaSala } from '../core/sala';
import { Tela } from './tela';
import type { Traco } from './tracos';
import { SvgLapis } from './iconesMenu';
import { DesenhoBoneco } from './desenhoBoneco';

/** o que se estava a desenhar quando a votação fechou a tela (volta ao reabrir) */
let rascunho: Traco[] | null = null;

/**
 * Plateia (18/12): botão "Desenhar" para fazer o próprio boneco (src/core/desenhoPlateia.ts).
 * A qualquer hora, menos durante votações (aí o botão some e a tela fecha, guardando o rascunho).
 * `flutua`: em jogo, fica preso ao canto de baixo.
 */
export function BotaoDesenhar({ vista, eu, enviar, flutua = false }: { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void; flutua?: boolean }) {
  const meu = vista.jogadores.find((j) => j.id === eu);
  const [aberto, setAberto] = useState(false);
  const votacao = emVotacao(vista);
  useEffect(() => {
    if (votacao) setAberto(false);
  }, [votacao]);
  if (!meu?.plateia || votacao) return null;
  return (
    <>
      <button class={'botao sec desenhar-plateia' + (flutua ? ' flutua' : '')} onClick={() => setAberto(true)}>
        <SvgLapis /> {t('lbDesenhar')}
      </button>
      {aberto && <EditorDesenho atual={meu.desenho ?? []} enviar={enviar} fechar={() => setAberto(false)} />}
    </>
  );
}

function EditorDesenho({ atual, enviar, fechar }: { atual: Traco[]; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [tracos, setTracos] = useState<Traco[]>(() => rascunho ?? atual);
  const mudar = (x: Traco[]) => {
    rascunho = x;
    setTracos(x);
  };
  const sair = () => {
    rascunho = null;
    fechar();
  };
  const usar = (x: Traco[] | null) => {
    enviar({ tipo: 'desenho', id: '', tracos: x });
    sair();
  };
  return (
    <div class="popup por-cima">
      <div class="cartao popup-desenho">
        <div class="desenho-topo">
          <h3>{t('lbDesenharTitulo')}</h3>
          {/* pré-visualização: como fica no lugar do boneco */}
          <DesenhoBoneco tracos={tracos} tam={56} />
        </div>
        <Tela tracos={tracos} mudar={mudar} max={MAX_DESENHO} semBalde />
        <div class="linha desenho-botoes">
          <button class="botao sec" onClick={sair}>
            {t('fechar')}
          </button>
          {atual.length > 0 && (
            <button class="botao sec" onClick={() => usar(null)}>
              {t('lbVoltarBoneco')}
            </button>
          )}
          <button class="botao cresce" disabled={!tracos.length} onClick={() => usar(tracos)}>
            {t('lbUsarDesenho')}
          </button>
        </div>
      </div>
    </div>
  );
}
