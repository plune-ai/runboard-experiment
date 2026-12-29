# RunBoard experiment

**Do AI-written tests catch the bugs that no requirement mentions?**

We took a small web app, hid bugs in copies of it and let AI agents write the test suites. Every suite, log and script behind the numbers is here, so you can check them or repeat them.

| Three sessions each | Bugs no criterion mentions, of 10 | Bugs a criterion names, of 10 |
|---|---|---|
| **[Plune](https://plune.ai/) `qa-mission` + AI review + [Cairn](https://github.com/plune-ai/cairn)** | **9, 9, 9** | 10, 10, 10 |
| Claude with the product owner's answers | 7, 7, 7 | 10, 10, 10 |
| Claude alone | 6, 8, 6 | 10, 10, 10 |
| Cairn alone, without a test plan | 0, 0, 0 | 4, 4, 5 |

Caught means: the same test is red three times out of three on the broken copy and was never red in five runs on the correct app.

This is one small app, one model and three sessions per group. It is not a detection rate.

## The workflow

```
criteria + running app → Plune qa-mission → reviewed cases → Cairn → Playwright suite → broken copies
```

- **[Plune](https://plune.ai/)** is a test management system that an agent can work in. With the `qa-mission` skill the agent explores the app, asks the product owner about gaps in the criteria, writes a strategy and proposes test cases. The cases wait in a review queue. The app is at [app.plune.ai](https://app.plune.ai/).
- **[Cairn](https://github.com/plune-ai/cairn)** turns one approved case into one Playwright test, runs it on the correct app and shows which step of the case became which step of the test. `npm install @plune-ai/cairn`, Apache-2.0.

**One example.** The criteria do not say what happens to a finished run when a test case is renamed. The agent asked about it in Plune and proposed a case. Cairn wrote [the test](results/count-W2/suite/tests/finished-run-keeps-case-title.spec.ts), and it is red on [the copy](variants/G01) where renaming rewrites finished runs. All three workflow suites catch this bug. One of the six suites Claude wrote without the workflow does.

## What it still missed

- 100% progress with one case of 200 untested, and a running time that trusts the clock of the viewer's computer: missed by all 12 suites.
- Two more bugs from real work, run after the main count ([results](results/owner-bugs)): server memory that only grows, caught by none of the 12, and cases written one at a time instead of as a package, caught by one.

## Read this before you quote the numbers

- Plune and Cairn are made by the person who ran this experiment. Kira, an AI assistant, wrote the protocol, the harness and most of the bugs, and knew the bugs. The rules, the 22 bugs of the main count and the predictions were frozen before the counted sessions. All later changes are listed in [PROTOCOL.md](PROTOCOL.md) under "Deviations".
- The review was done by an AI and changed one case of 178, so it did not produce the difference. In one session Kira overruled seven rejections about the format "50%".
- Without the tests that expect "50%" (the owner later chose "50.0%") the workflow catches 8 of 10, not 9.
- One workflow test passed the count and later turned out to be unstable. No catch depends on it.
- What gives the advantage, the skill, Cairn or simply more work, is the subject of a second experiment. Its rules and predictions are in [PROTOCOL-2.md](PROTOCOL-2.md). It was still running when this page was written.

## What it changed in the tools

Cairn alone had seen more than it guarded, and its report said "100% green" all the same. Since [0.19.0](https://github.com/plune-ai/cairn/releases/tag/v0.19.0) the report lists the designed cases that have no green test behind them, and `cairn explore --between` looks for what the checklist does not say. We developed that version on this app, so we claim no better catch rate for it here.

## What is where

| Path | What |
|---|---|
| `app/` | RunBoard, the correct build, with its criteria in `ACCEPTANCE.md` |
| `variants/` | The 22 broken copies. C: a criterion names it. G: no criterion does. H: from the owner's work |
| `harness/bugs.json` | Every bug as an exact change to the code |
| `prompts/`, `tester-repo/` | What the agents were given |
| `results/count-B*`, `-Q*`, `-C*`, `-W*` | Claude alone, Claude with answers, Cairn alone, the workflow: suites and matrices; for W also the cases and the review |
| `results/blind/` | The blind reading of 180 red results |

The raw session logs are not included, because they contain details of our machine. Paths are shortened. Files that the protocol mentions and that are not here are working notes and pilots.

## Run it

Node 20 or later, Linux or macOS.

```bash
npm install && npx playwright install chromium
node app/server.js                               # http://localhost:4100
POOL=3 node harness/matrix.js count-W1 1         # one suite against the correct app and all 22 copies
```

The matrix writes to `results/count-W1/matrix.json`. To try your own suite, put it into `results/my-suite/suite` with a Playwright config that reads `BASE_URL`, and run `node harness/matrix.js my-suite`.

## Try the workflow on your project

1. Connect the agent to [Plune](https://app.plune.ai/) and give `qa-mission` your criteria and the address of the app.
2. Answer its questions and review the cases yourself.
3. Run `cairn automate --case <file> --repo . --url <address> --validate` for each approved case.
4. Break five things in a copy of your app that no requirement mentions, one of them about size, and see what stays green.

License: Apache-2.0.
