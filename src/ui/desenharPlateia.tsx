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
 * Plateia (18/12): o boneco é um desenho, obrigatório (src/core/desenhoPlateia.ts).
 * Sem desenho, a tela abre sozinha e não fecha até "Usar"; com desenho, o botão "Desenhar" refá-lo.
 * Nunca durante votações (aí o botão some e a tela fecha, guardando o rascunho).
 * `flutua`: em jogo, fica preso ao canto de baixo. `abrir`/`fechar` (opcional): quem abre a tela é o pai (lobby: tocar no meu boneco).
 */
export function BotaoDesenhar({ vista, eu, enviar, flutua = false, aberto: abertoPai, mudarAberto }: { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void; flutua?: boolean; aberto?: boolean; mudarAberto?: (v: boolean) => void }) {
  const meu = vista.jogadores.find((j) => j.id === eu);
  const [abertoMeu, setAbertoMeu] = useState(false);
  const aberto = abertoPai ?? abertoMeu;
  const setAberto = mudarAberto ?? setAbertoMeu;
  const votacao = emVotacao(vista);
  useEffect(() => {
    if (votacao && aberto) setAberto(false);
  }, [votacao]);
  if (!meu?.plateia || meu.bot || votacao) return null;
  const obrigado = !meu.desenho?.length;
  return (
    <>
      {!obrigado && (
        <button class={'botao sec desenhar-plateia' + (flutua ? ' flutua' : '')} onClick={() => setAberto(true)}>
          <SvgLapis /> {t('lbDesenhar')}
        </button>
      )}
      {(aberto || obrigado) && <EditorDesenho atual={meu.desenho ?? []} obrigado={obrigado} enviar={enviar} fechar={() => setAberto(false)} />}
    </>
  );
}

function EditorDesenho({ atual, obrigado, enviar, fechar }: { atual: Traco[]; obrigado: boolean; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [tracos, setTracos] = useState<Traco[]>(() => rascunho ?? atual);
  const mudar = (x: Traco[]) => {
    rascunho = x;
    setTracos(x);
  };
  const sair = () => {
    rascunho = null;
    fechar();
  };
  return (
    <div class="popup por-cima">
      <div class="cartao popup-desenho">
        <div class="desenho-topo">
          <h3>{t('lbDesenharTitulo')}</h3>
          {/* pré-visualização: como fica no lugar do boneco */}
          <DesenhoBoneco tracos={tracos} tam={56} />
        </div>
        {obrigado && <p class="mini">{t('lbDesenharObrigado')}</p>}
        <Tela tracos={tracos} mudar={mudar} max={MAX_DESENHO} />
        <div class="linha desenho-botoes">
          {/* a plateia tem sempre um desenho: sem ele, não há "Fechar" */}
          {!obrigado && (
            <button class="botao sec" onClick={sair}>
              {t('fechar')}
            </button>
          )}
          {/* apagar tudo e começar de novo */}
          <button class="botao sec" disabled={!tracos.length} onClick={() => mudar([])}>
            {t('telaLimpar')}
          </button>
          <button
            class="botao cresce"
            disabled={!tracos.length}
            onClick={() => {
              enviar({ tipo: 'desenho', id: '', tracos });
              sair();
            }}
          >
            {t('lbUsarDesenho')}
          </button>
        </div>
      </div>
    </div>
  );
}
