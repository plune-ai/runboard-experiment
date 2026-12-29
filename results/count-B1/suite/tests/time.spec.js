const { test, expect, Board } = require('./helpers');

// The server computes the minutes, so the browser clock cannot be faked: this
// test really waits. It runs beside the others and takes a bit over a minute.
test('AC-12 a run counts whole minutes and stops when finished', async ({ board, page, context, workspace }) => {
  test.setTimeout(120_000);

  await board.open();
  await board.addCase('A');
  await board.startRun('Short', ['A']);
  await board.finish();
  await expect(board.time).toHaveText('Took 0 min');
  const shortUrl = page.url();

  await board.openCases();
  const before = Date.now();
  await board.startRun('Long', ['A']);
  const after = Date.now();
  await expect(board.time).toHaveText('Running for 0 min');
  const longUrl = page.url();
  const until = (time) => page.waitForTimeout(Math.max(0, time - Date.now()));

  // Whole minutes: 45 seconds are not rounded up.
  const fresh = new Board(await context.newPage(), workspace);
  await until(before + 45_000);
  await fresh.page.goto(longUrl);
  await expect(fresh.time).toHaveText('Running for 0 min');

  // The page left open moves on by itself (it refreshes every few seconds).
  await until(after + 60_000);
  await expect(board.time).toHaveText('Running for 1 min', { timeout: 15_000 });

  await board.finish();
  await expect(board.time).toHaveText('Took 1 min');

  await page.reload();
  await expect(board.time).toHaveText('Took 1 min');

  // Over a minute old, but finished at once: the clock stopped at the finish.
  await fresh.page.goto(shortUrl);
  await expect(fresh.time).toHaveText('Took 0 min');
});
