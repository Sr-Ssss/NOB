import { expect, test } from '@playwright/test';

/** Fase 6 do feedback (20/11): Revolução das Máquinas no telemóvel (demo, sem TV). */
test.use({ viewport: { width: 390, height: 780 } });

const abrir = (page: import('@playwright/test').Page, fase: string) => page.goto(`/#/demo-maquinas?fase=${fase}&ecra=tel&semtv=1`);

test('medidores sempre os mesmos (17/12: no Comandante/Piloto trocavam de ícones); rostos de quem se fala', async ({ page }) => {
  for (const fase of ['comandante', 'votar', 'piloto']) {
    await abrir(page, fase);
    await page.reload();
    await expect(page.locator('.rm-manometro')).toHaveCount(2);
    await expect(page.locator('.rm-bateria')).toHaveCount(1);
    await expect(page.locator('.rm-rostos .rm-posto')).toHaveCount(2);
  }
});

test('Bloqueie uma: o Piloto toca na carta a queimar e a outra entra', async ({ page }) => {
  await page.goto('/#/demo-maquinas?fase=piloto&ecra=tel&semtv=1&eu=j2');
  await page.reload();
  await expect(page.locator('.rm-frase')).toContainText('Bloqueie uma');
  await expect(page.locator('.rm-firewall')).toHaveCount(1);
  await page.locator('.rm-cartao').first().click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.locator('.rm-cartas.queima')).toHaveCount(1);
  await expect(page.locator('.rm-frase.verm')).toContainText('Vírus', { timeout: 3000 });
});

test('segurar a Identidade: a barra enche e só depois mostra; na carta não há tempo', async ({ page }) => {
  await abrir(page, 'carta');
  const botao = page.locator('.rm-botao-id');
  await expect(botao).toBeVisible();
  await expect(page.locator('.topo .tempo, .topo [class*="tempor"]')).toHaveCount(0);
  const caixa = (await botao.boundingBox())!;
  await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  await page.mouse.down();
  await expect(page.locator('.rm-botao-id .barra-segurar')).toHaveCount(1);
  await expect(page.locator('.rm-segredo')).toHaveCount(0);
  await expect(page.locator('.rm-segredo')).toBeVisible({ timeout: 4000 });
  await page.mouse.up();
  await expect(page.locator('.rm-segredo')).toHaveCount(0);
});
