import type { JSX } from 'preact';
import type { Papel } from './regras';

/* desenhos do Pirata a Bordo (sem emojis): traço preto grosso e cores chapadas, como os cartazes; tamanho 1em */
export type NomeP = 'caveira' | 'luneta' | 'boia' | 'cana' | 'ancora' | 'onda' | 'urna' | 'porta';

const D: Record<NomeP, JSX.Element> = {
  // pirata: caveira com ossos cruzados
  caveira: (
    <>
      <path d="M6 25 26 9M6 9l20 16" stroke-width="4.6" />
      <path d="M6 25 26 9M6 9l20 16" stroke="#fff" stroke-width="2" />
      <path d="M16 4c-6 0-9.5 4-9.5 9 0 3 1.4 5 3.5 6.2V23h12v-3.8c2.1-1.2 3.5-3.2 3.5-6.2 0-5-3.5-9-9.5-9Z" fill="#fff" />
      <circle cx="12.4" cy="13" r="2.4" fill="#000" stroke="none" />
      <circle cx="19.6" cy="13" r="2.4" fill="#000" stroke="none" />
      <path d="M14 23v-2.5M18 23v-2.5" stroke-width="1.6" />
    </>
  ),
  // vigia: monóculo com aro de latão e corrente (o id continua 'luneta'; trocado 10/12, a luneta confundia)
  luneta: (
    <>
      <g fill="#e0a83a" stroke-width="0.9">
        <circle cx="21.6" cy="22.6" r="1.3" />
        <circle cx="21.4" cy="25.8" r="1.3" />
        <circle cx="23.2" cy="28.4" r="1.3" />
        <circle cx="26" cy="29.8" r="1.3" />
      </g>
      <circle cx="13" cy="13" r="9.5" fill="#bfe3ff" stroke-width="5.6" />
      <circle cx="13" cy="13" r="3" fill="#fff" stroke="none" opacity=".35" />
      <circle cx="13" cy="13" r="9.5" stroke="#e0a83a" stroke-width="2.8" />
      <path d="M8.2 11.4a5 5 0 0 1 3.6-3.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
    </>
  ),
  // salva-vidas: boia branca e vermelha
  boia: (
    <>
      <circle cx="16" cy="16" r="9.5" stroke="#fff" stroke-width="7" />
      <circle cx="16" cy="16" r="9.5" stroke="#e2412e" stroke-width="7" stroke-linecap="butt" stroke-dasharray="7.46 7.46" transform="rotate(-22 16 16)" />
      <circle cx="16" cy="16" r="13" />
      <circle cx="16" cy="16" r="6" />
    </>
  ),
  // pescador: cana com fio, boia e anzol
  cana: (
    <>
      <path d="M4 28 24 4" stroke-width="4.4" />
      <path d="M4 28 24 4" stroke="#9a5a26" stroke-width="2.2" />
      <path d="M24 4v16M24 23v2.5a2.5 2.5 0 0 1-5 0" fill="none" stroke-width="1.6" />
      <circle cx="24" cy="18" r="2.6" fill="#e2412e" />
      <circle cx="7.5" cy="23.5" r="2.4" fill="#cfd6df" stroke-width="1.6" />
    </>
  ),
  // marinheiro: âncora
  ancora: (
    <>
      <circle cx="16" cy="6" r="3" fill="none" stroke-width="2.6" />
      <path d="M16 9v19M10 13h12M5 18c1 6 6 10 11 10s10-4 11-10" fill="none" stroke-width="5" />
      <path d="M16 9v19M10 13h12M5 18c1 6 6 10 11 10s10-4 11-10" fill="none" stroke="#9fb3c8" stroke-width="2.4" />
      <path d="M3 20.5 5 16l3.5 3.5ZM29 20.5 27 16l-3.5 3.5Z" fill="#9fb3c8" stroke-width="1.4" />
    </>
  ),
  // no mar: ondas
  onda: (
    <>
      <path d="M2 14c3-4 6-4 9 0s6 4 9 0 6-4 10 0v14H2Z" fill="#3d8fd6" />
      <path d="M2 21c3-3 6-3 9 0s6 3 9 0 6-3 10 0" fill="none" stroke="#fff" stroke-width="1.8" />
    </>
  ),
  // votado de dia: urna com papel
  urna: (
    <>
      <path d="M10 4h12v12H10Z" fill="#fff" stroke-width="1.8" />
      <path d="M13 8h6M13 11h4" stroke-width="1.4" />
      <path d="M4 14h24v14H4Z" fill="#c98b4a" />
      <path d="M9 16h14" stroke-width="2.6" />
    </>
  ),
  // saiu da party: porta
  porta: (
    <>
      <path d="M7 29V4h18v25" fill="#9a5a26" />
      <path d="M11 29V8h10v21" fill="#6b3a14" stroke-width="1.6" />
      <circle cx="18.5" cy="18" r="1.4" fill="#f2c94c" stroke-width="1" />
      <path d="M4 29h24" stroke-width="2.6" />
    </>
  ),
};

export function IcoP({ nome, class: cls }: { nome: NomeP; class?: string }) {
  return (
    <svg class={'pr-ic' + (cls ? ' ' + cls : '')} viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      {D[nome]}
    </svg>
  );
}

/** desenho de cada papel */
export const DESENHO: Record<Papel, NomeP> = { pirata: 'caveira', vigia: 'luneta', medico: 'boia', artilheiro: 'cana', marinheiro: 'ancora' };
