import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, BarraSegurar, Temporizador } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import { limiarVigia, type Privado, type PrivadoPirata, type VistaPirata } from './regras';
import { Cartaz, Lanterna, Palco, Revelacao, TABUAS, Vigia, type PropsPirata } from './comuns';
import { PodioEscada } from '../../ui/podio';
import { Progresso } from '../../ui/ecraunico';
import { AcabarPartida } from '../../ui/acabarPartida';
import { BotaoPopup } from '../../ui/verPopup';
import { chaveSegurar, eventosSegurar } from '../../ui/acessibilidade';
import { OlhoSegredo, olhoFase } from '../../ui/olhoSegredo';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });
export const T_SEGURAR = 2000;

/**
 * Botão "Identidade" (info/arquitetura.md → regra dos papéis secretos): segurar 3 s mostra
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
          {v.fase === 'noite' && p.vivo && <p>{t(acao as Chave, { n: n ?? '' })}</p>}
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
                  {t('prNoiteN', { n: r.n })}: {textoResultado(r, nome)}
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
function Pergaminho({ sala, v, sel, escolher, ninguem = false, alt }: { sala: VistaSala; v: VistaPirata; sel: string | null | undefined; escolher?: (id: string | null) => void; ninguem?: boolean; alt: number }) {
  const n = v.participantes.length + (ninguem ? 1 : 0);
  const cols = n <= 6 ? 2 : n <= 12 ? 3 : 4;
  const filas = Math.ceil(n / cols);
  return (
    <div class="pr-lista" style={{ '--cols': cols, '--fila': `min(112px, ${Math.floor((alt - (filas - 1) * 6) / filas)}px)` }}>
      {v.participantes.map((id, k) => {
        const vivo = v.vivos.includes(id);
        return (
          <button key={id} class={'pr-mini' + (sel === id ? ' on' : '')} style={{ '--rot': [-2, 1.5, 1, -1.5, -1, 2][k % 6] + 'deg' }} disabled={!vivo || !escolher} onClick={() => escolher?.(id)}>
            <Avatar n={avatarDe(sala, id)} tam={60} />
            <span>{nomeDe(sala, id)}</span>
          </button>
        );
      })}
      {ninguem && (
        <button class={'pr-mini' + (sel === null ? ' on' : '')} disabled={!escolher} onClick={() => escolher?.(null)}>
          <span class="pr-x">✕</span>
          <span>{t('prNinguem')}</span>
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
const COMO: Record<VistaPirata['fora'][number]['quando'], string> = { noite: '🏴‍☠️', dia: '🗳️', canhao: '🎣', saiu: '🚪' };

/** física de quem flutua: cada um vai em linha reta, ressalta nas bordas (tipo DVD) e choca com os outros
 *  (círculos de massa igual). Escreve só `transform` direto no DOM em cada frame: sem re-render, não trava. */
type Corpo = { x: number; y: number; vx: number; vy: number; w: number };
const LARG = 120;
const RAIO = 52;
function useFlutuar(caixa: { current: HTMLDivElement | null }, ids: string[]) {
  const corpos = useRef(new Map<string, Corpo>());
  const chave = ids.join(',');
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const nos = [...el.querySelectorAll<HTMLElement>('.pr-flutua')];
    const { width: W, height: H } = el.getBoundingClientRect();
    const xMax = Math.max(1, W - LARG);
    const [yMin, yMax] = [40, Math.max(41, H - 150)];
    // quem chega agora entra espalhado numa grelha; velocidades lentas e diferentes
    ids.forEach((id, k) => {
      if (corpos.current.has(id)) return;
      const ang = k * 2.39 + 0.6;
      const vel = 16 + ((k * 7) % 5) * 4;
      corpos.current.set(id, { x: ((k % 3) + 0.2) * (xMax / 3), y: yMin + (Math.floor(k / 3) % 5) * ((yMax - yMin) / 5), vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, w: 0.6 + (k % 4) * 0.15 });
    });
    const lista = ids.map((id) => corpos.current.get(id)!);
    const pinta = (t: number) =>
      lista.forEach((c, k) => {
        if (nos[k]) nos[k].style.transform = `translate(${c.x}px, ${c.y}px) rotate(${8 * Math.sin((t / 1000) * c.w + k)}deg)`;
      });
    const parado = document.documentElement.classList.contains('sem-anim') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    pinta(0);
    if (parado) return;
    let antes = performance.now();
    let pedido = requestAnimationFrame(function passo(agora) {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      for (const c of lista) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.x < 0 || c.x > xMax) {
          c.vx = -c.vx;
          c.x = Math.min(xMax, Math.max(0, c.x));
        }
        if (c.y < yMin || c.y > yMax) {
          c.vy = -c.vy;
          c.y = Math.min(yMax, Math.max(yMin, c.y));
        }
      }
      for (let i = 0; i < lista.length; i++)
        for (let j = i + 1; j < lista.length; j++) {
          const a = lista[i];
          const b = lista[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d >= 2 * RAIO) continue;
          const nx = dx / d;
          const ny = dy / d;
          const sobra = (2 * RAIO - d) / 2;
          a.x -= nx * sobra;
          a.y -= ny * sobra;
          b.x += nx * sobra;
          b.y += ny * sobra;
          // choque elástico: trocam a velocidade na direção do choque (só se se aproximam)
          const vr = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (vr > 0) {
            a.vx -= vr * nx;
            a.vy -= vr * ny;
            b.vx += vr * nx;
            b.vy += vr * ny;
          }
        }
      pinta(agora);
      pedido = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(pedido);
  }, [chave]); // só muda quando alguém novo cai ao mar
}

/** fora do jogo: o ecrã todo debaixo de água (fundo fixo por trás do conteúdo) com todos os que já foram ao mar
 *  a flutuar (useFlutuar: ressaltam nas bordas e chocam entre si). */
function NoMar({ sala, v }: { sala: VistaSala; v: VistaPirata }) {
  const caixa = useRef<HTMLDivElement>(null);
  useFlutuar(caixa, v.fora.map((f) => f.id));
  return (
    <div class="pr-nomar" aria-hidden="true" ref={caixa}>
      <svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="prnmm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#5cc8f0" />
            <stop offset=".45" stop-color="#1f78b8" />
            <stop offset="1" stop-color="#0a2e5c" />
          </linearGradient>
          <linearGradient id="prnmr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff" stop-opacity=".35" />
            <stop offset="1" stop-color="#fff" stop-opacity="0" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill="url(#prnmm)" />
        {/* superfície vista de baixo e raios de luz */}
        <path d="M0 22 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V0 H0Z" fill="#a5e4ff" opacity=".5" />
        <path d="M0 22 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7" />
        <path d="M40 20 L-20 520 H70Z M160 20 L120 560 H220Z M290 20 L250 520 H340Z" fill="url(#prnmr)" />
        {/* peixes ao longe (silhuetas) */}
        <g fill="#0d4f86" opacity=".6">
          <path d="M250 150 q10 -7 20 0 q-10 7 -20 0Z M270 150 l7 -5 v10Z" />
          <path d="M280 165 q8 -5 16 0 q-8 5 -16 0Z M296 165 l5 -4 v8Z" />
          <path d="M60 380 q10 -7 20 0 q-10 7 -20 0Z M80 380 l7 -5 v10Z" />
        </g>
        {/* fundo: rochas, areia, algas e corais */}
        <path d="M0 560 q40 -40 90 -18 q30 -30 70 -6 V640 H0Z" fill="#3c4a5c" stroke="#000" stroke-width="3" />
        <path d="M230 600 q30 -46 80 -30 q30 -10 50 6 V640 H230Z" fill="#4a5a6e" stroke="#000" stroke-width="3" />
        <path d="M0 606 q60 -22 120 -6 t120 -8 t120 6 V640 H0Z" fill="#e8c98a" stroke="#000" stroke-width="3" />
        <path d="M0 622 q60 -10 120 -2 t120 -4 t120 4" fill="none" stroke="#c9a86a" stroke-width="3" />
        <path d="M32 610 q-12 -30 4 -56 q14 -24 0 -52 M54 606 q10 -26 -4 -48 M306 604 q12 -30 -4 -56 q-12 -22 2 -44 M330 606 q-8 -22 4 -40" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round" />
        <path d="M32 610 q-12 -30 4 -56 q14 -24 0 -52 M54 606 q10 -26 -4 -48 M306 604 q12 -30 -4 -56 q-12 -22 2 -44 M330 606 q-8 -22 4 -40" fill="none" stroke="#3fb34f" stroke-width="6" stroke-linecap="round" />
        <path d="M180 606 v-22 m0 8 l-10 -10 m10 2 l10 -12 m-10 22 l12 -6" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" />
        <path d="M180 606 v-22 m0 8 l-10 -10 m10 2 l10 -12 m-10 22 l12 -6" fill="none" stroke="#ff7a8a" stroke-width="4.5" stroke-linecap="round" />
        <g class="pr-bolhas" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="2">
          <circle cx="250" cy="560" r="9" />
          <circle cx="262" cy="520" r="6" />
          <circle cx="246" cy="485" r="7" />
          <circle cx="90" cy="520" r="5" />
          <circle cx="98" cy="490" r="3.5" />
        </g>
      </svg>
      {v.fora.map((f) => (
        <div key={f.id} class="pr-flutua">
          <Avatar n={avatarDe(sala, f.id)} tam={64} />
          <span class="pr-placa">
            {COMO[f.quando]} {nomeDe(sala, f.id)}
          </span>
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
function Espera({ texto, semTv = false, children }: { texto: string; semTv?: boolean; children?: ComponentChildren }) {
  return (
    <div class="pr-espera">
      {/* sem TV o palco vem por baixo: sem a vigia grande */}
      {!semTv && <Vigia />}
      <h2 class="pr-frase">{texto}</h2>
      {children}
    </div>
  );
}

function Escolher({ sala, v, enviada, tipo, ninguem = false, enviar }: { sala: VistaSala; v: VistaPirata; enviada: string | null | undefined; tipo: 'pr_noite' | 'pr_votar' | 'pr_levar'; ninguem?: boolean; enviar: Enviar }) {
  const [sel, setSel] = useState<string | null | undefined>(undefined);
  // depois de confirmar não fica nada destacado: quem espreita o ecrã não vê a escolha (sigilo)
  const atual = sel;
  const feito = enviada !== undefined && sel === undefined;
  const bloqueado = tipo === 'pr_votar' && enviada !== undefined;
  return (
    <>
      {/* altura livre para a grelha: a votação tem mais uma linha de aviso; o Artilheiro, uma frase de 2 linhas */}
      <Pergaminho sala={sala} v={v} sel={atual} escolher={bloqueado ? undefined : setSel} ninguem={ninguem} alt={ninguem ? 300 : tipo === 'pr_levar' ? 330 : 370} />
      {feito ? (
        <p class="centro pr-ok">{t('prConfirmado')}</p>
      ) : (
        <button
          class="botao grande"
          disabled={sel === undefined}
          onClick={() => {
            jogo(enviar, { tipo, alvo: sel });
            setSel(undefined);
          }}
        >
          {t('prConfirmar')}
        </button>
      )}
    </>
  );
}

function Frase({ texto }: { texto: string }) {
  return <h2 class="pr-frase">{texto}</h2>;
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
  if (!vivo)
    return (
      <div class="pr-espera">
        <h2 class="pr-frase">{t('prMar')}</h2>
        <p class="pr-mar-txt">{t('prMarTxt')}</p>
      </div>
    );
  switch (v.fase) {
    case 'noite':
      return (
        <>
          <Frase texto={t('prNoiteTel')} />
          <Escolher key={'n' + v.noite} sala={sala} v={v} enviada={p?.escolha ?? undefined} tipo="pr_noite" enviar={enviar} />
        </>
      );
    case 'amanhecer': {
      const r = p?.resultado;
      const txt = r ? textoResultado(r, nome) : t('prNada');
      return (
        <>
          <Frase texto={t('prAmanhecer')} />
          <div class="pr-nota">
            <span class="pr-prego" />
            {txt}
          </div>
        </>
      );
    }
    case 'votar':
      return (
        <>
          <Frase texto={t('prVotar')} />
          <p class="centro mini">{t('prVotoFixo')}</p>
          <Escolher key={'v' + v.noite} sala={sala} v={v} enviada={p && 'voto' in p ? p.voto : undefined} tipo="pr_votar" ninguem enviar={enviar} />
        </>
      );
    case 'discussao':
      return (
        <>
          <Espera texto={sala.semTv ? t('conversem') : t('prDiscussao')} semTv={sala.semTv} />
          {sala.vipId === eu && (
            <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'pr_votar_ja' })}>
              {t('prVotarJa')}
            </button>
          )}
        </>
      );
    case 'artilheiro':
      return <Espera texto={t('prArtilheiroOutros')} semTv={sala.semTv} />;
    default:
      return sala.semTv ? null : <Espera texto={t('prOlheTv')} />;
  }
}

export function TelemovelPirata({ sala, v, agora, eu, privado, enviar, idAberta }: PropsPirata & { eu: string; privado: PrivadoPirata | null; enviar: Enviar; idAberta?: boolean }) {
  const [ajuda, setAjuda] = useState(false);
  const lider = sala.vipId === eu;
  const fim = v.fase === 'fim';
  // sem TV, um só ecrã: por baixo da minha parte, o que a TV mostraria (igual para todos os papéis)
  // o Artilheiro, enquanto escolhe, não precisa do palco (é ele que a TV mostraria)
  const comPalco = sala.semTv && !(v.fase === 'artilheiro' && v.artilheiro?.id === eu) && (!v.participantes.includes(eu) || !v.vivos.includes(eu) || !['carta', 'noite', 'votar'].includes(v.fase));
  const pirata = v.papeis[eu] === 'pirata';
  const ganhei = fim && (v.vencedor === 'piratas') === pirata;
  // atirado ao mar (e não é o Pescador a escolher): o ecrã todo fica debaixo de água
  const noMar = !fim && v.participantes.includes(eu) && !v.vivos.includes(eu) && !(v.fase === 'artilheiro' && v.artilheiro?.id === eu);
  return (
    <div class={'pag jogo-pirata tel' + (noMar ? ' no-mar' : '')}>
      {noMar ? <NoMar sala={sala} v={v} /> : <NoBarco noite={v.fase === 'carta' || v.fase === 'noite'} />}
      <div class="topo">
        <span>{t('prNome')}</span>
        <OlhoSegredo segredo={olhoFase(v.fase, ['carta', 'noite', 'votar'], ['amanhecer', 'artilheiro', 'disparo', 'discussao', 'resultado'])} />
        <button class="chip" aria-label={t('comoJogar')} onClick={() => setAjuda(!ajuda)}>
          ⓘ
        </button>
        <AcabarPartida sala={sala} eu={eu} enviar={enviar} />
        {!fim && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
      </div>
      {ajuda && (
        <div class="cartao" onClick={() => setAjuda(false)}>
          <b>{t('prNome')}</b> — {t('ajudaPirata', { segurar: t(chaveSegurar('idSegurar')) })}
        </div>
      )}
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      {fim ? (
        <>
          {v.participantes.includes(eu) && (
            <h1 class="pergunta">
              {ganhei ? t('prGanhaste') : t('prPerdeste')} {t('prPontos', { n: v.pontos[eu] ?? 0 })}
            </h1>
          )}
          {/* sem TV: a revelação (papéis e noites) não cabe por cima do placar; abre-se pelo botão */}
          {sala.semTv && (
            <BotaoPopup rotulo="📜 ☠️ 🔭 🩹">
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
    </div>
  );
}
