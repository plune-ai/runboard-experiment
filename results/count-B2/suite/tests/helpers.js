const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const base = require('@playwright/test');
const { expect } = base;

/** Everything a person does in RunBoard, through the UI only. */
class Board {
  constructor(page, workspace) {
    this.page = page;
    this.workspace = workspace;
    this.alert = page.getByRole('alert');
    this.main = page.locator('#main');
    this.title = page.getByLabel('Title', { exact: true });
    this.addButton = page.getByRole('button', { name: 'Add case' });
    this.search = page.getByLabel('Search');
    this.runName = page.getByLabel('Run name');
    this.startButton = page.getByRole('button', { name: 'Start run' });
    this.finishButton = page.getByRole('button', { name: 'Finish run' });
    this.exportLink = page.getByRole('link', { name: 'Export CSV' });
    this.titles = page.locator('#rows tr[data-id] td:nth-child(2)');
    this.runTitles = this.main.locator('tr[data-id] td:first-child');
  }

  /** Another tab of the same browser (shares the signed-in person). */
  async secondTab() {
    const tab = new Board(await this.page.context().newPage(), this.workspace);
    await tab.open();
    return tab;
  }

  async open() {
    await this.page.goto(`/${this.workspace}`);
    await expect(this.search).toBeVisible();
  }

  async openCases() {
    await this.page.getByRole('button', { name: 'Cases', exact: true }).click();
    await expect(this.search).toBeVisible();
  }

  async openRuns() {
    await this.page.getByRole('button', { name: 'Runs', exact: true }).click();
    await expect(this.page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
  }

  async openRun(name) {
    await this.openRuns();
    await this.page.getByRole('link', { name, exact: true }).click();
    await this.expectRunOpen(name);
  }

  async expectRunOpen(name) {
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }

  async signInAs(label) {
    await this.page.getByLabel('Signed in as').selectOption({ label });
  }

  row(title) {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: title, exact: true }) });
  }

  pick(title) {
    return this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
  }

  /** Submits the form without expecting success. */
  async submitCase(title, priority) {
    await this.title.fill(title);
    if (priority) await this.page.getByLabel('Priority').selectOption(priority);
    await this.addButton.click();
  }

  // Waiting for the row matters: the page is redrawn after a successful add.
  async addCases(...titles) {
    for (const title of titles) {
      await this.submitCase(title);
      await expect(this.row(title)).toBeVisible();
    }
  }

  async rename(title, newTitle) {
    this.page.once('dialog', (d) => d.accept(newTitle));
    await this.row(title).getByRole('button', { name: 'Rename' }).click();
  }

  async archive(title) {
    await this.row(title).getByRole('button', { name: 'Archive' }).click();
  }

  async startRun(name, titles) {
    for (const title of titles) await this.pick(title).check();
    await this.runName.fill(name);
    await this.startButton.click();
    await this.expectRunOpen(name);
  }

  /** New cases plus a run holding all of them; ends on the run page. */
  async seedRun(name, titles) {
    await this.addCases(...titles);
    await this.startRun(name, titles);
  }

  status(title) {
    return this.page.getByLabel(`Status of ${title}`, { exact: true });
  }

  note(title) {
    return this.page.getByLabel(`Note for ${title}`, { exact: true });
  }

  saveButton(title) {
    return this.main.locator('tr').filter({ has: this.status(title) }).getByRole('button', { name: 'Save' });
  }

  /** Clicks Save and waits for the server's answer, whatever it is. */
  async submitResult(title, status, note) {
    await this.status(title).selectOption(status);
    if (note !== undefined) await this.note(title).fill(note);
    const answered = this.page.waitForResponse((r) => r.request().method() !== 'GET');
    await this.saveButton(title).click();
    await (await answered).finished();
    // The app redraws the table right after the answer, and anything typed before
    // that is lost, so let two frames pass before touching the page again.
    await this.page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
  }

  async saveResult(title, status, note) {
    await this.submitResult(title, status, note);
    await expect(this.alert).toBeEmpty();
    await expect(this.status(title)).toHaveValue(status);
  }

  /** What is really stored, as opposed to what the form still shows. */
  async expectStored(title, status, note = '') {
    await this.page.reload();
    await expect(this.status(title)).toHaveValue(status);
    await expect(this.note(title)).toHaveValue(note);
  }

  async expectSummary({ progress, passRate }) {
    await expect(this.main).toContainText(new RegExp(`Progress ${progress.source}`));
    await expect(this.main).toContainText(new RegExp(`Pass rate ${passRate.source}`));
  }

  async finish() {
    this.page.once('dialog', (d) => d.accept());
    await this.finishButton.click();
    await this.expectFinished();
  }

  async expectFinished() {
    await expect(this.main.getByText('Finished', { exact: true })).toBeVisible();
  }

  async expectInProgress() {
    await expect(this.main.getByText('In progress', { exact: true })).toBeVisible();
  }

  async exportCsv() {
    const download = this.page.waitForEvent('download');
    await this.exportLink.click();
    const file = await download;
    return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
  }
}

/** Minimal RFC 4180 reader, so tests check cells and not a quoting style. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') (cell += '"'), i++;
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n') rows.push([...row, cell]), (row = []), (cell = '');
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

const test = base.test.extend({
  // A fresh workspace per test: no shared data, any order, any parallelism.
  board: async ({ page }, use) => {
    const board = new Board(page, `e2e-${randomUUID()}`);
    await board.open();
    await use(board);
  },
});

const ANNA = 'Anna (lead)';
const TOM = 'Tom (tester)';
const VERA = 'Vera (viewer)';

module.exports = { test, expect, Board, parseCsv, ANNA, TOM, VERA };
