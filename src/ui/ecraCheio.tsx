import { useEffect, useState } from 'preact/hooks';
import { Capacitor } from '@capacitor/core';
import { t } from '../core/i18n';

/**
 * Botão "Ecrã cheio" (02/12): pequeno, fixo no canto de baixo à esquerda, no telemóvel e na TV.
 * Só aparece onde a Fullscreen API existe e ainda não se está em ecrã cheio:
 * - iPhone (Safari) não tem a API → `fullscreenEnabled` falso → sem botão;
 * - PWA instalada (standalone/fullscreen) já ganha a altura → sem botão;
 * - APK: a WebView do Capacitor cancela o ecrã cheio (`onShowCustomView`) → sem botão (ver info/regras/plataforma.md).
 */
type Doc = Pick<Document, 'fullscreenEnabled' | 'fullscreenElement'>;
export function mostrarEcraCheio(doc: Doc, standalone: boolean, nativo: boolean): boolean {
  return !nativo && !standalone && !!doc.fullscreenEnabled && !doc.fullscreenElement;
}

function standalone(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
}

export function BotaoEcraCheio() {
  const ver = () => mostrarEcraCheio(document, standalone(), Capacitor.isNativePlatform());
  const [mostrar, setMostrar] = useState(ver);
  useEffect(() => {
    const f = () => setMostrar(ver());
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  if (!mostrar) return null;
  return (
    <button
      class="botao-ecra-cheio"
      aria-label={t('ecraCheio')}
      title={t('ecraCheio')}
      onClick={() => void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
      </svg>
    </button>
  );
}
