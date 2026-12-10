/** ícones pequenos dos menus de jogos (telemóvel e TV), sem emojis: traço na cor do texto, tamanho 1em */
const svgP = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true } as const;

export const SvgRelogio = () => (
  <svg {...svgP} class="ico">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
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

export const SvgPlay = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="ico">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" />
  </svg>
);
