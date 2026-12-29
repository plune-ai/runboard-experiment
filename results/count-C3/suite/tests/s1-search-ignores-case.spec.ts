import { test, expect } from '@playwright/test';

test('Search ignores letter case', { annotation: { type: "stableId", description: "b45c695e603c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Search for EXPORT', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('EXPORT');
  });
  await test.step('Check rows', async () => {
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeHidden();
  });
});
