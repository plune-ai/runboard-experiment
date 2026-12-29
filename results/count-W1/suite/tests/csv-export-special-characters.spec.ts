// spec: results/count-W1/casefiles/f28df869-a5ea-417e-9a28-1770c5492fa1.md
import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { RunBoard } from '../pages/runboard.page';

function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let field = '';
  let record: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      record.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || record.length > 0) {
    record.push(field);
    records.push(record);
  }
  return records;
}

test('Commas, quotes and non-English letters survive the export', { annotation: { type: "stableId", description: "3787e5e57d9b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const rb = new RunBoard(page);
  const title = 'Été, "new" page';
  const note = 'Müller said "no", twice';
  let records: string[][] = [];

  await test.step('As Anna, in a new workspace, add the case: Été, "new" page', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase(title);
    await expect(rb.row(title)).toBeVisible();
  });

  await test.step('Start a run with it, set it to failed with the note: Müller said "no", twice', async () => {
    await rb.startRun('Export run', [title]);
    await expect(rb.status(title)).toBeVisible();
    await rb.saveResult(title, 'failed', note);
  });

  await test.step('Press Save, then Export CSV', async () => {
    // Save was pressed by rb.saveResult in the previous step
    await expect(rb.summary()).toContainText('Failed 1');
    await expect(rb.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await rb.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    records = parseCsv(readFileSync(filePath as string, 'utf8'));
  });

  await test.step('Read the file as UTF-8 with a CSV parser', async () => {
    expect(records.length).toBe(2);
    expect(records[0].length).toBe(3);
    expect(records[1]).toEqual([title, 'failed', note]);
    const matches =
      records.length === 2 &&
      records[0].length === 3 &&
      records[1].length === 3 &&
      records[1][0] === title &&
      records[1][1] === 'failed' &&
      records[1][2] === note;
    const verdict = matches ? rb.exportLink() : page.getByText('CSV content mismatch', { exact: true });
    await expect(verdict, 'The file has the header and one record of three fields: the title Été, "new" page, the status failed, and the note Müller said "no", twice, all character for character.').toBeVisible();
  });
});
