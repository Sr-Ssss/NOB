// Uso: node prints-montra/prints-pensa.mjs → prints-montra/todos/pensa_*.png (só o Pensa Dores) + aviso de texto a sair dos balões
import { chromium } from 'playwright';
const U = 'http://localhost:5173/#';
const D = 'prints-montra/todos/';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
await p.goto(`${U}/montra?jogo=pensa&n=6&semtv=0`); await p.reload();
await p.waitForSelector('.montra-fases button', { timeout: 60000 });
const fs = p.locator('.montra-fases button'); const n = await fs.count();
for (let i = 0; i < n; i++) {
  await fs.nth(i).click(); await p.waitForTimeout(900);
  const f = `pensa_${String(i + 1).padStart(2, '0')}.png`;
  await p.screenshot({ path: D + f, fullPage: true });
  // texto maior que o balão (procura em todas as frames)
  for (const fr of p.frames()) {
    const mau = await fr.evaluate(() => [...document.querySelectorAll('.pd-nuvem')].filter((e) => { const t = e.querySelector('.pd-nuvem-txt'); if (!t) return false; const a = e.getBoundingClientRect(), c = t.getBoundingClientRect(); return c.height > a.height + 1 || c.width > a.width + 1; }).length).catch(() => 0);
    if (mau) console.log(f, 'balões com texto a sair:', mau);
  }
}
console.log('pensa', n);
await b.close();
