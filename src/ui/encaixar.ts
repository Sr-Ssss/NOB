import { useLayoutEffect } from 'preact/hooks';

type Caixa = { current: HTMLElement | null };

/**
 * Texto que ocupa o máximo da caixa: procura o maior tamanho de letra (px) com que `texto` cabe na área útil de `caixa`
 * (sem o padding), sem partir palavras. Volta a ajustar quando a caixa muda de tamanho, o texto muda ou as fontes carregam.
 * Se nem no mínimo couber, deixa partir palavras.
 */
export function useEncaixar(caixa: Caixa, texto: Caixa, ligado = true, min = 9, fator = 0.8): void {
  useLayoutEffect(() => {
    const c = caixa.current, t = texto.current;
    if (!ligado || !c || !t) return;
    const ajustar = () => {
      const s = getComputedStyle(c);
      const h = c.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      const w = c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (h <= 0 || w <= 0) return;
      t.style.overflowWrap = 'normal';
      const cabe = (px: number) => {
        t.style.fontSize = px + 'px';
        return t.offsetHeight <= h + 0.5 && t.scrollWidth <= Math.ceil(w) + 0.5;
      };
      let lo = min, hi = Math.max(min, Math.floor(h));
      if (!cabe(lo)) { t.style.overflowWrap = 'anywhere'; return; }
      while (lo < hi) {
        const m = Math.ceil((lo + hi) / 2);
        if (cabe(m)) lo = m; else hi = m - 1;
      }
      t.style.fontSize = Math.max(min, Math.floor(lo * fator)) + 'px'; // `fator` < 1: folga à volta (não encostar à borda)
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(c);
    const mo = new MutationObserver(ajustar);
    mo.observe(t, { childList: true, characterData: true, subtree: true });
    document.fonts?.ready.then(ajustar).catch(() => {});
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [ligado, min, fator]);
}
