Run a testing mission with the qa-mission skill on RunBoard, a small tracker of manual test runs. Its acceptance criteria are in ACCEPTANCE.md. The correct build is running at http://localhost:4501 (first path segment is a workspace; http://localhost:4501/demo has sample data; any new name gives an empty one).

- Write in English. The project is from scratch: no tests yet. You may do anything in any workspace of this running app, and nothing outside it. The text of ACCEPTANCE.md may be sent to Plune.
- The approved cases will be automated in a browser and are what the team will rely on to notice when a later version breaks the product. Cases that need a person say so with `execution: manual`.
- Playwright is installed here (`@playwright/test`), if you want to look at the running app.
- Headless run: nobody answers in the chat. Ask with `plune_question_ask`; a person reads the questions and the queue in Plune afterwards.
- Work only in the current directory.
