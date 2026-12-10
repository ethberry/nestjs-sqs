---
name: run-checks
description: How to run install, build, typecheck, lint, format and docker commands in any ethberry repository so that the user sees their progress live. Read it before any long command that is not a test run (tests are the run-tests skill).
---

<!-- Shared file. Maintained outside this repository; local edits are overwritten. -->

# Running install, build, typecheck, lint, format and docker

The user's requirement (2026-12-07): the user sees the progress of every long command while it runs and can tell that
it is alive, not hung. A command whose output is hidden, cut or silenced is broken, even when it ends with exit 0.
What each tool prints, and when, is proven by the tests in agent-kit `progress/`.

## The one form

```bash
<command>                                 # in the chat, foreground: the output streams while it runs
<command> 2>&1 | tee <file>               # the same, with a copy kept for searching
```

1. **Say what runs first:** the command, and, for a tool that prints nothing for a while, that it will be silent.
2. **The repository's npm script** (`npm run build`, `npm run typecheck`, `npm run lint`), never the tool binary by
   path (`node_modules/.bin/…`) or `npx`.
3. **Every line reaches the screen.** The only pipe is `tee <file>`. No quiet flags (`--silent`, `-s`, `--quiet`, `-q`,
   `--loglevel=silent`), no redirect into a file alone, no `grep`/`tail`/`head`/`awk` after a long command.
4. **No wrappers:** no scratchpad `.sh`/`.mjs` that bundles steps (the user cannot see what it runs), no `timeout`,
   `nohup`, `setsid` or trailing `&`. Several steps are one visible line: `npm run build && npm run typecheck`.
5. **Foreground in the chat;** the user moves a long run to the background himself. A run started in the background
   copies its output with `2>&1 | tee <file>` and the chat names that file.

```bash
# ❌ BAD
bash /private/tmp/…/scratchpad/check-be.sh               # what does it run?
npm ci --silent                                         # nothing to see
npm run build 2>&1 | tail -5                            # the progress is cut away
npm run typecheck > /tmp/tc.log 2>&1                    # only into a file
timeout 10m npm run build                               # a guess that kills a slow but healthy build

# ✅ GOOD — said in the chat: "Installing (a line per package), then the packages' build (a header per package)"
npm ci --loglevel=http && npm run build
npm run typecheck --workspaces 2>&1 | tee /tmp/ethberry-logs/framework/typecheck.log
```

## Per command: how to run it, and what the user sees

| Command             | Run it as                                                                                                                 | What is printed while it runs                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| install             | `npm ci --loglevel=http` (`npm install --loglevel=http <pkg> -w <workspace>` to change a dependency)                      | a line per package fetched                                                                                                                                                              |
| build, monorepo     | `npm run build` at the root (`lerna run build`), or `npm run build --workspaces`                                          | lerna: a block per package as each finishes; `--workspaces`: a header per package as it starts                                                                                          |
| build, one app      | `npm run build` in its folder (nest / SWC, webpack with `--progress`)                                                     | nest: a line per app; webpack: its percentage                                                                                                                                           |
| typecheck           | `npm run typecheck` at a monorepo's root (`lerna run typecheck`: a block per package as each finishes), or in one package | **one `tsc` project prints nothing until it ends**: say so before the start                                                                                                             |
| lint                | `npm run lint` in the package; the changed files: `npm run lint -- <files>`                                               | **nothing on success**, the errors at the end: say so before the start. In some repositories `lint` is `eslint --fix` and rewrites files (framework, mechanics): check the script first |
| format              | `npm run format -- <files>` or `prettier --check <files>` on the changed files                                            | two lines, whatever the number of files; it is fast                                                                                                                                     |
| docker: images      | `docker compose pull`                                                                                                     | a line per service, a line per layer while it downloads                                                                                                                                 |
| docker: services    | `docker compose up -d <services>`; their logs `docker compose logs -f <service>`                                          | a line per container as it starts                                                                                                                                                       |
| docker: image build | `docker build --progress=plain …`                                                                                         | every build step                                                                                                                                                                        |
| the e2e stand       | `npm run e2e:emulator`, `npm run e2e:stand`                                                                               | the apps' start-up logs                                                                                                                                                                 |
| Solidity            | `npm run compile` / `hardhat compile` in the package                                                                      | `Compiled N Solidity files` at the end; silent before: say so                                                                                                                           |

Short commands (`git`, `gh`, `grep`, `cat`, `ls`, `jq`, `docker ps`, `docker exec`, `lsof`) need none of this: they end
in seconds and their output is the result.

## Containers are stopped, never removed

`docker compose stop`, never `down`, `rm` or `prune` without the user's word. `-q` is not used on `docker compose`
commands that do work (`pull`, `up`, `build`); `docker ps -q` to list ids is fine.

## While it runs and after

- **Silent is not hung** when the table says the tool is silent: say so before the start, so the user knows.
- **No timeout.** A build or a check that hangs is stopped and its cause found, never rerun with a guess at its length.
- **Report:** the command as run and its result (exit code, the errors); for a check of changed files, which files.
