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
  let largura = 0;
  const atualizar = () => {
    if (Math.abs(vv.scale - 1) > 0.01) return; // zoom com os dedos: não mexe
    raiz.setProperty('--alt-visivel', `${Math.round(vv.height)}px`);
    // escala do ecrã (telemóvel de referência 390×844): só muda com a largura (rodar, outro aparelho), nunca com o teclado
    if (window.innerWidth !== largura) {
      largura = window.innerWidth;
      const esc = Math.min(largura / 390, window.innerHeight / 844);
      raiz.setProperty('--esc', String(Math.round(Math.max(0.78, Math.min(1.6, esc)) * 100) / 100));
    }
    const el = document.activeElement as HTMLElement | null;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.closest(ALVO)) el.scrollIntoView({ block: 'nearest' });
  };
  vv.addEventListener('resize', atualizar);
  atualizar();
}
