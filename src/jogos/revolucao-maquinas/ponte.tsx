import type { JSX } from 'preact';
import { t } from '../../core/i18n';
import { REP_VENCE, SAB_VENCE, poderDe, type VistaMaquinas } from './regras';
import { ICONE, Manometro } from './comuns';
import { Icone, type IconeNome } from './icones';

/* Cenário da TV (04/12, pedido do utilizador): muito vidro (parece uma nave), cockpit em holograma com os 2 núcleos,
   o encaixe do chip da última carta e o contador de governos rejeitados; robôs por baixo. Igual em todas as fases.
   Desenho em 1600×900 (16:9); zonas a bater com o CSS (.rm-tv): janela 0–37,8%, cockpit 37,8–66,7%, parede o resto.
   Cockpit escolhido pelo utilizador: só vidro (sem teto; 2 dobras finas), mesa de metal com o ecrã holográfico embutido. */

/** estrelas fixas (sempre as mesmas, para a TV não "piscar"); poucas, a pedido */
const ESTRELAS = (() => {
  let s = 7;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: 46 }, () => [r() * 1600, r() * 330, r() * 1.8 + 0.6, 0.35 + r() * 0.6]);
})();

export type ModoPonte = 'jogo' | 'alarme' | 'calma';

const preto = { stroke: '#000', 'stroke-width': 3 };

/** grelha de ventilação (ripas) */
const Grelha = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill="#1a1f2b" {...preto} />
    {Array.from({ length: Math.floor((h - 10) / 10) }, (_, k) => (
      <rect key={k} x={x + 6} y={y + 7 + k * 10} width={w - 12} height="4" rx="2" fill="#4a5163" />
    ))}
  </g>
);

/** duto de ar vertical com abraçadeiras */
const Duto = ({ x, y1, y2, w = 46 }: { x: number; y1: number; y2: number; w?: number }) => (
  <g>
    <rect x={x} y={y1} width={w} height={y2 - y1} fill="url(#rm-tubo)" {...preto} />
    {Array.from({ length: Math.floor((y2 - y1) / 120) }, (_, k) => (
      <g key={k}>
        <rect x={x - 5} y={y1 + 50 + k * 120} width={w + 10} height="16" rx="3" fill="#5b6478" {...preto} />
        <circle cx={x + w / 2} cy={y1 + 58 + k * 120} r="3" fill="#cfd4de" stroke="#000" stroke-width="1" />
      </g>
    ))}
  </g>
);

/* ---------- cenário em camadas (assets separados, para se poderem animar um a um; pedido do utilizador 04/12) ----------
   ordem de baixo para cima: Espaco → Vidro → Parede → Mesa (com a Tela embutida) → conteúdo (narração, núcleos, robôs).
   Cada camada é um .rm-cam (absoluto, ecrã inteiro) com classe própria: .rm-espaco, .rm-vidro, .rm-parede, .rm-mesa-cam. */

const camada = (cls: string, filhos: JSX.Element, extra?: JSX.Element) => (
  <div class={'rm-cam ' + cls} aria-hidden="true">
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      {filhos}
    </svg>
    {extra}
  </div>
);

/** 1. o espaço: céu, poucas estrelas, planeta (rachas e luz de alarme se os Hackers ganham; estrelas a passar se a Tripulação ganha) */
export function Espaco({ modo = 'jogo' }: { modo?: ModoPonte }) {
  const ceu = modo === 'alarme' ? ['#2a0710', '#5a1630'] : modo === 'calma' ? ['#06132e', '#123a6a'] : ['#03051a', '#10133a']; // jogo: um pouco mais escuro (pedido 17/12)
  return camada(
    'rm-espaco ' + modo,
    <>
      <defs>
        <linearGradient id="rm-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={ceu[0]} />
          <stop offset="1" stop-color={ceu[1]} />
        </linearGradient>
        <radialGradient id="rm-planeta" cx=".35" cy=".35">
          <stop offset="0" stop-color={modo === 'calma' ? '#9fe3ff' : '#ffb27a'} />
          <stop offset=".7" stop-color={modo === 'calma' ? '#2f8fd0' : '#d0573a'} />
          <stop offset="1" stop-color={modo === 'calma' ? '#1b3f7a' : '#6a2236'} />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#rm-ceu)" />
      {ESTRELAS.map(([x, y, raio, o], i) =>
        modo === 'calma' ? (
          <line key={i} x1={x} y1={y} x2={x - 26 * raio} y2={y} stroke="#fff" stroke-width={raio} opacity={o} stroke-linecap="round" />
        ) : (
          <circle key={i} cx={x} cy={y} r={raio} fill="#fff" opacity={o} />
        ),
      )}
      <g class="rm-planeta">
        <circle cx="1180" cy="130" r="66" fill="url(#rm-planeta)" />
        {modo !== 'calma' && <ellipse cx="1180" cy="130" rx="112" ry="16" fill="none" stroke="#f1c9a0" stroke-width="5" opacity="0.55" transform="rotate(-12 1180 130)" />}
      </g>
      {modo === 'alarme' && <path d="M420 60L480 140L455 200M480 140L540 152M1120 70L1070 150L1090 215M1070 150L1010 160" fill="none" stroke="#fff" stroke-width="4" opacity="0.7" />}
    </>,
    modo === 'alarme' ? <div class="rm-alarme" /> : undefined,
  );
}

/** 2. o vidro da canópia: sem teto nem moldura, só vidro; as dobras (linhas finas de luz) vão dos cantos de trás da mesa aos cantos de cima e atravessam o topo */
export function Vidro() {
  return camada(
    'rm-vidro',
    <>
      {/* o vidro dobra-se em 3 sítios: dos cantos de trás da mesa, na diagonal para fora, até aos cantos de cima;
          e em cima, de lado a lado (onde passa a ser o vidro do teto). Os painéis noutro ângulo têm um véu muito leve */}
      <path d="M0 0H1600V34H40Z" fill="#bfe8ff" opacity="0.06" />
      <path d="M0 34H40L218 352L120 600H0Z" fill="#bfe8ff" opacity="0.05" />
      <path d="M1600 34H1560L1382 352L1480 600H1600Z" fill="#bfe8ff" opacity="0.05" />
      {/* as dobras continuam por trás da mesa até ao fundo do vidro (a mesa tapa-as, mas o vidro está inteiro) */}
      <path class="rm-dobra" d="M120 600L218 352L40 34H1560L1382 352L1480 600" />
      <path class="rm-dobra fundo" d="M120 600H1480" />
      {/* dobra onde o vidro encontra o lado de lá da mesa (de canto a canto) */}
      <path class="rm-dobra" d="M218 352Q800 380 1382 352" />
      {/* nos cantos de cima as dobras seguem até à borda do ecrã */}
      <path class="rm-dobra" d="M0 34H40L21 0M1600 34H1560L1579 0" />
    </>,
  );
}

/** 3. a parede da nave por baixo da mesa: juntas, dutos, grelhas e chão gradeado (onde ficam os robôs) */
export function Parede() {
  return camada(
    'rm-parede',
    <>
      <defs>
        <linearGradient id="rm-tubo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#3a4152" />
          <stop offset=".35" stop-color="#8d97ab" />
          <stop offset="1" stop-color="#2e3546" />
        </linearGradient>
      </defs>
      <rect y="600" width="1600" height="300" fill="#1c202b" />
      <g stroke="#161b26" stroke-width="3" opacity="0.7">
        {[300, 500, 700, 900, 1100, 1300].map((x) => (
          <line key={x} x1={x} y1="640" x2={x} y2="900" />
        ))}
        <line x1="0" y1="780" x2="1600" y2="780" />
      </g>
      <Duto x={14} y1={644} y2={880} />
      <Duto x={1540} y1={644} y2={880} />
      <Grelha x={80} y={710} w={70} h={120} />
      <Grelha x={1450} y={710} w={70} h={120} />
      <rect x="0" y="864" width="1600" height="36" fill="#1a1f2b" stroke="#000" stroke-width="3" />
      {Array.from({ length: 40 }, (_, k) => (
        <line key={k} x1={k * 40 + 20} y1="866" x2={k * 40 + 20} y2="900" stroke="#3a4152" stroke-width="4" />
      ))}
    </>,
  );
}

/** frente da mesa (a espessura): placas, grelhas e luzes */
const FrenteMesa = () => (
  <svg class="rm-mesa-frente" viewBox="0 0 1600 46" preserveAspectRatio="none">
    <defs>
      <linearGradient id="rm-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5b6478" />
        <stop offset="1" stop-color="#363c4c" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1600" height="46" fill="url(#rm-metal)" stroke="#000" stroke-width="4" />
    <path d="M0 8H1600" stroke="#8d97ab" stroke-width="3" />
    {[200, 560, 1040, 1400].map((x) => (
      <line key={x} x1={x} y1="10" x2={x} y2="44" stroke="#1a1f2b" stroke-width="3" />
    ))}
    <Grelha x={250} y={14} w={120} h={26} />
    <Grelha x={1230} y={14} w={120} h={26} />
    {[0, 1, 2, 3].map((k) => (
      <rect key={k} class={'rm-led l' + (k % 3)} x={60 + k * 24} y="20" width="12" height="12" rx="3" fill={['#5fd3e0', '#f2c230', '#7fd39b'][k % 3]} stroke="#000" stroke-width="1.5" />
    ))}
    {[0, 1, 2, 3].map((k) => (
      <rect key={'d' + k} class={'rm-led l' + ((k + 1) % 3)} x={1456 + k * 24} y="20" width="12" height="12" rx="3" fill={['#5fd3e0', '#f2c230', '#7fd39b'][(k + 1) % 3]} stroke="#000" stroke-width="1.5" />
    ))}
  </svg>
);

/* ---------- tampo do cockpit: holograma com hexágonos azuis (Updates) e vermelhos (Vírus) ---------- */

const HX_L = 48; // largura de um hexágono (no desenho 1600 de largo)
const HX_A = (HX_L * 2) / Math.sqrt(3);
const HEXS = (() => {
  const lista: { d: string; sorte: number }[] = [];
  let s = 11;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let lin = 0; lin * HX_A * 0.75 < 340; lin++)
    for (let col = -1; col * HX_L < 1620; col++) {
      const cx = col * HX_L + (lin % 2 ? HX_L / 2 : 0);
      const cy = lin * HX_A * 0.75;
      const p = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        return `${(cx + (HX_A / 2 - 2) * Math.cos(a)).toFixed(1)} ${(cy + (HX_A / 2 - 2) * Math.sin(a)).toFixed(1)}`;
      });
      lista.push({ d: 'M' + p.join('L') + 'Z', sorte: r() });
    }
  // ordem aleatória (fixa): os vermelhos acendem espalhados, não num lado só
  const ord = [...lista].sort((a, b) => a.sorte - b.sorte);
  return lista.map((h) => ({ d: h.d, rank: ord.indexOf(h) }));
})();

/** parte vermelha (0–1): Vírus / (Updates + Vírus); empate = meio a meio; no fim, só a cor de quem ganhou */
export function parteVermelha(v: VistaMaquinas): number {
  if (v.fase === 'fim' && v.vencedor) return v.vencedor === 'amotinados' ? 1 : 0;
  const total = v.reparacoes + v.sabotagens;
  return total ? v.sabotagens / total : 0.5;
}

/** 4. a mesa: tampo inclinado (perspetiva em CSS) com a Tela embutida (hexágonos que mudam de cor um a um, só opacity) e a frente */
export function Mesa({ v }: { v: VistaMaquinas }) {
  const frac = parteVermelha(v);
  const nV = Math.round(frac * HEXS.length);
  return (
    <div class="rm-cam rm-mesa-cam" aria-hidden="true">
      <div class="rm-mesa">
      <div class={'rm-tampo' + (frac > 0.5 ? ' verm' : '')}>
      <svg viewBox="0 0 1600 340" preserveAspectRatio="none">
        {HEXS.map((h, i) => (
          <g key={i} class={'rm-hx' + (h.rank < nV ? ' v' : '')} style={{ '--d': (h.rank % 40) * 25 + 'ms' }}>
            <path class="a" d={h.d} />
            <path class="r" d={h.d} />
          </g>
        ))}
      </svg>
      </div>
      </div>
      <FrenteMesa />
    </div>
  );
}

/** contador de governos rejeitados (3 luzes) + encaixe com o chip da última carta que entrou */
function Encaixe({ v }: { v: VistaMaquinas }) {
  // enquanto o Comandante e o Piloto escolhem às escondidas, o encaixe fica vazio e sem título (utilizador 04/12)
  const escolhendo = ['comandante', 'veto', 'piloto'].includes(v.fase);
  const c = escolhendo ? undefined : v.entrou?.carta;
  return (
    <div class="rm-encaixe">
      <div class="rm-rejeitados" role="img" aria-label={`${t('rmRejeitados')} ${v.falhas}/3`}>
        <b>{t('rmRejeitados')}</b>
        <span>
          {[0, 1, 2].map((k) => (
            <i key={k} class={k < v.falhas ? 'on' : ''} />
          ))}
        </span>
      </div>
      <div class="rm-ranhura">
        {c ? (
          <div key={v.reparacoes + v.sabotagens} class={'rm-cartao ' + (c === 'R' ? 'rep' : 'sab')}>
            <Icone nome={c === 'R' ? 'update' : 'virus'} tam="1em" />
            <small>{c === 'R' ? t('rmReparacao') : t('rmSabotagem')}</small>
          </div>
        ) : (
          <div class="rm-ranhura-vazia" />
        )}
      </div>
      <small class={'rm-ranhura-tit' + (escolhendo ? ' oculto' : '')}>{t('rmUltimaCarta')}</small>
    </div>
  );
}

/** 5. o conteúdo do cockpit (por cima da Tela): núcleo Update à esquerda, encaixe ao meio, núcleo Vírus (com os poderes) à direita */
export function Cockpit({ v }: { v: VistaMaquinas }) {
  const n = v.participantes.length;
  const icones: (IconeNome | null)[] = Array.from({ length: SAB_VENCE + 1 }, (_, k) => {
    const p = k > 0 ? poderDe(n, k) : null;
    return p ? ICONE[p] : null;
  });
  return (
    <div class="rm-tv-cockpit">
      <div class="rm-ck-l">
        <Manometro n={v.reparacoes} max={REP_VENCE} cor="#4fb0ff" rotulo={<><Icone nome="update" /> {t('rmReparacao')}</>} />
      </div>
      <div class="rm-ck-m">
        <Encaixe v={v} />
      </div>
      <div class="rm-ck-r">
        <Manometro n={v.sabotagens} max={SAB_VENCE} cor="#ff5a48" rotulo={<><Icone nome="virus" /> {t('rmSabotagem')}</>} icones={icones} />
      </div>
    </div>
  );
}
