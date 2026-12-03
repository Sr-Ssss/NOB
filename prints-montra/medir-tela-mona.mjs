// Uso: node prints-montra/medir-tela-mona.mjs → tamanho da área de desenho da Mona Lixa e espaço livre no telemóvel (texto)
import { chromium } from 'playwright';
const tams = [[360, 640], [390, 844], [412, 915], [768, 1024]];
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
await p.goto('http://localhost:5173/#/montra?jogo=mona&n=3&semtv=0'); await p.reload();
await p.waitForSelector('.montra-fases button', { timeout: 60000 });
const fs = p.locator('.montra-fases button'); const n = await fs.count();
for (let i = 0; i < n; i++) {
  await fs.nth(i).click(); await p.waitForTimeout(500);
  if (!(await p.locator('.montra-tel .mona-tel canvas').count())) continue;
  for (const [w, h] of tams) {
    const r = await p.evaluate(([w, h]) => {
      const esc = Math.round(Math.max(0.78, Math.min(1.6, Math.min(w / 390, h / 844))) * 100) / 100;
      const m = [...document.querySelectorAll('.montra-tel')].find((x) => x.querySelector('.mona-tel canvas'));
      m.style.width = w + 'px'; m.style.height = h + 'px'; m.style.setProperty('--alt-visivel', h + 'px'); m.style.setProperty('--esc', esc);
      const k = m.getBoundingClientRect().width / w;
      const c = m.querySelector('.mona-tel canvas').getBoundingClientRect();
      const pag = m.querySelector('.pag').getBoundingClientRect();
      const filhos = [...m.querySelector('.mona-tel').children].map((e) => `${e.className.split(' ')[0] || e.tagName}:${Math.round(e.getBoundingClientRect().height / k)}`);
      return `tela ${Math.round(c.width / k)}x${Math.round(c.height / k)} (${Math.round((c.height / k) / h * 100)}% da altura) | pag ${Math.round(pag.height / k)} | ${filhos.join(' ')}`;
    }, [w, h]);
    console.log(`${w}x${h}: ${r}`);
  }
  break;
}
await b.close();
