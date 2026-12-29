const { randomUUID } = require('crypto');
const base = require('@playwright/test');
const { expect } = base;

const PEOPLE = { anna: 'Anna (lead)', tom: 'Tom (tester)', vera: 'Vera (viewer)' };

const test = base.test.extend({
  // A workspace nobody else uses: tests never see each other's data.
  workspace: async ({}, use) => use(`/qa-${randomUUID()}`),
  // The cases page of that workspace, as Anna.
  page: async ({ page, workspace }, use) => {
    await page.goto(workspace);
    await signIn(page, 'anna');
    await use(page);
  },
  // Opens the workspace (or a given address) in a separate browser session.
  openAs: async ({ browser, baseURL, workspace }, use) => {
    const contexts = [];
    await use(async (who, url = workspace) => {
      const context = await browser.newContext({ baseURL });
      contexts.push(context);
      const page = await context.newPage();
      await page.goto(url);
      await signIn(page, who);
      return page;
    });
    for (const context of contexts) await context.close();
  },
});

const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const enabledButton = (scope, name) => button(scope, name).and(scope.locator(':enabled'));
const alert = page => page.getByRole('alert');
const person = page => page.getByRole('combobox', { name: 'Signed in as' });

// The page redraws itself after switching; the reload makes sure that later steps
// do not type into the form that is about to be replaced.
async function signIn(page, who) {
  await person(page).selectOption({ label: PEOPLE[who] });
  await page.reload();
  await expect(person(page).locator('option:checked')).toHaveText(PEOPLE[who]);
}

// ---- cases
const caseRow = (page, title) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: title, exact: true }) });
const caseRows = page => page.getByRole('row').filter({ has: page.getByRole('checkbox', { name: /^Select (?!all$)/ }) });
const pick = (page, title) => page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
const titleInput = page => page.getByRole('textbox', { name: 'Title', exact: true });
const runNameInput = page => page.getByRole('textbox', { name: 'Run name' });
const searchInput = page => page.getByLabel('Search');

async function submitCase(page, title, priority) {
  await titleInput(page).fill(title);
  if (priority) await page.getByLabel('Priority').selectOption(priority);
  await button(page, 'Add case').click();
}
async function addCases(page, ...titles) {
  for (const title of titles) {
    await submitCase(page, title);
    await expect(caseRow(page, title)).toHaveCount(1);
  }
}
async function rename(page, title, newTitle) {
  page.once('dialog', dialog => dialog.accept(newTitle));
  await button(caseRow(page, title), 'Rename').click();
}
async function expectCases(page, titles) {
  // Exact number first, then each title: the order of the list is not specified.
  await expect(caseRows(page)).toHaveCount(titles.length);
  for (const title of titles) await expect(caseRow(page, title)).toHaveCount(1);
  if (!titles.length) await expect(searchInput(page)).toBeVisible();
}

// ---- runs
const statusOf = (page, title) => page.getByRole('combobox', { name: `Status of ${title}`, exact: true });
const allStatuses = page => page.getByRole('combobox', { name: /^Status of / });
const noteFor = (page, title) => page.getByRole('textbox', { name: `Note for ${title}`, exact: true });
const summary = page => page.getByText(/Progress.*Pass rate/);
const runState = page => page.getByText(/^(In progress|Finished)$/);
const runTime = page => page.getByText(/\d min/);

async function startRun(page, name, titles) {
  for (const title of titles) await pick(page, title).check();
  await runNameInput(page).fill(name);
  await button(page, 'Start run').click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}
async function fillResult(page, title, status, note = '') {
  await statusOf(page, title).selectOption(status);
  await noteFor(page, title).fill(note);
}
const clickSave = (page, title) =>
  button(page.getByRole('row').filter({ has: statusOf(page, title) }), 'Save').click();

// Saves a result and reloads, so that what is on screen afterwards is what was stored.
async function saveResult(page, title, status, note = '') {
  await fillResult(page, title, status, note);
  const answered = page.waitForResponse(r => r.request().method() !== 'GET');
  await clickSave(page, title);
  expect((await answered).ok(), `saving "${status}" for ${title}`).toBe(true);
  await page.reload();
  await expectResult(page, title, status, note);
}
async function expectResult(page, title, status, note = '') {
  await expect(statusOf(page, title)).toHaveValue(status);
  await expect(noteFor(page, title)).toHaveValue(note);
}

// "50%" and "50.0%" are both accepted, 66.7 has to be exactly 66.7.
const percent = value => (value === 'n/a' ? 'n/a' : `${String(value).replace('.', '\\.')}${Number.isInteger(value) ? '(\\.0)?' : ''}%`);
async function expectSummary(page, progress, passRate) {
  await expect(summary(page)).toHaveText(new RegExp(`Progress ${percent(progress)}(?!\\d).*Pass rate ${percent(passRate)}`));
}
async function finishRun(page) {
  const accept = dialog => dialog.accept();
  page.on('dialog', accept);
  await button(page, 'Finish run').click();
  await expect(runState(page)).toHaveText('Finished');
  page.off('dialog', accept);
}
const goToCases = page => button(page, 'Cases').click();
const goToRuns = page => button(page, 'Runs').click();
const runRow = (page, name) =>
  page.getByRole('row').filter({ has: page.getByRole('link', { name, exact: true }) });

module.exports = {
  test, expect, PEOPLE, button, enabledButton, alert, person, signIn, percent,
  caseRow, caseRows, pick, titleInput, runNameInput, searchInput, submitCase, addCases, rename, expectCases,
  statusOf, allStatuses, noteFor, runState, runTime, startRun, fillResult, clickSave, saveResult, expectResult,
  expectSummary, finishRun, goToCases, goToRuns, runRow,
};
