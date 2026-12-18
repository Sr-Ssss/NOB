/** ícones pequenos dos menus de jogos (telemóvel e TV), sem emojis: traço na cor do texto, tamanho 1em */
const svgP = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true } as const;

export const SvgRelogio = () => (
  <svg {...svgP} class="ico">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

/** menu de jogos (18/12), à esquerda do tempo: olho = a plateia participa (vota); olho com risco vermelho = não participa */
export const SvgPlateiaJogo = ({ tem, titulo }: { tem: boolean; titulo: string }) => (
  <svg {...svgP} class="ico" aria-hidden={undefined} role="img">
    <title>{titulo}</title>
    <path d="M2 12c2.5-4.5 6-6.5 10-6.5s7.5 2 10 6.5c-2.5 4.5-6 6.5-10 6.5S4.5 16.5 2 12z" />
    <circle cx="12" cy="12" r="2.8" />
    {!tem && <path d="M4 20 20 4" stroke="#e5484d" stroke-width="3" />}
  </svg>
);

export const SvgPessoas = () => (
  <svg {...svgP} class="ico">
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.8 3.5 5.7" />
  </svg>
);

export const SvgDado = () => (
  <svg {...svgP} class="ico">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
  </svg>
);

export const SvgTaca = () => (
  <svg {...svgP} class="ico">
    <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
    <path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8" />
  </svg>
);

export const SvgTv = () => (
  <svg {...svgP} class="ico">
    <rect x="3" y="6" width="18" height="13" rx="2.5" />
    <path d="M8 2.5l4 3.5 4-3.5" />
  </svg>
);

/** sinal de alerta (triângulo com !), para a placa de "não dá para jogar" */
export const SvgAlerta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" class="ico">
    <path d="M12 2.8 1.8 20.6h20.4z" fill="#ffd25a" stroke="#26215c" stroke-width="2" stroke-linejoin="round" />
    <path d="M12 9v5.2" stroke="#26215c" stroke-width="2.6" stroke-linecap="round" />
    <circle cx="12" cy="17.4" r="1.4" fill="#26215c" />
  </svg>
);

/**
 * robô dos bots: olhos verdes acesos quando a IA está ligada (joga sozinho, src/core/ia.ts),
 * pretos sem luz quando está desligada
 */
export const SvgRobo = ({ ligado }: { ligado: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" class={'ico robo' + (ligado ? ' ligado' : '')}>
    <path d="M12 2.5v3" stroke="#26215c" stroke-width="2" stroke-linecap="round" />
    <circle cx="12" cy="2.6" r="1.6" fill={ligado ? '#3ee07a' : '#3a3550'} stroke="#26215c" stroke-width="1" />
    <rect x="3.5" y="6" width="17" height="14" rx="4" fill="#c9c6dd" stroke="#26215c" stroke-width="2" />
    <rect x="1.5" y="10.5" width="2.5" height="5" rx="1" fill="#26215c" />
    <rect x="20" y="10.5" width="2.5" height="5" rx="1" fill="#26215c" />
    {ligado && <circle cx="8.6" cy="12" r="3.4" fill="#3ee07a" opacity="0.35" />}
    {ligado && <circle cx="15.4" cy="12" r="3.4" fill="#3ee07a" opacity="0.35" />}
    <circle cx="8.6" cy="12" r="2.1" fill={ligado ? '#3ee07a' : '#111'} stroke="#26215c" stroke-width="0.8" />
    <circle cx="15.4" cy="12" r="2.1" fill={ligado ? '#3ee07a' : '#111'} stroke="#26215c" stroke-width="0.8" />
    {ligado && <circle cx="9.2" cy="11.4" r="0.6" fill="#eafff1" />}
    {ligado && <circle cx="16" cy="11.4" r="0.6" fill="#eafff1" />}
    <path d="M9 16.6h6" stroke="#26215c" stroke-width="1.8" stroke-linecap="round" />
  </svg>
);

/** marca por cima de um boneco: coroa no líder, robô nos bots (olhos conforme a IA), ✓ em quem está pronto */
/** `verCafe` (18/12): só o líder vê quem é café com leite; nem o próprio sabe (evita queixas) */
export function marcaJogador(j: { id: string; bot?: boolean; ia?: boolean; pronto?: boolean; plateia?: boolean; cafe?: boolean }, vipId: string | null | undefined, verCafe = false) {
  if (j.id === vipId) return <SvgCoroa />;
  if (j.bot) return <SvgRobo ligado={!!j.ia} />;
  if (j.plateia) return <SvgOlho />;
  if (j.cafe && verCafe) return <SvgCafe />;
  return j.pronto ? '✓' : undefined;
}

/** plateia (17/12): só vota */
export const SvgOlho = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" class="ico">
    <path d="M2 12c2.5-4.5 6-6.5 10-6.5s7.5 2 10 6.5c-2.5 4.5-6 6.5-10 6.5S4.5 16.5 2 12z" fill="#fff" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
    <circle cx="12" cy="12" r="3.4" fill="#ff7a59" stroke="#26215c" stroke-width="1.6" />
  </svg>
);

/** café com leite (17/12): chávena com vapor */
export const SvgCafe = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" class="ico">
    <path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#fff3d6" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16.5" fill="none" stroke="#26215c" stroke-width="1.8" stroke-linecap="round" />
    <path d="M8 3.5c-1 1 1 2 0 3.5M12 3.5c-1 1 1 2 0 3.5" fill="none" stroke="#f0997b" stroke-width="1.6" stroke-linecap="round" />
  </svg>
);

/** coroa do líder (no lugar do emoji) */
export const SvgCoroa = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" class="ico">
    <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd25a" stroke="#26215c" stroke-width="1.8" stroke-linejoin="round" />
    <circle cx="12" cy="14.5" r="1.5" fill="#f0997b" />
  </svg>
);

export const SvgSeta = () => (
  <svg {...svgP} class="ico">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const SvgLapis = () => (
  <svg {...svgP} class="ico">
    <path d="M4 20l1-5L16 4l4 4L9 19z" />
    <path d="M14 6l4 4" />
  </svg>
);

export const SvgComando = () => (
  <svg {...svgP} class="ico">
    <rect x="7" y="2.5" width="10" height="19" rx="3" />
    <circle cx="12" cy="8" r="2" />
    <path d="M10 13.5h.01M14 13.5h.01M10 17h.01M14 17h.01" />
  </svg>
);

export const SvgEngrenagem = () => (
  <svg {...svgP} class="ico">
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="8" stroke-width="4" stroke-linecap="butt" stroke-dasharray="3.14 3.14" />
    <circle cx="12" cy="12" r="2.2" />
  </svg>
);

export const SvgLivro = () => (
  <svg {...svgP} class="ico">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
    <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
  </svg>
);

export const SvgHistorico = () => (
  <svg {...svgP} class="ico">
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3 3.5V8h4.5M12 8v4l3 2" />
  </svg>
);

/* Configurações (10/12) */
export const SvgGlobo = () => (
  <svg {...svgP} class="ico">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
  </svg>
);

export const SvgToque = () => (
  <svg {...svgP} class="ico">
    <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11l4 .8a2 2 0 0 1 1.6 2.2l-.6 4.5a2 2 0 0 1-2 1.7h-4.5a2 2 0 0 1-1.6-.8L5.5 15a1.4 1.4 0 0 1 2-2L9 14.5" />
    <path d="M5.5 6.5a5 5 0 0 1 10 0" />
  </svg>
);

export const SvgLetra = () => (
  <svg {...svgP} class="ico">
    <path d="M2.5 19L8 5l5.5 14M4.5 14h7" />
    <path d="M15.5 12.5a3 3 0 0 1 5.5 1.5v5M21 16.5c-1.5-1-5.5-1-5.5 1a1.8 1.8 0 0 0 3.5.5" />
  </svg>
);

export const SvgCadeado = () => (
  <svg {...svgP} class="ico">
    <rect x="4.5" y="10.5" width="15" height="11" rx="2.5" />
    <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2.5" />
  </svg>
);

export const SvgAntena = () => (
  <svg {...svgP} class="ico">
    <path d="M12 12v9M8.5 8.5a5 5 0 0 1 7 0M5.5 5.5a9 9 0 0 1 13 0" />
    <circle cx="12" cy="12" r="1.2" />
  </svg>
);

export const SvgSom = () => (
  <svg {...svgP} class="ico">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
);

export const SvgVibrar = () => (
  <svg {...svgP} class="ico">
    <rect x="8" y="3.5" width="8" height="17" rx="2" />
    <path d="M4.5 8.5v7M19.5 8.5v7M2 10.5v3M22 10.5v3" />
  </svg>
);

export const SvgAnimar = () => (
  <svg {...svgP} class="ico">
    <circle cx="15" cy="12" r="5" />
    <path d="M3 9h4M2 12h5M3 15h4" />
  </svg>
);

export const SvgSegue = () => (
  <svg {...svgP} class="ico">
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const SvgPlay = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="ico">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" />
  </svg>
);

/** triângulo cheio (setas do comando, "seguinte"): `rot` em graus, 0 = direita */
export const SvgTri = ({ rot = 0 }: { rot?: number }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="ico" style={{ transform: `rotate(${rot}deg)` }}>
    <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" />
  </svg>
);

export const SvgPausa = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="ico">
    <rect x="5.5" y="4.5" width="4.5" height="15" rx="1.2" />
    <rect x="14" y="4.5" width="4.5" height="15" rx="1.2" />
  </svg>
);

/** seta em U para trás (voltar) */
export const SvgVoltar = () => (
  <svg {...svgP} class="ico">
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
  </svg>
);
