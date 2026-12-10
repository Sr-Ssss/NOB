import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Barra, Carimbo, Circ, Coluna, FimJulgamento, FolhaCaso, Fr, Juri, Letra, Poderes, ProvaGrande, Reacoes, Votos, ladoAgora, narrar, txt, type PropsSemJuizo } from './comuns';
import { Icone } from './icones';

/** TV = o monitor de provas na parede do tribunal: acusação à esquerda (vermelho), defesa à direita (azul), juiz em cima, júri em baixo */
export function TvSemJuizo({
  sala,
  v,
  agora,
  fotos,
  selFim = 0,
  onOutraVez,
  onMenu,
}: PropsSemJuizo & { fotos: Record<string, string>; selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const f = v.fase;
  const comProva = ['explicar', 'objecao', 'objecao_res', 'testemunha'].includes(f);
  const ultima = v.mesa.length - 1;
  // o lado que fala fica aceso; no resultado e no fim, o vencedor
  const vence = v.resultado ? (v.resultado.culpado ? 'acusador' : 'reu') : f === 'fim' ? ((v.pontos[v.acusador] ?? 0) >= (v.pontos[v.reu] ?? 0) ? 'acusador' : 'reu') : null;
  const aceso = vence ?? (['escolher', 'explicar', 'objecao_res'].includes(f) ? ladoAgora(v) : f === 'objecao' ? v.objecao?.quem : f === 'testemunha' ? v.testemunha?.quem : null);
  const juizDecide = f === 'caso' || f === 'objecao' || f === 'desempate';
  return (
    <div class={'pag tv jogo-semjuizo' + (aceso ? ' aceso-' + aceso : '')}>
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      <Coluna sala={sala} v={v} lado="acusador" fotos={fotos} fala={aceso === 'acusador'} />

      <div class="sj-centro">
        {v.juiz && (
          <div class="sj-juiz">
            <Circ sala={sala} id={v.juiz} tam={110} veste="peruca" fala={juizDecide} />
            <span class={'sj-martelo' + (juizDecide ? ' alto' : '')} aria-hidden="true">
              <Icone n="martelo" />
            </span>
          </div>
        )}
        {f !== 'caso' && f !== 'fim' && <p class="sj-caso">{txt(v.caso, sala)}</p>}

        <div class="sj-palco">
          {f === 'caso' && (
            <>
              <FolhaCaso sala={sala} caso={v.caso} />
              <Letra cls="sj-acusa">{t('sjAcusa', { a: nomeDe(sala, v.acusador), r: nomeDe(sala, v.reu) })}</Letra>
            </>
          )}
          {(f === 'provas' || f === 'escolher') && (ultima >= 0 ? <ProvaGrande v={v} i={ultima} fotos={fotos} /> : <div class="sj-grande vazio">?</div>)}
          {comProva && (
            <ProvaGrande v={v} i={f.startsWith('objecao') && v.objecao ? v.objecao.i : ultima} fotos={fotos}>
              {f === 'objecao' && <Letra cls="sj-objecao">
                  <span>
                    <Icone n="mao" /> {t('sjObjecao')}
                  </span>
                </Letra>}
              {f === 'testemunha' && v.testemunha && (
                <span class="sj-testemunha">
                  <Circ sala={sala} id={v.testemunha.id} tam={170} fala />
                  <i aria-hidden="true">
                    <Icone n="galinha" />
                  </i>
                </span>
              )}
            </ProvaGrande>
          )}
          {(f === 'juri' || f === 'desempate') && <Votos sala={sala} v={v} tam={120} />}
          {f === 'revelar' && v.resultado && (
            <>
              <Carimbo culpado={v.resultado.culpado} />
              <Votos sala={sala} v={v} tam={90} />
            </>
          )}
          {f === 'fim' && (
            <>
              <FimJulgamento sala={sala} v={v} />
              <div class="linha">
                <button class={'botao' + (selFim === 0 ? ' foco' : '')} onClick={onOutraVez}>
                  {t('jogarOutraVez')}
                </button>
                <button class={'botao sec' + (selFim === 1 ? ' foco' : '')} onClick={onMenu}>
                  {t('menu')}
                </button>
              </div>
            </>
          )}
        </div>

        {f !== 'fim' && (
          <div class="sj-baixo">
            <Letra cls="sj-narra">
              <Fr f={narrar(sala, v)} />
            </Letra>
            <Barra v={v} agora={agora} />
            <div class="sj-baixo-juri">
              <Reacoes v={v} />
              {f !== 'juri' && f !== 'desempate' && f !== 'revelar' && <Juri sala={sala} v={v} tam={76} />}
            </div>
          </div>
        )}
      </div>

      <Coluna sala={sala} v={v} lado="reu" fotos={fotos} fala={aceso === 'reu'} />
      {f !== 'fim' && (
        <>
          <span class="sj-canto acusador">
            <Poderes v={v} lado="acusador" />
          </span>
          <span class="sj-canto reu">
            <Poderes v={v} lado="reu" />
          </span>
        </>
      )}
    </div>
  );
}
