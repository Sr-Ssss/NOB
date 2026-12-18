import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { avatarDe, nomeDe } from '../5050/tv';
import { multiplicador, type Pergunta, type ResOpcao, type VistaPensa } from './regras';
import { useRef, useState } from 'preact/hooks';
import { useEncaixar } from '../../ui/encaixar';
import '@fontsource/luckiest-guy/latin-400.css';
import './pensa.css';

/** visual "Balões de pensamento" (info/jogos/respostas-rapidas.md → Design novo) */
/** texto de uma pergunta no idioma da sala */
export function textoP(p: Pergunta | undefined, sala: VistaSala): string {
  return p ? (sala.idioma === 'en' ? p.en : p.pt) : '';
}

/** "1 / 3" */
export function Numero({ i, n }: { i: number; n: number }) {
  return (
    <p class="pd-n">
      <span class="pd-pilula">
        {i + 1} / {n}
      </span>
    </p>
  );
}

export function Topo({ v, agora, extra }: { v: VistaPensa; agora: () => number; extra?: preact.ComponentChildren }) {
  return (
    <div class="topo">
      <span>
        {t('ronda', { n: v.ronda, t: v.def.rondas })}
        {v.fase !== 'fim' && v.fase !== 'placar' && multiplicador(v) > 1 ? ' · ' + t('pdRondaDupla') : ''}
      </span>
      {extra}
      {v.fase !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
    </div>
  );
}

/** relógio redondo no canto da TV */
export function Relogio({ v, agora }: { v: VistaPensa; agora: () => number }) {
  if (v.fase === 'fim') return null;
  return (
    <div class="pd-relogio">
      <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />
    </div>
  );
}

/** boneco solto, do tamanho todo (18/12: já sem o círculo branco à volta) + ✓ opcional */
export function Circulo({ sala, id, tam, ok }: { sala: VistaSala; id: string; tam: number; ok?: boolean }) {
  return (
    <span class="pd-circulo" style={{ width: `${tam}px`, height: `${tam}px` }}>
      <Avatar n={avatarDe(sala, id)} tam={tam} />
      {ok && <i class="pd-ok">✓</i>}
    </span>
  );
}

// nuvem: 10 lombas à volta de uma elipse (viewBox 100×60, estica com a caixa); as lombas dão a volta devagar
// à elipse (SMIL, cada uma desfasada 1/10 da volta: à partida ficam onde estavam antes)
const N_BOLAS = 10;
const R_BOLA = 16;
const ORBITA = 'M82 30A32 13 0 1 1 18 30A32 13 0 1 1 82 30';
const VOLTA_S = 40;
const BOLAS = Array.from({ length: N_BOLAS }, (_, k) => `${(-k * VOLTA_S) / N_BOLAS}s`);

function Bola({ comeca, tr }: { comeca: string; tr?: boolean }) {
  return (
    <ellipse class={tr ? 'tr' : undefined} cx="0" cy="0" rx={R_BOLA} ry={R_BOLA}>
      {/* `path` falta nos tipos do Preact: vai por spread */}
      <animateMotion {...{ path: ORBITA }} dur={`${VOLTA_S}s`} begin={comeca} repeatCount="indefinite" />
    </ellipse>
  );
}

/** balão de pensamento (texto ao centro, do maior tamanho que couber: src/ui/encaixar.ts; menos no `mini`); `cauda` põe as bolinhas por baixo, à esquerda ou à direita */
export function Nuvem({ children, class: c = '', cauda, onClick, disabled }: { children: preact.ComponentChildren; class?: string; cauda?: 'esq' | 'dir'; onClick?: () => void; disabled?: boolean }) {
  const caixa = useRef<HTMLElement | null>(null);
  const txt = useRef<HTMLElement | null>(null);
  useEncaixar(caixa, txt, !/\bmini\b/.test(c));
  const corpo = (
    <>
      <svg class="pd-nuvem-svg" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        {BOLAS.map((b, k) => (
          <Bola key={'t' + k} comeca={b} tr />
        ))}
        {BOLAS.map((b, k) => (
          <Bola key={'f' + k} comeca={b} />
        ))}
        <ellipse cx="50" cy="30" rx="36" ry="18" />
      </svg>
      {cauda && (
        <span class={'pd-cauda ' + cauda} aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      <span class="pd-nuvem-txt" ref={txt}>{children}</span>
    </>
  );
  // sobe/desce leve, cada balão no seu tempo (pensa.css: pd-flutua)
  const [atraso] = useState(() => `${(-Math.random() * 4).toFixed(2)}s`);
  return onClick ? (
    <button class={'pd-nuvem ' + c} style={{ '--pd-atraso': atraso }} onClick={onClick} disabled={disabled} ref={(e) => { caixa.current = e; }}>
      {corpo}
    </button>
  ) : (
    <div class={'pd-nuvem ' + c} style={{ '--pd-atraso': atraso }} ref={(e) => { caixa.current = e; }}>{corpo}</div>
  );
}

/** quem votou: bonecos encavalitados (até MAX_VOTOS, depois "+n"; ou só o número, se "mostrar votos" estiver desligado) */
const MAX_VOTOS = 6;
export function Votos({ sala, o, mostrar, tam = 44 }: { sala: VistaSala; o: ResOpcao; mostrar: boolean; tam?: number }) {
  if (!mostrar) return <span class="pd-conta">{o.votos.length}</span>;
  const mais = o.votos.length - MAX_VOTOS;
  return (
    <span class="pd-votos">
      {o.votos.slice(0, mais > 0 ? MAX_VOTOS - 1 : MAX_VOTOS).map((id, i) => (
        <span key={id + i} class="cair">
          <Circulo sala={sala} id={id} tam={tam} />
        </span>
      ))}
      {mais > 0 && <b class="pd-mais">+{mais + 1}</b>}
    </span>
  );
}

/** autor revelado: boneco + nome e pontos por baixo (+ "Arrasou!") */
export function Autor({ sala, o, tam = 56 }: { sala: VistaSala; o: ResOpcao; tam?: number }) {
  return (
    <div class="pd-autor">
      <Circulo sala={sala} id={o.autor} tam={tam} />
      <span class="pd-autor-txt">
        <span class="pd-nome">{nomeDe(sala, o.autor)}</span>
        <span>
          <b class={'pd-pontos' + (o.pontos > 0 ? ' ganhou' : '')}>+{o.pontos}</b>
          {o.arrasou && <span class="pd-arrasou">{t('pdArrasou')}</span>}
        </span>
      </span>
    </div>
  );
}

/** revelar (TV e tel): o balão só com a resposta; por baixo, o autor e quem votou nela (18/12: maiores, fora do balão) */
export function Revelada({ sala, o, semAdversario, mostrar, tam, perdeu }: { sala: VistaSala; o: ResOpcao; semAdversario: boolean; mostrar: boolean; tam: number; perdeu?: boolean }) {
  return (
    <div class={'pd-revelada' + (perdeu ? ' perdeu' : '')} style={{ '--tam': `${tam}px` }}>
      <Nuvem>{o.texto}</Nuvem>
      <div class="pd-rodape">
        <Autor sala={sala} o={o} tam={tam} />
        {!semAdversario && <Votos sala={sala} o={o} mostrar={mostrar} tam={Math.round(tam * 0.8)} />}
      </div>
    </div>
  );
}

export function PlacarPensa({ sala, v, tv = false }: { sala: VistaSala; v: VistaPensa; tv?: boolean }) {
  return <PodioEscada sala={sala} podio={v.podio} tv={tv} />;
}

/** "Fim! X venceu!" (ou só "Fim de jogo!" sem pódio) */
export function frasePensa(sala: VistaSala, v: VistaPensa): string {
  const p = v.podio[0];
  return p ? t('mlVenceu', { nome: nomeDe(sala, p.id) }) : t('fim');
}
