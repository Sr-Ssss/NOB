import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Arte, type Camada } from './artes/lapis';
import { infinito } from '../../core/jogo';
import { vibrar } from '../../ui/acessibilidade';
import { Icone } from './icones';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { Dado, DadoRola } from './artes/dados';
import type { AcaoCasa, EstadoHex } from './artes/tabuleiro';
import { CORES_MAGO, ColmeiaDuelo, Retrato, indice } from './colmeia';
import { BatalhaOuUltima, Classificacao, Gemas, SeloDado, faixa, useBatalhaNova, useEsperaBatalha, type PropsDuelo } from './comuns';
import { Baralho } from './baralho';
import { EfeitosHtml, efeitosTexto } from './artes/efeitos';
import { CartaJogo, type EstadoRanhura, type Ranhura } from './artes/cartaJogo';
import { ENCAIXE, Mago } from './artes/magos';
import { BotaoPoder, SimboloPoder, lancarPoder } from './artes/poderes';
import { Boneco18 } from '../../ui/bonecos';
import { avatarDe } from '../5050/tv';

import { Zoom } from './zoom';
import { CUSTO, MAGOS_PODERES, type Criatura, type Poder } from './criaturas';
import { TORNAR, acaoModo, dadoALargar, dadoPara, faceAcao, modoAuto, modos, modosMao, motivoPoder, opcoesModo, passoPoder, poderCompleto, tocarPoder, type FaceTornar, type Modo, type Opcoes } from './jogadas';
import { casasAndar, casasLobo, chegaParaComprar, cria, custoDado, dadoServe, foraDuelo, podeComprar, type AlvoPoder, type Cria, type Desenhos, type Face } from './regras';
import type { Casa } from './tabuleiro';
import { NOME_FACE, TEXTO_CRIATURA, TEXTO_PODER, TXT } from './textos';
import { BotaoMudar } from '../../ui/mudar';

type Enviar = (a: AcaoSala) => void;
export type PropsBatalha = PropsDuelo & { eu: string; desenhos: Desenhos; enviar: Enviar };
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });
/** quanto antes do fim da tua vez o telemóvel volta a vibrar (pedido 15/12: só no último segundo) */
const AVISO_FIM = 1_000;

/** as casas acesas de um passo */
function acender(v: PropsDuelo['v'], o: Opcoes): Map<Casa, EstadoHex> {
  const m = new Map<Casa, EstadoHex>(o.casas.map((c) => [c, 'aceso']));
  for (const id of o.alvos) m.set(cria(v, id)!.casa, 'alvo');
  return m;
}

/** o tabuleiro do telemóvel: zoom com dois dedos; sem TV vai para cima do painel e fica preso ao topo */
function Mesa({
  v,
  sala,
  desenhos,
  acesas,
  marcadas,
  aoTocar,
  tocarCriatura,
  fantasma,
  acao,
  confirmar,
}: Pick<PropsBatalha, 'v' | 'sala' | 'desenhos'> & { acesas?: Map<Casa, EstadoHex>; marcadas?: Casa[]; aoTocar?: (c: Casa) => void; tocarCriatura?: (c: Cria) => void; fantasma?: { c: Cria; casa: Casa }; acao?: AcaoCasa; confirmar?: Casa }) {
  return (
    <div class={'dr-mesa-tel' + (sala.semTv ? ' cima' : '')}>
      <Zoom>
        <ColmeiaDuelo v={v} desenhos={desenhos} placa nome={(id) => nomeDe(sala, id)} acesas={acesas} marcadas={marcadas} aoTocar={aoTocar} tocarCriatura={tocarCriatura} fantasma={fantasma} acao={acao} confirmar={confirmar} />
      </Zoom>
    </div>
  );
}

/** a carta de uma criatura (tocada no tabuleiro), por cima de tudo; tocar fora fecha */
function VerCarta({ v, desenhos, id, fechar }: Pick<PropsBatalha, 'v' | 'desenhos'> & { id: number | null; fechar: () => void }) {
  const x = id === null ? undefined : cria(v, id);
  if (!x) return null;
  const { carta, rotulo } = cartaDe(x, desenhos);
  return (
    <div class="dr-popup-fundo" onClick={fechar}>
      <div class="dr-popup dr-ver-carta" role="dialog" aria-modal="true" aria-label={rotulo} onClick={(ev) => ev.stopPropagation()}>
        <div class="dr-ver-carta-caixa">{carta}</div>
        <button class="botao sec" onClick={fechar}>
          {TXT.fechar}
        </button>
      </div>
    </div>
  );
}

/** quem está a jogar agora (maior e colorido no topo): a vez, o dono do lobo ou os 2 da batalha; no rodar ninguém (todos rodam) */
function aJogar(v: PropsBatalha['v']): string[] {
  const dono = (id: number | null | undefined) => cria(v, id ?? undefined)?.dono;
  if (v.fase === 'vez') return v.vez ? [v.vez] : [];
  if (v.fase === 'lobo') return [dono(v.lobo)].filter((x): x is string => !!x);
  if (v.fase === 'batalha') return [dono(v.batalha?.de), dono(v.batalha?.alvo)].filter((x): x is string => !!x);
  return [];
}

/** 7 (15/12): todos os magos no topo (tu primeiro): foto de perfil e os dados que tiraram; quem joga fica maior e colorido, os outros pequenos e apagados */
function Jogadores({ v, sala, eu }: Pick<PropsBatalha, 'v' | 'sala' | 'eu'>) {
  const agora = aJogar(v);
  return (
    <div class={'dr-rivais dr-todos' + (agora.length ? ' com-vez' : '')} role="group" aria-label={TXT.magos}>
      {[...v.participantes.filter((id) => id === eu), ...v.participantes.filter((id) => id !== eu)]
        .map((id) => {
          const m = v.magos[id];
          const fora = foraDuelo(v, id);
          return (
            <div key={id} class={'dr-rival' + (fora ? ' fora' : '') + (agora.includes(id) ? ' on' : '') + (id === eu ? ' eu' : '')} title={nomeDe(sala, id)}>
              <span class="dr-perfil" style={{ borderColor: CORES_MAGO[indice(v, id)] }} aria-label={nomeDe(sala, id)} role="img">
                {m.roupa && (
                  <Mago roupa={m.roupa} tam={60}>
                    <Boneco18 n={avatarDe(sala, id)} tam={ENCAIXE.tam} />
                  </Mago>
                )}
              </span>
              <span class="dr-rival-dados">
                {m.dados.map((f, i) => (
                  <DadoRola key={i} face={faceAcao(f)} tam={18} />
                ))}
              </span>
            </div>
          );
        })}
    </div>
  );
}

/** as ranhuras da carta: o dado fica na da ação já feita nesta volta; acende-se a que o dado escolhido pode usar */
function ranhurasDe(c: Cria, podem: Modo[] = [], lutaSemDado = false): Partial<Record<Ranhura, EstadoRanhura>> {
  const r: Partial<Record<Ranhura, EstadoRanhura>> = {};
  if (c.andou) r.andar = 'usada';
  // o especial conta como o ataque da volta
  if (c.agiu) Object.assign(r, { atacar: 'usada', especial: 'fechada' });
  for (const m of podem) {
    const k: Ranhura = m === 'lutar' ? 'atacar' : m;
    if (!r[k]) r[k] = m === 'lutar' && lutaSemDado ? 'luta' : 'acesa';
  }
  return r;
}

/**
 * As tuas criaturas como cartas (com o teu desenho), para o baralho. Com `grupo` (15/12: uma carta por tipo), a carta é do tipo todo:
 * mostra quantas há (×N) e a ranhura só fica usada quando todas a usaram; ferimentos e efeitos são os de `c`.
 */
function cartaDe(c: Cria, desenhos: Desenhos, apagada = false, podem: Modo[] = [], aoTocar?: (r: Ranhura) => void, lutaSemDado = false, grupo: Cria[] = [c]) {
  const n = grupo.length;
  const junta = { ...c, andou: grupo.every((x) => x.andou), agiu: grupo.every((x) => x.agiu) };
  const nome = TEXTO_CRIATURA[c.tipo].nome;
  return {
    id: c.id,
    apagada,
    rotulo: `${n > 1 ? TXT.quantas(n, nome) : nome}${c.ferimentos ? ', ' + TXT.ferimentos(c.ferimentos) : ''} ${efeitosTexto(c)}`,
    carta: (
      <div class="dr-carta-grupo">
        <CartaJogo criatura={c.tipo} estilo="classe" ferimentos={c.ferimentos} ranhuras={ranhurasDe(junta, podem, lutaSemDado)} aoTocar={aoTocar} efeitos={<EfeitosHtml c={c} tam={16} class="cj-efeitos" />}>
          <Retrato criatura={c.tipo} tracos={desenhos[c.dono]?.[c.tipo]} tam={150} autocolante />
        </CartaJogo>
        {n > 1 && (
          <b class="dr-quantas" aria-hidden="true">
            ×{n}
          </b>
        )}
      </div>
    ),
  };
}

/** as tuas criaturas por tipo (15/12): a 1.ª de cada lista representa a carta (a escolhida, se for desse tipo, ou a 1.ª que `pode`) */
function porTipo(l: Cria[], qual: number | null, pode: (x: Cria) => boolean = () => true): Cria[][] {
  const m = new Map<Criatura, Cria[]>();
  for (const x of l) m.set(x.tipo, [...(m.get(x.tipo) ?? []), x]);
  return [...m.values()].map((g) => {
    const r = g.find((x) => x.id === qual) ?? g.find(pode) ?? g[0];
    return [r, ...g.filter((x) => x !== r)];
  });
}

const ORDEM: Modo[] = ['lutar', 'andar', 'atacar', 'especial'];

function Rodar({ v, sala, eu, agora, desenhos, enviar }: PropsBatalha) {
  const m = v.magos[eu];
  return (
    <div class="cartao dr-bloco">
      {sala.semTv && <Mesa v={v} sala={sala} desenhos={desenhos} />}
      <div class="dr-bandeja dr-rodar">
        {m.dados.map((f, i) => (
          <button
            key={i}
            class="dr-bt-dado"
            disabled={m.pronto || (m.relancou && m.gemas < 1)}
            aria-label={TXT.rodarDado(NOME_FACE[f])}
            onClick={() => jogo(enviar, { tipo: 'dr_rodar', i })}
          >
            <DadoRola face={faceAcao(f)} tam={60} />
            {!m.pronto && <SeloDado selo={m.relancou ? 'gema' : 'gratis'} />}
          </button>
        ))}
        <Gemas n={m.gemas} />
      </div>
      {m.pronto ? (
        <>
          <p class="dr-espera" role="status" aria-label={TXT.aEspera}>
            <Icone n="ampulheta" />
          </p>
          {/* enquanto falta alguém: voltar a relançar (src/ui/mudar.tsx) */}
          <BotaoMudar terminaEm={v.terminaEm} restante={v.pausaRestante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'dr_voltar' })} />
        </>
      ) : (
        <button class="botao grande dr-ok" aria-label={TXT.ficoAssim} onClick={() => jogo(enviar, { tipo: 'dr_pronto' })}>
          ✓
        </button>
      )}
    </div>
  );
}

function UsarPoder({ poder, fechar, ...p }: PropsBatalha & { poder: Poder; fechar: () => void }) {
  const { v, sala, eu, desenhos, enviar } = p;
  const [a, setA] = useState<AlvoPoder>({});
  const o = passoPoder(v, eu, poder, a);
  const completo = poderCompleto(poder, a);
  const marcadas = [...[a.criatura, a.outra].flatMap((n) => cria(v, n)?.casa ?? []), ...(a.casa ? [a.casa] : []), ...(a.casas ?? [])];
  const vazio = !Object.keys(a).length;
  const dica = completo ? '' : poder === 'muralha' ? TXT.muralhaFaltam(3 - (a.casas?.length ?? 0)) : poder === 'troca' ? TXT.trocaPrimeira : poder === 'empurrao' && a.criatura !== undefined ? TXT.empurraCasa : TXT.passoAlvo.slice(3);
  return (
    <div class="cartao dr-bloco">
      <h2 class="dr-poder-tit">
        <SimboloPoder p={poder} tam={40} />
        {TXT.poderUsar(TEXTO_PODER[poder].nome)}
      </h2>
      <p class="mini">{TEXTO_PODER[poder].efeito}</p>
      <Mesa v={v} sala={sala} desenhos={desenhos} acesas={acender(v, o)} marcadas={marcadas} aoTocar={(c) => setA(tocarPoder(poder, a, c, v.criaturas.find((x) => x.casa === c)?.id))} />
      <p role="status">{dica}</p>
      <div class="linha">
        <button class="botao sec" onClick={() => (vazio ? fechar() : setA({}))}>
          {TXT.cancelar}
        </button>
        <button
          class="botao cresce"
          disabled={!completo}
          onClick={() => {
            jogo(enviar, { tipo: 'dr_poder', poder, alvo: a });
            lancarPoder(poder);
            fechar();
          }}
        >
          {TXT.confirmarJogada}
        </button>
      </div>
    </div>
  );
}

/**
 * A tua vez (26/11): 2 toques e sem texto.
 * A carta do meio está sempre escolhida. Dado (moldura laranja) → as casas da ação dessa carta acendem logo
 * (coringa: popup com pegadas/raio/redemoinho primeiro) → tocar numa casa marca-a (fantasma a pulsar)
 * → tocar outra vez na mesma faz a jogada. Tocar noutra ranhura acesa muda a ação. Lutar colado: espadas cruzadas na carta, sem dado.
 * Trocar o dado: bolinha de gema (Habilidade/Fazer algo) ou caixote (Andar/Coringa) ao lado dos dados.
 */
/** 1A (15/12): os 3 passos da vez, sempre à vista por cima da bandeja; o de agora maior e laranja, os feitos com visto */
const PASSOS: Camada[][] = [
  [['M18 18H82V82H18Z', '#fffdf2', 6], ['M30 36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M58 64a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M44 50a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', '#2b2a33', 2]],
  [['M26 12H74V88H26Z', '#fffdf2', 6], ['M36 30H64M36 44H56', undefined, 5]],
  [['M50 12L84 31V69L50 88L16 69V31Z', '#b6d093', 6]],
];
function Passos({ agora }: { agora: number }) {
  return (
    <div class="dr-passos" aria-hidden="true">
      {PASSOS.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <b />}
          <span class={'dr-passo' + (i < agora ? ' feito' : i === agora ? ' agora' : '')}>
            <Arte c={c} tam={26} />
            {i < agora && <i />}
          </span>
        </Fragment>
      ))}
    </div>
  );
}

/** poderes do mago: pequenos, só o símbolo (segurar o dedo ou rato por cima mostra nome + efeito num balão) */
function Poderes({ v, eu, usar }: Pick<PropsBatalha, 'v' | 'eu'> & { usar: (p: Poder) => void }) {
  return (
    <div class="dr-poderes compacto" role="group" aria-label={TXT.poderes}>
      {MAGOS_PODERES[v.magos[eu].roupa!].map((x) => {
        // a cinzento diz porquê: visto (já usaste um), mira riscada (sem alvo) ou custo a vermelho (faltam gemas)
        const mot = motivoPoder(v, eu, x);
        return (
          <BotaoPoder key={x} poder={x} cls={mot ? 'sem-' + mot : ''} motivo={mot && TXT.semPoder[mot]} usar={() => usar(x)}>
            {mot === 'usado' ? <Icone n="feito" tam={20} /> : mot === 'alvo' ? <Icone n="semAlvo" tam={20} /> : <Gemas n={CUSTO[x]} tam={16} />}
          </BotaoPoder>
        );
      })}
    </div>
  );
}

/** a última jogada (sobrevive ao remontar da `Vez`): a mesma carta e o mesmo dado ficam escolhidos na vez seguinte */
interface Ultima {
  volta: number;
  qual: number;
  real?: Face;
  como: FaceTornar | null;
}

/** estado inicial da vez: a carta da última jogada (se ainda pode agir) ou a 1.ª que pode; o dado igual ao último, se servir */
function inicioVez(v: PropsBatalha['v'], eu: string, ult: Ultima | null) {
  const dados = v.magos[eu].dados;
  const minhas = v.criaturas.filter((c) => c.dono === eu);
  const pode = (x: Cria) => modosMao(v, x, dados).length > 0;
  const antes = ult ? minhas.find((x) => x.id === ult.qual && pode(x)) : undefined;
  const c = antes ?? minhas.find(pode) ?? minhas[0];
  const vazio = { qual: c?.id ?? null, dado: null as number | null, como: null as FaceTornar | null, modo: null as Modo | null };
  if (!c || !antes || !ult?.real || ult.volta !== v.volta) return vazio;
  const i = dados.indexOf(ult.real);
  const modo = i >= 0 ? modoAuto(v, c, ult.real === 'coringa' ? (ult.como ?? undefined) : ult.real) : null;
  return modo ? { qual: c.id, dado: i, como: ult.real === 'coringa' ? ult.como : null, modo } : vazio;
}

function Vez(p: PropsBatalha & { ultima: { current: Ultima | null } }) {
  const { v, sala, eu, desenhos, enviar, ultima } = p;
  const m = v.magos[eu];
  const minhas = v.criaturas.filter((c) => c.dono === eu);
  const [ini] = useState(() => inicioVez(v, eu, ultima.current));
  const [dado, setDado] = useState<number | null>(ini.dado);
  // a carta do meio do baralho está sempre escolhida
  const [qual, setQual] = useState<number | null>(ini.qual);
  const [modo, setModo] = useState<Modo | null>(ini.modo);
  const [casa, setCasa] = useState<Casa | null>(null);
  const [poder, setPoder] = useState<Poder | null>(null);
  // coringa: o que vale (escolhido no popup) e o dado com o popup aberto
  const [como, setComo] = useState<FaceTornar | null>(ini.como);
  const [coringa, setCoringa] = useState<number | null>(null);
  // carta de outro mago tocada no tabuleiro
  const [ver, setVer] = useState<number | null>(null);
  if (poder) return <UsarPoder {...p} poder={poder} fechar={() => setPoder(null)} />;
  const real = dado === null ? undefined : m.dados[dado];
  const face = real === 'coringa' && como ? como : real;
  const c = qual === null ? undefined : cria(v, qual);
  const o = c && modo ? opcoesModo(v, c, modo) : { casas: [], alvos: [] };
  const acesas = acender(v, o);
  // dados que não servem a nenhuma criatura ficam apagados; se nenhum serve, o largar aparece logo
  const servem = m.dados.map((f) => dadoServe(v, eu, f));
  const nenhum = !servem.some(Boolean);
  const podeDe = (x: Cria) => (face ? modos(v, x, face) : modosMao(v, x, m.dados));
  const escolher = (x: Cria, r: Ranhura) => {
    const l = face ? modos(v, x, face) : modosMao(v, x, m.dados);
    setQual(x.id);
    setCasa(null);
    if (r === 'atacar' && l.includes('lutar') && (!face || !l.includes('atacar'))) return setModo('lutar');
    setModo(r);
    // ação sem dado escolhido: o jogo escolhe o dado que a paga
    if (face) return;
    const d = dadoPara(m.dados, r);
    if (!d) return setModo(null);
    setDado(d.i);
    setComo(d.como);
  };
  // pegar num dado já mostra o que a carta do meio pode fazer com ele; se ela não pode, passa à 1.ª que pode
  const pegar = (i: number | null, f?: Face, tornar: FaceTornar | null = null) => {
    setDado(i);
    setComo(tornar);
    setCoringa(null);
    setCasa(null);
    const x = c && modoAuto(v, c, f) ? c : (minhas.find((y) => modoAuto(v, y, f)) ?? c);
    if (x) setQual(x.id);
    setModo(x ? modoAuto(v, x, f) : null);
  };
  const tocar = (k: Casa) => {
    if (!c || !modo || !acesas.has(k)) return;
    // 1.º toque marca (fantasma); 2.º toque na mesma casa joga
    if (casa !== k) return setCasa(k);
    const alvo = v.criaturas.find((x) => x.casa === k && o.alvos.includes(x.id))?.id;
    ultima.current = { volta: v.volta, qual: c.id, real: modo === 'lutar' ? undefined : real, como };
    jogo(enviar, acaoModo(modo, dado ?? 0, c.id, k, alvo));
  };
  const iLargar = dado ?? (nenhum ? dadoALargar(m.dados) : null);
  const largar = iLargar === null ? undefined : m.dados[iLargar];
  const largaGema = largar === 'habilidade' || largar === 'fazer';
  // na 1.ª volta, uma mãozinha aponta para o próximo toque (dado → carta → tabuleiro)
  const dica = v.volta === 1 ? (!face ? 'dados' : !modo ? 'cartas' : 'mesa') : '';
  return (
    <>
      <div class="cartao dr-bloco dr-vez2">
        {/* passos (1A) e poderes numa só linha por cima da bandeja (cabe no ecrã sem scroll) */}
        <div class="dr-vez-linha">
          <Passos agora={!face && modo !== 'lutar' ? 0 : !modo ? 1 : 2} />
          <Poderes {...p} usar={setPoder} />
        </div>
        <div class={'dr-bandeja' + (dica === 'dados' ? ' dr-dica' : '')}>
          {m.dados.map((f, i) => (
            <button
              key={i}
              class={'dr-bt-dado' + (i === dado ? ' on' : '') + (servem[i] ? '' : ' apagado')}
              aria-pressed={i === dado}
              aria-haspopup={f === 'coringa' ? 'dialog' : undefined}
              aria-label={NOME_FACE[f] + (i === dado && f === 'coringa' && como ? ': ' + NOME_FACE[como] : '')}
              onClick={() => (i === dado ? pegar(null) : f === 'coringa' ? setCoringa(i) : pegar(i, f))}
            >
              <Dado face={faceAcao(f)} tam={52} />
              {i === dado && f === 'coringa' && como && (
                <span class="dr-coringa-vale" aria-hidden="true">
                  <Dado face={faceAcao(como)} tam={22} />
                </span>
              )}
            </button>
          ))}
          {largar && (dado === null || face) && (
            <button class={'dr-largar' + (largaGema ? ' gema' : '')} aria-label={largaGema ? TXT.passarGema : TXT.passar} onClick={() => jogo(enviar, { tipo: 'dr_passar', i: iLargar })}>
              {largaGema ? <Gemas n={1} tam={26} /> : <Icone n="lixo" tam={30} />}
            </button>
          )}
          <Gemas n={m.gemas} />
        </div>
        <div class={dica === 'cartas' ? 'dr-dica' : undefined}>
        <Baralho
          cartas={porTipo(minhas, qual, (x) => podeDe(x).length > 0).map((g) => {
            const l = ORDEM.filter((k) => g.some((x) => podeDe(x).includes(k)));
            // a ranhura tocada: a unidade do tipo que a pode usar
            const quem = (r: Ranhura) => g.find((x) => podeDe(x).includes(r)) ?? (r === 'atacar' ? g.find((x) => podeDe(x).includes('lutar')) : undefined) ?? g[0];
            return cartaDe(g[0], desenhos, !l.length, l, (r) => escolher(quem(r), r), !face, g);
          })}
          escolhida={qual}
          escolher={(id) => {
            const x = cria(v, id);
            setQual(id);
            setModo(x ? modoAuto(v, x, face) : null);
            setCasa(null);
          }}
        />
        </div>
        <div class={'dr-mesa-caixa' + (dica === 'mesa' ? ' dr-dica' : '')}>
        <Mesa
          v={v}
          sala={sala}
          desenhos={desenhos}
          acesas={acesas}
          marcadas={[...(c ? [c.casa] : []), ...(casa ? [casa] : [])]}
          aoTocar={tocar}
          tocarCriatura={(x) => {
            // a tua: passa a ser a carta do meio; a de outro: mostra a carta dele
            if (x.dono !== eu) return setVer(x.id);
            setQual(x.id);
            setModo(modoAuto(v, x, face));
            setCasa(null);
          }}
          fantasma={c && casa && modo === 'andar' ? { c, casa } : undefined}
          acao={modo === 'lutar' ? 'atacar' : (modo ?? undefined)}
          confirmar={casa ?? undefined}
        />
        </div>
      </div>
      <VerCarta v={v} desenhos={desenhos} id={ver} fechar={() => setVer(null)} />
      {coringa !== null && (
        <div class="dr-popup-fundo" onClick={() => setCoringa(null)}>
          <div class="dr-popup" role="dialog" aria-modal="true" aria-label={TXT.coringaComo} onClick={(ev) => ev.stopPropagation()}>
            <p>{TXT.coringaComo}</p>
            <div class="dr-popup-opcoes">
              {TORNAR.map((f) => (
                <button
                  key={f}
                  class="dr-bt-dado"
                  aria-label={NOME_FACE[f]}
                  disabled={!minhas.some((x) => modos(v, x, f).some((k) => k !== 'lutar'))}
                  onClick={() => pegar(coringa, f, f)}
                >
                  <Dado face={faceAcao(f)} tam={56} />
                </button>
              ))}
            </div>
            <button class="botao sec" onClick={() => setCoringa(null)}>
              {TXT.cancelar}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** a meio de um dado de andar (15/12): as outras do mesmo tipo andam uma a uma, sem outro dado; tocar numa delas escolhe-a; dá para parar */
function GrupoAndar({ v, sala, eu, desenhos, enviar }: PropsBatalha) {
  const falta = (v.grupo?.falta ?? []).flatMap((n) => cria(v, n) ?? []);
  const [qual, setQual] = useState<number | null>(falta[0]?.id ?? null);
  const [casa, setCasa] = useState<Casa | null>(null);
  const c = falta.find((x) => x.id === qual) ?? falta[0];
  if (!c) return null;
  const casas = casasAndar(v, c);
  const g = v.criaturas.filter((x) => x.dono === eu && x.tipo === c.tipo);
  return (
    <div class="cartao dr-bloco dr-vez2">
      <p class="dr-grupo-dica" role="status">
        {TXT.grupoAnda(falta.length)}
      </p>
      <Baralho cartas={[cartaDe(c, desenhos, false, ['andar'], undefined, false, [c, ...g.filter((x) => x !== c)])]} escolhida={c.id} escolher={() => {}} />
      <div class="dr-mesa-caixa">
        <Mesa
          v={v}
          sala={sala}
          desenhos={desenhos}
          acesas={acender(v, { casas, alvos: [] })}
          marcadas={[c.casa, ...(casa ? [casa] : [])]}
          aoTocar={(k) => {
            if (!casas.includes(k)) return;
            if (casa !== k) return setCasa(k);
            jogo(enviar, { tipo: 'dr_andar', i: 0, criatura: c.id, casa: k });
          }}
          tocarCriatura={(x) => {
            if (!falta.includes(x)) return;
            setQual(x.id);
            setCasa(null);
          }}
          fantasma={casa ? { c, casa } : undefined}
          acao="andar"
          confirmar={casa ?? undefined}
        />
      </div>
      <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'dr_passar', i: 0 })}>
        {TXT.pararGrupo}
      </button>
    </div>
  );
}

function Lobo({ v, sala, desenhos, enviar }: PropsBatalha) {
  const lobo = cria(v, v.lobo ?? undefined)!;
  const [casa, setCasa] = useState<Casa | null>(null);
  return (
    <div class="cartao dr-bloco">
      <h2>{TXT.loboAnda}</h2>
      <Mesa v={v} sala={sala} desenhos={desenhos} acesas={acender(v, { casas: casasLobo(v, lobo), alvos: [] })} marcadas={casa ? [casa] : [lobo.casa]} aoTocar={setCasa} />
      <div class="linha">
        <button class="botao sec" onClick={() => jogo(enviar, { tipo: 'dr_lobo', casa: null })}>
          {TXT.loboFica}
        </button>
        <button class="botao cresce" disabled={!casa} onClick={() => jogo(enviar, { tipo: 'dr_lobo', casa })}>
          {TXT.confirmarJogada}
        </button>
      </div>
    </div>
  );
}

/** só para ver: a da frente muda ao arrastar ou tocar */
function BaralhoVer({ cartas }: { cartas: ReturnType<typeof cartaDe>[] }) {
  const [frente, setFrente] = useState<number | null>(null);
  return <Baralho cartas={cartas} escolhida={frente} escolher={setFrente} />;
}

/** fora da vez: os teus dados e exército, só ver */
function SoVer({ v, sala, eu, desenhos }: PropsBatalha) {
  const m = v.magos[eu];
  const [ver, setVer] = useState<number | null>(null);
  return (
    <div class="cartao dr-bloco dr-vez2">
      {sala.semTv && <Mesa v={v} sala={sala} desenhos={desenhos} tocarCriatura={(x) => setVer(x.id)} />}
      <VerCarta v={v} desenhos={desenhos} id={ver} fechar={() => setVer(null)} />
      {/* os teus dados e gemas numa linha; sem títulos (menos texto, cabe no ecrã) */}
      <div class="dr-bandeja" role="group" aria-label={TXT.meusDados}>
        {m.dados.map((f, i) => (
          <span key={i} role="img" aria-label={NOME_FACE[f]}>
            <Dado face={faceAcao(f)} tam={40} />
          </span>
        ))}
        <Gemas n={m.gemas} />
      </div>
      <BaralhoVer cartas={porTipo(v.criaturas.filter((c) => c.dono === eu), null).map((g) => cartaDe(g[0], desenhos, false, [], undefined, false, g))} />
    </div>
  );
}

/** vibra quando chega a tua vez e outra vez quando falta 1 s (se a vibração estiver ligada nas Configurações) */
function useVibrarVez({ v, eu, agora }: Pick<PropsBatalha, 'v' | 'eu' | 'agora'>) {
  const minha = v.fase === 'vez' && v.vez === eu && v.participantes.includes(eu);
  useEffect(() => {
    if (minha) vibrar([120, 80, 120]);
  }, [minha]);
  useEffect(() => {
    if (!minha || v.pausaRestante !== null || infinito(v.terminaEm - agora())) return;
    const falta = v.terminaEm - agora() - AVISO_FIM;
    if (falta <= 0) return;
    const t = setTimeout(() => vibrar(300), falta);
    return () => clearTimeout(t);
  }, [minha, v.terminaEm, v.pausaRestante]);
}

/** da batalha em diante */
export function BatalhaTel(p: PropsBatalha) {
  const { v, sala, eu, desenhos, enviar } = p;
  // sem TV, os sons da TV tocam no telemóvel
  const nova = useBatalhaNova(v, sala.semTv);
  const ultima = useRef<Ultima | null>(null);
  useVibrarVez(p);
  if (v.fase === 'fim')
    return (
      <>
        <div class="cartao">
          {nova && <BatalhaOuUltima sala={sala} v={v} desenhos={desenhos} tam={40} eu={eu} />}
          <Classificacao sala={sala} v={v} />
        </div>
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
    );
  const jogador = v.participantes.includes(eu);
  const vivo = jogador && !foraDuelo(v, eu);
  // antes de rolar: comprar dados com gemas (custa os dados que fica a ter), depois Rolar!
  const compro = vivo && v.fase === 'batalha' && podeComprar(v, eu);
  const espera = useEsperaBatalha(v);
  const luta = (v.fase === 'batalha' || nova) && !espera;
  const minhaVez = vivo && v.fase === 'vez' && v.vez === eu;
  return (
    <>
      {/* 7 (15/12): sem mensagem de espera; todos os magos numa linha, quem joga maior e colorido (o texto fica só para leitores de ecrã) */}
      <div class="dr-topo-tel">
        <p class="dr-faixa dr-oculto" role="status">
          {faixa(sala, v)}
        </p>
        <Jogadores v={v} sala={sala} eu={eu} />
      </div>
      {luta && (
        <div class="cartao dr-bloco">
          <BatalhaOuUltima
            sala={sala}
            v={v}
            desenhos={desenhos}
            tam={40}
            eu={eu}
          />
          {compro && (
            <div class="linha dr-comprar">
              <button class="botao sec" disabled={!chegaParaComprar(v, eu)} onClick={() => jogo(enviar, { tipo: 'dr_comprar' })}>
                {v.magos[eu].gratis > 0 ? TXT.comprarGratis : TXT.comprarDado(custoDado(v, eu))} <Gemas n={v.magos[eu].gemas} tam={18} />
              </button>
              <button class="botao grande cresce" onClick={() => jogo(enviar, { tipo: 'dr_pronto' })}>
                <Icone n="dado" /> {TXT.rolar}
              </button>
            </div>
          )}
        </div>
      )}
      {!vivo ? (
        <div class="cartao dr-bloco">
          {sala.semTv && <Mesa v={v} sala={sala} desenhos={desenhos} />}
          <p class="centro">{jogador ? TXT.soVerFora : TXT.soVer}</p>
        </div>
      ) : v.fase === 'rodar' ? (
        <Rodar {...p} />
      ) : minhaVez && v.grupo ? (
        <GrupoAndar key={v.grupo.falta.join()} {...p} />
      ) : minhaVez ? (
        <Vez key={`${v.volta}:${v.magos[eu].dados.length}:${v.ultimo?.n}`} {...p} ultima={ultima} />
      ) : v.fase === 'lobo' && cria(v, v.lobo ?? undefined)?.dono === eu ? (
        <Lobo {...p} />
      ) : luta ? null : (
        // durante a luta só a luta fica à vista (cabe em 360×640 sem scroll)
        <SoVer {...p} />
      )}
    </>
  );
}
