const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const base = require('@playwright/test');
const { expect } = base;

/** Everything a person can do on the screen. Locators use roles and labels. */
class Board {
  constructor(page, workspace) {
    this.page = page;
    this.workspace = workspace;
    this.alert = page.getByRole('alert');
    this.user = page.getByLabel('Signed in as');
    this.title = page.getByLabel('Title', { exact: true });
    this.search = page.getByLabel('Search');
    this.runName = page.getByLabel('Run name');
    this.addButton = page.getByRole('button', { name: 'Add case' });
    this.startButton = page.getByRole('button', { name: 'Start run' });
    this.finishButton = page.getByRole('button', { name: 'Finish run' });
    this.exportLink = page.getByRole('link', { name: 'Export CSV' });
    this.caseBoxes = page.getByRole('checkbox', { name: /^Select (?!all$)/ });
    this.summary = page.getByText(/Progress .*Pass rate/);
    this.time = page.getByText(/^(Running for|Took) /);
  }

  // --- cases
  async open() {
    await this.page.goto(`/${this.workspace}`);
    await expect(this.search).toBeVisible();
  }
  async submitCase(title, priority = 'medium') {
    await this.title.fill(title);
    await this.page.getByLabel('Priority').selectOption(priority);
    await this.addButton.click();
  }
  async addCase(title, priority) {
    await this.submitCase(title, priority);
    await expect(this.caseRow(title)).toBeVisible();
  }
  async addCases(...titles) {
    for (const title of titles) await this.addCase(title);
  }
  caseRow(title) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('cell', { name: title, exact: true }) });
  }
  pick(title) {
    return this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
  }
  /** The complete list, in any order. */
  async expectCases(titles) {
    await expect(this.caseBoxes).toHaveCount(titles.length);
    for (const title of titles) await expect(this.caseRow(title)).toHaveCount(1);
  }
  async rename(title, newTitle) {
    this.page.once('dialog', (d) => d.accept(newTitle));
    await this.caseRow(title).getByRole('button', { name: 'Rename' }).click();
  }
  async archive(title) {
    await this.caseRow(title).getByRole('button', { name: 'Archive' }).click();
    // The app redraws the page after the answer; anything typed before that is lost.
    await expect(this.caseRow(title)).toHaveCount(0);
  }

  // --- runs
  async startRun(name, titles) {
    for (const title of titles) await this.pick(title).check();
    await this.runName.fill(name);
    await this.startButton.click();
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  /** Add the cases and open a new run with all of them. */
  async seedRun(name, titles) {
    await this.open();
    await this.addCases(...titles);
    await this.startRun(name, titles);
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
    return this.page.getByLabel(`Status of ${title}`, { exact: true });
  }
  note(title) {
    return this.page.getByLabel(`Note for ${title}`, { exact: true });
  }
  saveButton(title) {
    return this.page.getByRole('row').filter({ has: this.status(title) }).getByRole('button', { name: 'Save' });
  }
  async submitResult(title, status, note = '') {
    await this.status(title).selectOption(status);
    await this.note(title).fill(note);
    await this.saveButton(title).click();
  }
  /**
   * Save, wait for the server and reload. The reload matters: the app redraws the
   * run after the answer, and input made between the two would be lost.
   */
  async saveResult(title, status, note = '') {
    const answered = this.page.waitForResponse((r) => r.request().method() !== 'GET');
    await this.submitResult(title, status, note);
    expect((await answered).ok(), `saving ${status} for ${title}`).toBe(true);
    await this.page.reload();
    await this.expectResult(title, status, note);
  }
  async expectResult(title, status, note = '') {
    await expect(this.status(title)).toHaveValue(status);
    await expect(this.note(title)).toHaveValue(note);
  }
  async expectState(state) {
    await expect(this.page.getByText(state, { exact: true })).toBeVisible();
  }
  /** Finish; returns the confirmation text, or null when nothing was asked. */
  async finish({ accept = true } = {}) {
    let asked = null;
    const onDialog = async (d) => {
      asked = d.message();
      await (accept ? d.accept() : d.dismiss());
    };
    this.page.on('dialog', onDialog);
    await this.finishButton.click();
    await this.expectState(accept ? 'Finished' : 'In progress');
    this.page.off('dialog', onDialog);
    return asked;
  }
  async signIn(label) {
    await this.user.selectOption({ label });
    // The page redraws after the switch; a reload makes the new role certain.
    await this.page.reload();
    await expect(this.user.locator('option:checked')).toHaveText(label);
    await expect(this.page.getByRole('table')).toBeVisible();
  }
  async exportCsv() {
    const downloading = this.page.waitForEvent('download');
    await this.exportLink.click();
    const download = await downloading;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);
    return readFile(await download.path(), 'utf8');
  }
}

/** Minimal RFC 4180 reader: quoted fields, doubled quotes, LF or CRLF. */
function parseCsv(text) {
  const rows = [[]];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(field); field = ''; }
    else if (c === '\n') { rows.at(-1).push(field); field = ''; rows.push([]); }
    else if (c !== '\r') field += c;
  }
  if (field || rows.at(-1).length) rows.at(-1).push(field);
  else rows.pop();
  return rows;
}

const test = base.test.extend({
  /** A name nobody has used, therefore an empty workspace. */
  workspace: async ({}, use) => use(`qa-${randomUUID()}`),
  board: async ({ page, workspace }, use) => use(new Board(page, workspace)),
});

module.exports = { test, expect, Board, parseCsv };
