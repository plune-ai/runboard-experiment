const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');

const PEOPLE = { anna: 'Anna (lead)', tom: 'Tom (tester)', vera: 'Vera (viewer)' };

/** Everything the tests know about the pages of RunBoard. */
class RunBoard {
  constructor(page, workspace) {
    this.page = page;
    this.workspace = workspace;

    this.message = page.getByRole('alert');
    this.userSelect = page.getByLabel('Signed in as');

    // Cases page
    this.title = page.getByLabel('Title', { exact: true });
    this.priority = page.getByLabel('Priority');
    this.addButton = page.getByRole('button', { name: 'Add case' });
    this.search = page.getByLabel('Search');
    this.selectAll = page.getByLabel('Select all');
    this.caseRows = page.getByRole('row').filter({ has: page.getByRole('checkbox', { name: /^Select (?!all$)/ }) });
    this.runName = page.getByLabel('Run name');
    this.startButton = page.getByRole('button', { name: 'Start run' });

    // Run page
    this.state = page.locator('#state');
    this.time = page.locator('#time');
    this.summary = page.locator('#summary');
    this.finishButton = page.getByRole('button', { name: 'Finish run' });
    this.exportLink = page.getByRole('link', { name: 'Export CSV' });
  }

  /** The same workspace in another tab of the same browser. */
  async openTab() {
    const tab = new RunBoard(await this.page.context().newPage(), this.workspace);
    await tab.page.goto(this.page.url());
    return tab;
  }

  async open() {
    await this.page.goto(`/${this.workspace}`);
    await expect(this.search).toBeVisible();
  }

  async signInAs(person) {
    await this.userSelect.selectOption({ label: PEOPLE[person] });
    // The page is redrawn for the new person; a reload makes sure we look at the new one.
    await this.page.reload();
    await expect(this.userSelect.locator('option:checked')).toHaveText(PEOPLE[person]);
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
    await expect(this.runHeading(name)).toBeVisible();
  }

  runHeading(name) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  runListRow(name) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  // --- cases -------------------------------------------------------------

  pick(title) {
    return this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
  }

  caseRow(title) {
    return this.page.getByRole('row').filter({ has: this.pick(title) });
  }

  /** Checks the exact list of titles shown, in any order. */
  async expectCases(titles) {
    await expect
      .poll(async () => (await this.caseRows.locator('td:nth-child(2)').allTextContents()).sort())
      .toEqual([...titles].sort());
  }

  async submitCase(title, priority) {
    await this.title.fill(title);
    if (priority) await this.priority.selectOption(priority);
    await this.addButton.click();
  }

  async addCases(...titles) {
    for (const title of titles) {
      await this.submitCase(title);
      await expect(this.caseRow(title)).toBeVisible();
    }
  }

  async rename(title, newTitle) {
    this.page.once('dialog', (dialog) => dialog.accept(newTitle));
    await this.caseRow(title).getByRole('button', { name: 'Rename' }).click();
  }

  async archive(title) {
    await this.caseRow(title).getByRole('button', { name: 'Archive' }).click();
    await expect(this.caseRow(title)).toHaveCount(0);
  }

  // --- runs --------------------------------------------------------------

  /** Adds the cases and starts a run with all of them; ends on the run page. */
  async startRunWith(name, titles) {
    await this.addCases(...titles);
    await this.startRun(name, titles);
  }

  async startRun(name, titles) {
    for (const title of titles) await this.pick(title).check();
    await this.runName.fill(name);
    await this.startButton.click();
    await expect(this.runHeading(name)).toBeVisible();
  }

  status(title) {
    return this.page.getByLabel(`Status of ${title}`, { exact: true });
  }

  note(title) {
    return this.page.getByLabel(`Note for ${title}`, { exact: true });
  }

  saveButton(title) {
    return this.page.getByRole('row').filter({ has: this.status(title) }).getByRole('button', { name: 'Save' });
  }

  /** Fills in a result and presses Save, without judging the outcome. */
  async submitResult(title, status, note) {
    await this.status(title).selectOption(status);
    if (note !== undefined) await this.note(title).fill(note);
    await this.saveButton(title).click();
  }

  /** Saves a result and waits until the server has accepted it. */
  async saveResult(title, status, note) {
    const answer = this.page.waitForResponse((r) => r.request().method() !== 'GET');
    await this.submitResult(title, status, note);
    expect((await answer).ok(), `saving "${status}" for "${title}"`).toBe(true);
    await expect(this.message).toBeEmpty();
  }

  /** What is really stored, as opposed to what is typed into the page. */
  async expectStoredResult(title, status, note = '') {
    await this.page.reload();
    await expect(this.status(title)).toHaveValue(status);
    await expect(this.note(title)).toHaveValue(note);
  }

  async expectSummary({ progress, passRate, ...counts }) {
    if (progress !== undefined) await expect(this.summary).toHaveText(new RegExp(`Progress ${percent(progress)}(?![\\d.%])`));
    if (passRate !== undefined) await expect(this.summary).toHaveText(new RegExp(`Pass rate ${percent(passRate)}(?![\\d.%])`));
    for (const [name, count] of Object.entries(counts)) {
      await expect(this.summary).toHaveText(new RegExp(`${name} ${count}(?!\\d)`, 'i'));
    }
  }

  async finish() {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.finishButton.click();
    await expect(this.state).toHaveText('Finished');
  }

  async exportCsv() {
    const download = this.page.waitForEvent('download');
    await this.exportLink.click();
    const file = await download;
    const chunks = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    return { fileName: file.suggestedFilename(), text: Buffer.concat(chunks).toString('utf8') };
  }

  // --- requests past the page ---------------------------------------------

  /** Sends a request as the person signed in now, as if the page did not hide anything. */
  async request(method, path, data) {
    return this.page.request.fetch(`/api/${this.workspace}/${path}`, { method, data });
  }

  async data(path) {
    const response = await this.request('GET', path);
    expect(response.ok()).toBe(true);
    return response.json();
  }
}

/**
 * Source of a regular expression for a percentage. Whole values may read "50%" or "50.0%":
 * the product owner's answer does not settle which.
 */
function percent(value) {
  if (value === 'n/a') return 'n/a';
  return Number.isInteger(value) ? `${value}(?:\\.0)?%` : `${String(value).replace('.', '\\.')}%`;
}

const test = base.extend({
  /** RunBoard opened as Anna in a new, empty workspace, so tests never see each other's data. */
  board: async ({ page }, use) => {
    const board = new RunBoard(page, `e2e-${randomUUID()}`);
    await board.open();
    await use(board);
  },
});

module.exports = { test, expect, percent };
