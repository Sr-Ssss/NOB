// Uso: node prints-montra/prints-wifi.mjs → prints-montra/todos/wifi_*.png (só o Senha do Wi-Fi)
import { chromium } from 'playwright';
const U = 'http://localhost:5173/#';
const D = 'prints-montra/todos/';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
await p.goto(`${U}/montra?jogo=wifi&n=6&semtv=0`); await p.reload();
await p.waitForSelector('.montra-fases button', { timeout: 60000 });
const fs = p.locator('.montra-fases button'); const n = await fs.count();
for (let i = 0; i < n; i++) {
  await fs.nth(i).click(); await p.waitForTimeout(900);
  const f = `wifi_${String(i + 1).padStart(2, '0')}.png`;
  await p.screenshot({ path: D + f, fullPage: true });
}
console.log('wifi', n);
await b.close();
