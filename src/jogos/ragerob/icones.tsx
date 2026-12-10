/**
 * Ícones do Ragerob (em vez de emojis, 10/12): traço preto grosso e cores vivas, como os robôs.
 * viewBox 24×24; tamanho = 1em por omissão (acompanha o texto).
 */
const P = { stroke: '#1a1a1a', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

const DESENHOS = {
  moeda: (
    <>
      <circle cx="12" cy="12" r="9" fill="#f2c230" {...P} />
      <circle cx="12" cy="12" r="5" fill="none" stroke="#b5851a" stroke-width="2" />
    </>
  ),
  certo: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#5fbf3a" {...P} />
      <path d="M7.5 12.5l3 3 6-7" fill="none" {...P} stroke="#fff" stroke-width="2.6" />
    </>
  ),
  /** raquete de leilão (dar entrada) */
  raquete: (
    <>
      <path d="M12 14v8" {...P} stroke-width="3" />
      <circle cx="12" cy="9" r="7" fill="#e0412b" {...P} />
      <circle cx="12" cy="9" r="3" fill="#efe2c4" {...P} stroke-width="1.5" />
    </>
  ),
  /** martelo de leilão */
  martelo: (
    <>
      <path d="M10 12l9 9" {...P} stroke-width="3.2" />
      <path d="M10 12l9 9" stroke="#a8703a" stroke-width="1.4" stroke-linecap="round" />
      <rect x="3" y="5" width="11" height="6" rx="1.5" fill="#a8703a" transform="rotate(45 8.5 8)" {...P} />
    </>
  ),
  troca: (
    <>
      <path d="M4 9h13l-3-3M20 15H7l3 3" fill="none" {...P} stroke="#f08a1c" stroke-width="2.6" />
    </>
  ),
  /** pancada (dano / KO) */
  pum: <path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z" fill="#f2c230" {...P} stroke-width="1.6" />,
  ampulheta: (
    <>
      <path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9" fill="#efe2c4" {...P} />
      <path d="M9 19h6l-3-3z" fill="#f2c230" />
    </>
  ),
  /** comando (conduzir) */
  comando: (
    <>
      <path d="M5 8h14a4 4 0 014 4v2a4 4 0 01-7 2.5H8A4 4 0 011 14v-2a4 4 0 014-4z" fill="#9aa3ab" {...P} />
      <path d="M6 11v4M4 13h4" {...P} />
      <circle cx="16.5" cy="12" r="1.3" fill="#e0412b" />
      <circle cx="19" cy="14" r="1.3" fill="#5ab8ff" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="13" r="8.5" fill="#efe2c4" {...P} />
      <path d="M12 8v5l3 2M10 2h4" fill="none" {...P} />
    </>
  ),
  taca: (
    <>
      <path d="M7 3h10v5a5 5 0 01-10 0z" fill="#f2c230" {...P} />
      <path d="M7 5H4a3 3 0 003 4M17 5h3a3 3 0 01-3 4M12 13v4M8 21h8l-1-4H9z" fill="none" {...P} />
      <path d="M8 21h8l-1-4H9z" fill="#a8703a" {...P} />
    </>
  ),
  /** caixa de ferramentas (inventário) */
  caixa: (
    <>
      <path d="M9 7V5h6v2" fill="none" {...P} />
      <rect x="2" y="7" width="20" height="13" rx="2" fill="#e0412b" {...P} />
      <path d="M2 12h20M10 11v3h4v-3" fill="none" {...P} />
    </>
  ),
  perigo: (
    <>
      <path d="M12 2.5L22.5 21h-21z" fill="#f2c230" {...P} />
      <path d="M12 9v5" {...P} stroke-width="2.6" />
      <circle cx="12" cy="17.5" r="1.4" fill="#1a1a1a" />
    </>
  ),
  ima: (
    <>
      <path d="M5 3h5v9a2 2 0 004 0V3h5v9a7 7 0 01-14 0z" fill="#e0412b" {...P} />
      <path d="M5 3h5v4H5zM14 3h5v4h-5z" fill="#c9cfd4" {...P} />
    </>
  ),
  parafuso: (
    <>
      <path d="M6 4h12l-2 4H8z" fill="#9aa3ab" {...P} />
      <path d="M9.5 8v13h5V8" fill="#c9cfd4" {...P} />
      <path d="M9.5 11l5 2M9.5 15l5 2" {...P} stroke-width="1.5" />
    </>
  ),
  fogo: <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-10z" fill="#f08a1c" {...P} />,
  raio: <path d="M13 2L4 14h7l-2 8 10-13h-7z" fill="#f2c230" {...P} />,
  vapor: <path d="M4 18c3 0 3-3 6-3s3 3 6 3 3-3 4-3M4 12c3 0 3-3 6-3s3 3 6 3 3-3 4-3M4 6c3 0 3-3 6-3s3 3 6 3" fill="none" {...P} stroke="#c9cfd4" stroke-width="2.4" />,
  carinha: (
    <>
      <circle cx="12" cy="12" r="9.5" fill="#f2c230" {...P} />
      <circle cx="9" cy="10" r="1.3" fill="#1a1a1a" />
      <circle cx="15" cy="10" r="1.3" fill="#1a1a1a" />
      <path d="M8 14.5c2 2.5 6 2.5 8 0" fill="none" {...P} />
    </>
  ),
  /** setas do comando (cheias, apontadas para cima; roda-se com `rodar`) */
  seta: <path d="M12 4l8 14H4z" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round" />,
} satisfies Record<string, preact.JSX.Element>;

export type IconeRr = keyof typeof DESENHOS;

export function Icone({ nome, tam = '1em', rodar = 0, titulo }: { nome: IconeRr; tam?: number | string; rodar?: number; titulo?: string }) {
  return (
    <svg
      class={'rr-icone rr-icone-' + nome}
      viewBox="0 0 24 24"
      width={tam}
      height={tam}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : 'true'}
      style={rodar ? { transform: `rotate(${rodar}deg)` } : undefined}
    >
      {DESENHOS[nome]}
    </svg>
  );
}

/** medalha do lugar (1.º ouro, 2.º prata, 3.º bronze, resto cinzento) com o número */
export function Medalha({ lugar, tam = '1.2em' }: { lugar: number; tam?: number | string }) {
  const cor = ['#f2c230', '#c9cfd4', '#c9813f'][lugar] ?? '#7d858d';
  return (
    <svg class="rr-icone rr-medalha" viewBox="0 0 24 24" width={tam} height={tam} role="img" aria-label={`${lugar + 1}º`}>
      <path d="M7 1l3 8M17 1l-3 8" {...P} stroke="#e0412b" stroke-width="3" />
      <circle cx="12" cy="15" r="7.5" fill={cor} {...P} />
      <text x="12" y="19" text-anchor="middle" font-size="11" font-weight="800" font-family="'Baloo 2', sans-serif" fill="#1a1a1a">
        {lugar + 1}
      </text>
    </svg>
  );
}

/** valor com a moeda desenhada */
export function Moeda({ n }: { n: number | string }) {
  return (
    <span class="rr-moeda">
      <Icone nome="moeda" /> {n}
    </span>
  );
}
