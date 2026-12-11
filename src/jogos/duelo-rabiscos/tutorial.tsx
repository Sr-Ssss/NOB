import { useContext, useMemo } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Tam, Tutorial, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { Arte, Riscos, type Camada } from './artes/lapis';
import { ENCAIXE, MAGOS, type RoupaMago } from './artes/magos';
import { MOLDES, Molde, type Criatura } from './artes/moldes';
import { ICONES_STATUS } from './artes/carta';
import { IconeClasse } from './artes/icones';
import { CartaJogo, type EstadoRanhura, type Ranhura } from './artes/cartaJogo';
import { Dado, DadoRola, type FaceDado } from './artes/dados';
import { CORES_MAGO, ColmeiaDuelo, Retrato } from './colmeia';
import { CRIATURAS, CUSTO, MAGOS_PODERES, exercitosProntos } from './criaturas';
import { novoDuelo, reduzDuelo, vistaDuelo } from './regras';
import { TEXTO_CRIATURA, TEXTO_PODER } from './textosBR';
import './tutorial.css';

/* a história segue o mago azul; o rival é laranja (as cores dos magos no jogo) */
const AZ = CORES_MAGO[0];
const LJ = CORES_MAGO[1];
const ROUPA_AZ: RoupaMago = 'trovoada';
const ROUPA_LJ: RoupaMago = 'peles';

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** ecrã deitado (TV)? */
function useDeitado() {
  const t = useContext(Tam);
  return t.w * 3 >= t.h * 4;
}

/** desenho do jogo sem moldura; na frase segue o tamanho do texto */
function Ic({ children }: { children: ComponentChildren }) {
  return <span class="tdr-ic">{children}</span>;
}

/** celular desenhado com o fundo da app (como o jogo no telemóvel) */
function Cel({ children, class: c = '' }: { children: ComponentChildren; class?: string }) {
  return (
    <div class={'tdr-cel ' + c}>
      <div class="tdr-cel-ecra">{children}</div>
    </div>
  );
}

/** algo muda a meio da cena (uma vez, aos `t` segundos) */
function Muda({ t, antes, depois, class: c = '' }: { t: number; antes: ComponentChildren; depois: ComponentChildren; class?: string }) {
  return (
    <div class={'tdr-muda ' + c} style={{ '--t': t + 's' }}>
      <div class="tdr-antes">{antes}</div>
      <div class="tdr-depois">{depois}</div>
    </div>
  );
}

/** vários estados seguidos: o k-ésimo aparece aos `t[k]` segundos e sai quando chega o seguinte */
function Seq({ itens, t, class: c = '' }: { itens: ComponentChildren[]; t: number[]; class?: string }) {
  return (
    <span class={'tdr-seq ' + c}>
      {itens.map((x, k) => {
        const anim = [k > 0 ? `tdr-aparece 0.35s ${t[k]}s cubic-bezier(0.3, 1.6, 0.6, 1) both` : '', k < itens.length - 1 ? `tdr-sai 0.01s ${t[k + 1]}s both` : ''].filter(Boolean).join(', ');
        return (
          <span key={k} style={{ animation: anim }}>
            {x}
          </span>
        );
      })}
    </span>
  );
}

/** só o chapéu do mago (serve com MAGOS = só chapéu ou com corpo { chapeu })  */
function chapeu(r: RoupaMago): Camada[] {
  const m = MAGOS[r] as unknown as Camada[] | { chapeu: Camada[] };
  return Array.isArray(m) ? m : m.chapeu;
}
/** quadro da cabeça com o chapéu (200×186; o chapéu ocupa y < 30) */
const VB_CABECA = '0 -66 200 186';

/** a pessoa com o chapéu do mago (no jogo: o avatar com o chapéu) */
function MagoP({ cor, roupa, rosto = 'normal', tam }: { cor: string; roupa: RoupaMago; rosto?: Rosto; tam: number }) {
  return (
    <svg class="tdr-mago" viewBox={VB_CABECA} width={tam} height={tam * 0.93} aria-hidden="true">
      <g transform={`translate(${ENCAIXE.x} ${ENCAIXE.y})`}>
        <Pessoa cor={cor} tam={ENCAIXE.tam} rosto={rosto} />
      </g>
      <Riscos c={chapeu(roupa)} />
    </svg>
  );
}

/** o mago muda de cara a meio da cena */
function TrocaMago({ cor, roupa, antes, depois, tam, t }: { cor: string; roupa: RoupaMago; antes: Rosto; depois: Rosto; tam: number; t: number }) {
  return <Muda t={t} class="tdr-troca" antes={<MagoP cor={cor} roupa={roupa} rosto={antes} tam={tam} />} depois={<MagoP cor={cor} roupa={roupa} rosto={depois} tam={tam} />} />;
}

/** a carta do jogo (220×330 px) encolhida para `w` px */
function Carta({ c, w, ranhuras, class: cl = '' }: { c: Criatura; w: number; ranhuras?: Partial<Record<Ranhura, EstadoRanhura>>; class?: string }) {
  return (
    <div class={'tdr-carta ' + cl} style={{ width: w + 'px', height: w * 1.5 + 'px' }}>
      <div style={{ transform: `scale(${w / 220})`, transformOrigin: '0 0' }}>
        <CartaJogo criatura={c} estilo="classe" ranhuras={ranhuras} />
      </div>
    </div>
  );
}

const Tinta = () => <Arte c={ICONES_STATUS.tinta} />;
const Gema = () => <Arte c={ICONES_STATUS.gema} />;

/** visto desenhado (sem caracteres) */
const Visto = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M8 21L17 30L33 10" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);

/* 1. mago vs mago: entram a saltar */
function Cena1() {
  const tam = useLado(useDeitado() ? 0.5 : 0.34);
  return (
    <div class="tdr-c1">
      <span class="tdr-entra">
        <MagoP cor={AZ} roupa={ROUPA_AZ} rosto="contente" tam={tam} />
      </span>
      <b class="tdr-vs">VS</b>
      <span class="tdr-entra" style={{ animationDelay: '0.5s' }}>
        <MagoP cor={LJ} roupa={ROUPA_LJ} rosto="contente" tam={tam} />
      </span>
    </div>
  );
}

/* 2. exército como no jogo: barra de tinta, 3 vagas de classe e as cartas a entrar; a tinta esvazia */
const EXERCITO: [Criatura, number][] = [
  ['duende', 2],
  ['elfo', 1],
  ['golem', 1],
];
const T_CARTA = [0.8, 2, 3.2];
function Cena2() {
  const deitado = useDeitado();
  const w = useLado(deitado ? 0.3 : 0.27);
  const restos = EXERCITO.reduce<number[]>((l, [c, n]) => [...l, l[l.length - 1] - CRIATURAS[c].tinta * n], [15]);
  return (
    <div class="tdr-lado">
      <TrocaMago cor={AZ} roupa={ROUPA_AZ} antes="pensa" depois="contente" tam={useLado(deitado ? 0.44 : 0.4)} t={3.8} />
      <Cel>
        <div class="tdr-barra">
          <span class="tdr-gota">
            <Tinta />
          </span>
          <span class="tdr-fundo">
            <i style={{ '--fim': (restos[3] / 15) * 100 + '%' }} />
          </span>
          <Seq class="tdr-num" itens={restos.map((r) => r)} t={[0, ...T_CARTA]} />
          <span class="tdr-vagas">
            {EXERCITO.map(([c], k) => (
              <span key={c} class="tdr-vaga">
                <span class="tdr-surge" style={{ animationDelay: T_CARTA[k] + 's' }}>
                  <IconeClasse classe={CRIATURAS[c].classe} tam={100} />
                </span>
              </span>
            ))}
          </span>
          <Muda t={3.8} antes={<span class="tdr-ok" />} depois={<span class="tdr-ok on"><Visto /></span>} />
        </div>
        <div class="tdr-cartas">
          {EXERCITO.map(([c, n], k) => (
            <span key={c} class="tdr-poe" style={{ animationDelay: T_CARTA[k] + 's' }}>
              <Carta c={c} w={w} />
              {n > 1 && <b class="tdr-copias">×{n}</b>}
            </span>
          ))}
        </div>
      </Cel>
    </div>
  );
}

/* 3. desenhar como no jogo: separadores das criaturas, tela branca com o molde tracejado; o desenho faz-se por cima (uma vez) */
const PALETA = ['#2b2a33', '#8a3fb0', '#e0413f', '#8a5a2b', '#2f6fd0', '#ffffff', '#2c8a4b', '#f29bc0', '#ffd84d', '#45c8e8', '#f08a1c', '#9a9a9a'];
function Cena3() {
  return (
    <div class="tdr-lado">
      <TrocaMago cor={AZ} roupa={ROUPA_AZ} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.44 : 0.4)} t={4.4} />
      <Cel>
        <div class="tdr-abas">
          {EXERCITO.map(([c], k) => (
            <span key={c} class={'tdr-aba' + (k ? '' : ' on')}>
              {TEXTO_CRIATURA[c].nome}
            </span>
          ))}
        </div>
        <div class="tdr-tela-linha">
          <div class="tdr-tela">
            <Molde criatura="duende" tam={400} />
            <svg class="tdr-risca" viewBox="0 0 400 300" aria-hidden="true">
              <path d={MOLDES.duende} pathLength={1} />
            </svg>
          </div>
          <div class="tdr-paleta">
            {PALETA.map((c, k) => (
              <i key={k} class={k ? '' : 'on'} style={{ background: c }} />
            ))}
          </div>
        </div>
        <span class="tdr-btn tdr-carrega" style={{ animationDelay: '4.2s' }}>
          Próxima
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 3L17 10L5 17Z" fill="currentColor" />
          </svg>
        </span>
      </Cel>
    </div>
  );
}

/** uma partida de exemplo (sempre a mesma): os 2 magos com o exército na colmeia, prontos a lutar */
function useExemplo() {
  return useMemo(() => {
    let e = novoDuelo(['a', 'b'], { obstaculos: 'poucos' }, 0, [], 7);
    e = reduzDuelo(e, { tipo: 'dr_mago', id: 'a', roupa: ROUPA_AZ }, 0);
    e = reduzDuelo(e, { tipo: 'dr_mago', id: 'b', roupa: ROUPA_LJ }, 0);
    const ex = exercitosProntos(15);
    e = reduzDuelo(e, { tipo: 'dr_exercito', id: 'a', exercito: ex[0] }, 0);
    e = reduzDuelo(e, { tipo: 'dr_exercito', id: 'b', exercito: ex[1] }, 0);
    for (const id of ['a', 'b']) e = reduzDuelo(e, { tipo: 'dr_desenho', id, criatura: Object.keys(e.magos[id].exercito!)[0] as Criatura, tracos: [], pronto: true }, 0);
    return vistaDuelo(e);
  }, []);
}

/* 4. a colmeia do jogo (placa de cartão com árvores de papel); as criaturas aparecem nos cantos */
function Cena4() {
  const v = useExemplo();
  return (
    <div class="tdr-c4">
      <ColmeiaDuelo v={v} desenhos={{}} placa />
    </div>
  );
}

/* 5. a vez como no jogo: 4 dados rolam; o de andar vai para a ranhura Andar da carta (uma vez) */
const ACAO: FaceDado[] = ['andar', 'fazerAlgo', 'habilidade', 'coringa'];
const T_ESCOLHE = 2;
const T_USA = 3.4;
function Cena5() {
  const deitado = useDeitado();
  const d = useLado(deitado ? 0.13 : 0.16);
  const w = useLado(deitado ? 0.34 : 0.44);
  return (
    <div class="tdr-lado">
      <TrocaMago cor={AZ} roupa={ROUPA_AZ} antes="pensa" depois="contente" tam={useLado(deitado ? 0.44 : 0.36)} t={T_USA} />
      <Cel>
        <div class="tdr-dados">
          {ACAO.map((f, k) =>
            k === 0 ? (
              <Muda key={f} t={T_USA} antes={<span class="tdr-escolhido"><DadoRola face={f} tam={d} /></span>} depois={<span class="tdr-vazio" style={{ width: d + 'px', height: d + 'px' }} />} />
            ) : (
              <DadoRola key={f} face={f} tam={d} />
            ),
          )}
        </div>
        <div class="tdr-centro">
          <Muda
            t={T_USA}
            antes={<Muda t={T_ESCOLHE} antes={<Carta c="duende" w={w} />} depois={<Carta c="duende" w={w} ranhuras={{ andar: 'acesa' }} />} />}
            depois={<Carta c="duende" w={w} ranhuras={{ andar: 'usada' }} />}
          />
        </div>
      </Cel>
    </div>
  );
}

/* passo 6: o que cada dado de ação faz, numa fila de casas da colmeia (chão da placa); as criaturas em cartão creme com a borda na cor do mago */
const N_CASAS = 3;
/** tamanho de uma casa (px) */
function useCasa() {
  return useLado(useDeitado() ? 0.3 : 0.3);
}
/** X vermelho por cima de quem caiu */
const XVermelho = () => (
  <svg class="tdr-x" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M18 18L82 82M82 18L18 82" stroke="#000" stroke-width="26" stroke-linecap="round" />
    <path d="M18 18L82 82M82 18L18 82" stroke="#e0413f" stroke-width="14" stroke-linecap="round" />
  </svg>
);

/** criatura numa casa; `anda` = casas que anda (uma vez, aos `t` s); `cai` = cai aos `t` s; `feridas` = ferimento aparece aos `t` s */
function NaCasa({ c, cor, k, anda, cai, ferida, t = 1.6 }: { c: Criatura; cor: string; k: number; anda?: number; cai?: boolean; ferida?: boolean; t?: number }) {
  const casa = useCasa();
  const r = Math.round(casa * 0.78);
  const retrato = (morto: boolean) => (
    <span class={'tdr-retrato' + (morto ? ' caiu' : '')} style={{ '--cor': cor }}>
      <Retrato criatura={c} tam={r} />
      {morto && <XVermelho />}
      {ferida && (
        <b class="tdr-ferida" style={{ animationDelay: t + 's' }}>
          1
        </b>
      )}
    </span>
  );
  return (
    <span class={'tdr-bicho' + (anda ? ' tdr-anda' : '')} style={{ left: k * casa + 'px', width: casa + 'px', '--dx': (anda ?? 0) * casa + 'px', animationDelay: t + 's' }}>
      {cai ? <Muda t={t} antes={retrato(false)} depois={retrato(true)} /> : retrato(false)}
    </span>
  );
}
/** a fila de casas e o que está por cima */
function Fila({ children }: { children: ComponentChildren }) {
  const casa = useCasa();
  return (
    <div class="tdr-fila" style={{ width: N_CASAS * casa + 'px', '--casa': casa + 'px' }}>
      <div class="tdr-chao">
        {Array.from({ length: N_CASAS }, (_, k) => (
          <i key={k} />
        ))}
      </div>
      {children}
    </div>
  );
}
/** o dado da vez, grande, por cima da fila */
function DadoVez({ face }: { face: FaceDado }) {
  return (
    <span class="tdr-dado-vez">
      <Dado face={face} tam={useLado(useDeitado() ? 0.22 : 0.28)} />
    </span>
  );
}

/** cenas seguidas no mesmo slide: cada uma entra aos `t[k]` s e sai quando entra a seguinte (a nova por cima) */
function Fases({ t, children }: { t: number[]; children: ComponentChildren[] }) {
  return (
    <div class="tdr-fases">
      {children.map((x, k) => (
        <div
          key={k}
          class="tdr-fase"
          style={{ '--t0': t[k] + 's', zIndex: k, animation: `tdr-fase-entra 0.35s ${t[k]}s cubic-bezier(0.3, 1.4, 0.6, 1) forwards` + (k < children.length - 1 ? `, tdr-fase-sai 0.3s ${t[k + 1]}s forwards` : '') }}
        >
          {x}
        </div>
      ))}
    </div>
  );
}

/* 6. o que cada dado de ação faz: Andar → Atirar → Habilidade → Coringa, um de cada vez */
const T_ACAO = [0, 1.75, 3.5, 5.25];

/** Andar: o Duende anda as casas da carta pelo caminho tracejado */
function Andar({ t0 }: { t0: number }) {
  const casa = useCasa();
  const passos = CRIATURAS.duende.passos;
  return (
    <div class="tdr-acao">
      <DadoVez face="andar" />
      <Fila>
        <svg class="tdr-caminho" style={{ left: casa / 2 + 'px', width: passos * casa + 'px' }} viewBox={`0 0 ${passos * 100} 40`} preserveAspectRatio="none" aria-hidden="true">
          <path d={`M4 20L${passos * 100 - 22} 20`} pathLength={1} />
          <path class="tdr-ponta" d={`M${passos * 100 - 30} 6L${passos * 100 - 4} 20L${passos * 100 - 30} 34`} />
        </svg>
        <NaCasa c="duende" cor={AZ} k={0} anda={passos} t={t0 + 0.5} />
      </Fila>
    </div>
  );
}

/** Atirar: o Elfo atira de longe (a 2 casas, no alcance dele); a flecha voa e o Lobo laranja cai */
function Atirar({ t0 }: { t0: number }) {
  const casa = useCasa();
  return (
    <div class="tdr-acao">
      <DadoVez face="fazerAlgo" />
      <Fila>
        <NaCasa c="elfo" cor={AZ} k={0} />
        <svg class="tdr-flecha" style={{ left: casa * 0.6 + 'px', width: casa * 0.6 + 'px', height: casa * 0.18 + 'px', '--dx': casa * 1.2 + 'px' }} viewBox="0 0 80 24" aria-hidden="true">
          <path d="M4 12L64 12" />
          <path d="M56 3L76 12L56 21Z" fill="#c9ccd2" />
          <path d="M4 12L-2 4M4 12L-2 20M12 12L6 4M12 12L6 20" />
        </svg>
        <NaCasa c="lobo" cor={LJ} k={2} cai t={t0 + 1} />
      </Fila>
    </div>
  );
}

/** Habilidade: cada criatura tem a sua (está na carta); o Dragãozinho sopra fogo em 2 casas em linha, 1 ferimento em cada */
function Habilidade({ t0 }: { t0: number }) {
  const casa = useCasa();
  return (
    <div class="tdr-acao">
      <DadoVez face="habilidade" />
      <Fila>
        <NaCasa c="dragaozinho" cor={AZ} k={0} />
        <NaCasa c="duende" cor={LJ} k={1} ferida t={t0 + 0.9} />
        <NaCasa c="golem" cor={LJ} k={2} ferida t={t0 + 0.9} />
        <svg class="tdr-fogo" style={{ left: casa * 0.7 + 'px', width: casa * 2.3 + 'px', height: casa * 0.9 + 'px' }} viewBox="0 0 230 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 45Q40 20 80 18Q70 6 96 0Q104 16 130 8Q126 22 160 14Q154 30 196 24Q180 40 230 45Q180 50 196 66Q154 60 160 76Q126 68 130 82Q104 74 96 90Q70 84 80 72Q40 70 0 45Z" fill="#ff8a3d" />
          <path d="M10 45Q50 32 90 32Q86 24 104 20Q110 30 132 26Q130 36 170 36Q160 45 200 45Q160 50 170 56Q130 54 132 64Q110 60 104 70Q86 66 90 58Q50 58 10 45Z" fill="#ffd84d" stroke="none" />
        </svg>
      </Fila>
    </div>
  );
}

/** Coringa: a estrela vale qualquer um dos outros */
function Coringa({ t0 }: { t0: number }) {
  const d = useLado(useDeitado() ? 0.16 : 0.18);
  return (
    <div class="tdr-acao tdr-coringa">
      <span class="tdr-estrela">
        <Dado face="coringa" tam={useLado(useDeitado() ? 0.26 : 0.3)} />
      </span>
      <b class="tdr-igual">=</b>
      <div class="tdr-ou">
        {(['andar', 'fazerAlgo', 'habilidade'] as FaceDado[]).map((f, k) => (
          <span key={f} class="tdr-poe" style={{ animationDelay: t0 + 0.3 + k * 0.35 + 's' }}>
            <Dado face={f} tam={d} />
          </span>
        ))}
      </div>
    </div>
  );
}

function CenaAcoes() {
  return (
    <Fases t={T_ACAO}>
      <Andar t0={T_ACAO[0]} />
      <Atirar t0={T_ACAO[1]} />
      <Habilidade t0={T_ACAO[2]} />
      <Coringa t0={T_ACAO[3]} />
    </Fases>
  );
}

/* 7. batalha como na TV: uma placa de madeira por resultado, uma de cada vez; quem cai fica cinzento e inclinado */
type Fim = 'def' | 'ambos' | 'atq';
const LUTAS: { a: Criatura; d: Criatura; fa: FaceDado[]; fd: FaceDado[]; sinal: string; fim: Fim }[] = [
  { a: 'duende', d: 'elfo', fa: ['ataque2'], fd: ['defesa1', 'defesaVazio'], sinal: '>', fim: 'def' },
  { a: 'lobo', d: 'golem', fa: ['ataque1', 'ataqueVazio'], fd: ['defesa1'], sinal: '=', fim: 'ambos' },
  { a: 'corvo', d: 'cavaleiro', fa: ['ataque1'], fd: ['defesa1', 'defesa1'], sinal: '<', fim: 'atq' },
];
const T_LUTA = [0, 2.3, 4.6];
function Bicho({ c, cor, cai, t, r }: { c: Criatura; cor: string; cai: boolean; t: number; r: number }) {
  const retrato = (morto: boolean) => (
    <span class={'tdr-retrato' + (morto ? ' caiu' : '')} style={{ '--cor': cor }}>
      <Retrato criatura={c} tam={r} />
      {morto && <XVermelho />}
    </span>
  );
  return cai ? <Muda t={t} antes={retrato(false)} depois={retrato(true)} /> : <span class="tdr-salta" style={{ animationDelay: t + 's' }}>{retrato(false)}</span>;
}
function CenaLuta() {
  const deitado = useDeitado();
  const r = useLado(deitado ? 0.3 : 0.3);
  const d = useLado(deitado ? 0.13 : 0.15);
  const dados = (l: FaceDado[]) => (
    <span class="tdr-dados-luta">
      {l.map((f, k) => (
        <Dado key={k} face={f} tam={d} />
      ))}
    </span>
  );
  return (
    <Fases t={T_LUTA}>
      {LUTAS.map((l, k) => (
        <div key={k} class="tdr-madeira">
          <span class="tdr-lado-l">
            <Bicho c={l.a} cor={AZ} cai={l.fim !== 'def'} t={T_LUTA[k] + 1.1} r={r} />
            {dados(l.fa)}
          </span>
          <b class="tdr-sinal">{l.sinal}</b>
          <span class="tdr-lado-l">
            <Bicho c={l.d} cor={LJ} cai={l.fim !== 'atq'} t={T_LUTA[k] + 1.1} r={r} />
            {dados(l.fd)}
          </span>
        </div>
      ))}
    </Fases>
  );
}

/* 8. gemas pagam os poderes do mago: +1 gema e o especial acende */
const [P2, P_ESP] = MAGOS_PODERES[ROUPA_AZ];
const T_GEMA = 1.4;
function Cena9() {
  const deitado = useDeitado();
  const antes = CUSTO[P_ESP] - 1;
  const linha = (p: typeof P2, on: boolean) => (
    <span class={'tdr-poder' + (on ? '' : ' off')}>
      {TEXTO_PODER[p].nome}
      <span class="tdr-custo">
        <Gema /> {CUSTO[p]}
      </span>
    </span>
  );
  return (
    <div class="tdr-lado">
      <div class="tdr-carta-mago">
        <div class="tdr-cm-topo">
          <MagoP cor={AZ} roupa={ROUPA_AZ} rosto="contente" tam={useLado(deitado ? 0.34 : 0.3)} />
          <div class="tdr-cm-gemas">
            <span class="tdr-mais-gema">
              +1 <Gema />
            </span>
            <span class="tdr-gemas">
              <Gema />
              <Seq itens={[antes, antes + 1]} t={[0, T_GEMA]} />
            </span>
          </div>
        </div>
        {linha(P2, true)}
        <Muda t={T_GEMA + 0.3} class="tdr-estica" antes={linha(P_ESP, false)} depois={<span class="tdr-acende">{linha(P_ESP, true)}</span>} />
      </div>
    </div>
  );
}

const CONFETES = ['#f2c230', AZ, LJ, '#2c8a4b', '#fff', '#8a3fb0', '#f2c230', AZ, LJ, '#2c8a4b', '#fff', '#8a3fb0', '#f2c230', AZ];

/* 9. o último mago com criaturas ganha: troféu, o mago azul e confetes (uma vez) */
function Cena10() {
  return (
    <div class="tdr-vitoria">
      <div class="tdr-confetes" aria-hidden="true">
        {CONFETES.map((c, k) => (
          <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
        ))}
      </div>
      <span class="tdr-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tdr-pula">
        <MagoP cor={AZ} roupa={ROUPA_AZ} rosto="contente" tam={useLado(0.44)} />
      </div>
    </div>
  );
}

const TINTA = (
  <Ic>
    <Tinta />
  </Ic>
);
const DADO = (
  <Ic>
    <Dado face="coringa" />
  </Ic>
);
const GEMA = (
  <Ic>
    <Gema />
  </Ic>
);

/** o nº de passos tem de bater com PASSOS_TUTORIAL.duelo (src/core/sala.ts): 9 */
const PASSOS: Passo[] = [
  { frase: <>Mago vs mago!</>, voz: 'Mago contra mago! Cada um escolhe um mago. Dá para jogar de 2 a 4.', en: { frase: <>Wizard vs wizard!</>, voz: 'Wizard against wizard! Each player picks a wizard. 2 to 4 can play.' }, cena: <Cena1 /> },
  { frase: <>Monte seu exército com {TINTA}!</>, voz: 'Monte seu exército com a tinta! Até 3 tipos de criatura. A tinta que sobra vira gemas.', en: { frase: <>Build your army with {TINTA}!</>, voz: 'Build your army with ink! Up to 3 kinds of creature. Leftover ink turns into gems.' }, cena: <Cena2 /> },
  { frase: <>Desenhe suas criaturas!</>, voz: 'Desenhe suas criaturas! Use o molde ou desenhe livre. Sem tempo, vale o que tiver.', en: { frase: <>Draw your creatures!</>, voz: 'Draw your creatures! Use the template or draw freely. When time runs out, what you have counts.' }, cena: <Cena3 /> },
  { frase: <>Elas lutam na colmeia!</>, voz: 'Elas ganham vida e lutam na colmeia!', en: { frase: <>They fight in the hive!</>, voz: 'They come to life and fight in the hive!' }, cena: <Cena4 /> },
  { frase: <>Role 4 {DADO}. <span class="tdr-nw">Use 1 por vez!</span></>, voz: 'Role 4 dados e use 1 por vez, com uma das suas criaturas. Pode rolar 1 de novo de graça.', en: { frase: <>Roll 4 {DADO}. <span class="tdr-nw">Use 1 at a time!</span></>, voz: 'Roll 4 dice and use 1 at a time, with one of your creatures. You can reroll 1 for free.' }, cena: <Cena5 /> },
  { frase: <>O que cada {DADO} faz?</>, voz: 'Pegadas: a criatura anda até as casas da carta. Raio: atira de longe. Redemoinho: usa a habilidade da carta; o Dragãozinho sopra fogo em 2 casas. Estrela: vale qualquer um. Raio ou redemoinho que sobrar vira 1 gema.', en: { frase: <>What does each {DADO} do?</>, voz: 'Footprints: the creature moves up to the spaces on its card. Lightning: it shoots from afar. Whirlwind: it uses the card\'s ability; the Little Dragon breathes fire on 2 spaces. Star: counts as any of them. A leftover lightning or whirlwind turns into 1 gem.' }, cena: <CenaAcoes /> },
  { frase: <>Colou? Batalha!</>, voz: 'Colou num inimigo? Batalha, sem gastar dado! Cada um rola os dados de ataque ou de defesa da carta. Com gemas compra mais dados. Mais espadas que escudos: quem defende cai. Empate: caem os dois. Mais escudos que espadas: quem atacou cai. De longe, só quem é atacado arrisca.', en: { frase: <>Next to an enemy? Battle!</>, voz: 'Next to an enemy? Battle, without spending a die! Each side rolls the attack or defense dice on its card. Gems buy more dice. More swords than shields: the defender falls. A tie: both fall. More shields than swords: the attacker falls. From afar, only the one attacked takes the risk.' }, cena: <CenaLuta /> },
  { frase: <>{GEMA} Gemas = <span class="tdr-nw">poderes do mago!</span></>, voz: 'As gemas pagam os poderes do mago. Ganha 1 gema por rodada e quando perde uma criatura. 1 poder por vez, antes do dado.', en: { frase: <>{GEMA} Gems = <span class="tdr-nw">wizard powers!</span></>, voz: 'Gems pay for the wizard\'s powers. You get 1 gem each round and when you lose a creature. 1 power at a time, before the die.' }, cena: <Cena9 /> },
  { frase: <>Último mago com criaturas ganha!</>, voz: 'Ganha o último mago que ainda tiver criaturas!', en: { frase: <>Last wizard with creatures wins!</>, voz: 'The last wizard who still has creatures wins!' }, cena: <Cena10 /> },
];

export function TutorialDuelo(p: PropsTutorial) {
  return <Tutorial cenario="tdr" passos={PASSOS} {...p} />;
}
