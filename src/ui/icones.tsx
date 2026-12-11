/**
 * Ícones da app comum (menus, sala, TV, pódio), sem emojis: autocolantes (borda branca + sombra, como no Se Vira!,
 * 50/50 e Senha do Wi-Fi) com traço escuro e cores vivas; 1.4em por defeito, seguem o font-size.
 */

const K = '#1d1b26';
const OURO = '#f5c542';
const VD = '#3aa35a';
const VM = '#e5484d';
const AZ = '#3e63dd';
const CINZA = '#c9c6dd';
const T = { stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

/** reflexo branco (dá volume) */
const brilho = (d: string) => <path d={d} fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" />;
/** traço grosso: contorno escuro por baixo + cor por cima */
const duplo = (d: string, cor: string) => (
  <>
    <path d={d} fill="none" stroke-width="18" />
    <path d={d} fill="none" stroke={cor} stroke-width="8" />
  </>
);
const cadeado = (arco: string, cor: string) => (
  <>
    {duplo(arco, CINZA)}
    <rect x="16" y="44" width="68" height="48" rx="12" fill={cor} />
    {brilho('M26 56v20')}
    <circle cx="50" cy="64" r="7" fill={K} stroke="none" />
    <path d="M50 66v12" stroke-width="8" />
  </>
);
const medalha = (fita: string, disco: string, n: string) => (
  <>
    {duplo('M30 6l20 34 20-34', fita)}
    <circle cx="50" cy="62" r="30" fill={disco} />
    {brilho('M32 52a20 20 0 0 1 10-10')}
    <text x="50" y="76" text-anchor="middle" font-size="40" font-weight="900" font-family="system-ui, sans-serif" fill={K} stroke="none">
      {n}
    </text>
  </>
);

const ICONES = {
  cadeado: cadeado('M30 46V32a20 20 0 0 1 40 0v14', OURO),
  aberto: cadeado('M30 46V24a20 20 0 0 1 40 0v4', '#7fd1a0'),
  coroa: (
    <>
      <path d="M12 36l20 20 18-34 18 34 20-20-8 50H20z" fill={OURO} />
      <path d="M20 76h60" fill="none" stroke-width="5" />
      <circle cx="12" cy="34" r="7" fill={OURO} />
      <circle cx="50" cy="18" r="7" fill={OURO} />
      <circle cx="88" cy="34" r="7" fill={OURO} />
      <circle cx="34" cy="70" r="5" fill={AZ} stroke-width="3" />
      <circle cx="50" cy="66" r="6" fill={VM} stroke-width="3" />
      <circle cx="66" cy="70" r="5" fill={VD} stroke-width="3" />
    </>
  ),
  // duas pessoas: a da frente sorri
  pessoas: (
    <>
      <circle cx="66" cy="30" r="15" fill="#b9a7ff" />
      <path d="M42 84c0-20 10-32 24-32s26 12 26 32z" fill="#b9a7ff" />
      <circle cx="38" cy="38" r="17" fill="#f0997b" />
      <path d="M8 92c0-22 13-34 30-34s30 12 30 34z" fill="#f0997b" />
      <path d="M32 40h.1M44 40h.1" stroke-width="7" />
      <path d="M33 47q5 4 10 0" fill="none" stroke-width="4" />
    </>
  ),
  // televisão contente
  tv: (
    <>
      <path d="M36 6l14 14 14-14" fill="none" />
      <rect x="8" y="20" width="84" height="62" rx="12" fill="#5b4fc9" />
      <rect x="18" y="30" width="64" height="42" rx="6" fill="#8fd3ff" />
      {brilho('M24 38q4-3 10-3')}
      <path d="M38 48h.1M62 48h.1" stroke-width="8" />
      <path d="M40 58q10 8 20 0" fill="none" stroke-width="5" />
      <path d="M30 82l-4 10M70 82l4 10" />
    </>
  ),
  dado: (
    <g transform="rotate(-10 50 50)">
      <rect x="12" y="12" width="76" height="76" rx="18" fill="#fff" />
      <g stroke="none" fill={VM}>
        <circle cx="32" cy="32" r="8" />
        <circle cx="68" cy="32" r="8" />
        <circle cx="50" cy="50" r="8" />
        <circle cx="32" cy="68" r="8" />
        <circle cx="68" cy="68" r="8" />
      </g>
    </g>
  ),
  taca: (
    <>
      <path d="M28 14h44v26a22 22 0 0 1-44 0z" fill={OURO} />
      <path d="M28 22H14q0 22 18 26M72 22h14q0 22-18 26" fill="none" />
      <path d="M44 62h12v14H44z" fill={OURO} />
      <rect x="28" y="76" width="44" height="14" rx="4" fill="#b07a2a" />
      {brilho('M36 22v18')}
      <path d="M50 22l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#fff" stroke-width="3" />
    </>
  ),
  recarregar: (
    <>
      {duplo('M20 50a30 30 0 0 1 52-20', VD)}
      <path d="M62 14l22 4-8 20z" fill={VD} />
      {duplo('M80 50a30 30 0 0 1-52 20', VD)}
      <path d="M38 86l-22-4 8-20z" fill={VD} />
    </>
  ),
  // sinal de proibido
  expulsar: (
    <>
      <circle cx="50" cy="50" r="40" fill={VM} />
      <circle cx="50" cy="50" r="26" fill="#fff" />
      <path d="M32 68l36-36" stroke={VM} stroke-width="12" />
    </>
  ),
  pausa: (
    <>
      <rect x="10" y="10" width="80" height="80" rx="20" fill="#f0997b" />
      <rect x="32" y="28" width="12" height="44" rx="4" fill="#fff" />
      <rect x="56" y="28" width="12" height="44" rx="4" fill="#fff" />
    </>
  ),
  // caixote do lixo
  lixo: (
    <>
      <path d="M40 16V8h20v8" fill="none" stroke-width="5" />
      <path d="M20 28h60l-6 62H26z" fill={CINZA} />
      <rect x="10" y="16" width="80" height="14" rx="6" fill={VM} />
      <path d="M38 42v36M50 42v36M62 42v36" fill="none" stroke-width="5" />
    </>
  ),
  // placa de STOP com o quadrado de parar
  parar: (
    <>
      <path d="M34 8h32l26 26v32L66 92H34L8 66V34z" fill={VM} />
      <rect x="34" y="34" width="32" height="32" rx="5" fill="#fff" />
    </>
  ),
  avancar: (
    <>
      <rect x="6" y="14" width="88" height="72" rx="20" fill={VD} />
      <path d="M24 32l22 18-22 18zM50 32l22 18-22 18z" fill="#fff" stroke-width="4" />
    </>
  ),
  engrenagem: (
    <>
      <g fill={CINZA}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect key={a} x="42" y="4" width="16" height="22" rx="4" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="30" />
      </g>
      <circle cx="50" cy="50" r="11" fill="#5b4fc9" />
    </>
  ),
  // despertador
  relogio: (
    <>
      <path d="M14 26a14 14 0 0 1 20-14M86 26a14 14 0 0 0-20-14" fill={VM} />
      <path d="M28 86l-6 8M72 86l6 8" />
      <circle cx="50" cy="54" r="36" fill="#fff" />
      <path d="M50 32v22l14 10" fill="none" stroke-width="7" />
    </>
  ),
  aviso: (
    <>
      <path d="M50 8L6 88h88z" fill={OURO} />
      <path d="M50 36v26" stroke-width="10" />
      <circle cx="50" cy="75" r="6" fill={K} stroke="none" />
    </>
  ),
  // espectador: olhos arregalados
  olhos: (
    <>
      <ellipse cx="30" cy="50" rx="22" ry="30" fill="#fff" />
      <ellipse cx="70" cy="50" rx="22" ry="30" fill="#fff" />
      <circle cx="38" cy="54" r="10" fill={K} />
      <circle cx="78" cy="54" r="10" fill={K} />
      <circle cx="41" cy="50" r="3" fill="#fff" stroke="none" />
      <circle cx="81" cy="50" r="3" fill="#fff" stroke="none" />
    </>
  ),
  // a roleta parou
  alvo: (
    <>
      <circle cx="46" cy="54" r="38" fill={VM} />
      <circle cx="46" cy="54" r="26" fill="#fff" />
      <circle cx="46" cy="54" r="13" fill={VM} />
      <path d="M46 54L86 14" fill="none" />
      <path d="M78 8l8 6 6 8-10 2z" fill={OURO} />
    </>
  ),
  ouro: medalha(AZ, OURO, '1'),
  prata: medalha(VM, '#d4d8e2', '2'),
  bronze: medalha(VD, '#d98b4a', '3'),
  feito: (
    <>
      <circle cx="50" cy="50" r="40" fill={VD} />
      <path d="M30 52l14 14 26-30" fill="none" stroke="#fff" stroke-width="12" />
    </>
  ),
} as const;

export type NomeIcone = keyof typeof ICONES;

/** borda branca + sombra (o mesmo filtro repetido em cada svg; ids iguais com o mesmo conteúdo não fazem mal) */
const AUTOCOLANTE = (
  <filter id="iapp-autocolante" x="-20%" y="-20%" width="140%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d" />
    <feFlood flood-color="#fff" />
    <feComposite in2="d" operator="in" result="w" />
    <feOffset in="d" dx="2" dy="5" result="o" />
    <feFlood flood-color="#000" flood-opacity=".35" />
    <feComposite in2="o" operator="in" result="sh" />
    <feMerge>
      <feMergeNode in="sh" />
      <feMergeNode in="w" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

/** `x`/`y` para pôr o ícone dentro de outro svg */
export function Icone({ n, tam, cls = '', x, y }: { n: NomeIcone; tam?: number | string; cls?: string; x?: number; y?: number }) {
  const lado = tam ?? '1.4em'; // um pouco maior que a letra: com a borda branca, a 1em ficava pequeno
  return (
    <svg class={'iapp-ic ' + cls} x={x} y={y} width={lado} height={lado} viewBox="-8 -8 116 116" style={{ verticalAlign: '-0.4em', flex: 'none' }} aria-hidden="true">
      <defs>{AUTOCOLANTE}</defs>
      <g filter="url(#iapp-autocolante)">
        <g {...T}>{ICONES[n]}</g>
      </g>
    </svg>
  );
}
