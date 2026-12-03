// Uso: node prints-montra/medir-centralizar.mjs [jogo,jogo] → centralização do telemóvel em todas as fases e tamanhos (texto, sem capturas)
// Mostra só os casos maus: conteúdo fora do meio (|acima − abaixo| > 24 px) quando cabe no ecrã, (sem .topo: mede desde o cimo da página).
import { chromium } from 'playwright';
const jogos = process.argv[2]?.split(',') ?? ['5050', 'pensa', 'wifi', 'sevira', 'mona', 'ideias', 'pirata', 'maquinas', 'rei', 'semjuizo', 'ragerob', 'duelo'];
const tams = [[360, 640], [412, 915], [768, 1024], [1024, 1366]];
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1920, height: 1600 } });
for (const semtv of [0, 1]) for (const jogo of jogos) {
  let maus = 0, total = 0;
  try {
    await p.goto(`http://localhost:5173/#/montra?jogo=${jogo}&n=3&semtv=${semtv}`); await p.reload();
    await p.waitForSelector('.montra-fases button', { timeout: 60000 });
    const fs = p.locator('.montra-fases button'); const n = await fs.count();
    for (let i = 0; i < n; i++) {
      await fs.nth(i).click(); await p.waitForTimeout(500);
      const rot = (await fs.nth(i).innerText()).trim();
      for (const [w, h] of tams) {
        const r = await p.evaluate(([w, h]) => {
          const esc = Math.round(Math.max(0.78, Math.min(1.6, Math.min(w / 390, h / 844))) * 100) / 100;
          const out = [];
          for (const m of document.querySelectorAll('.montra-tel')) {
            m.style.width = w + 'px'; m.style.height = h + 'px'; m.style.setProperty('--alt-visivel', h + 'px'); m.style.setProperty('--esc', esc);
            const k = m.getBoundingClientRect().width / w;
            const pag = m.querySelector('.tel-jogo > .pag'); if (!pag) { out.push('sem .pag'); continue; }
            const filhos = [...pag.children].filter((e) => getComputedStyle(e).position !== 'absolute' && getComputedStyle(e).position !== 'fixed' && e.getBoundingClientRect().height > 0);
            const topo = filhos.find((e) => e.matches('.topo, .rr-topo-tel'));
                        const resto = topo ? filhos.slice(filhos.indexOf(topo) + 1) : filhos; if (!resto.length) continue;
            const pr = pag.getBoundingClientRect(), z = parseFloat(getComputedStyle(pag).zoom) || 1;
            const padB = parseFloat(getComputedStyle(pag).paddingBottom) * z * k, padT = parseFloat(getComputedStyle(pag).paddingTop) * z * k;
            const a = (resto[0].getBoundingClientRect().top - (topo ? topo.getBoundingClientRect().bottom : pr.top + padT)) / k;
            const c = (pr.bottom - padB - resto[resto.length - 1].getBoundingClientRect().bottom) / k;
            const alto = pr.height / k;
            if (alto > h + 2) continue; // não cabe: encosta em cima (de propósito)
            if (Math.abs(a - c) > 24) out.push(`acima ${Math.round(a)} abaixo ${Math.round(c)} [${resto.map((e) => e.className.split(' ')[0] || e.tagName).join(' ')}]`);
          }
          return out;
        }, [w, h]);
        total++;
        if (r.length) { maus++; console.log(`${jogo} | ${rot} | ${w}x${h}: ${[...new Set(r)].join(' ; ')}`); }
      }
    }
    console.log(`== ${jogo} semtv=${semtv}: ${maus}/${total} casos maus`);
  } catch (e) { console.log(jogo, 'ERRO', e.message.split('\n')[0]); }
}
await b.close();
