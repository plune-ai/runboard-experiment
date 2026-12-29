import { test, expect } from '@playwright/test';

test('Search by partial title shows only matching cases', { annotation: { type: "stableId", description: "cb21f90afcb6" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter password in Search', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('password');
  });
  await test.step('Only matching cases are listed', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeHidden();
  });
});
