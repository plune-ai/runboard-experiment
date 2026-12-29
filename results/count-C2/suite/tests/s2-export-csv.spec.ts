import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test('Export CSV downloads file with header and one line per case', { annotation: { type: "stableId", description: "238b353c115f" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const link = page.getByRole('link', { name: 'Export CSV', exact: true });
  await expect(link).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    link.click(),
  ]);
  await test.step('Verify CSV content', async () => {
    const filePath = await download.path();
    const text = fs.readFileSync(filePath, 'utf-8');
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    expect(lines[0]).toBe('Case,Status,Note');
    expect(lines.slice(1)).toHaveLength(4);
  });
});
