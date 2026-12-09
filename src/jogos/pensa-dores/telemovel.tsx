import { useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Autor, Circulo, Numero, Nuvem, PlacarPensa, frasePensa, textoP } from './comuns';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoSimples } from '../../ui/infoJogo';
import { Temporizador } from '../../ui/comuns';
import { lerRascunhoSessao, useRascunho, useSoRascunho } from '../../ui/rascunho';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { POR_RONDA, multiplicador } from './regras';
import type { PropsPensa } from './tv';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';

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
  // "Voltar e mudar" (src/ui/mudar.tsx): revê as 3 respostas; reenviar substitui a anterior
  const [rever, setRever] = useState(false);
  const ja = [...feitos, ...(v.feitas[eu] ?? [])];
  const todas = Array.from({ length: POR_RONDA }, (_, q) => q);
  const falta = todas.filter((q) => !ja.includes(q));
  const responder = (q: number, texto: string) => enviar({ tipo: 'jogo', acao: { tipo: 'responder', id: '', q, texto } });
  // tempo a acabar: envia todas as respostas com texto (também as saltadas com "Seguinte")
  useEnviarNoFim(v.terminaEm, v.restante, agora, () => {
    for (const q of falta) {
      const texto = lerRascunhoSessao(g, 'texto' + q);
      if (typeof texto === 'string' && texto.trim()) responder(q, texto);
    }
  });
  if (!falta.length && !rever)
    return (
      <>
        <Espera sala={sala} eu={eu} texto={t('pdAcabou')} ok />
        <BotaoMudar
          terminaEm={v.terminaEm}
          restante={v.restante}
          agora={agora()}
          aoMudar={() => {
            setRever(true);
            setPos(0);
          }}
        />
      </>
    );
  const lista = rever ? todas : falta;
  const q = lista[pos % lista.length];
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
        seguinte={lista.length > 1 ? () => setPos(pos + 1) : undefined}
        aoEnviar={(texto) => {
          responder(q, texto);
          if (!rever) return setFeitos([...feitos, q]);
          // a rever: segue para a próxima; depois da última, volta ao "acabou"
          if (pos + 1 >= todas.length) setRever(false);
          else setPos(pos + 1);
        }}
      />
    </>
  );
}

/** as 3 grelhas ao próprio ritmo: 1 voto por pergunta, a própria em cinzento */
function Votar({ sala, v, agora, eu, tag, enviar }: Pick<PropsPensa, 'sala' | 'v' | 'agora'> & { eu: string; tag: string; enviar: Enviar }) {
  const [feitos, setFeitos] = useState<number[]>([]);
  // "Voltar e mudar": revê as grelhas pela ordem; tocar noutra nuvem troca o voto (o último conta)
  const [rever, setRever] = useState<number | null>(null);
  const [meus, setMeus] = useState<Record<number, number>>({});
  const ja = [...feitos, ...(v.feitas[eu] ?? [])];
  const votaveis = v.opcoes.map((ops, q) => (ops.some((o) => o.tag !== tag) ? q : -1)).filter((q) => q >= 0);
  const falta = votaveis.filter((q) => !ja.includes(q));
  if (!v.votantes.includes(eu)) return <Espera sala={sala} eu={eu} texto={t('olhaTv')} />;
  if (!falta.length && rever === null)
    return (
      <>
        <Espera sala={sala} eu={eu} texto={t('pdVotou')} ok />
        <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => setRever(0)} />
      </>
    );
  const q = rever !== null ? votaveis[rever] : falta[0];
  const seguinte = () => setRever(rever !== null && rever + 1 < votaveis.length ? rever + 1 : null);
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
              class={minha ? 'minha' : meus[q] === i ? 'escolhida' : ''}
              disabled={minha}
              onClick={() => {
                // a TV traduz a posição para o autor: aqui só sabemos a posição
                if (meus[q] !== i) enviar({ tipo: 'jogo', acao: { tipo: 'votar', id: '', q, autor: `#${i}` } });
                setMeus({ ...meus, [q]: i });
                if (rever !== null) seguinte();
                else setFeitos([...feitos, q]);
              }}
            >
              {meus[q] === i && '✓ '}
              {o.texto}
            </Nuvem>
          );
        })}
      </div>
      {rever !== null && (
        <button class="botao sec" onClick={seguinte}>
          {t('pdSeguinte')}
        </button>
      )}
    </div>
  );
}

export function TelemovelPensa({ sala, v, agora, eu, tag, enviar }: PropsPensa & { eu: string; tag: string; enviar: Enviar }) {
  const participa = v.participantes.includes(eu);
  const lider = sala.vipId === eu;
  const r = v.fase === 'revelar' ? v.resultados[v.atual] : undefined;
  useSoRascunho(participa && v.fase === 'escrever' ? `${sala.codigo}:pensa:${v.ronda}` : null);

  return (
    <div class="pag tel-pensa">
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoSimples(t('pdOpcoesNome'), t('ajudaPensa'), '#7f77dd')}
        segredo={olhoFase(v.fase, ['escrever', 'votar'], ['revelar'])}
        tempo={v.fase !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={
          <span>
            {t('ronda', { n: v.ronda, t: v.def.rondas })}
            {v.fase !== 'fim' && v.fase !== 'placar' && multiplicador(v) > 1 ? ' · ' + t('pdRondaDupla') : ''}
          </span>
        }
        pausa={v.restante !== null}
      />

      {v.fase === 'escrever' && (participa ? <Escrever key={v.ronda} sala={sala} v={v} agora={agora} eu={eu} enviar={enviar} /> : <Espera sala={sala} eu={eu} texto={t('audiencia')} />)}

      {v.fase === 'votar' && <Votar key={v.ronda} sala={sala} v={v} agora={agora} eu={eu} tag={tag} enviar={enviar} />}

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
