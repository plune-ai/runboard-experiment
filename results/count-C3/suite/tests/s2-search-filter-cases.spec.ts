import { test, expect } from '@playwright/test';

test('AC-03 Search filters cases case-insensitively', { annotation: { type: "stableId", description: "eef28519a405" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Open the Cases tab', async () => {
    await page.getByRole('button', { name: 'Cases', exact: true }).click();
  });
  await test.step('Type PASSWORD into Search', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('PASSWORD');
  });
  await test.step('Only password rows remain', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeHidden();
  });
});
