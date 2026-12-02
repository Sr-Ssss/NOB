import { expect, test } from '@playwright/test';

const P = 'info/progresso/10-sem-juizo/';

test.describe('Sem Juízo telemóvel', () => {
  test.use({ viewport: { width: 412, height: 915 } });
  for (const semtv of [0, 1])
    for (const [fase, papel, sel] of [
      ['caso', 'juiz', '.sj-folha'],
      ['provas', 'juri', '.sj-carta'],
      ['escolher', 'acusador', '.sj-carta'],
      ['explicar', 'reu', '.sj-acao'],
      ['explicar', 'juri', '.sj-reagir'],
      ['objecao', 'juiz', '.sj-acao'],
      ['juri', 'juri', '.sj-acao.culpado'],
      ['desempate', 'juiz', '.sj-votos-juri'],
      ['revelar', 'juri', '.sj-carimbo'],
      ['fim', 'juri', '.tel-semjuizo'],
    ])
      test(`${fase} ${papel} semtv=${semtv}`, async ({ page }) => {
        await page.goto(`/#/demo-semjuizo?fase=${fase}&ecra=tel&papel=${papel}&semtv=${semtv}`);
        await expect(page.locator(sel).first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${P}tel-${fase}-${papel}${semtv ? '-semtv' : ''}.png` });
      });
});

test.describe('Sem Juízo TV', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  for (const fase of ['caso', 'explicar', 'objecao', 'testemunha', 'juri', 'revelar', 'fim'])
    test(fase, async ({ page }) => {
      await page.goto(`/#/demo-semjuizo?fase=${fase}&ecra=tv&n=10`);
      await expect(page.locator('.jogo-semjuizo')).toBeVisible();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${P}tv-${fase}.png` });
    });
});

test.use({ locale: 'pt-BR' });
test('sala de espera: sem provas do Sem Juízo (só dentro do jogo)', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/#/criar');
  await page.fill('input', 'Ana');
  await page.click('text=Entrar');
  await expect(page.locator('text=Pronto').first()).toBeVisible();
  await expect(page.locator('text=Suas provas')).toHaveCount(0);
});
