import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, BarraSegurar, Temporizador } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import { limiarVigia, MAX_TEXTO_ASSOMBRA, textoAssombra, type Privado, type PrivadoPirata, type VistaPirata } from './regras';
import { Fantasma, idsFantasmas, useFlutuar } from './fantasma';
import { vibrar } from '../../ui/acessibilidade';
import { Cartaz, Diario, XDesenhado, Lanterna, Palco, Revelacao, TABUAS, T_VER_VOTOS, Vigia, narracao, realcaMar, semExpulso, useDepois, type PropsPirata } from './comuns';
import { IcoP, type NomeP } from './icones';
import { PodioEscada } from '../../ui/podio';
import { Progresso } from '../../ui/ecraunico';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoPirata } from './info';
import { BotaoPopup } from '../../ui/verPopup';
import { chaveSegurar, eventosSegurar } from '../../ui/acessibilidade';
import { olhoFase } from '../../ui/olhoSegredo';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });
export const T_SEGURAR = 2000;

/**
 * Botão "Identidade" (info/arquitetura.md → regra dos papéis secretos): segurar 2 s mostra
 * símbolo + papel (e os segredos desta fase); ao largar, some.
 */
/** `aberta`: só para as capturas (demo) */
function textoResultado(r: Privado, nome: (id: string) => string): string {
  return r.tipo === 'vigia' ? t(r.pirata ? 'prVigiaSim' : 'prVigiaNao', { nome: nome(r.alvo) }) : t(r.saiu ? 'prSaiu' : 'prNaoSaiu', { nome: nome(r.alvo) });
}

function Identidade({ sala, v, eu, p, aberta = false }: { sala: VistaSala; v: VistaPirata; eu: string; p: PrivadoPirata | null; aberta?: boolean }) {
  const [estado, setEstado] = useState<'nada' | 'segura' | 'mostra'>(aberta ? 'mostra' : 'nada');
  const tempo = useRef<number | undefined>(undefined);
  const largar = () => {
    clearTimeout(tempo.current);
    setEstado('nada');
  };
  useEffect(() => () => clearTimeout(tempo.current), []);
  const segurar = (e: Event) => {
    e.preventDefault();
    // captura: o ecrã da identidade abre por cima do rolo e não pode contar como 'largar'
    (e.currentTarget as Element | null)?.setPointerCapture?.((e as PointerEvent).pointerId);
    setEstado('segura');
    tempo.current = window.setTimeout(() => setEstado('mostra'), T_SEGURAR);
  };
  const nome = (id: string) => nomeDe(sala, id);
  const n = limiarVigia(v.def, v.participantes.length, v.vivos.length);
  const acao = p?.papel === 'marinheiro' && n === null ? 'prAcao_marinheiroSem' : 'prAcao_' + p?.papel;
  return (
    <>
      {estado === 'mostra' && p?.papel && (
        <div class="pr-identidade" role="dialog" aria-live="assertive">
          <Cartaz sala={sala} id={eu} papel={p.papel} />
          <div class="pr-id-txt">
          <p>{t(('prFaz_' + p.papel) as Chave)}</p>
          {/* a ação da noite só onde acrescenta algo (vigia dos marinheiros); os outros já a têm no texto do papel */}
          {v.fase === 'noite' && p.vivo && (p.papel === 'marinheiro' || p.papel === 'artilheiro') && <p class="mini">{t(acao as Chave, { n: n ?? '' })}</p>}
          <p class="mini">{p.papel === 'pirata' ? t('prObjetivo_pirata') : t('prObjetivo_outro')}</p>
          {p.companheiros.length > 0 && <p>{t('prCompanheiros', { nomes: p.companheiros.map(nome).join(', ') })}</p>}
          {Object.entries(p.votosPiratas).map(([id, alvo]) => (
            <p key={id} class="mini">
              {t('prVotou', { nome: nome(id), alvo: nome(alvo) })}
            </p>
          ))}
          {v.fase === 'noite' && p.bloqueado && <p class="mini">{t('prBloqueado', { nome: nome(p.bloqueado) })}</p>}
          {p.diario?.length > 0 && (
            <div class="pr-descobriu">
              <p class="mini">{t('prDescobriu')}</p>
              {p.diario.map((r) => (
                <p key={r.n + r.alvo} class="mini">
                  {t('prNoiteN', { n: r.n })}: {realcaMar(textoResultado(r, nome), sala)}
                </p>
              ))}
            </div>
          )}
          </div>
        </div>
      )}
      {/* carta: o rolo é o próprio botão (um só sítio para ver quem és) */}
      <button class={(v.fase === 'carta' ? 'pr-botao-rolo' : 'pr-botao-id') + (estado === 'mostra' ? ' on' : '')} {...eventosSegurar({ segurar, largar, mostrar: () => setEstado('mostra'), aberto: estado === 'mostra' })}>
        {v.fase === 'carta' && <Fechado />}
        {estado === 'segura' && <BarraSegurar ms={T_SEGURAR} />}
        <span class="rotulo-segurar">{estado === 'segura' ? t('prSegurando') : t('prIdentidade')}</span>
      </button>
    </>
  );
}

/** mini-cartazes de todos os jogadores; `escolher` = toque num vivo (o mesmo aspeto para todos os papéis).
 *  Colunas e altura das filas pelo nº de jogadores, para caber em 360×640 sem scroll. */
function Pergaminho({ sala, v, sel, escolher, ninguem = false, alt, proibidos = [], marcas = {} }: { sala: VistaSala; v: VistaPirata; sel: string | null | undefined; escolher?: (id: string | null) => void; ninguem?: boolean; alt: number; proibidos?: (string | null | undefined)[]; marcas?: Record<string, number> }) {
  const n = v.participantes.length + (ninguem ? 1 : 0);
  const cols = n <= 6 ? 2 : n <= 12 ? 3 : 4;
  const filas = Math.ceil(n / cols);
  return (
    <div class="pr-lista" style={{ '--cols': cols, '--fila': `min(112px, ${Math.floor((alt - (filas - 1) * 6) / filas)}px)` }}>
      {v.participantes.map((id, k) => {
        const vivo = v.vivos.includes(id);
        return (
          // sem `escolher` (discussão/resultado sem TV): só para ver, os vivos não ficam esbatidos
          <button key={id} class={'pr-mini' + (sel === id ? ' on' : '') + (escolher ? '' : ' so-ver')} style={{ '--rot': [-2, 1.5, 1, -1.5, -1, 2][k % 6] + 'deg' }} disabled={!vivo || (!!escolher && proibidos.includes(id))} tabIndex={escolher ? undefined : -1} onClick={() => escolher?.(id)}>
            <Avatar n={avatarDe(sala, id)} tam={60} />
            <span>{nomeDe(sala, id)}</span>
            {marcas[id] ? <i class="pr-lacre">{marcas[id]}</i> : null}
          </button>
        );
      })}
      {ninguem && (
        <button class={'pr-mini' + (sel === null ? ' on' : '') + (escolher ? '' : ' so-ver')} tabIndex={escolher ? undefined : -1} onClick={() => escolher?.(null)}>
          <XDesenhado />
          <span>{t('prNinguem')}</span>
          {marcas[''] ? <i class="pr-lacre">{marcas['']}</i> : null}
        </button>
      )}
    </div>
  );
}

/** cartaz enrolado com lacre (carta) */
function Fechado() {
  return (
    <div class="pr-enrolado" aria-hidden="true">
      <span class="pr-rolo" />
      <div class="pr-enrolado-papel">
        <b>?</b>
        <span class="pr-faixa" />
        <span class="pr-selo">
          {/* leme do navio (neutro: não é de nenhum papel) */}
          <svg viewBox="-20 -20 40 40" aria-hidden="true">
            <g stroke="#fff" stroke-width="2.6" stroke-linecap="round">
              {[0, 45, 90, 135].map((a) => (
                <path key={a} d="M-15 0 H15" transform={`rotate(${a})`} />
              ))}
            </g>
            <circle r="9" fill="none" stroke="#fff" stroke-width="2.6" />
            <circle r="3" fill="#fff" />
          </svg>
        </span>
      </div>
      <span class="pr-rolo" />
    </div>
  );
}

/** como saiu do jogo (na plaquinha de quem flutua) */
const COMO: Record<VistaPirata['fora'][number]['quando'], NomeP> = { noite: 'caveira', dia: 'urna', canhao: 'cana', saiu: 'porta' };

/** ecrã do Fantasma: o ecrã todo debaixo de água (fundo fixo por trás do conteúdo) com os fantasmas de quem
 *  já caiu ao MAR a flutuar (useFlutuar: só ressaltam nas bordas do ecrã, 18/12). */
function NoMar({ sala, v, noite }: { sala: VistaSala; v: VistaPirata; noite: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const fora = v.fora.filter((f) => f.quando !== 'saiu');
  useFlutuar(caixa, idsFantasmas(v), true);
  // de noite (17/12): água escura, a lua vista de baixo da superfície, um só raio de luar e alforrecas a brilhar
  const c = noite
    ? { m: ['#1d3a63', '#0c1f3d', '#030a18'], sup: '#3d5f8f', luz: '#dfe9ff', peixe: '#06142a', r1: '#1b2330', r2: '#222b3a', areia: '#6e6248', risca: '#5a4f38', alga: '#1f6b3a', coral: '#8a4a63' }
    : { m: ['#5cc8f0', '#1f78b8', '#0a2e5c'], sup: '#a5e4ff', luz: '#fff', peixe: '#0d4f86', r1: '#3c4a5c', r2: '#4a5a6e', areia: '#e8c98a', risca: '#c9a86a', alga: '#3fb34f', coral: '#ff7a8a' };
  return (
    <div class={'pr-nomar' + (noite ? ' noite' : '')} aria-hidden="true" ref={caixa}>
      <svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="prnmm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={c.m[0]} />
            <stop offset=".45" stop-color={c.m[1]} />
            <stop offset="1" stop-color={c.m[2]} />
          </linearGradient>
          <linearGradient id="prnmr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={c.luz} stop-opacity={noite ? '.22' : '.35'} />
            <stop offset="1" stop-color={c.luz} stop-opacity="0" />
          </linearGradient>
          <radialGradient id="prnml">
            <stop offset="0" stop-color="#9ff3ff" stop-opacity=".55" />
            <stop offset="1" stop-color="#9ff3ff" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="640" fill="url(#prnmm)" />
        {/* superfície vista de baixo e raios de luz (de noite: a lua tremida e um raio só) */}
        <path d="M0 22 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V0 H0Z" fill={c.sup} opacity=".5" />
        {noite && (
          <g>
            <circle cx="262" cy="12" r="26" fill="#f4f0d8" opacity=".35" />
            <path d="M238 10 q12 -8 24 0 t24 0" fill="none" stroke="#f4f0d8" stroke-width="3" stroke-linecap="round" opacity=".8" />
            <path d="M246 20 q8 -5 16 0 t16 0" fill="none" stroke="#f4f0d8" stroke-width="2.5" stroke-linecap="round" opacity=".6" />
          </g>
        )}
        <path d="M0 22 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke={c.luz} stroke-width="3" opacity={noite ? '.35' : '.7'} />
        {/* de dia (18/12, proposta B): o sol no canto, como a lua de noite, e 6 feixes a sair desse ponto */}
        {!noite && <circle cx="282" cy="6" r="22" fill="#fff7c8" opacity=".55" />}
        <path d={noite ? 'M262 22 L200 600 H320Z' : 'M282 6 L-10 470 H24Z M282 6 L30 640 H78Z M282 6 L120 660 H160Z M282 6 L205 660 H238Z M282 6 L280 660 H306Z M282 6 L352 620 H376Z'} fill="url(#prnmr)" />
        {/* peixes ao longe (silhuetas): passam devagar para a esquerda, com uma pausa longa entre passagens (só transform) */}
        <g fill={c.peixe} opacity=".6">
          <g transform="translate(0 150)">
            <g class="pr-peixe" style={{ animationDuration: '52s', animationDelay: '-6s' }}>
              <path d="M0 0 q10 -7 20 0 q-10 7 -20 0Z M20 0 l7 -5 v10Z" />
              <path d="M30 15 q8 -5 16 0 q-8 5 -16 0Z M46 15 l5 -4 v8Z" />
            </g>
          </g>
          <g transform="translate(0 380)">
            <g class="pr-peixe" style={{ animationDuration: '68s', animationDelay: '-44s' }}>
              <path d="M0 0 q10 -7 20 0 q-10 7 -20 0Z M20 0 l7 -5 v10Z" />
            </g>
          </g>
        </g>
        {/* de noite: alforrecas a brilhar */}
        {noite && (
          <g class="pr-alforrecas">
            {[
              [78, 210, 1],
              [300, 330, 0.8],
              [150, 440, 0.65],
            ].map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                <circle r="34" fill="url(#prnml)" />
                <path d="M-10 4 q-3 12 0 22 M0 5 q3 12 0 26 M10 4 q-3 12 0 22" fill="none" stroke="#9ff3ff" stroke-width="2.5" stroke-linecap="round" opacity=".8" />
                <path d="M-16 5 q0 -20 16 -20 q16 0 16 20 q-8 -4 -16 0 q-8 -4 -16 0Z" fill="#7fe7f7" fill-opacity=".55" stroke="#000" stroke-width="2.5" />
              </g>
            ))}
          </g>
        )}
        {/* fundo: rochas, areia, algas e corais */}
        <path d="M0 560 q40 -40 90 -18 q30 -30 70 -6 V640 H0Z" fill={c.r1} stroke="#000" stroke-width="3" />
        <path d="M230 600 q30 -46 80 -30 q30 -10 50 6 V640 H230Z" fill={c.r2} stroke="#000" stroke-width="3" />
        <path d="M0 606 q60 -22 120 -6 t120 -8 t120 6 V640 H0Z" fill={c.areia} stroke="#000" stroke-width="3" />
        <path d="M0 622 q60 -10 120 -2 t120 -4 t120 4" fill="none" stroke={c.risca} stroke-width="3" />
        <path d="M32 610 q-12 -30 4 -56 q14 -24 0 -52 M54 606 q10 -26 -4 -48 M306 604 q12 -30 -4 -56 q-12 -22 2 -44 M330 606 q-8 -22 4 -40" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round" />
        <path d="M32 610 q-12 -30 4 -56 q14 -24 0 -52 M54 606 q10 -26 -4 -48 M306 604 q12 -30 -4 -56 q-12 -22 2 -44 M330 606 q-8 -22 4 -40" fill="none" stroke={c.alga} stroke-width="6" stroke-linecap="round" />
        <path d="M180 606 v-22 m0 8 l-10 -10 m10 2 l10 -12 m-10 22 l12 -6" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" />
        <path d="M180 606 v-22 m0 8 l-10 -10 m10 2 l10 -12 m-10 22 l12 -6" fill="none" stroke={c.coral} stroke-width="4.5" stroke-linecap="round" />
        <g class="pr-bolhas" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="2">
          <circle cx="250" cy="560" r="9" />
          <circle cx="262" cy="520" r="6" />
          <circle cx="246" cy="485" r="7" />
          <circle cx="90" cy="520" r="5" />
          <circle cx="98" cy="490" r="3.5" />
        </g>
      </svg>
      {fora.map((f) => (
        <div key={f.id} class="pr-flutua">
          {/* como saiu: no canto de cima à direita do boneco; o nome numa placa de madeira */}
          {/* bonecos normais, não fantasmagóricos (18/12) */}
          <span class="pr-boneco-mar">
            <Avatar n={avatarDe(sala, f.id)} tam={78} />
            <span class="pr-como">
              <IcoP nome={COMO[f.quando]} />
            </span>
          </span>
          <span class="pr-placa">{nomeDe(sala, f.id)}</span>
        </div>
      ))}
    </div>
  );
}

/** vivo: o ecrã é a cabine do navio (tábuas compridas + lanterna); fundo fixo por trás do conteúdo */
function NoBarco({ noite }: { noite: boolean }) {
  return (
    <div class={'pr-barco' + (noite ? ' noite' : '')} style={{ backgroundImage: TABUAS() }} aria-hidden="true">
      <Lanterna />
    </div>
  );
}

/** ecrã vazio: vigia grande com o mar + frase */
function Espera({ texto, children }: { texto: string; children?: ComponentChildren }) {
  return (
    <div class="pr-espera">
      <Vigia />
      <h2 class="pr-frase">{texto}</h2>
      {children}
    </div>
  );
}

/** `proibidos`: quem as regras recusam (o próprio; o Médico não repete a noite anterior): ficam esbatidos.
 *  Antes dava para os escolher e o "Confirmar" era recusado em silêncio (o voto ficava por decidir, 17/12). */
function Escolher({ sala, v, enviada, tipo, ninguem = false, proibidos, enviar }: { sala: VistaSala; v: VistaPirata; enviada: string | null | undefined; tipo: 'pr_noite' | 'pr_votar' | 'pr_levar' | 'pr_voto_fantasma'; ninguem?: boolean; proibidos?: (string | null | undefined)[]; enviar: Enviar }) {
  const [sel, setSel] = useState<string | null | undefined>(undefined);
  // depois de confirmar não fica nada destacado: quem espreita o ecrã não vê a escolha (sigilo)
  const atual = sel;
  const feito = enviada !== undefined && sel === undefined;
  // o voto também pode mudar enquanto falta alguém votar (pedido 09/12): escolher outro e confirmar de novo
  return (
    <>
      {/* altura livre para a grelha: a votação tem mais uma linha de aviso; o Artilheiro, uma frase de 2 linhas */}
      <Pergaminho sala={sala} v={v} sel={atual} escolher={setSel} ninguem={ninguem} proibidos={proibidos} alt={ninguem ? 300 : tipo === 'pr_levar' ? 330 : 370} />
      {/* 17/12: depois de confirmar, o "Confirmado" fica dentro do próprio botão (apagado) */}
      <button
        class="botao grande"
        disabled={feito || sel === undefined}
        onClick={() => {
          jogo(enviar, { tipo, alvo: sel });
          setSel(undefined);
        }}
      >
        {feito ? t('prConfirmado') : t('prConfirmar')}
      </button>
    </>
  );
}

/** Fantasma, à noite: escolhe 1 vivo e escreve o que o fantasma diz (texto curto); 1× por noite */
function Assombrar({ sala, v, eu, p, enviar }: { sala: VistaSala; v: VistaPirata; eu: string; p: PrivadoPirata | null; enviar: Enviar }) {
  const [alvo, setAlvo] = useState<string | null>(null);
  const [txt, setTxt] = useState('');
  const feito = p?.fantasma?.assombrei;
  if (feito)
    return (
      <div class="pr-espera">
        <Frase texto={t('prAssombrou')} />
        <div class="pr-balao">
          <Fantasma sala={sala} id={eu} tam={56} />
          <span>{feito.texto}</span>
        </div>
      </div>
    );
  const pronto = alvo !== null && !!textoAssombra(txt);
  return (
    <>
      {/* 17/12: sem título; o "Assombre alguém" vai no próprio campo */}
      <Pergaminho sala={sala} v={v} sel={alvo} escolher={(id) => setAlvo(id)} alt={300} />
      <label class="pr-escreve" aria-label={t('prAssombrarFrase')}>
        <input type="text" maxLength={MAX_TEXTO_ASSOMBRA} value={txt} placeholder={t('prAssombrar')} onInput={(e) => setTxt((e.target as HTMLInputElement).value)} />
        <small>
          {txt.length}/{MAX_TEXTO_ASSOMBRA}
        </small>
      </label>
      <button class="botao grande" disabled={!pronto} onClick={() => jogo(enviar, { tipo: 'pr_assombrar', alvo, texto: textoAssombra(txt) })}>
        {t('prConfirmar')}
      </button>
    </>
  );
}

/** vivo assombrado: o telemóvel vibra e o fantasminha de quem assombra aparece pequeno em baixo, a flutuar
 *  por cima de tudo, com a frase numa caixinha (some ao fim de 8 s; o fantasminha fica até ao fim da noite).
 *  Não tapa nada: não apanha toques. */
function Assombrado({ sala, lista }: { sala: VistaSala; lista: { de: string; texto: string }[] }) {
  const [msg, setMsg] = useState(false);
  const vistas = useRef(0);
  useEffect(() => {
    if (lista.length > vistas.current) {
      setMsg(true);
      vibrar([90, 60, 90, 60, 260]);
    }
    vistas.current = lista.length;
  }, [lista.length]);
  useEffect(() => {
    if (!msg) return;
    const fecha = window.setTimeout(() => setMsg(false), 8000);
    return () => clearTimeout(fecha);
  }, [msg, lista.length]);
  if (!lista.length) return null;
  return (
    <div class="pr-assombrado" aria-live="polite">
      {lista.map((a, k) => (
        <div key={a.de} class="pr-assombra" style={{ '--k': k }}>
          <Fantasma sala={sala} id={a.de} tam={72} />
          {msg && <span class="pr-balao">{a.texto}</span>}
        </div>
      ))}
    </div>
  );
}

/** resultado sem TV: votos na lista e, ao fim de T_VER_VOTOS, a página do diário (sem a moldura da TV) */
function ResultadoTel({ sala, v }: { sala: VistaSala; v: VistaPirata }) {
  const ver = useDepois(T_VER_VOTOS, `r${v.noite}`);
  const id = v.expulso;
  if (ver)
    return (
      <div class="palco-tel pr-so-diario">
        <Diario sala={sala} titulo={t('prVotacao', { n: v.noite })} texto={narracao(sala, v)} id={id} papel={v.fora.find((x) => x.id === id)?.papel} />
      </div>
    );
  return (
    <>
      <Frase texto={t('prVotacao', { n: v.noite })} />
      {/* votos em "Ninguém": mais um cartaz na lista, com o ✕ e o nº no lacre */}
      <Pergaminho sala={sala} v={semExpulso(v)} sel={undefined} alt={420} marcas={v.contagem} ninguem={!!v.contagem['']} />
    </>
  );
}

function Frase({ texto }: { texto: string }) {
  return <h2 class="pr-frase">{realcaMar(texto)}</h2>;
}

function Eu({ sala, v, eu, p, enviar }: { sala: VistaSala; v: VistaPirata; eu: string; p: PrivadoPirata | null; enviar: Enviar }) {
  const vivo = v.vivos.includes(eu);
  const nome = (id: string) => nomeDe(sala, id);
  // sem TV, o palco por baixo já conta o que se passa ("Olhem para a TV" não faz sentido)
  if (!v.participantes.includes(eu)) return sala.semTv ? null : <Espera texto={t('prOlheTv')} />;
  if (v.fase === 'carta')
    return (
      <>
        <Frase texto={t(chaveSegurar('prSegura'))} />
      </>
    );
  // o Artilheiro escolhe já fora do jogo
  if (v.fase === 'artilheiro' && v.artilheiro?.id === eu)
    return (
      <>
        <Frase texto={t('prArtilheiroEu')} />
        <Escolher key="levar" sala={sala} v={v} enviada={undefined} tipo="pr_levar" enviar={enviar} />
      </>
    );
  // Fantasma: à noite assombra, de dia vota em segredo (vale 0); no resto espera calado
  if (!vivo && p?.fantasma && v.fase === 'noite') return <Assombrar key={'a' + v.noite} sala={sala} v={v} eu={eu} p={p} enviar={enviar} />;
  if (!vivo && p?.fantasma && v.fase === 'votar')
    return (
      <>
        <Frase texto={t('prVotoFantasma')} />
        <p class="centro mini pr-legenda">{t('prVotoFantasmaTxt')}</p>
        <Escolher key={'f' + v.noite} sala={sala} v={v} enviada={p.fantasma.voto ?? undefined} tipo="pr_voto_fantasma" enviar={enviar} />
      </>
    );
  // sem TV (18/12): quem está no MAR vê o resultado na mesma grelha dos vivos (muda só o fundo e a plaquinha)
  if (!vivo && sala.semTv && v.fase === 'resultado') return <ResultadoTel sala={sala} v={v} />;
  if (!vivo)
    return (
      <div class="pr-espera">
        <h2 class="pr-frase">{t('prMar')}</h2>
      </div>
    );
  switch (v.fase) {
    case 'noite':
      return (
        <>
          <Frase texto={t('prNoiteTel')} />
          <Escolher key={'n' + v.noite} sala={sala} v={v} enviada={p?.escolha ?? undefined} tipo="pr_noite" proibidos={p?.papel === 'medico' ? [p.bloqueado] : [eu]} enviar={enviar} />
        </>
      );
    case 'amanhecer': {
      const r = p?.resultado;
      const txt = r ? textoResultado(r, nome) : t('prNada');
      return (
        <>
          <div class="pr-nota">
            <span class="pr-prego" />
            {/* num só span: num flex os espaços entre o nome e o texto perdiam-se ("Fêé pirata!") */}
            <span>{realcaMar(txt, sala)}</span>
          </div>
        </>
      );
    }
    case 'votar':
      return (
        <>
          <Frase texto={t('prVotar')} />
          <Escolher key={'v' + v.noite} sala={sala} v={v} enviada={p && 'voto' in p ? p.voto : undefined} tipo="pr_votar" ninguem proibidos={[eu]} enviar={enviar} />
        </>
      );
    case 'resultado':
      // sem TV (17/12): os votos em cada um na lista da votação; depois "X foi ao mar" como no amanhecer
      return sala.semTv ? <ResultadoTel sala={sala} v={v} /> : <Espera texto={t('prOlheTv')} />;
    case 'discussao':
      return (
        <>
          {/* sem TV (17/12): a mesma lista da votação, sem dar para escolher */}
          {sala.semTv ? (
            <>
              <Frase texto={t('conversem')} />
              <Pergaminho sala={sala} v={v} sel={undefined} alt={420} />
            </>
          ) : (
            <Espera texto={t('prDiscussao')} />
          )}
          {sala.vipId === eu && (
            <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'pr_votar_ja' })}>
              {t('prVotarJa')}
            </button>
          )}
        </>
      );
    case 'artilheiro':
      // sem TV: o palco por baixo já diz quem é o Pescador (sem uma segunda frase igual)
      return sala.semTv ? null : <Espera texto={t('prArtilheiroOutros')} />;
    default:
      return sala.semTv ? null : <Espera texto={t('prOlheTv')} />;
  }
}

export function TelemovelPirata({ sala, v, agora, eu, privado, enviar, idAberta }: PropsPirata & { eu: string; privado: PrivadoPirata | null; enviar: Enviar; idAberta?: boolean }) {
  const lider = sala.vipId === eu;
  const fim = v.fase === 'fim';
  // sem TV, um só ecrã: por baixo da minha parte, o que a TV mostraria (igual para todos os papéis)
  // o Artilheiro, enquanto escolhe, não precisa do palco (é ele que a TV mostraria)
  // o Fantasma, enquanto assombra (noite) ou vota (dia), também não
  const fantasmaAge = !!privado?.fantasma && (v.fase === 'noite' || v.fase === 'votar');
  const comPalco = sala.semTv && !fantasmaAge && !(v.fase === 'artilheiro' && v.artilheiro?.id === eu) && !(v.fase === 'resultado' && v.participantes.includes(eu)) && (!v.participantes.includes(eu) || !v.vivos.includes(eu) || !['carta', 'noite', 'votar', 'discussao', 'resultado'].includes(v.fase));
  const pirata = v.papeis[eu] === 'pirata';
  const ganhei = fim && (v.vencedor === 'piratas') === pirata;
  // atirado ao mar (e não é o Pescador a escolher): o ecrã todo fica debaixo de água
  const noMar = !fim && v.participantes.includes(eu) && !v.vivos.includes(eu) && !(v.fase === 'artilheiro' && v.artilheiro?.id === eu);
  return (
    <div class={'pag jogo-pirata tel' + (noMar ? ' no-mar' : '')}>
      {noMar ? <NoMar sala={sala} v={v} noite={v.fase === 'carta' || v.fase === 'noite'} /> : <NoBarco noite={v.fase === 'carta' || v.fase === 'noite'} />}
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoPirata()}
        segredo={olhoFase(v.fase, ['carta', 'noite', 'votar'], ['amanhecer', 'artilheiro', 'disparo', 'discussao', 'resultado'])}
        tempo={!fim && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        pausa={v.restante !== null}
      />
      {fim ? (
        <>
          {v.participantes.includes(eu) && (
            <h1 class="pergunta">
              {ganhei ? t('prGanhaste') : t('prPerdeste')} {t('prPontos', { n: v.pontos[eu] ?? 0 })}
            </h1>
          )}
          {/* sem TV: a revelação (papéis e noites) não cabe por cima do placar; abre-se pelo botão */}
          {sala.semTv && (
            <BotaoPopup rotulo={<><IcoP nome="caveira" /> <IcoP nome="luneta" /> <IcoP nome="boia" /></>} aria={t('prPapeis')}>
              <Revelacao sala={sala} v={v} compacto />
            </BotaoPopup>
          )}
          <PodioEscada sala={sala} podio={v.podio} />
          {lider && (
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
          {v.fase === 'votar' && <Progresso semTv={sala.semTv} ids={v.vivos} feitos={v.votaram} />}
          {comPalco && (
            <div class="palco-tel">
              <Palco sala={sala} v={v} compacto />
            </div>
          )}
        </>
      )}
      {!fim && v.participantes.includes(eu) && <Identidade sala={sala} v={v} eu={eu} p={privado} aberta={idAberta} />}
      {!fim && <Assombrado sala={sala} lista={privado?.assombrado ?? []} />}
    </div>
  );
}
