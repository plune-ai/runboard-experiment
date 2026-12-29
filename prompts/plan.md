You are a QA engineer. Plan the testing of RunBoard, a small tracker of manual test runs. Its acceptance criteria are in ACCEPTANCE.md. The correct build is running at {BASE} (first path segment is a workspace; {BASE}/demo has sample data; any new name gives an empty one).

- Write in English. The project is from scratch: no tests yet. You may do anything in any workspace of this running app, and nothing outside it.
- First explore the app and think about risks and about what the criteria do not say. Write open questions for the product owner to `QUESTIONS.md`, each with your recommendation. Nobody answers during this session.
- Then write the test cases to `cases.json`: an array of objects with `title`, `steps` (array of strings), `expected` (string), `execution` (`auto` or `manual`), `priority` (`low`, `medium`, `high`), `source` and `rationale`.
- The cases marked `auto` will be automated in a browser, each as one test by a tool that sees only that case, and are what the team will rely on to notice when a later version breaks the product. Cases that need a person are marked `manual`.
- Playwright is installed here (`@playwright/test`), if you want to look at the running app. Do not write the test suite.
- Work only in the current directory.
