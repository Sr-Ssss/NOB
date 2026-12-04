import { useState } from 'preact/hooks';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { avatarDe, nomeDe } from '../5050/tv';
import { equipaDe, type Carta, type PrivadoMaquinas, type VistaMaquinas } from './regras';
import { Consola, ICONE_PAPEL, Postos, Segurar, Vigia, nomePapel, narracao, type PropsMaquinas } from './comuns';
import { AcabarPartida } from '../../ui/acabarPartida';
import { chaveSegurar } from '../../ui/acessibilidade';
import { OlhoSegredo, olhoFase } from '../../ui/olhoSegredo';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });

const Frase = ({ texto }: { texto: string }) => <h2 class="rm-frase">{texto}</h2>;

/** ecrã de espera: a frase + a vigia com o cometa (sem TV a consola já ocupa o resto do ecrã) */
const Espera = ({ texto, semTv }: { texto: string; semTv: boolean }) => (
  <>
    <Frase texto={texto} />
    {!semTv && <Vigia />}
  </>
);

/** lista de jogadores para escolher (Piloto ou alvo de poder) + Confirmar */
function Escolher({ sala, v, podem, tipo, enviar }: { sala: VistaSala; v: VistaMaquinas; podem: string[]; tipo: 'rm_piloto' | 'rm_poder'; enviar: Enviar }) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <>
      <div class="rm-lista">
        {v.participantes
          .filter((id) => v.vivos.includes(id))
          .map((id) => (
            <button key={id} class={'rm-linha' + (sel === id ? ' on' : '')} disabled={!podem.includes(id)} onClick={() => setSel(id)}>
              <Avatar n={avatarDe(sala, id)} tam={36} />
              <span>{nomeDe(sala, id)}</span>
            </button>
          ))}
      </div>
      <button class="botao grande" disabled={!sel} onClick={() => jogo(enviar, { tipo, alvo: sel })}>
        {t('rmConfirmar')}
      </button>
    </>
  );
}

function Cartas({ mao, tipo, enviar }: { mao: Carta[]; tipo: 'rm_descartar' | 'rm_escolher'; enviar: Enviar }) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <>
      <div class="rm-cartas">
        {mao.map((c, i) => (
          <button key={i} class={'rm-cartao' + (sel === i ? ' on' : '')} onClick={() => setSel(i)}>
            {c === 'R' ? '🔧' : '💥'}
            <small>{c === 'R' ? t('rmReparacao') : t('rmSabotagem')}</small>
          </button>
        ))}
      </div>
      <button class="botao grande" disabled={sel === null} onClick={() => jogo(enviar, { tipo, i: sel })}>
        {t('rmConfirmar')}
      </button>
    </>
  );
}

function Eu({ sala, v, eu, p, enviar }: { sala: VistaSala; v: VistaMaquinas; eu: string; p: PrivadoMaquinas | null; enviar: Enviar }) {
  // sem TV, a consola por baixo já conta o que se passa
  if (!v.participantes.includes(eu)) return sala.semTv ? null : <Espera texto={t('rmOlheTv')} semTv={false} />;
  if (!v.vivos.includes(eu)) return <Espera texto={'🚀 ' + t('rmEjetado')} semTv={sala.semTv} />;
  const espera = (texto: string) => <Espera texto={texto} semTv={sala.semTv} />;
  const cmd = eu === v.comandante;
  const pil = eu === v.piloto;
  const nome = (id: string | null) => (id ? nomeDe(sala, id) : '');
  switch (v.fase) {
    case 'carta':
      return espera(v.viram.includes(eu) ? t('rmEsperaVer') : t(chaveSegurar('rmCarta')));
    case 'nomear':
      if (!cmd) return espera(t('rmNomear', { nome: nome(v.comandante) }));
      return (
        <>
          <Frase texto={t('rmNomearEu')} />
          <Escolher key="pil" sala={sala} v={v} podem={v.vivos.filter((id) => id !== eu && !v.bloqueados.includes(id))} tipo="rm_piloto" enviar={enviar} />
        </>
      );
    case 'votar': {
      const voto = p?.voto;
      const vivos = v.vivos.length;
      return (
        <>
          <Frase texto={t('rmGoverno', { c: nome(v.comandante), p: nome(v.piloto) })} />
          <div class="rm-votar">
            <p>{t('rmAprovas')}</p>
            <button class={'sim' + (voto === true ? ' on' : '')} disabled={voto !== undefined} onClick={() => jogo(enviar, { tipo: 'rm_votar', sim: true })}>
              {t('rmSim')}
            </button>
            <button class={'nao' + (voto === false ? ' on' : '')} disabled={voto !== undefined} onClick={() => jogo(enviar, { tipo: 'rm_votar', sim: false })}>
              {t('rmNao')}
            </button>
          </div>
          <p class="centro rm-votaram">
            {t('rmVotaram', { n: v.votaram.length, t: vivos })}
            <span class="rm-leds">
              {v.vivos.map((id) => (
                <i key={id} class={v.votaram.includes(id) ? 'on' : ''} />
              ))}
            </span>
          </p>
        </>
      );
    }
    case 'comandante':
      if (cmd && p?.mao.length === 3)
        return (
          <>
            <Frase texto={'🤫 ' + t('rmDescarta')} />
            <Cartas key="d" mao={p.mao} tipo="rm_descartar" enviar={enviar} />
          </>
        );
      return espera('🤫 ' + t('rmEspera'));
    case 'piloto':
      if (pil && p?.mao.length === 2)
        return (
          <>
            <Frase texto={'🤫 ' + t('rmEscolhe')} />
            <Cartas key="e" mao={p.mao} tipo="rm_escolher" enviar={enviar} />
            {p.podeVetar && (
              <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'rm_vetar' })}>
                {t('rmVetar')}
              </button>
            )}
          </>
        );
      return espera('🤫 ' + t('rmEspera'));
    case 'veto':
      if (!cmd) return espera(t('rmVetoPedido'));
      return (
        <>
          <Frase texto={t('rmVetoPedido')} />
          <div class="linha">
            <button class="botao cresce" onClick={() => jogo(enviar, { tipo: 'rm_veto', aceita: true })}>
              {t('rmAceitar')}
            </button>
            <button class="botao sec cresce" onClick={() => jogo(enviar, { tipo: 'rm_veto', aceita: false })}>
              {t('rmRecusar')}
            </button>
          </div>
        </>
      );
    case 'poder':
      if (!cmd || !v.poder) return espera(narracao(sala, v));
      return (
        <>
          <Frase texto={t(('rmPoder_' + v.poder) as Chave)} />
          {v.poder === 'espiar' ? (
            <button class="botao grande" onClick={() => jogo(enviar, { tipo: 'rm_poder', alvo: null })}>
              {t('rmConfirmar')}
            </button>
          ) : (
            <Escolher key="poder" sala={sala} v={v} podem={v.vivos.filter((id) => id !== eu)} tipo="rm_poder" enviar={enviar} />
          )}
        </>
      );
    case 'ver': {
      const r = p?.resultado;
      if (!cmd || !r) return espera(narracao(sala, v));
      return (
        <>
          <Frase texto={t(chaveSegurar('rmVer'))} />
          <Segurar rotulo={v.poder === 'espiar' ? '👀' : '🔍'}>
            {r.tipo === 'espiar' ? (
              <div class="rm-cartas">
                {r.cartas.map((c, i) => (
                  <div key={i} class="rm-cartao">
                    {c === 'R' ? '🔧' : '💥'}
                  </div>
                ))}
              </div>
            ) : (
              <h2>{t(('rmEquipa_' + r.equipa) as Chave, { nome: nome(r.alvo) })}</h2>
            )}
          </Segurar>
          <button class="botao sec" style={{ marginTop: 80 }} onClick={() => jogo(enviar, { tipo: 'rm_visto' })}>
            {t('rmVisto')}
          </button>
        </>
      );
    }
    case 'discussao':
      return (
        <>
          <Espera texto={narracao(sala, v)} semTv={sala.semTv} />
          {sala.vipId === eu && (
            <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'rm_seguir' })}>
              {t('rmSeguir')}
            </button>
          )}
        </>
      );
    default:
      return espera(narracao(sala, v));
  }
}

/** Identidade: bolinha de cor + papel; Amotinados veem aliados e a IA; IA (5–6) vê os Amotinados */
function Identidade({ sala, eu, p, aberta, aoMostrar }: { sala: VistaSala; eu: string; p: PrivadoMaquinas | null; aberta?: boolean; aoMostrar?: () => void }) {
  if (!p) return null;
  const outros = [...p.aliados.map((id) => [id, 'amotinado'] as const), ...(p.ia ? [[p.ia, 'ia'] as const] : [])];
  return (
    <Segurar rotulo={t('rmIdentidade')} aberta={aberta} aoMostrar={aoMostrar}>
      <div class={'rm-id eq-' + p.papel}>
        <div class="rm-mon grande">
          <div class="rm-ecra">
            <Avatar n={avatarDe(sala, eu)} tam={110} />
            <h2>{ICONE_PAPEL[p.papel] + ' ' + nomePapel(p.papel)}</h2>
            <p>{t(('rmObj_' + p.papel) as Chave)}</p>
          </div>
          <span class="rm-mon-nome">{nomeDe(sala, eu)}</span>
        </div>
        {outros.length > 0 && (
          <div class="rm-aliados">
            <b>{t('rmAliadosTit')}</b>
            <div>
              {outros.map(([id, papel]) => (
                <span key={id} class={'eq-' + papel}>
                  <Avatar n={avatarDe(sala, id)} tam={44} />
                  {ICONE_PAPEL[papel] + ' ' + nomeDe(sala, id)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Segurar>
  );
}

export function TelemovelMaquinas({ sala, v, agora, eu, privado, enviar, idAberta }: PropsMaquinas & { eu: string; privado: PrivadoMaquinas | null; enviar: Enviar; idAberta?: boolean }) {
  const [ajuda, setAjuda] = useState(false);
  const fim = v.fase === 'fim';
  const papel = v.papeis[eu];
  const ganhei = fim && !!papel && equipaDe(papel) === v.vencedor;
  return (
    <div class="pag jogo-maquinas tel">
      <div class="topo">
        <span>{t('rmNome')}</span>
        <OlhoSegredo segredo={olhoFase(v.fase, ['carta', 'votar', 'comandante', 'piloto', 'veto', 'ver'], ['nomear', 'votos', 'entrou', 'poder', 'discussao'])} />
        <button class="chip" aria-label={t('comoJogar')} onClick={() => setAjuda(!ajuda)}>
          ⓘ
        </button>
        <AcabarPartida sala={sala} eu={eu} enviar={enviar} />
        {/* 'carta' não tem tempo: espera que todos vejam a identidade */}
        {!fim && v.fase !== 'carta' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
      </div>
      {ajuda && (
        <div class="cartao" onClick={() => setAjuda(false)}>
          <b>{t('rmNome')}</b> — {t('ajudaMaquinas', { segurar: t(chaveSegurar('idSegurar')) })}
        </div>
      )}
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      {fim ? (
        <>
          {v.participantes.includes(eu) && (
            <h1 class="pergunta">
              {ganhei ? t('rmGanhaste') : t('rmPerdeste')} · {t('rmPontos', { n: v.pontos[eu] ?? 0 })}
            </h1>
          )}
          {sala.semTv ? (
            <div class="palco-tel">
              <Postos sala={sala} v={v} compacto />
            </div>
          ) : (
            <p class="centro">{t('rmOlheTv')}</p>
          )}
          <PodioEscada sala={sala} podio={v.podio} />
          {sala.vipId === eu && (
            <div class="linha">
              <button class="botao cresce" onClick={() => enviar({ tipo: 'outra_vez', id: '' })}>
                {t('jogarOutraVez')}
              </button>
              <button class="botao sec" onClick={() => enviar({ tipo: 'menu', id: '' })}>
                {t('menu')}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <Eu sala={sala} v={v} eu={eu} p={privado} enviar={enviar} />
          {/* sem TV, um só ecrã: a consola (o que a TV mostraria) fica sempre por baixo; sem a narração, que a frase de cima já diz (vivos) */}
          {sala.semTv && (
            <div class="palco-tel">
              <Consola sala={sala} v={v} compacto semNarra={v.vivos.includes(eu)} />
            </div>
          )}
        </>
      )}
      {!fim && v.participantes.includes(eu) && v.fase !== 'ver' && (
        <Identidade sala={sala} eu={eu} p={privado} aberta={idAberta} aoMostrar={() => v.fase === 'carta' && !v.viram.includes(eu) && jogo(enviar, { tipo: 'rm_vi' })} />
      )}
    </div>
  );
}
