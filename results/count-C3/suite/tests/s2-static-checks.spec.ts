import { test, expect } from '@playwright/test';

test('AC-06 Progress reflects share of non-untested cases', { annotation: { type: "stableId", description: "df0873f7c7de" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Read the progress metric', async () => {
    await expect(page.getByText('50% (2 of 4)')).toBeVisible();
  });
});

test('AC-07 Pass rate is passed divided by non-untested', { annotation: { type: "stableId", description: "d31bfe4bfeda" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Read the pass rate metric', async () => {
    await expect(page.getByText('50% (1 of 2)')).toBeVisible();
  });
});

test('AC-11 Signed in as offers three people', { annotation: { type: "stableId", description: "4a724bce52a2" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Inspect options of Signed in as', async () => {
    const select = page.getByRole('combobox', { name: 'Signed in as', exact: true });
    await expect(select).toContainText('Anna');
    await expect(select).toContainText('Tom');
    await expect(select).toContainText('Vera');
  });
});
