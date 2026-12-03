// Uso: node prints-montra/medir-baloes.mjs → Pensa Dores: letra de cada balão (px) e quanto da área útil ocupa (altura/largura %)
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
for (const [ecra, w, h] of [['tel', 360, 640], ['tel', 412, 915], ['tel', 1024, 1366], ['tv', 1600, 900], ['tv', 1920, 1080]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  for (const f of ['escrever', 'votar', 'revelar', 'placar']) {
    await p.goto(`http://localhost:5173/#/demo-pensa?ecra=${ecra}&fase=${f}`); await p.reload(); await p.waitForTimeout(900);
    const r = await p.evaluate(() => [...document.querySelectorAll('.pd-nuvem:not(.mini)')].map((c) => {
      const t = c.querySelector('.pd-nuvem-txt'), s = getComputedStyle(c);
      const ah = c.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), aw = c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const fora = t.offsetHeight > ah + 1 || t.scrollWidth > aw + 1 ? ' FORA' : '';
      return `${parseFloat(getComputedStyle(t).fontSize)}px ${Math.round((100 * t.offsetHeight) / ah)}%h ${Math.round((100 * t.scrollWidth) / aw)}%w${fora}`;
    }).join(' | '));
    console.log(`${ecra} ${w}x${h} ${f}: ${r}`);
  }
  await p.close();
}
await b.close();
