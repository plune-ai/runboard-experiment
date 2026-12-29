# RunBoard: acceptance criteria (v1.0)

RunBoard is a small tracker of manual test runs. Start it with `node server.js` (`PORT`, default 4100). The first part of the path is a workspace (`/demo`, `/team-a`); every workspace has its own data, so a new name gives an empty one.

AC-01 Add a case. A title of 1–80 characters (leading and trailing spaces don't count) and a priority add a case to the list. An empty title shows "Title is required", a longer one "Title is too long".
AC-02 Unique titles. Adding or renaming a case to a title that another active case already has, ignoring letter case, shows "A case with this title already exists" and changes nothing.
AC-03 Search. The list shows only active cases whose title contains the search text, ignoring letter case.
AC-04 Start a run. A run needs a name of 1–60 characters and at least one selected case; otherwise "Run name is required" or "Select at least one case" is shown. The new run opens with every selected case "untested".
AC-05 Failed needs a note. Saving "failed" without a note shows "Add a note to a failed case" and the result is not saved.
AC-06 Progress. Progress is the share of cases that are not untested.
AC-07 Pass rate. Pass rate is passed cases divided by all cases that are not untested. With no results it reads "n/a".
AC-08 Finish. "Finish run" asks for confirmation when untested cases remain. After finishing, the run reads "Finished" and its results can no longer be changed.
AC-09 Archive. An archived case disappears from the list and can no longer be put into new runs.
AC-10 Export. "Export CSV" downloads a file with the header "Case,Status,Note" and one line per case.
AC-11 Roles. "Signed in as" switches between three people. Anna (lead) can do everything. Tom (tester) can only save results. Vera (viewer) can only look and export.
AC-12 Time. A run shows how long it has been running, in whole minutes; a finished run shows how long it took.
