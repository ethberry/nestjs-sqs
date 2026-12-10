<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Task workflow

**First of all:** never change an interface between parts of the system without the user's word for that exact change. That covers a contract and everything else, a frontend and a backend, microservices, and a package and its consumers (`repository-boundaries` rule, "Interfaces between parts").

1. **Start** — understand the task from the user or the reviewer. Write the acceptance criteria before writing code; if the task has none, propose them and get them confirmed. If the requirement is ambiguous, ask; do not guess.
2. **Branch** — before the first edit, switch to a branch for the task created from the repository's base branch (`AGENTS.md` → Commands → Base branch). Without a given name use `wip-<short-topic>`.
3. **Implement** — the smallest change that satisfies the criteria. Follow the rules. Stay inside this repository's area; what another repository must do is a message to its owner, not an edit there.
4. **Verify** — run the verification gates (`AGENTS.md` → Commands). Tests must check the acceptance criteria, not the implementation you just wrote (`testing` rule).
5. **Simplify** — KISS / DRY / YAGNI pass over the whole diff (`kiss-dry-yagni` rule). Re-run the affected checks.
6. **Review** — the change is reviewed by someone who did not write it. Fix or answer every finding. Merge only after the reviewer approves.
7. **Document** — knowledge notes, ADRs, `AGENTS.md` and package READMEs (`documentation` rule).
8. **Report** — what changed, the checks run with their outcome, what is left, and every question to the user that is still unanswered (its open `needs-decision` issue, asked again). Follow-ups are issues, not code. Before the turn ends, the issues of the work are brought up to date (`documentation` rule, "Issues: the work that is left").

Problems noticed outside the task's scope are not fixed silently and not dropped: report them and open an issue for each (see "Bugs are GitHub issues"). A question to the user is not dropped either when it stays unanswered (missed, scrolled away, cannot be answered yet): its `needs-decision` issue stays open and it is asked again.

## Bugs are GitHub issues

The user's decision (2026-11-28): every known bug is a GitHub issue in the repository that owns the fix. The order of work lives in the issues themselves: epics with sub-issues (`documentation` rule, "Epics") and the labels `security` and `needs-decision`. There is no list file and no Projects board. No session keeps a task, plan or question file (`now.md`, `plan.md`, `questions.md`, `missing.md`, `bugs.md`); what such a file still holds becomes issues, and the file is deleted (the user, 2026-12-04).

- A bug found in your own repository: open the issue there (`gh issue create`, label `bug`; add `security` or `needs-decision` when it applies) and send its number to the Coordinator. A bug in another repository goes to the Coordinator, who opens it at the owner.
- A security bug never goes into the issues of a public repository (`nestjs-router-eth`, `ethberry.github.io` and the other public ones): send it to the Coordinator, who keeps it in a private repository or a security advisory.
- **One bug or task, one issue** (the user's decision, 2026-11-29). No group issues with checklists: a checklist is a markdown file in git and says nothing about when and by which commit an item was done. A finding with several independent fixes becomes several issues; related issues link each other.
- The PR that fixes it says `Fixes ethberry/<repo>#<n>` (or `Fixes #<n>` in the same repository), so the merge closes it. A PR that fixes several issues names each one.
- Opening an issue is not a go to fix it: the usual rules on who decides still apply.

## CI minutes

The GitHub Actions budget of the organisation is limited and shared by all repositories; package publishing alone takes most of it. Until the user says otherwise:

- Verify locally: run the repository's checks (build, tests, lint) on your machine and name them in the PR description with their outcome. A green local run is the gate for review.
- Do not start workflows by hand and do not re-run them without the user's yes. Releases are batched: publish only what a consumer needs now.
- Put `[skip ci]` into commit messages and the merge commit of changes that do not need CI (docs, agent rules, config without effect on the build).
- Test workflows run only by hand (`workflow_dispatch`), by the user's decision of 2026-11-12; there are no `pull_request` or `push` triggers for tests. Do not add triggers or new jobs; changing workflow triggers is the user's decision. A production deploy on push to its branch stays as it is.
- The CI topic is closed: it is not raised with the user and does not go into an issue; the documentation about tests is not edited because of it.

## Company accounts

The user's rule (2026-12-07): the company's own Google Cloud and Firebase projects are managed with the EthBerry account (the company Google Workspace account).

- Exception: `ethberry-development`, the framework's development project, belongs to the user's personal account. The EthBerry account has no access to it by design; its deploys run under the personal account. The Cookbook art does not go there: it belongs to the Portal project (portal-508306) in the ethberry.io organization, because the documentation is part of the portal (the user, 2026-12-07). A 403 there for the EthBerry account is correct, not a missing grant.
- Projects in the ethberry.io organization (the user, 2026-12-07): **Portal** (portal-508306) holds the portal and the documentation's art; **CI-CD** (ci-cd-491107) holds what the packages' tests use (test buckets, their service accounts). The old project **Framework** (framework-514418) must not exist: it is emptied into those, then the user deletes it. Nothing new goes into it.
- Do not propose IAM grants or a change of account on these projects; which account owns which project is the user's decision.

```bash
# ❌ BAD — log in with another account to get around a 403 on a company project
firebase login:add personal@gmail.com && firebase deploy --account personal@gmail.com --project portal-508306

# ✅ GOOD — the company project with the EthBerry account; a missing permission goes to the user
firebase deploy --account <EthBerry account> --project portal-508306
```

## Commit and PR are the consequence of finished work, not its goal

The user's rule (2026-11-19), repeated many times: a commit and a pull request come at the very end, after the work is done and checked. They are not a requirement for finishing and not a next step to offer.

- Work is finished when what the user asked for is done and verified (it runs, it is checked, the docs are updated). Then the commit follows, and the PR when the task calls for one.
- Never list "commit", "push", "open a PR" or "PR not opened" as an open item, a tail or a question to the user while real work is left; and never ask "shall I open the PR?" instead of doing the remaining work.
- A report of what is left names unfinished work (unchecked deploy, unverified behaviour, open bugs), not the commit or PR that will follow it.

## No workarounds: fix the cause in the right place

**NO HACKS, NO CRUTCHES. EVERYTHING STRICTLY BY THE RULES.** The user, 2026-12-07, as one of the main rules the project is written by: if the short and quick way does not work, write an adapter in the right place, never a hack or a crutch. In particular, no mappers in JS tests (jest `moduleNameMapper` and the like): a test that needs one shows a cause to fix, not to map around. The only exception is the two official recipes of ts-jest and NestJS (agent-kit ADR 0001, the `jest` rule).

The user's rule (2026-11-19), for every project. When something does not fit (a value in the wrong shape, a double conversion, a type that does not match, a test that fails for a reason outside the test), do not patch around it where it shows up.

- Find the cause first: is it our code (and whose: this repository, another package, another session's change) or the technology we use (a library, a driver, a framework default)?
- Fix it at the one place where it belongs: the source of the wrong value, or a single normalizer at the boundary where data enters (a DTO transform, a column transformer, a driver setting). Never a second conversion in each consumer, never `if (typeof x === "string") JSON.parse(x)` sprinkled over readers.
- If someone else's change is wrong (another session, a package), decide and put it right, in this repository at once and by a message to the owner for theirs; do not adapt our code to the mistake. Record the decision (an ADR when a reader could take the fix for a mistake).
- A workaround the user explicitly accepts for now is recorded in an issue with the real fix it waits for.

```ts
// ❌ BAD — every reader patches a value stored in the wrong shape
const description = typeof row.description === "string" ? JSON.parse(row.description) : row.description;

// ✅ GOOD — one transformer on the column; readers use the value as typed
@Column({ type: "jsonb", transformer: jsonTransformer })
public description: IDescription;
```

```ts
// ❌ BAD — a cast that silences the compiler instead of fixing the type
const amount = (event.args as unknown as { amount: bigint }).amount;

// ✅ GOOD — the event is typed where it is decoded, so the field is just there
const { amount } = event.args;
```

## Fail fast: a quick check before every slow stage

A slow stage must never be the first thing to find an error a quick check finds in seconds (a build that runs half an hour and then fails on a lint error or a typo). Before each slow stage, run its quick check on **only the files you changed** (`git diff --name-only` against the base plus untracked files), and start the slow stage only when the quick check is green. The order is always: quick checks first, then the slow stages, the cheapest first; stop at the first failure, fix, and restart from the quick check of that stage.

| Stage (slow)                                                        | Quick check before it (seconds)                                                                                                                                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Format (prettier over the repo)                                     | `prettier --check` on the changed files                                                                                                                                                                                        |
| Lint (eslint / solhint over the repo)                               | eslint / solhint on the changed files only                                                                                                                                                                                     |
| Typecheck (`tsc` over a project)                                    | `tsc --noEmit` of the changed package only (its `tsconfig`), or the IDE / `tsc` on the changed files; for Solidity, `hardhat compile` (incremental: recompiles only changed sources)                                           |
| Build (`nest build`, webpack, `build:full`, lerna build)            | lint + typecheck of the changed files and packages are green; build the changed package alone (`lerna run build --scope <pkg>`) before the whole monorepo                                                                      |
| Tests, affected (the specs the change touches)                      | lint + typecheck of the changed files green; the code compiles                                                                                                                                                                 |
| Tests, full suite (only with the user's permission, `testing` rule) | the affected specs green, lint + typecheck green, the build of the changed packages green                                                                                                                                      |
| Codegen / migrations / contract artifacts                           | the source compiles; run the generator for the changed module only first                                                                                                                                                       |
| Publish / release                                                   | the touched specs and the build green on the exact commit being released (the full suite only with the user's permission); `git status` clean; `npm pack --dry-run` (or `lerna changed`) shows the expected files and versions |
| Static analysis (slither, audits)                                   | `hardhat compile` green; run it on the changed contracts first (`slither <file>` / a filter)                                                                                                                                   |

- Before the first slow stage in a repository, find out which quick variant each tool offers there (the package scripts, a `--scope`, a file argument, an incremental flag) and use it; if a stage has no quick variant, say so before starting the slow one.
- In the script that runs the stages (`long-running` rule, Variant 1), the quick checks are the first `[k/N]` steps, each with its exit code, and the script stops (`exit 1`) on the first failing step instead of going on to the next stage.
- Name in the report which quick checks ran before each slow stage.

## Releases: fix everything first, release once

The user's rule (2026-11-19): fixing happens many times, releasing happens once.

- Priority order of work: all planned fixes and changes first, in every repository of the batch (lower levels first); then the checks; the release (version + publish) only at the very end, once per repository.
- Never release after a single small fix while other planned changes for the same package are still open. If a lower package must be published for a higher one to build, finish every change planned for that lower package first, then publish it once.
- Before any release, list what is still planned for each repository of the batch; if anything is open, do it first.
- A release is never a step to offer in the middle of work; it is the last step.
- **No major version without the user (hard rule, the user's decision 2026-11-28, every published package of the organisation).** Releases are minors and patches only; a breaking change is a minor. A major only for a real necessity (such as renaming a package) and only with the user's explicit yes for that release in your own chat. Every release names its bump explicitly (`minor` / `patch`, never the default or conventional-commits bump, which turns `feat!:` into a major), and the planned versions are read before publishing: a major in them stops the release.

## Sessions

One agent session owns each area. The user decides finally.

| Session           | Owns                                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Coordinator**   | relaying between sessions, the order of work (epics and labels on the issues), agent-kit itself                                                                                                                               |
| **Packages**      | the `@ethberry/*` package monorepos (common, license, mui, nestjs and their `-eth` repos), `nestjs-sqs`, `mui-lexical`, `eslint-config`                                                                                       |
| **Framework**     | the `framework` app, the main consumer, and its dev and e2e stands                                                                                                                                                            |
| **Contracts**     | contract coordination; a session of its own per network — **EVM** (`mechanics` with `@ethberry/mechanics`, `standards` with `@ethberry/contracts-*`, `composable` with `@ethberry/composable`), **Tron**, **Solana**, **TON** |
| **Chain readers** | `nestjs-router-eth`, `nestjs-router-solana`, `nestjs-router-ton`                                                                                                                                                              |
| **Portal**        | `portal`                                                                                                                                                                                                                      |
| **Docs**          | the documentation site (`documentation`)                                                                                                                                                                                      |

- An area is changed only by its owner. Every other session reads other repositories freely and never writes to them: what another side must do goes to the Coordinator, who relays it to the owner. Anything another side consumes (a package API, an ABI, EIP-712 types, an artifact path) is agreed with the consumer through the Coordinator before it is implemented.
- The Coordinator's ok counts as the user's for commits, pushes, merges and branches; those questions never go to the user. Product, data, credential, release-of-a-major and destructive decisions do, and a decision relayed by another session is never the user's approval: it is confirmed in your own chat.
- A shared checkout, its `node_modules` and a running stand are touched only with the ok of the session they belong to.
- **The e2e stand is handed out by the Coordinator** (the user, 2026-12-07: two sessions started the stand on the same ports). One machine has one stand (its ports, the local chains, the emulator): one session holds it at a time. A session that needs it asks the Coordinator and starts it only after the Coordinator's "the stand is yours"; it never starts it because the ports look free or because the other session said so. When its run ends (or fails), it stops the stand and tells the Coordinator "the stand is free", and the Coordinator hands it to the next session in the queue. A holder that needs it longer than its run says so to the Coordinator.

```text
❌ BAD — Framework UI sees free ports and starts the stand; Framework starts its own a minute later on the same ports
✅ GOOD — Framework UI: "need the stand for 5 specs of #1251" → Coordinator: "the stand is yours; Framework is next"
          → Framework UI runs, stops the stand: "the stand is free" → Coordinator: "Framework, the stand is yours"
```

- The shared rules come from agent-kit (`node agent-kit/sync.mjs <repo>` renders them into `.claude/rules/`); they are never edited in the repository. When the Coordinator announces a kit change, each owner commits the synced files of its repositories on a branch (`chore: sync agent-kit rules [skip ci]`) and merges it; a file the sync holds is resolved, not left behind.

## Definition of Done

- Every acceptance criterion is met and has a test or a recorded manual check that proves it.
- Lint, typecheck/build and the relevant tests were **run** and **passed** in this session, with the command named in the report.
- No new lint suppressions, `any`, double casts (`as unknown as`), `@ts-ignore`, skipped or focused tests, or raised timeouts introduced to get green.
- KISS / DRY / YAGNI pass done.
- Public interfaces (package exports, HTTP contracts, ABIs, events, DTOs, migrations) are backward compatible, or the break is stated in the report and the changelog and released as a minor (a major only with the user's yes, `packages` rule).
- Documentation updated.

## Reporting

Keep three statements apart: **test written**, **test run**, **test passed**. "Verified" means a check ran and passed in this session. When a check was not run, say so and why. When a check failed, show the failing output.

## Git

- Never write code on the base branch or on someone else's branch. Check `git branch --show-current` right before every commit and push; if it is not the task's branch, stop.
- Commit messages follow conventional commits (`fix:`, `feat:`, `feat!:` / `BREAKING CHANGE:` for a breaking change, which still releases as a minor, `chore:`, `docs:`, `test:`), one logical change per commit.
- A pull request targets the base branch. Its description says what changes and why, how it was verified (commands and results), and what is not verified.
- Do not force-push shared branches and do not rewrite pushed history. Tags are not deleted without the user's yes.
- Pull requests are merged with **squash** (one commit per PR on the base branch).
- Work in the repository's main checkout on a task branch: no git worktrees, temporary clones or side checkouts. Uncommitted changes found there are shown to the user, not routed around.
- Before merging, run the specs the change touched and name them in the PR; the root test command (all projects) only with the user's permission (`testing` rule).
- After a merge, delete the task branch locally; the remote branch is deleted by the repository's owner session after checking it (repository, branch, merged PR, unique commits). A squash-merged branch is not an ancestor of the base branch, so `git branch -d` and "is it merged?" checks by commits say no: check by the pull request instead (`gh pr list --state merged --head <branch>`), then `git push origin --delete <branch>` and `git branch -D <branch>`. A branch with unmerged work that is still wanted stays.
- Uncommitted changes of another session in a shared checkout are not yours: do not stash, reset or commit them.
- Git talks to GitHub only over SSH (`git@github.com:…`): remotes, clones, `git ls-remote`, git dependencies. Never an `https://github.com/…` git URL, a token in a URL, or a credential helper or keychain; a git prompt for a GitHub username or password means an HTTPS URL slipped in, so fix the URL instead of answering it. `gh` keeps `git_protocol ssh`; its API calls use its own token.
