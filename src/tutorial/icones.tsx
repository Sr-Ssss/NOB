/** ícones desenhados dos tutoriais (sem emojis): traço preto grosso, cores chapadas; tamanho = 1em */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#000', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

/** cadeado fechado */
export function IcoCadeado() {
  return (
    <svg {...P}>
      <path d="M30 46 V32 a20 20 0 0 1 40 0 V46" fill="none" stroke-width="9" />
      <rect x="18" y="44" width="64" height="48" rx="10" fill="#ffd23f" />
      <circle cx="50" cy="64" r="6" fill="#000" stroke="none" />
      <path d="M50 66 V78" stroke-width="7" />
    </svg>
  );
}

/** ficha de erro do jogo: X vermelho (vai dentro do círculo branco da ficha) */
export function IcoErro() {
  return (
    <svg {...P} stroke-width="22">
      <path d="M24 24 L76 76 M76 24 L24 76" />
      <path d="M24 24 L76 76 M76 24 L24 76" stroke="#e5484d" stroke-width="12" />
    </svg>
  );
}

/** ficha de interceção do jogo: alvo vermelho e branco com um dardo */
export function IcoAlvo() {
  return (
    <svg {...P} stroke-width="4">
      <circle cx="46" cy="54" r="40" fill="#e5484d" />
      <circle cx="46" cy="54" r="28" fill="#fff" />
      <circle cx="46" cy="54" r="16" fill="#e5484d" />
      <circle cx="46" cy="54" r="5" fill="#fff" />
      <path d="M46 54 L84 16" stroke-width="7" />
      <path d="M78 10 L92 8 L90 22 L82 22 L78 18 Z" fill="#3cb371" stroke-width="3" />
    </svg>
  );
}

/** troféu */
export function IcoTrofeu() {
  return (
    <svg {...P}>
      <path d="M28 18 H22 a10 10 0 0 0 0 22 h8 M72 18 H78 a10 10 0 0 1 0 22 h-8" fill="none" />
      <path d="M26 12 H74 V36 a24 24 0 0 1 -48 0 Z" fill="#ffd23f" />
      <path d="M44 60 h12 v14 h-12 Z" fill="#ffd23f" />
      <rect x="30" y="74" width="40" height="16" rx="4" fill="#8a5a2b" />
      <path d="M38 22 v12" stroke="#fff" stroke-width="5" />
    </svg>
  );
}

/** botões do leitor */
export function IcoSeta({ dir }: { dir: 'esq' | 'dir' }) {
  return (
    <svg {...P} stroke="none">
      <path d={dir === 'dir' ? 'M30 18 L82 50 L30 82 Z' : 'M70 18 L18 50 L70 82 Z'} fill="currentColor" />
    </svg>
  );
}

export function IcoPausa() {
  return (
    <svg {...P} stroke="none">
      <rect x="24" y="18" width="18" height="64" rx="4" fill="currentColor" />
      <rect x="58" y="18" width="18" height="64" rx="4" fill="currentColor" />
    </svg>
  );
}

export type Rosto = 'normal' | 'silencio' | 'preocupado' | 'espreita' | 'espiao' | 'contente' | 'pensa' | 'bravo';

/** pessoa simples (tipo foto de perfil vazia) com a cor da equipa; o rosto mostra o que sente/faz */
export function Pessoa({ cor, tam, rosto = 'normal' }: { cor: string; tam: number; rosto?: Rosto }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 100 100" aria-hidden="true" stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M12 97 Q12 58 50 58 Q88 58 88 97 Z" fill={cor} />
      <circle cx="50" cy="32" r="22" fill={cor} />
      <g stroke-width="3.5" fill="none">{ROSTOS[rosto]}</g>
    </svg>
  );
}

const OLHOS = (
  <>
    <circle cx="42" cy="30" r="3.2" fill="#000" stroke="none" />
    <circle cx="58" cy="30" r="3.2" fill="#000" stroke="none" />
  </>
);
const ROSTOS: Record<Rosto, preact.JSX.Element> = {
  normal: (
    <>
      {OLHOS}
      <path d="M43 40 q7 5 14 0" />
    </>
  ),
  contente: (
    <>
      <path d="M38 31 q4 -5 8 0 M54 31 q4 -5 8 0" />
      <path d="M41 38 q9 10 18 0 Z" fill="#fff" />
    </>
  ),
  /* sobrancelhas para baixo ao meio e boca em arco: bravo (acusador do Sem Juízo, pedido 10/12) */
  bravo: (
    <>
      <path d="M36 21 L47 26 M64 21 L53 26" stroke-width="4.5" />
      {OLHOS}
      <path d="M42 44 q8 -7 16 0" />
    </>
  ),
  /* olhos para cima e boca de lado: a pensar */
  pensa: (
    <>
      <circle cx="44" cy="27" r="3.2" fill="#000" stroke="none" />
      <circle cx="60" cy="27" r="3.2" fill="#000" stroke="none" />
      <path d="M38 20 q5 -3 9 0 M54 19 q5 -2 9 1" />
      <path d="M46 43 q5 -2 10 -1" />
    </>
  ),
  /* boca fechada com fecho éclair: "não digo nada" */
  silencio: (
    <>
      {OLHOS}
      <path d="M37 43 H63" stroke-width="4" />
      <path d="M41 39.5 v7 M46 39.5 v7 M51 39.5 v7 M56 39.5 v7" stroke-width="2.5" />
      <rect x="60" y="40" width="7" height="11" rx="2" fill="#ffd23f" stroke-width="2.5" />
    </>
  ),
  /* sobrancelhas levantadas, boca tremida e uma gota de suor */
  preocupado: (
    <>
      <path d="M36 23 L45 20 M64 23 L55 20" />
      {OLHOS}
      <path d="M41 43 q3 -3 6 0 q3 3 6 0 q3 -3 6 0" />
      <path d="M74 18 q4 7 0 10 q-4 -3 0 -10 Z" fill="#7cc8ff" stroke-width="2.5" />
    </>
  ),
  /* olhos meio fechados a olhar de lado e sorriso matreiro */
  espreita: (
    <>
      <ellipse cx="42" cy="30" rx="6" ry="4" fill="#fff" />
      <ellipse cx="58" cy="30" rx="6" ry="4" fill="#fff" />
      <circle cx="45" cy="30" r="2.4" fill="#000" stroke="none" />
      <circle cx="61" cy="30" r="2.4" fill="#000" stroke="none" />
      <path d="M35 25 L48 27 M52 27 L65 25" />
      <path d="M44 42 q8 3 13 -3" />
    </>
  ),
  /* óculos escuros de espião */
  espiao: (
    <>
      <path d="M32 27 H68" />
      <rect x="34" y="25" width="14" height="10" rx="4" fill="#1b1b22" />
      <rect x="52" y="25" width="14" height="10" rx="4" fill="#1b1b22" />
      <path d="M38 28 l4 0" stroke="#fff" stroke-width="2" />
      <path d="M44 43 q8 3 13 -3" />
    </>
  ),
};
