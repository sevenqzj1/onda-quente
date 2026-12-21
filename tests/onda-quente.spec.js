import { test, expect } from '@playwright/test';

test('carrega o painel e o mapa sem erros de página', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Uberlândia/i })).toBeVisible();
  await expect(page.locator('.leaflet-container')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Filtrar por categoria' })).toBeVisible();
  await expect(page.getByText(/Sobre as zonas:/i)).toBeVisible();
  expect(errors).toEqual([]);
});

test('abre e valida o formulário de cadastro', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cadastrar empresa' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Nome da empresa')).toHaveAttribute('required', '');
  await expect(page.getByLabel('Endereço completo')).toHaveAttribute('required', '');
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`não cria rolagem horizontal em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  });
}
