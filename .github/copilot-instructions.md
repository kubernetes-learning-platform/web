# Copilot instructions: web

This repo is the Next.js (App Router) frontend of kubernetes-learning-platform, a live Kubernetes lab with an optional AI helper. It's a pure client of `api`: there are no API routes here. It uses MUI for components, React Flow + elkjs for the topology canvas, xterm.js for the terminal, Monaco for the config inspector, Zustand for state, and protobuf-es for messages. The full design is in the `docs` repo (ARCHITECTURE.md §4.4, FEATURES.md).

## When reviewing, focus on
- **The canvas draws only real cluster state.** Nodes, pods, services and edges come only from `TopologySnapshot` / `TopologyDiff`. Flag code that adds, removes or changes graph entities based on chat text or agent messages.
- **The helper only moves the camera.** `ViewIntent` (`focus`, `highlight`, `annotate`, `show_config`) changes the view state, never the topology.
- **Revisions.** Apply diffs in revision order. Ignore stale ones, and on a gap reopen the socket for a fresh snapshot. No silent desync. Flag code that changes the graph outside `applyTopology` in `state/topology/topologyReducer.ts`.
- **Sandbox link drops.** On `SessionStatus{reconnecting}`, or when the page's own socket is reconnecting, show it and hold the canvas on its last state; the next `TopologySnapshot` replaces it. Don't clear the graph or fake a state in between.
- **Socket.** Only `openSessionSocket` in `lib/socket/sessionSocket.ts` opens `/ws`, and messages reach the stores only through `sessionStore`'s `receive`, which skips any `seq` that isn't above the last applied one (`seq` 0 always applies). Flag a gap handled with `Resync{afterSeq}` (api replays only stored messages, never a new snapshot) or without forgetting the last `seq`, retries without backoff, retries after 1000, 1003, 1008 or 1009, a message that doesn't restart the `silenceMs` timer, or a lab effect that doesn't close the socket on unmount.
- **Terminal.** Output is written once per `seq`, from `state/terminal/`, never straight from a socket message. Input and resizes go out only while the session is live and the socket open, and the size goes out again each time that turns true. A change of height, text size or window sends one `TerminalResize`, and a waiting size goes out before the next keystroke. Flag xterm.js imported anywhere but the lab's `XtermView` and `useXterm`.
- **Canvas layout.** elkjs runs only when `layoutGraph(topology)` changes, and that graph holds no statuses, phases or counts. Flag anything that puts them in it, reruns the layout on every diff, or feeds elkjs entities in map order or sorted with `localeCompare`: two tabs on one session must draw the same picture.
- **Replay uses the same reducers.** Only the message source differs (the events endpoint instead of the socket). Flag replay-only rendering paths.
- **The learner drives.** The terminal and the editable inspector (`ApplyManifest`) are writable by default, and read-only with a Stop button only during `HelperState{acting}`. Everything except the chat must work with no LLM.
- **Helper questions.** `AgentQuestion` shows the helper's own options plus free text, and doesn't block the terminal.
- **Queue.** `SessionStatus{queued, queue_position}` shows the place in line, never an error. `queue_position` counts the sessions ahead, so the place is one more. Flag code that shows it as the place itself.
- **Starting steps.** `starting_step` shows as done, now and next lines on the lab's starting screen. Waiting for and connecting to the sandbox count as creating the nodes.
- **Types.** Use the generated types from `@kubernetes-learning-platform/contracts`. Never hand-write message types.
- **REST.** Calls to `api` go through `callApi` in `lib/api/callApi.ts`, or `request`, which throws. Screens read queries with `useSuspenseQuery` inside a `DataBoundary` and change things with `useMutation`. Flag a query that could run on the Next server, a mutation that doesn't invalidate what it changed, and code that ignores a failed `ApiResult`.
- **Sign-in.** `proxy.ts` sends a visitor without the cookie to `/login`, and `RequireSignIn` in the layouts of `(signed-in)` and `(lab)` asks `api`. Flag a page outside them, a proxy that calls `api` or sends someone away from `/login`, and a new entry in `publicPaths`. Flag a redirect target taken from the URL that isn't checked to be a path on this site, and a Next `Link` or a `fetch` to `/api/auth/login/<provider>`, which must be a full page load.
- **Design.** Screens follow [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md): one dark theme, white for the one primary button, a shape plus a word for every state, no shadows. Blue (`palette.helper`) is only for the helper. Flag blue anywhere else, a light theme, or a state shown by color alone. A button that waits uses `WaitingButton`, never MUI's `loading`. The kubelab brand files in `public/` (the wordmark, favicons and app icons) are used as they are; flag an edit to one, or a logo drawn again in code.
- **Styling.** MUI components with `sx` and the theme in `src/theme/`. Flag color, font or radius values that don't come from it.
- **Structure.** A page's own code lives in its `app/` folder, and pages never import each other. Shared code goes in `components/`, `state/` or `lib/`. One component per `.tsx` file; types in `types.ts`, fixed values in `constants.ts`, pure functions in `utils.ts`, and each hook in its own `use<Name>.ts` in the `hooks/` folder next to the code that uses it, which holds only hooks. Flag a `biome-ignore` that gets around these rules, and a page hook's override in `src/biome.json` that allows another page.
- **Comments.** Flag any comment in hand-written code. What it would say belongs in `AGENTS.md`.
- **Networking.** Only same-origin `/api` and `/ws` through the reverse proxy. No hardcoded hosts, no secrets in client code or `NEXT_PUBLIC_*` variables.
- **Data.** Pages that talk to `api` are client components. Flag server components or route handlers that call `api`.
- **React.** Effects clean up their sockets, terminals and subscriptions, and large lists and graphs avoid needless re-renders.
- **Accessibility.** Interactive elements are reachable by keyboard and have labels.
- **React and Next.js standards.** `AGENTS.md` has them as do and don't tables, and marks the ones lint checks; don't report those. Flag an effect that works out a value from props or state, a spinner or notice that survives leaving the page, and a new convention that a plugin in `lint/` could check but doesn't. A rule with a number in brackets, such as (N7), is one that existing code doesn't follow yet; report it only in new code.

## Project-wide rules
- PR titles are Conventional Commits (`feat: short description`), one line, at most 72 characters, no trailing period.
- Files are UTF-8 with LF line endings.
- CI on PRs runs `platform`'s `node-ci` action (lint copies, `biome ci`, build, `tsc --noEmit`) and the tests. The image is built and pushed only on merges to `main`.
- `contracts-bump.yml` and `lint-sync.yml` run `platform`'s update bot on `repository_dispatch`, never on PRs. Flag a `@kubernetes-learning-platform/contracts` dependency that isn't an exact version, because the bot can't bump it. Every workflow job that installs packages grants `packages: read` and passes `GITHUB_PACKAGES_TOKEN`.
- MUI is the component library, and there's no Tailwind. Flag a PR that adds Tailwind or a second component library.
- `compose.yaml` is for local dev only: it includes `../platform/dev/docker-compose.dev.yml` and holds nothing else. Flag services, ports or secrets added to it here, and any use of it as the deploy format, which is still OPEN.

## Don't
- Don't comment on formatting or lint issues that Biome or `.editorconfig` handles.
- Don't suggest changes to the lint copies (`.editorconfig`, `biome.json`, `.lint-sync`). They come from `platform/lint/`, and a hand edit fails CI.
- Keep reviews short. Skip praise and summaries of the diff.
