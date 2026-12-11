/** ícones desenhados da Senha do Wi-Fi (sem emojis): traço preto grosso, cores chapadas; tamanho = 1em, alinhados ao texto */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#000', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'wf-ico' } as const;
const AMARELO = '#ffd23f';

/** chave do Criptógrafo */
export function IcoChave() {
  return (
    <svg {...P}>
      <path d="M46 54 L86 84 M70 72 l-8 10 M80 80 l-6 8" stroke-width="10" />
      <path d="M46 54 L86 84 M70 72 l-8 10 M80 80 l-6 8" stroke={AMARELO} stroke-width="4" />
      <circle cx="32" cy="38" r="22" fill={AMARELO} />
      <circle cx="28" cy="34" r="7" fill="#1b1747" />
    </svg>
  );
}

/** espião: chapéu e óculos escuros */
export function IcoEspiao() {
  return (
    <svg {...P}>
      <circle cx="50" cy="58" r="32" fill="#f6c89f" />
      <path d="M8 44 H92" stroke-width="8" />
      <path d="M22 44 L28 12 H72 L78 44 Z" fill="#3b3b4f" />
      <path d="M27 32 H73" stroke="#e5484d" stroke-width="7" />
      <rect x="24" y="52" width="22" height="13" rx="5" fill="#1b1b22" />
      <rect x="54" y="52" width="22" height="13" rx="5" fill="#1b1b22" />
      <path d="M46 57 H54" />
      <path d="M40 78 q10 5 20 0" fill="none" />
    </svg>
  );
}

/** cara com boca de fecho: segredo / ficar calado */
export function IcoFecho() {
  return (
    <svg {...P}>
      <circle cx="50" cy="50" r="42" fill={AMARELO} />
      <circle cx="36" cy="40" r="5" fill="#000" stroke="none" />
      <circle cx="64" cy="40" r="5" fill="#000" stroke="none" />
      <path d="M28 64 H72" stroke-width="6" />
      <path d="M35 58 v12 M44 58 v12 M53 58 v12 M62 58 v12" stroke-width="4" />
      <rect x="68" y="58" width="11" height="17" rx="3" fill="#c0c0c8" stroke-width="4" />
    </svg>
  );
}

/** cara a pensar */
export function IcoPensa() {
  return (
    <svg {...P}>
      <circle cx="50" cy="50" r="42" fill={AMARELO} />
      <circle cx="38" cy="38" r="5" fill="#000" stroke="none" />
      <circle cx="64" cy="38" r="5" fill="#000" stroke="none" />
      <path d="M28 26 q8 -6 16 -2 M56 24 q8 -4 16 2" fill="none" />
      <path d="M42 66 q10 -4 20 -2" fill="none" />
    </svg>
  );
}

/** olhos: olhar para a TV / ver */
export function IcoOlhos() {
  return (
    <svg {...P}>
      <ellipse cx="30" cy="50" rx="20" ry="28" fill="#fff" />
      <ellipse cx="70" cy="50" rx="20" ry="28" fill="#fff" />
      <circle cx="36" cy="56" r="9" fill="#000" stroke="none" />
      <circle cx="76" cy="56" r="9" fill="#000" stroke="none" />
    </svg>
  );
}

/** lápis: a escrever pistas */
export function IcoLapis() {
  return (
    <svg {...P}>
      <path d="M20 80 L26 60 L70 16 L84 30 L40 74 Z" fill={AMARELO} />
      <path d="M62 24 L76 38" />
      <path d="M20 80 L26 60 L40 74 Z" fill="#f6c89f" />
      <path d="M20 80 l3 -9 l6 6 Z" fill="#000" />
    </svg>
  );
}

/** ampulheta: à espera */
export function IcoAmpulheta() {
  return (
    <svg {...P}>
      <path d="M24 10 H76 M24 90 H76" stroke-width="9" />
      <path d="M30 12 Q30 40 50 50 Q70 40 70 12 Z" fill="#bfe8ff" />
      <path d="M30 88 Q30 60 50 50 Q70 60 70 88 Z" fill="#bfe8ff" />
      <path d="M36 86 Q40 70 50 66 Q60 70 64 86 Z" fill={AMARELO} stroke-width="3" />
    </svg>
  );
}

/** troféu */
export function IcoTrofeu() {
  return (
    <svg {...P}>
      <path d="M28 18 H22 a10 10 0 0 0 0 22 h8 M72 18 H78 a10 10 0 0 1 0 22 h-8" fill="none" />
      <path d="M26 12 H74 V36 a24 24 0 0 1 -48 0 Z" fill={AMARELO} />
      <path d="M44 60 h12 v14 h-12 Z" fill={AMARELO} />
      <rect x="30" y="74" width="40" height="16" rx="4" fill="#8a5a2b" />
    </svg>
  );
}

/** trocar (duas setas em roda) */
export function IcoTrocar() {
  return (
    <svg {...P} stroke-width="9" fill="none">
      <path d="M22 44 A30 30 0 0 1 76 32" />
      <path d="M78 56 A30 30 0 0 1 24 68" />
      <path d="M80 14 L78 34 L60 30" />
      <path d="M20 86 L22 66 L40 70" />
    </svg>
  );
}

/** sinal de Wi-Fi: histórico das pistas */
export function IcoWifi() {
  return (
    <svg {...P} stroke="currentColor" stroke-width="10" fill="none">
      <path d="M10 40 Q50 4 90 40" />
      <path d="M24 56 Q50 32 76 56" />
      <path d="M38 72 Q50 62 62 72" />
      <circle cx="50" cy="86" r="6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** aviso */
export function IcoAviso() {
  return (
    <svg {...P}>
      <path d="M50 8 L94 88 H6 Z" fill={AMARELO} />
      <path d="M50 36 V60" stroke-width="10" />
      <circle cx="50" cy="74" r="5" fill="#000" stroke="none" />
    </svg>
  );
}

/** certo (visto branco num círculo verde) */
export function IcoCerto() {
  return (
    <svg {...P}>
      <circle cx="50" cy="50" r="42" fill="#3cb371" />
      <path d="M28 52 L44 68 L74 34" stroke="#fff" stroke-width="12" fill="none" />
    </svg>
  );
}

/** visto sozinho (cor do texto): dentro de círculos e botões já coloridos */
export function IcoVisto() {
  return (
    <svg {...P} stroke="currentColor" stroke-width="16" fill="none">
      <path d="M20 52 L42 74 L80 28" />
    </svg>
  );
}

/** começar (triângulo) */
export function IcoPlay() {
  return (
    <svg {...P} stroke="none">
      <path d="M26 14 L84 50 L26 86 Z" fill="currentColor" />
    </svg>
  );
}
