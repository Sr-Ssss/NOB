import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { COR_NAO, COR_SIM } from '../../ui/comuns';
import { Dobro, Estrela, Lapis } from './info';
import './tutorial.css';

/* a história segue sempre a mesma pessoa: a amarela, que escreve a pergunta; quem vota fica azul (Sim) ou vermelho (Não) */
const AM = '#e0a100';
const AZ = COR_SIM;
const VM = COR_NAO;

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
    <span class={'t50-ic' + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      {children}
    </span>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children }: { children: ComponentChildren }) {
  return (
    <div class="t50-cel">
      <div class="t50-cel-ecra">{children}</div>
    </div>
  );
}

/** a pessoa muda de cor/cara a meio da cena (uma vez, em `t` segundos) */
function Troca({ antes, depois, tam, t = 3.3 }: { antes: [string, Rosto]; depois: [string, Rosto]; tam: number; t?: number }) {
  return (
    <div class="t50-troca" style={{ '--t': t + 's' }}>
      <div class="t50-antes">
        <Jogador cor={antes[0]} rosto={antes[1]} tam={tam} />
      </div>
      <div class="t50-depois">
        <Jogador cor={depois[0]} rosto={depois[1]} tam={tam} />
      </div>
    </div>
  );
}

/** pergunta escrita (rabiscos) + os 2 botões do jogo: Sim azul, Não vermelho */
function Pergunta({ lacuna }: { lacuna?: boolean }) {
  return (
    <div class="t50-perg">
      <div class="t50-folha">
        <span class="t50-risco" />
        {lacuna ? <span class="t50-lacuna"><span /></span> : <span class="t50-risco b" />}
      </div>
      <div class="t50-botoes">
        <span style={{ background: AZ }}>{tx('Sim', 'Yes')}</span>
        <span style={{ background: VM }}>{tx('Não', 'No')}</span>
      </div>
    </div>
  );
}

/* 1. a amarela pensa, escreve, e fica contente */
function Cena1() {
  return (
    <div class="t50-c1">
      <Troca antes={[AM, 'pensa']} depois={[AM, 'contente']} tam={useLado(useDeitado() ? 0.42 : 0.3)} />
      <Cel>
        <Pergunta />
        <Ic class="t50-lapis">
          <Lapis />
        </Ic>
      </Cel>
    </div>
  );
}

/* 2. frase pronta com lacuna (enche-se uma vez) ou a sua */
function Cena2() {
  return (
    <div class="t50-c1">
      <Cel>
        <div class="t50-modo">
          <span class="on">{tx('Completar', 'Complete')}</span>
          <span>{tx('Escrever', 'Write')}</span>
        </div>
        <Pergunta lacuna />
      </Cel>
    </div>
  );
}

/** sala de um lado (Sim azul / Não vermelho) com 2 pessoas da cor dela, que entram a saltar uma de cada vez */
function Sala({ cor, txt, k0, tam }: { cor: string; txt: string; k0: number; tam: number }) {
  return (
    <div class="t50-sala" style={{ '--c': cor }}>
      <span class="t50-sala-txt">{txt}</span>
      <div class="t50-grupo">
        {[0, 1].map((j) => (
          <div key={j} class="t50-entra" style={{ animationDelay: 0.4 + (k0 + j * 2) * 0.5 + 's' }}>
            <Jogador cor={cor} rosto="contente" tam={tam} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 3. os outros votam: 2 na sala do Sim, 2 na do Não; a amarela no meio, não vota na sua */
function Cena3() {
  const deitado = useDeitado();
  const b = useLado(deitado ? 0.24 : 0.19);
  return (
    <div class="t50-c3">
      <Sala cor={AZ} txt="Sim" k0={0} tam={b} />
      <div class="t50-meio">
        <Jogador cor={AM} rosto="silencio" tam={useLado(deitado ? 0.34 : 0.3)} />
      </div>
      <Sala cor={VM} txt="Não" k0={1} tam={b} />
    </div>
  );
}

type Queda = { lado: 'e' | 'd'; cor: string; t: number };

/** balança do jogo (latão + madeira), simplificada; as pessoas caem uma a uma nos pratos e o braço pende (uma vez) */
function Balanca({ quedas, anim }: { quedas: Queda[]; anim: 'meio' | 'tudo' | 'quase' }) {
  const prato = (lado: 'e' | 'd', x: number, cor: string, txt: string) => {
    const pes = quedas.filter((q) => q.lado === lado);
    const s = pes.length > 3 ? 58 : 68;
    const passo = pes.length > 1 ? Math.min(s, (156 - s) / (pes.length - 1)) : 0;
    const x0 = x - ((pes.length - 1) * passo) / 2;
    return (
      <g class={'t50-prato t50-inv-' + anim} style={{ transformOrigin: `${x}px 80px` }}>
        <path d={`M${x} 80 L${x - 84} 172 M${x} 80 L${x + 84} 172`} stroke="#1d1b26" stroke-width="4" />
        {pes.map((q, k) => (
          <g key={k} transform={`translate(${x0 + k * passo - s / 2} ${174 - s})`}>
            <g class="t50-cai" style={{ animationDelay: q.t + 's' }}>
              <Pessoa cor={q.cor} tam={s} rosto="contente" />
            </g>
          </g>
        ))}
        <path d={`M${x - 92} 172 Q${x} 226 ${x + 92} 172 Z`} fill={cor} stroke="#1d1b26" stroke-width="6" stroke-linejoin="round" />
        <text x={x} y="196" class="t50-txt">
          {txt}
        </text>
      </g>
    );
  };
  return (
    <svg class="t50-balanca" viewBox="-30 20 460 300" aria-hidden="true">
      <path d="M150 300 h100 l-14 -22 h-72 z" fill="#d4945a" stroke="#1d1b26" stroke-width="6" stroke-linejoin="round" />
      <rect x="190" y="80" width="20" height="200" rx="5" fill="#d4945a" stroke="#1d1b26" stroke-width="6" />
      <g class={'t50-braco t50-b-' + anim}>
        <path d="M54 80 Q200 58 346 80" fill="none" stroke="#1d1b26" stroke-width="16" stroke-linecap="round" />
        <path d="M54 80 Q200 58 346 80" fill="none" stroke="#f5c542" stroke-width="7" stroke-linecap="round" />
        {prato('e', 70, AZ, 'Sim')}
        {prato('d', 330, VM, 'Não')}
      </g>
      <circle cx="200" cy="80" r="18" fill="#f5c542" stroke="#1d1b26" stroke-width="6" />
    </svg>
  );
}

/** a amarela ao lado da balança, com os pontos que leva */
function Autora({ rosto, pts, depois }: { rosto: Rosto; pts: ComponentChildren; depois?: Rosto }) {
  const b = useLado(useDeitado() ? 0.34 : 0.26);
  return (
    <div class="t50-autora">
      <span class="t50-pts t50-surge">{pts}</span>
      {depois ? <Troca antes={[AM, rosto]} depois={[AM, depois]} tam={b} t={2.4} /> : <Jogador cor={AM} rosto={rosto} tam={b} />}
    </div>
  );
}

/* 5. metade de cada lado: a balança fica direita */
function Cena5() {
  const q: Queda[] = [
    { lado: 'e', cor: AZ, t: 0.4 },
    { lado: 'd', cor: VM, t: 1.1 },
    { lado: 'e', cor: AZ, t: 1.8 },
    { lado: 'd', cor: VM, t: 2.5 },
  ];
  return (
    <div class="t50-cb">
      <Balanca quedas={q} anim="meio" />
      <Autora
        rosto="contente"
        pts={
          <>
            <Ic>
              <Estrela />
            </Ic>
            1000
          </>
        }
      />
    </div>
  );
}

/* 6. todos do mesmo lado: a balança cai e a amarela fica preocupada */
function Cena6() {
  const q: Queda[] = [0.4, 0.9, 1.4, 1.9].map((t) => ({ lado: 'e', cor: AZ, t }));
  return (
    <div class="t50-cb">
      <Balanca quedas={q} anim="tudo" />
      <Autora rosto="normal" depois="preocupado" pts="0" />
    </div>
  );
}

/* 7. 3 contra 2 (diferença de 1): +500 */
function Cena7() {
  const q: Queda[] = [
    { lado: 'e', cor: AZ, t: 0.4 },
    { lado: 'd', cor: VM, t: 1.0 },
    { lado: 'e', cor: AZ, t: 1.6 },
    { lado: 'd', cor: VM, t: 2.2 },
    { lado: 'e', cor: AZ, t: 2.8 },
  ];
  return (
    <div class="t50-cb">
      <Balanca quedas={q} anim="quase" />
      <Autora rosto="contente" pts="+500" />
    </div>
  );
}

const CONFETES = ['#ffe066', AZ, VM, AM, '#fff', '#ffe066', AZ, VM, AM, '#fff', '#ffe066', AZ, VM, AM];

/* 8. última rodada ×2; a amarela ganha (confetes uma vez) */
function Cena8() {
  return (
    <div class="t50-c8">
      <Ic class="t50-dobro t50-surge" atraso={0.2}>
        <Dobro />
      </Ic>
      <div class="t50-ganha">
        <div class="t50-confetes" aria-hidden="true">
          {CONFETES.map((c, k) => (
            <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
          ))}
        </div>
        <span class="t50-trofeu">
          <IcoTrofeu />
        </span>
        <div class="t50-pula">
          <Jogador cor={AM} rosto="contente" tam={useLado(useDeitado() ? 0.45 : 0.36)} />
        </div>
      </div>
    </div>
  );
}

const SIM = <b style={{ color: AZ }}>Sim</b>;
const NAO = <b style={{ color: VM }}>Não</b>;
const YES = <b style={{ color: AZ }}>Yes</b>;
const NO = <b style={{ color: VM }}>No</b>;

/** o nº de passos tem de bater com PASSOS_TUTORIAL['5050'] (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Escreva uma pergunta! <Ic><Lapis /></Ic></>, voz: 'Escreva uma pergunta com 2 respostas: Sim ou Não.', en: { frase: <>Write a question! <Ic><Lapis /></Ic></>, voz: 'Write a question with 2 answers: Yes or No.' }, cena: <Cena1 /> },
  { frase: <>Complete ou escreva a sua.</>, voz: 'Complete uma frase pronta ou escreva a sua. Pode trocar de frase até 2 vezes.', en: { frase: <>Finish one or write your own.</>, voz: 'Finish a ready-made sentence or write your own. You can swap the sentence up to 2 times.' }, cena: <Cena2 /> },
  { frase: <>Os outros votam: {SIM} ou {NAO}.</>, voz: 'Os outros votam: Sim ou Não. Votar não dá pontos.', en: { frase: <>The others vote: {YES} or {NO}.</>, voz: 'The others vote: Yes or No. Voting gives no points.' }, cena: <Cena3 /> },
  { frase: <>Meio a meio? Muitos <Ic><Estrela /></Ic>!</>, voz: 'Metade de cada lado? Muitos pontos!', en: { frase: <>Half and half? Lots of <Ic><Estrela /></Ic>!</>, voz: 'Half on each side? Lots of points!' }, cena: <Cena5 /> },
  { frase: <>Tudo de um lado? Zero!</>, voz: 'Todos do mesmo lado? Zero pontos!', en: { frase: <>All on one side? Zero!</>, voz: 'Everyone on the same side? Zero points!' }, cena: <Cena6 /> },
  { frase: <>Quase meio a meio? +500!</>, voz: 'Diferença de 1 voto ou menos: mais 500 pontos de bônus!', en: { frase: <>Almost half and half? +500!</>, voz: 'A difference of 1 vote or less: 500 bonus points!' }, cena: <Cena7 /> },
  {
    frase: (
      <>
        Última rodada: <Ic><Dobro /></Ic>
      </>
    ),
    voz: 'A última rodada vale o dobro! Ganha quem tiver mais pontos.',
    en: { frase: <>Last round: <Ic><Dobro /></Ic></>, voz: 'The last round is worth double! Whoever has the most points wins.' }, cena: <Cena8 />,
  },
];

export function Tutorial5050(p: PropsTutorial) {
  return <Tutorial cenario="t50" passos={PASSOS} {...p} />;
}
