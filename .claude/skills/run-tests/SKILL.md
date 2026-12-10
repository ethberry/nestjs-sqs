---
name: run-tests
description: How to run tests in any ethberry repository (jest, Playwright, Hardhat/mocha, node:test, Storybook) so that the user sees every test's progress live. Read it before starting any test run, of any size, in any repository.
---

<!-- Shared file. Maintained outside this repository; local edits are overwritten. -->

# Running tests

The user's requirement (2026-12-07): the user sees every test run's progress while it runs and can tell that it is
alive, not hung. A run whose output is hidden, cut or silent is a broken run, even when it ends green. What each
runner prints, and when, is proven by the tests in agent-kit `progress/`.

## The one form

```bash
npm t -- <files> 2>&1 | tee <log>                                # in the package that owns the tests
npm run <test script> -- <its options> <files> 2>&1 | tee <log>  # an e2e or chain script
<one of the above> | grep <pattern>                              # a filter after tee only shortens the screen
```

1. **Say the files first.** Write in the chat which files the run covers, then start it.
2. **Through the repository's npm script, with the exact files.** The script carries the config, the env and the
   reporter. Never the runner by name.
3. **Every line reaches the log file.** A run is piped into `tee <log>` first: the console keeps only its last
   lines, the file keeps all of them. A filter (`grep`, `tail`, `head`) may follow `tee` in the same pipe, because
   it only shortens what reaches the screen; a filter without `tee` in front of it loses the lines it drops for good.
   No quiet flags, no redirect into a file alone. The details of a failure are read from the file.
4. **In the chat, foreground.** The output streams into the chat while it runs; the user moves a long run to the
   background himself when he wants to. The chat names the log file.
5. **The log lives in the shared temp folder `/tmp/ethberry-logs/<repository>/`**, never inside a repository or the session's scratchpad, and is deleted (`trash`) once the report names the result. None is left behind.
6. **Only the files the change touches.** The full suite (`npm t` with no files, `lerna run test`, a whole Playwright
   project) runs only when the user asks for it in his own chat (`testing` rule).

```bash
# ❌ BAD — the runner by name, filtered, in a scratchpad script: nobody sees which tests run or how they go
bash /private/tmp/…/scratchpad/check.sh          # inside: node_modules/.bin/jest src | grep -E 'PASS|FAIL'
npm t -- src/a.spec.ts > /tmp/run.log 2>&1        # only into a file
npm t -- src/a.spec.ts 2>&1 | tail -20            # cut: the progress is gone
npm ci --silent && npm t                          # silent, and the full suite
npm t -- src/a.spec.ts 2>&1 | grep -E 'PASS|FAIL' # no tee: the dropped lines are gone when a test fails

# ✅ GOOD — said in the chat: "Running src/hooks/use-allowance.spec.ts, 6 tests, ~10 s, log /tmp/ethberry-logs/framework/allowance.log"; then
npm t -- src/hooks/use-allowance.spec.ts 2>&1 | tee /tmp/ethberry-logs/framework/allowance.log
npm t -- src/hooks/use-allowance.spec.ts 2>&1 | tee /tmp/ethberry-logs/framework/allowance.log | grep -E "PASS|FAIL"
grep -n -A20 "●" /tmp/ethberry-logs/framework/allowance.log   # the details of a failure, from the file
trash /tmp/ethberry-logs/framework/allowance.log              # once the report has the result
```

## Per runner: the command, and what the user sees

| Runner                        | Command                                                                   | What is printed while it runs                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| jest                          | `npm t -- <files>`                                                        | with the progress reporter in the config: `✓ title (ms)` as each test ends; with `verbose` only: a file's tests together when the file ends (a long file is silent until then) |
| jest, backend e2e (framework) | `npm run test:e2e -- --selectProjects <app>:e2e -- <files>`               | the same, per app                                                                                                                                                              |
| Playwright                    | `npm run e2e -- --project=<app> <files>`, `npm run test:chain -- <files>` | `✓ n file › title (s)` as each test ends (`reporter: list` in the config)                                                                                                      |
| Hardhat / mocha               | `npm t -- <files>` in the package                                         | `✔ title` per test (mocha `spec`)                                                                                                                                              |
| node:test                     | `npm t -- <files>`                                                        | `✔ title (ms)` per test (`--test-reporter=spec` in the script)                                                                                                                 |
| Storybook test-runner         | `npm run storybook:test -- <stories>`                                     | a line per story (`--verbose` in the script)                                                                                                                                   |

A config without its reporter is fixed in that repository's config (agent-kit#12), not with a flag in the command.

**jest under an agent prints only the summary unless the config names its reporter.** jest 30 switches to its `agent` reporter whenever the environment has `CLAUDECODE`, `CLAUDE_CODE`, `AI_AGENT` or the like (every agent session sets them). That reporter ignores `verbose`. So the config that `npm t` uses holds both keys: `"verbose": true` and `"reporters": ["default"]`. In a multi-project config (a `projects` list), they go into the root config: `verbose` is a global option there.

## Where to run, per repository

| Repository                                                        | Tests live in                                     | Run from                                                                                                                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| package monorepos (common, mui, nestjs, license and their `-eth`) | `<package>/src/**/*.spec.ts`                      | the package folder: `npm t -- src/<file>.spec.ts` (its `test` runs typecheck, then jest)                                                                                         |
| framework, framework-ui: backend unit                             | `backend/apps/<app>/src/**/*.unit.spec.ts`        | `backend/`: `npm t -- <file>`                                                                                                                                                    |
| framework, framework-ui: backend e2e                              | `backend/apps/<app>/test/*.e2e.spec.ts`           | `backend/`: `npm run test:e2e -- --selectProjects <app>:e2e -- <name>`                                                                                                           |
| framework, framework-ui: UI and chain                             | `test/ui/<app>/*.spec.ts`, `test/chain/*.spec.ts` | the root, on the e2e stand: `npm run e2e -- --project=<app> <file>`, `npm run test:chain -- <file>`                                                                              |
| mechanics                                                         | `test/<Area>/**/*.spec.ts`                        | the root: `npm t -- <file>`; Tron `npm run test:tron -- <file>`; Cosmos `npm run test:cosmos -- <file>` (its script also holds the `test/networks` glob, which runs too: say so) |
| standards                                                         | `contracts/<package>/test/**`                     | the package folder: `npm t -- <file>` (the root `npm t` is the full run)                                                                                                         |
| contracts-ton                                                     | `tests/*.spec.ts`                                 | the root: `npm t -- <file>`                                                                                                                                                      |
| contracts-solana, portal                                          | `tests/…`, `src/**/*.spec.ts`                     | the root: `npm t -- <file>`; their `test` script also holds a glob, so until agent-kit#12 fixes it the glob runs too: say so in the chat                                         |
| mui-packages: stories                                             | `*.stories.tsx`                                   | the root, Storybook served: `npm run storybook:test -- <stories>`                                                                                                                |

## While it runs and after

- **Long is not hung.** A jest file without the progress reporter, a `tsc` inside `pretest`, a stand that boots: say
  in the chat before the start which step prints nothing for a while and why.
- **Never a timeout** around the run and never a raised test timeout. A stuck test is stopped by its runner's own
  timeout; find the cause.
- **Report:** the command as run, the files, the result per file (passed / failed with the failing output), and that
  the full suite did not run.
