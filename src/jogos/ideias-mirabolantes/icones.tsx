/** ícones desenhados das Ideias Mirabolantes (sem emojis): estilo "Pedido de Patente" — carimbo de tinta sobre papel */
const TINTA = '#2a1608';
const PAPEL = '#fbf7ea';
const VERDE = '#2c7a3a';

export type NomeIcone = 'feito';

function Desenho({ n }: { n: NomeIcone }) {
  switch (n) {
    case 'feito':
      // carimbo verde "aprovado" com visto, ligeiramente torto
      return (
        <g transform="rotate(-10 50 50)">
          <circle cx="50" cy="50" r="42" fill={PAPEL} />
          <circle cx="50" cy="50" r="34" fill="none" stroke={VERDE} stroke-width="5" stroke-dasharray="7 4" />
          <path d="M30 52 L45 67 L72 36" stroke={VERDE} stroke-width="12" fill="none" />
        </g>
      );
  }
}

/** ícone alinhado ao texto: 1.4em por defeito */
export function Icone({ n, tam, cls }: { n: NomeIcone; tam?: number | string; cls?: string }) {
  const t = tam ?? '1.4em';
  return (
    <svg
      class={'im-ico' + (cls ? ' ' + cls : '')}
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
