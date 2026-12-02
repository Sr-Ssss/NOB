import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Autor, Cabeca, CORES, Circulo, Nuvem, PlacarPensa, Relogio, Votos, comp, frasePensa, textoP } from './comuns';
import type { VistaPensa } from './regras';

export interface PropsPensa {
  sala: VistaSala;
  v: VistaPensa;
  agora: () => number;
}

function colunas(n: number): number {
  return n <= 4 ? Math.max(1, Math.min(n, 2)) : n <= 9 ? 3 : 4;
}

/** bonecos em círculos; ✓ verde = já fez */
function Bonecos({ sala, ids, feitos, tam }: { sala: VistaSala; ids: string[]; feitos: string[]; tam: number }) {
  return (
    <div class="pd-bonecos">
      {ids.map((id) => (
        <Circulo key={id} sala={sala} id={id} tam={tam} ok={feitos.includes(id)} />
      ))}
    </div>
  );
}

export function TvPensa({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsPensa & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const r = v.resultado;
  const pergunta = textoP(v.pergunta, sala);
  const maxVotos = r ? Math.max(...r.opcoes.map((o) => o.votos.length)) : 0;
  return (
    <div class="pag tv jogo-pensa">
      <Relogio v={v} agora={agora} />
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}

      {(v.fase === 'escrever' || v.fase === 'final_escrever') && (
        <div class="pd-ecra">
          <h1 class="pd-letra">{v.fase === 'escrever' ? t('pdPensem') : pergunta}</h1>
          <div class="pd-pensadores">
            {v.participantes.map((id) => {
              const ok = v.enviaram.includes(id);
              return (
                <div key={id} class="pd-pensador">
                  <Nuvem class={'mini' + (ok ? ' ok' : '')} cauda="esq">
                    {ok ? <i class="pd-ok grande">✓</i> : '…'}
                  </Nuvem>
                  <Circulo sala={sala} id={id} tam={130} />
                  <span class="pd-nome">{nomeDe(sala, id)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {v.fase === 'votar' && (
        <div class="pd-ecra">
          <h1 class="pd-letra">{pergunta}</h1>
          <div class="pd-duelo" style={{ gridTemplateColumns: `repeat(${v.opcoes.length}, 1fr)` }}>
            {v.opcoes.map((o, i) => (
              <div key={i} class={'pd-lado' + (i % 2 ? ' dir' : '')}>
                <Nuvem class={"grande" + comp(o.texto)} cauda={i % 2 ? "dir" : "esq"}>
                  {o.texto}
                </Nuvem>
                <div class="pd-quem">
                  <Cabeca i={i} tam={96} />
                </div>
              </div>
            ))}
          </div>
          <Bonecos sala={sala} ids={v.votantes} feitos={v.votaram} tam={80} />
        </div>
      )}

      {v.fase === 'revelar' && r && (
        <div class="pd-ecra">
          <h1 class="pd-letra">{textoP(r.pergunta, sala)}</h1>
          <div class="pd-duelo" style={{ gridTemplateColumns: `repeat(${r.opcoes.length}, 1fr)` }}>
            {r.opcoes.map((o, i) => (
              <div key={o.autor} class={'pd-lado' + (i % 2 ? ' dir' : '') + (!r.semAdversario && o.votos.length < maxVotos ? ' perdeu' : '')}>
                <Nuvem class={"grande" + comp(o.texto)} cauda={i % 2 ? "dir" : "esq"}>
                  {o.texto}
                  {!r.semAdversario && <Votos sala={sala} o={o} mostrar={v.def.mostrarVotos} tam={56} />}
                </Nuvem>
                <div class="pd-quem">
                  <Autor sala={sala} o={o} tam={110} cor={CORES[i % CORES.length]} />
                </div>
              </div>
            ))}
          </div>
          {r.semAdversario && <p class="pd-sub">{t('pdSemAdversario')}</p>}
        </div>
      )}

      {(v.fase === 'final_votar' || v.fase === 'final_revelar') && (
        <div class="pd-ecra">
          <h1 class="pd-letra pequena">{pergunta}</h1>
          <div class="pd-grelha" style={{ gridTemplateColumns: `repeat(${colunas(v.fase === 'final_votar' ? v.opcoes.length : v.resultadoFinal.length)}, 1fr)` }}>
            {v.fase === 'final_votar'
              ? v.opcoes.map((o, i) => <Nuvem key={i}>{o.texto}</Nuvem>)
              : v.resultadoFinal.map((o) => (
                  <Nuvem key={o.autor}>
                    {o.texto}
                    <Votos sala={sala} o={o} mostrar={v.def.mostrarVotos} tam={32} />
                    <Autor sala={sala} o={o} tam={48} />
                  </Nuvem>
                ))}
          </div>
          {v.fase === 'final_votar' && <Bonecos sala={sala} ids={v.votantes} feitos={v.votaram} tam={68} />}
        </div>
      )}

      {v.fase === 'placar' && (
        <div class="pd-ecra">
          <h1 class="pd-letra">{t('placar')}</h1>
          <PlacarPensa sala={sala} v={v} tv />
        </div>
      )}

      {v.fase === 'fim' && (
        <div class="pd-ecra pd-fim">
          <h1 class="pd-letra">{frasePensa(sala, v)}</h1>
          <PlacarPensa sala={sala} v={v} tv />
          <div class="linha">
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
  );
}
