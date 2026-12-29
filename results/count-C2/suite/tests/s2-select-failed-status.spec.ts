import { test, expect } from '@playwright/test';

test('Selecting failed in a status dropdown changes the selected value', { annotation: { type: "stableId", description: "611f9626de8b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const status = page.getByRole('combobox', { name: 'Status of Export the report', exact: true });
  await test.step('Select failed', async () => {
    await status.selectOption('failed');
  });
  await test.step('Verify selected value', async () => {
    await expect(status).toHaveValue('failed');
  });
});
