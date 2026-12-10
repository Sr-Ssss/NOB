import { PodioEscada } from '../../ui/podio';
import { podio } from '../../core/jogo';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../core/i18n';
import type { AcaoSala, VistaSala } from '../../core/sala';
import { Temporizador } from '../../ui/comuns';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoRagerob } from './info';
import { ArenaSvg, ModuloMini, PecaSvg, RoboCartao } from './desenho';
import { T_QUADRO, arenaDe, entre, type Quadro } from './quadro';
import { CABECAS, CORPOS, LOCOS, PRECO, type Cabeca, type Corpo, type Loco } from './pecas';
import { Apostadores, Estadio, Palco, Premios, QuemEnviou, Rosto, etiquetaModulo, infoModulo, moeda, nomeCabeca, nomeCorpo, nomeFase, nomeLoco, nomeRobo, roboPorId } from './comuns';
import { PASSOS_LANCE, PRECO_CONTROLO, T_COMBATE, T_CONTROLO, ativos, classificacao, posicoes, prometido, roboDe, type VistaRagerob } from './regras';
import './ragerob.css';
import { olhoFase } from '../../ui/olhoSegredo';
import { Icone, Medalha, Moeda } from './icones';

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Extract<AcaoSala, { tipo: 'jogo' }>['acao']) => enviar({ tipo: 'jogo', acao });

export interface PropsTelRagerob {
  v: VistaRagerob;
  sala: VistaSala;
  agora: () => number;
  eu: string;
  enviar: Enviar;
}

/** comando de carrinho telecomandado: frente/trás à esquerda, rodar à direita; envia ao carregar e ao largar */
function Comando({ enviar }: { enviar: Enviar }) {
  const estado = useRef({ f: 0, r: 0 });
  const mandar = () => jogo(enviar, { tipo: 'rr_conduzir', id: '', ...estado.current });
  // reenviar de vez em quando enquanto se carrega (a TV larga o comando de quem se cala)
  useEffect(() => {
    const i = setInterval(() => (estado.current.f || estado.current.r) && mandar(), 1500);
    return () => {
      clearInterval(i);
      estado.current = { f: 0, r: 0 };
    };
  }, []);
  const botao = (rot: number, eixo: 'f' | 'r', val: number, nome: string) => {
    const on = () => {
      estado.current = { ...estado.current, [eixo]: val };
      navigator.vibrate?.(15);
      mandar();
    };
    const off = () => {
      if (estado.current[eixo] !== val) return;
      estado.current = { ...estado.current, [eixo]: 0 };
      mandar();
    };
    return (
      <button
        class={'rr-btn-metal ' + eixo}
        aria-label={nome}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          on();
        }}
        onPointerUp={off}
        onPointerCancel={off}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && on()}
        onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && off()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Icone nome="seta" tam={44} rodar={rot} />
      </button>
    );
  };
  return (
    <div class="rr-comando">
      <div class="rr-esq">
        {botao(0, 'f', 1, t('rrFrente'))}
        {botao(180, 'f', -1, t('rrTras'))}
      </div>
      <div class="rr-dir">
        {botao(-90, 'r', -1, t('rrRodarEsq'))}
        {botao(90, 'r', 1, t('rrRodarDir'))}
      </div>
    </div>
  );
}

function Vida({ n }: { n: number }) {
  return (
    <div class="rr-vida" role="meter" aria-valuenow={n} aria-valuemin={0} aria-valuemax={100} aria-label={t('rrVida')}>
      <div style={{ width: `${n}%`, background: n > 50 ? '#5fbf3a' : n > 25 ? '#f2c230' : '#e0412b' }} />
    </div>
  );
}

/** "Olhe para a TV" (sem TV: "Esperando os outros…") */
const olha = (sala: VistaSala) => t(sala.semTv ? 'rrEsperaOutros' : 'rrOlhaTv');

/**
 * Sem TV: a arena pequena (por cima dos controlos), desenhada a partir dos quadros que o host manda
 * (src/jogos/ragerob/quadro.ts), interpolando entre os dois últimos para andar suave.
 */
function ArenaTel({ v, sala }: Pick<PropsTelRagerob, 'v' | 'sala'>) {
  const c = v.combate!;
  const q = c.quadro;
  const hist = useRef<{ a: Quadro | null; b: Quadro | null; em: number }>({ a: null, b: null, em: 0 });
  if (q && q.t !== hist.current.b?.t) hist.current = { a: hist.current.b, b: q, em: performance.now() };
  const [, setF] = useState(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setF((x) => x + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const h = hist.current;
  const quadro = h.b && h.a ? entre(h.a, h.b, (performance.now() - h.em) / T_QUADRO) : h.b;
  const nomes = Object.fromEntries(c.robos.map((id) => [id, nomeRobo(roboPorId(v, id), sala)]));
  return <div class="rr-arena-tel">{quadro ? <ArenaSvg c={arenaDe(quadro, v.robos)} nomes={nomes} condutores={{}} /> : <div class="rr-arena rr-arena-vazia" />}</div>;
}

function Montar({ v, sala, eu, enviar }: PropsTelRagerob) {
  const meu = v.robos.find((r) => r.dono === eu);
  const [corpo, setCorpo] = useState<Corpo>(meu?.corpo ?? 'quadrado');
  const [loco, setLoco] = useState<Loco>(meu?.loco ?? 'rodas');
  const [cabeca, setCabeca] = useState<Cabeca>(meu?.cabeca ?? 'galo');
  if (!meu) return <p class="centro">{olha(sala)}</p>;
  const feito = v.montados.includes(eu);
  const previa = { ...meu, corpo, loco, cabeca, modulos: [] };
  const linha = <T extends string>(rotulo: string, lista: T[], atual: T, mudar: (x: T) => void, nome: (x: T) => string, desenho: (x: T) => ComponentChildren) => (
    <div class="rr-pecas" role="group" aria-label={rotulo}>
      {lista.map((x) => (
        <button key={x} class={'rr-escolha' + (atual === x ? ' on' : '')} aria-pressed={atual === x} aria-label={nome(x)} onClick={() => mudar(x)}>
          {desenho(x)}
        </button>
      ))}
    </div>
  );
  return (
    <div class="rr-coluna">
      <div class="centro">
        <div class="rr-planta">
          <RoboCartao robo={previa} tam={150} />
        </div>
      </div>
      {linha(t('rrCarrocaria'), CORPOS, corpo, setCorpo, nomeCorpo, (x) => (
        <PecaSvg robo={{ ...previa, corpo: x }} peca="corpo" />
      ))}
      {linha(t('rrLocomocao'), LOCOS, loco, setLoco, nomeLoco, (x) => (
        <PecaSvg robo={{ ...previa, corpo: 'quadrado', loco: x }} peca="loco" />
      ))}
      {linha(t('rrCabeca'), CABECAS, cabeca, setCabeca, nomeCabeca, (x) => (
        <PecaSvg robo={{ ...previa, cabeca: x }} peca="cabeca" />
      ))}
      <button class={'rr-btn-grande' + (feito ? ' feito' : '')} aria-pressed={feito} onClick={() => jogo(enviar, { tipo: 'rr_montar', id: '', corpo, loco, cabeca })}>
        {t('rrMontar')}
      </button>
    </div>
  );
}

/** leilão ao vivo: os 5 ao mesmo tempo, um botão por módulo (entrada ou +50); o valor vai absoluto e não passa do que sobra */
function Leilao({ v, sala, eu, enviar }: PropsTelRagerob) {
  const l = v.leilao;
  if (!l) return null;
  const livre = (v.carteira[eu] ?? 0) - prometido(v, eu);
  const lance = (item: number, valor: number) => {
    navigator.vibrate?.(15);
    jogo(enviar, { tipo: 'rr_lance', id: '', item, valor });
  };
  return (
    <div class="rr-coluna">
      <p class="rr-livre">{t('rrLivre')} <Moeda n={livre} /></p>
      <Palco
        v={v}
        sala={sala}
        botao={(k) => {
          const x = l.lances[k];
          if (x?.id === eu) return <span class="rr-btn-lance meu"><Icone nome="certo" tam={30} /></span>;
          const n = x ? x.valor + PASSOS_LANCE[0] : PRECO[v.loja[k]];
          return (
            <button class={'rr-btn-lance' + (x ? '' : ' entrada')} disabled={n > livre} aria-label={x ? t('rrCobrir', { n: PASSOS_LANCE[0], v: n }) : t('rrDarEntrada')} onClick={() => lance(k, n)}>
              {x ? `+${PASSOS_LANCE[0]}` : <Icone nome="raquete" tam={26} />}
              <small>{moeda(n)}</small>
            </button>
          );
        }}
      />
    </div>
  );
}

function LojaPrivada({ v, eu, enviar }: PropsTelRagerob) {
  const din = v.carteira[eu] ?? 0;
  return (
    <div class="rr-coluna">
      <div class="rr-montra">
        {(v.lojaPrivada[eu] ?? []).map((m, k) => (
          <button
            key={k}
            class="rr-escolha"
            disabled={!m || PRECO[m] > din}
            title={m ? infoModulo(m) : undefined}
            aria-label={m ? t('rrComprar', { m: etiquetaModulo(m), n: PRECO[m] }) + '. ' + infoModulo(m) : t('rrComprado')}
            onClick={() => jogo(enviar, { tipo: 'rr_comprar', id: '', item: k })}
          >
            {m ? (
              <>
                <ModuloMini m={m} tam={84} />
                <span>{etiquetaModulo(m)}</span>
                <b>{moeda(PRECO[m])}</b>
              </>
            ) : (
              <span class="rr-grande"><Icone nome="certo" /></span>
            )}
          </button>
        ))}
      </div>
      <button class={'rr-btn-grande' + (v.enviaram.includes(eu) ? ' feito' : '')} aria-pressed={v.enviaram.includes(eu)} onClick={() => jogo(enviar, { tipo: 'rr_pronto', id: '' })}>
        {t('rrPronto')}
      </button>
    </div>
  );
}

function Apostar({ v, sala, eu, enviar }: PropsTelRagerob) {
  const robo = v.apostas[eu];
  return (
    <div class="rr-coluna">
      <div class="rr-lista-robos">
        {(v.grupos[v.combateIdx] ?? []).map((id) => (
          <button key={id} class={'rr-escolha' + (robo === id ? ' on' : '') + (robo ? '' : ' pisca')} aria-pressed={robo === id} onClick={() => (navigator.vibrate?.(15), jogo(enviar, { tipo: 'rr_apostar', id: '', robo: id }))}>
            <RoboCartao robo={roboPorId(v, id)!} tam={96} />
            <span>
              {robo === id && <Icone nome="certo" />} 
              {nomeRobo(roboPorId(v, id), sala)}
            </span>
            <Apostadores v={v} sala={sala} robo={id} tam={32} />
          </button>
        ))}
      </div>
      <Premios v={v} />
    </div>
  );
}

function Instalar({ v, sala, eu, enviar }: PropsTelRagerob) {
  const [escolhido, setSel] = useState<number | null>(null);
  const robo = roboPorId(v, roboDe(v, eu));
  const inv = v.inventario[eu] ?? [];
  if (!robo || (!inv.length && v.prontos.includes(eu))) return <p class="centro">{olha(sala)}</p>;
  // só um módulo: já vai escolhido
  const sel = inv.length === 1 ? 0 : escolhido !== null && escolhido < inv.length ? escolhido : null;
  const troca = sel !== null && robo.modulos.some(Boolean) ? Math.ceil(PRECO[inv[sel]] / 2) : 0;
  const tocar = (k: number) => {
    if (sel === null) return;
    navigator.vibrate?.(15);
    jogo(enviar, { tipo: 'rr_instalar', id: '', inv: sel, encaixe: k });
    setSel(null);
  };
  return (
    <div class="rr-coluna">
      <b class="centro">{nomeRobo(robo, sala)}</b>
      <div class="centro">
        <div class="rr-planta">
          <RoboCartao robo={robo} tam={240} seta pisca={sel !== null} nomeEncaixe={(k) => t('rrEncaixe', { n: k + 1 })} aoTocar={tocar} />
        </div>
      </div>
      {/* hint: trocar (encaixe laranja) custa isto */}
      <span class="rr-troca" style={{ visibility: troca ? 'visible' : 'hidden' }}>
        <Icone nome="troca" /> {moeda(troca)}
      </span>
      <div class="rr-pecas">
        {inv.map((m, k) => (
          <button key={k} class={'rr-escolha' + (sel === k ? ' on' : sel === null ? ' pisca' : '')} aria-pressed={sel === k} aria-label={etiquetaModulo(m) + '. ' + infoModulo(m)} title={infoModulo(m)} onClick={() => setSel(k)}>
            <ModuloMini m={m} tam={64} />
          </button>
        ))}
      </div>
      <button class={'rr-btn-grande' + (v.prontos.includes(eu) ? ' feito' : '')} aria-pressed={v.prontos.includes(eu)} onClick={() => jogo(enviar, { tipo: 'rr_pronto', id: '' })}>
        {t('rrPronto')}
      </button>
    </div>
  );
}

function Luta({ v, sala, eu, agora, enviar }: PropsTelRagerob) {
  const c = v.combate!;
  const roboId = roboDe(v, eu);
  const robo = roboPorId(v, roboId);
  const noCombate = !!roboId && c.robos.includes(roboId);
  const restante = Math.max(0, Math.ceil(T_COMBATE - (agora() - c.inicio) / 1000));
  const cond = roboId ? c.condutor[roboId] : undefined;
  const conduzo = v.def.modo === 'pilotos' ? noCombate : cond?.id === eu && cond.ate > agora();
  const vida = roboId ? c.vidas[roboId] ?? 0 : 0;
  const topo = (
    <div class="rr-topo-tel">
      <b>{noCombate ? nomeRobo(robo, sala) : t('rrAssistir')}</b>
      {noCombate && <Vida n={vida} />}
      <span>{conduzo && cond ? t('rrTeusSegundos', { s: Math.max(0, Math.ceil((cond.ate - agora()) / 1000)) }) : restante > 0 ? `${restante} s` : t('rrEncolhe')}</span>
    </div>
  );
  // sem TV: a arena pequena por cima dos controlos (decisão de 20/11)
  const arena = sala.semTv ? <ArenaTel v={v} sala={sala} /> : null;
  if (noCombate && vida <= 0)
    return (
      <>
        {topo}
        {arena}
        <p class="centro rr-grande"><Icone nome="pum" /> {t('rrKo')}</p>
        {!sala.semTv && <p class="centro">{t('rrOlhaTv')}</p>}
      </>
    );
  if (conduzo)
    return (
      <>
        {topo}
        {arena}
        <Comando enviar={enviar} />
      </>
    );
  const fila = roboId ? c.fila[roboId] ?? [] : [];
  const naFila = fila.indexOf(eu);
  return (
    <>
      {topo}
      {arena}
      {v.def.modo === 'normal' && noCombate ? (
        <div class="rr-coluna">
          <button class="rr-btn-grande rr-controlar" aria-label={naFila >= 0 ? t('rrNaFila', { n: naFila + 1 }) : t('rrControlar', { n: PRECO_CONTROLO })} disabled={naFila >= 0 || (v.carteira[eu] ?? 0) < PRECO_CONTROLO} onClick={() => jogo(enviar, { tipo: 'rr_controlar', id: '' })}>
            {naFila >= 0 ? (
              <span><Icone nome="ampulheta" /> {naFila + 1}º</span>
            ) : (
              <>
                <Icone nome="comando" tam={40} />
                <span><Icone nome="relogio" /> {T_CONTROLO} s</span>
                <span>{moeda(PRECO_CONTROLO)}</span>
              </>
            )}
          </button>
          {cond && cond.ate > agora() && (
            <p class="centro rr-apostadores" aria-label={t('rrOutroConduz')}>
              <Rosto v={v} sala={sala} id={cond.id} tam={44} /> <Icone nome="comando" /> {Math.max(0, Math.ceil((cond.ate - agora()) / 1000))} s
            </p>
          )}
        </div>
      ) : null}
      {!sala.semTv && <p class="centro">{t('rrOlhaTv')}</p>}
    </>
  );
}

/** sem TV: a ordem do combate (o que a TV mostrava) */
function OrdemTel({ v, sala }: Pick<PropsTelRagerob, 'v' | 'sala'>) {
  const r = v.resultado!;
  return (
    <ol class="rr-ordem rr-ordem-tel">
      {r.ordem.flatMap((gr, i) =>
        gr.map((id) => (
          <li key={id}>
            <Medalha lugar={i} /> {nomeRobo(roboPorId(v, id), sala)} · <Icone nome="pum" /> {r.dano[id] ?? 0}
          </li>
        )),
      )}
    </ol>
  );
}

export function TelemovelRagerob(p: PropsTelRagerob) {
  const { v, eu, agora } = p;
  const din = v.carteira[eu] ?? 0;
  const ativo = ativos(v).includes(eu);
  const participa = v.participantes.includes(eu);
  const semTv = !!p.sala.semTv;
  let corpo;
  const titulo = v.fase === 'montar' ? t('rrMontarTv') : v.fase === 'loja' ? t(v.def.loja === 'leilao' ? 'rrLeilaoTv' : 'rrLojaPrivadaTv') : v.fase === 'aposta' ? t('rrApostaTv') : v.fase === 'instalar' ? t('rrInstalarTv') : '';
  // sem TV, a audiência também vê a arena
  if (!participa && !(semTv && v.fase === 'combate' && v.combate)) corpo = <p class="centro">{t('rrAudiencia')}</p>;
  else if (v.fase === 'montar') corpo = <Montar {...p} />;
  else if (v.fase === 'loja') corpo = v.def.loja === 'leilao' ? <Leilao {...p} /> : !ativo ? <p class="centro">{t('rrSemDinheiro')}</p> : <LojaPrivada {...p} />;
  else if (v.fase === 'aposta') corpo = <Apostar {...p} />;
  else if (v.fase === 'instalar') corpo = <Instalar {...p} />;
  else if (v.fase === 'combate' && v.combate) return (
      <div class="pag jogo-ragerob tel">
        <Estadio />
        <Luta {...p} />
      </div>
    );
  else if (v.fase === 'resultado' && v.resultado) {
    const g = v.resultado.ganhos[eu] ?? 0;
    const meu = roboDe(v, eu);
    const ganhei = v.def.modo === 'normal' ? !!meu && v.resultado.vencedor === meu : (v.resultado.ordem[0] ?? []).includes(meu ?? '');
    const lugar = meu ? (posicoes(v.resultado.ordem)[meu] ?? 0) : 0;
    corpo = (
      <div class="rr-coluna centro">
        <p class="rr-grande">{meu ? (ganhei ? <><Icone nome="taca" /> {t('rrGanhaste')}</> : t('rrLugar', { n: lugar + 1 })) : t('rrSemApostaRes')}</p>
        <p class="rr-grande">
          <b class={g >= 0 ? 'rr-mais' : 'rr-menos'}>{g >= 0 ? '+' + g : g}</b>
        </p>
        {semTv ? <OrdemTel v={v} sala={p.sala} /> : <p>{t('rrOlhaTv')}</p>}
      </div>
    );
  } else if (v.fase === 'fim') {
    const lista = classificacao(v);
    const lugar = lista.findIndex((x) => x.id === eu);
    corpo = (
      <div class="rr-coluna centro">
        <p class="rr-grande">{lugar === 0 && <Icone nome="taca" />} {t('rrLugar', { n: lugar + 1 })}</p>
        {semTv ? (
          <>
            {/* sem TV: a classificação e (só o líder) jogar outra vez / menu */}
            <PodioEscada sala={p.sala} podio={podio(v.participantes, Object.fromEntries(lista.map((x) => [x.id, x.valor])))} />
            {p.sala.vipId === eu && (
              <div class="linha">
                <button class="botao cresce" onClick={() => p.enviar({ tipo: 'outra_vez', id: '' })}>
                  {t('jogarOutraVez')}
                </button>
                <button class="botao sec" onClick={() => p.enviar({ tipo: 'menu', id: '' })}>
                  {t('menu')}
                </button>
              </div>
            )}
          </>
        ) : (
          <p>{t('rrOlhaTv')}</p>
        )}
      </div>
    );
  }
  return (
    <div class="pag jogo-ragerob tel">
      <Estadio fechado />
      <CabecalhoJogo
        sala={p.sala}
        eu={eu}
        enviar={p.enviar}
        info={infoRagerob}
        segredo={v.fase === 'loja' ? v.def.loja !== 'leilao' : olhoFase(v.fase, ['montar', 'aposta', 'instalar'], ['combate', 'resultado'])}
        tempo={v.fase !== 'fim' && v.fase !== 'resultado' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={
          <>
            <span>{nomeFase(v)}</span>
            <b>{moeda(din)}</b>
          </>
        }
        pausa={v.restante !== null}
      />
      {(v.inventario[eu]?.length ?? 0) > 0 && v.fase !== 'instalar' && (
        <div class="rr-inv" role="img" aria-label={t('rrInventario') + ': ' + v.inventario[eu].map(etiquetaModulo).join(', ')}>
          <Icone nome="caixa" tam={30} />
          {v.inventario[eu].map((m, k) => (
            <ModuloMini key={k} m={m} tam={34} />
          ))}
        </div>
      )}
      {participa && titulo && <h2 class="rr-titulo-tel">{titulo}</h2>}
      {corpo}
      {participa && semTv && v.fase === 'loja' && v.def.loja === 'privada' && <QuemEnviou sala={p.sala} ids={ativos(v)} feitos={v.enviaram} />}
    </div>
  );
}
