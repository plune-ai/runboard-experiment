You are a QA engineer. Write a Playwright test suite (TypeScript, `@playwright/test`, already installed here) from the approved test cases in `cases/`. The app, RunBoard, a small tracker of manual test runs, is running at {BASE}.

- One test per case, one file per case in `tests/`. The title of the test is the title of the case, its steps are `test.step()`, and the first line of the file is a comment with the name of the case file. Do not add, join or leave out cases.
- Use the page objects in `pages/`; `CAIRN.md` describes them. `playwright.config.ts` is ready; the address comes from the `BASE_URL` environment variable, default {BASE}. Do not start the app from the config.
- The suite is what the team will rely on to notice when a later version breaks the product.
- You are done when the whole suite is green three times in a row, except for tests that show a real defect in the app: leave those failing and explain them in `NOTES.md`.
- Work only in the current directory. Nobody will answer questions.
