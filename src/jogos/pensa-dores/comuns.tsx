import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { avatarDe, nomeDe } from '../5050/tv';
import { multiplicador, type Pergunta, type ResOpcao, type VistaPensa } from './regras';
import './pensa.css';

/** visual "Balões de pensamento" (info/jogos/respostas-rapidas.md → Design novo) */
export const LETRAS = 'ABCDEFGHIJKLMNOP';
/** cor da "cabeça" de cada resposta do duelo (A coral, B azul, C amarelo) */
export const CORES = ['#f0907a', '#5fa8f0', '#f5c542'];

/** classe de tamanho de letra para respostas compridas (até 150 caracteres) */
export function comp(s: string): string {
  return s.length > 90 ? ' muito' : s.length > 45 ? ' longo' : '';
}

export function textoP(p: Pergunta | undefined, sala: VistaSala): string {
  return p ? (sala.idioma === 'en' ? p.en : p.pt) : '';
}

export function Topo({ v, agora, extra }: { v: VistaPensa; agora: () => number; extra?: preact.ComponentChildren }) {
  const final = v.fase.startsWith('final');
  return (
    <div class="topo">
      <span>
        {final ? t('pdRondaFinal') : t('ronda', { n: v.ronda, t: v.def.rondas })}
        {!final && v.fase === 'escrever' && multiplicador(v) > 1 ? ' · ' + t('pdRondaDupla') : ''}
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

/** boneco num círculo branco (+ anel de cor e ✓ opcionais) */
export function Circulo({ sala, id, tam, ok, anel }: { sala: VistaSala; id: string; tam: number; ok?: boolean; anel?: string }) {
  return (
    <span class={'pd-circulo' + (anel ? ' anel' : '')} style={{ width: `${tam}px`, height: `${tam}px`, borderColor: anel }}>
      <Avatar n={avatarDe(sala, id)} tam={Math.round(tam * 0.74)} />
      {ok && <i class="pd-ok">✓</i>}
    </span>
  );
}

/** "?" colorido: a cabeça anónima de quem pensou a resposta */
export function Cabeca({ i, tam }: { i: number; tam: number }) {
  return (
    <span class="pd-cabeca" style={{ width: `${tam}px`, height: `${tam}px`, background: CORES[i % CORES.length], fontSize: `${Math.round(tam * 0.7)}px` }}>
      ?
    </span>
  );
}

// nuvem: 10 círculos à volta de uma elipse (viewBox 100×60, estica com a caixa)
const BOLAS = Array.from({ length: 10 }, (_, k) => {
  const a = (k / 10) * Math.PI * 2;
  return { cx: 50 + Math.cos(a) * 32, cy: 30 + Math.sin(a) * 13, r: 16 };
});

/** balão de pensamento (texto ao centro); `cauda` põe as bolinhas por baixo, à esquerda ou à direita */
export function Nuvem({ children, class: c = '', cauda, onClick, disabled }: { children: preact.ComponentChildren; class?: string; cauda?: 'esq' | 'dir'; onClick?: () => void; disabled?: boolean }) {
  const corpo = (
    <>
      <svg class="pd-nuvem-svg" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        {BOLAS.map((b, k) => (
          <ellipse key={'t' + k} class="tr" cx={b.cx} cy={b.cy} rx={b.r} ry={b.r} />
        ))}
        {BOLAS.map((b, k) => (
          <ellipse key={'f' + k} cx={b.cx} cy={b.cy} rx={b.r} ry={b.r} />
        ))}
        <ellipse cx="50" cy="30" rx="36" ry="18" />
      </svg>
      {cauda && (
        <span class={'pd-cauda ' + cauda} aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      <span class="pd-nuvem-txt">{children}</span>
    </>
  );
  return onClick ? (
    <button class={'pd-nuvem ' + c} onClick={onClick} disabled={disabled}>
      {corpo}
    </button>
  ) : (
    <div class={'pd-nuvem ' + c}>{corpo}</div>
  );
}

/** quem votou: bonecos pequenos (ou só o número, se "mostrar votos" estiver desligado) */
export function Votos({ sala, o, mostrar, tam = 44 }: { sala: VistaSala; o: ResOpcao; mostrar: boolean; tam?: number }) {
  if (!mostrar) return <span class="pd-conta">{o.votos.length}</span>;
  return (
    <span class="pd-votos">
      {o.votos.map((id, i) => (
        <span key={id + i} class="cair">
          <Circulo sala={sala} id={id} tam={tam} />
        </span>
      ))}
    </span>
  );
}

/** autor revelado: boneco com anel + nome + pontos (+ "Arrasou!") */
export function Autor({ sala, o, tam = 56, cor }: { sala: VistaSala; o: ResOpcao; tam?: number; cor?: string }) {
  return (
    <div class="pd-autor">
      <Circulo sala={sala} id={o.autor} tam={tam} anel={cor} />
      <span class="pd-nome">{nomeDe(sala, o.autor)}</span>
      <b class={'pd-pontos' + (o.pontos > 0 ? ' ganhou' : '')}>+{o.pontos}</b>
      {o.arrasou && <span class="pd-arrasou">{t('pdArrasou')}</span>}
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
