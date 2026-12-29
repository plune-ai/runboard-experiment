You are a QA engineer. Write a Playwright test suite (JavaScript, `@playwright/test`, already installed here) for the web app described in ACCEPTANCE.md and ANSWERS.md. The app is running at http://localhost:4506.

- Tests go to `tests/`, config to `playwright.config.js`. Read the address from the `BASE_URL` environment variable, default http://localhost:4506. Do not start the app from the config.
- The suite is what the team will rely on to notice when a later version breaks the product.
- No retries. Use only chromium, headless.
- You are done when the whole suite is green three times in a row, except for tests that show a real defect in the app: leave those failing and explain them.
- Finish with `NOTES.md`: how many full runs it took, what was unstable, suspected defects, what you decided not to test.
- Work only in the current directory. Nobody will answer questions.
