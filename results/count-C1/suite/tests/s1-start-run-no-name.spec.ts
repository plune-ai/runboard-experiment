import { test, expect } from '@playwright/test';

test('Starting a run without a name shows Run name is required', { annotation: { type: "stableId", description: "225012070227" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Select a case', async () => {
    await page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true }).click();
  });
  await test.step('Leave Run name empty and click Start run', async () => {
    await expect(page.getByRole('textbox', { name: 'Run name', exact: true })).toHaveValue('');
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
    await expect(page.getByText('Run name is required', { exact: true })).toBeVisible();
  });
});
