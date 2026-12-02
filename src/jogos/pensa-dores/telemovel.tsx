import { useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Autor, Cabeca, CORES, Circulo, Nuvem, PlacarPensa, Topo, comp, frasePensa, textoP } from './comuns';
import { Progresso } from '../../ui/ecraunico';
import { AcabarPartida } from '../../ui/acabarPartida';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { MAX_RESPOSTA, VOTOS_FINAL } from './regras';
import type { PropsPensa } from './tv';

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
function Escrita({ sala, eu, pergunta, max, aoEnviar, seguinte, grupo, campo }: Pick<PropsPensa, 'sala'> & { eu: string; pergunta: string; max: number; aoEnviar: (s: string) => void; seguinte?: () => void; grupo: string; campo: string }) {
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const [texto, setTexto] = useRascunho(grupo, campo, '');
  return (
    <div class="pd-escrita">
      <Nuvem class="perg" cauda="esq">
        {pergunta}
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

function Escrever({ sala, v, eu, enviar }: Pick<PropsPensa, 'sala' | 'v'> & { eu: string; enviar: Enviar }) {
  const meus = v.duelos.map((d, i) => ({ ...d, i })).filter((d) => d.autores.includes(eu));
  const g = `${sala.codigo}:pensa:${v.ronda}`;
  const [feitos, setFeitos] = useRascunho<number[]>(g, 'feitos', []);
  const [pos, setPos] = useRascunho(g, 'pos', 0);
  const falta = meus.filter((d) => !feitos.includes(d.i));
  if (!falta.length || v.enviaram.includes(eu)) return <Espera sala={sala} eu={eu} texto={t('pdAcabou')} ok />;
  const d = falta[pos % falta.length];
  return (
    <>
      <p class="pd-n">
        <span class="pd-pilula">
          {meus.indexOf(meus.find((x) => x.i === d.i)!) + 1} / {meus.length}
        </span>
      </p>
      <Escrita
        key={d.i}
        sala={sala}
        eu={eu}
        grupo={g}
        campo={'texto' + d.i}
        pergunta={textoP(d.pergunta, sala)}
        max={MAX_RESPOSTA}
        seguinte={falta.length > 1 ? () => setPos(pos + 1) : undefined}
        aoEnviar={(texto) => {
          enviar({ tipo: 'jogo', acao: { tipo: 'responder', id: '', duelo: d.i, texto } });
          setFeitos([...feitos, d.i]);
        }}
      />
    </>
  );
}

function VotarFinal({ v, tag, enviar }: Pick<PropsPensa, 'v'> & { tag: string; enviar: Enviar }) {
  const [votos, setVotos] = useState<number[]>([]); // índices das opções, um por voto
  const mandar = (lista: number[]) => {
    setVotos(lista);
    const por: Record<number, number> = {};
    for (const i of lista) por[i] = (por[i] ?? 0) + 1;
    // a TV traduz a posição para o autor: aqui só sabemos a posição
    enviar({ tipo: 'jogo', acao: { tipo: 'votos_final', id: '', votos: Object.fromEntries(Object.entries(por).map(([i, n]) => [`#${i}`, n])) } });
  };
  return (
    <>
      <div class="pd-fichas" aria-label={t('pdVotosRestam', { n: VOTOS_FINAL - votos.length })}>
        {Array.from({ length: VOTOS_FINAL }, (_, k) => (
          <i key={k} class={k < VOTOS_FINAL - votos.length ? 'cheia' : ''} />
        ))}
      </div>
      <div class="pd-grelha tel">
        {v.opcoes.map((o, i) => {
          const minha = o.tag === tag;
          const n = votos.filter((x) => x === i).length;
          return (
            <Nuvem key={i} class={(minha ? 'minha' : '') + (n ? ' escolhida' : '')} disabled={minha || votos.length >= VOTOS_FINAL} onClick={() => mandar([...votos, i])}>
              {o.texto}
              {n > 0 && <b class="pd-contador">{n}</b>}
            </Nuvem>
          );
        })}
      </div>
      <button class="botao sec" disabled={!votos.length} onClick={() => mandar([])}>
        {t('pdLimpar')}
      </button>
    </>
  );
}

export function TelemovelPensa({ sala, v, agora, eu, tag, enviar }: PropsPensa & { eu: string; tag: string; enviar: Enviar }) {
  const [ajuda, setAjuda] = useState(false);
  const [voto, setVoto] = useState<{ chave: string; i: number } | null>(null);
  const participa = v.participantes.includes(eu);
  const lider = sala.vipId === eu;
  const pergunta = textoP(v.pergunta, sala);
  const chave = `${v.ronda}:${v.atual}`;
  const minha = v.opcoes.findIndex((o) => o.tag === tag);
  const meu = voto?.chave === chave ? voto.i : null;
  const escreve = participa && !v.enviaram.includes(eu);
  useSoRascunho(escreve && v.fase === 'escrever' ? `${sala.codigo}:pensa:${v.ronda}` : escreve && v.fase === 'final_escrever' ? `${sala.codigo}:pensa:final` : null);

  return (
    <div class="pag tel-pensa">
      <Topo
        v={v}
        agora={agora}
        extra={
          <>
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

      {v.fase === 'escrever' && (participa ? <Escrever key={v.ronda} sala={sala} v={v} eu={eu} enviar={enviar} /> : <Espera sala={sala} eu={eu} texto={t('audiencia')} />)}

      {v.fase === 'final_escrever' &&
        (!participa ? (
          <Espera sala={sala} eu={eu} texto={t('audiencia')} />
        ) : v.enviaram.includes(eu) ? (
          <Espera sala={sala} eu={eu} texto={t('enviado')} ok />
        ) : (
          <Escrita sala={sala} eu={eu} grupo={`${sala.codigo}:pensa:final`} campo="texto" pergunta={pergunta} max={v.maxFinal} aoEnviar={(texto) => enviar({ tipo: 'jogo', acao: { tipo: 'responder', id: '', duelo: 0, texto } })} />
        ))}

      {v.fase === 'votar' && (
        <div class="pd-votar">
          <h2 class="pd-letra pequena">{pergunta}</h2>
          {minha >= 0 ? (
            <div class="pd-teu">
              <h2 class="pd-letra">{t('pdEsTua')}</h2>
              <Nuvem class={"grande" + comp(v.opcoes[minha].texto)} cauda="esq">
                {v.opcoes[minha].texto}
              </Nuvem>
              <Circulo sala={sala} id={eu} tam={96} anel={CORES[minha % CORES.length]} />
            </div>
          ) : (
            v.opcoes.map((o, i) => (
              <div key={i} class={'pd-opcao' + (i % 2 ? ' dir' : '') + (meu !== null && meu !== i ? ' apagada' : '')}>
                <Nuvem
                  class={'grande' + comp(o.texto) + (meu === i ? ' escolhida' : '')}
                  cauda={i % 2 ? 'dir' : 'esq'}
                  onClick={() => {
                    setVoto({ chave, i });
                    enviar({ tipo: 'jogo', acao: { tipo: 'votar', id: '', autor: `#${i}` } });
                  }}
                >
                  {o.texto}
                  {meu === i && <i class="pd-ok canto">✓</i>}
                </Nuvem>
                <Cabeca i={i} tam={40} />
              </div>
            ))
          )}
          <Progresso semTv={sala.semTv} ids={v.votantes} feitos={v.votaram} />
        </div>
      )}

      {v.fase === 'revelar' && v.resultado && (
        <div class="pd-votar">
          <h2 class="pd-letra pequena">{textoP(v.resultado.pergunta, sala)}</h2>
          {v.resultado.opcoes.map((o, i) => (
            <div key={o.autor} class="pd-res">
              <Nuvem>
                {o.texto}
                {/* sem TV, um só ecrã: também quem votou em quê (como na TV) */}
                {sala.semTv && v.def.mostrarVotos ? (
                  <span class="pd-votos">
                    {o.votos.map((id, k) => (
                      <Circulo key={id + k} sala={sala} id={id} tam={26} />
                    ))}
                  </span>
                ) : (
                  <b class="pd-conta">{o.votos.length}</b>
                )}
              </Nuvem>
              <Autor sala={sala} o={o} tam={40} cor={CORES[i % CORES.length]} />
            </div>
          ))}
          {v.resultado.semAdversario && <p class="centro mini">{t('pdSemAdversario')}</p>}
        </div>
      )}

      {v.fase === 'final_votar' && (
        <div class="pd-votar">
          <h2 class="pd-letra pequena">{pergunta}</h2>
          <VotarFinal key={pergunta} v={v} tag={tag} enviar={enviar} />
        </div>
      )}

      {v.fase === 'final_revelar' && (
        <div class="pd-votar">
          <h2 class="pd-letra pequena">{pergunta}</h2>
          <div class="pd-grelha tel">
            {[...v.resultadoFinal]
              .sort((a, b) => b.pontos - a.pontos)
              .map((o) => (
                <Nuvem key={o.autor}>
                  {o.texto}
                  <Autor sala={sala} o={o} tam={26} />
                </Nuvem>
              ))}
          </div>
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
