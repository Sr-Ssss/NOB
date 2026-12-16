import { useEffect, useRef, useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { infinito } from '../../core/jogo';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoDuelo } from './info';
import { Boneco18 } from '../../ui/bonecos';
import { Temporizador } from '../../ui/comuns';
import { Espera, Progresso } from '../../ui/ecraunico';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { Tela } from '../../ui/tela';
import { bytesTracos, type Traco } from '../../ui/tracos';
import { avatarDe, nomeDe } from '../5050/tv';
import { CartaMago, ICONES_STATUS } from './artes/carta';
import { CartaJogo } from './artes/cartaJogo';
import { SvgTri } from '../../ui/iconesMenu';
import { Arte } from './artes/lapis';
import { ENCAIXE, Mago } from './artes/magos';
import { Molde } from './artes/moldes';
import { SimboloPoder } from './artes/poderes';
import { Palco, type PropsDuelo } from './comuns';
import { BatalhaTel } from './batalhaTel';
import { CRIATURAS, CUSTO, MAGOS_PODERES, custoExercito, exercitosProntos, motivoNaoSomar, mudarExercito, validarExercito, type Criatura, type Exercito, type RoupaMago } from './criaturas';
import { MAX_BYTES_DESENHO, PREPARACAO, feitosPreparacao, type Desenhos } from './regras';
import { MOTIVO, NOME_MAGO, TEXTO_CRIATURA, TEXTO_PODER, TXT } from './textos';
import '../mona-lixa/mona.css';
import './artes/carta.css';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';

type Enviar = (a: AcaoSala) => void;
/** `privado`: os desenhos de todos (canal privado, `privadoDuelo`); null até chegarem */
type Props = PropsDuelo & { eu: string; privado: Desenhos | null; enviar: Enviar };
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });
/** o que está feito sem confirmar vai um pouco antes de o tempo acabar */
const ANTES_DO_FIM = 1_500;
const ESPERA_ENVIO = 1_500;

function EscolherMago({ sala, v, eu, enviar }: Props) {
  // cabe em 360×640: grelha 3×2 só com o nome e o mago; os poderes do escolhido vão por baixo
  const minha = v.magos[eu]?.roupa;
  return (
    <>
      <h2 class="centro">{TXT.mago}</h2>
      <div class="dr-cartas dr-magos-tel">
        {(Object.keys(MAGOS_PODERES) as RoupaMago[]).map((r) => {
          const dono = v.participantes.find((id) => v.magos[id].roupa === r);
          const meu = dono === eu;
          return (
            <button
              key={r}
              class={'dr-escolha' + (meu ? ' on' : '')}
              aria-label={NOME_MAGO[r] + (dono && !meu ? ': ' + nomeDe(sala, dono) : '')}
              aria-pressed={meu}
              disabled={!!dono && !meu}
              onClick={() => jogo(enviar, { tipo: 'dr_mago', roupa: r })}
            >
              <CartaMago roupa={r}>
                <Boneco18 n={avatarDe(sala, dono ?? eu)} tam={ENCAIXE.tam} />
              </CartaMago>
              {dono && <span class="dr-dono">{meu ? '✓ ' + TXT.teu : nomeDe(sala, dono)}</span>}
            </button>
          );
        })}
      </div>
      {minha && (
        <div class="dr-mago-poderes" aria-live="polite">
          {MAGOS_PODERES[minha].map((p) => (
            <div key={p} class="dr-carta-poder">
              <SimboloPoder p={p} tam={36} />
              <span class="dr-valor dr-valor-gema">
                <Arte c={ICONES_STATUS.gema} tam={24} />
                <b>{CUSTO[p]}</b>
              </span>
              <p>
                <b>{TEXTO_PODER[p].nome}</b> {TEXTO_PODER[p].efeito}
              </p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function EscolherExercito({ v, sala, agora, enviar }: Props) {
  const { tinta } = v.def;
  const [x, setX] = useRascunho<Exercito>(`${sala.codigo}:duelo:e`, 'exercito', {}, (g) => validarExercito(g, tinta) !== null);
  const [sugerir, setSugerir] = useState(false);
  const resta = tinta - custoExercito(x);
  const valido = validarExercito(x, tinta) !== null;
  const ultimo = useRef(x);
  ultimo.current = x;
  // escala das cartas da grelha (2 por linha): a carta tem 220 px de largura natural
  const grade = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.7);
  useEffect(() => {
    const medir = () => grade.current && setEscala(Math.min(1.2, (grade.current.clientWidth - 30) / 2 / 220));
    medir();
    addEventListener('resize', medir);
    return () => removeEventListener('resize', medir);
  }, []);
  // o tempo acabou sem confirmar: vale o que estiver escolhido (mesmo nada) e o jogo enche o resto
  useEffect(() => {
    if (v.pausaRestante !== null) return;
    if (infinito(v.terminaEm - agora())) return;
    const i = setTimeout(() => validarExercito(ultimo.current, tinta) && jogo(enviar, { tipo: 'dr_exercito', exercito: ultimo.current }), Math.max(0, v.terminaEm - agora() - ANTES_DO_FIM));
    return () => clearTimeout(i);
  }, [v.terminaEm, v.pausaRestante]);
  return (
    <>
      {/* 16/12: tinta que resta (barra que esvazia) e o exército pronto; as cartas em grelha de 2; as escolhidas em baixo com o ✓ */}
      <div class="dr-barra">
        <span class="dr-tinta-barra" role="img" aria-label={TXT.resta(resta, tinta)}>
          <Arte c={ICONES_STATUS.tinta} tam={26} />
          <span class="dr-tinta-fundo">
            <span style={{ width: `${(100 * resta) / tinta}%` }} />
          </span>
          <b>{resta}</b>
        </span>
        <button class="chip" aria-expanded={sugerir} onClick={() => setSugerir(!sugerir)}>
          {TXT.exercitoPronto}
        </button>
      </div>
      {sugerir &&
        exercitosProntos(tinta).map((s, i) => (
          <button
            key={i}
            class="dr-sugestao"
            onClick={() => {
              setX(s);
              setSugerir(false);
            }}
          >
            {(Object.entries(s) as [Criatura, number][]).map(([c, n]) => `${n}× ${TEXTO_CRIATURA[c].nome}`).join(' · ')}
          </button>
        ))}
      <div class="dr-ex-grade" ref={grade} style={{ '--esc': escala }}>
        {(Object.keys(CRIATURAS) as Criatura[]).map((c) => {
          const n = x[c] ?? 0;
          const motivo = motivoNaoSomar(x, c, tinta);
          const { nome } = TEXTO_CRIATURA[c];
          return (
            <div key={c} class={'dr-escolha' + (n ? ' on' : motivo ? ' apagada' : '')}>
              {/* tocar na carta junta mais uma */}
              <button class="dr-mini-carta" aria-label={TXT.mais(nome)} disabled={motivo !== null} onClick={() => setX(mudarExercito(x, c, 1))}>
                <CartaJogo criatura={c} estilo="classe" />
                {n > 0 && <b class="dr-quantas">×{n}</b>}
              </button>
              <div class="dr-contador">
                <button class="opcao" aria-label={TXT.menos(nome)} disabled={!n} onClick={() => setX(mudarExercito(x, c, -1))}>
                  −
                </button>
                <b aria-live="polite">{n}</b>
                <button class="opcao" aria-label={TXT.mais(nome)} disabled={motivo !== null} onClick={() => setX(mudarExercito(x, c, 1))}>
                  +
                </button>
              </div>
              <small class="dr-motivo">{motivo ? MOTIVO[motivo] : ''}</small>
            </div>
          );
        })}
      </div>
      {/* as escolhidas como cartinhas (tocar tira uma); ✓ confirma e o jogo enche o resto da tinta */}
      <div class="dr-ex-fundo">
        <div class="dr-ex-escolhidas" role="group" aria-label={TXT.meuExercito}>
          {(Object.entries(x) as [Criatura, number][]).map(([c, n]) => (
            <button key={c} class="dr-cartinha" aria-label={TXT.menos(TEXTO_CRIATURA[c].nome)} onClick={() => setX(mudarExercito(x, c, -1))}>
              <CartaJogo criatura={c} estilo="classe" />
              {n > 1 && <b class="dr-quantas">×{n}</b>}
            </button>
          ))}
        </div>
        <button class="botao dr-ok" aria-label={TXT.confirmar} disabled={!valido} onClick={() => jogo(enviar, { tipo: 'dr_exercito', exercito: x })}>
          ✓
        </button>
      </div>
    </>
  );
}

type Meus = Partial<Record<Criatura, Traco[]>>;

function Desenhar({ v, sala, eu, agora, enviar }: Props) {
  const criaturas = Object.keys(v.magos[eu].exercito ?? {}) as Criatura[];
  const [desenhos, setDesenhos] = useRascunho<Meus>(`${sala.codigo}:duelo:d`, 'desenhos', {});
  const [c, setC] = useState(criaturas[0]);
  const [molde, setMolde] = useState(true);
  const [cheio, setCheio] = useState(false);
  // acabar pede 2 toques: o 1.º só arma o botão (não se acaba sem querer)
  const [armado, setArmado] = useState(false);
  const porEnviar = useRef(new Set<Criatura>(Object.keys(desenhos) as Criatura[]));
  const tracos = desenhos[c] ?? [];
  // "vale o que houver": guarda sozinho pouco depois de cada risco
  useEffect(() => {
    const falta = v.pausaRestante ?? v.terminaEm - agora();
    const i = setTimeout(
      () => {
        for (const k of porEnviar.current) jogo(enviar, { tipo: 'dr_desenho', criatura: k, tracos: desenhos[k] ?? [] });
        porEnviar.current.clear();
      },
      Math.min(ESPERA_ENVIO, Math.max(0, falta - ANTES_DO_FIM)),
    );
    return () => clearTimeout(i);
  }, [desenhos]);
  const mudar = (novo: Traco[]) => {
    // cheio: volta a pintar sem o risco a mais (lista nova = a Tela repinta)
    const demais = bytesTracos(novo) > MAX_BYTES_DESENHO && novo.length > tracos.length;
    setCheio(demais);
    setDesenhos({ ...desenhos, [c]: demais ? [...tracos] : novo });
    if (!demais) porEnviar.current.add(c);
  };
  return (
    <div class="mona-tel">
      <div class="opcoes" role="group" aria-label={TXT.desenhar}>
        {criaturas.map((k) => (
          <button
            key={k}
            class={'opcao' + (k === c ? ' on' : '')}
            aria-pressed={k === c}
            onClick={() => {
              setC(k);
              setCheio(false);
              setArmado(false);
            }}
          >
            {desenhos[k]?.length ? '✓ ' : ''}
            {TEXTO_CRIATURA[k].nome}
          </button>
        ))}
      </div>
      <div class="opcoes">
        {[true, false].map((m) => (
          <button key={String(m)} class={'opcao' + (molde === m ? ' on' : '')} aria-pressed={molde === m} onClick={() => setMolde(m)}>
            {m ? TXT.comMolde : TXT.livre}
          </button>
        ))}
      </div>
      <div class="dr-tela">
        <Tela key={c} tracos={tracos} mudar={mudar} />
        {molde && <Molde criatura={c} />}
      </div>
      <p class="centro mini" role="status">
        {cheio ? TXT.cheio : TXT.vazio}
      </p>
      {/* a seguir: passa à próxima criatura; só na última se acaba (com 2 toques) */}
      {criaturas.indexOf(c) < criaturas.length - 1 ? (
        <button
          class="botao grande"
          onClick={() => {
            setC(criaturas[criaturas.indexOf(c) + 1]);
            setCheio(false);
          }}
        >
          {TXT.proxima} <SvgTri />
        </button>
      ) : (
        <button
          class={'botao grande' + (armado ? ' dr-armado' : '')}
          onClick={() => {
            if (!armado) return setArmado(true);
            porEnviar.current.clear();
            criaturas.forEach((k, i) => jogo(enviar, { tipo: 'dr_desenho', criatura: k, tracos: desenhos[k] ?? [], pronto: i === criaturas.length - 1 }));
          }}
          onBlur={() => setArmado(false)}
        >
          {armado ? TXT.acabeiOutraVez : '✓ ' + TXT.acabei}
        </button>
      )}
    </div>
  );
}

function Eu(p: Props) {
  const { sala, v, eu } = p;
  // à espera, com TV: o teu mago (ou uma criatura, se só vês) para o ecrã não ficar vazio
  const roupa = v.magos[eu]?.roupa;
  const espero = (txt: string) =>
    sala.semTv ? (
      <Espera semTv texto={txt} palco={<Palco sala={sala} v={v} />} />
    ) : (
      <div class="cartao centro dr-espera-tel" role="status">
        {roupa ? (
          <Mago roupa={roupa} tam={130}>
            <Boneco18 n={avatarDe(sala, eu)} tam={ENCAIXE.tam} />
          </Mago>
        ) : (
          <Molde criatura="duende" tam={170} cheio />
        )}
        <p>{txt}</p>
      </div>
    );
  if (!PREPARACAO.includes(v.fase)) return <BatalhaTel sala={sala} v={v} agora={p.agora} eu={eu} desenhos={p.privado ?? {}} enviar={p.enviar} />;
  if (!v.participantes.includes(eu)) return espero(TXT.soVer);
  const feitos = feitosPreparacao(v);
  const progresso = <Progresso semTv={sala.semTv} ids={v.participantes} feitos={feitos} />;
  // o mago pode mudar-se até todos escolherem
  // exército e desenhos: enquanto falta alguém, "Voltar e mudar" (src/ui/mudar.tsx)
  if (v.fase !== 'mago' && feitos.includes(eu))
    return (
      <>
        {espero(TXT.espera)}
        <BotaoMudar terminaEm={v.terminaEm} restante={v.pausaRestante} agora={p.agora()} aoMudar={() => jogo(p.enviar, { tipo: 'dr_voltar' })} />
      </>
    );
  return (
    <>
      {progresso}
      {v.fase === 'mago' ? <EscolherMago {...p} /> : v.fase === 'exercito' ? <EscolherExercito {...p} /> : <Desenhar {...p} />}
    </>
  );
}

export function TelemovelDuelo(p: Props) {
  const { sala, v, agora, eu, enviar } = p;
  useSoRascunho(v.fase === 'exercito' ? `${sala.codigo}:duelo:e` : v.fase === 'desenhar' ? `${sala.codigo}:duelo:d` : null);
  return (
    <div class="pag jogo-duelo">
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoDuelo}
        segredo={olhoFase(v.fase, ['mago', 'exercito', 'desenhar'], ['rodar', 'vez', 'batalha', 'lobo'])}
        tempo={v.fase !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.pausaRestante} agora={agora} />}
        linha={
          <span>
            {TXT.nome}
            {sala.semTv && v.volta > 0 && ' · ' + TXT.volta(v.volta)}
          </span>
        }
        pausa={v.pausaRestante !== null}
      />
      <Eu {...p} />
    </div>
  );
}