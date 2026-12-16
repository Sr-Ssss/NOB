import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { abrirCanal, type Canal } from '../core/canal';
import { CODIGO_VALIDO, codigoSala, meuId, paramsHash } from '../core/ids';
import { Qr } from '../ui/qr';
import { CENTRO, Pacotes, corDe, mover, type Ponto, type Pos } from './ponteiro';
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
  const [ativo, setAtivo] = useState(false);
  const [erro, setErro] = useState('');
  const [semSinal, setSemSinal] = useState(false);
  const [invX, setInvX] = useState(false);
  const [invY, setInvY] = useState(false);
  const caneta = useRef(false);
  const pos = useRef<Pos>(CENTRO);
  const cfg = useRef({ invX, invY });
  cfg.current = { invX, invY };
  const canal = useRef<Canal | null>(null);
  /** cópia do próprio desenho no ecrã do telemóvel */
  const espelho = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const eu = meuId();
  const cor = corDe(eu);

  useEffect(() => {
    const c = abrirCanal(canalDe(codigo), eu);
    canal.current = c;
    return () => c.sair();
  }, [codigo]);

  useEffect(() => {
    if (!ativo) return;
    const pk = new Pacotes(100);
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
      const antiga = pos.current;
      pos.current = mover(antiga, cfg.current.invX ? -lado : lado, cfg.current.invY ? -cima : cima, dt);
      desenharEspelho(antiga, pos.current, caneta.current);
      pk.juntar(pos.current, caneta.current);
      const p = pk.tirar(agora);
      if (p) canal.current?.enviar('acao', { t: 'tr', id: eu, cor, p } satisfies Msg);
    };
    addEventListener('devicemotion', aoMexer);
    const vigia = setTimeout(() => setSemSinal(leituras === 0), 1500);
    return () => {
      removeEventListener('devicemotion', aoMexer);
      clearTimeout(vigia);
    };
  }, [ativo]);

  /** o traço e o cursor no ecrã do telemóvel (sem re-render: mexe no canvas e no estilo do cursor) */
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
    if (!ativo || !c) return;
    c.width = c.clientWidth * devicePixelRatio;
    c.height = c.clientHeight * devicePixelRatio;
  }, [ativo]);

  const limpar = () => {
    const c = espelho.current;
    c?.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    canal.current?.enviar('acao', { t: 'limpar', id: eu } satisfies Msg);
  };

  const ativar = async () => {
    try {
      const pedir = (DeviceMotionEvent as unknown as DME['constructor']).requestPermission;
      if (pedir && (await pedir()) !== 'granted') return setErro(IOS ? 'Movimento recusado. Nos ajustes do Safari, permita "Movimento e orientação".' : 'Movimento recusado. No Brave: permita "Sensores de movimento" nas configurações do site.');
      setAtivo(true);
    } catch {
      setErro('Este navegador não deu acesso ao movimento.');
    }
  };

  const segurar = (on: boolean) => (e: Event) => {
    e.preventDefault();
    caneta.current = on;
  };

  if (!ativo)
    return (
      <div class="ar-inicio">
        <h1>Desenho no ar</h1>
        <p>Sala {codigo}</p>
        <button class="ar-btn" onClick={ativar}>
          Ativar movimento
        </button>
        {erro && <p class="ar-erro">{erro}</p>}
      </div>
    );

  return (
    <div class="ar-tel" style={{ '--cor': cor }}>
      {semSinal && <p class="ar-erro">Sem leituras do giroscópio. No Brave: permita "Sensores de movimento" nas configurações do site.</p>}
      <div class="ar-espelho">
        <canvas ref={espelho} />
        <div ref={cursor} class="ar-cursor" />
      </div>
      <div
        class="ar-caneta"
        onPointerDown={segurar(true)}
        onPointerUp={segurar(false)}
        onPointerCancel={segurar(false)}
        onPointerLeave={segurar(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        Segure aqui para desenhar
        <small>aponte para a TV como uma varinha</small>
      </div>
      <div class="ar-botoes">
        <button class="ar-btn" onClick={() => (pos.current = CENTRO)}>
          Centro
        </button>
        <button class="ar-btn" onClick={limpar}>
          Limpar
        </button>
      </div>
      <div class="ar-botoes">
        <label>
          <input type="checkbox" checked={invX} onChange={() => setInvX(!invX)} /> inverter ←→
        </label>
        <label>
          <input type="checkbox" checked={invY} onChange={() => setInvY(!invY)} /> inverter ↑↓
        </label>
      </div>
    </div>
  );
}
