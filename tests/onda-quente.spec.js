import { test, expect } from '@playwright/test';

test('carrega painel e mapa sem erros de JavaScript ou assets locais', async ({ page }) => {
  const errors = [];
  const failedLocalResponses = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => { if (request.url().startsWith('http://127.0.0.1:4173')) failedLocalResponses.push(request.url()); });
  page.on('response', response => {
    if (response.url().startsWith('http://127.0.0.1:4173') && response.status() >= 400) {
      failedLocalResponses.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Uberlândia/i })).toBeVisible();
  await expect(page.locator('.leaflet-container').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Filtrar por categoria' })).toBeVisible();
  await expect(page.getByText(/Sobre as zonas:/i)).toBeVisible();
  expect(errors).toEqual([]);
  expect(failedLocalResponses).toEqual([]);
});

test('abre, valida e envia o formulário de cadastro local', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cadastrar empresa' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Nome da empresa')).toHaveAttribute('required', '');
  await expect(page.getByLabel('Endereço completo')).toHaveAttribute('required', '');
  await page.getByLabel('Nome da empresa').fill('Comércio de Teste');
  await page.getByLabel('Endereço completo').fill('Praça Tubal Vilela, Centro, Uberlândia - MG');
  await page.getByRole('button', { name: 'Enviar cadastro' }).click();
  await expect(page.getByRole('heading', { name: 'Comércio de Teste' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('salvo neste navegador');
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`não cria rolagem horizontal em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  });
}
