// Uso: node prints-montra/medir-tela.mjs [mona,ideias,duelo] → tamanho da área de desenho (1.ª fase com editor) e se a página cabe no ecrã (texto)
import { chromium } from 'playwright';
const jogos = process.argv[2]?.split(',') ?? ['mona', 'ideias', 'duelo'];
const tams = [[360, 640], [390, 844], [412, 915], [768, 1024]];
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
for (const jogo of jogos) {
  await p.goto(`http://localhost:5173/#/montra?jogo=${jogo}&n=3&semtv=0`); await p.reload();
  await p.waitForSelector('.montra-fases button', { timeout: 60000 });
  const fs = p.locator('.montra-fases button'); const n = await fs.count();
  for (let i = 0; i < n; i++) {
    await fs.nth(i).click(); await p.waitForTimeout(500);
    if (!(await p.locator('.montra-tel .editor canvas.tela').count())) continue;
    for (const [w, h] of tams) {
      const r = await p.evaluate(([w, h]) => {
        const esc = Math.round(Math.max(0.78, Math.min(1.6, Math.min(w / 390, h / 844))) * 100) / 100;
        const m = [...document.querySelectorAll('.montra-tel')].find((x) => x.querySelector('.editor canvas.tela'));
        m.style.width = w + 'px'; m.style.height = h + 'px'; m.style.setProperty('--alt-visivel', h + 'px'); m.style.setProperty('--esc', esc);
        const k = m.getBoundingClientRect().width / w;
        const c = m.querySelector('.editor canvas.tela').getBoundingClientRect();
        const pag = m.querySelector('.tel-jogo > .pag');
        const alto = Math.max(pag.scrollHeight * (pag.getBoundingClientRect().height / pag.offsetHeight), pag.getBoundingClientRect().height) / k;
        return `tela ${Math.round(c.width / k)}x${Math.round(c.height / k)} (${Math.round((c.height / k) / h * 100)}% da altura) | página ${Math.round(alto)}${alto > h + 2 ? ' NÃO CABE' : ''}`;
      }, [w, h]);
      console.log(`${jogo} ${w}x${h}: ${r}`);
    }
    break;
  }
}
await b.close();
