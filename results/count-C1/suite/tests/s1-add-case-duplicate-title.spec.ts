import { test, expect } from '@playwright/test';

test('Adding a duplicate title with different letter case is rejected', { annotation: { type: "stableId", description: "eaf1f98415ae" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter duplicate title in upper case and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('LOGIN WITH A VALID PASSWORD');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Error is shown and only one such case remains', async () => {
    await expect(page.getByText('A case with this title already exists', { exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: /Login with a valid password/i })).toHaveCount(1);
  });
});
