// Gera o ícone NOB (16/12): a TV (ecrã plano) com os telemóveis N e B atrás (src/ui/logo.tsx), sobre azul-noite.
// O desenho vem da própria app (abre-a num servidor vite e copia as peças do logo), por isso só há uma fonte.
// Desenha dentro da página da app para a letra Baloo 2 dos telemóveis estar carregada.
// Uso: node info/loja/gerar-icones.mjs            → escreve os ficheiros
//      node info/loja/gerar-icones.mjs --previa DIR → só PNGs de prévia em DIR
// Saída: info/loja/icone.svg, info/loja/icone-512.png, mipmaps do Android, app/public/favicon.svg
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const NOITE = '#26215C';
const vite = await createServer({ server: { port: 5188 }, logLevel: 'error' });
await vite.listen();
// sem o Chromium do Playwright instalado, usa o Edge do Windows
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
const page = await browser.newPage();
await page.goto(vite.resolvedUrls.local[0]);
await page.waitForSelector('.logo-v4 svg');
await page.evaluate(() => document.fonts.ready);
const pecas = await page.evaluate(() => [...document.querySelectorAll('.logo-v4 svg')].map((s) => s.outerHTML));
const peca = (i, x, y, w, h, rot = 0) =>
  `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">` +
  pecas[i].replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, vb) => `<svg viewBox="${vb}" x="${x}" y="${y}" width="${w}" height="${h}">`) +
  '</g>';
/** a cena num quadrado 0–100: telemóveis atrás, inclinados, e a TV à frente */
const cena = peca(0, -4, 30, 42, 50, -12) + peca(2, 62, 30, 42, 50, 12) + peca(1, 19, 4, 62, 62);
const svg = (dentro, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${dentro}</svg>`;

const icone = svg(`<rect width="100" height="100" rx="22" fill="${NOITE}"/><g transform="translate(4 4) scale(0.92)">${cena}</g>`);
const redondo = svg(`<circle cx="50" cy="50" r="50" fill="${NOITE}"/><g transform="translate(12 12) scale(0.76)">${cena}</g>`);
// ícone adaptativo: 108 unidades, a zona segura é o círculo de 66 ao centro
const frente = svg(`<g transform="translate(19 18) scale(0.7)">${cena}</g>`, '0 0 108 108');

// desenha por cima da app (que já tem a letra carregada), com o fundo transparente
const png = async (s, tam, ficheiro) => {
  await page.setViewportSize({ width: tam, height: tam });
  await page.evaluate(
    ([s, tam]) => {
      document.documentElement.style.background = document.body.style.background = 'transparent';
      document.body.style.backgroundImage = 'none';
      for (const e of document.body.children) if (e.id !== 'icone') e.style.display = 'none';
      let d = document.getElementById('icone');
      if (!d) document.body.append((d = Object.assign(document.createElement('div'), { id: 'icone' })));
      d.style.cssText = `position:fixed;inset:0;width:${tam}px;height:${tam}px`;
      d.innerHTML = s.replace('<svg ', `<svg width="${tam}" height="${tam}" `);
    },
    [s, tam],
  );
  await page.screenshot({ path: ficheiro, omitBackground: true });
};

const i = process.argv.indexOf('--previa');
if (i > 0) {
  const dir = process.argv[i + 1];
  await png(icone, 512, `${dir}/icone.png`);
  await png(icone, 48, `${dir}/icone48.png`);
  await png(svg(`<rect width="108" height="108" fill="${NOITE}"/><circle cx="54" cy="54" r="33" fill="none" stroke="#fff6" stroke-width="0.5"/><g transform="translate(19 18) scale(0.7)">${cena}</g>`, '0 0 108 108'), 432, `${dir}/frente.png`);
} else {
  writeFileSync('info/loja/icone.svg', icone);
  writeFileSync('app/public/favicon.svg', icone);
  await png(icone, 512, 'info/loja/icone-512.png');
  const res = 'android/app/src/main/res';
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await png(icone, 48 * k, `${res}/mipmap-${d}/ic_launcher.png`);
    await png(redondo, 48 * k, `${res}/mipmap-${d}/ic_launcher_round.png`);
    await png(frente, 108 * k, `${res}/mipmap-${d}/ic_launcher_foreground.png`);
  }
}
await browser.close();
await vite.close();
