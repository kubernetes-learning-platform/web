# Fix soon

What is left of the Next.js and React audit of 2026-12-19. The blockers and everything that should be fixed are done; these are the nice-to-haves, in the audit's order.

- The numbers are the audit's. The rule behind each fix is in [AGENTS.md](AGENTS.md#react-and-nextjs-standards).
- The PR that makes a fix deletes its row here. When the last row goes, delete this file.

| Fix | Where | What to do |
|---|---|---|
| **N1** Match the browser's own parts to the dark theme | `src/app/layout.tsx:10` | Export `viewport` with `colorScheme` and `themeColor`, with the values from `theme/constants.ts`. `src/biome.json` allows only `metadata` as an extra export, so add `viewport` to `allowExportNames`. |
| **N3** Use one clock | `src/components/status/hooks/useNow.ts:4-13` | Read one shared clock with `useSyncExternalStore` instead of starting an interval per `ElapsedTime`. |
| **N4** Take the session ID from the page | `src/app/(lab)/session/[id]/SessionScreen.tsx:21` | Pass `params` from `page.tsx` and read it with `use(params)` instead of `useParams`. |
| **N5** Reconnect sooner | `src/lib/socket/sessionSocket.ts:44-46`, `src/app/(lab)/session/[id]/hooks/useLabSocket.ts` | Call `retryNow` when the browser comes back online or the tab becomes visible. |
| **N6** Pin the Protobuf runtime | `package.json` | Pin `@bufbuild/protobuf` to the exact version `contracts` is built with. `contracts` asks for `^2.17.0` too, so pin it there as well, or make it a peer dependency. |
| **N7** Keep focus on a waiting button | `src/components/button/WaitingButton.tsx:18` | Use `aria-disabled` and an `onClick` that does nothing while waiting, instead of `disabled`. |
| **N8** Announce notices at the right level | `src/components/notice/Notice.tsx:9` | Give info and success notices `role="status"`, and keep `role="alert"` for errors. |
| **N9** Set security headers | `next.config.ts` | Add a CSP with `frame-ancestors`, `Referrer-Policy` and `Permissions-Policy` in `headers()`, before the terminal ships. elkjs runs in a worker, so the CSP needs `worker-src`. |
| **N10** Give "signed out" its own error code | `src/lib/api/constants.ts:34` | Add `UNAUTHENTICATED` to `ErrorCode` in `contracts`, have `api` send it, and map 401 to it here. |
