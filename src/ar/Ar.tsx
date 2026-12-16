import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { abrirCanal, type Canal } from '../core/canal';
import { CODIGO_VALIDO, codigoSala, meuId, paramsHash } from '../core/ids';
import { Qr } from '../ui/qr';
import { ALTURA_TV, CENTRO, Pacotes, corDe, mover, type Ponto, type Pos } from './ponteiro';
import { TEXTURA_MIN, deslocamento, paraCinza, pxEcra, textura, type Cinza } from './fluxo';
import './ar.css';

/**
 * Teste "Desenho no ar" (só dev): o telemóvel aponta como um ponteiro e o traço aparece na TV.
 * Base da futura batalha de magos. Não é um jogo: sem party, sem pontos.
 * TV: `#/ar?ecra=tv`. Telemóvel: `#/ar?c=CODIGO` (ou escreve o código).
 */

/** mensagem no evento `acao` do canal */
type Msg = { t: 'tr'; id: string; cor: string; p: Ponto[] } | { t: 'limpar'; id: string };

const canalDe = (codigo: string) => `ar-${codigo}`;

export function ArTeste() {
  const q = paramsHash();
  const [modo, setModo] = useState<'tv' | 'tel' | null>(q.get('ecra') === 'tv' ? 'tv' : q.get('c') ? 'tel' : null);
  const [codigo, setCodigo] = useState((q.get('c') ?? '').toUpperCase());
  if (modo === 'tv') return <ArTv />;
  if (modo === 'tel' && CODIGO_VALIDO.test(codigo)) return <VarinhaAr codigo={codigo} />;
  return (
    <div class="ar-inicio">
      <h1>Desenho no ar (teste)</h1>
      <button class="ar-btn" onClick={() => setModo('tv')}>
        Ser a TV
      </button>
      <p>ou entrar com o código da TV:</p>
      <input class="ar-codigo" value={codigo} maxLength={6} onInput={(e) => setCodigo((e.target as HTMLInputElement).value.toUpperCase())} />
      <button class="ar-btn" disabled={!CODIGO_VALIDO.test(codigo)} onClick={() => setModo('tel')}>
        Entrar
      </button>
    </div>
  );
}

/* ---------------- TV ---------------- */

function ArTv() {
  const [codigo] = useState(codigoSala);
  return <QuadroAr codigo={codigo} comQr />;
}

/** o quadro da TV: os traços de todos os telemóveis da sala `codigo` (também usado pelo jogo, src/jogos/desenho-ar) */
export function QuadroAr({ codigo, comQr = false, children }: { codigo: string; comQr?: boolean; children?: ComponentChildren }) {
  const tinta = useRef<HTMLCanvasElement>(null);
  const cursores = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const ct = tinta.current!.getContext('2d')!;
    const cc = cursores.current!.getContext('2d')!;
    /** por jogador: último ponto e cor; os traços de cada um ficam guardados para o "limpar" dele */
    const jog = new Map<string, { cor: string; ult: Ponto | null; tracos: Ponto[][] }>();

    const medir = () => {
      for (const c of [tinta.current!, cursores.current!]) {
        c.width = innerWidth * devicePixelRatio;
        c.height = innerHeight * devicePixelRatio;
      }
      redesenhar();
    };
    const linha = (cor: string, pts: Ponto[]) => {
      const w = ct.canvas.width;
      const h = ct.canvas.height;
      ct.strokeStyle = cor;
      ct.lineWidth = 6 * devicePixelRatio;
      ct.lineCap = ct.lineJoin = 'round';
      ct.shadowColor = cor;
      ct.shadowBlur = 14 * devicePixelRatio;
      ct.beginPath();
      pts.forEach(([x, y], i) => (i ? ct.lineTo(x * w, y * h) : ct.moveTo(x * w, y * h)));
      if (pts.length === 1) ct.lineTo(pts[0][0] * w + 0.1, pts[0][1] * h);
      ct.stroke();
    };
    const redesenhar = () => {
      ct.clearRect(0, 0, ct.canvas.width, ct.canvas.height);
      for (const j of jog.values()) for (const t of j.tracos) linha(j.cor, t);
      cursoresDesenhar();
    };
    const cursoresDesenhar = () => {
      const w = cc.canvas.width;
      const h = cc.canvas.height;
      cc.clearRect(0, 0, w, h);
      for (const j of jog.values()) {
        if (!j.ult) continue;
        cc.strokeStyle = j.cor;
        cc.lineWidth = 3 * devicePixelRatio;
        cc.beginPath();
        cc.arc(j.ult[0] * w, j.ult[1] * h, (j.ult[2] ? 10 : 16) * devicePixelRatio, 0, Math.PI * 2);
        cc.stroke();
      }
    };

    const canal: Canal = abrirCanal(canalDe(codigo), meuId());
    canal.aoMudarPresenca((ids) => setN(Math.max(0, ids.length - 1)));
    canal.ouvir('acao', (d) => {
      const m = d as Msg;
      if (!m || typeof m.id !== 'string') return;
      if (m.t === 'limpar') {
        const j = jog.get(m.id);
        if (j) j.tracos = [];
        redesenhar();
        return;
      }
      if (m.t !== 'tr' || !Array.isArray(m.p)) return;
      const j = jog.get(m.id) ?? { cor: m.cor, ult: null, tracos: [] };
      jog.set(m.id, j);
      for (const p of m.p) {
        if (!Array.isArray(p) || p.length !== 3) continue;
        if (p[2]) {
          // caneta em baixo: continua o traço (com o ponto anterior, se a caneta já estava em baixo)
          const seg: Ponto[] = j.ult?.[2] ? [j.ult, p] : [p];
          if (j.ult?.[2]) j.tracos[j.tracos.length - 1]?.push(p);
          else j.tracos.push([p]);
          linha(j.cor, seg);
        }
        j.ult = p;
      }
      cursoresDesenhar();
    });
    medir();
    addEventListener('resize', medir);
    return () => {
      removeEventListener('resize', medir);
      canal.sair();
    };
  }, [codigo]);

  const link = `${location.origin}${location.pathname}#/ar?c=${codigo}`;
  return (
    <div class="ar-tv">
      <canvas ref={tinta} class="ar-tela" />
      <canvas ref={cursores} class="ar-tela" />
      <div class="ar-info">
        {comQr && <Qr texto={link} tam={110} />}
        <div>
          {comQr && <div class="ar-cod">{codigo}</div>}
          <div>{n} celular{n === 1 ? '' : 'es'}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

/* ---------------- Telemóvel ---------------- */

type DME = DeviceMotionEvent & { constructor: { requestPermission?: () => Promise<string> } };

/** o iOS dá a gravidade com o sinal trocado em relação ao Android */
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** o telemóvel-varinha da sala `codigo` (também usado pelo jogo, src/jogos/desenho-ar) */
export function VarinhaAr({ codigo }: { codigo: string }) {
  /** câmara (rato óptico, serve em todos, também no Brave) ou movimento (giroscópio) */
  const [modo, setModo] = useState<'camera' | 'movimento' | null>(null);
  const [erro, setErro] = useState('');
  const [semSinal, setSemSinal] = useState(false);
  const [semTextura, setSemTextura] = useState(false);
  const [invX, setInvX] = useState(false);
  const [invY, setInvY] = useState(false);
  const caneta = useRef(false);
  const pos = useRef<Pos>(CENTRO);
  const cfg = useRef({ invX, invY });
  cfg.current = { invX, invY };
  const canal = useRef<Canal | null>(null);
  /** os meus traços (coordenadas da TV), para os redesenhar por cima da câmara */
  const tracos = useRef<Ponto[][]>([]);
  /** o último traço ainda está a ser desenhado */
  const aberto = useRef(false);
  const pk = useRef(new Pacotes(100));
  /** cópia do próprio desenho no ecrã do telemóvel (modo movimento) */
  const espelho = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  /** modo câmara: o vídeo e o desenho por cima, preso à sala */
  const video = useRef<HTMLVideoElement>(null);
  const sobre = useRef<HTMLCanvasElement>(null);
  const eu = meuId();
  const cor = corDe(eu);

  useEffect(() => {
    const c = abrirCanal(canalDe(codigo), eu);
    canal.current = c;
    return () => c.sair();
  }, [codigo]);

  /** nova posição do ponteiro: guarda o traço, manda à TV e atualiza a cópia */
  const aplicar = (nova: Pos) => {
    const antiga = pos.current;
    pos.current = nova;
    const baixo = caneta.current;
    if (baixo) {
      const p: Ponto = [nova.x, nova.y, 1];
      if (aberto.current) tracos.current[tracos.current.length - 1].push(p);
      else tracos.current.push([p]);
    }
    aberto.current = baixo;
    desenharEspelho(antiga, nova, baixo);
    pk.current.juntar(nova, baixo);
    const p = pk.current.tirar(performance.now());
    if (p) canal.current?.enviar('acao', { t: 'tr', id: eu, cor, p } satisfies Msg);
  };

  // ---- modo movimento (giroscópio) ----
  useEffect(() => {
    if (modo !== 'movimento') return;
    let antes = 0;
    let leituras = 0;
    const aoMexer = (e: DeviceMotionEvent) => {
      const r = e.rotationRate;
      const g = e.accelerationIncludingGravity;
      const agora = performance.now();
      const dt = antes ? (agora - antes) / 1000 : 0;
      antes = agora;
      if (!r || r.alpha == null || r.beta == null || r.gamma == null) return;
      leituras++;
      // eixo "para cima" no referencial do telemóvel (gravidade); serve com o telemóvel deitado ou de pé
      let gx = g?.x ?? 0;
      let gy = g?.y ?? 0;
      let gz = g?.z ?? 9.8;
      if (IOS) [gx, gy, gz] = [-gx, -gy, -gz];
      const gn = Math.hypot(gx, gy, gz) || 1;
      // rotação à volta da vertical = virar para os lados; à volta do eixo X do ecrã = inclinar para cima/baixo
      const lado = (r.beta * gx + r.gamma * gy + r.alpha * gz) / gn;
      const cima = r.beta;
      aplicar(mover(pos.current, cfg.current.invX ? -lado : lado, cfg.current.invY ? -cima : cima, dt));
    };
    addEventListener('devicemotion', aoMexer);
    const vigia = setTimeout(() => setSemSinal(leituras === 0), 1500);
    return () => {
      removeEventListener('devicemotion', aoMexer);
      clearTimeout(vigia);
    };
  }, [modo]);

  // ---- modo câmara: a imagem da sala a deslizar mexe o ponteiro; o desenho fica preso à sala no ecrã ----
  useEffect(() => {
    if (modo !== 'camera') return;
    let fluxo: MediaStream | null = null;
    let pedido = 0;
    let parado = false;
    let anterior: Cinza | null = null;
    let liso = false;
    const peq = document.createElement('canvas');
    const pctx = peq.getContext('2d', { willReadFrequently: true })!;
    const passo = () => {
      if (parado) return;
      pedido = requestAnimationFrame(passo);
      const v = video.current;
      const o = sobre.current;
      if (!v || !o || v.readyState < 2 || !v.videoWidth) return;
      const vw = v.videoWidth;
      const vh = v.videoHeight;
      // imagem pequena para as contas (~128 px no lado maior)
      const k = 128 / Math.max(vw, vh);
      const aw = Math.round(vw * k);
      const ah = Math.round(vh * k);
      if (peq.width !== aw || peq.height !== ah) {
        peq.width = aw;
        peq.height = ah;
        anterior = null;
      }
      pctx.drawImage(v, 0, 0, aw, ah);
      const atual = paraCinza(pctx.getImageData(0, 0, aw, ah).data, aw, ah);
      const escala = pxEcra(atual);
      if (anterior) {
        const d = deslocamento(anterior, atual, 8);
        const semT = !d && textura(atual, 8) < TEXTURA_MIN;
        if (semT !== liso) setSemTextura((liso = semT));
        // virar para a direita: a imagem desliza para a esquerda (dx < 0) e o ponteiro vai para a direita
        if (d) {
          const sx = cfg.current.invX ? -1 : 1;
          const sy = cfg.current.invY ? -1 : 1;
          aplicar({ x: limitar01(pos.current.x - (sx * d.dx) / escala), y: limitar01(pos.current.y - (sy * d.dy) / (escala * ALTURA_TV)) });
        } else aplicar(pos.current); // a caneta pode ter mudado
      }
      anterior = atual;
      desenharSobre(o, vw, vh, aw, escala);
    };
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('sem');
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
        if (parado) return fluxo.getTracks().forEach((t) => t.stop());
        const v = video.current!;
        v.srcObject = fluxo;
        await v.play().catch(() => {});
        pedido = requestAnimationFrame(passo);
      } catch (e) {
        setErro((e as Error).name === 'NotAllowedError' ? 'Câmera recusada. Permita a câmera nas configurações do site e tente de novo.' : 'Este navegador não deu acesso à câmera.');
        setModo(null);
      }
    })();
    return () => {
      parado = true;
      cancelAnimationFrame(pedido);
      fluxo?.getTracks().forEach((t) => t.stop());
    };
  }, [modo]);

  /** por cima da câmara: os meus traços presos à sala, a moldura da TV e a mira no centro */
  const desenharSobre = (o: HTMLCanvasElement, vw: number, vh: number, aw: number, escala: number) => {
    const W = o.clientWidth;
    const H = o.clientHeight;
    const dpr = devicePixelRatio;
    if (o.width !== Math.round(W * dpr) || o.height !== Math.round(H * dpr)) {
      o.width = Math.round(W * dpr);
      o.height = Math.round(H * dpr);
    }
    const ctx = o.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // px do ecrã por unidade da TV: px da câmara pequena → px do vídeo → px do ecrã (object-fit: cover)
    // (na altura, uma unidade da TV vale ALTURA_TV da largura: a TV é 16:9)
    const u = escala * (vw / aw) * Math.max(W / vw, H / vh);
    const uy = u * ALTURA_TV;
    const ex = (x: number) => (x - pos.current.x) * u + W / 2;
    const ey = (y: number) => (y - pos.current.y) * uy + H / 2;
    ctx.strokeStyle = 'rgba(60,255,122,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(ex(0), ey(0), u, uy);
    ctx.strokeStyle = cor;
    ctx.lineWidth = 6;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.shadowColor = cor;
    ctx.shadowBlur = 10;
    for (const t of tracos.current) {
      ctx.beginPath();
      t.forEach(([x, y], i) => (i ? ctx.lineTo(ex(x), ey(y)) : ctx.moveTo(ex(x), ey(y))));
      if (t.length === 1) ctx.lineTo(ex(t[0][0]) + 0.1, ey(t[0][1]));
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, caneta.current ? 6 : 12, 0, Math.PI * 2);
    if (caneta.current) {
      ctx.fillStyle = cor;
      ctx.fill();
    } else ctx.stroke();
  };

  /** o traço e o cursor no ecrã do telemóvel (modo movimento; sem re-render) */
  const desenharEspelho = (de: Pos, para: Pos, baixo: boolean) => {
    const c = espelho.current;
    if (cursor.current) {
      cursor.current.style.left = `${para.x * 100}%`;
      cursor.current.style.top = `${para.y * 100}%`;
      cursor.current.classList.toggle('baixo', baixo);
    }
    if (!c || !baixo) return;
    const ctx = c.getContext('2d')!;
    ctx.strokeStyle = cor;
    ctx.lineWidth = 4 * devicePixelRatio;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(de.x * c.width, de.y * c.height);
    ctx.lineTo(para.x * c.width + 0.1, para.y * c.height);
    ctx.stroke();
  };

  // o canvas do espelho com a resolução do ecrã
  useEffect(() => {
    const c = espelho.current;
    if (modo !== 'movimento' || !c) return;
    c.width = c.clientWidth * devicePixelRatio;
    c.height = c.clientHeight * devicePixelRatio;
  }, [modo]);

  const limpar = () => {
    tracos.current = [];
    const c = espelho.current;
    c?.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    canal.current?.enviar('acao', { t: 'limpar', id: eu } satisfies Msg);
  };

  const ativarMovimento = async () => {
    setErro('');
    try {
      const pedir = (DeviceMotionEvent as unknown as DME['constructor']).requestPermission;
      if (pedir && (await pedir()) !== 'granted') return setErro(IOS ? 'Movimento recusado. Nos ajustes do Safari, permita "Movimento e orientação".' : 'Movimento recusado. No Brave: permita "Sensores de movimento" nas configurações do site, ou use a câmera.');
      setModo('movimento');
    } catch {
      setErro('Este navegador não deu acesso ao movimento. Use a câmera.');
    }
  };

  const segurar = (on: boolean) => (e: Event) => {
    if ((e.target as HTMLElement).closest('button, label')) return;
    e.preventDefault();
    caneta.current = on;
  };
  const eventosCaneta = {
    onPointerDown: segurar(true),
    onPointerUp: segurar(false),
    onPointerCancel: segurar(false),
    onPointerLeave: segurar(false),
    onContextMenu: (e: Event) => e.preventDefault(),
  };
  const inverter = (
    <div class="ar-botoes">
      <label>
        <input type="checkbox" checked={invX} onChange={() => setInvX(!invX)} /> inverter ←→
      </label>
      <label>
        <input type="checkbox" checked={invY} onChange={() => setInvY(!invY)} /> inverter ↑↓
      </label>
    </div>
  );
  const botoes = (
    <div class="ar-botoes">
      <button class="ar-btn" onClick={() => (pos.current = CENTRO)}>
        Centro
      </button>
      <button class="ar-btn" onClick={limpar}>
        Limpar
      </button>
      <button class="ar-btn" onClick={() => ((caneta.current = false), setModo(null))}>
        Trocar
      </button>
    </div>
  );

  if (!modo)
    return (
      <div class="ar-inicio">
        <h1>Desenho no ar</h1>
        <p>Sala {codigo}</p>
        <button class="ar-btn" onClick={() => (setErro(''), setModo('camera'))}>
          Usar câmera
        </button>
        <small>aponte para um lugar com coisas (móveis, quadros); parede lisa não funciona</small>
        <button class="ar-btn" onClick={ativarMovimento}>
          Usar movimento
        </button>
        {erro && <p class="ar-erro">{erro}</p>}
      </div>
    );

  if (modo === 'camera')
    return (
      <div class="ar-cam" style={{ '--cor': cor }} {...eventosCaneta}>
        <video ref={video} class="ar-video" muted playsInline autoPlay />
        <canvas ref={sobre} class="ar-sobre" />
        <p class="ar-dica">{semTextura ? 'Aponte para um lugar com mais coisas (parede lisa ou escuro não funciona)' : 'Segure o dedo na tela para desenhar'}</p>
        <div class="ar-baixo">
          {botoes}
          {inverter}
        </div>
      </div>
    );

  return (
    <div class="ar-tel" style={{ '--cor': cor }}>
      {semSinal && <p class="ar-erro">Sem leituras do giroscópio. No Brave: permita "Sensores de movimento" nas configurações do site, ou use a câmera.</p>}
      <div class="ar-espelho">
        <canvas ref={espelho} />
        <div ref={cursor} class="ar-cursor" />
      </div>
      <div class="ar-caneta" {...eventosCaneta}>
        Segure aqui para desenhar
        <small>aponte para a TV como uma varinha</small>
      </div>
      {botoes}
      {inverter}
    </div>
  );
}

const limitar01 = (v: number) => Math.min(1, Math.max(0, v));
