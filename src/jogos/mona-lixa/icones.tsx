/** ícones desenhados da Mona Lixa (sem emojis): estilo galeria de museu — tinta escura, latão/ouro, bordô */
const TINTA = '#2c2117';
const OURO = '#f2d77a';
const LATAO = '#c79a3a';

export type NomeIcone = 'museu' | 'feito' | 'paleta';

function Desenho({ n }: { n: NomeIcone }) {
  switch (n) {
    case 'museu':
      return (
        <>
          <path d="M8 36 L50 10 L92 36 Z" fill={OURO} />
          <path d="M14 36 H86 V44 H14 Z" fill={LATAO} />
          <path d="M22 46 V78 M38 46 V78 M62 46 V78 M78 46 V78" stroke-width="9" />
          <path d="M22 46 V78 M38 46 V78 M62 46 V78 M78 46 V78" stroke="#efe3c2" stroke-width="4" />
          <path d="M10 80 H90 V90 H10 Z" fill={LATAO} />
          <circle cx="50" cy="26" r="4" fill={TINTA} stroke="none" />
        </>
      );
    case 'feito':
      return (
        <>
          <circle cx="50" cy="50" r="40" fill="#3cb371" />
          <circle cx="50" cy="50" r="40" fill="none" stroke={OURO} stroke-width="5" />
          <path d="M28 52 L44 68 L74 34" stroke="#fff" stroke-width="12" fill="none" />
        </>
      );
    case 'paleta':
      return (
        <>
          <path d="M50 12 C82 12 94 36 90 54 C86 70 70 66 64 74 C58 84 66 92 50 90 C22 88 8 70 10 48 C12 28 28 12 50 12 Z" fill="#e6b980" />
          <circle cx="34" cy="34" r="7" fill="#e5484d" />
          <circle cx="54" cy="26" r="7" fill="#ffd23f" />
          <circle cx="74" cy="38" r="7" fill="#3b82f6" />
          <circle cx="28" cy="58" r="7" fill="#3cb371" />
          <circle cx="48" cy="70" r="6" fill="#fff" />
          <path d="M60 60 L94 92" stroke-width="7" />
          <path d="M54 54 l8 0 l2 8 l-8 2 Z" fill={TINTA} />
        </>
      );
  }
}

/** ícone alinhado ao texto: 1.4em por defeito */
export function Icone({ n, tam, cls }: { n: NomeIcone; tam?: number | string; cls?: string }) {
  const t = tam ?? '1.4em';
  return (
    <svg
      class={'ml-ico' + (cls ? ' ' + cls : '')}
      width={t}
      height={t}
      viewBox="0 0 100 100"
      aria-hidden="true"
      stroke={TINTA}
      stroke-width="5"
      stroke-linejoin="round"
      stroke-linecap="round"
      style={{ verticalAlign: '-0.4em' }}
    >
      <Desenho n={n} />
    </svg>
  );
}
