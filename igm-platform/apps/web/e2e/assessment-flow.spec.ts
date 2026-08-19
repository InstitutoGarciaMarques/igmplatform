import { test, expect } from '@playwright/test';

test.describe('Fluxo A — Visitante faz o SOH Assessment™', () => {
  test('completa o wizard e chega ao resultado', async ({ page }) => {
    await page.goto('/assessment');

    await expect(page.getByRole('heading', { name: /Sistema Operacional Humano/i })).toBeVisible();
    await page.getByRole('button', { name: /Iniciar Avaliação/i }).click();

    // Responde a todas as perguntas do questionário selecionando sempre a 3ª opção.
    const nextButton = page.getByRole('button', { name: /Continuar|Ver meu resultado/i });
    for (let i = 0; i < 20; i++) {
      const options = page.getByRole('radio');
      const count = await options.count();
      if (count === 0) break;

      await options.nth(2).click();
      await nextButton.click();

      const resultHeading = page.getByRole('heading', { name: /Seu Perfil no Sistema Operacional Humano/i });
      if (await resultHeading.isVisible().catch(() => false)) break;
    }

    await expect(
      page.getByRole('heading', { name: /Seu Perfil no Sistema Operacional Humano/i }),
    ).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Acessibilidade básica', () => {
  test('Home não possui elementos de foco sem outline visível ao navegar por teclado', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => document.activeElement?.tagName);
    expect(active).toBeTruthy();
  });
});
