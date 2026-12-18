import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../core/i18n';
import './tela.css';
import { ALTURA, CORES, GROSSURAS, LARGURA, MAX_BYTES, bytesTracos, encher, rgb, simplificar, totalPontos, type Traco } from './tracos';

/** papel azul quadriculado (Ideias Mirabolantes): o preto passa a branco e o branco (8) a preto */
export const PLANTA = { fundo: "#1f4e8c", grelha: "rgba(255,255,255,0.18)", tinta: "#ffffff" };
const BRANCO = 8;
export const corDe = (i: number, planta = false) => (planta && i === 0 ? PLANTA.tinta : planta && i === BRANCO ? CORES[0] : (CORES[i] ?? CORES[0]));

/** papel em branco (ou planta azul quadriculada) */
function papel(ctx: CanvasRenderingContext2D, cv: HTMLCanvasElement, planta: boolean) {
  const k = cv.width / LARGURA;
  ctx.fillStyle = planta ? PLANTA.fundo : '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  if (planta) {
    ctx.strokeStyle = PLANTA.grelha;
    ctx.lineWidth = 1;
    const passo = 20 * k;
    ctx.beginPath();
    for (let x = passo; x < cv.width; x += passo) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cv.height);
    }
    for (let y = passo; y < cv.height; y += passo) {
      ctx.moveTo(0, y);
      ctx.lineTo(cv.width, y);
    }
    ctx.stroke();
  }
}

/** a borracha é mais grossa que o lápis (× grossura escolhida) */
const BORRACHA = 2;
let borrachaTmp: HTMLCanvasElement | null = null;
const papeis = new Map<string, HTMLCanvasElement>();
/** papel limpo já pintado, do tamanho do canvas (para a borracha) */
function papelPronto(w: number, h: number, planta: boolean): HTMLCanvasElement {
  const chave = `${w}x${h}:${planta}`;
  let cv = papeis.get(chave);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    if (ctx) papel(ctx, cv, planta);
    papeis.set(chave, cv);
  }
  return cv;
}

/** desenha os primeiros `n` pontos de um traço (balde: enche a zona fechada, como o Paint; borracha: volta ao papel) */
function traco(ctx: CanvasRenderingContext2D, cv: HTMLCanvasElement, tr: Traco, n: number, planta: boolean, largura?: number) {
  const k = cv.width / LARGURA;
  const cor = corDe(tr.c, planta);
  if (tr.b) {
    const img = ctx.getImageData(0, 0, cv.width, cv.height);
    // brechas até ~6 unidades da tela (1,5× o traço fino) contam como fechadas
    if (encher(img.data, cv.width, cv.height, tr.p[0] * k, tr.p[1] * k, rgb(cor), 48, Math.max(1, Math.round(3 * k)))) ctx.putImageData(img, 0, 0);
    return;
  }
  if (tr.e) {
    // borracha: risca numa tela à parte e põe lá o papel por dentro do risco (a planta volta com a grelha)
    const tmp = (borrachaTmp ??= document.createElement('canvas'));
    if (tmp.width !== cv.width || tmp.height !== cv.height) {
      tmp.width = cv.width;
      tmp.height = cv.height;
    }
    const tc = tmp.getContext('2d');
    if (!tc) return;
    tc.clearRect(0, 0, tmp.width, tmp.height);
    traco(tc, tmp, { c: 0, g: tr.g, p: tr.p }, n, planta, (GROSSURAS[tr.g] ?? GROSSURAS[0]) * BORRACHA * k);
    tc.globalCompositeOperation = 'source-in';
    tc.drawImage(papelPronto(cv.width, cv.height, planta), 0, 0);
    tc.globalCompositeOperation = 'source-over';
    ctx.drawImage(tmp, 0, 0);
    return;
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = cor;
  ctx.fillStyle = cor;
  const w = largura ?? (GROSSURAS[tr.g] ?? GROSSURAS[0]) * k;
  ctx.lineWidth = w;
  ctx.beginPath();
  if (n === 1) {
    ctx.arc(tr.p[0] * k, tr.p[1] * k, w / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.moveTo(tr.p[0] * k, tr.p[1] * k);
  for (let i = 1; i < n; i++) ctx.lineTo(tr.p[2 * i] * k, tr.p[2 * i + 1] * k);
  ctx.stroke();
}

/** pinta os traços num canvas; `ate` = nº de pontos a mostrar (animação); `planta` = papel azul quadriculado */
export function pintar(cv: HTMLCanvasElement, tracos: Traco[], ate = Infinity, planta = false) {
  const ctx = cv.getContext('2d', { willReadFrequently: tracos.some((x) => x.b) });
  if (!ctx) return;
  papel(ctx, cv, planta);
  let falta = ate;
  for (const tr of tracos) {
    if (falta <= 0) break;
    const n = Math.min(tr.p.length / 2, falta);
    falta -= n;
    traco(ctx, cv, tr, n, planta);
  }
}

/** só mostra (TV, Painel); `animar` = redesenha traço a traço em ~`ms` */
export function Quadro({ tracos, animar = false, ms = 2500, class: c = '', planta = false }: { tracos: Traco[]; animar?: boolean; ms?: number; class?: string; planta?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chave = JSON.stringify(tracos).length + ':' + tracos.length;
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const total = totalPontos(tracos);
    // sem animação: capturas (demo) e quem pediu menos movimento ao sistema
    const semAnim = (window as unknown as { nobSemAnimacao?: boolean }).nobSemAnimacao || matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!animar || !total || semAnim) return pintar(cv, tracos, Infinity, planta);
    const ctx = cv.getContext('2d', { willReadFrequently: tracos.some((x) => x.b) });
    if (!ctx) return;
    // incremental: os traços já acabados ficam no canvas "base"; cada frame só junta o que falta (o balde corre 1 vez)
    const base = document.createElement('canvas');
    base.width = cv.width;
    base.height = cv.height;
    const bctx = base.getContext('2d', { willReadFrequently: true })!;
    papel(bctx, base, planta);
    let feitos = 0;
    let pontosFeitos = 0;
    const t0 = performance.now();
    let id = 0;
    const passo = (agora: number) => {
      const f = Math.min(1, (agora - t0) / ms);
      const ate = Math.ceil(total * f);
      while (feitos < tracos.length && pontosFeitos + tracos[feitos].p.length / 2 <= ate) {
        traco(bctx, base, tracos[feitos], tracos[feitos].p.length / 2, planta);
        pontosFeitos += tracos[feitos++].p.length / 2;
      }
      ctx.drawImage(base, 0, 0);
      if (feitos < tracos.length && ate > pontosFeitos) traco(ctx, cv, tracos[feitos], ate - pontosFeitos, planta);
      if (f < 1) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [chave, animar, planta]);
  return <canvas ref={ref} class={'tela ' + c} width={LARGURA * 2} height={ALTURA * 2} />;
}

const CHAVE_LUPA = 'nob:lupa';
const LUPA_ZOOM = 2;
/** distância entre o dedo e a lupa (px) */
const LUPA_DIST = 46;
function lerLupa(): boolean {
  try {
    return localStorage.getItem(CHAVE_LUPA) !== '0'; // começa ligada
  } catch {
    return true;
  }
}

const textoLupa = () => (document.documentElement.lang === 'en' ? 'Magnifier' : 'Lupa');
const textoBorracha = () => (document.documentElement.lang === 'en' ? 'Eraser' : 'Borracha');
const textoBalde = () => (document.documentElement.lang === 'en' ? 'Paint bucket' : 'Balde de tinta');

/** ícone da borracha (rosa e azul, de lado) */
function IconeBorracha() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path d="M3 15 L12 6 L20 14 L11 23 Z" fill="#f78fc8" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M12 6 L15 3 L23 11 L20 14 Z" fill="#4363d8" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M7 23 L22 23" stroke="#26215c" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  );
}

/** ícone do balde de tinta (como o do Paint), na cor escolhida */
function IconeBalde({ cor }: { cor: string }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path d="M4 11 L11 4 L18 11 L11 18 Z" fill="#fff" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M4 11 L18 11 L11 18 Z" fill={cor} stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M11 4 L8 1" stroke="#26215c" stroke-width="1.8" stroke-linecap="round" />
      <path d="M20 13 C21.5 15.5 22 17 20 18.5 C18 17 18.5 15.5 20 13 Z" fill={cor} stroke="#26215c" stroke-width="1.2" />
    </svg>
  );
}

/** editor do telemóvel: tela branca 4:3, 12 cores, 2 grossuras, balde, borracha, desfazer e lupa; `max` = bytes; `semBalde` tira o balde (desenho recortado da plateia) */
export function Tela({ tracos, mudar, planta = false, max = MAX_BYTES, semBalde = false }: { tracos: Traco[]; mudar: (t: Traco[]) => void; planta?: boolean; max?: number; semBalde?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [cor, setCor] = useState(0);
  const [g, setG] = useState(0);
  const [balde, setBalde] = useState(false);
  const [borracha, setBorracha] = useState(false);
  const atual = useRef<Traco | null>(null);
  const lista = useRef(tracos);
  lista.current = tracos;
  /** o que já está desenhado (com os baldes feitos), para não repetir o enchimento a cada movimento */
  const base = useRef<HTMLCanvasElement | null>(null);
  const cheio = bytesTracos(tracos) > max - 400;
  /** lupa (liga/desliga, fica lembrada): círculo por cima do dedo com o que está por baixo dele ampliado */
  const [lupa, setLupa] = useState(() => lerLupa());
  const lupaRef = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef<[number, number] | null>(null);
  const trocarLupa = () => {
    const v = !lupa;
    setLupa(v);
    try {
      localStorage.setItem(CHAVE_LUPA, v ? '1' : '0');
    } catch {
      /* sem armazenamento: fica só nesta tela */
    }
  };
  /** desenha a lupa no ponto (x, y) da tela (coordenadas LARGURA×ALTURA); null esconde */
  const verLupa = (p: [number, number] | null) => {
    const l = lupaRef.current;
    const cv = ref.current;
    if (!l || !cv) return;
    if (!lupa || !p) {
      l.style.display = 'none';
      return;
    }
    const w = cv.offsetWidth;
    const cx = cv.offsetLeft + cv.clientLeft + (p[0] / LARGURA) * cv.clientWidth;
    const cy = cv.offsetTop + cv.clientTop + (p[1] / ALTURA) * cv.clientHeight;
    const d = Math.round(Math.min(130, Math.max(90, w * 0.34)));
    // por cima do dedo; se não houver espaço em cima, por baixo
    const acima = cy - LUPA_DIST - d > cv.offsetTop - d * 0.6;
    l.style.display = 'block';
    l.style.width = l.style.height = d + 'px';
    l.style.left = Math.round(Math.min(Math.max(cx - d / 2, cv.offsetLeft - d * 0.25), cv.offsetLeft + w - d * 0.75)) + 'px';
    l.style.top = Math.round(acima ? cy - LUPA_DIST - d : cy + LUPA_DIST) + 'px';
    const ctx = l.getContext('2d');
    if (!ctx) return;
    const k = cv.width / LARGURA;
    const lado = (d / LUPA_ZOOM) * (cv.width / Math.max(1, cv.clientWidth));
    ctx.fillStyle = planta ? PLANTA.fundo : '#fff';
    ctx.fillRect(0, 0, l.width, l.height);
    ctx.drawImage(cv, p[0] * k - lado / 2, p[1] * k - lado / 2, lado, lado, 0, 0, l.width, l.height);
    const m = l.width / 2;
    ctx.strokeStyle = planta ? '#fff' : '#26215c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(m - 14, m);
    ctx.lineTo(m - 5, m);
    ctx.moveTo(m + 5, m);
    ctx.lineTo(m + 14, m);
    ctx.moveTo(m, m - 14);
    ctx.lineTo(m, m - 5);
    ctx.moveTo(m, m + 5);
    ctx.lineTo(m, m + 14);
    ctx.stroke();
  };

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const b = (base.current ??= document.createElement('canvas'));
    b.width = cv.width;
    b.height = cv.height;
    pintar(b, tracos, Infinity, planta);
    cv.getContext('2d')?.drawImage(b, 0, 0);
  }, [tracos, planta]);

  /** base + traço em curso */
  const mostrar = (a: Traco) => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    if (!base.current) return pintar(cv, [...lista.current, a], Infinity, planta);
    ctx.drawImage(base.current, 0, 0);
    traco(ctx, cv, a, a.p.length / 2, planta);
    verLupa(ultimo.current);
  };

  const ponto = (e: PointerEvent): [number, number] => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.min(LARGURA, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * LARGURA))), Math.min(ALTURA, Math.max(0, Math.round(((e.clientY - r.top) / r.height) * ALTURA)))];
  };
  const baixo = (e: PointerEvent) => {
    if (cheio) return;
    e.preventDefault();
    if (balde) {
      const novo = [...lista.current, { c: cor, g: 0, p: ponto(e), b: 1 as const }];
      if (bytesTracos(novo) <= max) mudar(novo);
      return;
    }
    ref.current!.setPointerCapture?.(e.pointerId);
    atual.current = borracha ? { c: 0, g, p: ponto(e), e: 1 } : { c: cor, g, p: ponto(e) };
    ultimo.current = ponto(e);
    mostrar(atual.current);
  };
  const mover = (e: PointerEvent) => {
    const a = atual.current;
    if (!a) return;
    const [x, y] = ponto(e);
    ultimo.current = [x, y];
    const n = a.p.length;
    if (Math.hypot(x - a.p[n - 2], y - a.p[n - 1]) < 2) return;
    a.p.push(x, y);
    mostrar(a);
  };
  const cima = () => {
    const a = atual.current;
    atual.current = null;
    ultimo.current = null;
    verLupa(null);
    if (!a) return;
    const novo = [...lista.current, { ...a, p: simplificar(a.p) }];
    if (bytesTracos(novo) <= max) mudar(novo);
    else pintar(ref.current!, lista.current, Infinity, planta);
  };

  return (
    <div class="editor">
      {/* tela + cores ao lado (bolinhas umas em cima das outras); ferramentas por baixo, ou à esquerda com o telemóvel deitado: tela.css */}
      <div class="ed-linha">
        <canvas
          ref={ref}
          class="tela"
          width={LARGURA * 2}
          height={ALTURA * 2}
          style={{ touchAction: 'none' }}
          onPointerDown={baixo}
          onPointerMove={mover}
          onPointerUp={cima}
          onPointerCancel={cima}
          onPointerLeave={cima}
        />
        <div class="cores ed-cores">
          {CORES.map((c, i) => (
            <button key={c} class={'cor' + (cor === i ? ' on' : '')} style={{ background: corDe(i, planta) }} aria-label={t('telaCor', { n: i + 1 })} aria-pressed={cor === i} onClick={() => (setCor(i), setBorracha(false))} />
          ))}
        </div>
        <div class="acoes ed-acoes">
          {GROSSURAS.map((w, i) => (
            <button key={w} class={'ferr' + (!balde && g === i ? ' on' : '')} aria-label={i ? t('telaGrosso') : t('telaFino')} aria-pressed={!balde && g === i} onClick={() => (setG(i), setBalde(false))}>
              <span class="ponta" style={{ width: `${6 + i * 12}px`, height: `${6 + i * 12}px`, background: corDe(cor, planta) }} />
            </button>
          ))}
          {!semBalde && (
            <button class={'ferr' + (balde ? ' on' : '')} aria-label={textoBalde()} aria-pressed={balde} onClick={() => (setBalde(true), setBorracha(false))}>
              <IconeBalde cor={corDe(cor, planta)} />
            </button>
          )}
          <button class="ferr" aria-label={t('telaDesfazer')} disabled={!tracos.length} onClick={() => mudar(tracos.slice(0, -1))}>
            ↶
          </button>
          <button class={'ferr' + (borracha ? ' on' : '')} aria-label={textoBorracha()} aria-pressed={borracha} onClick={() => (setBorracha(!borracha), setBalde(false))}>
            <IconeBorracha />
          </button>
          <button class={'ferr ed-btn-lupa' + (lupa ? ' on' : '')} aria-label={textoLupa()} aria-pressed={lupa} onClick={trocarLupa}>
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6" />
              <path d="M15 15 L21 21" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <canvas ref={lupaRef} class="ed-lupa" width={240} height={240} aria-hidden="true" />
      </div>
      {cheio && <div class="mini centro">{t('telaCheia')}</div>}
    </div>
  );
}
