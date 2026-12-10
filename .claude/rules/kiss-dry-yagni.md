<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# KISS, DRY, YAGNI

Applies to every file in every repository. Apply it while writing, then run it as a separate pass over the full diff before a task is finished and again before any commit. Do not finish or commit a change that fails the pass.

## Occam's razor: no new entities

The user's rule (2026-11-19): do not create new entities when what exists is enough.

- Before adding anything (a script, a generator, a file, a helper, a dependency, a tool, a config, a build step, a package export), check whether something already in the project, its tools or its standard library does the job, and use that.
- A new dependency or tool only when nothing existing can do it, and only with the user's yes.
- **No new package or entity without the user's explicit yes (hard rule, the user's decision 2026-12-02).** This covers:
  - a package: anything with its own `package.json` or name, such as a published `@ethberry/*` package, an internal workspace package (`@framework/*`, `libs/*`, `packages/*`), or a new app or service;
  - a new NestJS module, a new decorator, a new database entity or table, or a new column with its own meaning;
  - a new environment variable (the user's decision 2026-12-02): any new key read from `process.env` or `ConfigService`, in an app or in a package. A key that a standard or a library already defines (for example the domain list that EIP-4361 requires) is still a new variable and still needs the yes. Prefer a value the code already has or a constant.

  Before creating one, stop and ask the user in your own chat, through the Coordinator if you are a child session. Say what would go into it, which places would use it, and the alternative without a new package. Neither the Coordinator nor a parent session can give this yes; only the user can. Moving code into an existing package is not a new package.

- No custom generators or build scripts where the standard means of the stack work (the compiler's own output, the framework's own features).
- When choosing between options, pick the one that adds the fewest new things; "it would be nicer" is not a reason to add one.
- **Do not create a type that is a part of an existing one.** If a function needs some fields of an entity the callers already have, it takes that entity. A caller that lacks the entity builds it from the parts it has, with a comment saying why, rather than every caller switching to a new narrower type.

```ts
// ❌ BAD — a new type that repeats two fields of the user
interface IMerchantScope {
  chainId: number;
  merchantId: number;
}
public searchTemplates(dto: SearchDto, scope: IMerchantScope) {} // reads scope.chainId, scope.merchantId

// ✅ GOOD — the function takes the user and reads the fields it needs
public searchTemplates(dto: SearchDto, userEntity: UserEntity) {} // reads userEntity.chainId, userEntity.merchantId

// the game has no user (a merchant comes by API key), so it builds one from the two fields the function reads
const userEntity = UserEntity.create({ chainId, merchantId: merchantEntity.id });
```

## KISS

Ship the smallest change that fixes the current case. Do not add a service, endpoint, helper, or abstraction for a single call site.

```ts
// ❌ BAD — a class whose only method forwards one call
class KycStatusService {
  map(snapshot: LatestVerificationSnapshot) {
    return mapClientKycVerificationStatus(snapshot);
  }
}

// ✅ GOOD — call the function
const status = mapClientKycVerificationStatus(snapshot);
```

- Prefer direct readable code over many private methods. A private helper needs a domain meaning, not just to hide two lines.
- Avoid helper chains where one helper only delegates to another.
- Prefer explicit `if` branches for business decisions.
- Do not introduce broad generic types when a narrow type is enough.

## DRY

Extract shared logic only when the same behavior already exists in two production places. Do not extract for a hypothetical second caller.

An abstraction (helper, service, strategy, shared utility, move to `libs`) is allowed only when at least one is true:

- The same logic is used in 2+ production places.
- The logic is complex enough that naming it materially improves readability.
- It protects a domain boundary, an external provider contract, a security rule, or a transaction boundary.
- It is required to test a non-trivial branch.

## YAGNI

Do not add placeholders, unused fields, future-provider branches, TODO-only branches, empty strategy implementations, or flags nobody reads. Unsupported providers fail explicitly with a clear business error. Add provider-specific rules only for providers the flow supports now; add a provider extension point only when a second real provider needs different behavior. Leave an existing enum value in place when removing it would break current clients, and do not return it from new code if the flow does not produce it.

## No fallbacks nobody asked for

The user's rule (2026-12-05). Fallbacks and fail-safes are written only when the task asks for them.

- When something is wrong, the code fails explicitly: it throws or returns a typed error.
- No silent fallback path, no retry, no default value "just in case", no catch that swallows an error and carries on.
- A fallback the flow needs is a requirement: it comes from the task or from the user's yes, never from habit.

## Architecture stays within the task

The user's rule (2026-12-05). The existing structure is not changed unless the task requires it.

- Do not move, split, merge or rename modules, layers or files, and do not introduce a new pattern, when the task can be done in the structure that is there.
- An idea for a redesign is recorded as a follow-up issue, not done along the way.

## The simplification pass

During a task the change usually touches only the code it needs. The pass looks wider:

1. Read the full diff against the base branch (`git diff <base>...` plus uncommitted changes) plus the functions and modules the diff touches.
2. Look for: new code that duplicates something that already exists; helpers with one caller; parameters, fields, branches or types nothing reads; fallbacks, retries and defaults nobody asked for; structural changes the task did not need; code made obsolete by the change; neighbouring code in the touched flow that can now be simpler.
3. Make the reductions that stay inside the task's flow. Record larger cleanups outside the flow as follow-ups instead of doing them.
4. Re-run the checks the reductions affect. A simplification that was not re-verified is not done.

Expect the pass to remove 5–10% of new code. If it removes nothing, say what you checked.
