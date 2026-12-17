import { t } from '../core/i18n';
import { jogoAtivo, type AcaoSala, type VistaSala } from '../core/sala';
import { createContext, type ComponentChildren } from 'preact';
import { useContext, useState } from 'preact/hooks';
import { Boneco } from './comuns';
import { Confirmar } from './confirmar';
import { Qr } from './qr';
import { SvgCafe, SvgCoroa, SvgOlho, SvgRobo } from './iconesMenu';
import { Icone } from './icones';
import { tx } from './ligacaoTextos';
import { useSomAoMostrar } from './sons';

/** partilhar: menu do sistema (WhatsApp, SMS…); sem ele, copia o link. true = copiou */
async function partilharLink(link: string): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'NOB', text: tx('convite'), url: link });
      return false;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false; // fechou o menu
    }
  }
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch {
    return false;
  }
}

const SvgPartilhar = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
  </svg>
);

/**
 * Quem pode estar na party (src/core/membros.ts, auditoria T8), no telemóvel:
 * - o líder fecha/abre a party no lobby, e toca num jogador para passar a liderança ou expulsar;
 * - em jogo, o líder tem "Jogadores" para expulsar (conta como uma saída: src/core/saidas.ts);
 * - quem foi expulso, ou ficou à porta de uma party fechada, vê um aviso claro.
 */

type J = VistaSala['jogadores'][number];

/**
 * O líder tocou num jogador (humano) no lobby: expulsar. Passar a coroa e Tornar TV estão no botão da coroa (`MenuCoroa`).
 */
export function PopupJogador({ j, enviar, fechar }: { j: J; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [confirmar, setConfirmar] = useState(false);
  if (confirmar)
    return <Confirmar texto={t('mbExpulsarConfirma', { nome: j.nome })} sim={t('mbExpulsar')} aoSim={() => enviar({ tipo: 'expulsar', id: '', alvo: j.id })} fechar={fechar} />;
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={j.nome} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Boneco j={j} tam={72} />
        </div>
        <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={() => setConfirmar(true)}>
          <Icone n="expulsar" /> {t('mbExpulsar')}
        </button>
        <button class="botao sec" style={{ width: '100%', marginTop: 8 }} onClick={fechar}>
          {t('fechar')}
        </button>
      </div>
    </div>
  );
}

/**
 * O líder tocou num bot no lobby: interruptor "IA jogável" (ligado por defeito; bolinha verde = ligada,
 * cinzenta = desligada; src/core/ia.ts) e Expulsar. Com a IA ligada o bot joga sozinho.
 */
export function PopupBot({ j, enviar, fechar }: { j: J; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [remover, setRemover] = useState(false);
  if (remover) return <Confirmar texto={t('botRemover', { nome: j.nome })} sim={t('mbExpulsar')} aoSim={() => enviar({ tipo: 'bot_del', id: '', bot: j.id })} fechar={fechar} />;
  const ia = !!j.ia;
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={j.nome} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Boneco j={j} tam={72} marca={<SvgRobo ligado={ia} />} />
        </div>
        <button class={'interruptor-ia' + (ia ? ' on' : '')} role="switch" aria-checked={ia} onClick={() => enviar({ tipo: 'bot_ia', id: '', bot: j.id, ia: !ia })}>
          <span class="bolinha-ia" aria-hidden="true" />
          <span class="cresce">{t('botIa')}</span>
          <span class="mini">{ia ? t('botIaOn') : t('botIaOff')}</span>
        </button>
        <p class="mini" style={{ margin: '4px 0 0' }}>{ia ? t('botIaDicaOn') : t('botIaDicaOff')}</p>
        <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={() => setRemover(true)}>
          <Icone n="expulsar" /> {t('mbExpulsar')}
        </button>
        <button class="botao sec" style={{ width: '100%', marginTop: 8 }} onClick={fechar}>
          {t('fechar')}
        </button>
      </div>
    </div>
  );
}

/** cadeado ao lado do código: o líder fecha / abre a party; os outros só veem o cadeado quando está fechada */
export function CadeadoParty({ vista, lider, enviar }: { vista: VistaSala; lider: boolean; enviar: (a: AcaoSala) => void }) {
  const rotulo = vista.fechada ? t('mbAbrir') : t('mbFechar');
  if (!lider)
    return vista.fechada ? (
      <span class="chip on cadeado" role="img" aria-label={t('mbFechadaTv')} title={t('mbFechadaDica')}>
        <Icone n="cadeado" />
      </span>
    ) : null;
  return (
    <button class={'chip cadeado' + (vista.fechada ? ' on' : '')} onClick={() => enviar({ tipo: 'fechar', id: '', fechada: !vista.fechada })} aria-pressed={!!vista.fechada} aria-label={rotulo} title={rotulo}>
      <Icone n={vista.fechada ? 'cadeado' : 'aberto'} />
    </button>
  );
}

/**
 * Botão da coroa no topo (só o líder): grelha 2×2 "Passar a coroa", "Tornar TV", "Café com leite" e "Plateia" (17/12);
 * cada uma abre a lista dos jogadores. Na TV o líder pode escolher-se a si próprio (esta tela vira a TV),
 * desde que fique pelo menos outra pessoa a jogar.
 */
export function MenuCoroa({ vista, eu, enviar, fechar }: { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [modo, setModo] = useState<'menu' | 'lider' | 'tv' | 'cafe' | 'plateia'>('menu');
  const [tvPara, setTvPara] = useState<J | null>(null);
  const humanos = vista.jogadores.filter((j) => j.ligado && !j.bot && !(vista.expulsos ?? []).includes(j.id));
  if (tvPara) {
    const texto = (tvPara.id === eu ? t('lbTvExplicaEu') : t('lbTvExplica', { nome: tvPara.nome })) + (vista.semTv ? '' : ' ' + t('lbTvSubstitui'));
    return <Confirmar texto={texto} sim={t('confirmar')} aoSim={() => enviar({ tipo: 'tornar_tv', id: '', alvo: tvPara.id })} fechar={fechar} />;
  }
  const lista = modo === 'lider' ? humanos.filter((j) => j.id !== eu) : humanos;
  const titulo = modo === 'lider' ? t('lbEscolherLider') : modo === 'tv' ? t('lbQuemTv') : modo === 'cafe' ? t('lbCafe') : modo === 'plateia' ? t('lbPlateia') : t('lbCoroa');
  const foraDeJogo = !jogoAtivo(vista);
  // plateia / café com leite (17/12): lista dos que estão na party (bots incluídos, para testar); um exclui o outro
  const marcaveis = vista.jogadores.filter((j) => j.ligado && !(vista.expulsos ?? []).includes(j.id));
  const alternar = (j: J, m: 'plateia' | 'cafe') => {
    const outra = m === 'plateia' ? 'cafe' : 'plateia';
    if (!j[m] && j[outra]) enviar({ tipo: 'marcar', id: '', alvo: j.id, marca: outra, valor: false });
    enviar({ tipo: 'marcar', id: '', alvo: j.id, marca: m, valor: !j[m] });
  };
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {modo === 'tv' ? <Icone n="tv" /> : modo === 'cafe' ? <SvgCafe /> : modo === 'plateia' ? <SvgOlho /> : <SvgCoroa />} {titulo}
        </h3>
        {modo === 'menu' ? (
          <>
            {/* 2×2 (17/12): coroa, TV, café com leite, plateia; cada um abre a lista dos bonecos */}
            <div class="coroa-grelha">
              <button class="botao" onClick={() => setModo('lider')}>
                <SvgCoroa />
                <span>{t('lbPassarCoroa')}</span>
              </button>
              {!vista.novaTv && (
                <button class="botao" onClick={() => setModo('tv')}>
                  <Icone n="tv" />
                  <span>{t('lbTornarTv')}</span>
                </button>
              )}
              {foraDeJogo && (
                <button class="botao" onClick={() => setModo('cafe')}>
                  <SvgCafe />
                  <span>{t('lbCafe')}</span>
                </button>
              )}
              {foraDeJogo && (
                <button class="botao" onClick={() => setModo('plateia')}>
                  <SvgOlho />
                  <span>{t('lbPlateia')}</span>
                </button>
              )}
            </div>
            {foraDeJogo && (
              <button class="def-linha" role="switch" aria-checked={!!vista.plateiaNovos} onClick={() => enviar({ tipo: 'plateia_novos', id: '', valor: !vista.plateiaNovos })}>
                <span class="def-txt">{t('lbPlateiaNovos')}</span>
                <span class={'def-int' + (vista.plateiaNovos ? ' on' : '')} aria-hidden="true" />
              </button>
            )}
          </>
        ) : modo === 'cafe' || modo === 'plateia' ? (
          <>
            <p class="mini" style={{ margin: '0 0 8px' }}>{t(modo === 'cafe' ? 'lbCafeDica' : 'lbPlateiaDica')}</p>
            <div class="fila-bonecos marcar-bonecos">
              {marcaveis.map((j) => (
                <button key={j.id} class={'escolha-boneco' + (j[modo] ? ' on' : '')} aria-pressed={!!j[modo]} aria-label={j.nome} onClick={() => alternar(j, modo)}>
                  <Boneco j={j} tam={56} marca={j.plateia ? <SvgOlho /> : j.cafe ? <SvgCafe /> : undefined} />
                </button>
              ))}
            </div>
          </>
        ) : lista.length ? (
          <div class="fila-bonecos">
            {lista.map((j) => (
              <button
                key={j.id}
                class={'escolha-boneco' + (j.id === eu ? ' eu' : '')}
                aria-label={j.id === eu ? `${j.nome} (${t('lbEu')})` : j.nome}
                onClick={() => {
                  if (modo === 'tv') return setTvPara(j);
                  enviar({ tipo: 'lideranca', id: '', para: j.id });
                  fechar();
                }}
              >
                <Boneco j={j} tam={56} />
              </button>
            ))}
          </div>
        ) : (
          <p class="mini">{t('lbSemOutros')}</p>
        )}
        <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={modo === 'menu' ? fechar : () => setModo('menu')}>
          {modo === 'menu' ? t('cancelar') : t('voltar')}
        </button>
      </div>
    </div>
  );
}

/** tocar no código da party: o QR + o código em grande + ✕ */
export function PopupCodigo({ codigo, link, fechar }: { codigo: string; link: string; fechar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro popup-codigo" role="dialog" aria-modal="true" aria-label={t('codigoParty')} onClick={(e) => e.stopPropagation()}>
        <div class="topo">
          <span />
          <button class="botao-icone" onClick={fechar} aria-label={t('fechar')} title={t('fechar')}>
            ✕
          </button>
        </div>
        <Qr texto={link} tam={240} />
        <div class="codigo-grande">{codigo}</div>
        <p class="mini">{t('lbQrDica')}</p>
        {/* o link leva a impressão da TV (como o QR): quem o recebe entra sem escrever o código */}
        <button class="botao partilhar" onClick={() => void partilharLink(link).then(setCopiado)}>
          <SvgPartilhar />
          {copiado ? tx('copiado') : tx('partilhar')}
        </button>
      </div>
    </div>
  );
}

/** em jogo, só o líder: expulsar alguém a meio (o jogo segue sem ele, como numa saída) */
type Gerir = { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void };

/** a sala do líder em jogo (posto em src/jogar/Jogar.tsx → EcraJogador), para o menu de pausa mostrar "Jogadores" */
export const CtxGerir = createContext<Gerir | null>(null);

function quemGerir({ vista, eu }: Gerir) {
  const expulsos = vista.expulsos ?? [];
  const outros = vista.jogadores.filter((j) => j.id !== eu && !j.bot && !expulsos.includes(j.id));
  const temIa = vista.jogadores.some((j) => j.bot && j.ia);
  return { outros, temIa, pode: vista.vipId === eu && (outros.length > 0 || temIa) };
}

/** o menu de pausa (src/ui/acabarPartida.tsx) mostra "Jogadores" só se houver quem gerir */
export function useGerir(): Gerir | null {
  const c = useContext(CtxGerir);
  return c && quemGerir(c).pode ? c : null;
}

/** "Jogadores" do líder (dentro do menu de pausa): expulsar a meio e recarregar os bots com IA */
export function PainelJogadores(p: Gerir) {
  const { enviar } = p;
  const { outros, temIa } = quemGerir(p);
  const [alvo, setAlvo] = useState<J | null>(null);
  const [recarregou, setRecarregou] = useState(false);
  return (
    <div class="gerir-jogadores">
      {outros.map((j) => (
        <div key={j.id} class="linha-jogador">
          <span>{j.nome}</span>
          <button class="chip" onClick={() => setAlvo(j)}>
            <Icone n="expulsar" /> {t('mbExpulsar')}
          </button>
        </div>
      ))}
      {temIa && (
        <button
          class="botao sec recarregar-bots"
          style={{ width: '100%', marginTop: 8 }}
          onClick={() => {
            enviar({ tipo: 'bots_recarregar', id: '' });
            setRecarregou(true);
            setTimeout(() => setRecarregou(false), 1500);
          }}
        >
          <Icone n={recarregou ? 'feito' : 'recarregar'} /> {recarregou ? t('botsRecarregados') : t('botsRecarregar')}
        </button>
      )}
      {alvo && (
        <Confirmar texto={t('mbExpulsarConfirma', { nome: alvo.nome })} sim={t('mbExpulsar')} aoSim={() => enviar({ tipo: 'expulsar', id: '', alvo: alvo.id })} fechar={() => setAlvo(null)} />
      )}
    </div>
  );
}

/**
 * Fui expulso, ou fiquei à porta de uma party fechada? Devolve o ecrã do aviso (ou null).
 * À porta, o telemóvel continua a pedir para entrar (useCliente): se o líder abrir, entra sozinho.
 * `aparelho` = o meu id deste aparelho; `eu` = o meu id de jogador (aliases).
 */
export function avisoPorta(vista: VistaSala, aparelho: string, eu: string) {
  const expulsos = vista.expulsos ?? [];
  if (expulsos.includes(aparelho) || expulsos.includes(eu)) return <Aviso texto={t('mbExpulso')} />;
  const dentro = vista.jogadores.some((j) => j.id === eu);
  if (!dentro && vista.fechada && (vista.barrados ?? []).includes(aparelho))
    return (
      <Aviso
        texto={
          <>
            <Icone n="cadeado" /> {t('mbBarrado')}
          </>
        }
      />
    );
  return null;
}

function Aviso({ texto }: { texto: ComponentChildren }) {
  useSomAoMostrar('erro');
  return (
    <div class="pag centro">
      <p class="aviso" role="alert" style={{ marginTop: 80, fontSize: 22 }}>
        {texto}
      </p>
      <a href="#/" class="botao sec" style={{ textDecoration: 'none' }}>
        ← {t('voltar')}
      </a>
    </div>
  );
}
