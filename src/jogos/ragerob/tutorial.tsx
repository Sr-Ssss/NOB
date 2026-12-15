import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, Pessoa, type Rosto } from '../../tutorial/icones';
import { ModuloMini, RoboSvg } from './desenho';
import { nomeRobo } from './comuns';
import { Icone, Medalha } from './icones';
import { POS_ENCAIXES, type Modulo, type Robo } from './pecas';
import { R } from './fisica';
import './tutorial.css';

/* a história segue a pessoa laranja; os outros têm outras cores */
const LJ = '#e8762b';
const AZ = '#3e8ede';
const VD = '#1d9e75';
const AM = '#e0a100';

/* os robôs do exemplo (como os do jogo); a laranja aposta no Rino Mirtilo */
const vazio = (n: number) => Array.from({ length: n }, () => null as Modulo | null);
const GALO: Robo = { id: 'g', corpo: 'quadrado', loco: 'rodas', cabeca: 'galo', cor: 0, modulos: vazio(4) };
const RINO: Robo = { id: 'r', corpo: 'triangulo', loco: 'lagartas', cabeca: 'rino', cor: 3, modulos: vazio(3) };
const RINO_M: Robo = { ...RINO, modulos: [null, 'martelo', null] };
const OURICO: Robo = { id: 'o', corpo: 'bola', loco: 'rodas', cabeca: 'ourico', cor: 2, modulos: vazio(3) };
const BODE: Robo = { id: 'b', corpo: 'retangulo', loco: 'lagartas', cabeca: 'bode', cor: 5, modulos: vazio(4) };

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
  return <span class="trr-ic">{children}</span>;
}

/** celular desenhado; o ecrã tem o fundo do jogo (portão fechado; `luta` = chão de betão) */
function Cel({ luta, children }: { luta?: boolean; children: ComponentChildren }) {
  return (
    <div class="trr-cel">
      <div class={'trr-cel-ecra' + (luta ? ' luta' : '')}>{children}</div>
    </div>
  );
}

/** algo muda a meio da cena (uma vez, aos `t` segundos) */
function Muda({ t, antes, depois, class: c = '' }: { t: number; antes: ComponentChildren; depois: ComponentChildren; class?: string }) {
  return (
    <div class={'trr-muda ' + c} style={{ '--t': t + 's' }}>
      <div class="trr-antes">{antes}</div>
      <div class="trr-depois">{depois}</div>
    </div>
  );
}

/** a pessoa muda de cara a meio da cena */
function Troca({ cor, antes, depois, tam, t }: { cor: string; antes: Rosto; depois: Rosto; tam: number; t: number }) {
  return <Muda t={t} class="trr-troca" antes={<Jogador cor={cor} rosto={antes} tam={tam} />} depois={<Jogador cor={cor} rosto={depois} tam={tam} />} />;
}

/** cara de quem lidera/apostou (no jogo é o avatar; aqui a pessoa da cor) */
function Cara({ cor, rosto = 'normal' }: { cor: string; rosto?: Rosto }) {
  return (
    <span class="trr-cara">
      <Pessoa cor={cor} tam={100} rosto={rosto} />
    </span>
  );
}

/** o robô do jogo sozinho (como RoboCartao), tamanho pelo CSS */
function Rb({ robo, seta, class: c = '' }: { robo: Robo; seta?: boolean; class?: string }) {
  return (
    <svg class={'trr-rb ' + c} viewBox="-75 -90 150 160" aria-hidden="true">
      <RoboSvg robo={robo} seta={seta} />
    </svg>
  );
}

/** moeda do jogo com o valor */
function Din({ n }: { n: number | string }) {
  return (
    <span class="trr-din">
      <Icone nome="moeda" /> {n}
    </span>
  );
}

/** ringue de aço visto de cima (chão xadrez escuro, faixa amarela tracejada, parede de vidro) */
function Ringue({ children, class: c = '' }: { children: ComponentChildren; class?: string }) {
  return (
    <div class={'trr-ringue ' + c}>
      <svg viewBox="0 0 400 250" aria-hidden="true">
        <defs>
          <radialGradient id="trr-luz">
            <stop offset="0" stop-color="#fff6d8" stop-opacity="0.45" />
            <stop offset="1" stop-color="#fff6d8" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect x="14" y="12" width="372" height="226" rx="6" fill="none" stroke="#f2c230" stroke-width="5" stroke-dasharray="16 16" />
        {children}
      </svg>
    </div>
  );
}

/** robô no ringue; `anda` = classe da animação (o "para a frente" é −y) */
function NoChao({ robo, x, y, rot, anda, esc = 0.8 }: { robo: Robo; x: number; y: number; rot: number; anda?: string; esc?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${esc})`}>
      <g class={anda}>
        <circle r={62} fill="url(#trr-luz)" />
        <RoboSvg robo={robo} />
      </g>
    </g>
  );
}

/* 1. no ringue: o Rino investe contra o Galo (faísca, o Galo recua, uma vez); o Ouriço gira */
function Cena1() {
  return (
    <Ringue class="trr-c1">
      <NoChao robo={OURICO} x={250} y={196} rot={-40} anda="trr-gira" esc={1} />
      <NoChao robo={GALO} x={300} y={88} rot={-90} anda="trr-recua" esc={1} />
      <NoChao robo={RINO} x={70} y={88} rot={90} anda="trr-investe" esc={1} />
      <g transform="translate(222 58)">
        <g class="trr-faisca">
          <Icone nome="pum" tam={60} />
        </g>
      </g>
    </Ringue>
  );
}

/* 2. leilão como no jogo: placa de metal com os módulos, a cara de quem lidera e o botão; a laranja cobre o martelo; o martelo bate */
type Lote = { m: Modulo; nome: string; antes: [string, number] | null; depois: [string, number] };
/** o lança-chamas já tem dono (verde) e não muda */
const CHAMAS: [string, number] = [VD, 250];
const LOTES: Lote[] = [
  { m: 'martelo', nome: 'Martelo', antes: [AZ, 200], depois: [LJ, 250] },
  { m: 'escudo', nome: 'Escudo', antes: null, depois: [AM, 100] },
  { m: 'chamas', nome: 'Lança-chamas', antes: CHAMAS, depois: CHAMAS },
];
const T_LANCE = 1.6;
const T_MARTELO = 3.8;
function Cena2() {
  const lance = (x: [string, number] | null, m: Modulo) =>
    x ? (
      <span class="trr-lance">
        <Cara cor={x[0]} />
        <Din n={x[1]} />
      </span>
    ) : (
      <span class="trr-lance">{m === 'escudo' ? <Din n={100} /> : null}</span>
    );
  return (
    <div class="trr-lado">
      <Troca cor={LJ} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.36 : 0.26)} t={T_LANCE} />
      <Cel>
        <b class="trr-h2">{tx('Hora do leilão!', 'Auction time!')}</b>
        <p class="trr-livre">
          Livre para lances: <Muda t={T_LANCE} class="trr-inline" antes={<Din n={500} />} depois={<Din n={250} />} />
        </p>
        <div class="trr-mesa">
          {LOTES.map((l, k) => (
            <div key={l.m} class="trr-lote">
              <ModuloMini m={l.m} tam={60} />
              <b class="trr-lote-nome">{l.nome}</b>
              {l.antes === l.depois ? lance(l.depois, l.m) : <Muda t={k === 0 ? T_LANCE : 2.6} antes={lance(l.antes, l.m)} depois={lance(l.depois, l.m)} />}
              <Muda
                t={T_MARTELO}
                antes={
                  k === 0 ? (
                    <Muda
                      t={T_LANCE}
                      antes={
                        <span class="trr-btn-lance trr-toca">
                          +50<small><Din n={250} /></small>
                        </span>
                      }
                      depois={
                        <span class="trr-btn-lance meu">
                          <Icone nome="certo" />
                        </span>
                      }
                    />
                  ) : k === 1 ? (
                    <span class="trr-btn-lance">
                      <Icone nome="raquete" />
                      <small><Din n={100} /></small>
                    </span>
                  ) : (
                    <span class="trr-btn-lance">
                      +50<small><Din n={300} /></small>
                    </span>
                  )
                }
                depois={
                  <span class="trr-vendido">
                    <Icone nome="martelo" /> Vendido!
                  </span>
                }
              />
            </div>
          ))}
        </div>
      </Cel>
    </div>
  );
}

/* 3. apostas como no jogo: cartas de metal com os robôs do combate e a cara de quem apostou; a laranja toca no Rino */
const APOSTA: { robo: Robo; cara?: string }[] = [{ robo: GALO, cara: AZ }, { robo: RINO }, { robo: OURICO, cara: VD }, { robo: BODE }];
const T_APOSTA = 1.6;
function Cena3() {
  return (
    <div class="trr-lado">
      <Troca cor={LJ} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.36 : 0.24)} t={T_APOSTA} />
      <Cel>
        <b class="trr-h2">{tx('Façam suas apostas!', 'Place your bets!')}</b>
        <div class="trr-robos">
          {APOSTA.map(({ robo, cara }) => {
            const minha = robo === RINO;
            return (
              <div key={robo.id} class={'trr-carta trr-pisca' + (minha ? ' trr-escolhe' : '')}>
                <Rb robo={robo} />
                <span class="trr-carta-nome">
                  {minha && (
                    <span class="trr-certo">
                      <Icone nome="certo" />
                    </span>
                  )}
                  {nomeRobo(robo)}
                </span>
                <span class="trr-apost">
                  {cara && <Cara cor={cara} />}
                  {minha && (
                    <span class="trr-surge-t">
                      <Cara cor={LJ} rosto="contente" />
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
        <div class="trr-premios">
          {[250, 150, 100, 50].map((n, i) => (
            <span key={i}>
              <Medalha lugar={i} /> <b>{n}</b>
            </span>
          ))}
        </div>
      </Cel>
    </div>
  );
}

/* 4. instalar como no jogo: o Rino na planta azul; o martelo sobe do inventário para o encaixe a piscar */
const T_INSTALA = 1.8;
function Cena4() {
  const [ex, ey] = POS_ENCAIXES.triangulo[1];
  return (
    <div class="trr-lado">
      <Troca cor={LJ} antes="pensa" depois="contente" tam={useLado(useDeitado() ? 0.36 : 0.26)} t={T_INSTALA + 0.6} />
      <Cel>
        <b class="trr-nome">{nomeRobo(RINO)}</b>
        <div class="trr-planta">
          <svg class="trr-rb" viewBox="-75 -90 150 160" aria-hidden="true">
            <RoboSvg robo={RINO} seta />
            <g class="trr-encaixa">
              <RoboSvg robo={RINO_M} seta />
            </g>
            <circle class="trr-encaixe" cx={ex * R} cy={ey * R} r={15} fill="none" />
          </svg>
        </div>
        <div class="trr-inv">
          <span class="trr-carta on trr-sobe">
            <ModuloMini m="martelo" tam={64} />
          </span>
        </div>
        <span class="trr-btn-grande trr-carrega" style={{ animationDelay: T_INSTALA + 1.2 + 's' }}>
          Pronto
        </span>
      </Cel>
    </div>
  );
}

/* 5. no combate: "Controlar 15 s · 100"; depois o comando (frente/trás à esquerda, girar à direita) e o Rino anda e gira (uma vez) */
const T_PAGA = 1.2;
function Cena5() {
  const seta = (rot: number, cls = '') => (
    <span class={'trr-btn-metal ' + cls}>
      <Icone nome="seta" rodar={rot} />
    </span>
  );
  return (
    <div class="trr-lado trr-c5">
      <Jogador cor={LJ} rosto="contente" tam={useLado(useDeitado() ? 0.32 : 0.22)} />
      <Cel luta>
        <div class="trr-topo">
          <b>{nomeRobo(RINO)}</b>
          <span class="trr-vida">
            <i />
          </span>
          <Muda t={T_PAGA} class="trr-inline" antes={<span>72 s</span>} depois={<span>{tx('Você conduz · 15 s', 'You drive · 15 s')}</span>} />
        </div>
        <Ringue class="trr-mini">
          <NoChao robo={GALO} x={300} y={80} rot={-120} esc={1} />
          <NoChao robo={RINO_M} x={130} y={170} rot={20} anda="trr-conduz" esc={1} />
        </Ringue>
        <Muda
          t={T_PAGA}
          class="trr-estica"
          antes={
            <span class="trr-btn-grande trr-controlar trr-carrega" style={{ animationDelay: '0.5s' }}>
              <Icone nome="comando" />
              <span>
                <Icone nome="relogio" /> 15 s
              </span>
              <Din n={100} />
            </span>
          }
          depois={
            <div class="trr-comando">
              <div class="trr-esq">
                {seta(0, 'trr-aperta f')}
                {seta(180)}
              </div>
              <div class="trr-dir">
                {seta(-90)}
                {seta(90, 'trr-aperta r')}
              </div>
            </div>
          }
        />
      </Cel>
    </div>
  );
}

/* 6. o lugar do robô dá moedas a quem apostou nele: pódio de chapa; o Rino ganha e a laranja recebe 250 */
const PODIO: { robo: Robo; n: number }[] = [
  { robo: RINO_M, n: 250 },
  { robo: OURICO, n: 150 },
  { robo: GALO, n: 100 },
  { robo: BODE, n: 50 },
];
function Cena6() {
  return (
    <div class="trr-c6">
      <div class="trr-recebe">
        <span class="trr-mais">
          +<Din n={250} />
        </span>
        <Troca cor={LJ} antes="normal" depois="contente" tam={useLado(useDeitado() ? 0.3 : 0.24)} t={2.2} />
      </div>
      <div class="trr-podio">
        {PODIO.map((p, i) => (
          <div key={p.robo.id} class={'trr-degrau d' + i}>
            <Rb robo={p.robo} />
            <div class="trr-bloco" style={{ animationDelay: 0.3 + i * 0.25 + 's' }}>
              <Medalha lugar={i} tam="1em" />
              <b class="trr-valor" style={{ animationDelay: 0.9 + i * 0.3 + 's' }}>
                <Din n={p.n} />
              </b>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const CONFETES = ['#f2c230', LJ, AZ, VD, '#fff', '#e0412b', '#f2c230', LJ, AZ, VD, '#fff', '#e0412b', '#f2c230', LJ];

/* 7. a laranja ganha: troféu, pilha de moedas e confetes (uma vez) */
function Cena7() {
  return (
    <div class="trr-vitoria">
      <div class="trr-confetes" aria-hidden="true">
        {CONFETES.map((c, k) => (
          <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
        ))}
      </div>
      <span class="trr-trofeu">
        <IcoTrofeu />
      </span>
      <div class="trr-pula">
        <Jogador cor={LJ} rosto="contente" tam={useLado(0.4)} />
      </div>
      <div class="trr-pilha">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <span key={k} class="trr-moeda" style={{ animationDelay: 0.3 + k * 0.2 + 's' }}>
            <Icone nome="moeda" />
          </span>
        ))}
      </div>
    </div>
  );
}

const M = (
  <Ic>
    <Icone nome="moeda" />
  </Ic>
);

/** o nº de passos tem de bater com PASSOS_TUTORIAL.ragerob (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Os robôs lutam sozinhos!</>, voz: 'Os robôs lutam sozinhos! Cada robô tem um corpo, rodas e uma cabeça que diz como luta. Todos começam com 500 moedas.', en: { frase: <>The robots fight on their own!</>, voz: 'The robots fight on their own! Each robot has a body, wheels and a head that says how it fights. Everyone starts with 500 coins.' }, cena: <Cena1 /> },
  { frase: <>Leilão: dê lances nos módulos!</>, voz: 'Leilão: dê lances nos módulos! Ganha quem der mais quando o martelo bater. O módulo fica com você.', en: { frase: <>Auction: bid on the modules!</>, voz: 'Auction: bid on the modules! The highest bid when the hammer falls wins. The module is yours.' }, cena: <Cena2 /> },
  { frase: <>Aposte num robô!</>, voz: 'Aposte num robô! Não custa nada. Dá para mudar até o tempo acabar.', en: { frase: <>Bet on a robot!</>, voz: 'Bet on a robot! It\'s free. You can change it until time runs out.' }, cena: <Cena3 /> },
  { frase: <>Instale no seu robô!</>, voz: 'Instale os módulos no seu robô! Só no robô em que apostou.', en: { frase: <>Install it on your robot!</>, voz: 'Install the modules on your robot! Only on the robot you bet on.' }, cena: <Cena4 /> },
  { frase: <>Controle por <span class="trr-nw">15 s!</span></>, voz: 'Controle o seu robô por 15 segundos! Custa 100 moedas. A cabeça e os módulos atuam sozinhos.', en: { frase: <>Drive it for <span class="trr-nw">15 s!</span></>, voz: 'Drive your robot for 15 seconds! It costs 100 coins. The head and the modules work on their own.' }, cena: <Cena5 /> },
  { frase: <>Lugar do <span class="trr-nw">robô = {M}!</span></>, voz: 'O lugar do robô dá moedas a quem apostou nele: 250, 150, 100 e 50. Os 2 primeiros passam. Na final: 400 e 150.', en: { frase: <>Robot's place <span class="trr-nw">= {M}!</span></>, voz: 'The robot\'s place gives coins to whoever bet on it: 250, 150, 100 and 50. The top 2 go through. In the final: 400 and 150.' }, cena: <Cena6 /> },
  { frase: <>Ganha quem tiver mais {M}!</>, voz: 'Ganha quem tiver mais moedas! No modo Pilotos, cada um monta e conduz o seu robô e ganha por pontos.', en: { frase: <>Most {M} wins!</>, voz: 'Whoever has the most coins wins! In Pilots mode, each player builds and drives their own robot and wins by points.' }, cena: <Cena7 /> },
];

export function TutorialRagerob(p: PropsTutorial) {
  return <Tutorial cenario="trr" passos={PASSOS} {...p} />;
}
