# web

> **The Next.js frontend:** the live topology canvas, scenarios, terminal, optional helper chat, config inspector and session replay.

Part of [kubernetes-learning-platform](https://github.com/kubernetes-learning-platform/docs), a live Kubernetes lab with an optional AI helper. The [docs repository](https://github.com/kubernetes-learning-platform/docs) describes the overall system.

**Owners:** Angela and Matea, by feature · **Status:** in progress. The MUI shell, the REST client, sign-in and the home screen work against `api`, and the lab page follows a session over the socket, shows its place in the queue and its boot steps, draws its cluster on the topology canvas and has a terminal under it; the side panels are still to come.

---

## Overview

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/web-dark.svg">
  <img src="assets/web-light.svg" width="100%" alt="On the left, socket.ts receives messages from api and feeds two stores: topology, which holds what exists, and view, which holds where you look. On the right, the lab screen: a topology canvas showing nodes cp, w1 and w2 with their pods and a service, a terminal, the scenario panel with its checks, the helper chat, and the config inspector with an Apply button.">
</picture>

`web` is the browser app. It has no backend of its own: all its data comes from `api`, over REST and one WebSocket.

The main screen is the lab at `/session/[id]`:

| Pane | Content |
|---|---|
| **Topology canvas** | A live diagram of the cluster: nodes, pods, services and ingresses |
| **Terminal** | A shell in the sandbox |
| **Scenario** | The current step's goal, check results, hints, **Reset** and **Next** |
| **Helper chat** | The optional AI helper and its question card |
| **Config inspector** | The YAML of the selected resource, editable, with **Apply** |

### Data flow

1. `lib/socket/` keeps the WebSocket to `api` open and decodes each binary Protobuf message.
2. Cluster messages update the **topology** store, which starts from a full snapshot and applies numbered diffs in order.
3. View messages from the helper update the **view** store (planned), which controls the camera, highlights and annotations.
4. The canvas draws the topology store. Once the view store exists, it decides where the canvas looks.

So everything on the canvas comes from the real cluster, and the helper can only point at it. Replay will use the same stores and rendering code, with the saved event log as its source.

## Routes

`web` has no API routes. It's a pure client of `api`, through the same reverse proxy. The deployed app runs on `hetzner` and is public at our own domain, over HTTPS with a real certificate. Only listed people can sign in ([ADR 0007](https://github.com/kubernetes-learning-platform/docs/blob/main/adr/0007-public-app-with-provider-sign-in.md)).

| Route | Screen |
|---|---|
| `/login` | Sign in with GitHub or Google, or with a name in local development |
| `/` | Scenario list with your progress, blank cluster start, resume the active session |
| `/session/[id]` | The lab: topology canvas, terminal, scenario panel, helper chat, config inspector |
| `/session/[id]/replay` | Planned: the same lab, fed from the event log instead of the socket |

### Screens so far

- **Signing in.** `/login` asks `GET /api/auth/methods` which ways this server offers. GitHub and Google are links to `/api/auth/login/<provider>?next=…`, which load in full, because api sends the browser on to the provider. api brings it back to `next`, or to `/login?error=not_allowed` or `?error=failed`, and the page says what happened above the buttons. In local development the page takes a name instead, which is the account, so the same name signs back into the same sessions; api trims it and refuses an empty one or one over 40 characters, and the form shows api's message. Without the sign-in cookie, `proxy.ts` sends you to `/login?next=<path>` before any page renders, and signing in brings you back there. With a cookie, the page still asks `GET /api/auth/me`, and a 401 sends you to the same place. `next` must lead to a page on this site.
- **When something fails.** Data that doesn't load shows api's message with **Try again**. A page that crashes shows an error screen with **Try again** and **Back to home**, and a lab panel that crashes leaves the rest of the lab running.
- **Header.** On sign-in and home: the kubelab wordmark, which links home, and, once signed in, your name and **Sign out**. The lab has a toolbar of its own.
- **Home** (`/`). With no active session, it offers **Start a blank cluster**, which opens `/session/[id]`. With an active session (queued, starting, live or reconnecting), it shows its status and how long it has run, with **Resume** and **End session**, which asks first. If another tab started a session in the meantime, starting gets 409 from `api`, and home shows that session with Resume instead. The scenario list comes with the scenarios.
- **The lab** (`/session/[id]`). See [Lab page](#lab-page).

The signed-in account is a query in `state/account/queries.ts`, filled only in the browser. Any call that gets 401 marks the account signed out, which sends the page to `/login`.

## UI principles

1. **The learner drives.** The terminal and the editable inspector are yours by default, and read-only with a **Stop** button only while the helper is acting (`HelperState{acting}`). Everything except the chat works with no LLM.
2. **The canvas draws only real cluster state.** Nodes, pods, services and ingresses come from `TopologySnapshot` / `TopologyDiff`, which the harness builds from Kubernetes watches. Never from what the helper says.
3. **The helper only moves the camera.** Its `ViewIntent` messages (`focus`, `highlight`, `annotate`, `show_config`) change where you look, not what exists.

Replay will run the same reducers. Only the message source differs.

**When the helper asks a question.** `AgentQuestion` shows a question card with the options the helper wrote and a free-text box. It sends `AgentAnswer`, and a normal chat message counts as the answer too. Your terminal stays usable while it waits.

**While a session is queued.** `SessionStatus{queued, queue_position}` shows your place in the queue, and it moves up as others start or leave. `queue_position` is the number of sessions ahead, so 0 shows as 1st. **Leave the queue** ends the session and goes back home.

**While a session starts.** `SessionStatus{starting, starting_step}` shows the boot steps, each one done, now or next: creating the 3 nodes, the control plane, workers w1 and w2 joining, and the scenario setup when there is one. Waiting for and connecting to the sandbox count as creating the nodes.

**When the sandbox link drops.** The link between `api` and `envmgr` drops when `envmgr` restarts. If `api` sends `SessionStatus{reconnecting}`, show a banner and keep the canvas on its last state. The next `TopologySnapshot` replaces it once the link is back.

## Modules

| Module | Role |
|---|---|
| `lib/socket/` | WebSocket client: protobuf-es encode/decode, reconnect with backoff, `reopen` for a fresh snapshot |
| `lib/api/` | REST client: `callApi(method, path, ResponseSchema)` returns the reply as a contracts message, or api's `Error`; `request` does the same for queries, and throws the error |
| `lib/layout/` | `elkLayout`: elkjs in a worker of its own |
| `state/` | TanStack queries for what api answers: the account and the sessions, with one query client. Zustand stores for the live session: `topologyReducer` and `topologyStore` (apply snapshots and diffs by revision), `sessionStore` (status, last `seq`). Planned: `viewReducer` (intents → camera), scenario, chat and helper state |
| `components/` | `TopologyCanvas` (React Flow + elkjs: node lanes, pod and resource cards, edges), and the small parts pages share: header, notices, buttons, status. Planned: `ScenarioPanel` (goal, checks, hints, Next, reset, Start over), `ChatPanel`, `QuestionCard`, `ConfigInspector` (Monaco), `Timeline`, `QueuedScreen` |

### REST client

`lib/api/callApi.ts` is the only way to call `api`'s REST endpoints. It calls same-origin `/api`, so the sign-in cookie goes along, and reads and writes proto3 JSON with protobuf-es as the contracts types. It doesn't throw: every call returns `{ ok: true, value }` or `{ ok: false, status, error }`, where `error` is api's `Error` body. When there is no body, such as when the proxy answers because api is down, `error` is made from the status, and status 0 means api couldn't be reached or took longer than 10 seconds. Fields from a newer api are ignored. Only aborting through the signal rejects.

```ts
const me = await callApi("GET", "/auth/me", UserSchema, { signal });
const user = await callApi("POST", "/auth/login", UserSchema, {
  body: body(LoginRequestSchema, { displayName }),
});
const out = await callApi("POST", "/auth/logout", null); // null: no reply body
```

Screens don't call it themselves. They read a query with `useSuspenseQuery`, inside a `DataBoundary` that shows the loading and error states, and change things with `useMutation`. Both use `request`, which throws what `callApi` returns as a failure. So the same data is loaded once for a whole page, a slow old reply never replaces a newer one, and a page refreshes when you come back to its tab.

### Topology state

`state/topology/topologyReducer.ts` is the pure function the canvas, and later replay, draws from. `applyTopology(topology, message)` takes a `TopologySnapshot` or a `TopologyDiff`, the `ServerMessage` bodies that `isTopologyMessage` picks out, and returns the next state: `revision`, `entities` and `edges` by ID, and `needsResync`.

- A snapshot replaces the whole graph and clears `needsResync`, even at an older revision, as after a sandbox restart.
- A diff applies when its `fromRevision` is the current revision. One whose `toRevision` isn't newer is stale and changes nothing.
- Any other diff, or a diff before the first snapshot, is a gap. `needsResync` turns on, the graph stays as it was, and diffs are ignored until the next snapshot. The lab page then opens a new socket, which starts with one.
- It never changes the state it's given, and keeps the parts a message didn't touch.

`state/topology/topologyStore.ts` holds the result in Zustand, with `apply(message)` and `reset()`. `selectors.ts` next to it has two selectors, `entitiesOfKind(topology, kind)` and `edgesOfEntity(topology, id)`, also as the hooks `useEntitiesOfKind` and `useEdgesOfEntity` in `hooks/`. An entity's edges are the ones from it and to it; an edge to a missing target is listed only under its source. A selector returns the same array until that kind's or that entity's items change, so a component re-renders only when its part of the graph does.

### Session socket

`lib/socket/sessionSocket.ts` opens `/ws/sessions/{id}` on the page's own origin: `openSessionSocket(id, events)` returns `send`, `retryNow`, `reopen` and `close`. Frames are binary: it decodes each one as a `ServerMessage` with protobuf-es and skips one it can't read, and `send` encodes a `ClientMessage`. When the socket closes with any other code than 1000 (ended), 1003, 1008 (not your session) or 1009, it opens a new one after a wait that starts at about half a second and doubles up to 15 seconds, with jitter, so a restarted api doesn't get every browser back at once. After a network change a browser can keep a dead socket open for minutes without saying so. So the socket is also replaced when nothing arrives for 25 seconds, not even api's heartbeat, which comes every 10; when the browser goes offline; and at once when it's back online. `retryNow` skips the wait, `reopen` swaps the open socket for a new one at once, and `close` stops for good.

`state/session/sessionStore.ts` keeps what the socket said: the session's `SessionStatus`, the last `seq` it applied, and the connection (`connecting`, `open`, `retrying` with its attempt and when the link was lost, or `stopped` with the close code). `receive(message)` ignores a message whose `seq` isn't above the last one, because a new socket replays the latest snapshot and everything after it, and passes `TopologySnapshot` and `TopologyDiff` to the topology store. Messages with `seq` 0 are for one socket only, such as the first status, and always apply.

### Lab page

`/session/[id]` loads the session once with `GET /api/sessions/{id}`. If it's still active, `useLabSocket` opens the socket, and from then on everything comes from it; nothing polls.

- **After a reconnect** the new socket replays the latest snapshot and everything after it, and the page skips what it already has by `seq`. When the topology reducer finds a gap, the page forgets its last `seq` and reopens the socket, so the next snapshot replaces the graph; until then the canvas keeps its last state.
- **The toolbar** has the way back, the session's name, its status and, while it's live, the running time. Queued shows the place in the queue (*position 3*), starting shows the step (*step 2 of 3*), and reconnecting shows the attempt.
- **The middle** shows one screen per state. Queued shows the place in the queue with **Leave the queue**; starting shows the boot steps; ended, failed, or a session that didn't open each show a message. While the session is live it shows the [topology canvas](#topology-canvas), with the terminal under it.
- **The terminal** is xterm.js in a panel under the canvas, the session's one shell on the workstation, shared by every tab. It fits the panel and sends its size as `TerminalResize`; the first one after the session goes live opens the shell, so the page sends it again whenever the session is live and its socket open once more. Keystrokes go out as `TerminalInput`, and every `TerminalOutput` is written once, by `seq`, including the history api replays after a reload. While reconnecting it keeps its output, shows **Paused** and takes no input.
- **The terminal's size** is the learner's to change. The handle on its top edge resizes it from 120 to 640 px, with the mouse, the arrow keys, Home and End, and a double-click brings back 264 px; the canvas always keeps at least 160 px. **Maximize** hides the canvas and gives the terminal the lab's height, and restoring it brings the canvas back where it was. The buttons in its header, or Ctrl or Cmd with `=`, `-` and `0` while the focus is in the terminal, change its text from 10 to 24 px without zooming the page. The browser remembers the height, the maximized state and the text size. The limits stand in until the design has them (docs#9).
- **Reconnecting**, whether the page's own socket dropped or api reports `SessionStatus{reconnecting}`, keeps the last state, dimmed, with a notice over it: *Connection lost. Reconnecting… Showing the cluster as of 14:02:11*. When the page's own socket dropped, the notice has **Retry now**.
- **If the socket stops for good** while the session is still active, such as when api refuses a frame, the page says it lost its connection and asks you to reload. 1008 means the session isn't yours, so the page goes to `/login`.
- **If the sign-in ended meanwhile,** api refuses the new socket with 401, which a browser can't tell from a dropped connection. So on every retry the page also asks `GET /api/auth/me`, and a 401 there sends it to `/login`.
- **Leaving the page** closes the socket with 1000 and empties both stores.

### Topology canvas

`components/topology/TopologyCanvas.tsx` draws the topology store with React Flow, and elkjs lays it out. It follows the cluster live: every diff shows up as it arrives, and a second tab on the same session draws the same picture.

- **Nodes are lanes.** Each node is a lane with its name, role and status at the top, its internal IP and pod count at the bottom, and a card for each pod running on it. A node that's down gets a red border and a red tint.
- **Everything else is a card** with its kind and a detail above the name: *Deployment · 2 of 3 ready*, *ReplicaSet · 3 desired*, *Service · 2 endpoints*, *Ingress · path /*. An edge to something that doesn't exist ends at a dashed card with the missing name.
- **Status.** Every lane and card has a status shape and words from its health: a dot when it's fine, a half circle while it's progressing, a triangle for a warning, a cross for an error, a ring when it's unknown, and a minus while it's terminating. A pod that can't pull its image gets the pull shape. Pending pods have a dashed outline, failing ones a red outline and red status words, and terminating ones a dotted outline with their name struck through.
- **Edges.** Traffic (`ROUTES_TO`, `SELECTS`) is a solid line and ownership (`OWNS`) a dashed one, both with arrowheads. `RUNS_ON` isn't a line: the pod sits in its node's lane. Lines into a pod on a node run down the lane's left side for traffic and its right side for ownership, so they never cross another lane. Each `SELECTS` line has a mark just above the lane: a dot when the endpoint is ready, a cross when it isn't. An edge to a missing target has a cross and no arrowhead.
- **Layout.** elkjs stacks the graph in rows from the top: ingresses and routes, Services, nodes, ReplicaSets and other controllers, then Deployments and CronJobs. It runs again only when the graph's shape changes, so a diff that only changes a status, a phase or a count redraws the cards in place. A pod that has no node yet waits in a row above the lanes on the right, outside the layout, so pods coming and going don't move the lanes. Everything is sorted by name first, so the same graph always gets the same layout.
- **Reconnecting** dims the diagram under the notice until the socket is back.
- **System pods.** What k3s itself runs, everything in `kube-system`, is left out before the layout, with its edges, so the diagram shows the learner's own resources and no gaps. The **System pods** switch in the corner shows it, and the browser remembers the choice. It only shows when there is something to hide, so never on the fake. The store keeps every resource, so switching needs no new snapshot.
- **Moving around.** The diagram fits the window with a 32 px margin, at most at 100%. It fits again when the window changes size, when the cluster grows past the edges, and when the system pods are shown or hidden, until you pan or zoom yourself; from then on it stays where you put it. You can zoom from 25% to 150%. Nothing on it can be dragged or selected yet.
- **With the keyboard,** Tab moves from card to card, and a screen reader reads each one's kind, name and state. It also hears which nodes, pods or other resources need attention when that changes.
- **If elkjs fails**, the canvas says so instead of loading forever: *The diagram couldn’t be drawn* when there's nothing to show yet, or, over the last diagram, *The diagram couldn’t be updated, so it may be out of date*. Both ask you to reload, and the error goes to the console.

## Design

Every screen follows the [Kubernetes lab interface](https://claude.ai/artifact/LTqCYa9CfJUoBPra1nRER5) design. [DESIGN.md](https://github.com/kubernetes-learning-platform/docs/blob/main/DESIGN.md) in the docs repo describes it: the colors, type, spacing, status shapes and wording, and what each screen shows. `src/theme/constants.ts` has the same values in code, and `src/theme/theme.ts` turns them into the MUI theme, so components use the theme and never a color of their own. The kubelab wordmark, favicons and app icons are the brand's own files, in `public/` as they are.

## Layout

```
web/
├── src/
│   ├── app/                 # one folder per page, with everything only that page uses
│   │   ├── layout.tsx       # MUI and query providers, the theme, the font
│   │   ├── error.tsx, global-error.tsx, not-found.tsx
│   │   ├── (site)/          # the pages with the header
│   │   │   ├── login/
│   │   │   └── (signed-in)/(home)/
│   │   └── (lab)/session/[id]/   # the lab, with its terminal panel; planned: replay/
│   ├── components/          # what more than one page uses
│   │   ├── account/         # RequireSignIn, the account menu
│   │   ├── button/          # WaitingButton: the label becomes a spinner
│   │   ├── data/            # DataBoundary: loading and failed data
│   │   ├── error/           # the error screen, PanelBoundary
│   │   ├── header/          # TopBar, AppHeader
│   │   ├── icon/
│   │   ├── notice/          # messages, with a status shape
│   │   ├── page/            # SiteFrame, CenteredPage, WidePage, Loading
│   │   ├── providers/       # the query provider
│   │   ├── status/          # status shapes, session status, running time
│   │   ├── topology/        # the canvas: node lanes, pod and resource cards, edges, elkjs layout
│   │   ├── chat/            # planned: chat panel, question card
│   │   ├── inspector/       # planned: Monaco
│   │   ├── timeline/        # planned
│   │   └── scenario/        # planned: scenario panel
│   ├── lib/                 # account/, api/ (REST client), layout/ (elkjs), session/ (phases, endSession), socket/, constants.ts
│   ├── proxy.ts             # the first sign-in check
│   ├── state/               # account/, query/, session/, terminal/ (its output and its view), topology/; planned: the scenario store, view reducer
│   ├── theme/               # design tokens (constants.ts) and the MUI theme
│   └── biome.json           # this repo's own lint rules
├── lint/                    # Biome plugins for those rules
├── tests/                   # Vitest: unit, browser and lint tests
├── public/                  # kubelab brand files: the wordmark, favicons and app icons
├── next.config.ts           # standalone output, Cache Components, Partial Prefetching, React Compiler, no agent rules
├── .npmrc                   # the @kubernetes-learning-platform scope from GitHub Packages
├── compose.yaml             # local dev only: includes platform's dev Compose (Postgres, RabbitMQ, Caddy)
├── Dockerfile               # Next.js standalone server on node:24-alpine, port 3000
└── .github/workflows/       # ci.yml, pr.yml, images.yml, contracts-bump.yml, lint-sync.yml
```

### Where code goes

Each page has its own folder in `app/`, and pages never import each other. Code that a second page needs moves to `components/`, `state/` or `lib/`. In every folder, types go in `types.ts`, fixed values in `constants.ts`, pure functions in `utils.ts`, and each component in a file of its own. Each hook gets a `use<Name>.ts` file in a `hooks/` folder next to the code that uses it, and a `hooks/` folder holds nothing else. Biome checks this, so `npm run lint` and CI fail when a file breaks it. [AGENTS.md](AGENTS.md#structure) has the details, and its [React and Next.js standards](AGENTS.md#react-and-nextjs-standards) say how to write what goes in them.

## Packages

`@kubernetes-learning-platform/contracts` comes from GitHub Packages, which needs a token even to read a public package. `.npmrc` sends the `@kubernetes-learning-platform` scope there and reads the token from `GITHUB_PACKAGES_TOKEN`; everything else comes from the npm registry. Once, give the GitHub CLI the `read:packages` scope, then export the token before `npm ci`:

```bash
gh auth refresh --hostname github.com --scopes read:packages
```

```bash
export GITHUB_PACKAGES_TOKEN="$(gh auth token)"
```

A classic personal access token with `read:packages` works too. CI passes its own `GITHUB_TOKEN`, and the image build takes the token as a build secret:

```bash
docker build --secret id=github-packages-token,env=GITHUB_PACKAGES_TOKEN --tag web .
```

The version is pinned exactly in `package.json`, without `^` or `~`, so the update bot can bump it.

## Local development

Set `GITHUB_PACKAGES_TOKEN` first (see [Packages](#packages)), then run `npm ci`.

- **The app:** `npm run dev` serves it on `http://localhost:3000`. Open it through Caddy on `http://localhost:8080`, so `/api` and `/ws` reach api on the same origin.
- **Caddy, Postgres and RabbitMQ:** `docker compose up -d --wait` in this repo starts them, and `docker compose down` stops them. `compose.yaml` includes `platform`'s dev Compose, so clone `platform` next to this repo. It's the same stack `api` starts.
- **The sandbox:** you don't need a real one. Run api with the **fake sandbox**, which drives the socket with a scripted cluster, so you can build the canvas, scenario panel, chat and terminal before any real sandbox exists.
- **Checks:** `npm run lint`, `npm run build`, `npm run typecheck` and `npm test` run the same checks as CI. The `docker build` command under [Packages](#packages) builds the image.
- **Styling:** MUI, no Tailwind. `@mui/material-nextjs`'s `AppRouterCacheProvider` and a `ThemeProvider` sit in the root layout, so the styles arrive with the server's HTML. The theme is in `src/theme/` and has one dark look, whatever the system setting.
- **Font:** the system font on a Mac and Inter elsewhere, which `next/font` downloads at build time and serves from the app.

**Ships:** the `web` container image (multi-arch) → GHCR. It runs in the stack on `hetzner`. Each merge to `main` publishes `ghcr.io/kubernetes-learning-platform/web:<commit SHA>` for linux/amd64 and linux/arm64 (`.github/workflows/images.yml`), never `latest`, and then has `infra` deploy it to `hetzner`. The image is public (Filip, 2026-12-18), so a host pulls it without logging in. Use HTTPS-only browser APIs (clipboard, `crypto.randomUUID`) freely: the app is always served over HTTPS.

## Further reading

- [ARCHITECTURE §4 Services](https://github.com/kubernetes-learning-platform/docs/blob/main/ARCHITECTURE.md#4-services-and-their-entry-points) (web modules)
- [FEATURES](https://github.com/kubernetes-learning-platform/docs/blob/main/FEATURES.md): what each screen should do, and why

## License

[MIT](LICENSE)
