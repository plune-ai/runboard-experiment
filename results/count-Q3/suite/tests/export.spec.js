const fs = require('fs');
const { test, expect, addCases, startRun, saveResult, finishRun } = require('./helpers');

// Small CSV reader (quotes, doubled quotes, commas and line breaks inside quotes).
function parseCsv(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell); else rows.pop();
  return rows;
}

async function exportCsv(page) {
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Export CSV' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
  const text = fs.readFileSync(await download.path(), 'utf8');
  expect(text.split(/\r?\n/)[0]).toBe('Case,Status,Note');
  return parseCsv(text).slice(1).sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

test.describe('AC-10 export', () => {
  test('one line per case of the run, with status and note', async ({ page }) => {
    await addCases(page, 'A', 'B', 'C', 'D', 'Not in the run');
    await startRun(page, 'Run', ['A', 'B', 'C', 'D']);
    await saveResult(page, 'A', 'passed');
    await saveResult(page, 'B', 'failed', 'Ошибка – größer');
    await saveResult(page, 'C', 'blocked', 'no access');
    const expected = [
      ['A', 'passed', ''], ['B', 'failed', 'Ошибка – größer'], ['C', 'blocked', 'no access'], ['D', 'untested', ''],
    ];
    expect(await exportCsv(page)).toEqual(expected);
    await finishRun(page);
    expect(await exportCsv(page), 'after finishing').toEqual(expected);
  });

  test('commas and quotes do not break the columns', async ({ page }) => {
    await addCases(page, 'Open "File", then close');
    await startRun(page, 'Run', ['Open "File", then close']);
    await saveResult(page, 'Open "File", then close', 'failed', 'says "no", twice');
    expect(await exportCsv(page)).toEqual([['Open "File", then close', 'failed', 'says "no", twice']]);
  });

  test('a note starting with "=" gets an apostrophe, other notes do not', async ({ page }) => {
    await addCases(page, 'A', 'B');
    await startRun(page, 'Run', ['A', 'B']);
    await saveResult(page, 'A', 'failed', '=1+1');
    await saveResult(page, 'B', 'failed', 'a=b');
    expect(await exportCsv(page)).toEqual([['A', 'failed', "'=1+1"], ['B', 'failed', 'a=b']]);
  });

  for (const who of ['tom', 'vera']) {
    test(`${who} can export`, async ({ page, openAs }) => {
      await addCases(page, 'A');
      await startRun(page, 'Run', ['A']);
      await saveResult(page, 'A', 'passed', 'ok');
      const other = await openAs(who, page.url());
      expect(await exportCsv(other)).toEqual([['A', 'passed', 'ok']]);
    });
  }
});
