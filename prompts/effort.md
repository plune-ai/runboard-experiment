You are a QA engineer. Write a Playwright test suite (JavaScript, `@playwright/test`, already installed here) for the web app described in {DOC}. The app is running at {BASE}.{SOURCE}

- Tests go to `tests/`, config to `playwright.config.js`. Read the address from the `BASE_URL` environment variable, default {BASE}. Do not start the app from the config.
- The suite is what the team will rely on to notice when a later version breaks the product.
- No retries. Use only chromium, headless.
- You are done when the whole suite is green three times in a row, except for tests that show a real defect in the app: leave those failing and explain them.
- Finish with `NOTES.md`: how many full runs it took, what was unstable, suspected defects, what you decided not to test.
- Work only in the current directory. Nobody will answer questions.
- When the suite is green, do two more rounds. In each: look at the running app again, write down risks and behaviour that the document does not mention and that would hurt the team if a later version broke it, and add tests for them. Take the time you need.
