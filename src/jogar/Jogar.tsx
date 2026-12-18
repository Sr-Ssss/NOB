import { useEffect, useState } from 'preact/hooks';
import { useSomAoSubir } from '../ui/sons';
import { useCliente, type Entrada } from '../core/ligacao';
import { CODIGO_VALIDO, idAleatorio, meuId, paramsHash } from '../core/ids';
import { t, usarIdioma } from '../core/i18n';
import { Icone } from '../ui/icones';
import { MAX_NOME, N_AVATARES, PREFIXO_BOT, ehNomeTv, minhaMarca, type AcaoSala, type Tecla, type VistaSala } from '../core/sala';
import { Avatar, Boneco } from '../ui/comuns';
import { emCurso } from '../jogos/ecras';
import { MenuJogos, Preparar } from './MenuJogos';
import { AvisosSaidas } from '../ui/saidas';
import { VeuPausa } from '../ui/acabarPartida';
import { CadeadoParty, CtxGerir, MenuCoroa, PopupBot, PopupCodigo, PopupJogador, avisoPorta } from '../ui/membros';
import { linkJogar } from '../ui/qr';
import { SvgCafe, SvgComando, SvgCoroa, SvgLapis, SvgOlho, SvgPlay, SvgRobo, SvgSeta, SvgTri, SvgTv, SvgVoltar, marcaJogador } from '../ui/iconesMenu';
import { EcraAbertura } from '../ui/abertura';
import { PlacarTorneio, Roleta, Votacao, textosDoModo } from '../ui/modos';
import { nomeBoneco } from '../ui/bonecos';
import { BotaoDesenhar } from '../ui/desenharPlateia';
import { vibrar } from '../ui/acessibilidade';
import { tx } from '../ui/ligacaoTextos';
import { esquecerParty, marcarParty } from '../core/partyAtual';
import { Confirmar } from '../ui/confirmar';

/** tags dos bots que este aparelho criou (o líder precisa delas para "és tu o autor") */
function tagsBots(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem('nob.bots') ?? '{}');
  } catch {
    return {};
  }
}

function novoBot(enviar: (a: AcaoSala) => void) {
  const bot = PREFIXO_BOT + idAleatorio();
  const tag = idAleatorio();
  try {
    sessionStorage.setItem('nob.bots', JSON.stringify({ ...tagsBots(), [bot]: tag }));
  } catch {
    /* sem armazenamento: só perde o "és tu o autor" do bot */
  }
  enviar({ tipo: 'bot_add', id: '', bot, tag });
}

/** quanto se espera por uma party que não responde antes de dizer "não encontrada" */
/** rede fraca (4G má, Wi-Fi cheia): ligar ao canal pode levar mais de 10 s */
const ESPERA_PARTY = 15_000;

/** true quando `esperando` já dura `ms` seguidos (volta a false assim que deixa de esperar) */
function useEsgotado(esperando: boolean, ms: number): boolean {
  const [esgotou, setEsgotou] = useState(false);
  useEffect(() => {
    setEsgotou(false);
    if (!esperando) return;
    const id = setTimeout(() => setEsgotou(true), ms);
    return () => clearTimeout(id);
  }, [esperando, ms]);
  return esperando && esgotou;
}

const chaveEu = () => 'nob.eu' + (paramsHash().get('eu') ?? '');

function guardado(): { nome?: string; avatar?: number } {
  try {
    return JSON.parse(localStorage.getItem(chaveEu()) ?? '{}');
  } catch {
    return {};
  }
}

export function guardar(e: Entrada) {
  try {
    localStorage.setItem(chaveEu(), JSON.stringify({ nome: e.nome, avatar: e.avatar }));
  } catch {
    /* sem armazenamento */
  }
}

/** grelha 3×6 de bonecos; os já escolhidos na party ficam esbatidos */
function GrelhaBonecos({ escolhido, ocupados, aoEscolher }: { escolhido: number; ocupados: number[]; aoEscolher: (n: number) => void }) {
  return (
    <div class="grelha-bonecos">
      {Array.from({ length: N_AVATARES }, (_, i) => {
        const ocupado = ocupados.includes(i) && i !== escolhido;
        return (
          <button
            key={i}
            type="button"
            class={'escolha-boneco' + (escolhido === i ? ' on' : '')}
            disabled={ocupado}
            aria-pressed={escolhido === i}
            aria-label={nomeBoneco(i)}
            onClick={() => aoEscolher(i)}
          >
            <Avatar n={i} tam={64} />
          </button>
        );
      })}
    </div>
  );
}

/** bonecos por página na grelha 3×3 da escolha */
const POR_PAG = 9;

/** Escolha do boneco (10/12, estilo do lobby "espera B"): boneco grande + nome, grelha, Entrar */
export function EscolherBoneco({ vista, eu, aoEntrar }: { vista: VistaSala; eu: string; aoEntrar: (e: Entrada) => void }) {
  const g = guardado();
  // plateia nova (opção do líder): pode repetir bonecos, só o nome é que não
  const ocupados = vista.plateiaNovos && !vista.jogadores.some((j) => j.id === eu) ? [] : vista.jogadores.filter((j) => j.id !== eu).map((j) => j.avatar);
  // (um desenho da plateia, n ≥ 18, não conta: escolhe-se um dos 18)
  const livre = (n: number | undefined) => (n !== undefined && n < N_AVATARES && !ocupados.includes(n) ? n : Array.from({ length: N_AVATARES }, (_, i) => i).find((i) => !ocupados.includes(i)) ?? 0);
  const [avatar, setAvatar] = useState(livre(g.avatar));
  const [nome, setNome] = useState(g.nome ?? '');
  const nPags = Math.ceil(N_AVATARES / POR_PAG);
  const [pag, setPag] = useState(() => Math.floor(avatar / POR_PAG));
  const ok = nome.trim().length > 0;
  const [avisoTv, setAvisoTv] = useState(false);
  const entrarJa = () => aoEntrar({ nome: nome.trim(), avatar, tag: idAleatorio() });
  // (17/12) o nome "tv" numa party sem TV transforma este aparelho na TV: avisa antes
  const entrar = () => ok && (vista.semTv && ehNomeTv(nome) && !vista.jogadores.some((j) => j.id === eu) ? setAvisoTv(true) : entrarJa());
  return (
    <>
    {avisoTv && <Confirmar texto={t('nomeTvAviso')} sim={t('nomeTvSim')} nao={t('nomeTvNao')} aoSim={entrarJa} fechar={() => setAvisoTv(false)} />}
    <form
      class="pag lobby-b boneco-b"
      onSubmit={(e) => {
        e.preventDefault();
        entrar();
      }}
    >
      {/* "escolher boneco" (10/12): ← · código; eu em grande + nome com lápis ao meio; grelha; Entrar em baixo */}
      <div class="topo lobby-topo">
        <a href="#/" class="chip so-icone" aria-label={t('voltar')} title={t('voltar')}>
          <SvgSeta />
        </a>
        {vista.codigo ? (
          <span class="codigo-chip">
            <span class="codigo-btn">{vista.codigo}</span>
          </span>
        ) : (
          <span />
        )}
        <span class="so-icone" />
      </div>
      <div class="lobby-centro">
        {/* palco (17/12): o escolhido balança e pisca; muda com um pulo (key) */}
        <div class="palco">
          <div class="palco-boneco" key={avatar}>
            <Avatar n={avatar} tam={140} />
          </div>
        </div>
        <label class="nome-lapis">
          <input class="nome-grande" value={nome} maxLength={MAX_NOME} placeholder={t('nome')} aria-label={t('nome')} onInput={(e) => setNome(e.currentTarget.value)} />
          <SvgLapis />
        </label>
        {vista.fechada && (
          <p class="aviso" role="status">
            <Icone n="cadeado" /> {t('mbFechadaAviso')}
          </p>
        )}
        {/* grelha 3×3 parada (sem-anim tira o piscar, src/ui/piscar.ts) com seta grande para a outra página (17/12) */}
        <div class="paginas-bonecos">
          <span class="seta-pag-vaga">
            {pag > 0 && (
              <button type="button" class="seta-pag" aria-label={t('anterior')} onClick={() => setPag(pag - 1)}>
                <SvgTri rot={180} />
              </button>
            )}
          </span>
          <div class="grelha-bonecos grelha-3 sem-anim" role="group" aria-label={t('escolherBoneco')}>
            {Array.from({ length: POR_PAG }, (_, k) => pag * POR_PAG + k)
              .filter((i) => i < N_AVATARES)
              .map((i) => (
                <button
                  key={i}
                  type="button"
                  class={'escolha-boneco' + (avatar === i ? ' on' : '')}
                  disabled={ocupados.includes(i) && i !== avatar}
                  aria-pressed={avatar === i}
                  aria-label={nomeBoneco(i)}
                  onClick={() => setAvatar(i)}
                >
                  <Avatar n={i} tam={64} />
                </button>
              ))}
          </div>
          <span class="seta-pag-vaga">
            {pag < nPags - 1 && (
              <button type="button" class="seta-pag" aria-label={t('seguinte')} onClick={() => setPag(pag + 1)}>
                <SvgTri />
              </button>
            )}
          </span>
        </div>
      </div>
      <button class="botao grande" type="submit" disabled={!ok}>
        {t('entrar')}
      </button>
    </form>
    </>
  );
}

/** `rot`: rotação do triângulo (graus); sem ela é o OK */
const TECLAS: { tecla: Tecla; rot?: number; area: string }[] = [
  { tecla: 'cima', rot: -90, area: 'c' },
  { tecla: 'esq', rot: 180, area: 'e' },
  { tecla: 'ok', area: 'o' },
  { tecla: 'dir', rot: 0, area: 'd' },
  { tecla: 'baixo', rot: 90, area: 'b' },
];

/** nome das setas para leitores de ecrã */
const NOME_TECLA: Partial<Record<Tecla, string>> = { cima: '↑', baixo: '↓', esq: '←', dir: '→', ok: 'OK' };

/** comando virtual da TV (só o líder) */
function Comando({ enviar, fechar, codigo }: { enviar: (a: AcaoSala) => void; fechar: () => void; codigo: string }) {
  const tecla = (k: Tecla) => {
    try {
      vibrar(15);
    } catch {
      /* sem vibração */
    }
    enviar({ tipo: 'comando', id: '', tecla: k });
  };
  return (
    <div class="pag">
      <div class="topo">
        <button class="chip" onClick={() => tecla('recarregar')}>
          ⟳ {t('recarregar')}
        </button>
        <button class="chip" onClick={fechar}>
          ✕ {t('sairComando')}
        </button>
      </div>
      <div class="comando">
        <div class="dpad">
          {TECLAS.map((k) => (
            <button key={k.tecla} class={'tecla' + (k.tecla === 'ok' ? ' ok' : '')} style={{ gridArea: k.area }} aria-label={NOME_TECLA[k.tecla]} onClick={() => tecla(k.tecla)}>
              {k.rot === undefined ? 'OK' : <SvgTri rot={k.rot} />}
            </button>
          ))}
        </div>
        <div class="linha" style={{ justifyContent: 'center' }}>
          <button class="tecla larga" onClick={() => tecla('voltar')}>
            <SvgVoltar /> {t('voltar')}
          </button>
          <button class="tecla larga" onClick={() => tecla('menu')}>
            ☰ {t('menu')}
          </button>
        </div>
      </div>
      <div class="rodape-codigo">{codigo}</div>
    </div>
  );
}

/**
 * Lobby do telemóvel (20/11): em cima Sair · código (tocar → QR) + cadeado · coroa Líder (tocar → escolher outro);
 * o meu boneco com lápis e o nome; a party (o líder toca num jogador → Tornar TV / Expulsar) com "+robô" no fim;
 * Pronto; e, para o líder, "Escolher jogo" (e o comando, se há TV).
 */
function Lobby({ vista, eu, entrada, mudar, enviar, impressao }: { vista: VistaSala; eu: string; entrada: Entrada; mudar: (e: Entrada) => void; enviar: (a: AcaoSala) => void; impressao?: () => string }) {
  const [popup, setPopup] = useState(false);
  // plateia: tocar no meu boneco abre a tela do desenho (não há bonecos para escolher)
  const [desenhar, setDesenhar] = useState(false);
  const [comando, setComando] = useState(false);
  const [menu, setMenu] = useState(false);
  const [qr, setQr] = useState(false);
  const [lideres, setLideres] = useState(false);
  const [nome, setNome] = useState(entrada.nome);
  const meu = vista.jogadores.find((j) => j.id === eu);
  const souLider = vista.vipId === eu;
  const lider = vista.jogadores.find((j) => j.id === vista.vipId);
  const outros = vista.jogadores.filter((j) => j.id !== eu);
  /** jogador em que o líder tocou (também ele próprio): Tornar TV, expulsar, ou tirar o bot (src/ui/membros.tsx) */
  const [tocado, setTocado] = useState<string | null>(null);
  const jTocado = souLider ? vista.jogadores.find((j) => j.id === tocado) : undefined;
  // "entrou alguém": com TV toca só na TV (src/tv/Tv.tsx), para não tocar em todos os celulares ao mesmo tempo
  useSomAoSubir('entrar', vista.jogadores.length, vista.semTv);

  if (menu) return <MenuJogos vista={vista} enviar={enviar} fechar={() => setMenu(false)} lider={souLider} />;
  if (comando) return <Comando enviar={enviar} fechar={() => setComando(false)} codigo={vista.codigo} />;

  const gravarNome = () => {
    const n = nome.trim();
    if (n && n !== entrada.nome) mudar({ ...entrada, nome: n });
    else setNome(meu?.nome ?? entrada.nome);
  };

  return (
    <div class="pag lobby-b">
      {/* "espera B" (10/12): pouco texto; topo = ← · código (+cadeado, + TV ligada) · coroa (líder passa a liderança) */}
      <div class="topo lobby-topo">
        <a href="#/" class="chip so-icone" aria-label={t('sair')} title={t('sair')}>
          <SvgSeta />
        </a>
        <div class="codigo-chip">
          <button class="codigo-btn" onClick={() => setQr(true)} aria-label={t('lbMostrarCodigo')} title={t('lbMostrarCodigo')}>
            {vista.codigo}
            {!vista.semTv && !vista.novaTv && (
              <span class="tv-ok" title={t('lbTvLigada')} aria-label={t('lbTvLigada')}>
                <SvgTv />
              </span>
            )}
          </button>
          <CadeadoParty vista={vista} lider={souLider} enviar={enviar} />
        </div>
        {souLider ? (
          <button class="chip on so-icone" onClick={() => setLideres(true)} aria-label={t('lbCoroa')} title={t('lbCoroa')}>
            <SvgCoroa />
          </button>
        ) : (
          <span class="so-icone" aria-hidden="true" />
        )}
      </div>
      {vista.novaTv && (
        <p class="aviso" role="status">
          <Icone n="tv" /> {t('lbTvALigar')}
        </p>
      )}

      {/* centro: eu em grande (coroa se for o líder), nome com lápis, a party, e (jogador) quem está a escolher */}
      <div class="lobby-centro">
        <button class="meu-boneco" onClick={() => (meu?.plateia ? setDesenhar(true) : setPopup(true))} aria-label={meu?.plateia ? t('lbDesenhar') : t('escolherBoneco')}>
          {souLider && (
            <span class="coroa-eu">
              <SvgCoroa />
            </span>
          )}
          <Avatar n={meu?.avatar ?? entrada.avatar} tam={150} />
          {/* plateia / café com leite (17/12): selo no meu boneco */}
          {/* café com leite: só o líder vê (18/12) */}
          {(meu?.plateia || (meu?.cafe && souLider)) && <span class="selo-eu">{meu.plateia ? <SvgOlho /> : <SvgCafe />}</span>}
        </button>
        <label class="nome-lapis">
          <input
            class="nome-grande"
            value={nome}
            maxLength={MAX_NOME}
            aria-label={t('nome')}
            onInput={(e) => setNome(e.currentTarget.value)}
            onBlur={gravarNome}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <SvgLapis />
        </label>
        {(meu?.plateia || (meu?.cafe && souLider)) && <p class="mini selo-txt">{meu.plateia ? t('lbPlateiaEu') : t('lbCafe')}</p>}

        {/* a party: todos veem os outros; o líder toca para expulsar (Passar a coroa e Tornar TV: botão da coroa no topo); robô tracejado no fim */}
        <div class="fila-bonecos">
          {outros.map((j) => (
            <button key={j.id} class={'escolha-boneco' + (j.id === eu ? ' eu' : '')} disabled={!souLider} aria-label={j.id === eu ? `${j.nome} (${t('lbEu')})` : j.nome} onClick={() => setTocado(j.id)}>
              <Boneco j={j} tam={52} marca={marcaJogador(j, vista.vipId, souLider)} />
            </button>
          ))}
          {souLider && (
            <button class="escolha-boneco mais-bot" onClick={() => novoBot(enviar)} aria-label={t('lbMaisBot')} title={t('lbMaisBot')}>
              <SvgRobo ligado={false} />
              {/* sinal de mais ao lado do robô: "adicionar um robô" (15/12, sem ele confundia) */}
              <svg class="mais-bot-mais" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="9" fill="#5cc16f" stroke="#26215c" stroke-width="2" />
                <path d="M10 5.5v9M5.5 10h9" stroke="#fff" stroke-width="3" stroke-linecap="round" />
              </svg>
            </button>
          )}
        </div>

        {!souLider && lider && (
          <div class="espera-lider" role="status">
            <Avatar n={lider.avatar} tam={28} />
            <SvgCoroa />
            <span>{t('lbAEscolher')}</span>
            <span class="pontos" aria-hidden="true">
              <i>.</i>
              <i>.</i>
              <i>.</i>
            </span>
          </div>
        )}
      </div>
      {jTocado?.bot && <PopupBot j={jTocado} enviar={enviar} fechar={() => setTocado(null)} />}
      {jTocado && !jTocado.bot && jTocado.id !== eu && <PopupJogador j={jTocado} enviar={enviar} fechar={() => setTocado(null)} />}
      {lideres && <MenuCoroa vista={vista} eu={eu} enviar={enviar} fechar={() => setLideres(false)} />}
      {qr && <PopupCodigo codigo={vista.codigo} link={linkJogar(vista.codigo, impressao?.() ?? '')} fechar={() => setQr(false)} />}

      {/* em baixo, perto do polegar: Pronto; o líder tem ainda "Escolher jogo" (grande) e o comando da TV (só ícone) */}
      <div class="lobby-base">
        {/* a plateia não tem "Pronto" (18/12); em vez disso pode desenhar o seu boneco */}
        <BotaoDesenhar vista={vista} eu={eu} enviar={enviar} aberto={desenhar} mudarAberto={setDesenhar} />
        {!meu?.plateia && (
          <button class={'botao' + (souLider ? ' sec pronto-lider' : ' grande') + (meu?.pronto && !souLider ? ' sec' : '')} onClick={() => enviar({ tipo: 'pronto', id: '', pronto: !meu?.pronto })}>
            {meu?.pronto ? t('prontoOk') : t('pronto')}
          </button>
        )}
        {souLider && (
          <div class="linha">
            <button class="botao escolher-jogo cresce" onClick={() => setMenu(true)}>
              <SvgPlay /> {t('escolherJogo')}
            </button>
            {!vista.semTv && (
              <button class="botao comando-tv" onClick={() => setComando(true)} aria-label={t('comandoTv')} title={t('comandoTv')}>
                <SvgComando />
              </button>
            )}
          </div>
        )}
        {/* quem não é líder também vê os jogos, a info e os tutoriais (17/12); quem escolhe continua a ser o líder */}
        {!souLider && (
          <button class="botao sec ver-jogos" onClick={() => setMenu(true)}>
            <SvgPlay /> {t('mjVerJogos')}
          </button>
        )}
      </div>
      <Preparar vista={vista} eu={eu} enviar={enviar} />

      {popup && (
        <div class="popup" onClick={() => setPopup(false)}>
          <div class="cartao" onClick={(e) => e.stopPropagation()}>
            <h3>{t('escolherBoneco')}</h3>
            <GrelhaBonecos
              escolhido={meu?.avatar ?? entrada.avatar}
              ocupados={outros.map((j) => j.avatar)}
              aoEscolher={(n) => {
                mudar({ ...entrada, avatar: n });
                setPopup(false);
              }}
            />
            <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={() => setPopup(false)}>
              {t('fechar')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Jogar() {
  const codigo = (paramsHash().get('sala') ?? '').toUpperCase();
  const dispositivo = meuId();
  const [entrada, setEntrada] = useState<Entrada | null>(null);
  // impressão digital da TV, vinda do link do QR: só se aceita essa TV
  const impressao = paramsHash().get('k');
  const { vista, estado, agoraTv, acao, privados, pedirPrivado, impressaoHost } = useCliente(codigo, dispositivo, entrada, impressao && /^[0-9a-f]{12}$/.test(impressao) ? impressao : null);
  const eu = vista?.aliases[dispositivo] ?? dispositivo;
  const dentro = vista?.jogadores.find((j) => j.id === eu);
  if (vista) usarIdioma(vista.idioma);
  // canal privado (papéis secretos, palavras da equipa): chega cifrado só para este aparelho
  // (o meu e, no líder, o dos bots). Se uma mensagem se perder, volta-se a pedir quando a fase muda.
  const ativo = vista ? emCurso(vista) : null;
  const versao = ativo?.j.e.versaoPrivado?.(ativo.g) ?? '';
  useEffect(() => {
    if (!versao) return;
    const t = setTimeout(pedirPrivado, 700);
    return () => clearTimeout(t);
  }, [versao]);

  // já estava nesta party (recarregou a página): volta a entrar sozinho
  useEffect(() => {
    if (dentro && !entrada) setEntrada({ nome: dentro.nome, avatar: dentro.avatar, tag: idAleatorio() });
  }, [!!dentro]);

  const fase = ativo ? ativo.j.e.vibrar(ativo.g) : 'lobby';
  useEffect(() => {
    try {
      vibrar(60);
    } catch {
      /* sem vibração (iPhone) */
    }
  }, [fase]);

  // à espera de uma party que não responde (não existe, a TV recarregou com outro código, acabou): ao fim de 15 s, avisa (auditoria E5)
  const esgotou = useEsgotado((!vista && estado === 'a_ligar') || (!!vista && !!entrada && !dentro), ESPERA_PARTY);

  const entrar = (e: Entrada) => {
    guardar(e);
    setEntrada(e);
  };

  // "Voltar à party" no ecrã inicial (src/core/partyAtual.ts): guarda-se ao estar dentro; esquece-se se a party não existe ou se me expulsaram
  const expulso = !!vista && (vista.expulsos ?? []).some((x) => x === dispositivo || x === eu);
  const naoExiste = esgotou || (!vista && estado === 'sem_sala');
  useEffect(() => {
    const id = paramsHash().get('eu');
    if (expulso || naoExiste) esquecerParty(localStorage, id, codigo);
    else if (dentro) marcarParty(localStorage, id, codigo);
  }, [!!dentro, expulso, naoExiste, codigo]);

  if (!CODIGO_VALIDO.test(codigo)) {
    location.hash = '#/';
    return null;
  }

  if (!vista || (esgotou && entrada && !dentro)) {
    const msg = esgotou ? t('partyNaoEncontrada') : estado === 'sem_sala' ? t('salaNaoEncontrada') : estado === 'erro' ? t('semLigacao') : t('aLigar');
    return (
      <div class="pag centro">
        <p style={{ marginTop: 80, fontSize: 24 }} role={esgotou ? 'alert' : 'status'}>
          {msg}
        </p>
        {(esgotou || estado !== 'a_ligar') && (
          <>
            {/* mostra o código usado: um engano ao escrever vê-se logo */}
            <p class="codigo-falhado">{tx('codigoEscrito', codigo)}</p>
            <div class="botoes-falhou">
              <button class="botao" onClick={() => location.reload()}>
                {tx('tentarDeNovo')}
              </button>
              <a href={`#/?codigo=${codigo}`} class="botao sec" style={{ textDecoration: 'none' }}>
                {tx('corrigirCodigo')}
              </a>
            </div>
          </>
        )}
      </div>
    );
  }

  // expulso, ou à porta de uma party fechada (src/core/membros.ts)
  const porta = avisoPorta(vista, dispositivo, eu);
  if (porta) return porta;

  if (!entrada || !dentro) {
    if (entrada && !dentro) return <div class="pag centro"><p style={{ marginTop: 80 }}>{t('aLigar')}</p></div>;
    return <EscolherBoneco vista={vista} eu={eu} aoEntrar={entrar} />;
  }
  // saiu da plateia (18/12): escolhe boneco e nome de novo, como quem entra (se o jogo já começou, segue com o que tem)
  if (dentro.escolher && !ativo && !vista.tutorial) return <EscolherBoneco vista={vista} eu={eu} aoEntrar={entrar} />;

  return (
    <>
      {/* a ligação caiu (rede, ecrã bloqueado): o jogo fica à vista e a faixa diz que está a voltar */}
      {estado === 'erro' && (
        <div class="faixa-religar" role="status">
          {tx('aReligar')}
        </div>
      )}
      <EcraJogador vista={vista} eu={eu} entrada={entrada} mudar={entrar} enviar={acao} agora={agoraTv} privadoDe={(id) => privados[id] ?? null} impressao={impressaoHost} />
    </>
  );
}

/**
 * `privadoDe(id)`: o que só esse jogador recebe pelo canal privado (papéis secretos);
 * `impressao()`: a do anfitrião, para o link do QR que o lobby mostra
 */
type PropsEcra = {
  vista: VistaSala;
  eu: string;
  entrada: Entrada;
  mudar: (e: Entrada) => void;
  enviar: (a: AcaoSala) => void;
  agora: () => number;
  privadoDe?: (id: string) => unknown;
  impressao?: () => string;
};

/** barra do líder em jogo: troca entre ele próprio e os bots com a IA desligada (os outros jogam sozinhos) */
function TrocaJogador({ vista, eu, como, trocar }: { vista: VistaSala; eu: string; como: string | null; trocar: (id: string | null) => void }) {
  const bot = vista.jogadores.find((j) => j.id === como);
  return (
    <div class={'troca' + (bot ? ' como' : '')}>
      <div class="troca-lista">
        {vista.jogadores
          .filter((j) => j.id === eu || (j.bot && !j.ia))
          .map((j) => {
            const on = j.id === (como ?? eu);
            return (
              <button key={j.id} class={'troca-j' + (on ? ' on' : '')} aria-pressed={on} onClick={() => trocar(j.id === eu ? null : j.id)}>
                <Avatar n={j.avatar} tam={28} />
                <span>{j.id === eu ? t('botEu') : j.nome}</span>
              </button>
            );
          })}
      </div>
    </div>
  );
}

/** o ecrã de quem está na party: lobby, tutorial ou jogo (também o do criador sem TV); o líder pode agir como um bot */
export function EcraJogador(p: PropsEcra) {
  const { vista, eu, enviar } = p;
  const [como, setComo] = useState<string | null>(null);
  textosDoModo(vista);
  const emJogo = !!(vista.tutorial || emCurso(vista));
  // só os bots com a IA desligada: com ela ligada, jogam sozinhos
  const temBots = vista.vipId === eu && vista.jogadores.some((j) => j.bot && !j.ia);
  // quem saiu a meio (o líder decide) e "és espectador": sempre com o eu verdadeiro, mesmo a agir como bot
  // "Jogadores" do líder (expulsar, recarregar bots) está no menu de pausa: CtxGerir (src/ui/membros.tsx)
  const avisos =
    emJogo && !vista.tutorial ? (
      <>
        <AvisosSaidas vista={vista} eu={eu} enviar={enviar} />
        <VeuPausa sala={vista} eu={eu} enviar={enviar} />
      </>
    ) : null;
  // plateia: "Desenhar" preso ao canto, em jogo e no tutorial (some nas votações)
  const desenhar = emJogo ? <BotaoDesenhar vista={vista} eu={eu} enviar={enviar} flutua /> : null;
  if (!emJogo || !temBots)
    return (
      <CtxGerir.Provider value={{ vista, eu, enviar }}>
        {avisos}
        <Ecra {...p} />
        {desenhar}
      </CtxGerir.Provider>
    );
  const bot = vista.jogadores.find((j) => j.id === como && j.bot && !j.ia);
  const ecra = bot ? (
    <Ecra
      key={bot.id}
      {...p}
      eu={bot.id}
      entrada={{ nome: bot.nome, avatar: bot.avatar, tag: tagsBots()[bot.id] ?? '' }}
      enviar={(a) => enviar({ tipo: 'como', id: '', bot: bot.id, acao: a })}
    />
  ) : (
    <Ecra key={eu} {...p} />
  );
  return (
    <CtxGerir.Provider value={{ vista, eu, enviar }}>
      <TrocaJogador vista={vista} eu={eu} como={bot ? bot.id : null} trocar={setComo} />
      {avisos}
      {ecra}
      {desenhar}
    </CtxGerir.Provider>
  );
}

function Ecra({ vista, eu, entrada, mudar, enviar, agora, privadoDe, impressao }: PropsEcra) {
  if (vista.tutorial)
    return (
      <>
        <EcraAbertura
          ab={vista.tutorial}
          idioma={vista.idioma}
          agora={agora}
          soNaTv={!vista.semTv}
          saltar={vista.vipId === eu && (vista.tutorial.fase !== 'carregar' || vista.tutorial.ver) ? () => enviar({ tipo: 'saltar', id: '' }) : null}
          controlar={vista.vipId === eu ? (c) => enviar({ tipo: 'tutorial_passo', id: '', ...c }) : undefined}
        />
        <div class="rodape-codigo">{vista.codigo}</div>
      </>
    );
  const ativo = emCurso(vista);
  if (ativo) {
    return (
      <>
        {/* .tel-jogo: centralização de todos os jogos (estilo.css) */}
        <div class="tel-jogo">{ativo.j.e.telemovel({ v: ativo.g, sala: vista, agora, eu, marca: () => minhaMarca(vista, entrada.tag), privado: privadoDe?.(eu) ?? null, enviar })}</div>
        <div class="rodape-codigo">{vista.codigo}</div>
      </>
    );
  }
  // torneio (src/ui/modos.tsx): placar entre jogos e pódio no fim; a roleta gira por cima
  const roleta = vista.roleta ? <Roleta vista={vista} agora={agora} /> : null;
  if (vista.torneio && vista.torneio.fase !== 'jogo')
    return (
      <>
        <PlacarTorneio vista={vista} lider={vista.vipId === eu} enviar={enviar} />
        {roleta}
      </>
    );
  return (
    <>
      {vista.votacao ? <Votacao vista={vista} eu={eu} enviar={enviar} /> : <Lobby vista={vista} eu={eu} entrada={entrada} mudar={mudar} enviar={enviar} impressao={impressao} />}
      {roleta}
    </>
  );
}
