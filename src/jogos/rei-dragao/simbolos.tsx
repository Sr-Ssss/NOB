import type { JSX } from 'preact';
import type { PapelR } from './regras';

/* símbolos dos papéis (SVG, sem emojis), desenhados numa caixa 100×100 com currentColor */
export const SIMBOLO: Record<PapelR, JSX.Element> = {
  rei: <path d="M18 72V34l16 16 16-24 16 24 16-16v38z M18 78h64v8H18z" />,
  dragao: <path fill-rule="evenodd" d="M22 90L26 75L14 74L27 65L18 57L33 53Q36 41 45 36L38 14L54 30L60 9L65 31Q78 33 85 43L95 49Q98 58 89 61L70 61L85 69Q73 80 58 73L51 90Z M61 38a5 5 0 1 0 0.1 0z" />,
  corte: <path d="M18 80V38h12v8h8v-8h24v8h8v-8h12v42H58V64a8 8 0 0 0-16 0v16z" />,
  rebelde: <path d="M50 12l8 44H42z M32 56h36v7H32z M46 63h8v16h-8z M50 82a5 5 0 1 0 0.1 0z" />,
  escudeiro: <path fill-rule="evenodd" d="M26 22h48v28c0 20-12 30-24 36-12-6-24-16-24-36z M46 30v14H34v8h12v24h8V52h12v-8H54V30z" />,
  domador: <path d="M50 12c12 20 28 30 22 52-3 12-12 20-22 20s-22-8-20-24c2-12 12-16 14-30 4 8 8 10 6-18z" />,
  traidor: <path fill-rule="evenodd" d="M20 28q30-12 60 0q0 42-30 56q-30-14-30-56z M30 42q8-6 16 0q-8 8-16 0z M54 42q8-6 16 0q-8 8-16 0z M38 64q12 8 24 0q-12 4-24 0z" />,
  gemeo: <path d="M32 26a10 10 0 1 0 0.1 0z M68 26a10 10 0 1 0 0.1 0z M18 82q0-34 14-34t14 34z M54 82q0-34 14-34t14 34z" />,
  rival: (
    <g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round">
      <path d="M22 22l50 50M78 22 28 72" />
      <path d="M62 80l16-16M22 64l16 16" />
    </g>
  ),
  medroso: (
    <g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="58" cy="20" r="7" fill="currentColor" />
      <path d="M54 32 44 56l16 10 4 18M44 56 30 84M50 38l18 10M50 38l-16 6" />
    </g>
  ),
  curioso: <path fill-rule="evenodd" d="M10 50q40-40 80 0q-40 40-80 0z M50 34a16 16 0 1 0 0.1 0z M50 42a8 8 0 1 1-0.1 0z" />,
  pajem: <path fill-rule="evenodd" d="M36 20a16 16 0 1 0 0.1 0z M36 28a8 8 0 1 1-0.1 0z M46 46h40v8h-6v10h-8V54h-6v8h-8v-8H46z" />,
  duque: <path d="M26 18h48c0 22-8 34-20 38v16h12v8H34v-8h12V56C34 52 26 40 26 18z" />,
  apostador: <path fill-rule="evenodd" d="M24 16h52a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8z M34 28a6 6 0 1 0 0.1 0z M66 28a6 6 0 1 0 0.1 0z M50 44a6 6 0 1 0 0.1 0z M34 60a6 6 0 1 0 0.1 0z M66 60a6 6 0 1 0 0.1 0z" />,
  arqueiro: (
    <g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round">
      <path d="M30 14q42 36 0 72" />
      <path d="M30 14v72" stroke-width="3" />
      <path d="M22 50h62M74 40l10 10-10 10" />
    </g>
  ),
  alvo: <path fill-rule="evenodd" d="M50 12a38 38 0 1 0 0.1 0z M50 22a28 28 0 1 1-0.1 0z M50 30a20 20 0 1 0 0.1 0z M50 40a10 10 0 1 1-0.1 0z" />,
  isco: (
    <g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round">
      <path d="M56 12v48a14 14 0 0 1-28 0v-6l-8 8" />
      <circle cx="56" cy="14" r="5" fill="currentColor" />
    </g>
  ),
  batata: <path fill-rule="evenodd" d="M30 24a12 12 0 1 0 0.1 0z M70 24a12 12 0 1 0 0.1 0z M30 30a5 5 0 1 1-0.1 0z M70 30a5 5 0 1 1-0.1 0z M14 60q0-24 36-24t36 24q0 22-36 22T14 60z M30 62q20 12 40 0q-20 6-40 0z" />,
};

/** símbolo do papel solto, na cor do texto (ajuda, definições, fita do fim) */
export function SimboloPapel({ papel }: { papel: PapelR }) {
  return (
    <svg class="rd-simb" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      {SIMBOLO[papel]}
    </svg>
  );
}

const ICONES = {
  info: <path fill-rule="evenodd" d="M50 8a42 42 0 1 0 0.1 0z M50 22a7 7 0 1 1-0.1 0z M43 40h14v40H43z" />,
  aviso: <path fill-rule="evenodd" d="M50 8 94 88H6z M45 36h10v28H45z M50 70a5 5 0 1 0 0.1 0z" />,
  voto: <path fill-rule="evenodd" d="M14 46h72v42H14z M36 28h28v26H36z M30 56h40v6H30z" />,
  relogio: <path fill-rule="evenodd" d="M50 8a42 42 0 1 0 0.1 0z M50 18a32 32 0 1 1-0.1 0z M46 24h8v30h-8z M50 48a6 6 0 1 0 0.1 0z" />,
  lua: <path d="M60 10a40 40 0 1 0 0 80a32 32 0 1 1 0-80z" />,
  carta: <path fill-rule="evenodd" d="M24 10h52a6 6 0 0 1 6 6v68a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z M28 20v60h44V20z M50 34l10 16-10 16-10-16z" />,
} satisfies Record<string, JSX.Element>;

/** ícones pequenos (SVG, sem emojis), na cor do texto */
export function Icone({ nome }: { nome: keyof typeof ICONES }) {
  return (
    <svg class="rd-simb" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      {ICONES[nome]}
    </svg>
  );
}
