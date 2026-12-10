import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { Estrela, Riso, Setas } from './info';
import './tutorial.css';

/* a história segue sempre a mesma pessoa: a roxa (cor do jogo), que monta e depois apresenta; a plateia tem outras cores */
const RX = '#7f77dd';
const AM = '#e0a100';
const VD = '#1d9e75';
const CR = '#f0795a';
const NOITE = '#26215c';
const LJ = '#e8762b';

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
function Ic({ children, class: cls, atraso }: { children: ComponentChildren; class?: string; atraso?: number }) {
  return (
    <span class={'tsv-ic' + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      {children}
    </span>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children, pequeno }: { children: ComponentChildren; pequeno?: boolean }) {
  return (
    <div class={'tsv-cel' + (pequeno ? ' peq' : '')}>
      <div class="tsv-cel-ecra">{children}</div>
    </div>
  );
}

/** TV desenhada (projetor: fundo escuro com brilho roxo, como no jogo) */
function Tv({ children }: { children: ComponentChildren }) {
  return (
    <div class="tsv-tv">
      <div class="tsv-tv-ecra">{children}</div>
    </div>
  );
}

/** a pessoa muda de cara a meio da cena (uma vez, em `t` segundos) */
function Troca({ cor, antes, depois, tam, t = 3 }: { cor: string; antes: Rosto; depois: Rosto; tam: number; t?: number }) {
  return (
    <div class="tsv-troca" style={{ '--t': t + 's' }}>
      <div class="tsv-antes">
        <Jogador cor={cor} rosto={antes} tam={tam} />
      </div>
      <div class="tsv-depois">
        <Jogador cor={cor} rosto={depois} tam={tam} />
      </div>
    </div>
  );
}

/** imagem de um slide (céu, sol e montes), corta para encher */
function Foto() {
  return (
    <svg class="tsv-foto" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="100" height="60" fill="#9fc5e8" />
      <circle cx="74" cy="18" r="8" fill="#ffd23f" stroke="#1b1747" stroke-width="2" />
      <path d="M-2 62 L30 26 L52 50 L64 38 L102 62 Z" fill="#7fb069" stroke="#1b1747" stroke-width="2" stroke-linejoin="round" />
    </svg>
  );
}

type Tipo = 'foto' | 'barras' | 'conclusao';

/** slide do jogo (estilo "corporativo exagerado"): cabeçalho com bolinha laranja, título e n/t; tamanho em `em` */
function Folha({ n, tipo, topo = NOITE }: { n?: number; tipo: Tipo; topo?: string }) {
  return (
    <div class="tsv-folha">
      <div class="tsv-topo" style={{ background: topo }}>
        <i class="tsv-bola" />
        <i class="tsv-titulo" />
        {n !== undefined && <b class="tsv-num">{n}/6</b>}
      </div>
      <div class={'tsv-corpo t-' + tipo}>
        {tipo === 'foto' && <Foto />}
        {tipo === 'barras' && (
          <>
            <Foto />
            <div class="tsv-barras">
              <i style={{ height: '40%' }} />
              <i style={{ height: '65%' }} />
              <i class="v" style={{ height: '95%' }} />
            </div>
          </>
        )}
        {tipo === 'conclusao' && (
          <>
            <Foto />
            <div class="tsv-concl">
              <i />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* 1. a roxa monta o deck no celular: escreve o título e as 3 imagens aparecem */
function Cena1() {
  return (
    <div class="tsv-c1">
      <Troca cor={RX} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.42 : 0.3)} t={3.4} />
      <Cel>
        <div class="tsv-deck">
          <div class="tsv-deck-topo">
            <i class="tsv-bola" />
            <i class="tsv-escreve" />
          </div>
          <div class="tsv-imgs">
            {[0, 1, 2].map((k) => (
              <div key={k} class="tsv-img">
                <div class="tsv-surge" style={{ animationDelay: 1.6 + k * 0.5 + 's' }}>
                  <Foto />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Cel>
    </div>
  );
}

/* 2. em roda: cada deck (cabeçalho da cor de quem o fez) voa para a pessoa seguinte */
const RODA: { cor: string; x: number; y: number }[] = [
  { cor: RX, x: 0.5, y: 0.34 },
  { cor: AM, x: 0.75, y: 0.86 },
  { cor: VD, x: 0.25, y: 0.86 },
];
function Cena2() {
  const deitado = useDeitado();
  const L = useLado(0.86);
  /* na TV a roda abre para os lados (há largura de sobra) */
  const W = deitado ? L * 1.6 : L;
  const tam = Math.round(L * (deitado ? 0.3 : 0.26));
  const sobe = L * 0.28;
  const y = (v: number) => (deitado ? (v === RODA[0].y ? 0.4 : 0.88) : v) * L;
  return (
    <div class="tsv-roda" style={{ width: W + 'px', height: L + 'px' }}>
      {RODA.map((p, k) => (
        <div key={'p' + k} class="tsv-sitio" style={{ left: p.x * W + 'px', top: y(p.y) + 'px' }}>
          <Jogador cor={p.cor} rosto="espreita" tam={tam} />
        </div>
      ))}
      {RODA.map((p, k) => {
        const q = RODA[(k + 1) % RODA.length];
        return (
          <div key={'s' + k} class="tsv-sitio" style={{ left: p.x * W + 'px', top: y(p.y) - sobe + 'px' }}>
            <div class="tsv-voa" style={{ '--dx': (q.x - p.x) * W + 'px', '--dy': y(q.y) - y(p.y) + 'px', fontSize: L * (deitado ? 0.026 : 0.021) + 'px' }}>
              <Folha tipo="foto" topo={p.cor} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* 3. a roxa à frente da TV, com slides que nunca viu: primeiro preocupada, depois contente */
function Cena3() {
  return (
    <div class="tsv-c3">
      <Tv>
        <Folha n={1} tipo="foto" />
      </Tv>
      <Troca cor={RX} antes="preocupado" depois="contente" tam={useLado(useDeitado() ? 0.4 : 0.32)} t={2.6} />
    </div>
  );
}

/** troca o que está empilhado: o 1.º já está, os seguintes entram a cada `T4` s (uma vez) */
const T4 = 1.8;
function Pilha({ itens }: { itens: ComponentChildren[] }) {
  return (
    <div class="tsv-pilha">
      {itens.map((x, k) => (
        <div key={k} class={k ? 'tsv-passa' : undefined} style={{ animationDelay: k * T4 + 's' }}>
          {x}
        </div>
      ))}
    </div>
  );
}

/** seta de um botão do comando */
const Tri = ({ dir }: { dir: 'esq' | 'dir' }) => (
  <svg viewBox="0 0 10 10" aria-hidden="true">
    <path d={dir === 'esq' ? 'M7 1.5 L2 5 L7 8.5 Z' : 'M3 1.5 L8 5 L3 8.5 Z'} fill="#26215c" stroke="#26215c" stroke-width="1" stroke-linejoin="round" />
  </svg>
);

/* 4. como no jogo: o celular da roxa é o comando ("Slide N de 6" + ◀ ▶ gigantes); na TV o slide passa 1 → 2 → 3 (uma vez), com a roxa no círculo do canto */
function Cena4() {
  const tipos = ['foto', 'barras', 'conclusao'] as const;
  return (
    <div class="tsv-c3 tsv-c4">
      <Tv>
        <div class="tsv-projeta">
          <Pilha itens={tipos.map((tipo, k) => <Folha key={tipo} n={k + 1} tipo={tipo} />)} />
          <span class="tsv-orador">
            <Pessoa cor={RX} rosto="contente" tam={100} />
          </span>
        </div>
      </Tv>
      <Cel pequeno>
        <span class="tsv-pilula">
          <Pilha itens={[1, 2, 3].map((n) => <>Slide {n} de 6</>)} />
        </span>
        <div class="tsv-comando">
          <span class="tsv-bt sec tsv-liga">
            <Tri dir="esq" />
          </span>
          <span class="tsv-bt tsv-carrega">
            <Tri dir="dir" />
          </span>
        </div>
      </Cel>
    </div>
  );
}

const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#1b1747', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
/** palmas (no jogo é emoji) */
const Palmas = () => (
  <svg {...P}>
    <rect x="22" y="26" width="26" height="54" rx="13" fill="#ffd23f" transform="rotate(-18 35 53)" />
    <rect x="52" y="26" width="26" height="54" rx="13" fill="#ffd23f" transform="rotate(18 65 53)" />
    <path d="M30 12 L36 20 M50 6 V16 M70 12 L64 20" />
  </svg>
);
/** cabeça a explodir (no jogo é emoji) */
const Explode = () => (
  <svg {...P}>
    <path d="M30 34 L22 10 L40 22 L50 4 L60 22 L78 10 L70 34 Z" fill={LJ} />
    <circle cx="50" cy="60" r="32" fill="#ffd23f" />
    <circle cx="38" cy="54" r="5" fill="#1b1747" />
    <circle cx="62" cy="54" r="5" fill="#1b1747" />
    <ellipse cx="50" cy="76" rx="7" ry="9" fill="#fff" />
  </svg>
);
/** sono (no jogo é emoji) */
const Sono = () => (
  <svg {...P}>
    <circle cx="44" cy="56" r="36" fill="#ffd23f" />
    <path d="M26 52 q6 6 12 0 M50 52 q6 6 12 0 M36 72 H52" />
    <path d="M70 8 H90 L70 30 H90" stroke-width="5" />
  </svg>
);
const REACOES = [Riso, Palmas, Explode, Sono];

/* 5. a plateia reage: as reações sobem por cima das pessoas */
function Cena5() {
  const tam = useLado(useDeitado() ? 0.3 : 0.26);
  return (
    <div class="tsv-c5">
      <div class="tsv-ar" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const R = REACOES[k % REACOES.length];
          return (
            <span key={k} class="tsv-sobe" style={{ left: 2 + ((k * 37) % 74) + '%', animationDelay: k * 0.45 + 's' }}>
              <R />
            </span>
          );
        })}
      </div>
      <div class="tsv-grupo">
        {[AM, VD, CR].map((c, k) => (
          <div key={c} class="tsv-entra" style={{ animationDelay: k * 0.25 + 's' }}>
            <Jogador cor={c} rosto="contente" tam={tam} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 6. nota no celular: slider vertical com 5 estrelas; acende até 4; a roxa espera à parte */
function Cena6() {
  return (
    <div class="tsv-c1">
      <Cel>
        <div class="tsv-nota">
          <div class="tsv-estrelas">
            {[5, 4, 3, 2, 1].map((n) => (
              <span key={n} class={'tsv-ic' + (n <= 4 ? ' tsv-acende' : ' tsv-apagada')} style={{ animationDelay: 0.5 + n * 0.45 + 's' }}>
                <Estrela />
              </span>
            ))}
          </div>
          <div class="tsv-barra">
            <i />
          </div>
        </div>
      </Cel>
      <Jogador cor={RX} rosto="silencio" tam={useLado(useDeitado() ? 0.38 : 0.28)} />
    </div>
  );
}

const CONFETES = ['#ffe066', RX, VD, AM, '#fff', CR, '#ffe066', RX, VD, AM, '#fff', CR, '#ffe066', RX];

/* 7. a roxa ganha (estrelas + confetes, uma vez) */
function Cena7() {
  return (
    <div class="tsv-ganha">
      <div class="tsv-confetes" aria-hidden="true">
        {CONFETES.map((c, k) => (
          <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
        ))}
      </div>
      <span class="tsv-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tsv-pula">
        <Jogador cor={RX} rosto="contente" tam={useLado(useDeitado() ? 0.45 : 0.36)} />
      </div>
    </div>
  );
}

/** o nº de passos tem de bater com PASSOS_TUTORIAL.sevira (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Monte slides para outra pessoa!</>, voz: 'Monte slides para outra pessoa! Você recebe um tema. Pode mudar o título e pôr até 3 imagens. O resto o jogo completa.', cena: <Cena1 /> },
  { frase: <>Os slides trocam de dono.</>, voz: 'Os slides trocam de dono. Ninguém apresenta os seus slides, nem sabe de quem são.', cena: <Cena2 /> },
  { frase: <>Sua vez: slides que você nunca viu!</>, voz: 'Na sua vez, apresente na TV slides que você nunca viu!', cena: <Cena3 /> },
  { frase: <>Passe com <Ic><Setas /></Ic> e invente!</>, voz: 'Passe os slides com as setas e invente a apresentação! No último slide pode terminar antes do tempo.', cena: <Cena4 /> },
  { frase: <>Os outros reagem!</>, voz: 'Quem assiste manda reações que voam na tela.', cena: <Cena5 /> },
  { frase: <>Depois, nota de 1 a 5 <Ic><Estrela /></Ic></>, voz: 'Depois, todos dão uma nota de 1 a 5 estrelas. Ninguém dá nota a si mesmo.', cena: <Cena6 /> },
  { frase: <>Mais <Ic><Estrela /></Ic>, mais pontos!</>, voz: 'Só quem apresenta pontua: média das estrelas vezes 200, mais 5 por reação. Ganha quem tiver mais pontos.', cena: <Cena7 /> },
];

export function TutorialSeVira(p: PropsTutorial) {
  return <Tutorial cenario="tsv" passos={PASSOS} {...p} />;
}
