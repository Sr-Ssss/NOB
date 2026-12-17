import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { IcoAmpulheta, IcoAviso, IcoCerto, IcoChave, IcoEspiao, IcoFecho, IcoLapis, IcoOlhos, IcoPensa, IcoPlay, IcoTrocar, IcoTrofeu, IcoVisto, IcoWifi } from './icones';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Campos, Circulo, Fichas, Letra, Resultado, nomeEquipa, palavrasDe, proximoCripto, rondaTexto, Tempo, textoPista } from './comuns';
import { MAX_PISTA, alvoDe, outro, pistaBloqueada, textoPalavra, type Lado, type PrivadoWifi, type Resposta } from './regras';
import { Palco, type PropsWifi } from './tv';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoWifi } from './info';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { PodioEscada } from '../../ui/podio';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });

/** o papel do jogador, em letra grande no topo */
function Papel({ ic, txt, sub }: { ic: ComponentChildren; txt: string; sub?: ComponentChildren }) {
  return (
    <div class="wf-papel">
      <Letra>
        {ic} {txt}
      </Letra>
      {sub && <div class="wf-sub">{sub}</div>}
    </div>
  );
}

/** as 4 palavras da equipa (trocar só na preparação) */
function Palavras({ sala, p, trocar }: { sala: PropsWifi['sala']; p: PrivadoWifi; trocar?: (i: number) => void }) {
  return (
    <div class="wf-minhas">
      {p.palavras.map((w, i) => (
        <div key={w.id} class="wf-minha">
          <b>{i + 1}</b> <span>{textoPalavra(w, sala.idioma)}</span>
          {trocar && !p.trocadas[i] && (
            <button class="wf-trocar" aria-label={t('swTrocar')} onClick={() => trocar(i)}>
              <IcoTrocar />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** ecrã vazio: campo de senha com "? ? ?" */
function Imagem() {
  return (
    <div class="wf-imagem" aria-hidden="true">
      <b>? ? ?</b>
      <span>••••</span>
    </div>
  );
}

/** sem TV: os históricos abrem-se num popup (não cabem no ecrã) */
function BotoesHistorico({ v, lados }: { v: PropsWifi['v']; lados: Lado[] }) {
  const [aberto, setAberto] = useState<Lado | null>(null);
  return (
    <>
      <div class="wf-hist-botoes">
        {lados.map((l) => (
          <button key={l} class={'eq-' + l} aria-label={t('swHistorico', { eq: nomeEquipa(l) })} onClick={() => setAberto(l)}>
            <IcoWifi /> {nomeEquipa(l)}
          </button>
        ))}
      </div>
      {aberto && (
        <div class="popup" onClick={() => setAberto(null)}>
          <div class={'wf-hist-pop eq-' + aberto}>
            <Fichas f={v.fichas[aberto]} />
            <Campos historico={v.historico[aberto]} acesas={v.revelacao?.lado === aberto ? v.revelacao.codigo : undefined} />
          </div>
        </div>
      )}
    </>
  );
}

/** Criptógrafo: código grande + 3 campos (número → pista) */
function Criptografo({ sala, v, agora, p, enviar }: { sala: PropsWifi['sala']; v: PropsWifi['v']; agora: () => number; p: PrivadoWifi; enviar: Enviar }) {
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const [pistas, setPistas] = useRascunho(`${sala.codigo}:wifi:${v.ronda}`, 'pistas', ['', '', ''], (x) => Array.isArray(x) && x.length === 3);
  const codigo = p.codigo!;
  const mal = pistas.map((x) => pistaBloqueada(x, p.palavras, sala.idioma));
  const ok = pistas.every((x) => x.trim()) && mal.every((m) => !m);
  // tempo a acabar: envia as pistas escritas (as vazias ou bloqueadas ficam com a de recurso)
  useEnviarNoFim(v.terminaEm, v.restante, agora, () => pistas.some((x, i) => x.trim() && !mal[i]) && jogo(enviar, { tipo: 'pistas', pistas }));
  return (
    <>
      <Letra cls="wf-codigo">
        <span aria-label={t('swTeuCodigo')}>{codigo.join(' · ')}</span>
      </Letra>
      {codigo.map((n, i) => (
        <label key={i} class={'wf-campo-pista' + (mal[i] ? ' mal' : '')}>
          <b>{n}</b>
          <span class="wf-cp">
            <small>{mal[i] ? <><IcoAviso /> {t('swBloqueada', { p: textoPalavra(mal[i]!, sala.idioma) })}</> : textoPalavra(p.palavras[n - 1], sala.idioma)}</small>
            <input value={pistas[i]} maxLength={MAX_PISTA} placeholder={t('swPista') + '…'} onInput={(e) => setPistas(pistas.map((x, k) => (k === i ? e.currentTarget.value : x)))} />
          </span>
        </label>
      ))}
      <button class="botao wf-botao" disabled={!ok} onClick={() => jogo(enviar, { tipo: 'pistas', pistas })}>
        {t('enviar')}
      </button>
    </>
  );
}

const VAZIA: Resposta = { nums: [null, null, null], mudouPor: [null, null, null], confirmados: [] };

/** resposta partilhada da minha equipa (vem pelo privado): cada pista com botões 1–4 (na cor de quem deu as pistas) */
function RespostaPartilhada({ sala, v, eu, lado, r = VAZIA, enviar }: { sala: PropsWifi['sala']; v: PropsWifi['v']; eu: string; lado: Lado; r?: Resposta; enviar: Enviar }) {
  const alvo = alvoDe(v, lado);
  const pistas = v.pistas[alvo] ?? [];
  // o toque acende já (a ida e volta pela TV demora); a resposta da TV manda: o que ela já tem deixa de estar pendente
  const [pend, setPend] = useState<Record<number, number | null>>({});
  const [conf, setConf] = useState(false);
  useEffect(() => {
    setPend((p) => Object.fromEntries(Object.entries(p).filter(([k, n]) => r.nums[Number(k)] !== n)));
    setConf(false);
  }, [r.nums.join(), r.confirmados.join()]); // por conteúdo: sem TV o privado é recriado a cada render
  // ação recusada (ex.: um colega escolheu o mesmo número): ao fim de 2 s vale só a TV
  useEffect(() => {
    if (!Object.keys(pend).length) return;
    const id = setTimeout(() => setPend({}), 2000);
    return () => clearTimeout(id);
  }, [pend]);
  const nums = r.nums.map((x, i) => (i in pend ? pend[i] : x));
  const escolher = (linha: number, num: number | null) => {
    setPend((p) => ({ ...p, [linha]: num }));
    jogo(enviar, { tipo: 'resposta', linha, num });
  };

  const completa = nums.every((n) => n !== null);
  const confirmei = conf || r.confirmados.includes(eu);
  const quem = v.respondentes[lado].filter((id) => sala.jogadores.find((j) => j.id === id)?.ligado);
  return (
    <>
      {pistas.map((pista, linha) => (
        <div key={linha} class={'wf-linha eq-' + alvo}>
          <div class="wf-linha-cab">
            <span>{textoPista(pista)}</span>
            {r.mudouPor[linha] && r.mudouPor[linha] !== eu && <small>{t('swMudou', { nome: nomeDe(sala, r.mudouPor[linha]!) })}</small>}
          </div>
          <div class="wf-14">
            {[1, 2, 3, 4].map((n) => {
              const on = nums[linha] === n;
              const usado = !on && nums.some((x, k) => k !== linha && x === n);
              return (
                <button key={n} class={on ? 'on' : ''} disabled={usado} onClick={() => escolher(linha, on ? null : n)}>
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <button class="botao wf-botao" disabled={!completa || confirmei} onClick={() => (setConf(true), jogo(enviar, { tipo: 'confirmar' }))}>
        {confirmei && (
          <>
            <IcoCerto />{' '}
          </>
        )}
        {t('swConfirmar')}
      </button>
      <div class="wf-quem" aria-label={t('swConfirmaram', { n: r.confirmados.length, t: v.precisa[lado] })}>
        {quem.map((id) => (
          <Circulo key={id} sala={sala} id={id} tam={36} ok={r.confirmados.includes(id)} />
        ))}
      </div>
    </>
  );
}

function Eu({ sala, v, agora, eu, privado: p, enviar }: PropsWifi & { eu: string; privado: PrivadoWifi | null; enviar: Enviar }) {
  const lider = sala.vipId === eu;
  const olhe = sala.semTv ? t('swEsperaPistas') : t('mlOlheTv');

  if (v.fase === 'equipas') {
    if (!lider)
      return (
        <>
          <Papel ic={<IcoAmpulheta />} txt={t('swLiderMonta')} />
          {(['b', 'p'] as Lado[]).map((l) => (
            <div key={l} class={'wf-faixa eq-' + l}>
              <b>{nomeEquipa(l)}</b>: {v.equipas[l].map((id) => nomeDe(sala, id)).join(', ')}
            </div>
          ))}
        </>
      );
    const pode = v.equipas.b.length >= 2 && v.equipas.p.length >= 2;
    return (
      <div class="cartao equipa-lista">
        <b>{t('swEquipasTitulo')}</b>
        {v.participantes.map((id) => (
          <div key={id} class="item">
            <span class="cresce">{nomeDe(sala, id)}</span>
            {(['b', 'p'] as Lado[]).map((l) => (
              <button key={l} class={'eq-' + l + (v.equipas[l].includes(id) ? ' on' : '')} aria-label={nomeEquipa(l)} onClick={() => jogo(enviar, { tipo: 'mover', jogador: id, lado: l })}>
                {v.equipas[l].includes(id) && <IcoVisto />}
              </button>
            ))}
          </div>
        ))}
        <button class="botao grande" disabled={!pode} onClick={() => jogo(enviar, { tipo: 'fechar_equipas' })}>
          <IcoPlay /> {t('comecar')}
        </button>
        {!pode && <p class="centro mini">{t('swMin2')}</p>}
      </div>
    );
  }

  // audiência: olha para a TV (sem TV, o palco aparece por baixo)
  if (!p) return <Papel ic={<IcoOlhos />} txt={sala.semTv ? t('plateiaSoVe') : t('mlOlheTv')} />;

  const o = outro(p.lado);
  const souCripto = v.criptografos[p.lado] === eu;
  const respondo = v.fase === 'responder' && v.respondentes[p.lado].includes(eu);
  const historico = sala.semTv && v.fase !== 'palavras' && <BotoesHistorico v={v} lados={[p.lado, o]} />;

  if (v.fase === 'palavras')
    return (
      <>
        <Papel ic={<IcoFecho />} txt={t('swPapelPalavras')} />
        <Palavras sala={sala} p={p} trocar={!v.prontos.includes(eu) ? (i) => jogo(enviar, { tipo: 'trocar', i }) : undefined} />
        {v.prontos.includes(eu) ? (
          <>
            <Imagem />
            <div class="wf-sub">
              <IcoCerto /> {t('swEsperaProntos')}
            </div>
            {/* ainda falta alguém: pode voltar e trocar palavras */}
            <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'voltar' })} />
          </>
        ) : (
          <button class="botao wf-botao" onClick={() => jogo(enviar, { tipo: 'prontas' })}>
            {t('pronto')}
          </button>
        )}
      </>
    );

  if (v.fase === 'pistas' && souCripto && p.codigo && !v.enviaram.includes(p.lado))
    return (
      <>
        <Papel ic={<IcoChave />} txt={t('swPapelCripto')} sub={t('swSoVoce')} />
        <Criptografo key={v.ronda} sala={sala} v={v} agora={agora} p={p} enviar={enviar} />
      </>
    );

  if (respondo && v.passos[p.lado] === 'intercetar')
    return (
      <>
        <Papel ic={<IcoEspiao />} txt={t('swPapelRoubar')} sub={t('swHistorico', { eq: nomeEquipa(o) })} />
        <div class={'wf-hist-mini eq-' + o}>
          <Campos historico={v.historico[o]} />
        </div>
        <RespostaPartilhada sala={sala} v={v} eu={eu} lado={p.lado} r={p.resposta} enviar={enviar} />
      </>
    );

  if (respondo)
    return (
      <>
        <Papel ic={<IcoPensa />} txt={t('swDescodificar')} sub={t('swPistasDe', { nome: nomeDe(sala, v.criptografos[p.lado]) })} />
        <Palavras sala={sala} p={p} />
        <RespostaPartilhada sala={sala} v={v} eu={eu} lado={p.lado} r={p.resposta} enviar={enviar} />
        {historico}
      </>
    );

  if (v.fase === 'revelar') {
    const prox = proximoCripto(v, p.lado);
    return (
      <>
        {v.revelacao && <Letra cls="wf-codigo">{v.revelacao.codigo.join(' · ')}</Letra>}
        <Resultado v={v} />
        <Palavras sala={sala} p={p} />
        {prox && (
          <div class="wf-prox">
            <Letra>{t('swProximo')}</Letra>
            <Circulo sala={sala} id={prox} tam={52} chave />
            <b>{prox === eu ? t('swEu') : nomeDe(sala, prox)}</b>
          </div>
        )}
        {historico}
      </>
    );
  }

  // à espera (pistas dos outros, a outra equipa a responder, Criptógrafo a assistir)
  const assiste = v.fase === 'responder' && souCripto && v.passos[p.lado] === 'descodificar';
  const sub = v.fase === 'pistas' ? (souCripto ? (
        <>
          <IcoCerto /> {t('enviado')}
        </>
      ) : (
        t('swEsperaPistas')
      )) : assiste ? t('swCriptoVe') : t('swEsperaResp', { eq: nomeEquipa(v.turno) });
  return (
    <>
      {assiste ? <Papel ic={<IcoFecho />} txt={t('swPapelAssista')} sub={sub} /> : v.fase === 'pistas' ? <Papel ic={<IcoLapis />} txt={t('swPapelEspera')} sub={sub} /> : <Papel ic={<IcoOlhos />} txt={olhe} sub={sub} />}
      {/* o Criptógrafo já enviou, mas a outra equipa ainda não: pode voltar e mudar as pistas */}
      {v.fase === 'pistas' && souCripto && <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'voltar' })} />}
      <Palavras sala={sala} p={p} />
      <Imagem />
      {historico}
    </>
  );
}

/** `privado`: as palavras da equipa (e o código, ao Criptógrafo), pelo canal privado */
export function TelemovelWifi({ sala, v, agora, eu, privado, enviar }: PropsWifi & { eu: string; privado: PrivadoWifi | null; enviar: Enviar }) {
  const lider = sala.vipId === eu;
  const p = privado;
  useSoRascunho(v.fase === 'pistas' ? `${sala.codigo}:wifi:${v.ronda}` : null);
  const cls = 'pag tel-wifi' + (p ? ' eq-' + p.lado : '');

  if (v.fase === 'fim') {
    return (
      <div class={cls}>
        <Letra cls="wf-titulo">
          {p && v.vencedor ? (v.vencedor === p.lado ? <><IcoTrofeu /> </> : '') : ''}
          {v.vencedor ? t('swGanharam', { eq: nomeEquipa(v.vencedor) }) : t('fim')}
        </Letra>
        <PodioEscada sala={sala} podio={v.podio} />
        {(['b', 'p'] as Lado[]).map((l) => (
          <div key={l} class={'wf-faixa eq-' + l}>
            {palavrasDe(v, l, sala.idioma).map((w, i) => `${i + 1}. ${w}`).join(' · ')}
          </div>
        ))}
        {lider ? (
          <div class="linha">
            <button class="botao cresce" onClick={() => enviar({ tipo: 'outra_vez', id: '' })}>
              {t('jogarOutraVez')}
            </button>
            <button class="botao sec" onClick={() => enviar({ tipo: 'menu', id: '' })}>
              {t('menu')}
            </button>
          </div>
        ) : (
          <p class="centro mini">{t('esperaFim')}</p>
        )}
      </div>
    );
  }

  return (
    <div class={cls}>
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoWifi}
        segredo={olhoFase(v.fase, ['palavras', 'pistas', 'responder'], ['equipas', 'revelar'])}
        tempo={<Tempo v={v} agora={agora} />}
        linha={
          <>
            <span>{v.ronda ? rondaTexto(v) : t('swOpcoesNome')}</span>
            {p && v.fase !== 'palavras' && v.fase !== 'equipas' && <Fichas f={v.fichas[p.lado]} />}
          </>
        }
        pausa={v.restante !== null}
      />
      <Eu sala={sala} v={v} agora={agora} eu={eu} privado={privado} enviar={enviar} />
      {/* sem TV, a audiência vê as 2 metades (o que a TV mostraria) por baixo */}
      {sala.semTv && !p && v.ronda > 0 && (
        <div class="palco-tel">
          <Palco sala={sala} v={v} agora={agora} />
        </div>
      )}
    </div>
  );
}
