import { test, expect } from '@playwright/test';

test('Search filters cases by substring', { annotation: { type: "stableId", description: "96be261a57c7" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Search for password', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('password');
  });
  await test.step('Check visible rows', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeHidden();
  });
});
