// Gera o ícone NOB (15/12): o N vermelho (src/ui/logo.tsx → LetraNOB) sobre azul-noite.
// O desenho vem da própria app (abre-a num servidor vite e copia o N do logo), por isso só há uma fonte.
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
await page.waitForSelector('.logo-v3 svg');
const letra = (await page.evaluate(() => document.querySelector('.logo-v3 svg').outerHTML))
  .replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, vb) => `<svg viewBox="${vb}" X>`)
  .replace(' class="logo-o"', '');
const pos = (x, y, w, h) => letra.replace(' X>', ` x="${x}" y="${y}" width="${w}" height="${h}">`);
const svg = (dentro, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${dentro}</svg>`;

const icone = svg(`<rect width="100" height="100" rx="22" fill="${NOITE}"/>` + pos(8, 6, 84, 92));
const redondo = svg(`<circle cx="50" cy="50" r="50" fill="${NOITE}"/>` + pos(16, 12, 68, 78));
// ícone adaptativo: 108 unidades, a zona segura é o círculo de 66 ao centro
const frente = svg(pos(25, 21, 58, 68), '0 0 108 108');

const png = async (s, tam, ficheiro) => {
  await page.setViewportSize({ width: tam, height: tam });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${tam}px;height:${tam}px}</style>${s}`);
  await page.screenshot({ path: ficheiro, omitBackground: true });
};

const i = process.argv.indexOf('--previa');
if (i > 0) {
  const dir = process.argv[i + 1];
  await png(icone, 512, `${dir}/icone.png`);
  await png(icone, 48, `${dir}/icone48.png`);
  await png(svg(`<rect width="108" height="108" fill="${NOITE}"/><circle cx="54" cy="54" r="33" fill="none" stroke="#fff6" stroke-width="0.5"/>` + pos(25, 21, 58, 68), '0 0 108 108'), 432, `${dir}/frente.png`);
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
