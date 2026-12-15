import { expect, test } from '@playwright/test';

/** Tutoriais desenhados: pré-carregados durante a barra de 5 s (1.º slide imediato) e com as frases em inglês. */
test.use({ viewport: { width: 390, height: 780 } });

test.describe('pt-BR', () => {
  test.use({ locale: 'pt-BR' });
  test('barra de 5 s: o tutorial já está montado, escondido, e é o mesmo que aparece depois', async ({ page }) => {
    await page.goto('/#/demo-abertura?jogo=wifi&ecra=tel&barra=1');
    await expect(page.locator('.barra-abertura')).toBeVisible();
    const pre = page.locator('.abertura-tut.pre');
    await expect(pre.locator('.tut-frase')).toHaveText('Azuis vs Laranjas!');
    await expect(pre).toBeHidden();
    // marca o nó: se o Preact o voltasse a montar, a marca perdia-se (e o 1.º slide voltava a entrar devagar)
    await pre.evaluate((e) => ((e as HTMLElement & { _marca?: number })._marca = 1));
    await expect(page.locator('.abertura-tut:not(.pre)')).toBeVisible({ timeout: 8_000 });
    expect(await page.locator('.abertura-tut').evaluate((e) => (e as HTMLElement & { _marca?: number })._marca)).toBe(1);
    await expect(page.locator('.barra-abertura')).toHaveCount(0);
  });
});

test.describe('en', () => {
  test.use({ locale: 'en-US' });
  test('frases em inglês', async ({ page }) => {
    await page.goto('/#/demo-abertura?jogo=wifi&ecra=tel');
    await expect(page.locator('.tut-frase')).toHaveText('Blues vs Oranges!');
    await page.goto('/#/demo-abertura?jogo=semjuizo&ecra=tel');
    await page.reload();
    await expect(page.locator('.tut-frase')).toHaveText('Prosecutor vs Defendant!');
  });
});
