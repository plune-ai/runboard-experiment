const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const base = require('@playwright/test');
const { expect } = base;

const STATUSES = ['Passed', 'Failed', 'Blocked', 'Untested'];

/** Page object for one browser tab on one workspace. */
class Board {
  constructor(page, workspace) {
    this.page = page;
    this.workspace = workspace;
    this.alert = page.getByRole('alert');
    this.user = page.getByLabel('Signed in as');

    this.title = page.getByLabel('Title', { exact: true });
    this.priority = page.getByRole('combobox', { name: 'Priority' });
    this.addButton = page.getByRole('button', { name: 'Add case' });
    this.search = page.getByLabel('Search', { exact: true });
    this.renameButtons = page.getByRole('button', { name: 'Rename' });
    this.archiveButtons = page.getByRole('button', { name: 'Archive' });
    this.picks = page.getByRole('checkbox', { name: /^Select (?!all$)/ });
    this.selectAll = page.getByRole('checkbox', { name: 'Select all' });
    this.runName = page.getByLabel('Run name', { exact: true });
    this.startButton = page.getByRole('button', { name: 'Start run' });

    this.summary = page.getByText(/^Progress .*Pass rate/);
    this.finishButton = page.getByRole('button', { name: 'Finish run' });
    this.saveButtons = page.getByRole('button', { name: 'Save' });
    this.exportLink = page.getByText('Export CSV');
    this.inProgress = page.getByText('In progress', { exact: true });
    this.finished = page.getByText('Finished', { exact: true });
  }

  async open() {
    await this.page.goto('/' + this.workspace);
    await expect(this.search).toBeVisible();
  }

  /** Same workspace and same browser session (so the same signed-in person) in a second tab. */
  async secondTab(url = this.page.url()) {
    const page = await this.page.context().newPage();
    await page.goto(url);
    return new Board(page, this.workspace);
  }

  /** Switches person, then reloads so that no re-render is pending. Live switching has its own test. */
  async signInAs(name) {
    await this.user.selectOption({ label: name });
    await this.page.reload();
    await expect(this.user.locator('option:checked')).toHaveText(name);
  }

  // --- cases ---

  row(title) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('cell', { name: title, exact: true }) });
  }

  pick(title) {
    return this.page.getByRole('checkbox', { name: 'Select ' + title, exact: true });
  }

  async submitCase(title, priority) {
    await this.title.fill(title);
    if (priority) await this.priority.selectOption(priority);
    await this.addButton.click();
  }

  async addCases(...titles) {
    for (const title of titles) {
      await this.submitCase(title);
      await expect(this.row(title)).toBeVisible();
    }
  }

  /** The exact list of titles shown, in any order. */
  async expectTitles(titles) {
    await expect
      .poll(async () => {
        const labels = await this.picks.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
        return labels.map((l) => l.replace('Select ', '')).sort();
      })
      .toEqual([...titles].sort());
  }

  /** Answers the "New title" prompt; `null` cancels it. */
  async rename(from, to) {
    const dialog = this.page.waitForEvent('dialog');
    const click = this.row(from).getByRole('button', { name: 'Rename' }).click();
    const prompt = await dialog;
    expect(prompt.type()).toBe('prompt');
    await (to === null ? prompt.dismiss() : prompt.accept(to));
    await click;
  }

  async archive(title) {
    await this.row(title).getByRole('button', { name: 'Archive' }).click();
    await expect(this.row(title)).toHaveCount(0);
  }

  // --- runs ---

  async startRun(name, titles) {
    for (const title of titles) await this.pick(title).check();
    await this.runName.fill(name);
    await this.startButton.click();
    await this.expectRunOpen(name);
  }

  async expectRunOpen(name) {
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }

  async openRuns() {
    await this.page.getByRole('button', { name: 'Runs', exact: true }).click();
    await expect(this.page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
  }

  async openCases() {
    await this.page.getByRole('button', { name: 'Cases', exact: true }).click();
    await expect(this.search).toBeVisible();
  }

  runRow(name) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  status(title) {
    return this.page.getByLabel('Status of ' + title, { exact: true });
  }

  note(title) {
    return this.page.getByLabel('Note for ' + title, { exact: true });
  }

  get statuses() {
    return this.page.getByLabel(/^Status of /);
  }

  async submitResult(title, status, note) {
    await this.status(title).selectOption(status);
    if (note !== undefined) await this.note(title).fill(note);
    await this.resultRow(title).getByRole('button', { name: 'Save' }).click();
  }

  resultRow(title) {
    return this.page.getByRole('row').filter({ has: this.status(title) });
  }

  /**
   * Saves a result that changes the case's status and waits until the page shows it,
   * because saving re-renders the table and would race with the next edit.
   */
  async saveResult(title, status, note) {
    const label = status[0].toUpperCase() + status.slice(1);
    const before = (await this.counts())[label];
    await this.submitResult(title, status, note);
    await expect.poll(async () => (await this.counts())[label]).toBe(before + 1);
    await expect(this.alert).toHaveText('');
  }

  async counts() {
    const text = await this.summary.innerText();
    return Object.fromEntries(STATUSES.map((s) => [s, Number(text.match(new RegExp(s + ' (\\d+)'))[1])]));
  }

  /** Compares percentages to within half a point: the spec does not fix the rounding. */
  async expectRates(progress, passRate) {
    await expect(this.summary).toBeVisible();
    await expect
      .poll(async () => {
        const text = await this.summary.innerText();
        return [text.match(/Progress (\S+)/)[1], text.match(/Pass rate (\S+)/)[1]].map(rate);
      })
      .toEqual([near(progress), near(passRate)]);
  }

  async downloadCsv() {
    const download = this.page.waitForEvent('download');
    await this.exportLink.click();
    const file = await download;
    return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
  }
}

const rate = (text) => (/^[\d.]+%$/.test(text) ? parseFloat(text) : text);
const near = (value) => (typeof value === 'number' ? expect.closeTo(value, 0) : value);

/** Minimal RFC 4180 reader, so that quoting style and line endings are not part of the contract. */
function parseCsv(text) {
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\n$/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (src[i + 1] === '"') (cell += '"'), i++;
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') rows.at(-1).push(cell), (cell = '');
    else if (ch === '\n') rows.at(-1).push(cell), (cell = ''), rows.push([]);
    else cell += ch;
  }
  rows.at(-1).push(cell);
  return rows;
}

const test = base.test.extend({
  /** A tab on a brand-new workspace, signed in as Anna (the default). */
  board: async ({ page }, use) => {
    const board = new Board(page, 'qa-' + randomUUID());
    await board.open();
    await use(board);
  },
});

const ANNA = 'Anna (lead)';
const TOM = 'Tom (tester)';
const VERA = 'Vera (viewer)';

module.exports = { test, expect, Board, parseCsv, ANNA, TOM, VERA };
