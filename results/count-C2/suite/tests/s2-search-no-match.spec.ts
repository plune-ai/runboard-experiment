import { test, expect } from '@playwright/test';

test('Search with no matching text shows no cases', { annotation: { type: "stableId", description: "df35ca7de0bf" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Open Cases tab and search', async () => {
    await page.getByRole('button', { name: 'Cases', exact: true }).click();
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('zzzz-nomatch');
  });
  await test.step('Verify no case rows', async () => {
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toHaveCount(0);
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toHaveCount(0);
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toHaveCount(0);
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toHaveCount(0);
  });
});
