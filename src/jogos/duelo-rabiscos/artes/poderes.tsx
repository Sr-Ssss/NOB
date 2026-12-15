import { render, type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { menosAnimacoes, tocarParaMostrar, vibrar } from '../../../ui/acessibilidade';
import type { Poder } from '../criaturas';
import { TEXTO_PODER } from '../textos';
import { ARTE_EFEITO } from './efeitos';
import { Riscos, type Camada } from './lapis';
import './poderes.css';

/**
 * Símbolos dos poderes dos magos (15/12): no telemóvel os botões mostram o símbolo + custo em vez do nome.
 * Os que já têm arte de efeito (sono, escudo, fúria, +1 ataque, cópia = fantasma) reutilizam-na.
 */
export const ARTE_PODER: Record<Poder, Camada[]> = {
  // seta gorda a empurrar
  empurrao: [
    ['M10 38H50V18L90 50L50 82V62H10Z', '#ffb86b', 6],
    ['M18 50H40', undefined, 5],
  ],
  escudo: ARTE_EFEITO.escudo,
  // penso rápido: tira um ferimento
  retoque: [
    ['M18 68L68 18Q78 8 88 18Q98 28 86 38L36 88Q26 98 16 88Q6 78 18 68Z', '#ffdcc2', 6],
    ['M38 50L50 38L62 50L50 62Z', '#f3b994', 4],
    ['M30 62v0M38 70v0M62 30v0M70 38v0', undefined, 6],
  ],
  maisAtaque: ARTE_EFEITO.maisAtaque,
  // nuvem com raio
  tempestade: [
    ['M24 58Q8 58 10 44Q12 30 28 32Q32 14 52 16Q70 16 74 32Q92 30 92 46Q90 58 76 58Z', '#cfd6e6', 6],
    ['M52 50L36 76H50L42 96L70 64H56L66 50Z', '#f5c542', 5],
  ],
  copia: ARTE_EFEITO.fantasma,
  sono: ARTE_EFEITO.sono,
  furia: ARTE_EFEITO.furia,
  // muro de tijolos
  muralha: [
    ['M10 28H90V88H10Z', '#e08a5a', 6],
    ['M10 48H90M10 68H90M36 28V48M64 28V48M23 48V68M50 48V68M77 48V68M36 68V88M64 68V88', undefined, 4],
    ['M10 28V16H26V28M42 28V16H58V28M74 28V16H90V28', '#e08a5a', 6],
  ],
  // duas setas a trocar
  troca: [
    ['M20 46Q22 20 52 18Q66 18 74 28', undefined, 8],
    ['M64 18L86 32L62 42Z', '#b49cf0', 5],
    ['M80 54Q78 80 48 82Q34 82 26 72', undefined, 8],
    ['M36 82L14 68L38 58Z', '#b49cf0', 5],
  ],
};

/** o símbolo de um poder (decorativo: o nome fica no botão que o usa) */
export function SimboloPoder({ p, tam = 30, cls = '' }: { p: Poder; tam?: number; cls?: string }) {
  return (
    <svg class={'dr-simb-poder ' + cls} viewBox="0 0 100 100" width={tam} height={tam} aria-hidden="true">
      <Riscos c={ARTE_PODER[p]} />
    </svg>
  );
}

/** quanto tempo a segurar até abrir a explicação */
const SEGURAR_MS = 400;
let seq = 0;

/**
 * Botão de um poder: símbolo + o que vier em `children` (custo ou motivo).
 * Explicação (nome + efeito) num balão: rato por cima, ou segurar o dedo ~400 ms (largar não usa o poder).
 * Tocar num poder a cinzento abre/fecha o balão (com o porquê). "Tocar para mostrar" (Definições): não há segurar;
 * um poder livre abre o ecrã de usar, que já explica.
 */
export function BotaoPoder({ poder, motivo, usar, cls = '', children }: { poder: Poder; motivo: string | null; usar: () => void; cls?: string; children?: ComponentChildren }) {
  const [aberto, setAberto] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const segurou = useRef(false);
  const [id] = useState(() => 'dr-balao-' + ++seq);
  const parar = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => parar, []);
  const tocar = tocarParaMostrar();
  const { nome, efeito } = TEXTO_PODER[poder];
  return (
    <button
      type="button"
      class={'dr-poder dr-poder-simb ' + cls + (aberto ? ' balao-on' : '')}
      aria-disabled={motivo !== null}
      aria-label={nome + (motivo ? ': ' + motivo : '')}
      aria-describedby={id}
      onPointerDown={(e) => {
        segurou.current = false;
        if (tocar || e.pointerType === 'mouse') return;
        parar();
        timer.current = setTimeout(() => {
          segurou.current = true;
          setAberto(true);
          vibrar(15);
        }, SEGURAR_MS);
      }}
      onPointerUp={(e) => {
        parar();
        if (e.pointerType !== 'mouse' && segurou.current) setAberto(false);
      }}
      onPointerCancel={() => {
        parar();
        setAberto(false);
      }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setAberto(true)}
      onPointerLeave={(e) => {
        parar();
        // no toque o pointerleave vem logo a seguir ao largar: só o rato fecha aqui
        if (e.pointerType === 'mouse') setAberto(false);
      }}
      onFocus={(e) => (e.currentTarget as HTMLElement).matches(':focus-visible') && setAberto(true)}
      onBlur={() => setAberto(false)}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        // segurar só explica: o click que vem ao largar não usa o poder
        if (segurou.current) return void (segurou.current = false);
        // a cinzento: tocar abre/fecha a explicação (com o porquê)
        if (motivo) return setAberto(!aberto);
        usar();
      }}
    >
      <SimboloPoder p={poder} />
      {children}
      <span id={id} class="dr-balao-poder" role="tooltip" hidden={!aberto}>
        <b>{nome}</b> {efeito}
        {motivo && <em> ({motivo})</em>}
      </span>
    </button>
  );
}

const semAnimacao = () => menosAnimacoes() || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);

/** animação curta ao usar um poder: o símbolo cresce no meio do ecrã e some (fora da árvore, sobrevive ao ecrã mudar) */
export function lancarPoder(p: Poder) {
  if (typeof document === 'undefined' || semAnimacao()) return;
  const el = document.createElement('div');
  el.className = 'dr-poder-lanca dr-pl-' + p;
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  render(
    <>
      <span class="dr-pl-onda" />
      <SimboloPoder p={p} tam={140} />
    </>,
    el,
  );
  setTimeout(() => {
    render(null, el);
    el.remove();
  }, 1000);
}
