/** Desenho no Ar (teste): TV = quadro dos traços; telemóvel = varinha (src/ar/Ar.tsx). */
import { rotuloTempo } from '../../core/jogo';
import { t } from '../../core/i18n';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { QuadroAr, VarinhaAr } from '../../ar/Ar';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { Temporizador } from '../../ui/comuns';
import { infoSimples } from '../../ui/infoJogo';
import { infinito } from '../../core/jogo';
import { OPCOES_AR, type DefAr, type VistaAr } from './regras';

export function TvAr(p: { v: VistaAr; sala: VistaSala; selFim: number; onOutraVez: () => void; onMenu: () => void }) {
  if (p.v.fase === 'fim')
    return (
      <div class="ar-tv ar-fim">
        <h1>Fim do teste</h1>
        <div class="ar-botoes">
          <button class={'ar-btn' + (p.selFim === 0 ? ' foco' : '')} onClick={p.onOutraVez}>
            {t('jogarOutraVez')}
          </button>
          <button class={'ar-btn' + (p.selFim === 1 ? ' foco' : '')} onClick={p.onMenu}>
            {t('menu')}
          </button>
        </div>
      </div>
    );
  return <QuadroAr codigo={p.sala.codigo} />;
}

const INFO_AR = infoSimples('Desenho no Ar (teste)', 'Aponte o celular para a TV como uma varinha e segure o dedo na tela para desenhar no ar. Câmera: aponte para um lugar com coisas (móveis, quadros). Movimento: usa o giroscópio.', '#3cff7a');

/** telemóvel: o cabeçalho comum a todos os jogos (sair, informação, tempo) e, por baixo, a varinha */
export function TelemovelAr(p: { v: VistaAr; sala: VistaSala; agora: () => number; eu: string; enviar: (a: AcaoSala) => void }) {
  return (
    <div class="pag ar-pag">
      <CabecalhoJogo
        sala={p.sala}
        eu={p.eu}
        enviar={p.enviar}
        info={INFO_AR}
        segredo={null}
        tempo={p.v.fase !== 'fim' && !infinito(p.v.terminaEm - p.agora()) && <Temporizador terminaEm={p.v.terminaEm} restante={null} agora={p.agora} />}
      />
      {p.v.fase === 'fim' ? (
        <div class="ar-inicio ar-embutido">
          <h1>Fim do teste</h1>
          <p>Veja a TV.</p>
        </div>
      ) : (
        <VarinhaAr codigo={p.sala.codigo} embutido />
      )}
    </div>
  );
}

export function DefinicoesAr({ def, mudar }: { def: DefAr; mudar: (d: Partial<DefAr>) => void }) {
  return (
    <div style={{ marginTop: 10 }}>
      <label>Duração</label>
      <div class="opcoes">
        {OPCOES_AR.map((s) => (
          <button key={s} class={'opcao' + (def.segundos === s ? ' on' : '')} onClick={() => mudar({ segundos: s })}>
            {rotuloTempo(s / 60 >= 1 && s < 1e9 ? s / 60 : s, s < 1e9 ? ' min' : '')}
          </button>
        ))}
      </div>
    </div>
  );
}
