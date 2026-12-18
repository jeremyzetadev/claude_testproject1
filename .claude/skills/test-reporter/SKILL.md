---
name: test-reporter
description: Use after a big change in this repo is finished, before committing it, e.g. a new feature, a change to an API endpoint or its data shape, a change that touches both client/ and server/, a multi-file refactor, or anything the user calls a big change. Runs the server tests, the client tests and the client build in one go and prints a terminal report of every test file, any failures, and the manual checks done (such as a browser run), with a pass/fail verdict. Also use when the user asks for a test report or a summary of the tests run.
---

# Test reporter: one terminal report after a big change

After a big change, run every check and show the user one clear report of what was tested and how it went. Small changes (one component, a typo, a style tweak) don't need it. Their usual `npm test` is enough.

## When a change is big

Any of these:
- a new feature or page, or a removed one
- a new, changed or removed API endpoint, request body or response shape
- changes in both `client/` and `server/`
- a refactor across several files or layers
- the user calls it a big change, or asks for a report

## Steps

1. **Finish the change first**, including its mirrored tests (client-component-test / server-api-test skills).
2. **Run the app and drive it** the way a user would, when the change affects what the user sees. Use the dev servers, restarting them if they're stale (file watching on `/mnt/c` under WSL can miss edits), and a headless browser when one is available. Note each check you did and its result.
3. **Run the reporter** from the repo root, passing those manual checks as notes:

   ```bash
   node .claude/skills/test-reporter/report.mjs \
     --title "Send picked items to the server" \
     --note "Browser: ticked Eggs, sent 5 of 12; list shows Eggs ×7" \
     --note "Browser: Sent page shows the batch after Get from server"
   ```

   - Prefix a note with `FAIL:` when that check failed.
   - `--out <file>` also saves the report as plain text (use the scratchpad, not the repo).
   - `--skip server-tests|client-tests|client-build` skips a step that can't be affected (say why in your message).

   It exits with code 1 when anything failed.
4. **If anything failed:** hand the exact error and command to the bug-fixer agent (or fix it), then run the reporter again. Repeat until it passes. Never weaken or delete a test to get a pass.
5. **Show the report to the user.** Bash output isn't reliably visible to them, so paste the report into your reply inside a code block, unchanged, then add a line or two on anything notable.
6. **Then commit**, if the change is meant to be committed (git-committer agent). Don't commit while the report shows a failure.

## What the report contains

- a header: title, time, branch, HEAD commit, number of uncommitted files
- each step (server tests, client tests, client build) with ✔/✘, counts and duration
- every test file with its passed/failed/skipped counts, and for each failure the test name and the first lines of the error
- the manual checks passed with `--note`
- a final verdict: ALL CHECKS PASSED or SOME CHECKS FAILED, with totals
