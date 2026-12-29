import { test, expect } from '@playwright/test';

test.describe('Run 6 static checks', () => {
  test('Row status of Login with a valid password shows passed', { annotation: { type: "stableId", description: "8c563c476c6d" } }, async ({ page }) => {
    await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
    await test.step('Locate the status combobox', async () => {
      const status = page.getByRole('combobox', { name: 'Status of Login with a valid password', exact: true });
      await expect(status).toBeVisible();
      await expect(status).toHaveValue('passed');
    });
  });

  test('Failed row Login with a wrong password keeps its note', { annotation: { type: "stableId", description: "febc3ff181ee" } }, async ({ page }) => {
    await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
    await test.step('Check status and note', async () => {
      await expect(page.getByRole('combobox', { name: 'Status of Login with a wrong password', exact: true })).toHaveValue('failed');
      await expect(page.getByRole('textbox', { name: 'Note for Login with a wrong password', exact: true })).toHaveValue('No error message');
    });
  });

  test('Progress reflects share of non-untested cases', { annotation: { type: "stableId", description: "c5844b866f37" } }, async ({ page }) => {
    await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
    await test.step('Read progress statistic', async () => {
      await expect(page.getByText(/Progress.*50%/i)).toBeVisible();
    });
  });

  test('Pass rate equals passed divided by non-untested cases', { annotation: { type: "stableId", description: "2bfb9f848251" } }, async ({ page }) => {
    await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
    await test.step('Read pass rate statistic', async () => {
      await expect(page.getByText(/Pass rate.*50%/i)).toBeVisible();
    });
  });
});
