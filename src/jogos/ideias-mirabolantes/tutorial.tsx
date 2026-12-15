import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { Megafone, Moeda } from './info';
import './tutorial.css';

/* a história segue a inventora vermelha (cor do jogo); os outros têm outras cores */
const VM = '#c0392b';
const AM = '#e0a100';
const VD = '#1d9e75';
const AZ = '#3e8ede';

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
  return <span class="tim-ic">{children}</span>;
}

/** celular desenhado com algo no ecrã (fundo da app, como no jogo) */
function Cel({ children }: { children: ComponentChildren }) {
  return (
    <div class="tim-cel">
      <div class="tim-cel-ecra">{children}</div>
    </div>
  );
}

/** a pessoa muda de cara a meio da cena (uma vez, em `t` segundos) */
function Troca({ cor, antes, depois, tam, t = 3 }: { cor: string; antes: Rosto; depois: Rosto; tam: number; t?: number }) {
  return (
    <div class="tim-troca" style={{ '--t': t + 's' }}>
      <div class="tim-antes">
        <Jogador cor={cor} rosto={antes} tam={tam} />
      </div>
      <div class="tim-depois">
        <Jogador cor={cor} rosto={depois} tam={tam} />
      </div>
    </div>
  );
}

/** ficha de patente (papel creme, traço preto, inclinada) */
function Ficha({ class: c = '', children }: { class?: string; children: ComponentChildren }) {
  return <div class={'tim-ficha ' + c}>{children}</div>;
}

/** a invenção da vermelha (meia com íman), traço branco; com `desenha` faz-se traço a traço (uma vez) */
function Engenhoca({ desenha }: { desenha?: boolean }) {
  const tracos: [string, string][] = [
    ['M26 12 V46 Q26 68 46 68 H60 Q70 68 70 59 Q70 50 60 50 H46 V12 Z', '#fff'],
    ['M26 22 H46', '#fff'],
    ['M84 18 V42 Q84 58 98 58 Q112 58 112 42 V18', '#fff'],
    ['M84 18 V26 M112 18 V26', '#ffd23a'],
    ['M76 36 Q72 42 76 48 M70 32 Q64 42 70 52', '#ffd23a'],
  ];
  return (
    <svg class="tim-eng" viewBox="0 0 130 80" aria-hidden="true" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      {tracos.map(([d, c], k) => (
        <path key={k} d={d} stroke={c} pathLength={1} class={desenha ? 'tim-traco' : undefined} style={{ animationDelay: 0.6 + k * 0.6 + 's' }} />
      ))}
    </svg>
  );
}

/** a planta: papel azul quadriculado; `presa` = com fita-cola (TV) */
function Planta({ desenha, presa, vazia }: { desenha?: boolean; presa?: boolean; vazia?: boolean }) {
  return <div class={'tim-planta' + (presa ? ' presa' : '')}>{!vazia && <Engenhoca desenha={desenha} />}</div>;
}

/** carimbo do jogo (texto em caixa, inclinado) */
function Carimbo({ txt, cor = 'verde', class: c = '' }: { txt: string; cor?: 'verde' | 'verm'; class?: string }) {
  return <span class={'tim-carimbo ' + cor + ' ' + c}>{txt}</span>;
}

/** moeda do jogo (dourada com € gravado); `usa` = fica cinzenta aos `t` s */
function Nota({ usa }: { usa?: number }) {
  return <span class={'tim-nota' + (usa !== undefined ? ' tim-usa' : '')} style={usa !== undefined ? { animationDelay: usa + 's' } : undefined} />;
}

/* 1. a vermelha escreve o problema na ficha de patente (o texto escreve-se uma vez) */
function Cena1() {
  return (
    <div class="tim-lado">
      <Jogador cor={VM} rosto="pensa" tam={useLado(useDeitado() ? 0.42 : 0.3)} />
      <Cel>
        <Ficha class="tim-patente">
          <small class="tim-num">{tx('Pedido de patente', 'Patent application')}</small>
          <label>{tx('O seu problema (pode mudar):', 'Your problem (you can change it):')}</label>
          <div class="tim-input">
            <span class="tim-escreve">{tx('As meias somem!', 'Socks go missing!')}</span>
          </div>
        </Ficha>
        <span class="tim-botao">{tx('Enviar', 'Send')}</span>
      </Cel>
    </div>
  );
}

/* 2. em roda: cada ficha (orla da cor de quem a escreveu) voa para outra pessoa; a da amarela vai para a vermelha */
const RODA: { cor: string; x: number; y: number }[] = [
  { cor: VM, x: 0.5, y: 0.34 },
  { cor: AM, x: 0.75, y: 0.86 },
  { cor: VD, x: 0.25, y: 0.86 },
];
function Cena2() {
  const deitado = useDeitado();
  const L = useLado(0.86);
  const W = deitado ? L * 1.6 : L;
  const tam = Math.round(L * (deitado ? 0.3 : 0.26));
  const sobe = L * 0.3;
  const y = (v: number) => (deitado ? (v === RODA[0].y ? 0.4 : 0.88) : v) * L;
  return (
    <div class="tim-roda" style={{ width: W + 'px', height: L + 'px' }}>
      {RODA.map((p, k) => (
        <div key={'p' + k} class="tim-sitio" style={{ left: p.x * W + 'px', top: y(p.y) + 'px' }}>
          <Jogador cor={p.cor} rosto="espreita" tam={tam} />
        </div>
      ))}
      {RODA.map((p, k) => {
        /* cada um recebe o problema do seguinte: a ficha de k vai para k − 1 */
        const q = RODA[(k + RODA.length - 1) % RODA.length];
        return (
          <div key={'f' + k} class="tim-sitio" style={{ left: p.x * W + 'px', top: y(p.y) - sobe + 'px' }}>
            <div class="tim-voa" style={{ '--dx': (q.x - p.x) * W + 'px', '--dy': y(q.y) - y(p.y) + 'px', width: L * 0.2 + 'px' }}>
              <Ficha class="tim-folha">
                <i style={{ background: p.cor }} />
                <b />
                <b />
                <b />
              </Ficha>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* 3. como no jogo: problema numa tira, planta azul (o desenho faz-se), nome + slogan, "Entregar pedido" */
function Cena3() {
  return (
    <div class="tim-lado">
      <Troca cor={VM} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.42 : 0.28)} t={4.2} />
      <Cel>
        <Ficha class="tim-tira">
          <small>{tx('Problema para resolver:', 'Problem to solve:')}</small>
          <div>{tx('As meias somem!', 'Socks go missing!')}</div>
        </Ficha>
        <Planta desenha />
        <Ficha class="tim-campos">
          <div class="tim-input tim-depois-de" style={{ animationDelay: '3.8s' }}>
            {tx('Meia-Ímã', 'Sock Magnet')}
          </div>
          <div class="tim-input tim-depois-de" style={{ animationDelay: '4.3s' }}>
            {tx('Nunca mais sozinha!', 'Never alone again!')}
          </div>
        </Ficha>
        <span class="tim-botao">{tx('Entregar pedido', 'Submit application')}</span>
      </Cel>
    </div>
  );
}

/** TV = mesa de desenho verde com moldura de madeira e régua amarela */
function Mesa({ children }: { children: ComponentChildren }) {
  return (
    <div class="tim-tv">
      <div class="tim-mesa">{children}</div>
    </div>
  );
}

/* 4. o pitch na TV: planta presa + ficha (problema, invenção, slogan); a vermelha apresenta */
function Cena4() {
  return (
    <div class="tim-c4">
      <Mesa>
        <Planta presa />
        <Ficha class="tim-patente tim-pitch">
          <label>{tx('Problema', 'Problem')}</label>
          <div class="tim-campo">{tx('As meias somem!', 'Socks go missing!')}</div>
          <label>{tx('Invenção', 'Invention')}</label>
          <div class="tim-campo tim-nome">{tx('Meia-Ímã', 'Sock Magnet')}</div>
          <div class="tim-campo tim-slogan">“{tx('Nunca mais sozinha!', 'Never alone again!')}”</div>
        </Ficha>
      </Mesa>
      <div class="tim-pula">
        <Jogador cor={VM} rosto="contente" tam={useLado(useDeitado() ? 0.36 : 0.26)} />
      </div>
    </div>
  );
}

/* 5. como no jogo: 3 moedas em cima; cada uma vai para uma invenção dos outros; a sua não dá */
const INVESTE: { nome: string; en: string; n: number; minha?: boolean }[] = [
  { nome: 'Chapéu-Chuva', en: 'Rain Hat', n: 2 },
  { nome: 'Meia-Ímã', en: 'Sock Magnet', n: 0, minha: true },
  { nome: 'Garfo-Leque', en: 'Fan Fork', n: 1 },
];
function Cena5() {
  /* a k-ésima moeda sai de cima aos 1 + k × 0,8 s e cai numa ficha */
  const quando = [1, 1.8, 2.6];
  let k = 0;
  return (
    <div class="tim-lado">
      <Troca cor={VM} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.42 : 0.28)} t={3.2} />
      <Cel>
        <b class="tim-h2">{tx('Invista as suas 3 moedas', 'Invest your 3 coins')}</b>
        <div class="tim-notas">
          {quando.map((t) => (
            <Nota key={t} usa={t} />
          ))}
        </div>
        {INVESTE.map((c) => (
          <div key={c.nome} class={'tim-ficha tim-investe' + (c.minha ? ' minha' : '')}>
            <b class="tim-inv-nome">
              {tx(c.nome, c.en)}
              {c.minha && <small> (sua)</small>}
            </b>
            {!c.minha && (
              <div class="tim-inv-linha">
                <span class="tim-mini-bot">−</span>
                <span class="tim-inv-moedas">
                  {Array.from({ length: c.n }, () => {
                    const t = quando[k++];
                    return <span key={t} class="tim-cai" style={{ animationDelay: t + 's' }}><Nota /></span>;
                  })}
                </span>
                <span class="tim-mini-bot">+</span>
              </div>
            )}
          </div>
        ))}
        <span class="tim-botao tim-depois-de" style={{ animationDelay: '3s' }}>
          Confirmar
        </span>
      </Cel>
    </div>
  );
}

/* 6. revelar: uma ficha por invenção com a pilha de moedas por cima; a da vermelha é a mais alta */
const RANKING: { nome: string; en: string; cor: string; n: number }[] = [
  { nome: 'Garfo-Leque', en: 'Fan Fork', cor: AZ, n: 2 },
  { nome: 'Meia-Ímã', en: 'Sock Magnet', cor: VM, n: 6 },
  { nome: 'Chapéu-Chuva', en: 'Rain Hat', cor: VD, n: 3 },
];
function Cena6() {
  return (
    <div class="tim-fichas">
      {RANKING.map((l, i) => (
        <div key={l.nome} class="tim-col">
          <div class="tim-pilha">
            {Array.from({ length: l.n }, (_, k) => (
              <span key={k} class="tim-moeda" style={{ animationDelay: 0.6 + k * 0.3 + i * 0.1 + 's' }} />
            ))}
          </div>
          <Ficha class={'tim-mini r' + i}>
            <b class="tim-inv-nome">{tx(l.nome, l.en)}</b>
            <span class="tim-dono">
              <Pessoa cor={l.cor} rosto={l.cor === VM ? 'contente' : 'normal'} tam={100} />
            </span>
            <b class="tim-euros tim-depois-de" style={{ animationDelay: 0.8 + l.n * 0.3 + 's' }}>
              {l.n * 100} €
            </b>
          </Ficha>
        </div>
      ))}
    </div>
  );
}

const CONFETES = ['#ffe066', VM, VD, AM, '#fff', AZ, '#ffe066', VM, VD, AM, '#fff', AZ, '#ffe066', VM];

/* 7. a vermelha ganha: a sua planta leva o carimbo PATENTEADO; troféu + confetes (uma vez) */
function Cena7() {
  return (
    <div class="tim-vitoria">
      <div class="tim-confetes" aria-hidden="true">
        {CONFETES.map((c, k) => (
          <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1.4 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
        ))}
      </div>
      <div class="tim-venc">
        <Planta presa />
        <Carimbo txt="Patenteado" cor="verm" class="tim-bate" />
      </div>
      <div class="tim-ganha">
        <span class="tim-trofeu">
          <IcoTrofeu />
        </span>
        <div class="tim-pula">
          <Jogador cor={VM} rosto="contente" tam={useLado(0.4)} />
        </div>
      </div>
    </div>
  );
}

const M = (
  <Ic>
    <Moeda />
  </Ic>
);

/** o nº de passos tem de bater com PASSOS_TUTORIAL.ideias (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Escreva um problema bobo!</>, voz: 'Escreva um problema bobo! Ou fique com o sorteado.', en: { frase: <>Write a silly problem!</>, voz: 'Write a silly problem! Or keep the one you got.' }, cena: <Cena1 /> },
  { frase: <>Os problemas trocam de dono.</>, voz: 'Os problemas trocam de dono. Você recebe o problema de outra pessoa, nunca o seu.', en: { frase: <>The problems swap owners.</>, voz: 'The problems swap owners. You get someone else\'s problem, never your own.' }, cena: <Cena2 /> },
  { frase: <>Desenhe a solução!</>, voz: 'Desenhe a solução! Dê um nome e um slogan. Quem não entregar não apresenta.', en: { frase: <>Draw the solution!</>, voz: 'Draw the solution! Give it a name and a slogan. If you don\'t hand it in, you don\'t present.' }, cena: <Cena3 /> },
  {
    frase: (
      <>
        <Ic>
          <Megafone />
        </Ic>{' '}
        Sua vez: apresente!
      </>
    ),
    voz: 'Sua vez: apresente a invenção! Passe as etapas no celular: problema, desenho, nome e slogan.',
    en: { frase: <><Ic><Megafone /></Ic>{' '}Your turn: pitch it!</>, voz: 'Your turn: pitch your invention! Go through the steps on your phone: problem, drawing, name and slogan.' }, cena: <Cena4 />,
  },
  { frase: <>Invista 3 {M}!</>, voz: 'Invista as suas 3 moedas de 100 euros! Pode pôr todas na mesma. Na sua, não.', en: { frase: <>Invest 3 {M}!</>, voz: 'Invest your 3 coins of 100 euros! You can put them all on the same one. Not on your own.' }, cena: <Cena5 /> },
  { frase: <>Mais {M}, mais pontos!</>, voz: 'Mais moedas, mais pontos! Cada moeda que a sua invenção recebe vale 100 pontos.', en: { frase: <>More {M}, more points!</>, voz: 'More coins, more points! Each coin your invention gets is worth 100 points.' }, cena: <Cena6 /> },
  { frase: <>Ganha quem tiver mais pontos!</>, voz: 'Ganha quem tiver mais pontos! A invenção mais financiada leva o carimbo de patenteada.', en: { frase: <>Most points wins!</>, voz: 'Whoever has the most points wins! The most funded invention gets the patented stamp.' }, cena: <Cena7 /> },
];

export function TutorialIdeias(p: PropsTutorial) {
  return <Tutorial cenario="tim" passos={PASSOS} {...p} />;
}
