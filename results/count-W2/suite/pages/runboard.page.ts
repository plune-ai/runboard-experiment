import { type Page } from '@playwright/test';

/** Page object of RunBoard: where things are and how a tester prepares data. It checks nothing: the checks belong to the specs. */
export class RunBoard {
  constructor(readonly page: Page) {}

  newWorkspaceName() { return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  async openWorkspace(workspace: string) { await this.page.goto((process.env.BASE_URL ?? '') + '/' + workspace); await this.search().waitFor(); }
  async signInAs(person: 'Anna' | 'Tom' | 'Vera') { await this.userSwitch().selectOption(person.toLowerCase()); }

  userSwitch() { return this.page.getByRole('combobox', { name: 'Signed in as' }); }
  casesTab() { return this.page.getByRole('button', { name: 'Cases', exact: true }); }
  runsTab() { return this.page.getByRole('button', { name: 'Runs', exact: true }); }
  message() { return this.page.getByRole('alert'); }

  title() { return this.page.getByLabel('Title', { exact: true }); }
  priority() { return this.page.getByRole('combobox', { name: 'Priority', exact: true }); }
  addCaseButton() { return this.page.getByRole('button', { name: 'Add case', exact: true }); }
  search() { return this.page.getByLabel('Search', { exact: true }); }
  selectAll() { return this.page.getByLabel('Select all', { exact: true }); }
  runName() { return this.page.getByLabel('Run name', { exact: true }); }
  startRunButton() { return this.page.getByRole('button', { name: 'Start run', exact: true }); }
  rows() { return this.page.locator('tbody tr'); }
  row(text: string) { return this.rows().filter({ has: this.page.getByRole('cell', { name: text, exact: true }) }); }
  checkbox(title: string) { return this.page.getByLabel('Select ' + title, { exact: true }); }
  renameButton(title: string) { return this.row(title).getByRole('button', { name: 'Rename', exact: true }); }
  archiveButton(title: string) { return this.row(title).getByRole('button', { name: 'Archive', exact: true }); }
  async addCase(title: string, priority = 'medium') { await this.title().fill(title); await this.priority().selectOption(priority); await this.addCaseButton().click(); }
  async renameCase(from: string, to: string) { this.page.once('dialog', d => d.accept(to)); await this.renameButton(from).click(); }
  async startRun(name: string, titles: string[]) { for (const t of titles) await this.checkbox(t).check(); await this.runName().fill(name); await this.startRunButton().click(); }

  runLink(name: string) { return this.page.getByRole('link', { name, exact: true }); }
  runHeading() { return this.page.getByRole('heading', { level: 2 }); }
  runState() { return this.page.locator('#state'); }
  runTime() { return this.page.locator('#time'); }
  summary() { return this.page.locator('#summary'); }
  status(title: string) { return this.page.getByRole('combobox', { name: 'Status of ' + title, exact: true }); }
  note(title: string) { return this.page.getByLabel('Note for ' + title, { exact: true }); }
  saveButton(title: string) { return this.rows().filter({ has: this.status(title) }).getByRole('button', { name: 'Save', exact: true }); }
  async saveResult(title: string, status: string, note = '') { await this.status(title).selectOption(status); await this.note(title).fill(note); await this.saveButton(title).click(); }
  finishRunButton() { return this.page.getByRole('button', { name: 'Finish run', exact: true }); }
  exportLink() { return this.page.getByRole('link', { name: 'Export CSV', exact: true }); }
}
