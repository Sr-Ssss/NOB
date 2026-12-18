import { useState } from 'preact/hooks';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { avatarDe, nomeDe } from '../5050/tv';
import { equipaDe, type Carta, type PrivadoMaquinas, type VistaMaquinas } from './regras';
import { Consola, ICONE_PAPEL, NaveHolo, Postos, Segurar, iconeNarra, nomePapel, narracao, type PropsMaquinas } from './comuns';
import { Firewall, Icone, type IconeNome } from './icones';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoMaquinas } from './info';
import { chaveSegurar } from '../../ui/acessibilidade';
import { olhoFase } from '../../ui/olhoSegredo';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });

const Frase = ({ texto, icone, verm }: { texto: string; icone?: IconeNome | null; verm?: boolean }) => (
  <h2 class={'rm-frase' + (verm ? ' verm' : '')}>
    {icone && <Icone nome={icone} />} {texto}
  </h2>
);

/** ecrã de espera: a frase + uma nave holográfica a flutuar (sem TV a consola já ocupa o resto do ecrã); `verm` = "Entrou um Vírus" a vermelho */
const Espera = ({ texto, icone, semTv, verm }: { texto: string; icone?: IconeNome | null; semTv: boolean; verm?: boolean }) => (
  <>
    <Frase texto={texto} icone={icone} verm={verm} />
    {!semTv && <NaveHolo />}
  </>
);

const IconeCarta = ({ c }: { c: Carta }) => <Icone nome={c === 'R' ? 'update' : 'virus'} tam={46} />;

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

/** tempo da carta a cair e a arder na firewall antes de seguir (pedido 17/12: "Bloqueie uma" + firewall a queimar) */
const T_QUEIMA = 900;

/** Comandante (3 cartas) e Piloto (2): toca na carta a bloquear; ao Confirmar ela cai na firewall e arde.
 *  O Piloto bloqueia uma e a outra entra (rm_escolher recebe a que entra). */
function Cartas({ mao, tipo, enviar }: { mao: Carta[]; tipo: 'rm_descartar' | 'rm_escolher'; enviar: Enviar }) {
  const [sel, setSel] = useState<number | null>(null);
  const [queima, setQueima] = useState(false);
  const confirmar = () => {
    if (sel === null || queima) return;
    const i = tipo === 'rm_escolher' ? mao.findIndex((_, k) => k !== sel) : sel;
    const seguir = () => jogo(enviar, { tipo, i });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return seguir();
    setQueima(true);
    window.setTimeout(seguir, T_QUEIMA);
  };
  return (
    <>
      <div class={'rm-cartas' + (queima ? ' queima' : '')}>
        {mao.map((c, i) => (
          <button key={i} class={'rm-cartao ' + (c === 'R' ? 'rep' : 'sab') + (sel === i ? ' on' : '')} disabled={queima} onClick={() => setSel(i)}>
            <IconeCarta c={c} />
            <small>{c === 'R' ? t('rmReparacao') : t('rmSabotagem')}</small>
          </button>
        ))}
      </div>
      <Firewall class="rm-firewall" />
      <button class="botao grande" disabled={sel === null || queima} onClick={confirmar}>
        {t('rmConfirmar')}
      </button>
    </>
  );
}

function Eu({ sala, v, eu, p, enviar }: { sala: VistaSala; v: VistaMaquinas; eu: string; p: PrivadoMaquinas | null; enviar: Enviar }) {
  // sem TV, a consola por baixo já conta o que se passa
  if (!v.participantes.includes(eu)) return sala.semTv ? null : <Espera texto={t('rmOlheTv')} semTv={false} />;
  if (!v.vivos.includes(eu)) return <Espera texto={t('rmEjetado')} icone="foguete" semTv={sala.semTv} />;
  const espera = (texto: string, icone?: IconeNome | null) => <Espera texto={texto} icone={icone} semTv={sala.semTv} />;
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
        /* votação: botões holográficos (o ecrã todo já é o holograma do braço, ver Nave) */
        <div class="rm-projecao">
          <Frase texto={t('rmGoverno', { c: nome(v.comandante), p: nome(v.piloto) })} />
          <div class="rm-votar">
            <p>{t('rmAprovas')}</p>
            {/* pode trocar o voto enquanto falta alguém (o último a votar fecha) */}
            <button class={'sim' + (voto === true ? ' on' : '')} disabled={voto === true} onClick={() => jogo(enviar, { tipo: 'rm_votar', sim: true })}>
              {t('rmSim')}
            </button>
            <button class={'nao' + (voto === false ? ' on' : '')} disabled={voto === false} onClick={() => jogo(enviar, { tipo: 'rm_votar', sim: false })}>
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
        </div>
      );
    }
    case 'comandante':
      if (cmd && p?.mao.length === 3)
        return (
          <>
            <Frase texto={t('rmDescarta')} icone="cadeado" />
            <Cartas key="d" mao={p.mao} tipo="rm_descartar" enviar={enviar} />
          </>
        );
      return espera(t('rmEspera'), 'cadeado');
    case 'piloto':
      if (pil && p?.mao.length === 2)
        return (
          <>
            <Frase texto={t('rmEscolhe')} icone="cadeado" />
            <Cartas key="e" mao={p.mao} tipo="rm_escolher" enviar={enviar} />
            {p.podeVetar && (
              <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'rm_vetar' })}>
                {t('rmVetar')}
              </button>
            )}
          </>
        );
      return espera(t('rmEspera'), 'cadeado');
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
      if (!cmd || !v.poder) return espera(narracao(sala, v), iconeNarra(v));
      return (
        <>
          <Frase texto={t(('rmPoder_' + v.poder) as Chave)} icone={iconeNarra(v)} />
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
      if (!cmd || !r) return espera(narracao(sala, v), iconeNarra(v));
      return (
        <>
          <Frase texto={t(chaveSegurar('rmVer'))} />
          <Segurar rotulo={<Icone nome={v.poder === 'espiar' ? 'olho' : 'lupa'} tam={30} />}>
            {r.tipo === 'espiar' ? (
              <div class="rm-cartas">
                {r.cartas.map((c, i) => (
                  <div key={i} class={'rm-cartao ' + (c === 'R' ? 'rep' : 'sab')}>
                    <IconeCarta c={c} />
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
          <Espera texto={narracao(sala, v)} icone={iconeNarra(v)} semTv={sala.semTv} />
          {sala.vipId === eu && (
            <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'rm_seguir' })}>
              {t('rmSeguir')}
            </button>
          )}
        </>
      );
    case 'entrou':
      return <Espera texto={narracao(sala, v)} icone={iconeNarra(v)} semTv={sala.semTv} verm={v.entrou?.carta === 'S'} />;
    default:
      return espera(narracao(sala, v), iconeNarra(v));
  }
}

/** Identidade: bolinha de cor + papel; Amotinados veem aliados e a IA; IA (5–6) vê os Amotinados */
function Identidade({ sala, eu, p, aberta, aoMostrar }: { sala: VistaSala; eu: string; p: PrivadoMaquinas | null; aberta?: boolean; aoMostrar?: () => void }) {
  if (!p) return null;
  const outros = [...p.aliados.map((id) => [id, 'amotinado'] as const), ...(p.ia ? [[p.ia, 'ia'] as const] : [])];
  return (
    <Segurar rotulo={t('rmIdentidade')} aberta={aberta} aoMostrar={aoMostrar}>
      <div class={'rm-id eq-' + p.papel}>
        {/* holograma projetado de uma base: cartão translúcido com riscas, cone de luz e projetor */}
        <div class="rm-holo">
          <div class="rm-holo-ecra">
            <Avatar n={avatarDe(sala, eu)} tam={110} />
            <span class="rm-holo-nome">{nomeDe(sala, eu)}</span>
            <h2>
              <Icone nome={ICONE_PAPEL[p.papel]} /> {nomePapel(p.papel)}
            </h2>
            <p>{t(('rmObj_' + p.papel) as Chave)}</p>
          </div>
          <div class="rm-holo-cone" />
          <div class="rm-holo-base" />
        </div>
        {outros.length > 0 && (
          <div class="rm-aliados">
            <b>{t('rmAliadosTit')}</b>
            <div>
              {outros.map(([id, papel]) => (
                <span key={id} class={'eq-' + papel}>
                  <Avatar n={avatarDe(sala, id)} tam={44} />
                  <span>
                    <Icone nome={ICONE_PAPEL[papel]} /> {nomeDe(sala, id)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Segurar>
  );
}

/** fundo fixo do telemóvel: o braço do teu robô (em baixo) com um projetor no pulso; o ecrã é o holograma azul que ele projeta (hexágonos, cone de luz) */
function Nave({ alarme }: { alarme: boolean }) {
  const cor = alarme ? '#ff5a48' : '#5ab8ff'; // vermelho no fim se os Amotinados ganharem
  return (
    <div class={'rm-nave' + (alarme ? ' alarme' : '')} aria-hidden="true">
      <svg viewBox="0 0 360 680" preserveAspectRatio="xMidYMax slice">
        <defs>
          <pattern id="rm-nv-hex" width="42" height="48" patternUnits="userSpaceOnUse">
            <path d="M21 0L42 12V36L21 48L0 36V12Z" fill="none" stroke={cor} stroke-width="1.2" opacity="0.28" />
          </pattern>
          <linearGradient id="rm-nv-holo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={cor} stop-opacity="0.22" />
            <stop offset="1" stop-color={cor} stop-opacity="0.08" />
          </linearGradient>
          <linearGradient id="rm-nv-cone" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color={cor} stop-opacity="0.55" />
            <stop offset="1" stop-color={cor} stop-opacity="0" />
          </linearGradient>
          <linearGradient id="rm-nv-braco" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#c7ced9" />
            <stop offset=".45" stop-color="#8d97ab" />
            <stop offset="1" stop-color="#4a5163" />
          </linearGradient>
        </defs>
        <rect width="360" height="680" fill="#0b0f19" />
        {/* holograma: ecrã grande translúcido com borda de luz */}
        <rect x="10" y="54" width="340" height="500" rx="26" fill="url(#rm-nv-holo)" />
        <rect x="10" y="54" width="340" height="500" rx="26" fill="url(#rm-nv-hex)" />
        <rect class="rm-nv-borda" x="10" y="54" width="340" height="500" rx="26" fill="none" stroke={cor} stroke-width="3" />
        {/* cone de luz do pulso até ao ecrã */}
        <path d="M150 606L30 554H330L210 606Z" fill="url(#rm-nv-cone)" />
        {/* braço do robô: antebraço com placas, rebites e um cabo */}
        <path d="M-10 616Q180 598 370 616V690H-10Z" fill="url(#rm-nv-braco)" stroke="#000" stroke-width="4" />
        <path d="M70 610V690M290 610V690" stroke="#000" stroke-width="3" opacity="0.5" />
        <path d="M-10 664Q100 650 160 668T370 660" fill="none" stroke="#000" stroke-width="10" />
        <path d="M-10 664Q100 650 160 668T370 660" fill="none" stroke="#e98a3a" stroke-width="6" />
        {[30, 110, 250, 330].map((x) => (
          <circle key={x} cx={x} cy="628" r="4" fill="#e9edf3" stroke="#000" stroke-width="1.5" />
        ))}
        {/* pulseira com o projetor */}
        <rect x="120" y="596" width="120" height="40" rx="10" fill="#2b3242" stroke="#000" stroke-width="3" />
        <rect x="140" y="604" width="80" height="8" rx="4" fill={cor} opacity="0.9" />
        <circle cx="180" cy="624" r="5" fill="#7fd39b" stroke="#000" stroke-width="1.5" />
      </svg>
    </div>
  );
}

export function TelemovelMaquinas({ sala, v, agora, eu, privado, enviar, idAberta }: PropsMaquinas & { eu: string; privado: PrivadoMaquinas | null; enviar: Enviar; idAberta?: boolean }) {
  const fim = v.fase === 'fim';
  const papel = v.papeis[eu];
  const ganhei = fim && !!papel && equipaDe(papel) === v.vencedor;
  return (
    <div class={'pag jogo-maquinas tel' + (fim && v.vencedor === 'amotinados' ? ' alarme' : '')}>
      <Nave alarme={fim && v.vencedor === 'amotinados'} />
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoMaquinas}
        segredo={olhoFase(v.fase, ['carta', 'votar', 'comandante', 'piloto', 'veto', 'ver'], ['nomear', 'votos', 'entrou', 'poder', 'discussao'])}
        // 'carta' não tem tempo: espera que todos vejam a identidade
        tempo={!fim && v.fase !== 'carta' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        pausa={v.restante !== null}
      />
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
