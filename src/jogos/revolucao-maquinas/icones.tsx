/* Ícones da Revolução das Máquinas: desenhados em traço de holograma (sem emojis; 04/12). Cor = currentColor, brilho na classe .rm-ic */

const TRACOS = {
  /** carta Update (antiga Reparação) e papel Tripulação: seta a rodar + seta para cima */
  update: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 3.5V9h-5.5" />
      <path d="M12 16.5V9M9 12l3-3 3 3" />
    </>
  ),
  /** carta Vírus (antiga Sabotagem) e papel Hacker: bola com espinhos */
  virus: (
    <>
      <circle cx="12" cy="12" r="5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((g) => {
        const a = (g * Math.PI) / 180;
        const c = Math.cos(a);
        const s = Math.sin(a);
        return (
          <g key={g}>
            <path d={`M${12 + 5 * c} ${12 + 5 * s}L${12 + 8.3 * c} ${12 + 8.3 * s}`} />
            <circle cx={12 + 9.4 * c} cy={12 + 9.4 * s} r="1.1" />
          </g>
        );
      })}
      <circle cx="10.4" cy="10.8" r="1" />
      <circle cx="13.6" cy="13.4" r="0.8" />
    </>
  ),
  /** papel IA Rebelde: cabeça de robô com antena */
  ia: (
    <>
      <rect x="5" y="8" width="14" height="11" rx="3" />
      <path d="M12 8V5.2M3 12v3.5M21 12v3.5M9.5 16.5h5" />
      <circle cx="12" cy="4" r="1.2" />
      <circle cx="9.3" cy="12.6" r="1.4" />
      <circle cx="14.7" cy="12.6" r="1.4" />
    </>
  ),
  /** poder Investigar: lupa */
  lupa: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5.5 5.5" />
    </>
  ),
  /** poder Espiar: olho */
  olho: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  /** poder Eleger: megafone */
  megafone: (
    <>
      <path d="M3 10v4h3.5L16 19V5L6.5 10Z" />
      <path d="M19 9.5a4 4 0 0 1 0 5M6.5 14l1.5 5.5h2.8L9.6 15" />
    </>
  ),
  /** poder Ejetar e "foste ejetado": foguete */
  foguete: (
    <>
      <path d="M12 2c3.4 2.4 5 6.3 5 10l-2 4H9l-2-4c0-3.7 1.6-7.6 5-10Z" />
      <circle cx="12" cy="9.5" r="1.8" />
      <path d="M7 12l-3 3.2V19l3.6-1.6M17 12l3 3.2V19l-3.6-1.6M10 19.2l2 2.8 2-2.8" />
    </>
  ),
  /** segredo (Comandante e Piloto a escolher às escondidas): cadeado */
  cadeado: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11M12 14.8v2.6" />
    </>
  ),
  /** falhas: raio */
  raio: <path d="M13 2L5 13.5h6L10 22l8-11.5h-6Z" />,
  /** falhas (barra fina): bateria */
  bateria: (
    <>
      <rect x="2.5" y="7" width="16.5" height="10" rx="2" />
      <path d="M21.5 10.5v3M6.5 10v4M10.5 10v4" />
    </>
  ),
  /** Comandante (líder): estrela */
  estrela: <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z" />,
  /** Piloto (sublíder): volante */
  volante: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M3.4 10.5h6.2M14.4 10.5h6.2M12 14.6V21" />
    </>
  ),
  /** já votou / já viu: visto */
  certo: <path d="M5 12.5l4.5 4.5L19 7.5" />,
} as const;

export type IconeNome = keyof typeof TRACOS;

/** ícone em traço; `tam` em px ou em (por omissão 1.1em, alinhado com o texto); x/y para usar dentro de outro SVG */
export function Icone({ nome, tam = '1.1em', x, y, class: cls }: { nome: IconeNome; tam?: number | string; x?: number; y?: number; class?: string }) {
  return (
    <svg class={'rm-ic' + (cls ? ' ' + cls : '')} viewBox="0 0 24 24" width={tam} height={tam} x={x} y={y} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {TRACOS[nome]}
    </svg>
  );
}

/** firewall: muro de tijolos com chamas por cima (onde se queimam as cartas) */
export function Firewall({ class: cls }: { class?: string }) {
  return (
    <svg class={cls} viewBox="0 0 120 70" aria-hidden="true" stroke="#000" stroke-width="3" stroke-linejoin="round">
      <g class="tm-chamas">
        <path d="M18 36c-6-10 2-16 0-28 10 6 14 16 12 28Z" fill="#ff9f1c" />
        <path d="M44 36c-8-12 4-20 2-34 12 8 16 22 12 34Z" fill="#ff9f1c" />
        <path d="M72 36c-6-12 4-18 2-30 12 8 14 20 10 30Z" fill="#ff9f1c" />
        <path d="M96 36c-5-9 2-15 1-24 9 6 12 15 9 24Z" fill="#ff9f1c" />
        <path d="M48 36c-3-7 3-11 2-18 6 5 8 12 5 18Z" fill="#ffe066" stroke-width="2" />
        <path d="M76 36c-3-6 2-10 2-16 6 5 7 11 4 16Z" fill="#ffe066" stroke-width="2" />
      </g>
      <defs>
        <linearGradient id="tm-fogo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe066" />
          <stop offset="0.45" stop-color="#ff9f1c" />
          <stop offset="1" stop-color="#e8452c" />
        </linearGradient>
      </defs>
      <rect x="6" y="36" width="108" height="30" rx="3" fill="url(#tm-fogo)" />
      <path d="M6 51h108M30 36v15M58 36v15M86 36v15M18 51v15M44 51v15M72 51v15M100 51v15" fill="none" stroke-width="2.4" />
    </svg>
  );
}
