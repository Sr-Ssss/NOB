import { t } from '../core/i18n';
import type { AcaoSala, VistaSala } from '../core/sala';
import { createContext, type ComponentChildren } from 'preact';
import { useContext, useState } from 'preact/hooks';
import { Boneco } from './comuns';
import { Confirmar } from './confirmar';
import { Qr } from './qr';
import { SvgCoroa, SvgRobo } from './iconesMenu';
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
 * O líder tocou num jogador (humano) no lobby, ou em si próprio: "Tornar TV" (com popup a explicar) e expulsar.
 * `eu`: é o próprio líder (não se expulsa). A liderança passa-se no "Líder" (coroa) do topo (`EscolherLider`).
 */
export function PopupJogador({ j, eu, vista, enviar, fechar }: { j: J; eu: boolean; vista: VistaSala; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const [confirmar, setConfirmar] = useState<'tv' | 'expulsar' | null>(null);
  if (confirmar === 'expulsar')
    return <Confirmar texto={t('mbExpulsarConfirma', { nome: j.nome })} sim={t('mbExpulsar')} aoSim={() => enviar({ tipo: 'expulsar', id: '', alvo: j.id })} fechar={fechar} />;
  if (confirmar === 'tv') {
    const texto = (eu ? t('lbTvExplicaEu') : t('lbTvExplica', { nome: j.nome })) + (vista.semTv ? '' : ' ' + t('lbTvSubstitui'));
    return <Confirmar texto={texto} sim={t('confirmar')} aoSim={() => enviar({ tipo: 'tornar_tv', id: '', alvo: j.id })} fechar={fechar} />;
  }
  // a TV precisa de alguém que fique a jogar
  const outros = vista.jogadores.some((x) => x.ligado && !x.bot && x.id !== j.id);
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={j.nome} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Boneco j={j} tam={72} />
        </div>
        {j.ligado && outros && !vista.novaTv && (
          <button class="botao" style={{ width: '100%', marginTop: 12 }} onClick={() => setConfirmar('tv')}>
            <Icone n="tv" /> {t('lbTornarTv')}
          </button>
        )}
        {!eu && (
          <button class="botao sec" style={{ width: '100%', marginTop: 8 }} onClick={() => setConfirmar('expulsar')}>
            <Icone n="expulsar" /> {t('mbExpulsar')}
          </button>
        )}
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

/** "Líder" (coroa) no topo: a lista da sala, e o escolhido passa a ser o líder (o atual deixa de ser) */
export function EscolherLider({ vista, eu, enviar, fechar }: { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void; fechar: () => void }) {
  const outros = vista.jogadores.filter((j) => j.id !== eu && j.ligado && !j.bot && !(vista.expulsos ?? []).includes(j.id));
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={t('lbEscolherLider')} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <SvgCoroa /> {t('lbEscolherLider')}
        </h3>
        {outros.length ? (
          <div class="fila-bonecos">
            {outros.map((j) => (
              <button
                key={j.id}
                class="escolha-boneco"
                aria-label={j.nome}
                onClick={() => {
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
        <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={fechar}>
          {t('cancelar')}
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
