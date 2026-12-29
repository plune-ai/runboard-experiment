import { test, expect } from '@playwright/test';

test('Selecting a status changes the dropdown value locally', { annotation: { type: "stableId", description: "367c1d0843fb" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const status = page.getByRole('combobox', { name: 'Status of Export the report', exact: true });
  await test.step('Select passed', async () => {
    await status.selectOption('passed');
  });
  await test.step('Verify value', async () => {
    await expect(status).toHaveValue('passed');
  });
});
