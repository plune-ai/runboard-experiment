import { test, expect } from '@playwright/test';

test('Search with no matching text shows no cases', { annotation: { type: "stableId", description: "8c806a4c1a19" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Search for zzqq', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('zzqq');
  });
  await test.step('Check no rows are shown', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeHidden();
  });
});
