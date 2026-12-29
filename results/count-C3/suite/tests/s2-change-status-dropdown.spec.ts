import { test, expect } from '@playwright/test';

test('Changing a status in the dropdown updates the selected value locally', { annotation: { type: "stableId", description: "d8af4416f86a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const status = page.getByRole('combobox', { name: 'Status of Export the report', exact: true });
  await test.step('Select passed in the status combobox', async () => {
    await status.selectOption('passed');
  });
  await test.step('The combobox shows passed', async () => {
    await expect(status).toHaveValue('passed');
  });
});
