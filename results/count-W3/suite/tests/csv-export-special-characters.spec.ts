// spec: results/count-W3/casefiles/521188e8-249f-4c68-bcb6-9b2ec0c4d425.md
import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import { RunBoard } from '../pages/runboard.page';

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

test('Commas, quotes and non-English letters survive the CSV export', { annotation: { type: "stableId", description: "021686c9b54e" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  process.env.BASE_URL = process.env.BASE_URL ?? (process.env.BASE_URL ?? '') + '';
  const board = new RunBoard(page);
  const title = 'Größe, "neu" їжак';
  const note = 'a, "b", ü';

  await test.step('As Anna, open a new empty workspace and add the case: Größe, "neu" їжак', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Start a run with it and save it as "failed" with the note: a, "b", ü', async () => {
    await board.startRun('Run 1', [title]);
    await board.saveResult(title, 'failed', note);
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Press "Export CSV" and read the file as UTF-8 with a CSV parser', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    let text = fs.readFileSync(filePath, 'utf8');
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const records = parseCsv(text).filter((r) => !(r.length === 1 && r[0] === ''));
    expect(records.length, 'The file has the header and one record').toBe(2);
    expect(records[0]).toHaveLength(3);
    expect(records.slice(1), 'The file has the header and one record of exactly three values: the title, "failed" and the note, each exactly as typed.').toEqual([[title, 'failed', note]]);
  });
});
