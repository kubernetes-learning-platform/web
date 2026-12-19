# AGENTS.md: web

Instructions for AI coding agents working in this repository. `CLAUDE.md` is a symlink to this file, so Claude Code reads the same instructions.

## What this repo is

The Next.js (App Router) frontend of kubernetes-learning-platform, a live Kubernetes lab with an optional AI helper. It is a pure client of `api`: one REST client and one WebSocket, no API routes and no business logic.

| Route | Screen |
|---|---|
| `/login` | Sign in with GitHub or Google, or with a name in local development |
| `/` | Scenario list with progress, blank cluster start, resume the active session |
| `/session/[id]` | The lab: topology canvas, terminal, scenario panel, helper chat, config inspector |
| `/session/[id]/replay` | The same lab, fed from the event log instead of the socket |

Stack: Next.js 16 (App Router, TypeScript, Cache Components), React Flow + elkjs for the canvas, xterm.js for the terminal, Monaco for the inspector, Zustand for state, protobuf-es for messages, Biome for lint and format. MUI for components and theming, with `@mui/material-nextjs`. No Tailwind.

- **Owners:** Angela and Matea, who split `api` and `web` by feature.
- **Status:** in progress. The scaffold (web#1), the MUI shell with the REST client (web#5), sign-in with the home screen (web#6), the topology reducer and store (web#7), the socket client with the lab page (web#8), the topology canvas (web#9), and sign-in with GitHub and Google (web#19) are in. The terminal, scenario panel, helper chat, inspector and replay are not. There are no tests yet.
- **Design docs:** `README.md` here, and ARCHITECTURE §4.4 and FEATURES in the `docs` repo. Where they disagree, the `docs` repo wins.
- **Visual design:** [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md) in the `docs` repo, taken from the [Kubernetes lab interface](https://claude.ai/artifact/LTqCYa9CfJUoBPra1nRER5) design. Read it before you write or change any screen. See [Visual design](#visual-design).

## Layout

```
web/
├── src/
│   ├── app/            # one folder per page: (home)/, login/, session/[id]/, session/[id]/replay/; layout.tsx has the MUI providers
│   ├── components/     # shared by pages: account/, header/, icon/, notice/, page/, status/; later topology/, chat/, terminal/, inspector/, timeline/
│   ├── lib/            # api/ (callApi), session/ (phases), socket/ (the session socket), constants.ts
│   ├── state/          # account/, session/, topology/; later the scenario store, view reducer
│   ├── theme/          # the design's tokens (constants.ts) and the MUI theme made from them
│   └── biome.json      # this repo's own lint rules: the structure below
├── lint/               # the Biome plugins those rules use
├── fix-soon.md         # fixes from the 2026-12-19 audit, in order; a fix's PR deletes its row
├── next.config.ts      # standalone output, Cache Components, Partial Prefetching, agentRules: false
├── package.json        # npm; @biomejs/biome pinned to the $schema version, contracts pinned exactly
├── .npmrc              # the @kubernetes-learning-platform scope from GitHub Packages
├── biome.json          # copy from platform/lint, like .editorconfig; .lint-sync records the commit
├── compose.yaml        # local dev only: includes platform's dev Compose (Postgres, RabbitMQ, Caddy)
├── Dockerfile          # Next.js standalone server on node:24-alpine, port 3000
└── .github/workflows/  # ci.yml: platform's node-ci; images.yml: the image; contracts-bump.yml, lint-sync.yml: the update bot
```

Scripts, when there are any, go in `scripts/`.

## Build and check

npm with Node 24. There are no tests yet. Before saying a change is done, run what CI runs:

- `npm ci`
- `npm exec -- biome ci .` (lint and format; `npm run lint` and `npm run format` locally)
- `npm run build`, then `npm run typecheck`
- `../platform/lint/sync.sh --check .`, with `platform` at the commit in `.lint-sync`

`npm run dev` serves the app on `http://localhost:3000`. `agentRules: false` in `next.config.ts` stops `next dev` from writing its own block into this file. CI (`.github/workflows/ci.yml`) reports `ci / Node checks` (required in the `main` ruleset) on PRs. The image is built and pushed only on merges to `main` (platform#19, not set up yet). There is no `start` script, because `next start` doesn't support standalone output: run the image, or `node .next/standalone/server.js` after copying `.next/static` into `.next/standalone/.next/`. When `public/` exists, add it to the Dockerfile's runtime stage. Use Biome, not ESLint or Prettier. Local development needs no real sandbox: `docker compose up -d --wait` here starts Postgres, RabbitMQ and Caddy through `compose.yaml`, which includes `../platform/dev/docker-compose.dev.yml` (so `platform` is cloned next to this repo) and is the same stack `api` starts; it's for local dev only, not the deploy format. Run api with the fake sandbox, and open `http://localhost:8080`, where Caddy serves `web` and `api` on one origin. `npm ci` needs `GITHUB_PACKAGES_TOKEN`, because GitHub Packages wants a token even for public packages: `gh auth refresh --hostname github.com --scopes read:packages` once, then `export GITHUB_PACKAGES_TOKEN="$(gh auth token)"`. `.npmrc` reads it for the `@kubernetes-learning-platform` scope only. CI passes its `GITHUB_TOKEN`, so every workflow job that installs grants `packages: read`, and the image build takes it as the `github-packages-token` build secret.

**Lint configs.** `.editorconfig`, `biome.json` and `.lint-sync` are copies from `platform/lint/`. Don't edit them here; change `platform/lint/` instead, and CI fails a hand edit. Settings for this repo only go in the nested `src/biome.json`, which has `"extends": "//"`. They were made with `lint/sync.sh --node`, replacing the `biome.json` that `create-next-app` writes. Pin `@biomejs/biome` to the exact version in `biome.json`'s `$schema` (2.6.4). Biome turns on its Next.js and React rules from `package.json` by itself, and skips everything in `.gitignore`.

## Visual design

Every screen follows the Kubernetes lab interface design. [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md) has its colors, type, spacing, status shapes and wording, and what each screen shows. The main rules:

- **One dark theme.** It doesn't follow the system setting, and there is no light theme.
- **White is the action color.** A screen has one primary button (`variant="contained"`). Other buttons are `contained` with `color="secondary"`, or `text` when they should stay quiet.
- **Blue belongs to the helper.** `palette.helper` is only for what the helper did, is doing or asks about. Never use blue for links, buttons, focus or status.
- **A shape and a word carry every state.** Color only repeats what they say. Use `StatusGlyph` and `SessionStatus` from `components/status/`, and `Notice` for messages.
- **Depth comes from tone.** Window, panel, raised, hover. No shadows, and borders only where the design has them.
- **A button that waits is a `WaitingButton`** (`components/button/`), never MUI's `loading`: its label shrinks and blurs into a spinner in 180 ms, and the button keeps its size and color. That includes a link that leaves the page, such as the provider buttons: `useLeavingPage` clears the spinner when the browser's Back returns to the page, and ignores a click that opens a new tab.
- **Use the theme.** Colors, type, radii and component styles come from `src/theme/`. If the design needs a value the theme doesn't have, add it there. A color value anywhere else fails CI.
- **When the design doesn't cover something,** build it from what's there, and say so in the PR.

## Structure

| Folder | What goes there | May import |
|---|---|---|
| `app/<page>/` | `page.tsx` and everything only that page uses: its components, `types.ts`, `constants.ts` and `utils.ts`, and its hooks in `hooks/` | its own folder, `components/`, `state/`, `lib/`, `theme/` |
| `components/<name>/` | Components that more than one page uses, and their hooks in `hooks/` | `components/`, `state/`, `lib/`, `theme/` |
| `state/<name>/` | Stores, reducers and selectors, and hooks over them in `hooks/` | `state/`, `lib/` |
| `lib/<name>/` | Code with no UI and no state, such as the REST client | `lib/` |
| `theme/` | Design tokens and the MUI theme | `theme/` |

- **Pages never import each other.** When a second page needs something, move it to `components/`, `state/` or `lib/` in the same PR. Home lives in the `(home)` route group so that it has a folder of its own. The live lab and its replay are separate pages, so what they share goes in `components/`.
- **One component per `.tsx` file,** named like the component, with nothing else at module level. `page.tsx` and `layout.tsx` may also export `metadata`.
- **`types.ts`** holds every type in a folder, props included.
- **`constants.ts`** holds fixed values: limits, labels, lookup tables, initial state.
- **`utils.ts`** holds pure functions, with no React in them.
- **Hooks live in `hooks/`.** Each hook gets its own `use<Name>.ts` in the `hooks/` folder of the folder that uses it, such as `components/topology/hooks/useTopologyLayout.ts`. A folder's root holds only its components (or its store, reducer and selectors), plus `types.ts`, `constants.ts` and `utils.ts`, and a `hooks/` folder holds only hooks: its files export only named `use<Name>` functions. A hook's types, constants and helpers stay in the parent folder's `types.ts`, `constants.ts` and `utils.ts`. A Zustand store such as `useAccountStore` isn't a hook file; it stays in its store file.
- **Create these files when a folder needs them,** not empty.
- **Imports:** `./` for the same folder, `@/` for everything else, never `../`. No index files that re-export. So a component imports its hook with `./hooks/useName`, and a hook imports its parent folder with `@/`, such as `@/components/topology/utils`, and other hooks in its folder with `./`.
- **A page's hooks** import their own page through `@/app/<page>/`, such as `@/app/(home)/types`. Biome can't tell which page a file belongs to, so `src/biome.json` has one override per page with a `hooks/` folder, now `(home)`, `login` and `session/[id]`, that allows only that page's files. When another page gets a `hooks/` folder, add its override next to them; until then its hooks fail lint with a message that says so.

Biome enforces this in `npm run lint` and CI, through `src/biome.json` and the plugins in `lint/`. For hooks, `hooks-in-hooks-folders.grit` fails a `use<Name>` function in a `.ts` file outside `hooks/`, and `hooks-only.grit` fails anything else exported from a `hooks/` folder. Don't silence a rule with `biome-ignore`; move the code.

## Code rules

- **The canvas draws only real cluster state.** Graph entities come only from `TopologySnapshot` / `TopologyDiff`, never from chat text or helper messages.
- **The helper only moves the camera.** `ViewIntent` (`focus`, `highlight`, `annotate`, `show_config`) changes view state, never topology.
- **Revisions.** Apply diffs in revision order, ignore stale ones, and on a gap reopen the socket to get a fresh snapshot. Only `applyTopology` in `state/topology/topologyReducer.ts` changes the graph. A snapshot always replaces it, even at an older revision after a sandbox restart. After a gap it sets `needsResync` and ignores diffs until the next snapshot. It's pure and never mutates its input, so replay can reuse it.
- **Link drops.** On `SessionStatus{reconnecting}`, or when the page's own socket is reconnecting, show the reconnecting notice and hold the canvas on its last state until the next `TopologySnapshot` replaces it. Never clear the graph in between.
- **Socket.** Only `openSessionSocket` in `lib/socket/sessionSocket.ts` opens `/ws`, and only the lab page's `useLabSocket` calls it. Every message goes through `receive` on `state/session/sessionStore.ts`, which skips a `seq` that isn't above the last one, because each new socket replays the latest snapshot and what came after it. `seq` 0 belongs to one socket, such as its first `SessionStatus`, so it always applies. When `needsResync` turns on, call `forgetSeq` on the session store and `reopen` on the socket: the new socket's snapshot replaces the graph, and forgetting the `seq` lets it through. Don't send `Resync{afterSeq}` for this or after a reconnect: api answers it only with the stored messages after `afterSeq`, never a new snapshot, and a new socket already replays from the latest snapshot. Close codes 1000, 1003, 1008 and 1009 are final; any other code reconnects with backoff and jitter, because api closes every socket at once when it restarts. A final close while the session is still active means something is wrong, so the page says so instead of freezing on the last state. Leaving the page closes the socket with 1000 and resets the session and topology stores.
- **Canvas.** `components/topology/TopologyCanvas.tsx` reads the topology store and nothing else. `useTopologyLayout` runs elkjs only when `layoutGraph(topology)` changes as a string, and that graph holds only what decides positions: lanes, their height in pod slots, cards, missing targets and which of them connect. Statuses, phases and counts stay out of it, so a status-only diff never moves anything. Pods with no node yet stay out of it too: `placeNodes` puts them in a row above the lanes on the right, so a pod appearing and disappearing doesn't shift the lanes. elkjs is imported dynamically in `computeLayout`, so its bundle loads only on the lab page, and a layout that finishes after a newer one started is dropped.
- **Same picture in every tab.** Entities and edges are sorted with `compareText` before they reach elkjs, never in map order and never with `localeCompare`, whose order depends on the browser's locale, because elkjs follows model order and two tabs must draw the same thing.
- **Canvas rows.** `partitions` in `components/topology/constants.ts` puts each kind in a row (ingress and routes, Services, nodes and pods, controllers, Deployments and CronJobs). A new kind gets a row there, or the controllers row by default. Edges go to elkjs pointing down the rows, so elkjs never has to reverse one.
- **Edges into lanes.** `getSmoothStepPath` routes a line from above into a pod's side across the next lane, so `routeOf` builds its own path for any edge between a lane pod and something outside that lane: across between the rows, down a channel beside the lane (left for traffic, right for ownership), and into the pod's side. `TopologyEdge` draws those points with `roundedPath` and falls back to `getSmoothStepPath` for the rest. The endpoint mark sits on the channel just outside the lane, never inside its header.
- **Keeping the diagram in view.** `useFollowGraph` refits the view when the canvas changes size, and after a graph change only when the top-level cards no longer fit in the visible area, so pods coming and going don't make the view zoom in and out. Both stop for good once the learner pans or zooms: `onMoveStart` gets an event only for the learner's own moves, never for `fitView`. React Flow 13 reads a number `padding` in `fitView` as pixels, not a fraction of the view, so `fitPadding` is 32, not 0.12.
- **Layout errors.** `useTopologyLayout` keeps `failed` next to the last layout, logs the error, and `LayoutNotice` says so: in place of the diagram when there's none yet, or over the last one, which stays up because its cards still show the live statuses. In development Next loads the elkjs chunk with the lab page's own scripts, so a chunk that fails to load breaks the page before the canvas runs; `failed` covers elkjs itself throwing.
- **React Flow setup.** `nodeTypes` and `edgeTypes` are made with `useMemo` in `TopologyCanvas`, not in `constants.ts`, because the node components import `constants.ts` and Biome's `noImportCycles` is an error. React Flow's `base.css` uses `light-dark()`, so the wrapper sets `color-scheme: dark` on `.react-flow`. Nothing is draggable, connectable or selectable until selection and the inspector come.
- **No polling once the socket is open.** The lab loads the session once over REST and takes every later status from the socket.
- **Replay uses the same reducers.** Replay is only a different message source. No replay-only rendering paths.
- **The learner drives.** The terminal and the editable inspector are writable by default, and read-only with a Stop button only during `HelperState{acting}`. Everything except the chat works with no LLM.
- **Helper questions.** `AgentQuestion` shows the helper's options plus free text, and doesn't block the terminal.
- **Queue.** `SessionStatus{queued, position}` shows the place in line, never an error.
- **Types.** Use the generated types from `@kubernetes-learning-platform/contracts`. Never hand-write message types. `uint64` fields such as `seq` are `bigint`; write `BigInt(0)` rather than `0n`, because `tsconfig.json` targets ES2017. `toBinary` returns a `Uint8Array` over `ArrayBufferLike`, which `WebSocket.send` doesn't accept in TypeScript, so `encode` copies it into a new `Uint8Array`.
- **REST.** Call `api` only through `callApi` in `lib/api/callApi.ts`, which reads and writes the contracts types and returns failures as api's `Error` instead of throwing. When a reply has no `Error` body, such as when the proxy answers because api is down, `callApi` makes one from the status with api's codes and wording. No other `fetch` to `/api`.
- **Sign-in.** A page that needs an account wraps its content in `RequireSignIn`, which sends a signed-out browser to `/login?next=<path>`. Signing in follows `next` only when it's a path on this site, so a crafted link can't send the learner elsewhere. The login page shows what `GET /api/auth/methods` offers. A provider's button is a plain link, `component="a"`, never Next's `Link`, which would fetch `/api/auth/login/<provider>` in the background instead of loading it. `?error=` is looked up in `refusals`, and its text is never shown from the URL. A call that gets 401 calls `signedOut()` on `accountStore`. Only the browser fills `accountStore`: the server renders every page with the account unknown, so nothing leaks between requests. Components that read the URL (`useSearchParams`, `useParams`) sit inside `Suspense` in their `page.tsx`, which Cache Components requires.
- **Styling.** MUI components, the `sx` prop and the theme. `AppRouterCacheProvider` in the root layout sends MUI's styles with the server-rendered HTML, so the first paint already looks right. Links and buttons with an `href` use Next's `Link`, set in the theme, so never pass `component={NextLink}`.
- **Networking.** Only same-origin `/api` and `/ws`. No hardcoded hosts, no secrets in client code or `NEXT_PUBLIC_*` variables. The app is always served over HTTPS, so HTTPS-only browser APIs are fine.
- **Data.** Pages that talk to `api` are client components, and the Next server never calls `api`.
- **React.** In development React mounts each page twice, so the lab opens a socket, closes it at once, and opens another; that's expected and doesn't happen in a build. Effects clean up their sockets, terminals and subscriptions. Large lists and graphs avoid needless re-renders. The selectors in `state/topology/selectors.ts` return the same array while a kind's or an entity's items are unchanged, because in Zustand 5 a selector that returns a new array on every call makes React render in a loop. New selectors keep that, or use `useShallow`.
- **Accessibility.** Interactive elements are reachable by keyboard and have labels.
- **No comments in code.** Hand-written TypeScript has no comments. Anything a reader needs that the names can't say, such as why a check exists, goes in this file instead, or in `README.md` when it describes behavior. Generated files such as `next-env.d.ts` stay as generated, and tool directives such as `biome-ignore` are allowed.

## React and Next.js standards

Rules for every page, component and hook. They come from an audit of this repo on 2026-12-19 and add to the [code rules](#code-rules) above. New code follows them from the start. The code in brackets is the finding in [fix-soon.md](fix-soon.md), which lists the places that don't follow the rule yet. A rule marked *after S7* starts when that fix is merged.

### Pages, layouts and errors

| Do | Don't |
|---|---|
| Keep `page.tsx` and `layout.tsx` server components, as they are now. Put `"use client"` on the components under them that use the browser or talk to `api`. | Make a whole page a client component because one part of it needs a hook. |
| Give every page an error screen, an `error.tsx` in its folder or one above it, with a button that calls `retry()`. Put a boundary of its own around each lab panel, made with `catchError` from `next/error`. (B2) | Let one panel's error blank the whole lab. Don't use `reset()` for the button: it renders again without fetching again. |
| Put what several pages share, such as the header and the sign-in check, in a route group's `layout.tsx`. *After S1 and S2.* | Render `AppHeader` or `RequireSignIn` in each page, which mounts them again on every navigation and leaves a page open when someone forgets. |
| Let `src/proxy.ts` check only whether the sign-in cookie is there, and send a visitor without one to `/login`. *After S1.* | Call api from it, or take the cookie as proof of a sign-in. Don't send someone who has a cookie away from `/login`: when api no longer accepts that cookie, the two redirects loop. |
| Resolve a redirect target from the URL against a fixed origin. Fall back to `/` when it doesn't parse, when the origin changed, or when the resolved path starts with `//`. (B1) | Check only the first characters of what's in the URL, or follow the resolved path without checking it again. |
| Pass the page's `params` promise down and read it with `use(params)`, inside `Suspense`. (N4) | Call `useParams` in a screen. |
| Leave `use cache` out. The Next server never calls api (DECIDED 2026-11-19), so it has nothing to cache. | Fetch on the server to give Cache Components something to do. |

### Data and actions

| Do | Don't |
|---|---|
| Pass a signal to every read, and abort it when the component unmounts or a newer read starts. (S3) | Reload without a signal, so a slow old reply can replace a newer one. |
| Read through one shared data layer. *After S3, which still has to choose it.* Until then, build a new read the way `useSession` does. | Bring in a data library, or a cache of your own, in a feature PR. |
| Run a button's call in `useTransition` and a form's in `useActionState`. The submit button reads `useFormStatus`. (S4) | Keep a `pending` flag in `useState`, or handle `onSubmit` with `preventDefault`. |
| Return what the learner typed from the form's action, and pass it back as the field's `defaultValue`. | Expect the field to keep its text. React clears an uncontrolled form when its action finishes, also when api refused it. |
| Wrap a state update that comes after an `await` in `startTransition` again. | Count on the transition to cover it. |

### Effects

| Do | Don't |
|---|---|
| Use `useEffect` to connect to something outside React: a socket, a timer, an observer, the router. | Use it to work out a value from props or state. Work it out while rendering. |
| Put a callback that an effect calls, but shouldn't restart for, in `useEffectEvent`. The lab socket's `onStop` is one. (S12) | List an Effect Event as a dependency, pass it to another component or hook, or use it to hide a missing dependency. |
| Read a value that many components share and React doesn't own, such as the clock, with `useSyncExternalStore`. (N3) | Start a timer or a listener in each component. |

### Rendering and speed

| Do | Don't |
|---|---|
| Leave memoizing to the React Compiler. *After S7.* Until then, keep the `useMemo` and `useCallback` calls that are there. | Add them by hand once the compiler is on. |
| Wrap React Flow's node and edge components in `memo`, and keep `nodeTypes` and `edgeTypes` the same objects on every render. This stays after S7. (S6) | Make a new `nodeTypes` object while rendering. |
| Reuse a node's or an edge's object while its entity and position are unchanged. (S6) | Build every node again on every diff, which draws every card again. |
| Run elkjs in a worker that is created once, and give the canvas the topology through `useDeferredValue`. (S6) | Do heavy work on the main thread. It holds up the toolbar and the socket's messages. |
| Load xterm.js and Monaco with `next/dynamic` and `ssr: false`, as an exported component in a client file of its own. | Import them at the top of a screen. |
| Hide a lab panel with `<Activity>`, which keeps its state and its DOM. It also cleans up the panel's effects, so what must keep running, such as the terminal's stream, lives outside the panel. | Unmount a panel to hide it. |

### Accessibility and page setup

| Do | Don't |
|---|---|
| Give an element with an `aria-label` a role, and make the diagram's nodes focusable. (S8) | Label a plain `div`. Screen readers ignore it. |
| Announce a change with `role="status"`, and keep `role="alert"` for errors. (S8, N8) | Announce an info or success notice as an alert. |
| Keep a waiting button focusable, with `aria-disabled` and an `onClick` that does nothing while it waits. (N7) | Set `disabled` while it waits, which drops keyboard focus. |
| Use `100dvh` for a full-height screen. (N2) | Use `100vh`, which is taller than the visible area on a phone. |
| Set the color scheme and theme color in the root layout's `viewport` export, with values from `theme/constants.ts`. (N1) | Repeat a color value in the layout. |

### TypeScript and tests

| Do | Don't |
|---|---|
| Treat an array index and a `Map` lookup as possibly `undefined`. (S11) | Use `!` to say that the value is there. |
| Put logic with rules of its own in a pure function in `utils.ts` or in a reducer, so it can be tested. Tests come in Milestone 3. (S10) | Write it inside an effect or a component. |
| Pin runtime packages to an exact version. (N6) | Use `^` or `~` for `@bufbuild/protobuf`, which has to match the code `contracts` generates. |

## Releases and dependencies

- A merge to `main` publishes the `web` image to GHCR, tagged with the commit SHA: `.github/workflows/images.yml` calls `platform`'s `container-publish.yml`. The image is public, so nothing secret may end up in it; the package token reaches the build only as a build secret. A manual deploy picks which one runs.
- New `contracts` versions arrive as bot commits, `build: bump contracts to X.Y.Z`, from `.github/workflows/contracts-bump.yml`, which calls `platform`'s update bot on `repository_dispatch`. The bot runs `platform`'s `node-ci` on the commit before it pushes to `main`. If that fails, it opens a PR here instead; fix the code in that PR.
- New lint configs arrive the same way, as `chore: sync lint configs` from `.github/workflows/lint-sync.yml` after a change to `platform/lint/`. If the new rules break the build, the bot opens a PR instead; fix the code in that PR.
- **Dependabot** (`.github/dependabot.yml`, platform#22) proposes third-party updates weekly, one grouped PR per ecosystem: GitHub Actions as `ci: bump …` and npm as `build: bump …`. It ignores `@kubernetes-learning-platform/*`, which the update bot handles, and `@biomejs/biome`, which stays pinned to the version in `platform`'s `biome.json`. It also skips new majors of `@types/node`, which stays on the Node version the image runs (24). It reads GitHub Packages through the same Manage Actions access grants as CI.
- `@kubernetes-learning-platform/contracts` is pinned to an exact version in `package.json`, without `^` or `~`, so the bot can find and bump it. See `platform`'s README, Update bot.

## Commits, branches and PRs

- **Always ask the user before creating a branch, committing or pushing.** Show the commit message when you ask.
- **Commits:** Conventional Commits only, one line: `type: short description`, lowercase, no trailing period. No body. No `Co-Authored-By` or any other attribution.
- **Types:** `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`, `style`. Add `!` for a breaking change.
- **Branches:** use the name in the `Branch:` line of the issue being worked on. Don't make one up. `gh issue develop <number> --name <branch> --checkout` creates it linked to the issue.
- **Where changes land:** every change goes through a PR from the issue's branch. README, `AGENTS.md` and other doc updates go in the PR of the feature they describe, not in separate commits. When a change in another repo makes this repo's docs wrong, fix them in a small `docs:` PR here. Only the `docs` repo commits straight to `main`.
- **PRs:** the title follows the commit format, at most 72 characters; it becomes the squash commit on `main`. The description is one or two plain sentences, plus `Closes #<number>`. Merging needs one approval from someone other than the author, and the branch must be up to date with `main`. Filip is requested as reviewer on every PR (`.github/CODEOWNERS`), and the author is assigned automatically. Only Filip merges.
- **Public repo:** everything committed is public at once. Never commit secrets, real `.env` files or personal data; push protection only catches known token formats.

## Keep docs in sync

When a change touches this repo's design, layout, commands or conventions, update `AGENTS.md`, `README.md` and `.github/copilot-instructions.md` in the same change. If it changes a design fact, update ARCHITECTURE §4.4 in the `docs` repo too, and mention it to the user.

## Writing style

Plain, professional wording in docs. No emoji, no marketing tone. Files are UTF-8 with LF line endings, following `.editorconfig`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
