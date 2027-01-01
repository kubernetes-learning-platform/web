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

Stack: Next.js 16 (App Router, TypeScript, Cache Components), React Flow + elkjs for the canvas, xterm.js for the terminal, Monaco for the inspector, TanStack Query for what `api` answers, Zustand for the live session, protobuf-es for messages, Biome for lint and format. MUI for components and theming, with `@mui/material-nextjs`. No Tailwind.

- **Owners:** Angela and Matea, who split `api` and `web` by feature.
- **Status:** in progress. The scaffold (web#1), the MUI shell with the REST client (web#5), sign-in with the home screen (web#6), the topology reducer and store (web#7), the socket client with the lab page (web#8), the topology canvas (web#9), sign-in with GitHub and Google (web#19), the terminal panel (web#20), and the queued and starting screens (web#21) are in. The scenario panel, helper chat, inspector and replay are not.
- **Design docs:** `README.md` here, and ARCHITECTURE §4.4 and FEATURES in the `docs` repo. Where they disagree, the `docs` repo wins.
- **Visual design:** [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md) in the `docs` repo, taken from the [Kubernetes lab interface](https://claude.ai/artifact/LTqCYa9CfJUoBPra1nRER5) design. Read it before you write or change any screen. See [Visual design](#visual-design).

## Layout

```
web/
├── src/
│   ├── app/            # one folder per page, in two route groups: (site)/ has the header, with login/ and (signed-in)/(home)/;
│   │                   # (lab)/ has session/[id]/ and later its replay/. layout.tsx has the MUI and query providers
│   ├── components/     # shared by pages: account/, button/, data/, error/, header/, icon/, notice/, page/, providers/, status/, topology/;
│   │                   # later chat/, inspector/, timeline/
│   ├── lib/            # account/ (the cookie, public pages), api/ (callApi, request), layout/ (elkjs in its worker), session/ (phases, endSession), socket/, constants.ts
│   ├── state/          # account/ and session/ (queries and stores), query/ (the query client), terminal/ (its output and its view), topology/; later the scenario store, view reducer
│   ├── proxy.ts        # sends a visitor without the sign-in cookie to /login, before any page renders
│   ├── theme/          # the design's tokens (constants.ts) and the MUI theme made from them
│   └── biome.json      # this repo's own lint rules: the structure below
├── lint/               # the Biome plugins those rules use
├── tests/              # Vitest: unit/ in Node, browser/ in jsdom, lint/ checks every lint rule against good and bad code
├── public/             # the kubelab brand files the app uses, as they are: the wordmark, favicons and app icons
├── next.config.ts      # standalone output, Cache Components, Partial Prefetching, React Compiler, agentRules: false
├── package.json        # npm; @biomejs/biome pinned to the $schema version, contracts pinned exactly
├── .npmrc              # the @kubernetes-learning-platform scope from GitHub Packages
├── biome.json          # copy from platform/lint, like .editorconfig; .lint-sync records the commit
├── compose.yaml        # local dev only: includes platform's dev Compose (Postgres, RabbitMQ, Caddy)
├── Dockerfile          # Next.js standalone server on node:24-alpine, port 3000
└── .github/workflows/  # ci.yml: platform's node-ci action and the tests; pr.yml: the PR checks; images.yml: the image; contracts-bump.yml, lint-sync.yml: the update bot
```

Scripts, when there are any, go in `scripts/`.

## Build and check

npm with Node 24. Before saying a change is done, run what CI runs:

- `npm ci`
- `npm exec -- biome ci .` (lint and format; `npm run lint` and `npm run format` locally)
- `npm run lint:tsconfig`, which keeps the strict settings in `tsconfig.json`; `npm run lint` runs it too
- `npm test`
- `npm run build`, then `npm run typecheck`
- `../platform/lint/sync.sh --check .`, with `platform` at the commit in `.lint-sync`

`npm run dev` serves the app on `http://localhost:3000`. `agentRules: false` in `next.config.ts` stops `next dev` from writing its own block into this file. CI (`.github/workflows/ci.yml`) reports `CI / Node` and `CI / Tests`, and `pr.yml` reports `PR / Title`; the `main` ruleset requires `Node`, `Tests` and `Title`. Each merge to `main` builds the image, pushes it to GHCR and has `infra` deploy it to `hetzner` (`.github/workflows/images.yml`). There is no `start` script, because `next start` doesn't support standalone output: run the image, or `node .next/standalone/server.js` after copying `.next/static` into `.next/standalone/.next/` and `public/` into `.next/standalone/`, as the Dockerfile's runtime stage does. Use Biome, not ESLint or Prettier. Local development needs no real sandbox: `docker compose up -d --wait` here starts Postgres, RabbitMQ and Caddy through `compose.yaml`, which includes `../platform/dev/docker-compose.dev.yml` (so `platform` is cloned next to this repo) and is the same stack `api` starts; it's for local dev only, not the deploy format. Run api with the fake sandbox, and open `http://localhost:8080`, where Caddy serves `web` and `api` on one origin. `npm ci` needs `GITHUB_PACKAGES_TOKEN`, because GitHub Packages wants a token even for public packages: `gh auth refresh --hostname github.com --scopes read:packages` once, then `export GITHUB_PACKAGES_TOKEN="$(gh auth token)"`. `.npmrc` reads it for the `@kubernetes-learning-platform` scope only. CI passes its `GITHUB_TOKEN`, so every workflow job that installs grants `packages: read`, and the image build takes it as the `github-packages-token` build secret.

**Lint configs.** `.editorconfig`, `biome.json` and `.lint-sync` are copies from `platform/lint/`. Don't edit them here; change `platform/lint/` instead, and CI fails a hand edit. Settings for this repo only go in the nested `src/biome.json`, which has `"extends": "//"`. They were made with `lint/sync.sh --node`, replacing the `biome.json` that `create-next-app` writes. Pin `@biomejs/biome` to the exact version in `biome.json`'s `$schema` (2.6.4). Biome turns on its Next.js and React rules from `package.json` by itself, and skips everything in `.gitignore`.

## Visual design

Every screen follows the Kubernetes lab interface design. [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md) has its colors, type, spacing, status shapes and wording, and what each screen shows. The main rules:

- **One dark theme.** It doesn't follow the system setting, and there is no light theme.
- **White is the action color.** A screen has one primary button (`variant="contained"`). Other buttons are `contained` with `color="secondary"`, or `text` when they should stay quiet.
- **Blue belongs to the helper.** `palette.helper` is only for what the helper did, is doing or asks about. Never use blue for links, buttons, focus or status.
- **A shape and a word carry every state.** Color only repeats what they say. Use `StatusGlyph` and `SessionStatus` from `components/status/`, and `Notice` for messages.
- **Depth comes from tone.** Window, panel, raised, hover. No shadows, and borders only where the design has them.
- **A button that waits is a `WaitingButton`** (`components/button/`), never MUI's `loading`: its label shrinks and blurs into a spinner in 180 ms, and the button keeps its size and color. That includes a link that leaves the page, such as the provider buttons: `useLeavingPage` clears the spinner when the browser's Back returns to the page, and ignores a click that opens a new tab.
- **The brand.** `public/` has the kubelab brand v2 files the app uses, unchanged: `kubelab-wordmark.svg` in the header at 20 px high, linking home; the favicons and the Apple touch icon in the root layout's `metadata`; the app icons in `app/manifest.ts`. Don't edit them or draw them again in code; a new version of the brand replaces the files. The brand's light variants stay out, because there is no light theme, and its helper pictures aren't in the repo.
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

- **Pages never import each other.** When a second page needs something, move it to `components/`, `state/` or `lib/` in the same PR. Home lives in the `(home)` route group so that it has a folder of its own. A new page goes under `(site)/(signed-in)/` or `(lab)/`, whose layouts check the sign-in. The live lab and its replay are separate pages, so what they share goes in `components/`.
- **One component per `.tsx` file,** named like the component, with nothing else at module level. `page.tsx` and `layout.tsx` may also export `metadata` and `instant`.
- **`types.ts`** holds every type in a folder, props included.
- **`constants.ts`** holds fixed values: limits, labels, lookup tables, initial state.
- **`utils.ts`** holds pure functions, with no React in them.
- **`queries.ts`** holds a folder's TanStack queries, as `queryOptions`.
- **Hooks live in `hooks/`.** Each hook gets its own `use<Name>.ts` in the `hooks/` folder of the folder that uses it, such as `components/topology/hooks/useTopologyLayout.ts`. A folder's root holds only its components (or its store, reducer and selectors), plus `types.ts`, `constants.ts` and `utils.ts`, and a `hooks/` folder holds only hooks: its files export only named `use<Name>` functions. A hook's types, constants and helpers stay in the parent folder's `types.ts`, `constants.ts` and `utils.ts`. A Zustand store such as `useAccountStore` isn't a hook file; it stays in its store file.
- **Create these files when a folder needs them,** not empty.
- **Imports:** `./` for the same folder, `@/` for everything else, never `../`. No index files that re-export. So a component imports its hook with `./hooks/useName`, and a hook imports its parent folder with `@/`, such as `@/components/topology/utils`, and other hooks in its folder with `./`.
- **A page's hooks** import their own page through `@/app/<page>/`, such as `@/app/(site)/login/types`. Biome can't tell which page a file belongs to, so `src/biome.json` has one override per page with a `hooks/` folder, now home, login and the lab, that allows only that page's files. The paths include the route groups, so moving a page means changing its override. When another page gets a `hooks/` folder, add its override next to them; until then its hooks fail lint with a message that says so.

Biome enforces this in `npm run lint` and CI, through `src/biome.json` and the plugins in `lint/`. For hooks, `hooks-in-hooks-folders.grit` fails a `use<Name>` function in a `.ts` file outside `hooks/`, and `hooks-only.grit` fails anything else exported from a `hooks/` folder. Don't silence a rule with `biome-ignore`; move the code. [What lint checks](#what-lint-checks) lists the other plugins.

## Code rules

- **The canvas draws only real cluster state.** Graph entities come only from `TopologySnapshot` / `TopologyDiff`, never from chat text or helper messages.
- **The helper only moves the camera.** `ViewIntent` (`focus`, `highlight`, `annotate`, `show_config`) changes view state, never topology.
- **Revisions.** Apply diffs in revision order, ignore stale ones, and on a gap reopen the socket to get a fresh snapshot. Only `applyTopology` in `state/topology/topologyReducer.ts` changes the graph. A snapshot always replaces it, even at an older revision after a sandbox restart. After a gap it sets `needsResync` and ignores diffs until the next snapshot. It's pure and never mutates its input, so replay can reuse it.
- **Link drops.** On `SessionStatus{reconnecting}`, or when the page's own socket is reconnecting, show the reconnecting notice and hold the canvas on its last state until the next `TopologySnapshot` replaces it. Never clear the graph in between.
- **Socket.** Only `openSessionSocket` in `lib/socket/sessionSocket.ts` opens `/ws`, and only the lab page's `useLabSocket` calls it. Every message goes through `receive` on `state/session/sessionStore.ts`, which skips a `seq` that isn't above the last one, because each new socket replays the latest snapshot and what came after it. `seq` 0 belongs to one socket, such as its first `SessionStatus`, so it always applies. When `needsResync` turns on, call `forgetSeq` on the session store and `reopen` on the socket: the new socket's snapshot replaces the graph, and forgetting the `seq` lets it through. Don't send `Resync{afterSeq}` for this or after a reconnect: api answers it only with the stored messages after `afterSeq`, never a new snapshot, and a new socket already replays from the latest snapshot. A socket counts as lost after `silenceMs` without a message, so anything that arrives, api's empty heartbeat included, must reach `expectMessage` before it's decoded or skipped. Close codes 1000, 1003, 1008 and 1009 are final; any other code reconnects with backoff and jitter, because api closes every socket at once when it restarts. A final close while the session is still active means something is wrong, so the page says so instead of freezing on the last state. Leaving the page closes the socket with 1000 and resets the session and topology stores.
- **Terminal.** `TerminalOutput` reaches `state/terminal/terminalStore.ts` only through the session store's `receive`. The store keeps the last 1,000 batches and drops any whose `seq` isn't above the last, so the history api replays after a resync or a reconnect never prints twice. The lab's `TerminalPanel` loads xterm.js through `Terminal` in the page's `constants.ts`, and `useXterm` writes what the store holds, fits the panel and reports its size. `useTerminalLink` sends keystrokes and sizes only while the session is live and the socket open, and sends the size again each time that turns true, because api opens the shell on the first resize after the session goes live. Otherwise the terminal is paused.
- **Terminal size.** The height, the maximized state and the text size are in `state/terminal/terminalViewStore.ts`, which saves them in `localStorage` and brings anything it reads back into range with `savedTerminalView`. The limits in `state/terminal/constants.ts` stand in until the design has them (docs#9). `useXterm` fits xterm.js at once, but `useTerminalLink` waits `resizeSettleMs` after the last change, so a drag sends one `TerminalResize`; a size that is still waiting goes out before the next keystroke, so a command never runs at the old size. xterm.js leaves the zoom shortcuts alone, and the panel's `onKeyDown` handles them. The panel clips with `overflow: clip`, because the browser can still scroll a `hidden` box to the focused input, which pushes the header out of sight.
- **Hiding the canvas.** `LabFrame` hides it with `<Activity>` while the terminal is maximized. React Flow resets itself when its effects are cleaned up, so `useFollowGraph` keeps the viewport from when the canvas was hidden and sets it again once it's back, and `fitView` is on only until the learner pans or zooms.
- **Canvas.** `components/topology/TopologyCanvas.tsx` reads the topology store through `useDeferredValue`, so a burst of diffs never holds up the toolbar, and the learner's choice about the system pods. `useTopologyLayout` runs elkjs only when `layoutGraph(topology)` changes as a string, and that graph holds only what decides positions: lanes, their height in pod slots, cards, missing targets and which of them connect. Statuses, phases and counts stay out of it, so a status-only diff never moves anything. Pods with no node yet stay out of it too: `placeNodes` puts them in a row above the lanes on the right, so a pod appearing and disappearing doesn't shift the lanes. elkjs runs in a worker that `elkLayout` in `lib/layout/` starts once, so its bundle loads only on the lab page and never blocks it. A layout that finishes after a newer one started is dropped.
- **Same picture in every tab.** Entities and edges are sorted with `compareText` before they reach elkjs, never in map order and never with `localeCompare`, whose order depends on the browser's locale, because elkjs follows model order and two tabs must draw the same thing.
- **Canvas rows.** `partitions` in `components/topology/constants.ts` puts each kind in a row (ingress and routes, Services, nodes and pods, controllers, Deployments and CronJobs). A new kind gets a row there, or the controllers row by default. Edges go to elkjs pointing down the rows, so elkjs never has to reverse one.
- **Edges into lanes.** `getSmoothStepPath` routes a line from above into a pod's side across the next lane, so `routeOf` builds its own path for any edge between a lane pod and something outside that lane: across between the rows, down a channel beside the lane (left for traffic, right for ownership), and into the pod's side. `TopologyEdge` draws those points with `roundedPath` and falls back to `getSmoothStepPath` for the rest. The endpoint mark sits on the channel just outside the lane, never inside its header.
- **System pods.** Everything in `kube-system` is hidden unless `state/topology/diagramViewStore.ts`, saved in `localStorage`, says otherwise. `withoutSystemPods` takes it out of a copy of the topology before the layout, with its edges and missing targets; the store always keeps every resource. Filter there, never in the reducer or the store.
- **Keeping the diagram in view.** `useFollowGraph` refits the view when the canvas changes size, and after a graph change only when the top-level cards no longer fit in the visible area, so pods coming and going don't make the view zoom in and out. It also refits once the new layout is there after the system pods are shown or hidden. All of it stops for good once the learner pans or zooms: `onMoveStart` gets an event only for the learner's own moves, never for `fitView`. React Flow 13 reads a number `padding` in `fitView` as pixels, not a fraction of the view, so `fitPadding` is 32, not 0.12.
- **Layout errors.** `useTopologyLayout` keeps `failed` next to the last layout, logs the error, and `LayoutNotice` says so: in place of the diagram when there's none yet, or over the last one, which stays up because its cards still show the live statuses. A worker that fails to load or crashes rejects the layout too, and the next layout starts a new worker.
- **React Flow setup.** `nodeTypes` and `edgeTypes` are in `flowTypes.ts`, not in `constants.ts`, because the node components import `constants.ts` and Biome's `noImportCycles` is an error. `keepsUnchanged` gives React Flow the same node and edge objects for everything a diff didn't change, and the node and edge components are in `memo`, so one pod's new status draws one card. React Flow's `base.css` uses `light-dark()`, so the wrapper sets `color-scheme: dark` on `.react-flow`. Nothing is draggable, connectable or selectable until selection and the inspector come.
- **No polling once the socket is open.** The lab loads the session once over REST and takes every later status from the socket.
- **Replay uses the same reducers.** Replay is only a different message source. No replay-only rendering paths.
- **The learner drives.** The terminal and the editable inspector are writable by default, and read-only with a Stop button only during `HelperState{acting}`. Everything except the chat works with no LLM.
- **Helper questions.** `AgentQuestion` shows the helper's options plus free text, and doesn't block the terminal.
- **Queue.** `SessionStatus{queued, queue_position}` shows the place in line, never an error. `queue_position` counts the sessions ahead, so the place is one more: 0 is 1st.
- **Starting steps.** `SessionStatus{starting, starting_step}` shows as three lines, four with a scenario: creating the nodes, the control plane, the workers, then the scenario. Waiting for and connecting to the sandbox count as creating the nodes. Each line is done, now or next, with the shapes from the design.
- **Types.** Use the generated types from `@kubernetes-learning-platform/contracts`. Never hand-write message types. `uint64` fields such as `seq` are `bigint`. `toBinary` returns a `Uint8Array` over `ArrayBufferLike`, which `WebSocket.send` doesn't accept in TypeScript, so `encode` copies it into a new `Uint8Array`.
- **REST.** Call `api` only through `callApi` in `lib/api/callApi.ts`, which reads and writes the contracts types and returns failures as api's `Error` instead of throwing. When a reply has no `Error` body, such as when the proxy answers because api is down, `callApi` makes one from the status. A request ends after 10 seconds as "can't reach the server". `request` is `callApi` for queries and mutations: it throws an `ApiRequestError` instead. No other `fetch` to `/api`.
- **Loading data.** Everything read from `api` is a TanStack query in a `queries.ts`, read with `useSuspenseQuery` inside a `DataBoundary`, which shows `Loading`, then the data, or a notice with Try again. `DataBoundary` renders its children only in the browser, because `useSuspenseQuery` would otherwise call `api` from the Next server. A change is a `useMutation` that invalidates what it changed. The query client (`state/query/`) marks the account signed out on any 401, retries a retryable failure once, and has `structuralSharing` off, because protobuf messages aren't plain JSON. The lab's session is the exception to refetching: it loads once, and the socket takes over.
- **Sign-in.** Two checks, neither in a page. `proxy.ts` sends a visitor without the `kubelab_auth` cookie (the name is in `api`'s `SignInSetup`) to `/login?next=<path>`, for every page that isn't in `publicPaths`. It only looks whether the cookie is there, skips prefetches, so that a redirect never ends up in the router's cache, and never sends anyone away from `/login`, because a cookie `api` no longer accepts would then loop. `RequireSignIn`, in the layouts of `(signed-in)` and `(lab)`, asks `GET /api/auth/me` and sends a signed-out browser to the same place. Signing in follows `next` only through `safeNext`, which resolves it and falls back to `/` when it leaves the site. The login page shows what `GET /api/auth/methods` offers. A provider's button is a plain link, `component="a"`, never Next's `Link`, which would fetch `/api/auth/login/<provider>` in the background instead of loading it. `?error=` is looked up in `refusals`, and its text is never shown from the URL. The account is a query, `null` when signed out, and only the browser fills it: the server renders every page with the account unknown, so nothing leaks between requests. `useAccount` waits for it; `useKnownAccount` doesn't. Components that read the URL (`useSearchParams`, `useParams`) sit inside `Suspense` or a `DataBoundary`, which Cache Components requires.
- **Styling.** MUI components, the `sx` prop and the theme. `AppRouterCacheProvider` in the root layout sends MUI's styles with the server-rendered HTML, so the first paint already looks right. Links and buttons with an `href` use Next's `Link`, set in the theme, so never pass `component={NextLink}`.
- **Networking.** Only same-origin `/api` and `/ws`. No hardcoded hosts, no secrets in client code or `NEXT_PUBLIC_*` variables. The app is always served over HTTPS, so HTTPS-only browser APIs are fine.
- **Data.** Pages that talk to `api` are client components, and the Next server never calls `api`.
- **React.** In development React mounts each page twice, so the lab opens a socket, closes it at once, and opens another; that's expected and doesn't happen in a build. Effects clean up their sockets, terminals and subscriptions. Large lists and graphs avoid needless re-renders. The selectors in `state/topology/selectors.ts` return the same array while a kind's or an entity's items are unchanged, because in Zustand 5 a selector that returns a new array on every call makes React render in a loop. New selectors keep that, or use `useShallow`.
- **Accessibility.** Interactive elements are reachable by keyboard and have labels.
- **No comments in code.** Hand-written TypeScript has no comments. Anything a reader needs that the names can't say, such as why a check exists, goes in this file instead, or in `README.md` when it describes behavior. Generated files such as `next-env.d.ts` stay as generated, and tool directives such as `biome-ignore` are allowed.

## React and Next.js standards

Rules for every page, component and hook. They come from an audit of this repo on 2026-12-19 and add to the [code rules](#code-rules) above. **Lint** marks the ones Biome or a test enforces. A number in brackets is a finding that isn't fixed yet: the rule holds for new code, and some existing code doesn't follow it. The list of those places is `../fix-soon.md`, in Filip's workspace folder above the repos and not in git. The PR that makes a fix takes its number out of this section.

### Pages, layouts and errors

| Do | Don't | |
|---|---|---|
| Keep `page.tsx` and `layout.tsx` server components. Put `"use client"` on the components under them that use the browser or talk to `api`. | Make a whole page a client component because one part of it needs a hook. | Lint |
| Give every page an `error.tsx` in its folder or one above it, below the root's, with a button that calls `retry()`. `ErrorScreen` is that screen. | Use `reset()` for the button. It renders again without loading again. | Lint, test |
| Put each lab panel in a `PanelBoundary`. | Let one panel's crash blank the whole lab. | Lint |
| Put what several pages share, such as the header and the sign-in check, in a route group's `layout.tsx`. | Render `AppHeader` or `RequireSignIn` in a page, which mounts them again on every navigation. | Lint, test |
| Let `proxy.ts` check only whether the sign-in cookie is there. | Call `api` from it, take the cookie as proof of a sign-in, or send someone away from `/login`. | Test |
| Pass a redirect target from the URL through `safeNext`. | Check only its first characters, or follow the resolved path without checking it again. | Lint, test |
| Pass the page's `params` promise down and read it with `use(params)`, inside `Suspense`. | Call `useParams`: a page you left stays mounted, and reads the next page's address. | Lint |
| Leave `use cache` out. The Next server never calls `api` (DECIDED 2026-11-19), so it has nothing to cache. | Fetch on the server to give Cache Components something to do. | Lint |

### Data and actions

| Do | Don't | |
|---|---|---|
| Read from `api` with a query and `useSuspenseQuery`, inside a `DataBoundary`. | Load in an effect, or keep `loading`, `ready` and `failed` states by hand. | Lint |
| Pass the query's `signal` on to `request` or `callApi`. | Start a read that nothing can cancel. | |
| Change things with `useMutation`, and invalidate what changed. | Copy the new state into a store or `useState`. | |
| Read a button's waiting state from the mutation, `useTransition` or `useFormStatus`. Keep it waiting through `router.push` with `useTransition`. | Keep a `pending` flag in `useState`. | Lint |
| Give a form an `action` from `useActionState`, and a `SubmitButton`. | Handle `onSubmit` with `preventDefault`. | Lint |
| Return what the learner typed from the form's action, and pass it back as the field's `defaultValue`. | Expect the field to keep its text. React clears an uncontrolled form when its action finishes, also when `api` refused it. | Test |
| Wrap a state update that comes after an `await` in `startTransition` again. | Count on the transition to cover it. | |

### Effects

| Do | Don't | |
|---|---|---|
| Use `useEffect` to connect to something outside React: a socket, a timer, an observer, the router. | Use it to work out a value from props or state. Work it out while rendering. | |
| Put a callback that an effect calls, but shouldn't restart for, in `useEffectEvent`, like the lab socket's `onStop`. | List an Effect Event as a dependency, pass it to another component or hook, or use it to hide a missing dependency. | Lint |
| Read a value that many components share and React doesn't own, such as the clock, with `useSyncExternalStore`. (N3) | Start a timer or a listener in each component. | |

### Rendering and speed

| Do | Don't | |
|---|---|---|
| Write values and functions as they are. The React Compiler memoizes them. | Add `useMemo` or `useCallback`, or code the compiler has to skip. | Lint |
| Wrap React Flow's node and edge components in `memo`, and add new ones to `flowTypes.ts`. | Pass `nodeTypes` or `edgeTypes` as a new object. | Lint |
| Keep the object of a node or an edge that didn't change. | Build every card again on every diff. | Test |
| Run heavy work, like elkjs, in a worker that is created once. | Do it on the main thread. It holds up the toolbar and the socket's messages. | |
| Load xterm.js and Monaco with `next/dynamic` and `ssr: false`, as an exported component in a client file of its own. | Import them at the top of a screen. | |
| Hide a lab panel with `<Activity>`, which keeps its state and its DOM. It also cleans up the panel's effects, so what must keep running, such as the terminal's stream, lives outside the panel. | Unmount a panel to hide it. | |

With Cache Components, Next hides a page you leave in an `<Activity>` instead of unmounting it, so its state is still there when you come back. Don't leave a spinner or a notice in it that only made sense before.

### Accessibility and page setup

| Do | Don't | |
|---|---|---|
| Give an element with an `aria-label` a role. | Label a plain `div`, `Box` or `Stack`. Screen readers ignore it. | Lint |
| Keep the diagram's cards focusable, each with a label that says its kind, name and state. `ClusterSummary` announces what needs attention. | Announce every diff. | Test |
| Announce a change with `role="status"`, and keep `role="alert"` for errors. (N8) | Announce an info or success notice as an alert. | |
| Keep a waiting button focusable, with `aria-disabled` and an `onClick` that does nothing while it waits. (N7) | Set `disabled` while it waits, which drops keyboard focus. | |
| Use `100dvh` for a full-height screen. | Use `100vh`, which is taller than the visible area on a phone. | Lint |
| Set the color scheme and theme color in the root layout's `viewport` export, with values from `theme/constants.ts`. (N1) | Repeat a color value in the layout. | |

### TypeScript and tests

| Do | Don't | |
|---|---|---|
| Treat an array index and a `Map` lookup as possibly `undefined`. | Use `!` to say that the value is there. | Lint |
| Keep `tsconfig.json` on ES2022, with `strict`, `noUncheckedIndexedAccess` and `noFallthroughCasesInSwitch` on and `allowJs` off. `allowJs` has to say `false`, or Next turns it on. | Loosen a setting to get a file through. | Lint |
| Put logic with rules of its own in a pure function in `utils.ts` or in a reducer, and test it. | Write it inside an effect or a component. | |
| Pin runtime packages to an exact version. (N6) | Use `^` or `~` for `@bufbuild/protobuf`, which has to match the code `contracts` generates. | |

### The app's words

Copy follows the voice on the design's Review board: exact, calm, plain, brief. `plain-copy.grit` checks what it can.

| Do | Don't | |
|---|---|---|
| Say what failed, why, and what to do next: "Worker w2 didn’t join within the time limit". | "Oops", "Something went wrong", exclamation marks, blame. | Lint |
| Use contractions with a typographic apostrophe: you’re, didn’t. | A straight one. | Lint |
| Call it the helper. One word per idea: helper, driving, scenario, session, cluster. | "AI" or "assistant". | Lint |
| Buttons are a verb and an object, in sentence case: "End session". | "OK", "Submit". | |

### What lint checks

`src/biome.json` turns on Biome's React rules, `useReactCompiler` among them, and bans `fetch`, `WebSocket` and their like outside `callApi.ts` and `sessionSocket.ts`. The plugins in `lint/` check the rest. `tests/lint/cases.ts` has a bad and a good example for each, so a rule that stops working fails the tests.

| Plugin | Fails |
|---|---|
| `server-pages` | `"use client"` in a page or layout |
| `params-from-page` | `useParams` |
| `no-server-data` | `"use cache"` and `"use server"` |
| `sign-in-in-layouts` | `RequireSignIn` outside a layout |
| `checked-redirects` | `next` read from the URL without `safeNext` |
| `panels-in-boundaries` | a lab panel outside a `PanelBoundary`; add a new panel's name to it |
| `error-screens-retry` | `reset` in an error screen |
| `no-data-effects` | a call to `api` in an effect |
| `no-pending-state` | a waiting flag in `useState` |
| `form-actions` | `onSubmit` |
| `waiting-buttons` | MUI's `loading` |
| `no-manual-memo` | `useMemo` and `useCallback` |
| `flow-parts-memoized` | a React Flow node or edge component without `memo`, or a new `nodeTypes` object |
| `labels-need-roles` | `aria-label` on an element with no role |
| `dynamic-viewport-height` | `vh` |
| `plain-copy` | straight apostrophes, exclamation marks, filler words, "AI" |
| `strict-tsconfig` | a looser `tsconfig.json`; it runs with `lint/tsconfig.biome.json`, because the root `biome.json` is a copy |

Biome looks at one file at a time, so `tests/unit/routes.test.ts` checks that every page has an error screen and a layout that checks the sign-in. A page under such a layout exports `instant = false`: the server renders only the layout's spinner, so Next can't check in development that moving to the page is instant, and says so on every visit. When you add a convention that code can check, add a plugin and a case for it.

## Releases and dependencies

- A merge to `main` publishes the `web` image to GHCR, tagged with the commit SHA: `.github/workflows/images.yml` calls `platform`'s `container-publish.yml`. The image is public, so nothing secret may end up in it; the package token reaches the build only as a build secret. Then `platform`'s `stack-updated.yml` has `infra` deploy it to `hetzner`.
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
