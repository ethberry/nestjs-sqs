---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "**/vitest.config.*"
  - "**/vitest.*.setup.ts"
---

<!-- Shared rule (stacks: vitest). Maintained outside this repository; local edits are overwritten. -->

# Vitest

The organization's unit and e2e tests run on Vitest (the user, 2026-12-10, agent-kit#14: «Раздай всем задачу перейти с Jest на Vitest»). Playwright and Hardhat/mocha stay as they are. Adds to the `testing` rule; Nest-specific mocking is in `testing-nest`.

## Config

- Each package or app has its own `vitest.config.ts`; never one config shared by apps that differ.
- Path aliases come from the `tsconfig` through `vite-tsconfig-paths`; no hand-written `resolve.alias` copy of the paths, no alias that swaps a module for a stub (the same ban as the jest mapper, agent-kit ADR 0001).
- **NestJS needs `unplugin-swc`** with decorator metadata: Vite's own transform refuses parameter decorators («Decorators are not valid here») and emits no `design:type`.
- The environment is `node` for logic and `jsdom` for components.
- **The reporter lists every test**: `reporters: ["verbose"]`, so a run shows a ✓/✗ line per test, in an agent's run and in a terminal alike.
- No raised `testTimeout` / `hookTimeout` (the `testing` rule). A test that needs one has a design problem: queues shared across runs, a poll that waits, a chain range a fresh node lacks.

```ts
// ❌ BAD — aliases copied by hand, a stub swapped in, a raised timeout
export default defineConfig({
  resolve: { alias: { "@framework/mechanics": "../../libs/mechanics/src", "@ethberry/license": "./stub.ts" } },
  test: { testTimeout: 60_000 },
});

// ✅ GOOD — aliases from the tsconfig, Nest decorators through SWC, every test listed
export default defineConfig({
  plugins: [tsconfigPaths(), swc.vite({ module: { type: "es6" } })],
  test: { environment: "node", reporters: ["verbose"], include: ["src/**/*.spec.ts"] },
});
```

## A database per worker

- e2e specs that need a database get a copy per worker: the global setup migrates the template once and `provide`s what the workers need; each worker reads it with `inject` and names its copy by `VITEST_POOL_ID`.
- The provided values are typed by augmenting Vitest's `ProvidedContext` (`declare module "vitest" { interface ProvidedContext { … } }`); `@ethberry/eslint-config` ≥ 5.4.0 lets that name through its `I` prefix rule. Never a process id or an env side channel instead.

## Mocks

- `vi` comes from `import { vi } from "vitest"`; tests import `describe`, `it`, `expect` from `vitest` too (no globals).
- A module mock is `vi.mock("…", () => ({ … }))`; Vitest hoists it, ESM included.
- Mock at the boundary of the package (the API client, storage, a provider), never the code under test. A package ships its own test doubles in its `/testing` entry, written with `vi.fn`, with `vitest` as an optional peer.
- `mockReset` restores the original implementation in Vitest (Jest's emptied it): reset state in `beforeEach` and do not rely on an emptied mock.

## React Testing Library

- **Without globals, Testing Library does not clean up between tests**: the setup file calls `afterEach(cleanup)`.
- Render with the providers the component needs (QueryClient with `retry: false`, IntlProvider, form) through one `wrapper`; query by role, label or `data-testid`; wait with `findBy…` / `waitFor`, never timers.

```ts
// ❌ BAD — no cleanup: the second test sees the first test's DOM
// vitest.jsdom.setup.ts
import "@testing-library/jest-dom/vitest";

// ✅ GOOD
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);
```

## Typing

- No `any`, `as any` or `as unknown as` in tests. A partial mock is typed with `Mocked<Pick<T, "method">>` from `vitest`, or `vi.fn<Signature>()`.

```ts
// ❌ BAD
const api = { fetchJson: vi.fn() } as any;

// ✅ GOOD
type FetchJson = (options: IFetchProps) => Promise<unknown>; // the real signature from the API package
const api = { fetchJson: vi.fn<FetchJson>() };
```

## Moving a repository from Jest

- Count the tests before and after: the same number of files and tests, or the difference explained.
- `jest.*` → `vi.*`, imports from `vitest`, `jest.unstable_mockModule` → `vi.mock`, `@jest/globals` gone; `jest`, `ts-jest`, `jest-environment-*` and the jest mappers leave the dependencies; the eslint block becomes `@ethberry/eslint-config/tests/vitest.mjs`; the repository's `.agents/config.json` swaps the `jest` stack for `vitest`.
