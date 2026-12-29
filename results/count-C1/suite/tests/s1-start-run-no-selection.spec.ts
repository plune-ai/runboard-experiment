import { test, expect } from '@playwright/test';

test('Starting a run with no case selected shows Select at least one case', { annotation: { type: "stableId", description: "c4b8d75439ef" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter run name and click Start run', async () => {
    await page.getByRole('textbox', { name: 'Run name', exact: true }).fill('Smoke run');
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
    await expect(page.getByText('Select at least one case', { exact: true })).toBeVisible();
  });
});
