import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Circulo, PlacarSevira, Relogio, SlideBranco, fraseSevira, usePreCarregar } from './comuns';
import type { Reacao, VistaSevira } from './regras';
import { Icone, eIcone } from './icones';
import { dimGrelhaTV, tamGrelhaTV } from '../../ui/grelhaTV';

export interface PropsSevira {
  sala: VistaSala;
  v: VistaSevira;
  agora: () => number;
}

/** reações a voar (na TV sobem pelas margens, ao lado do slide; no telemóvel, por cima do slide) */
export function Reacoes({ lista, margens = false }: { lista: Pick<Reacao, 'n' | 'r'>[]; margens?: boolean }) {
  return (
    <div class={'sv-reacoes' + (margens ? ' margens' : '')} aria-hidden="true">
      {lista.map((r) => (
        <span key={r.n} class="sv-voa" style={{ left: margens ? (r.n % 2 ? `${0.5 + ((r.n * 7) % 3)}%` : `${94.5 - ((r.n * 5) % 3)}%`) : `${5 + ((r.n * 37) % 90)}%` }}>
          {eIcone(r.r) && <Icone n={r.r} />}
        </span>
      ))}
    </div>
  );
}

/** Se Vira!: visual "Projetor" — o slide quase em ecrã cheio, nada em volta (info/jogos/apresentacao-surpresa.md → Design novo) */
export function TvSevira({
  sala,
  v,
  agora,
  extra,
  selFim = 0,
  onOutraVez,
  onMenu,
}: PropsSevira & { extra: { imagem: string | null; reacoes: Reacao[] }; selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  const a = v.apresentador;
  const nome = a ? nomeDe(sala, a) : '';
  const ligados = (ids: string[]) => ids.filter((id) => sala.jogadores.some((j) => j.id === id && j.ligado));
  const grade = dimGrelhaTV(v.participantes.length);
  const votantes = ligados([...v.participantes, ...v.audiencia].filter((id) => id !== a));
  const tamVotante = tamGrelhaTV(votantes.length, { alt: 330, max: 124 });
  usePreCarregar(v);
  return (
    <div class="pag tv jogo-sevira sv-proj">
      <Relogio v={v} agora={agora} />
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}

      {v.fase === 'preparar' && (
        <div class="sv-ecra">
          <h1 class="sv-letra">{t('svPreparar')}</h1>
          <div class="sv-decks" style={{ gridTemplateColumns: `repeat(${grade.colunas}, minmax(0, 1fr))`, '--lin': grade.linhas, '--col': grade.colunas }}>
            {v.participantes.map((id) => {
              const ok = v.enviaram.includes(id);
              return (
                <div key={id} class={'sv-deck' + (ok ? ' ok' : '')}>
                  <div class="sv-mini">
                    {ok ? (
                      <>
                        <i class="sv-mini-img" />
                        <i class="sv-mini-l" />
                        <i class="sv-mini-l curta" />
                      </>
                    ) : (
                      <b>…</b>
                    )}
                    {ok && <i class="sv-ok">✓</i>}
                  </div>
                  <div class="sv-deck-nome">
                    <Circulo sala={sala} id={id} tam={110} />
                    <span>{nomeDe(sala, id)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {v.fase === 'tema' && a && (
        <div class="sv-ecra">
          <p class="sv-agora">{t('svVaiApresentar')}</p>
          <Circulo sala={sala} id={a} tam={240} />
          <p class="sv-nome-grande">{nome}</p>
          <hr class="sv-risca" />
          <h1 class="sv-letra sv-tema">{v.titulo}</h1>
        </div>
      )}

      {v.fase === 'apresentar' && v.slideAtual && (
        <div class="sv-palco">
          <div class="sv-ecra-slide">
            <SlideBranco sala={sala} titulo={v.titulo ?? ''} s={v.slideAtual} imagem={extra.imagem} n={v.slide + 1} total={v.nSlides} chave={`${a}:${v.slide}`} maos={v.maos} />
            {a && (
              <span class="sv-orador-canto">
                <Circulo sala={sala} id={a} tam={120} />
              </span>
            )}
            <span class="sv-pilula sv-contador">
              {v.slide + 1} / {v.nSlides}
            </span>
          </div>
          <Reacoes lista={extra.reacoes} margens />
        </div>
      )}

      {v.fase === 'nota' && a && (
        <div class="sv-ecra">
          <h1 class="sv-letra">{t('svNotaPara', { nome })}</h1>
          <Circulo sala={sala} id={a} tam={300} />
          <p class="sv-estrelas-tv" aria-hidden="true">
            ★★★★★
          </p>
          <div class="sv-votantes grelha-tv">
            {votantes.map((id) => (
              <Circulo key={id} sala={sala} id={id} tam={tamVotante} ok={v.deram.includes(id)} />
            ))}
          </div>
        </div>
      )}

      {v.fase === 'fim' && (
        <div class="sv-ecra sv-fim">
          <h1 class="sv-letra">{fraseSevira(sala, v)}</h1>
          <PlacarSevira sala={sala} v={v} tv />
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
