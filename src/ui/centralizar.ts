/**
 * "Centralização" (03/12, a testar no 50/50): o conteúdo do telemóvel fica ao meio do espaço visível.
 * Com o teclado aberto, ao meio do que sobra por cima dele; se não couber, encosta em cima e a caixa onde se escreve fica à vista.
 * - Android: `interactive-widget=resizes-content` (index.html) já encolhe a página.
 * - iPhone: a página não encolhe; `--alt-visivel` = altura visível (visualViewport), usada no CSS (estilo.css, "centralização").
 */
const ALVO = '.centralizar, .tel-5050';

export function ligarCentralizar(): void {
  const vv = window.visualViewport;
  if (!vv) return;
  const raiz = document.documentElement.style;
  const atualizar = () => {
    if (Math.abs(vv.scale - 1) > 0.01) return; // zoom com os dedos: não mexe
    raiz.setProperty('--alt-visivel', `${Math.round(vv.height)}px`);
    const el = document.activeElement as HTMLElement | null;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.closest(ALVO)) el.scrollIntoView({ block: 'nearest' });
  };
  vv.addEventListener('resize', atualizar);
  atualizar();
}
