import { useState } from 'preact/hooks';
import { t } from '../core/i18n';
import './olhoSegredo.css';

/**
 * Símbolo no topo do telemóvel (à esquerda do ⓘ): verde = pode mostrar a tela aos outros;
 * vermelho = segredo, ninguém pode ver. Tocar abre a explicação; "Tirar o símbolo" esconde-o
 * em todos os jogos neste aparelho (localStorage). Desenho aprovado: prints-montra/olho-onde.mjs.
 */
const CHAVE = 'nob.semOlho';

const lerTirado = () => {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
};

const S = { stroke: '#000', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;

/** o desenho: círculo verde/vermelho com dois olhos; vermelho = riscado */
export function Olho({ ok }: { ok: boolean }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={ok ? '#2fb344' : '#e03131'} {...S} />
      <ellipse cx="36" cy="50" rx="13" ry="16" fill="#fff" {...S} />
      <ellipse cx="64" cy="50" rx="13" ry="16" fill="#fff" {...S} />
      <circle cx="39" cy="53" r="6" />
      <circle cx="67" cy="53" r="6" />
      {!ok && (
        <>
          <circle cx="50" cy="50" r="41.3" fill="none" stroke="#fff" stroke-width="4.5" />
          <path d="M25 25 L75 75" stroke="#000" stroke-width="12" stroke-linecap="round" />
          <path d="M25 25 L75 75" stroke="#fff" stroke-width="6" stroke-linecap="round" />
        </>
      )}
    </svg>
  );
}

/** cor do símbolo nesta fase: true = vermelho (segredo), false = verde, null = sem símbolo */
export const olhoFase = <F extends string>(fase: F, vermelho: readonly F[], verde: readonly F[]): boolean | null =>
  vermelho.includes(fase) ? true : verde.includes(fase) ? false : null;

/** `segredo`: true = vermelho, false = verde, null = sem símbolo nesta fase */
export function OlhoSegredo({ segredo }: { segredo: boolean | null }) {
  const [tirado, setTirado] = useState(lerTirado);
  const [aberto, setAberto] = useState(false);
  if (segredo === null || tirado) return null;
  const rotulo = t(segredo ? 'olhoVermelho' : 'olhoVerde');
  const tirar = () => {
    try {
      localStorage.setItem(CHAVE, '1');
    } catch {
      /* sem localStorage: some só nesta vista */
    }
    setTirado(true);
    setAberto(false);
  };
  return (
    <>
      <button class="olho-segredo" aria-label={rotulo} title={rotulo} onClick={() => setAberto(true)}>
        <Olho ok={!segredo} />
      </button>
      {aberto && (
        <div class="popup por-cima" onClick={() => setAberto(false)}>
          <div class="cartao centro olho-popup" role="dialog" aria-modal="true" aria-label={rotulo} onClick={(e) => e.stopPropagation()}>
            <div class="olho-dois">
              <Olho ok />
              <Olho ok={false} />
            </div>
            <p>{t('olhoVerde')}</p>
            <p>{t('olhoVermelho')}</p>
            <button class="botao olho-entendi" onClick={() => setAberto(false)} autoFocus>
              {t('olhoEntendi')}
            </button>
            <button class="botao olho-tirar" onClick={tirar}>
              {t('olhoTirar')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
