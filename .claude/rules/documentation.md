<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Documentation and decisions

Context ends; project knowledge must not. Anything whose loss would force someone to re-investigate, or would lead to a wrong decision, goes into the repository's `docs/`. `docs/` is committed with the code it describes.

## Where things live

| What                                                                                                                             | Where                                                                                      | Committed |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------- |
| What the project is, architecture, infrastructure, commands, gotchas, where the docs are                                         | `AGENTS.md` (written by hand)                                                              | yes       |
| Lasting knowledge about the system; how every feature works, one feature per file                                                | `docs/<topic>.md`, `docs/<feature>.md`, index in `docs/README.md`                          | yes       |
| Decisions a reader could take for a mistake                                                                                      | `docs/adr/NNNN-<title>.md`                                                                 | yes       |
| Package usage for consumers                                                                                                      | the package's `README.md`                                                                  | yes       |
| Work that is left, findings outside the task's scope, follow-ups, questions for the user, input only an outside party can supply | GitHub issues of the repository that owns the work ("Issues: the work that is left" below) | —         |

Do not create task-, plan- or status-files in `docs/`.

```
<repo>/docs/
  README.md            # index: one line per note and per ADR — keep it current
  <topic>.md           # knowledge notes, kebab-case
  adr/NNNN-<title>.md  # architecture decision records
```

Write in English, short sentences. Existing notes in another language stay as they are; continue a note in its own language.

## Knowledge notes (`docs/<topic>.md`)

Record:

- How a part of the system actually behaves when it is not obvious from one file: flows across modules or services, ordering, retries, idempotency, state transitions.
- Dependencies between components, packages and services, and contracts with external providers (what they really return, quirks, limits).
- Results of investigations: what was checked, what was found, what was ruled out.
- Implementation details a future change must respect.

Do not record: a list of files opened or changed, a diary of steps, anything the code or `git log` already says plainly, secrets or personal data.

Update an existing note instead of creating a parallel one. A note describes the current state; delete statements that became false. Add every new note to `docs/README.md`. Describe what is merged into the base branch, not work in progress.

- **No history in notes.** Describe how it works now. Do not compare with how it worked before or write which PR changed it. That belongs in `git log` and ADRs.
- **Configuration by name, never by value.** Name the config key and the env variable. Do not write the value it has now; values change in config and deployment without touching the note.
- **Keys and secrets.** Never write a secret. Committed test keys: describe only public, well-known ones (for example the Besu test accounts), by address and with a link to their source.

```md
<!-- ❌ BAD — history and current values -->

The form now submits raw values; until mui-form 16.1.1 it submitted the schema output.
The throttler allows 100 requests per minute.

<!-- ✅ GOOD — current behaviour, names only -->

A form submits the values its inputs hold; the schema only validates.
The throttler limits come from `THROTTLE_TTL` and `THROTTLE_LIMIT`.
```

## Feature documentation (after every turn)

Every repository documents, in its `docs/`, how each of its features works: the mechanics and contracts of a Solidity repository, the exports of a package, the modules, endpoints and flows of a server, the screens and flows of an app. **One feature per file** (`docs/<feature>.md`, kebab-case, listed in `docs/README.md`); a feature too large for one file gets a folder `docs/<feature>/` with one file per part.

- **After every turn that changes the repository** (code, tests, config, a commit), before the turn ends, bring the feature notes of what changed up to date. If the feature has no note yet, write it now, for the whole feature, not only the changed part. This is not left for a later docs PR.
- **Exhaustive, for the current state.** A note says what the feature is for, who calls what (roles, entry points, events), the state and its transitions, where money / data / tokens go, the invariants and limits (by constant or config name), the errors and when they happen, and the edge cases a change must respect. Someone who has not read the code can use and change the feature from the note.
- A turn that only reads or answers changes nothing and needs no note. A change with no effect on any feature (formatting, a typo) says so in the report instead.
- The same rules as knowledge notes apply: no history, configuration by name, no secrets.

## Every question to the user is written down before it is asked

A question asked only in chat is lost when the context ends. Hard rules:

1. **Write first, then ask.** Before asking the user anything (chat text, a wrap-up question, AskUserQuestion), put it in the same turn into a GitHub issue labelled `needs-decision` in the repository the question concerns: the question in one sentence, the options, what waits on it. A question about an existing issue is a comment on it plus the label.
2. **No weight filter.** Every unanswered question goes there: speed and test-cycle time, refactoring, design, tooling, dependencies, a choice between two next steps, a request from another session that needs the user's yes. "It is only an optimisation" or "it is a side remark" is not a reason to skip it.
3. **Its own issue, never a clause.** Not a sentence inside another issue's text, not the reply text only.
4. **Self-check before ending the turn.** Every question to the user in the reply has its `needs-decision` issue; a question asked earlier and still unanswered is asked again and its issue stays open until answered. Missing one is a mistake to admit in the reply.
5. **Only the user's word removes `needs-decision` (the user's rule, 2026-12-03).** The label comes off when the user has answered this question, or answered an equivalent one: two issues that ask the same thing are resolved together by one answer, and the second issue's comment quotes that answer and links the issue where it was given. Neither an agent-kit rule, nor a "this is an obvious bug", nor the Coordinator, nor a parent session takes the label off or takes the issue into work. If you think a rule already settles it, say so to the user as the recommendation and wait.

### `on-hold`: never touched

The user's rule (2026-12-03): an issue labelled `on-hold` is not done, not started, not given to a session, not split, not prototyped and not "prepared", in any repository and by any session, the Coordinator included. Nobody but the user removes the label, in any case: not on a rule, not on an equivalent answer, not on another session's request. Mentioning it in a batch, a plan or a message as work to do is already a breach. When the user wants it done, the user removes the label or says so in chat, and only then does it become an ordinary issue.

## Architecture decision records (`docs/adr/`)

Write an ADR when a decision is not obvious from the code and a future reader could take it for a mistake: an unusual structure, a rejected "obvious" alternative, a pinned version, a constraint imposed by a tool, a provider or production. Number sequentially, never reuse a number.

- **Only decisions that were actually made.** How a part of the system behaves is a knowledge note, not an ADR.
- **The title states the decision, not a comparison.** "Chainlink stays on 1.4", not "Chainlink 1.4 instead of 1.5"; the rejected options go under Alternatives.

```md
# NNNN. <Decision in a short phrase>

Status: accepted | superseded by NNNN
Date: YYYY-MM-DD

## Context

What forced the decision. Constraints, facts, numbers.

## Decision

What we do.

## Alternatives

What else was considered and why it was rejected.

## Consequences

What becomes easier, harder, or must not be changed without revisiting this ADR.
```

Before changing code that an ADR covers, read the ADR. If the change contradicts it, write a new ADR that supersedes it (set the old one's status to `superseded by NNNN`); do not edit the decision of an accepted ADR.

## Issues: the work that is left

The user's hard rule (2026-12-01): the work that is left lives only in GitHub issues, and updating them is obligatory, not a recommendation. There are no session files: no `now.md`, `plan.md`, `questions.md` or `missing.md`; existing ones are deleted.

- **The Stop hook enforces it** (`~/.claude/hooks/issues.mjs`): a turn that changed a repository, or whose user message is about issues, and touched no issue (`gh issue …`, `gh pr create|edit|comment|merge`, a commit naming `#n`, a message to another session naming an issue) is blocked once with the checklist: close what is fixed, open what is new and what the user asked for, comment on what moved.
- **Every change updates its issues in the same turn.** A commit or PR names the issue (`#n`, `Fixes #n`); a step that is not committed yet is a comment on the issue (what is done, what is left, the branch). Starting work on an issue, stopping it, and finishing it each show on the issue.
- **Every finding becomes an issue when you notice it**, before you answer: a bug, a security hole, a test that never runs, a wrong doc, a rule the code breaks, a mistake of your own. Out of scope means you do not fix it now, not that you drop it. Mentioning it in the reply or telling another session is not a record.
- One issue per finding: where (`file:line`), what is wrong and what it causes, the proposed fix if you have one, and what it waits for.
- A question to the user is a `needs-decision` issue (above). What waits on input only an outside party can supply (a deploy, a key, console access, a third party) is an issue labelled `blocked` saying who supplies what.
- Security holes and data loss are labelled `security` and named in the report every time until they are taken into work; never in a public repository's issues (`workflow` rule, "Bugs are GitHub issues").
- Open issues in the repositories you own. A finding in a repository another session owns goes to the Coordinator, who opens it at the owner; you tell the user.

### Epics

The user's rule (2026-12-03, agent-kit#4): work bigger than one change is grouped in an epic, so everyone sees what each issue is for and how far the whole has come.

- **What an epic is.** An issue labelled `epic`, in the repository that owns the goal. It states the goal in one sentence and what makes it done. Its parts are GitHub **sub-issues**, which may live in any repository of the organization. GitHub shows the progress (closed / total) by itself. No hand-kept checkbox lists, because they go stale.
- **When to make one.** When a goal spans several repositories or packages, or needs several issues that only make sense together (a contracts release adopted across apps, a dependency replaced in every package, a security theme). One issue with one PR is not an epic.
- **Every issue that belongs to an epic is attached to it when the issue is opened** (`gh api repos/<o>/<r>/issues/<epic>/sub_issues -f sub_issue_id=<issue id>`). Comments on the progress go on the child issues; the epic gets a comment only when its scope or "done when" changes.
- **Labels on an epic.** `on-hold` and `needs-decision` work on an epic exactly as on any issue. An epic labelled `on-hold` holds all its children, whatever labels they carry. The epic body names what holds it.
- **Closing.** The Coordinator closes an epic when every child is closed and its "done when" holds. Sessions report and plan by epic. A batch names the epic each issue serves.

## Names and keys

- The company was renamed from GemUnion to EthBerry: `gemunion` becomes `ethberry` everywhere (`Gemunion` → `EthBerry`), except history (CHANGELOGs, tags, lock files, generated artifacts) and quotes of real people. External resource names (buckets, queues, secrets) change only together with the deployment.
- Keys committed in the repositories are test keys and stay. Only the public Besu test accounts are described in docs, by address with a link to their source; other keys are not described anywhere.

## Package READMEs

A published package's `README.md` describes its current public API for a consumer: what it exports, required providers and peers, configuration by env name, and one minimal example. Breaking changes are described in the changelog (conventional commits), not as history in the README.

## Before finishing a task

Check whether the task changed something a note, an ADR, `AGENTS.md` or a README states, and write the feature notes the task touched ("Feature documentation" above). Update them in the same change, and open issues for follow-ups instead of fixing unrelated things.
