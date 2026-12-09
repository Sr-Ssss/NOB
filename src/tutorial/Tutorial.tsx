import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useRef, useState } from 'preact/hooks';
import './tutorial.css';
import { IcoPausa, IcoSeta, Pessoa, type Rosto } from './icones';

/** tamanho do palco do tutorial (o telemóvel e a TV desenhados encolhem a partir dele) */
export const Tam = createContext({ w: 375, h: 812 });

/** um passo do tutorial: frase grande + cena desenhada; `voz` fica para mais tarde (texto lido ou áudio) */
export type Passo = { frase: ComponentChildren; voz?: string; cena: ComponentChildren };

/** controlo de fora (tutorial antes do jogo, sincronizado pela sala): passo atual, pausa, ms já passados do passo; `ir`/`pausar` só no líder */
export type Controlo = { i: number; pausa: boolean; passou: number; ir?: (k: number) => void; pausar?: (p: boolean) => void };
export type PropsTutorial = { aoAcabar?: () => void; ctl?: Controlo };

/** leitor padrão de tutoriais (todos os jogos): passa sozinho a cada `dur` ms, ◀ ❚❚ ▶; com `ctl` quem manda é a sala */
export function Tutorial({ passos, cenario, dur = 7000, aoAcabar, ctl }: { passos: Passo[]; cenario: string; dur?: number } & PropsTutorial) {
  const [iLocal, setI] = useState(0);
  const [pausaLocal, setPausa] = useState(false);
  const i = ctl ? Math.max(0, Math.min(passos.length - 1, ctl.i)) : iLocal;
  const pausa = ctl ? ctl.pausa : pausaLocal;
  useEffect(() => {
    if (ctl || pausa) return;
    const id = setTimeout(() => (i + 1 < passos.length ? setI(i + 1) : aoAcabar?.()), dur);
    return () => clearTimeout(id);
  }, [i, pausa, dur, passos.length, !!ctl]);
  const ir = (k: number) => {
    const n = Math.max(0, Math.min(passos.length - 1, k));
    if (ctl) ctl.ir?.(n);
    else setI(n);
  };
  const pausar = () => (ctl ? ctl.pausar?.(!pausa) : setPausa(!pausa));
  const comNav = !ctl || !!ctl.ir;
  const p = passos[i];
  const raiz = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 375, h: 812 });
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const o = new ResizeObserver(() => setTam({ w: el.clientWidth, h: el.clientHeight }));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div class={'tut ' + cenario + (comNav ? '' : ' sem-nav')} style={{ '--dur': dur + 'ms' }}>
      <div class="tut-barras" aria-hidden="true">
        {passos.map((_, k) => (
          <span key={k} class={k < i ? 'feita' : k === i ? 'agora' + (pausa ? ' parada' : '') : ''}>
            <i key={i} style={k === i && ctl ? { animationDelay: -ctl.passou + 'ms' } : undefined} />
          </span>
        ))}
      </div>
      <div class="tut-passo">
        <h2 class="tut-frase" key={i}>
          {p.frase}
        </h2>
        {/* a cena fica sempre montada (é ela que se mede); só o conteúdo muda a cada passo */}
        <div ref={raiz} class="tut-cena">
          <div class="tut-cena-in" key={i}>
            <Tam.Provider value={tam}>{p.cena}</Tam.Provider>
          </div>
        </div>
      </div>
      {comNav && <NavTutorial pausa={pausa} primeiro={i === 0} ant={() => ir(i - 1)} pausar={pausar} prox={() => (i + 1 < passos.length ? ir(i + 1) : aoAcabar?.())} />}
    </div>
  );
}

/** botões ◀ ❚❚ ▶ (também usados sozinhos no telemóvel do líder quando o tutorial passa na TV) */
export function NavTutorial({ pausa, primeiro, ant, pausar, prox }: { pausa: boolean; primeiro?: boolean; ant: () => void; pausar: () => void; prox: () => void }) {
  return (
    <nav class="tut-nav">
      <button aria-label="Anterior" onClick={ant} disabled={primeiro}>
        <IcoSeta dir="esq" />
      </button>
      <button class="tut-pausa" aria-label={pausa ? 'Continuar' : 'Pausar'} onClick={pausar}>
        {pausa ? <IcoSeta dir="dir" /> : <IcoPausa />}
      </button>
      <button aria-label="Próximo" onClick={prox}>
        <IcoSeta dir="dir" />
      </button>
    </nav>
  );
}

/** ecrã real do jogo dentro de um telemóvel desenhado (o ecrã é desenhado a 390×780 e encolhido) */
export function Telemovel({ children, alt = 420, inclina = 0 }: { children: ComponentChildren; alt?: number; inclina?: number }) {
  const t = useContext(Tam);
  const a = Math.min(alt, Math.round(t.h * (t.w > t.h ? 0.62 : 0.42)));
  const k = (a - 24) / 780;
  return (
    <div class="tut-tel" style={{ height: a + 'px', width: 390 * k + 24 + 'px', rotate: inclina + 'deg' }}>
      <div class="tut-ecra" style={{ width: '390px', height: '780px', scale: String(k) }}>
        {children}
      </div>
    </div>
  );
}

/** ecrã real da TV (1280×720 encolhido) numa TV desenhada */
export function TvDesenho({ children, larg = 520 }: { children: ComponentChildren; larg?: number }) {
  const l = Math.min(larg, useContext(Tam).w - 24);
  const k = (l - 20) / 1280;
  return (
    <div class="tut-tv" style={{ width: l + 'px' }}>
      <div class="tut-tv-vidro" style={{ height: 720 * k + 'px' }}>
        <div class="tut-ecra" style={{ width: '1280px', height: '720px', scale: String(k) }}>
          {children}
        </div>
      </div>
      <div class="tut-tv-pe" />
    </div>
  );
}

/** um jogador na cena: pessoa simples com a cor da equipa; `rosto` diz o que sente, `pose` muda a animação, `marca` = objeto ao lado (opcional) */
export function Jogador({ cor, rosto, tam = 110, marca, pose = 'normal' }: { cor: string; rosto?: Rosto; tam?: number; marca?: ComponentChildren; pose?: 'normal' | 'pensa' | 'espreita' | 'contente' }) {
  return (
    <div class={'tut-jog pose-' + pose}>
      {marca && <span class="tut-marca">{marca}</span>}
      <Pessoa cor={cor} tam={tam} rosto={rosto} />
    </div>
  );
}

/** etiqueta com seta que pulsa a apontar para algo */
export function Seta({ children, dir = 'baixo' }: { children: ComponentChildren; dir?: 'baixo' | 'esq' | 'dir' }) {
  return <div class={'tut-seta seta-' + dir}>{children}</div>;
}
