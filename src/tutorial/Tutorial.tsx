import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useRef, useState } from 'preact/hooks';
import { idiomaAtual } from '../core/i18n';
import './tutorial.css';
import { IcoPausa, IcoSeta, Pessoa, type Rosto } from './icones';
import { audioVoz, falarPasso, pararVoz, pausarVoz } from './vozTutorial';

/** tamanho do palco do tutorial (o telemóvel e a TV desenhados encolhem a partir dele) */
export const Tam = createContext({ w: 375, h: 812 });

/**
 * um passo do tutorial: frase grande + cena desenhada; `voz` fica para mais tarde (texto lido ou áudio).
 * `frase`/`voz` em pt-BR; `en` = os mesmos em inglês (escolhidos pelo idioma da app, src/core/i18n.ts)
 */
export type Passo = { frase: ComponentChildren; voz?: string; en?: { frase: ComponentChildren; voz?: string }; cena: ComponentChildren };

/** frase e voz do passo no idioma da app (sem tradução: pt-BR) */
export const textoPasso = (p: Passo): { frase: ComponentChildren; voz?: string } => (idiomaAtual() === 'en' && p.en ? p.en : p);
/** texto escrito dentro das cenas: PT ou EN pelo idioma da app */
export const tx = (pt: string, en: string): string => (idiomaAtual() === 'en' ? en : pt);

/** controlo de fora (tutorial antes do jogo, sincronizado pela sala): passo atual, pausa, ms já passados do passo; `ir`/`pausar` só no líder */
export type Controlo = { i: number; pausa: boolean; passou: number; ir?: (k: number) => void; pausar?: (p: boolean) => void };
/** `falar` = este ecrã lê a `voz` de cada passo (áudio gravado, só pt-BR; um ecrã por sala para não haver eco) */
export type PropsTutorial = { aoAcabar?: () => void; ctl?: Controlo; falar?: boolean };

/** leitor padrão de tutoriais (todos os jogos): passa sozinho a cada `dur` ms, recuar/pausa/avançar; com `ctl` quem manda é a sala */
export function Tutorial({ passos, cenario, dur = 7000, aoAcabar, ctl, falar }: { passos: Passo[]; cenario: string; dur?: number } & PropsTutorial) {
  const [iLocal, setI] = useState(0);
  const [pausaLocal, setPausa] = useState(false);
  const i = ctl ? Math.max(0, Math.min(passos.length - 1, ctl.i)) : iLocal;
  const pausa = ctl ? ctl.pausa : pausaLocal;
  // sem sala: ms já corridos do slide antes de uma pausa (o tempo e a barra continuam de onde pararam)
  const [corrido, setCorrido] = useState(0);
  const inicio = useRef(0);
  useEffect(() => {
    if (ctl || pausa) return;
    inicio.current = Date.now();
    const id = setTimeout(() => (i + 1 < passos.length ? irLocal(i + 1) : aoAcabar?.()), Math.max(0, dur - corrido));
    return () => clearTimeout(id);
  }, [i, pausa, dur, passos.length, !!ctl]);
  const irLocal = (n: number) => {
    setCorrido(0);
    setI(n);
  };
  const ir = (k: number) => {
    const n = Math.max(0, Math.min(passos.length - 1, k));
    if (ctl) ctl.ir?.(n);
    else irLocal(n);
  };
  const pausarEm = (v: boolean) => {
    if (v === pausa) return;
    if (ctl) return ctl.pausar?.(v);
    if (v) setCorrido((c) => Math.min(dur, c + Date.now() - inicio.current));
    setPausa(v);
  };
  const ant = () => ir(i - 1);
  const prox = () => (i + 1 < passos.length ? ir(i + 1) : aoAcabar?.());
  const comNav = !ctl || !!ctl.ir;
  const p = passos[i];
  // voz gravada (pt-BR): pré-carrega todas, lê a do passo ao entrar nele, pausa com o tutorial
  const pt = idiomaAtual() !== 'en';
  useEffect(() => {
    if (falar && pt) passos.forEach((x) => x.voz && audioVoz(x.voz));
    return pararVoz;
  }, [falar, pt]);
  useEffect(() => {
    if (!falar || !pt) return;
    falarPasso(p.voz);
    if (pausa) pausarVoz(true);
  }, [i, falar, pt]);
  useEffect(() => {
    if (falar) pausarVoz(pausa);
  }, [pausa]);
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
            {/* com a sala a mandar, a barra segue o tempo dela (redesenha a cada 100 ms); um animationDelay negativo
                mudado a cada render adiantava a animação e a barra enchia antes de o slide passar */}
            <i
              key={i + '-' + corrido}
              style={k !== i ? undefined : ctl ? { animation: 'none', width: Math.min(100, (ctl.passou / dur) * 100) + '%' } : { animationDelay: -corrido + 'ms' }}
            />
          </span>
        ))}
      </div>
      <div class="tut-passo">
        <h2 class="tut-frase" key={i}>
          {textoPasso(p).frase}
        </h2>
        {/* a cena fica sempre montada (é ela que se mede); só o conteúdo muda a cada passo */}
        <div ref={raiz} class="tut-cena">
          <div class="tut-cena-in" key={i}>
            <Tam.Provider value={tam}>{p.cena}</Tam.Provider>
          </div>
        </div>
      </div>
      {comNav && <ToquesTutorial pausa={pausa} ant={ant} prox={prox} pausar={pausarEm} />}
    </div>
  );
}

/** tutorial em pequeno, sempre a rodar (popup do jogo): desenhado como na TV (1280×720) e encolhido para caber na caixa */
export function Miniatura({ Tut }: { Tut: (p: PropsTutorial) => preact.JSX.Element }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ k: 0.25, x: 0, y: 0 });
  const [volta, setVolta] = useState(0);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const o = new ResizeObserver(() => {
      const k = Math.min(el.clientWidth / 1280, el.clientHeight / 720);
      setM({ k, x: (el.clientWidth - 1280 * k) / 2, y: (el.clientHeight - 720 * k) / 2 });
    });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={caixa} class="tut-mini" aria-hidden="true">
      <div class="tut-mini-in" style={{ scale: String(m.k), left: m.x + 'px', top: m.y + 'px' }}>
        <Tut key={volta} aoAcabar={() => setVolta(volta + 1)} />
      </div>
    </div>
  );
}

/** dicas dos toques (18/12): cada bolinha some quando a pessoa usa esse toque; guardado no aparelho */
const CHAVE_DICAS = 'nob.dicasToques';
type Zona = 0 | 1 | 2;
function lerDicas(): Zona[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_DICAS) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is Zona => x === 0 || x === 1 || x === 2) : [];
  } catch {
    return [];
  }
}
const TEXTO_DICA: Record<Zona, { pt: string; en: string }> = {
  0: { pt: 'Toque aqui para voltar', en: 'Tap here to go back' },
  1: { pt: 'Toque aqui para pausar', en: 'Tap here to pause' },
  2: { pt: 'Toque aqui para passar', en: 'Tap here to skip' },
};

/**
 * toques como nas histórias do Instagram (pedido de 17/12): tocar no terço esquerdo recua, no direito avança;
 * no meio: segurar = pausa enquanto o dedo está em baixo; tocar = liga/desliga a pausa
 */
function ToquesTutorial({ pausa, ant, prox, pausar }: { pausa: boolean; ant: () => void; prox: () => void; pausar: (v: boolean) => void }) {
  const toque = useRef<{ t: number; zona: number; pausaAntes: boolean } | null>(null);
  const [aprendidas, setAprendidas] = useState<Zona[]>(lerDicas);
  const aprendeu = (z: Zona) => {
    if (aprendidas.includes(z)) return;
    const n = [...aprendidas, z];
    setAprendidas(n);
    try {
      localStorage.setItem(CHAVE_DICAS, JSON.stringify(n));
    } catch {
      /* sem armazenamento */
    }
  };
  const en = idiomaAtual() === 'en';
  const zonaDe = (e: PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    return x < 1 / 3 ? 0 : x > 2 / 3 ? 2 : 1;
  };
  const baixo = (e: PointerEvent) => {
    const zona = zonaDe(e);
    toque.current = { t: Date.now(), zona, pausaAntes: pausa };
    if (zona === 1 && !pausa) pausar(true);
  };
  const cima = () => {
    const tq = toque.current;
    toque.current = null;
    if (!tq) return;
    const curto = Date.now() - tq.t < 250;
    if (curto) aprendeu(tq.zona as Zona);
    if (tq.zona === 0) {
      if (curto) ant();
    } else if (tq.zona === 2) {
      if (curto) prox();
    }
    // segurou: retoma; toque curto: inverte a pausa de antes do toque
    else pausar(curto ? !tq.pausaAntes : false);
  };
  const cancelar = () => {
    const tq = toque.current;
    toque.current = null;
    if (tq?.zona === 1 && !tq.pausaAntes) pausar(false);
  };
  // teclado (detail 0 = Enter/Espaço): os botões fazem o mesmo que o toque
  return (
    <div class="tut-toques" onPointerDown={baixo} onPointerUp={cima} onPointerCancel={cancelar} onContextMenu={(e) => e.preventDefault()}>
      <button class="tut-zona" aria-label="Anterior" onClick={(e) => e.detail === 0 && (aprendeu(0), ant())} />
      <button class="tut-zona" aria-label={pausa ? 'Continuar' : 'Pausar'} onClick={(e) => e.detail === 0 && (aprendeu(1), pausar(!pausa))} />
      <button class="tut-zona" aria-label="Próximo" onClick={(e) => e.detail === 0 && (aprendeu(2), prox())} />
      {/* bolinhas a piscar com a dica, até a pessoa usar cada toque */}
      {([0, 1, 2] as Zona[])
        .filter((z) => !aprendidas.includes(z) && !(z === 1 && pausa))
        .map((z) => (
          <span key={z} class={'tut-dica tut-dica-' + z} aria-hidden="true">
            <span class="tut-dica-bola" />
            <span class="tut-dica-txt">{TEXTO_DICA[z][en ? 'en' : 'pt']}</span>
          </span>
        ))}
      {pausa && (
        <span class="tut-pausado" aria-hidden="true">
          <IcoPausa />
        </span>
      )}
    </div>
  );
}

/** botões recuar/pausa/avançar (também usados sozinhos no telemóvel do líder quando o tutorial passa na TV) */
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
