import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useRef, useState } from 'preact/hooks';
import './tutorial.css';
import { IcoPausa, IcoSeta, Pessoa, type Rosto } from './icones';

/** tamanho do palco do tutorial (o telemóvel e a TV desenhados encolhem a partir dele) */
export const Tam = createContext({ w: 375, h: 812 });

/** um passo do tutorial: frase grande + cena desenhada; `voz` fica para mais tarde (texto lido ou áudio) */
export type Passo = { frase: ComponentChildren; voz?: string; cena: ComponentChildren };

/** leitor padrão de tutoriais (todos os jogos): passa sozinho a cada `dur` ms, ◀ ▶ e Saltar */
export function Tutorial({ passos, cenario, dur = 7000, aoAcabar }: { passos: Passo[]; cenario: string; dur?: number; aoAcabar?: () => void }) {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  useEffect(() => {
    if (pausa) return;
    const id = setTimeout(() => (i + 1 < passos.length ? setI(i + 1) : aoAcabar?.()), dur);
    return () => clearTimeout(id);
  }, [i, pausa, dur, passos.length]);
  const ir = (k: number) => setI(Math.max(0, Math.min(passos.length - 1, k)));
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
    <div class={'tut ' + cenario} style={{ '--dur': dur + 'ms' }}>
      <div class="tut-barras" aria-hidden="true">
        {passos.map((_, k) => (
          <span key={k} class={k < i ? 'feita' : k === i ? 'agora' + (pausa ? ' parada' : '') : ''}>
            <i key={i} />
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
      <nav class="tut-nav">
        <button aria-label="Anterior" onClick={() => ir(i - 1)} disabled={i === 0}>
          <IcoSeta dir="esq" />
        </button>
        <button class="tut-pausa" aria-label={pausa ? 'Continuar' : 'Pausar'} onClick={() => setPausa(!pausa)}>
          {pausa ? <IcoSeta dir="dir" /> : <IcoPausa />}
        </button>
        <button aria-label="Próximo" onClick={() => (i + 1 < passos.length ? ir(i + 1) : aoAcabar?.())}>
          <IcoSeta dir="dir" />
        </button>
      </nav>
    </div>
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
