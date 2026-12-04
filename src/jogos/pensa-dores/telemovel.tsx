import { useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Autor, Circulo, Numero, Nuvem, PlacarPensa, Topo, frasePensa, textoP } from './comuns';
import { AcabarPartida } from '../../ui/acabarPartida';
import { lerRascunhoSessao, useRascunho, useSoRascunho } from '../../ui/rascunho';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { POR_RONDA } from './regras';
import type { PropsPensa } from './tv';
import { OlhoSegredo, olhoFase } from '../../ui/olhoSegredo';

type Enviar = (a: AcaoSala) => void;

/** ecrã vazio: o boneco a pensar ("…" ou ✓) + uma frase desenhada */
function Espera({ sala, eu, texto, ok = false }: Pick<PropsPensa, 'sala'> & { eu: string; texto: string; ok?: boolean }) {
  return (
    <div class="pd-espera">
      <Nuvem class={'mini' + (ok ? ' ok' : '')} cauda="esq">
        {ok ? <i class="pd-ok grande">✓</i> : '…'}
      </Nuvem>
      <Circulo sala={sala} id={eu} tam={120} />
      <h2 class="pd-letra">{texto}</h2>
    </div>
  );
}

/** pergunta num balão de pensamento + caixa branca para escrever */
function Escrita({ sala, v, eu, q, aoEnviar, seguinte, grupo }: Pick<PropsPensa, 'sala' | 'v'> & { eu: string; q: number; aoEnviar: (s: string) => void; seguinte?: () => void; grupo: string }) {
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const [texto, setTexto] = useRascunho(grupo, 'texto' + q, '');
  const max = v.maxResposta;
  return (
    <div class="pd-escrita">
      <Nuvem class="perg" cauda="esq">
        {textoP(v.perguntas[q], sala)}
      </Nuvem>
      <Circulo sala={sala} id={eu} tam={52} />
      <label class="pd-caixa">
        <textarea value={texto} maxLength={max} placeholder={t('pdResposta')} onInput={(e) => setTexto(e.currentTarget.value)} />
        <small>
          {texto.length}/{max}
        </small>
      </label>
      <div class="linha">
        {seguinte && (
          <button class="botao sec" onClick={seguinte}>
            {t('pdSeguinte')}
          </button>
        )}
        <button class="botao cresce" disabled={!texto.trim()} onClick={() => aoEnviar(texto)}>
          {t('enviar')}
        </button>
      </div>
    </div>
  );
}

/** as 3 perguntas ao próprio ritmo; "Seguinte" salta para outra e volta depois */
function Escrever({ sala, v, agora, eu, enviar }: Pick<PropsPensa, 'sala' | 'v' | 'agora'> & { eu: string; enviar: Enviar }) {
  const g = `${sala.codigo}:pensa:${v.ronda}`;
  const [feitos, setFeitos] = useRascunho<number[]>(g, 'feitos', []);
  const [pos, setPos] = useRascunho(g, 'pos', 0);
  const ja = [...feitos, ...(v.feitas[eu] ?? [])];
  const falta = Array.from({ length: POR_RONDA }, (_, q) => q).filter((q) => !ja.includes(q));
  const responder = (q: number, texto: string) => enviar({ tipo: 'jogo', acao: { tipo: 'responder', id: '', q, texto } });
  // tempo a acabar: envia todas as respostas com texto (também as saltadas com "Seguinte")
  useEnviarNoFim(v.terminaEm, v.restante, agora, () => {
    for (const q of falta) {
      const texto = lerRascunhoSessao(g, 'texto' + q);
      if (typeof texto === 'string' && texto.trim()) responder(q, texto);
    }
  });
  if (!falta.length) return <Espera sala={sala} eu={eu} texto={t('pdAcabou')} ok />;
  const q = falta[pos % falta.length];
  return (
    <>
      <Numero i={q} n={POR_RONDA} />
      <Escrita
        key={q}
        sala={sala}
        v={v}
        eu={eu}
        q={q}
        grupo={g}
        seguinte={falta.length > 1 ? () => setPos(pos + 1) : undefined}
        aoEnviar={(texto) => {
          responder(q, texto);
          setFeitos([...feitos, q]);
        }}
      />
    </>
  );
}

/** as 3 grelhas ao próprio ritmo: 1 voto por pergunta, a própria em cinzento */
function Votar({ sala, v, eu, tag, enviar }: Pick<PropsPensa, 'sala' | 'v'> & { eu: string; tag: string; enviar: Enviar }) {
  const [feitos, setFeitos] = useState<number[]>([]);
  const ja = [...feitos, ...(v.feitas[eu] ?? [])];
  const falta = v.opcoes.map((ops, q) => (ops.some((o) => o.tag !== tag) && !ja.includes(q) ? q : -1)).filter((q) => q >= 0);
  if (!v.votantes.includes(eu)) return <Espera sala={sala} eu={eu} texto={t('olhaTv')} />;
  if (!falta.length) return <Espera sala={sala} eu={eu} texto={t('pdVotou')} ok />;
  const q = falta[0];
  return (
    <div class="pd-votar">
      <Numero i={q} n={POR_RONDA} />
      <h2 class="pd-letra pequena perg">{textoP(v.perguntas[q], sala)}</h2>
      <div class="pd-grelha tel">
        {v.opcoes[q].map((o, i) => {
          const minha = o.tag === tag;
          return (
            <Nuvem
              key={i}
              class={minha ? 'minha' : ''}
              disabled={minha}
              onClick={() => {
                // a TV traduz a posição para o autor: aqui só sabemos a posição
                enviar({ tipo: 'jogo', acao: { tipo: 'votar', id: '', q, autor: `#${i}` } });
                setFeitos([...feitos, q]);
              }}
            >
              {o.texto}
            </Nuvem>
          );
        })}
      </div>
    </div>
  );
}

export function TelemovelPensa({ sala, v, agora, eu, tag, enviar }: PropsPensa & { eu: string; tag: string; enviar: Enviar }) {
  const [ajuda, setAjuda] = useState(false);
  const participa = v.participantes.includes(eu);
  const lider = sala.vipId === eu;
  const r = v.fase === 'revelar' ? v.resultados[v.atual] : undefined;
  useSoRascunho(participa && v.fase === 'escrever' ? `${sala.codigo}:pensa:${v.ronda}` : null);

  return (
    <div class="pag tel-pensa">
      <Topo
        v={v}
        agora={agora}
        extra={
          <>
            <OlhoSegredo segredo={olhoFase(v.fase, ['escrever', 'votar'], ['revelar'])} />
            <button class="chip" aria-label={t('comoJogar')} onClick={() => setAjuda(!ajuda)}>
              ⓘ
            </button>
            <AcabarPartida sala={sala} eu={eu} enviar={enviar} />
          </>
        }
      />
      {ajuda && (
        <div class="cartao" onClick={() => setAjuda(false)}>
          <b>{t('pdOpcoesNome')}</b> — {t('ajudaPensa')}
        </div>
      )}
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}

      {v.fase === 'escrever' && (participa ? <Escrever key={v.ronda} sala={sala} v={v} agora={agora} eu={eu} enviar={enviar} /> : <Espera sala={sala} eu={eu} texto={t('audiencia')} />)}

      {v.fase === 'votar' && <Votar key={v.ronda} sala={sala} v={v} eu={eu} tag={tag} enviar={enviar} />}

      {r && (
        <div class="pd-votar">
          <Numero i={v.atual} n={POR_RONDA} />
          <h2 class="pd-letra pequena perg">{textoP(r.pergunta, sala)}</h2>
          {/* grelha como na TV (já vem por ordem de votos) */}
          <div class={'pd-grelha tel' + (r.opcoes.length === 1 ? ' um' : '')}>
            {r.opcoes.map((o) => (
              <Nuvem key={o.autor}>
                {o.texto}
                {/* sem TV, um só ecrã: também quem votou em quê (como na TV) */}
                {!r.semAdversario &&
                  (sala.semTv && v.def.mostrarVotos ? (
                    <span class="pd-votos">
                      {o.votos.map((id, k) => (
                        <Circulo key={id + k} sala={sala} id={id} tam={22} />
                      ))}
                    </span>
                  ) : (
                    <b class="pd-conta">{o.votos.length}</b>
                  ))}
                <Autor sala={sala} o={o} tam={26} />
              </Nuvem>
            ))}
          </div>
          {r.semAdversario && <p class="centro mini">{t('pdSemAdversario')}</p>}
        </div>
      )}

      {(v.fase === 'placar' || v.fase === 'fim') && (
        <div class="pd-fim">
          {v.fase === 'fim' && <h1 class="pd-letra">{frasePensa(sala, v)}</h1>}
          <PlacarPensa sala={sala} v={v} />
          {v.fase === 'fim' && lider && (
            <div class="linha">
              <button class="botao cresce" onClick={() => enviar({ tipo: 'outra_vez', id: '' })}>
                {t('jogarOutraVez')}
              </button>
              <button class="botao sec" onClick={() => enviar({ tipo: 'menu', id: '' })}>
                {t('menu')}
              </button>
            </div>
          )}
          {v.fase === 'placar' && <p class="centro mini">{t('esperaFim')}</p>}
        </div>
      )}
    </div>
  );
}
