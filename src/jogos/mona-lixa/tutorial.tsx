import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { Pincel } from './info';
import './tutorial.css';

/* a história segue a artista laranja; os outros têm outras cores */
const LJ = '#e8762b';
const AM = '#e0a100';
const VD = '#1d9e75';
const RX = '#7f77dd';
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
  return <span class="tml-ic">{children}</span>;
}

/** celular desenhado com algo no ecrã */
function Cel({ children }: { children: ComponentChildren }) {
  return (
    <div class="tml-cel">
      <div class="tml-cel-ecra">{children}</div>
    </div>
  );
}

/** a pessoa muda de cara a meio da cena (uma vez, em `t` segundos) */
function Troca({ cor, antes, depois, tam, t = 3 }: { cor: string; antes: Rosto; depois: Rosto; tam: number; t?: number }) {
  return (
    <div class="tml-troca" style={{ '--t': t + 's' }}>
      <div class="tml-antes">
        <Jogador cor={cor} rosto={antes} tam={tam} />
      </div>
      <div class="tml-depois">
        <Jogador cor={cor} rosto={depois} tam={tam} />
      </div>
    </div>
  );
}

/** a obra: gato de chapéu; com `desenha` os traços fazem-se um a um (uma vez) */
function Gato({ desenha }: { desenha?: boolean }) {
  const tracos: [string, string][] = [
    ['M30 92 Q22 58 50 52 Q78 58 70 92', '#e8762b'],
    ['M34 50 L30 24 L44 36 Q50 34 56 36 L70 24 L66 50 Q50 64 34 50 Z', '#e8762b'],
    ['M42 44 h1 M58 44 h1 M46 52 q4 4 8 0', '#111'],
    ['M24 28 H76 M36 28 V8 H64 V28', '#3366dd'],
  ];
  return (
    <svg class="tml-gato" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      {tracos.map(([d, c], k) => (
        <path key={k} d={d} stroke={c} pathLength={1} class={desenha ? 'tml-traco' : undefined} style={{ animationDelay: 0.5 + k * 0.7 + 's' }} />
      ))}
    </svg>
  );
}

/** tela do jogo: branca 4:3 com moldura dourada */
function Tela({ desenha }: { desenha?: boolean }) {
  return (
    <div class="tml-tela">
      <Gato desenha={desenha} />
    </div>
  );
}

/** moldura dourada ornamentada da TV, com a obra */
function Moldura() {
  return (
    <div class="tml-moldura">
      <Tela />
    </div>
  );
}

/** lápis do chip "editar" do jogo */
const Lapis = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true" stroke="#2a1a10" stroke-width="7" stroke-linejoin="round" fill="none">
    <path d="M22 78 L30 56 L70 16 L84 30 L44 70 Z" fill="#ffd23f" />
    <path d="M22 78 L30 56 L44 70 Z" fill="#e0a26a" />
  </svg>
);

/** visto da placa escolhida */
const Visto = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="42" fill="#3aa35a" stroke="#000" stroke-width="7" />
    <path d="M30 52 l14 14 l26 -28" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);

/** placa de latão com letra desenhada (como no jogo) */
function Placa({ texto, class: c = '', children }: { texto?: string; class?: string; children?: ComponentChildren }) {
  return (
    <div class={'tml-placa ' + c}>
      {texto && <b class="tml-letra">{texto}</b>}
      {children}
    </div>
  );
}

/** pessoa num círculo de papel (dono da placa revelada) */
function Medalha({ cor }: { cor: string }) {
  return (
    <span class="tml-medalha">
      <Pessoa cor={cor} tam={100} />
    </span>
  );
}

/** placa revelada: dono à esquerda, verde = verdadeira, vermelha = falsa, pontos no canto, quem escolheu por baixo da linha */
function Revelada({ texto, dono, certa, votos, pontos, atraso = 0 }: { texto: string; dono: string; certa?: boolean; votos: { cor: string; rosto: Rosto }[]; pontos?: string; atraso?: number }) {
  return (
    <div class={'tml-placa tml-rev ' + (certa ? 'certa' : 'falsa')}>
      <div class="tml-rev-cima">
        <Medalha cor={dono} />
        <b class="tml-letra">{texto}</b>
      </div>
      {pontos && (
        <b class="tml-pontos tml-surge" style={{ animationDelay: atraso + 's' }}>
          {pontos}
        </b>
      )}
      <div class="tml-votos">
        {votos.map((v, k) => (
          <span key={k} class="tml-cai" style={{ animationDelay: 0.4 + k * 0.3 + 's' }}>
            <Pessoa cor={v.cor} rosto={v.rosto} tam={100} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* 1. a laranja, em segredo: o celular mostra o título e o desenho faz-se na tela */
function Cena1() {
  return (
    <div class="tml-lado">
      <Jogador cor={LJ} rosto="silencio" tam={useLado(useDeitado() ? 0.42 : 0.3)} />
      <Cel>
        <div class="tml-placa tml-tit">
          <span>{tx('Desenhe:', 'Draw:')}</span>
          <b class="tml-letra">{tx('Gato de chapéu', 'Cat in a hat')}</b>
          <span class="tml-chip">
            <Lapis />
          </span>
        </div>
        <Tela desenha />
        <span class="tml-botao">{tx('Enviar', 'Send')}</span>
      </Cel>
    </div>
  );
}

/* 2. a obra na TV (parede bordô); os outros escrevem uma placa falsa; a laranja calada à parte */
function Cena2() {
  const tam = useLado(useDeitado() ? 0.24 : 0.2);
  return (
    <div class="tml-c2">
      <div class="tml-tv">
        <div class="tml-tv-ecra">
          <Moldura />
        </div>
      </div>
      <div class="tml-grupo">
        {[AM, VD, RX].map((c, k) => (
          <div key={c} class="tml-escreve">
            <Placa class="peq">
              <i class="tml-rabisco" style={{ animationDelay: 0.8 + k * 0.5 + 's' }} />
            </Placa>
            <Jogador cor={c} rosto="pensa" tam={tam} />
          </div>
        ))}
        <div class="tml-aparte">
          <Jogador cor={LJ} rosto="silencio" tam={tam} />
        </div>
      </div>
    </div>
  );
}

/* 3. como no jogo: "Qual é o título verdadeiro?" + placas em 2 colunas; a sua em cinza; o visto vai para uma */
function Cena3() {
  const placas = [tx('Rei gato', 'King cat'), tx('Gato de chapéu', 'Cat in a hat'), tx('Gato pirata', 'Pirate cat'), tx('Bigode chique', 'Fancy whiskers')];
  return (
    <div class="tml-lado">
      <Troca cor={AM} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.4 : 0.28)} t={2} />
      <Cel>
        <b class="tml-pergunta">{tx('Qual é o título verdadeiro?', 'Which is the real title?')}</b>
        <div class="tml-placas">
          {placas.map((x, k) => (
            <Placa key={x} texto={x} class={k === 2 ? 'minha' : k === 1 ? 'tml-escolhe' : ''}>
              {k === 2 && <small>(sua)</small>}
              {k === 1 && (
                <span class="tml-visto">
                  <Visto />
                </span>
              )}
            </Placa>
          ))}
        </div>
      </Cel>
    </div>
  );
}

/* 4. a verdadeira (verde): quem a escolheu ganha +1000 */
function Cena4() {
  const tam = useLado(useDeitado() ? 0.32 : 0.26);
  return (
    <div class="tml-col">
      <Revelada texto={tx('Gato de chapéu', 'Cat in a hat')} dono={LJ} certa votos={[{ cor: AM, rosto: 'contente' }, { cor: VD, rosto: 'contente' }]} />
      <div class="tml-grupo">
        {[AM, VD].map((c, k) => (
          <div key={c} class="tml-ganho">
            <b class="tml-pontos tml-surge" style={{ animationDelay: 1.2 + k * 0.4 + 's' }}>
              +1000
            </b>
            <Jogador cor={c} rosto="contente" tam={tam} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 5. uma falsa (vermelha) da roxa enganou 2: +500 por cada um */
function Cena5() {
  return (
    <div class="tml-lado">
      <Revelada texto={tx('Gato pirata', 'Pirate cat')} dono={RX} votos={[{ cor: AZ, rosto: 'preocupado' }, { cor: AM, rosto: 'preocupado' }]} />
      <div class="tml-ganho">
        <div class="tml-mais">
          <b class="tml-pontos tml-surge" style={{ animationDelay: '0.8s' }}>
            +500
          </b>
          <b class="tml-pontos tml-surge" style={{ animationDelay: '1.2s' }}>
            +500
          </b>
        </div>
        <Jogador cor={RX} rosto="contente" tam={useLado(useDeitado() ? 0.36 : 0.28)} />
      </div>
    </div>
  );
}

/* 6. a artista: 2 acertaram no seu desenho = +1000 por cada um */
function Cena6() {
  return (
    <div class="tml-lado">
      <div class="tml-ganho">
        <div class="tml-mais">
          <b class="tml-pontos tml-surge" style={{ animationDelay: '1s' }}>
            +1000
          </b>
          <b class="tml-pontos tml-surge" style={{ animationDelay: '1.4s' }}>
            +1000
          </b>
        </div>
        <Jogador cor={LJ} rosto="contente" tam={useLado(useDeitado() ? 0.36 : 0.28)} />
      </div>
      <Revelada texto={tx('Gato de chapéu', 'Cat in a hat')} dono={LJ} certa votos={[{ cor: AM, rosto: 'contente' }, { cor: VD, rosto: 'contente' }]} />
    </div>
  );
}

const CONFETES = ['#ffe066', LJ, VD, AM, '#fff', RX, '#ffe066', LJ, VD, AM, '#fff', RX, '#ffe066', LJ];

/* 7. a laranja ganha (troféu + confetes, uma vez) */
function Cena7() {
  return (
    <div class="tml-ganha">
      <div class="tml-confetes" aria-hidden="true">
        {CONFETES.map((c, k) => (
          <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
        ))}
      </div>
      <span class="tml-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tml-pula">
        <Jogador cor={LJ} rosto="contente" tam={useLado(useDeitado() ? 0.45 : 0.36)} />
      </div>
    </div>
  );
}

/** o nº de passos tem de bater com PASSOS_TUTORIAL.mona (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Desenhe em segredo o título que saiu!</>, voz: 'Desenhe em segredo o título que saiu! Pode trocar o título antes de desenhar.', en: { frase: <>Secretly draw the title you got!</>, voz: 'Secretly draw the title you got! You can swap the title before drawing.' }, cena: <Cena1 /> },
  { frase: <>Os outros inventam um título falso.</>, voz: 'O desenho aparece na TV. Os outros inventam um título falso, que pareça verdadeiro.', en: { frase: <>The others make up a fake title.</>, voz: 'The drawing shows up on the TV. The others make up a fake title that sounds real.' }, cena: <Cena2 /> },
  { frase: <>Escolha a placa verdadeira!</>, voz: 'Escolha a placa com o título verdadeiro! A sua não dá. A artista não escolhe. O jogo junta uma placa falsa.', en: { frase: <>Pick the real plaque!</>, voz: 'Pick the plaque with the real title! Not your own. The artist doesn\'t pick. The game adds a fake plaque.' }, cena: <Cena3 /> },
  { frase: <>Acertou? +1000!</>, voz: 'Acertou o título verdadeiro? Ganha 1000 pontos!', en: { frase: <>Got it right? +1000!</>, voz: 'Picked the real title? You get 1000 points!' }, cena: <Cena4 /> },
  { frase: <>Enganou alguém? +500 cada!</>, voz: 'Alguém escolheu o seu título falso? Ganha 500 pontos por cada pessoa que enganou!', en: { frase: <>Fooled someone? +500 each!</>, voz: 'Someone picked your fake title? You get 500 points for each person you fooled!' }, cena: <Cena5 /> },
  {
    frase: (
      <>
        <Ic>
          <Pincel />
        </Ic>{' '}
        Artista: +1000 por acerto!
      </>
    ),
    voz: 'A artista ganha 1000 pontos por cada pessoa que acertou no título do seu desenho.',
    en: { frase: <><Ic><Pincel /></Ic>{' '}Artist: +1000 per right guess!</>, voz: 'The artist gets 1000 points for each person who guessed the title of their drawing.' }, cena: <Cena6 />,
  },
  { frase: <>Ganha quem tiver mais pontos!</>, voz: 'Cada um desenha uma vez por rodada. Ganha quem tiver mais pontos!', en: { frase: <>Most points wins!</>, voz: 'Everyone draws once per round. Whoever has the most points wins!' }, cena: <Cena7 /> },
];

export function TutorialMona(p: PropsTutorial) {
  return <Tutorial cenario="tml" passos={PASSOS} {...p} />;
}
