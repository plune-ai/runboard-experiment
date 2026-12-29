const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const base = require('@playwright/test');
const { expect } = base;

const ANNA = 'Anna (lead)';
const TOM = 'Tom (tester)';
const VERA = 'Vera (viewer)';

/** The app as a person sees it. One instance per browser tab. */
class RunBoard {
  constructor(page, workspace) {
    this.page = page;
    this.workspace = workspace;
    this.message = page.getByRole('alert');
    this.user = page.getByLabel('Signed in as');

    this.title = page.getByLabel('Title', { exact: true });
    this.priority = page.getByRole('combobox', { name: 'Priority' });
    this.addButton = page.getByRole('button', { name: 'Add case' });
    this.search = page.getByLabel('Search');
    this.selectAll = page.getByLabel('Select all');
    this.runName = page.getByLabel('Run name');
    this.startButton = page.getByRole('button', { name: 'Start run' });

    this.state = page.locator('#state');
    this.time = page.locator('#time');
    this.summary = page.locator('#summary');
    this.finishButton = page.getByRole('button', { name: 'Finish run' });
    this.exportLink = page.getByRole('link', { name: 'Export CSV' });
  }

  async openCases() {
    await this.page.goto(`/${this.workspace}`);
    await expect(this.search).toBeVisible();
  }

  async openRuns() {
    await this.page.getByRole('button', { name: 'Runs', exact: true }).click();
    await expect(this.page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
  }

  /** Reloads, so whatever is on the page afterwards was rendered for this person. */
  async signInAs(person) {
    await this.user.selectOption({ label: person });
    await this.page.reload();
    await expect(this.user.locator('option:checked')).toHaveText(person);
  }

  // ---- cases

  /** Select, title, priority, actions: the row whose title is exactly `title`. */
  caseRow(title) {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('cell', { name: title, exact: true }),
    });
  }

  /** Titles in the list, in order. An empty list has one "No cases" cell and no checkboxes. */
  caseTitles() {
    return this.page.locator('tbody tr').filter({ has: this.page.getByRole('checkbox') })
      .locator('td:nth-child(2)');
  }

  pick(title) {
    return this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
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
      // The form is redrawn after a successful add; do not type into the old one.
      await expect(this.title).toHaveValue('');
    }
  }

  async rename(title, answer) {
    this.page.once('dialog', (d) => (answer === null ? d.dismiss() : d.accept(answer)));
    await this.caseRow(title).getByRole('button', { name: 'Rename' }).click();
  }

  async archive(title) {
    await this.caseRow(title).getByRole('button', { name: 'Archive' }).click();
  }

  // ---- runs

  async startRun(name, titles) {
    for (const title of titles) await this.pick(title).check();
    await this.runName.fill(name);
    await this.startButton.click();
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }

  /** Fresh workspace -> cases -> a started run, left open. */
  async newRun(titles, name = 'Smoke') {
    await this.openCases();
    await this.addCases(...titles);
    await this.startRun(name, titles);
  }

  runRow(name) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  status(title) {
    return this.page.getByLabel(`Status of ${title}`, { exact: true });
  }

  note(title) {
    return this.page.getByLabel(`Note for ${title}`, { exact: true });
  }

  saveButton(title) {
    return this.page.getByRole('row').filter({ has: this.status(title) })
      .getByRole('button', { name: 'Save' });
  }

  runTitles() {
    return this.page.getByLabel(/^Status of /);
  }

  async submitResult(title, status, note = '') {
    await this.status(title).selectOption(status);
    await this.note(title).fill(note);
    await this.saveButton(title).click();
  }

  /** Saves, reloads and checks that the server really has the result. */
  async saveResult(title, status, note = '') {
    const answer = await this.sent(() => this.submitResult(title, status, note));
    expect(answer.ok(), `saving "${status}" for "${title}"`).toBe(true);
    await this.page.reload();
    await this.expectResult(title, status, note);
  }

  async expectResult(title, status, note = '') {
    await expect(this.status(title)).toHaveValue(status);
    await expect(this.note(title)).toHaveValue(note);
  }

  /** Runs an action that must send a change to the server; returns the server's answer. */
  async sent(action) {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() !== 'GET'),
      action(),
    ]);
    return response;
  }

  /** "Finish run" with an answer to the confirmation. */
  async finish({ confirm = true } = {}) {
    this.page.once('dialog', (d) => (confirm ? d.accept() : d.dismiss()));
    await this.finishButton.click();
  }

  async expectSummary({ progress, passRate, ...counts }) {
    const percent = (v) => (v === 'n/a' ? 'n/a'
      // Whether a whole number is "50%" or "50.0%" is not settled by the criteria.
      : `${String(v).replace('.', '\\.')}${Number.isInteger(v) ? '(\\.0)?' : ''}%`);
    await expect(this.summary).toHaveText(new RegExp(`Progress ${percent(progress)}(?![\\d.%])`));
    await expect(this.summary).toHaveText(new RegExp(`Pass rate ${percent(passRate)}(?![\\d.%])`));
    for (const [name, n] of Object.entries(counts)) {
      await expect(this.summary).toHaveText(new RegExp(`${name} ${n}(?!\\d)`, 'i'));
    }
  }

  /** Clicks "Export CSV" and returns { fileName, header, rows } with quoting resolved. */
  async exportCsv() {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.exportLink.click(),
    ]);
    const text = (await readFile(await download.path(), 'utf8')).replace(/^\uFEFF/, '');
    const [header, ...rows] = parseCsv(text);
    return { fileName: download.suggestedFilename(), firstLine: text.split(/\r?\n/)[0], header, rows };
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** Not offered to this person: absent, hidden or disabled. Check that the page is drawn first. */
async function expectUnavailable(locator) {
  await expect.poll(async () => {
    for (const el of await locator.all()) {
      if (await el.isVisible() && await el.isEnabled()) return 'available';
    }
    return 'unavailable';
  }).toBe('unavailable');
}

const test = base.test.extend({
  // Every test has its own workspace, so tests share no data and can run in parallel or again.
  workspace: async ({}, use) => use(`qa-${randomUUID()}`),
  app: async ({ page, workspace }, use) => use(new RunBoard(page, workspace)),
  // A second tab of the same browser: same person, same workspace.
  secondTab: async ({ context, workspace }, use) => use(new RunBoard(await context.newPage(), workspace)),
  // Somebody else's browser, looking at the same workspace.
  colleague: async ({ browser, workspace, baseURL }, use) => {
    const context = await browser.newContext({ baseURL });
    await use(new RunBoard(await context.newPage(), workspace));
    await context.close();
  },
});

module.exports = { test, expect, expectUnavailable, RunBoard, ANNA, TOM, VERA };
