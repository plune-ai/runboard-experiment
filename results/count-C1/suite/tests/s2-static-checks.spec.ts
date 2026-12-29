import { test, expect } from '@playwright/test';

test('Run detail shows status combobox for each case', { annotation: { type: "stableId", description: "5c135e615b86" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Observe the cases table', async () => {
    await expect(page.getByRole('combobox', { name: 'Status of Login with a valid password', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Status of Login with a wrong password', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Status of Export the report', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Status of Reset the password', exact: true })).toBeVisible();
  });
});

test('Finish run and Export CSV controls are visible', { annotation: { type: "stableId", description: "c7c2132b827a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Observe the page actions', async () => {
    await expect(page.getByRole('button', { name: 'Finish run', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Export CSV', exact: true })).toBeVisible();
  });
});

test('AC-11 Signed in as switcher offers three people', { annotation: { type: "stableId", description: "a1876231caa9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  await test.step('Inspect combobox Signed in as options', async () => {
    const switcher = page.getByRole('combobox', { name: 'Signed in as', exact: true });
    await expect(switcher).toBeVisible();
    await expect(switcher.getByRole('option')).toHaveText(['Anna (lead)', 'Tom (tester)', 'Vera (viewer)']);
  });
});
