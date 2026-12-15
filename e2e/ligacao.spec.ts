import { expect, test, type Browser, type Page } from '@playwright/test';

/** ligação: religar (rede voltou), partilhar link, sala não encontrada */
const TEL = { viewport: { width: 412, height: 860 }, locale: 'pt-BR' };

async function criar(browser: Browser): Promise<[Page, string]> {
  const ctx = await browser.newContext({ ...TEL, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  await p.goto('/#/criar');
  await p.fill('input', 'Ana');
  await p.click('text=Entrar');
  const codigo = (await p.locator('.codigo-btn').textContent({ timeout: 15_000 }))!.trim();
  return [p, codigo];
}

test('rede voltou: o jogador religa e continua a receber a sala', async ({ browser }) => {
  const [a, codigo] = await criar(browser);
  const b = await (await browser.newContext(TEL)).newPage();
  await b.goto(`/#/jogar?sala=${codigo}`);
  await b.waitForSelector('.boneco-b');
  await b.fill('input', 'Beto');
  await b.click('text=Entrar');
  await expect(b.locator('text=Pronto')).toBeVisible({ timeout: 15_000 });
  // a rede "volta" nos dois: ambos refazem o canal
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  await a.evaluate(() => window.dispatchEvent(new Event('online')));
  await a.click('role=button[name="Adicionar um bot"]');
  await expect(b.locator('text=Bot 1')).toBeVisible({ timeout: 15_000 });
  await expect(b.locator('.faixa-religar')).toHaveCount(0, { timeout: 15_000 });
});

test('partilhar link: sem menu do sistema, copia o link com a impressão da TV', async ({ browser }) => {
  const [a, codigo] = await criar(browser);
  await a.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined }));
  await a.click('.codigo-btn');
  await a.click('.popup-codigo .partilhar');
  await expect(a.locator('.popup-codigo .partilhar')).toHaveText('Link copiado!');
  const link = await a.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(new RegExp(`#/jogar\\?sala=${codigo}&k=[0-9a-f]{12}$`));
});

test('sala não encontrada: mostra o código e "Corrigir código" volta com ele escrito', async ({ browser }) => {
  const p = await (await browser.newContext(TEL)).newPage();
  await p.goto('/#/jogar?sala=ZZZZZ');
  await expect(p.locator('.codigo-falhado')).toHaveText('Código: ZZZZZ', { timeout: 25_000 });
  await p.click('text=Corrigir código');
  await expect(p.locator('#codigo')).toHaveValue('ZZZZZ');
});
