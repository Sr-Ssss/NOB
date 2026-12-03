// Uso: node prints-montra/medir-ideias.mjs → por fase: TV transborda? letra da ficha do pitch, cartões do investir, linhas do telemóvel
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
await p.goto('http://localhost:5173/#/montra?jogo=ideias&n=6&semtv=0'); await p.reload();
await p.waitForSelector('.montra-fases button', { timeout: 60000 });
const fs = p.locator('.montra-fases button'); const n = await fs.count();
for (let i = 0; i < n; i++) {
  await fs.nth(i).click(); await p.waitForTimeout(900);
  const r = await p.evaluate(() => {
    const out = [];
    for (const m of document.querySelectorAll('.im-mesa')) {
      const mr = m.getBoundingClientRect();
      let fora = 0;
      for (const e of m.querySelectorAll('*')) { const er = e.getBoundingClientRect(); if (er.height && (er.bottom > mr.bottom + 1 || er.right > mr.right + 1)) fora++; }
      out.push(`mesa ${Math.round(mr.width)}x${Math.round(mr.height)} scroll=${m.scrollHeight - m.clientHeight} fora=${fora}`);
    }
    const pt = document.querySelector('.tv .im-patente'); if (pt) out.push(`patente letra=${getComputedStyle(pt).fontSize} h=${Math.round(pt.getBoundingClientRect().height)}`);
    const ic = document.querySelectorAll('.tv .im-inv-col'); if (ic.length) out.push(`inv-col ${ic.length} h=${Math.round(ic[0].getBoundingClientRect().height)}`);
    const mi = document.querySelectorAll('.tv .im-mini .planta'); if (mi.length) out.push(`plantas ranking=${mi.length}`);
    for (const l of document.querySelectorAll('.investe')) if (l.scrollWidth > l.clientWidth + 1) out.push('investe transborda');
    const pg = document.querySelector('.tel-jogo .pag'); if (pg && pg.scrollHeight > pg.clientHeight + 1) out.push(`tel scroll=${pg.scrollHeight - pg.clientHeight}`);
    return out.join(' | ');
  });
  console.log(i + 1, r);
}
await b.close();
