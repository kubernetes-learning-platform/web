# Fix soon

Fixes from the Next.js and React audit of 2026-12-19, in the order to do them. The audit read every source file at `53db271`; the line numbers below were checked again at `6ce5c58`.

- The numbers are the audit's: **B** blocks, **S** should be fixed, **N** is nice to have.
- The rule behind each fix is in [AGENTS.md](AGENTS.md#react-and-nextjs-standards).
- The PR that makes a fix deletes its row here. When the last row goes, delete this file.
- A fix marked † has a note under [Before you start](#before-you-start).

## The list

| Order | Fix | Where | What to do |
|---|---|---|---|
| 1 | **B1** Check the sign-in redirect properly † | `src/app/login/utils.ts:4-10`, used in `src/app/login/SignIn.tsx:21,26-30` | Resolve `next` against a fixed origin, and return `/` when it doesn't parse, when the origin changed, or when the resolved path starts with `//`. |
| 2 | **B2** Add error screens † | `src/app/error.tsx`, `src/app/global-error.tsx` and `src/app/session/[id]/error.tsx`, all missing; `src/app/session/[id]/SessionScreen.tsx:56-61` | Add the three files with a retry button, and put a boundary of its own around `<TopologyCanvas>`. |
| 3 | **S1** Check sign-in before the page renders † | `src/components/account/RequireSignIn.tsx`, `src/app/(home)/page.tsx:8`, `src/app/session/[id]/page.tsx:12` | Send a visitor with no sign-in cookie to `/login` in `src/proxy.ts`, and wrap signed-in pages once, in `app/(signed-in)/layout.tsx`. |
| 3 | **S2** Keep the header between pages, with S1 | `src/components/page/CenteredPage.tsx:8`, `src/components/page/WidePage.tsx:8` | Move `AppHeader` into a route group's `layout.tsx`, and leave the two wrappers only the content width. |
| 4 | **S7** Turn on the React Compiler | `next.config.ts`, `package.json` | Add `babel-plugin-react-compiler` as a dev dependency and set `reactCompiler: true`. |
| 5 | **S6** Stop redrawing the whole canvas on every diff † | `src/components/topology/TopologyCanvas.tsx:25-28`, `src/components/topology/utils.ts:103-117,179-283,325-374` | Reuse unchanged node and edge objects, wrap the node and edge components in `memo`, run elkjs in one shared worker, and pass the topology through `useDeferredValue`. |
| 6 | **S3** Load data in one way † | `src/app/(home)/hooks/useActiveSession.ts:29-47,94`, `src/app/login/hooks/useSignInMethods.ts:10-29`, `src/app/session/[id]/hooks/useSession.ts:11-28`, `src/state/account/accountStore.ts:12-34` | Replace the four hand-written loaders with one client data layer that drops duplicate calls, cancels old ones and reloads when the tab gets focus. |
| 7 | **S4** Use React's actions for forms and buttons † | `src/app/login/NameForm.tsx:14-27`, `src/app/(home)/hooks/useActiveSession.ts:49-87`, `src/components/account/AccountMenu.tsx:17-30`, `src/app/login/hooks/useSignInMethods.ts:8,25-29` | Use `useActionState` in the form and `useTransition` for the buttons, in place of the `pending` flags. |
| 8 | **S5** Give every request a time limit † | `src/lib/api/callApi.ts:28` | Join the caller's signal with `AbortSignal.timeout` through `AbortSignal.any`, and return `unreachableError` when the time runs out. |
| 9 | **S8** Make the diagram accessible | `src/components/topology/TopologyCanvas.tsx:41-62` | Give the wrapper `role="group"`, turn on `nodesFocusable`, and announce the cluster's health in a hidden `role="status"` summary. |
| 10 | **S10** Add tests † | `package.json`, `.github/workflows/ci.yml` | Add Vitest, a `test` script and a CI step, starting with `topologyReducer`, `sessionStore.receive`, `retryDelay` and `safeNext`. |
| 11 | **S11** Tighten TypeScript | `tsconfig.json` | Target `ES2022`, turn on `noUncheckedIndexedAccess` and `noFallthroughCasesInSwitch`, remove `allowJs`, then drop the `BigInt(0)` rule from `AGENTS.md`. |
| 12 | **S12** Don't let callbacks reopen the socket † | `src/app/session/[id]/hooks/useLabSocket.ts:24-33,50`, `src/components/account/hooks/useAccount.ts:9-11` | Move what `onStop` and `onRetry` do into `useEffectEvent`, so the effect depends only on `sessionId` and `enabled`. |
| 13 | **N1** Match the browser's own parts to the dark theme † | `src/app/layout.tsx:9` | Export `viewport` with `colorScheme` and `themeColor`, with the values from `theme/constants.ts`. |
| 14 | **N2** Fit the screen on phones | `src/app/session/[id]/SessionScreen.tsx:38`, `src/components/page/CenteredPage.tsx:7`, `src/components/page/WidePage.tsx:7` | Replace `100vh` with `100dvh`. |
| 15 | **N3** Use one clock | `src/components/status/hooks/useNow.ts:4-13` | Read one shared clock with `useSyncExternalStore` instead of starting an interval per `ElapsedTime`. |
| 16 | **N4** Take the session ID from the page | `src/app/session/[id]/SessionScreen.tsx:20` | Pass `params` from `page.tsx` and read it with `use(params)` instead of `useParams`. |
| 17 | **N5** Reconnect sooner | `src/lib/socket/sessionSocket.ts:44-46`, `src/app/session/[id]/hooks/useLabSocket.ts` | Call `retryNow` when the browser comes back online or the tab becomes visible. |
| 18 | **N6** Pin the Protobuf runtime † | `package.json:13` | Pin `@bufbuild/protobuf` to the exact version `contracts` is built with. |
| 19 | **N7** Keep focus on a waiting button | `src/components/button/WaitingButton.tsx:18` | Use `aria-disabled` and an `onClick` that does nothing while waiting, instead of `disabled`. |
| 20 | **N8** Announce notices at the right level | `src/components/notice/Notice.tsx:9` | Give info and success notices `role="status"`, and keep `role="alert"` for errors. |
| 21 | **N9** Set security headers | `next.config.ts` | Add a CSP with `frame-ancestors`, `Referrer-Policy` and `Permissions-Policy` in `headers()`, before the terminal ships. |
| 22 | **N10** Give "signed out" its own error code † | `src/lib/api/constants.ts:32` | Add `UNAUTHENTICATED` to `ErrorCode` in `contracts`, and map 401 to it here. |

**Done:** **S9**, the docs that disagreed with the code, in the PR that added this file.

## Before you start

- **B1:** the audit's sample code isn't enough. It throws on input that doesn't parse, such as `///`, and it doesn't look at the resolved path, which can itself start with `//`. Its tests wait for S10, so check those two, `//x`, `https://x`, `javascript:x` and a normal path with a query by hand.
- **B2:** the button calls `retry()`, which Next 16.3 and later pass to error screens. The audit says `reset()`, but that only renders again, without loading again. `catchError` from `next/error` makes the boundary for the canvas.
- **S1:**
  - Only send people to `/login`, never away from it. The audit also sends a visitor who has the cookie from `/login` to `/`, but when api no longer accepts that cookie, such as after the local database is reset, the two redirects would loop.
  - `src/biome.json` names the hook folders of `(home)` and `session/[id]` by path. Moving the pages into a route group changes those paths, so update the overrides in the same PR.
- **S6:** keep `nodeTypes` and `edgeTypes` as they are until `constants.ts` no longer imports in a circle with the node components. Check that the elkjs worker also loads in `next build`'s output, not only in `next dev`.
- **S3:** the library is OPEN. The audit recommends TanStack Query v5; the other way is a small cache of promises read with `use()`. Decide before the Milestone 2 screens add more loading. If it's TanStack Query, `useMutation` covers the buttons in S4.
- **S4:** React clears a form when its action finishes, also when api refused the name. Return the name from the action and pass it back as `defaultValue`, or the learner has to type it again.
- **S5:** a reply can also stall while its body is read, so the second `catch` in `callApi` needs the same check.
- **S10:** tests are planned for Milestone 3 (DECIDED, [Milestone 2 plan §3](https://github.com/kubernetes-learning-platform/docs/blob/main/plans/milestone-2.md#3-decisions-made-for-this-milestone)). Doing this sooner is Filip's call.
- **S12:** `recheck`, added after the audit, is in the dependencies for the same reason as `signedOut`.
- **N1:** `src/biome.json` allows only `metadata` as an extra export from a component file. Add `viewport` to `allowExportNames`.
- **N6:** `contracts` asks for `^2.17.0` too, so pin it there as well, or make it a peer dependency.
- **N10:** this needs a `contracts` release first, and api has to send the new code.
