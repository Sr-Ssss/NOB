import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../Tutorial';
import { SvgCoroa, SvgRobo } from '../../ui/iconesMenu';
import { IconeJogo } from '../../ui/IconeJogo';
import './tutorial.css';

/* tutorial da app (ecrã "Como jogar"): criar a party, entrar, robôs, Pronto, escolher jogo, pôr na TV. Prefixo `tap-`.
   A história segue o líder (roxo, cor da app, com a coroa do lobby); os outros têm outras cores. */
const RX = '#7f77dd';
const AM = '#e0a100';
const VD = '#1d9e75';
const CR = '#f0795a';
const CODIGO = 'GATOS';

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

/** desenho na frase (segue o tamanho do texto) */
function Ic({ children }: { children: ComponentChildren }) {
  return <span class="tap-ic">{children}</span>;
}

/** botão da app desenhado (na frase e nos ecrãs) */
function Bt({ children, cls, atraso }: { children: ComponentChildren; cls?: string; atraso?: number }) {
  return (
    <span class={'tap-bt' + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      {children}
    </span>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children, cls }: { children: ComponentChildren; cls?: string }) {
  return (
    <div class={'tap-cel' + (cls ? ' ' + cls : '')}>
      <div class="tap-cel-ecra">{children}</div>
    </div>
  );
}

/** TV desenhada */
function Tv({ children }: { children: ComponentChildren }) {
  return (
    <div class="tap-tv">
      <div class="tap-tv-ecra">{children}</div>
      <div class="tap-tv-pe" />
    </div>
  );
}

/** QR desenhado (padrão fixo, não é um QR verdadeiro) */
function Qr() {
  // pontos: fora dos 3 cantos, um padrão fixo que parece aleatório
  const pontos: [number, number][] = [];
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const canto = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!canto && (x * 7 + y * 13 + x * y) % 5 < 2) pontos.push([x, y]);
    }
  return (
    <svg class="tap-qr" viewBox="-1 -1 23 23" aria-hidden="true">
      <rect x="-1" y="-1" width="23" height="23" rx="1.5" fill="#fff" stroke="#000" stroke-width="0.8" />
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
        <g key={x + '-' + y}>
          <rect x={x + 0.5} y={y + 0.5} width="6" height="6" fill="none" stroke="#1b1747" stroke-width="1.2" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#1b1747" />
        </g>
      ))}
      {pontos.map(([x, y]) => (
        <rect key={x + ':' + y} x={x} y={y} width="1" height="1" fill="#1b1747" />
      ))}
    </svg>
  );
}

/** código da party em letras grandes; `escreve` = as letras aparecem uma a uma */
function Codigo({ escreve, atraso = 0.6 }: { escreve?: boolean; atraso?: number }) {
  return (
    <span class="tap-codigo">
      {[...CODIGO].map((l, k) => (
        <b key={k} class={escreve ? 'tap-letra' : ''} style={escreve ? { animationDelay: atraso + k * 0.4 + 's' } : undefined}>
          {l}
        </b>
      ))}
    </span>
  );
}

/** visto verde de quem está pronto */
function Visto() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#3ec46d" stroke="#000" stroke-width="2" />
      <path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

/** pessoa com algo por cima da cabeça (coroa, visto) */
function ComMarca({ cor, rosto, tam, marca, atraso }: { cor: string; rosto?: 'normal' | 'contente' | 'pensa'; tam: number; marca?: ComponentChildren; atraso?: number }) {
  return (
    <div class="tap-pessoa">
      {marca && (
        <span class="tap-marca" style={{ width: tam * 0.42 + 'px', height: tam * 0.42 + 'px', animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
          {marca}
        </span>
      )}
      <Jogador cor={cor} rosto={rosto} tam={tam} />
    </div>
  );
}

/* 1. cada um com o seu celular */
function Cena1() {
  const tam = useLado(useDeitado() ? 0.3 : 0.24);
  return (
    <div class="tap-fila">
      {[RX, AM, VD].map((c, k) => (
        <div key={c} class="tap-com-cel tap-entra" style={{ animationDelay: k * 0.3 + 's' }}>
          <Jogador cor={c} rosto="contente" tam={tam} />
          <Cel cls="mini">
            <i class="tap-brilho" style={{ background: c }} />
          </Cel>
        </div>
      ))}
    </div>
  );
}

/* 2. a TV abre a NOB e toca em "Tenho TV": aparecem o código e o QR */
function Cena2() {
  return (
    <div class="tap-c2">
      <Tv>
        <div class="tap-fases" style={{ '--t': '2.6s' }}>
          <div class="tap-antes tap-botoes">
            <Bt cls="tap-carrega">{tx('Tenho TV', 'I have a TV')}</Bt>
            <Bt cls="apagado">{tx('Sem TV', 'No TV')}</Bt>
          </div>
          <div class="tap-depois tap-sala">
            <Codigo />
            <Qr />
          </div>
        </div>
      </Tv>
    </div>
  );
}

/* 3. sem TV: o líder toca em "Sem TV" no celular e ganha a coroa */
function Cena3() {
  const tam = useLado(useDeitado() ? 0.36 : 0.26);
  return (
    <div class="tap-lado">
      <ComMarca cor={RX} rosto="contente" tam={tam} marca={<SvgCoroa />} atraso={2.6} />
      <Cel>
        <div class="tap-botoes">
          <Bt cls="apagado">{tx('Tenho TV', 'I have a TV')}</Bt>
          <Bt cls="tap-carrega">{tx('Sem TV', 'No TV')}</Bt>
        </div>
      </Cel>
    </div>
  );
}

/* 4. os outros escrevem o código (letra a letra) ou leem o QR */
function Cena4() {
  const tam = useLado(useDeitado() ? 0.3 : 0.22);
  return (
    <div class="tap-c4">
      <div class="tap-lado">
        <Cel>
          <div class="tap-campo">
            <Codigo escreve />
          </div>
          <Bt cls="tap-carrega2">{tx('Entrar', 'Join')}</Bt>
        </Cel>
        <span class="tap-ou">{tx('ou', 'or')}</span>
        <Qr />
      </div>
      <div class="tap-fila">
        {[AM, VD, CR].map((c, k) => (
          <div key={c} class="tap-entra" style={{ animationDelay: 2.8 + k * 0.35 + 's' }}>
            <Jogador cor={c} rosto="contente" tam={tam} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 5. falta gente: o líder toca no robô tracejado e ele entra */
function Cena5() {
  const tam = useLado(useDeitado() ? 0.32 : 0.22);
  return (
    <div class="tap-fila">
      <ComMarca cor={RX} tam={tam} marca={<SvgCoroa />} />
      <Jogador cor={AM} tam={tam} />
      <div class="tap-robo" style={{ width: tam + 'px', height: tam + 'px' }}>
        <span class="tap-robo-off">
          <SvgRobo ligado={false} />
        </span>
        <span class="tap-robo-on">
          <SvgRobo ligado />
        </span>
      </div>
    </div>
  );
}

/* 6. todos tocam em "Pronto": o visto aparece em cada um */
function Cena6() {
  const tam = useLado(useDeitado() ? 0.3 : 0.22);
  return (
    <div class="tap-c4">
      <div class="tap-fila">
        {[RX, AM, VD].map((c, k) => (
          <ComMarca key={c} cor={c} rosto="contente" tam={tam} marca={<Visto />} atraso={0.8 + k * 0.9} />
        ))}
      </div>
      <Bt cls="tap-pronto">{tx('Pronto', 'Ready')}</Bt>
    </div>
  );
}

/* 7. o líder escolhe o jogo no celular: um ícone acende */
function Cena7() {
  const tam = useLado(useDeitado() ? 0.36 : 0.26);
  return (
    <div class="tap-lado">
      <ComMarca cor={RX} rosto="pensa" tam={tam} marca={<SvgCoroa />} />
      <Cel>
        <div class="tap-grelha">
          {['5050', 'pensa', 'sevira', 'mona', 'ideias', 'wifi'].map((id, k) => (
            <span key={id} class={k === 2 ? 'tap-escolhido' : ''}>
              <IconeJogo id={id} />
            </span>
          ))}
        </div>
      </Cel>
    </div>
  );
}

/* 8. no lobby, o líder toca na coroa (15/12): "Passar a coroa" ou "Tornar TV" */
function Cena8() {
  return (
    <div class="tap-lado">
      <Cel>
        <span class="tap-coroa-bt tap-tocado">
          <SvgCoroa />
        </span>
        <div class="tap-lobby">
          {[RX, AM, VD, CR].map((c, k) => (
            <span key={c} class="tap-bola" style={{ background: c }}>
              {k === 0 && (
                <i class="tap-bola-coroa">
                  <SvgCoroa />
                </i>
              )}
            </span>
          ))}
        </div>
        <Bt cls="tap-menu tap-menu-sec">{tx('Passar a coroa', 'Pass the crown')}</Bt>
        <Bt cls="tap-menu">{tx('Tornar TV', 'Make TV')}</Bt>
      </Cel>
    </div>
  );
}

/* 9. o tablet do verde vira a TV: mostra o jogo para todos e ele fica de fora, contente */
function Cena9() {
  const tam = useLado(useDeitado() ? 0.3 : 0.22);
  return (
    <div class="tap-c4">
      <div class="tap-fases tap-vira" style={{ '--t': '1.6s' }}>
        <div class="tap-antes">
          <Cel>
            <span class="tap-bola grande" style={{ background: VD }} />
          </Cel>
        </div>
        <div class="tap-depois">
          <Tv>
            <div class="tap-placar">
              {[RX, AM, CR].map((c, k) => (
                <i key={c} style={{ background: c, height: 80 - k * 22 + '%' }} />
              ))}
            </div>
          </Tv>
        </div>
      </div>
      <div class="tap-fila">
        {[RX, AM, CR].map((c) => (
          <Jogador key={c} cor={c} rosto="contente" tam={tam} />
        ))}
      </div>
    </div>
  );
}

/** passos: frase curta + cena; o detalhe vai na `voz` */
const PASSOS: Passo[] = [
  { frase: <>Cada um joga no seu celular!</>, voz: 'Cada pessoa joga no seu celular. A TV é opcional.', en: { frase: <>Everyone plays on their phone!</>, voz: 'Everyone plays on their own phone. A TV is optional.' }, cena: <Cena1 /> },
  { frase: <>Tem TV? Abra nela: <Bt>Tenho TV</Bt></>, voz: 'Tem TV ou computador? Abra a NOB nela e toque em Tenho TV.', en: { frase: <>Got a TV? Open it there: <Bt>I have a TV</Bt></>, voz: 'Got a TV or a computer? Open NOB on it and tap I have a TV.' }, cena: <Cena2 /> },
  { frase: <>Sem TV? No celular: <Bt>Sem TV</Bt></>, voz: 'Sem TV? Toque em Sem TV no celular. Quem cria a party é o líder.', en: { frase: <>No TV? On a phone: <Bt>No TV</Bt></>, voz: 'No TV? Tap No TV on a phone. Whoever creates the party is the leader.' }, cena: <Cena3 /> },
  { frase: <>Entre com o código ou o QR!</>, voz: 'Os outros escrevem o código de 5 letras, ou apontam a câmera para o QR.', en: { frase: <>Join with the code or the QR!</>, voz: 'The others type the 5-letter code, or point the camera at the QR.' }, cena: <Cena4 /> },
  { frase: <>Falta gente? Chame um <Ic><SvgRobo ligado /></Ic></>, voz: 'Falta gente? O líder toca no robô tracejado, no fim da fila.', en: { frase: <>Not enough people? Add a <Ic><SvgRobo ligado /></Ic></>, voz: 'Not enough people? The leader taps the dashed robot at the end of the row.' }, cena: <Cena5 /> },
  { frase: <>Todos tocam em <Bt>Pronto</Bt></>, voz: 'Todos tocam em Pronto.', en: { frase: <>Everyone taps <Bt>Ready</Bt></>, voz: 'Everyone taps Ready.' }, cena: <Cena6 /> },
  { frase: <>O <Ic><SvgCoroa /></Ic> líder escolhe o jogo!</>, voz: 'O líder escolhe um jogo, Aleatório ou Torneio.', en: { frase: <>The <Ic><SvgCoroa /></Ic> leader picks the game!</>, voz: 'The leader picks a game, Random or Tournament.' }, cena: <Cena7 /> },
  { frase: <>Quer uma TV? O líder toca na coroa: <Bt>Tornar TV</Bt></>, voz: 'Quer uma tela grande? O líder toca na coroa e escolhe Tornar TV.', en: { frase: <>Want a TV? The leader taps the crown: <Bt>Make TV</Bt></>, voz: 'Want a big screen? The leader taps the crown and picks Make TV.' }, cena: <Cena8 /> },
  { frase: <>Essa tela vira a TV!</>, voz: 'Essa tela mostra o jogo para todos, e essa pessoa sai do jogo.', en: { frase: <>That screen becomes the TV!</>, voz: 'That screen shows the game to everyone, and that person leaves the game.' }, cena: <Cena9 /> },
];

export function TutorialApp(p: PropsTutorial) {
  return <Tutorial cenario="tap" passos={PASSOS} {...p} />;
}
