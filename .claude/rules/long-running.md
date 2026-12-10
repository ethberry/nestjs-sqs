<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Long-running commands: inside the sandbox

The user's rules (2026-12-04, 2026-12-09): every command runs only inside the agent's own sandbox, and the user sees every run's output while it goes («Почему ты запустил тесты без T?»).

1. **Only inside the sandbox.** Every command runs with the Bash tool inside the sandbox. Never in a Terminal panel tab (`run_in_terminal`), never with the sandbox switched off, and never as a script started outside the sandbox, because those ask the user for permission every time. A step the sandbox really cannot do (Docker, for example) is asked once, through the permission prompt, and never worked around.
2. **Before the start, one line in the chat:** what runs, how many steps or tests, about how long, and the log's path.
3. **`tee` first, always.** Every run writes its whole output through `2>&1 | tee <log>`; a filter (`grep`) may follow `tee`, never stand alone. Never `> <log> 2>&1` (nothing is visible while it runs), never a bare `grep`, `tail` or `head` on the output.
4. **The log lives in the shared temp folder `/tmp/ethberry-logs/<repository>/`** (the user, 2026-12-10: «Ты можешь делать ее прям реально в temp? … пусть они все туда идут. А папку кэш тогда можно поудалять везде»), never inside a repository: no `cache/` folder and no `.gitignore` line for logs (a `cache/` pattern also hid the package folder `modules/cache` from git). Not the session's scratchpad either. A one-off log is trashed once the report names its result.
5. **Run in parts short enough for the foreground Bash,** each part's result in the chat at once. A part that cannot be short (an install, a full build) runs with `run_in_background: true`, still through `tee`, and its result goes to the chat the moment it ends. Never a raised foreground `timeout`, `&` subshells or polling loops. The session answers every message meanwhile, and never stops a run the user is watching unless he says so.

```bash
# ❌ BAD (2026-12-09, the EVM suite) — nothing visible while it runs, the log in /private/tmp
npm test > /private/tmp/…/standards.log 2>&1

# ✅ GOOD — said in the chat: "Running test/Exchange (84 tests, ~2 min), log /tmp/ethberry-logs/mechanics/exchange.log"
npm t -- test/Exchange/Exchange.spec.ts 2>&1 | tee /tmp/ethberry-logs/mechanics/exchange.log | grep -E "passing|failing|✔|✗|[0-9]+\)"
```

6. **Stop on a slip.** A command sent the wrong way (a terminal tab, outside the sandbox, a long foreground Bash) is admitted in the next message, stopped, and restarted the right way.

## A release over several repositories

One script runs every step of every repository in order and stops at the first failing step, so a failed build never reaches publish:

```bash
#!/bin/bash
set -o pipefail
C=<folder with the checkouts>; LOG=$C/release.log; : > "$LOG"
REPOS="repo-a repo-b"   # release order: a lower level first
STEPS=("git fetch -q origin" "git checkout -q -B main origin/main" "git status --short" "npm ci" "npm run build" "npm run lerna:version -- minor --yes" "npm run lerna:publish")
for r in $REPOS; do
  cd "$C/$r" || exit 1
  for s in "${STEPS[@]}"; do
    echo "== $r: $s" >> "$LOG"
    sh -c "$s" >> "$LOG" 2>&1 || { echo "== FAILED: $r: $s" >> "$LOG"; exit 1; }
  done
done
echo "== done" >> "$LOG"
```

- `git status --short` before versioning shows any leftover change that would block `lerna version`.
- Each release still needs the user's explicit yes.
- The bump is always named (`minor` or `patch`), and the `Changes:` lines in the log are read before publishing: a major stops the release (`packages` rule).
