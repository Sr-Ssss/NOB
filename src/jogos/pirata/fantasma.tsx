import { useEffect, useRef } from 'preact/hooks';
import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import type { VistaPirata } from './regras';

/* Fantasmas (info/jogos/pirata-a-bordo.md → "Fantasmas"): quem caiu ao mar flutua como fantasminha:
   o próprio boneco do jogador (desenho e cor), desbotado e translúcido, com brilho pálido e a base a desfazer-se em ondas
   (escolhido 12/12 entre 4 propostas). */

/** base do boneco a desfazer-se em ondas e a desvanecer (máscara: só a forma, a cor fica a do boneco) */
const ONDAS = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient></defs><path d="M0 0H100V80q-8.3 14 -16.7 0t-16.7 0t-16.7 0t-16.6 0t-16.7 0t-16.6 0Z" fill="url(#g)"/></svg>',
)}")`;

/** fantasminha: o próprio boneco do jogador; `tam` = largura do boneco */
export function Fantasma({ sala, id, tam = 100 }: { sala: VistaSala; id: string; tam?: number }) {
  return (
    <span class="pr-fantasma" style={{ width: tam + 'px', height: tam + 'px' }} aria-hidden="true">
      <span class="pr-fantasma-corpo" style={{ maskImage: ONDAS, WebkitMaskImage: ONDAS }}>
        <Avatar n={avatarDe(sala, id)} tam={tam} />
      </span>
    </span>
  );
}

/** física de quem flutua: cada um vai em linha reta, ressalta nas bordas (tipo DVD) e choca com os outros
 *  (círculos de massa igual). Escreve só `transform` direto no DOM em cada frame: sem re-render, não trava. */
type Corpo = { x: number; y: number; vx: number; vy: number; w: number };
const LARG = 120;
const RAIO = 52;
/** `soBordas` (ecrã do MAR, 18/12): só ressaltam nas bordas do ecrã (nem no cenário nem uns nos outros) */
export function useFlutuar(caixa: { current: HTMLDivElement | null }, ids: string[], soBordas = false) {
  const corpos = useRef(new Map<string, Corpo>());
  const chave = ids.join(',');
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const nos = [...el.querySelectorAll<HTMLElement>('.pr-flutua')];
    const { width: W, height: H } = el.getBoundingClientRect();
    const xMax = Math.max(1, W - LARG);
    const [yMin, yMax] = soBordas ? [0, Math.max(1, H - (nos[0]?.offsetHeight || 110))] : [40, Math.max(41, H - 150)];
    // quem chega agora entra espalhado numa grelha (abaixo do cabeçalho); velocidades lentas e diferentes
    const y0 = soBordas ? Math.min(yMax, 70) : yMin;
    ids.forEach((id, k) => {
      if (corpos.current.has(id)) return;
      const ang = k * 2.39 + 0.6;
      const vel = 16 + ((k * 7) % 5) * 4;
      corpos.current.set(id, { x: ((k % 3) + 0.2) * (xMax / 3), y: y0 + (Math.floor(k / 3) % 5) * ((yMax - y0) / 5), vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, w: 0.6 + (k % 4) * 0.15 });
    });
    const lista = ids.map((id) => corpos.current.get(id)!);
    const pinta = (t: number) =>
      lista.forEach((c, k) => {
        if (nos[k]) nos[k].style.transform = `translate(${c.x}px, ${c.y}px) rotate(${8 * Math.sin((t / 1000) * c.w + k)}deg)`;
      });
    const parado = document.documentElement.classList.contains('sem-anim') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    pinta(0);
    if (parado) return;
    let antes = performance.now();
    let pedido = requestAnimationFrame(function passo(agora) {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      for (const c of lista) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.x < 0 || c.x > xMax) {
          c.vx = -c.vx;
          c.x = Math.min(xMax, Math.max(0, c.x));
        }
        if (c.y < yMin || c.y > yMax) {
          c.vy = -c.vy;
          c.y = Math.min(yMax, Math.max(yMin, c.y));
        }
      }
      for (let i = 0; !soBordas && i < lista.length; i++)
        for (let j = i + 1; j < lista.length; j++) {
          const a = lista[i];
          const b = lista[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d >= 2 * RAIO) continue;
          const nx = dx / d;
          const ny = dy / d;
          const sobra = (2 * RAIO - d) / 2;
          a.x -= nx * sobra;
          a.y -= ny * sobra;
          b.x += nx * sobra;
          b.y += ny * sobra;
          // choque elástico: trocam a velocidade na direção do choque (só se se aproximam)
          const vr = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (vr > 0) {
            a.vx -= vr * nx;
            a.vy -= vr * ny;
            b.vx += vr * nx;
            b.vy += vr * ny;
          }
        }
      pinta(agora);
      pedido = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(pedido);
  }, [chave, soBordas]); // só muda quando alguém novo cai ao mar
}

/** quem já caiu ao mar a jogar (quem saiu da party não fica fantasma) */
export const idsFantasmas = (v: VistaPirata) => v.fora.filter((f) => f.quando !== 'saiu').map((f) => f.id);

/** TV: os fantasmas flutuam por cima da cabine, soltos (sem apontar nem ligar a ninguém) */
export function FantasmasNoAr({ sala, v }: { sala: VistaSala; v: VistaPirata }) {
  const caixa = useRef<HTMLDivElement>(null);
  const ids = idsFantasmas(v);
  useFlutuar(caixa, ids);
  if (!ids.length) return null;
  return (
    <div class="pr-fantasmas" ref={caixa} aria-hidden="true">
      {ids.map((id) => (
        <div key={id} class="pr-flutua">
          <Fantasma sala={sala} id={id} tam={80} />
        </div>
      ))}
    </div>
  );
}

/** fim: o que cada fantasma fez (assombrou, votou, acertos e pontos) */
export function FantasmasFim({ sala, v }: { sala: VistaSala; v: VistaPirata }) {
  if (!v.fantasmas.length) return null;
  const nomes = (ids: string[]) => [...new Set(ids)].map((id) => nomeDe(sala, id)).join(', ');
  return (
    <div class="pr-hist pr-fant-fim">
      <b>{t('prFantasmasTit')}</b>
      {v.fantasmas.map((f) => {
        const partes = [
          f.assombrou.length ? t('prFantAssombrou', { nomes: nomes(f.assombrou.map((a) => a.alvo)) }) : '',
          f.votou.length ? t('prFantVotou', { nomes: nomes(f.votou.map((x) => x.alvo)) }) : '',
          f.acertou ? t('prFantAcertou') : '',
          f.vinganca ? t('prFantVinganca', { n: f.vinganca }) : '',
        ].filter(Boolean);
        return (
          <div key={f.id} class="pr-fant-linha">
            <Fantasma sala={sala} id={f.id} tam={24} />
            <span>
              <b>{nomeDe(sala, f.id)}</b>: {partes.length ? partes.join(' · ') : t('prFantNada')}
              {f.pontos > 0 && <em> {t('prPontos', { n: f.pontos })}</em>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
