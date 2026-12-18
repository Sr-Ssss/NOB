import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Circulo, Numero, Nuvem, PlacarPensa, Relogio, Revelada, frasePensa, textoP } from './comuns';
import { POR_RONDA, type VistaPensa } from './regras';
import { dimGrelhaTV } from '../../ui/grelhaTV';

export interface PropsPensa {
  sala: VistaSala;
  v: VistaPensa;
  agora: () => number;
}

/** colunas da grelha de respostas (até 4×4) */
export function colunas(n: number): number {
  return n <= 4 ? Math.max(1, Math.min(n, 2)) : n <= 9 ? 3 : 4;
}

const linhasRev = (n: number) => Math.min(4, Math.ceil(Math.max(1, n) / colunas(n)));
/** revelar: boneco do autor (px no palco 1920×1080) pelo nº de linhas */
const TAM_REV = [0, 150, 124, 100, 80];

/** as 3 perguntas da ronda */
function Perguntas({ sala, v }: Pick<PropsPensa, 'sala' | 'v'>) {
  return (
    <div class="pd-perguntas">
      {v.perguntas.map((q, i) => (
        <div key={q.id + i} class="pd-ficha">
          <p class="pd-letra perg">{textoP(q, sala)}</p>
        </div>
      ))}
    </div>
  );
}

/** cada boneco com o seu balãozinho: "…", "2/3" ou ✓ */
function Pensadores({ sala, ids, feitos, feitas }: { sala: VistaSala; ids: string[]; feitos: string[]; feitas: Record<string, number[]> }) {
  // grelha que escala até 16+ jogadores sem sair do ecrã (src/ui/grelhaTV.ts): colunas pelo nº, boneco pela altura da linha
  const { colunas, linhas } = dimGrelhaTV(ids.length);
  // 5+ colunas: boneco e letra um pouco menores, para o nome caber ao lado
  const largas = colunas >= 5;
  const tam = Math.max(36, Math.min(118, Math.floor(540 / linhas) - 66, Math.floor(1500 / colunas) * (largas ? 0.36 : 0.42)));
  return (
    <div class={'pd-pensadores' + (largas ? ' largas' : '')} style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))`, '--lin': linhas }}>
      {ids.map((id) => {
        const ok = feitos.includes(id);
        const n = feitas[id]?.length ?? 0;
        return (
          <div key={id} class="pd-pensador">
            <Nuvem class={'mini' + (ok ? ' ok' : '')} cauda="esq">
              {ok ? <i class="pd-ok grande">✓</i> : n ? `${n}/${POR_RONDA}` : '…'}
            </Nuvem>
            <Circulo sala={sala} id={id} tam={tam} />
            <span class="pd-nome">{nomeDe(sala, id)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function TvPensa({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsPensa & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const r = v.fase === 'revelar' ? v.resultados[v.atual] : undefined;
  const maxVotos = r ? Math.max(...r.opcoes.map((o) => o.votos.length)) : 0;
  return (
    <div class="pag tv jogo-pensa">
      <Relogio v={v} agora={agora} />
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}

      {(v.fase === 'escrever' || v.fase === 'votar') && (
        <div class="pd-ecra">
          <h1 class="pd-letra">{v.fase === 'escrever' ? t('pdPensem') : t('pdVotem')}</h1>
          <Perguntas sala={sala} v={v} />
          <Pensadores sala={sala} ids={v.fase === 'escrever' ? v.participantes : v.votantes} feitos={v.fase === 'escrever' ? v.enviaram : v.votaram} feitas={v.feitas} />
        </div>
      )}

      {r && (
        <div class="pd-ecra rev">
          <Numero i={v.atual} n={POR_RONDA} />
          <h1 class="pd-letra pequena perg">{textoP(r.pergunta, sala)}</h1>
          {/* até 4×4 sem sair do ecrã: as linhas repartem a altura que sobra; bonecos pelo nº de linhas */}
          <div class="pd-grelha rev" style={{ gridTemplateColumns: `repeat(${colunas(r.opcoes.length)}, minmax(0, 1fr))` }}>
            {r.opcoes.map((o) => (
              <Revelada key={o.autor} sala={sala} o={o} semAdversario={r.semAdversario} mostrar={v.def.mostrarVotos} tam={TAM_REV[linhasRev(r.opcoes.length)]} perdeu={!r.semAdversario && o.votos.length < maxVotos} />
            ))}
          </div>
          {r.semAdversario && <p class="pd-sub">{t('pdSemAdversario')}</p>}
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
