import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { IcoAmpulheta, IcoAviso, IcoCerto, IcoChave, IcoEspiao, IcoFecho, IcoLapis, IcoOlhos, IcoPensa, IcoPlay, IcoTrocar, IcoTrofeu, IcoVisto } from './icones';
import { Pensando } from '../../ui/comuns';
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

/** as 4 palavras da equipa (trocar só na preparação); `grandes` = uma por linha, letra grande */
function Palavras({ sala, p, trocar, grandes }: { sala: PropsWifi['sala']; p: PrivadoWifi; trocar?: (i: number) => void; grandes?: boolean }) {
  return (
    <div class={'wf-minhas' + (grandes ? ' grandes' : '')}>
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

/** boneco grande + nome, ao centro (quem escreve as pistas, com quem se juntar) */
function Pessoa({ sala, id, eu, chave }: { sala: PropsWifi['sala']; id: string; eu: string; chave?: boolean }) {
  return (
    <div class="wf-pessoa">
      <Circulo sala={sala} id={id} tam={96} chave={chave} />
      <b>{id === eu ? t('swEu') : nomeDe(sala, id)}</b>
    </div>
  );
}

/** histórico de pistas de uma equipa (pequeno) */
function HistMini({ v, l }: { v: PropsWifi['v']; l: Lado }) {
  if (!v.historico[l].length) return null;
  return (
    <div class={'wf-hist-mini eq-' + l}>
      <Campos historico={v.historico[l]} />
    </div>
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
      {/* a palavra da equipa por cima, destacada; a caixinha com um lápis no canto */}
      {codigo.map((n, i) => (
        <label key={i} class={'wf-campo-pista' + (mal[i] ? ' mal' : '')}>
          <span class="wf-cp-palavra">
            <b>{n}</b> {textoPalavra(p.palavras[n - 1], sala.idioma)}
          </span>
          <span class="wf-cp">
            <input value={pistas[i]} maxLength={MAX_PISTA} placeholder={t('swPista') + '…'} onInput={(e) => setPistas(pistas.map((x, k) => (k === i ? e.currentTarget.value : x)))} />
            <i class="wf-cp-lapis" aria-hidden="true">
              <IcoLapis />
            </i>
          </span>
          {mal[i] && (
            <small>
              <IcoAviso /> {t('swBloqueada', { p: textoPalavra(mal[i]!, sala.idioma) })}
            </small>
          )}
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

  if (v.fase === 'palavras') {
    // depois do "Pronto" já não se mudam as palavras: ficam elas + quantos da equipa já conferiram
    const eq = v.equipas[p.lado].filter((id) => sala.jogadores.find((j) => j.id === id)?.ligado);
    const pronto = v.prontos.includes(eu);
    return (
      <>
        <Papel ic={<IcoFecho />} txt={t('swPapelPalavras')} />
        <Palavras sala={sala} p={p} grandes trocar={!pronto ? (i) => jogo(enviar, { tipo: 'trocar', i }) : undefined} />
        {pronto ? (
          <Letra cls="wf-confere">{t('swConfere', { n: eq.filter((id) => v.prontos.includes(id)).length, t: eq.length })}</Letra>
        ) : (
          <button class="botao wf-botao" onClick={() => jogo(enviar, { tipo: 'prontas' })}>
            {t('pronto')}
          </button>
        )}
      </>
    );
  }

  if (v.fase === 'pistas' && souCripto && !v.escrever)
    return v.prontos.includes(eu) ? (
      <Papel ic={<IcoAmpulheta />} txt={t('swEsperaProntos')} sub={<Pensando />} />
    ) : (
      <>
        <Papel ic={<IcoOlhos />} txt={t('swAfaste')} />
        <button class="botao wf-botao" onClick={() => jogo(enviar, { tipo: 'prontas' })}>
          {t('pronto')}
        </button>
      </>
    );

  if (v.fase === 'pistas' && souCripto && p.codigo && !v.enviaram.includes(p.lado))
    return (
      <>
        <Papel ic={<IcoChave />} txt={t('swPapelCripto')} sub={t('swSoVoce')} />
        <Criptografo key={v.ronda} sala={sala} v={v} agora={agora} p={p} enviar={enviar} />
      </>
    );

  if (v.fase === 'pistas' && souCripto)
    return (
      <>
        <Papel ic={<IcoCerto />} txt={t('enviado')} sub={t('swEsperaProntos')} />
        {/* a outra equipa ainda não enviou: pode voltar e mudar as pistas */}
        <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'voltar' })} />
      </>
    );

  // o resto da equipa espera pelas pistas: quem as escreve, sem palavras nem código
  if (v.fase === 'pistas')
    return (
      <>
        <Papel ic={<IcoLapis />} txt={t('swPapelEspera')} sub={t('swEsperaPistas')} />
        <Pessoa sala={sala} id={v.criptografos[p.lado]} eu={eu} chave />
        <div class="wf-onda">
          <Pensando />
        </div>
      </>
    );

  if (v.fase === 'responder' && v.ativas.includes(p.lado)) {
    const rouba = v.passos[p.lado] === 'intercetar';
    const votante = v.votantes[p.lado];
    const guarda = v.guardas[p.lado];
    // quem vota: as pistas e os botões (sem guarda = equipa de 2: vê também as palavras ou o histórico)
    if (votante === eu)
      return (
        <>
          <Papel ic={rouba ? <IcoEspiao /> : <IcoPensa />} txt={rouba ? t('swPapelRoubar') : t('swVotem')} sub={!guarda && !rouba ? t('swLigue') : undefined} />
          {!guarda && (rouba ? <HistMini v={v} l={o} /> : <Palavras sala={sala} p={p} />)}
          <RespostaPartilhada sala={sala} v={v} eu={eu} lado={p.lado} r={p.resposta} enviar={enviar} />
        </>
      );
    // quem guarda: as palavras (ou o histórico da outra equipa) e vai ter com quem vota
    if (guarda === eu)
      return (
        <>
          <Papel ic={rouba ? <IcoEspiao /> : <IcoFecho />} txt={rouba ? t('swHistorico', { eq: nomeEquipa(o) }) : t('swAsPalavras')} />
          {rouba ? (
            <HistMini v={v} l={o} />
          ) : (
            <>
              <Palavras sala={sala} p={p} grandes />
              <HistMini v={v} l={p.lado} />
            </>
          )}
          <div class="wf-vaate">
            <Circulo sala={sala} id={votante} tam={52} />
            <span>{t('swVaAte', { nome: nomeDe(sala, votante) })}</span>
          </div>
        </>
      );
    // o Criptógrafo das pistas em jogo: fica longe e calado
    if (souCripto && !rouba)
      return (
        <div class="wf-longe">
          <span class="wf-longe-ico">
            <IcoFecho />
          </span>
          <Letra>{t('swLonge')}</Letra>
          <div class="wf-sub">{t('swNaoAjude')}</div>
        </div>
      );
    return (
      <>
        <Letra cls="wf-junte">{t('swJunteSe')}</Letra>
        <Pessoa sala={sala} id={votante} eu={eu} />
      </>
    );
  }

  if (v.fase === 'revelar') {
    const prox = proximoCripto(v, p.lado);
    return (
      <>
        {v.revelacao && <Letra cls="wf-codigo">{v.revelacao.codigo.join(' · ')}</Letra>}
        <Resultado v={v} />
        {prox && (
          <div class="wf-prox">
            <Letra>{t('swProximo')}</Letra>
            <Circulo sala={sala} id={prox} tam={52} chave />
            <b>{prox === eu ? t('swEu') : nomeDe(sala, prox)}</b>
          </div>
        )}
      </>
    );
  }

  // a outra equipa a responder
  const espera = t('swEsperaResp', { eq: nomeEquipa(v.ativas[0] ?? v.turno) });
  return sala.semTv ? <Papel ic={<IcoAmpulheta />} txt={espera} sub={<Pensando />} /> : <Papel ic={<IcoOlhos />} txt={t('mlOlheTv')} sub={espera} />;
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
