import { test, expect } from '@playwright/test';

test('Cases list shows the four seeded active cases', { annotation: { type: "stableId", description: "7b45ea15ee6e" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const names = ['Login with a valid password', 'Login with a wrong password', 'Export the report', 'Reset the password'];
  await test.step('Rows with Rename and Archive buttons are visible', async () => {
    for (const n of names) {
      const row = page.getByRole('row', { name: `Select ${n} ${n} medium Rename Archive`, exact: true });
      await expect(row).toBeVisible();
      await expect(row.getByRole('button', { name: 'Rename', exact: true })).toBeVisible();
      await expect(row.getByRole('button', { name: 'Archive', exact: true })).toBeVisible();
    }
  });
});
