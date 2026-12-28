# Signal Architecture

Architecture map of the Signal monorepo.

## 1. Monorepo Structure

Turbo monorepo:

- `app`: React editor app.
- `packages`: Shared packages for app and runtime.
- `feature-map`: What the app can do, in words, operation logs, and fast tests.
- `electron`: Desktop shell.

The static website lives in a separate repository, and so does everything that is deployed to Firebase ([signal-backend](https://github.com/ryohey/signal-backend)).

## 2. Runtime Topology

```mermaid
flowchart LR
  UI[app React UI\nfeatures/*] --> APPSTATE[Jotai feature/app state]
  APPSTATE --> BRIDGE[useSyncExternalStore bridges]
  BRIDGE --> CORE[@signal-app/core\ndomain engine]
  CORE --> PLAYER[@signal-app/player\nscheduling/rendering]
  PLAYER --> AUDIO[Web Audio / Synth outputs]
  UI --> API["@signal-app/api client (npm)"]
  API --> FB[Firebase Auth/Firestore/Functions]
  UI --> ELEC[Electron API optional]
```

## 3. State Boundary

- `app` composes UI and feature state with Jotai.
- `@signal-app/core` keeps its state implementation private.
- `app` reads core state through `useSyncExternalStore`-compatible subscriptions.
- Components read core values through selector hooks (`useSongSelector`, `useTrackSelector`) and touch `Song`/`Track` only in handlers (`useSongCallback`, `useTrackCallback`) or through editor facades. See §5.5.
- App-wide services (song store, player, MIDI, synths) are module singletons in `app/src/services/services.ts`.

Core internals can change without breaking features.

## 4. Packages and Features

Each `packages/*` and `app/src/features/*` directory has its own README.

## 5. Cross-Cutting Patterns

- Domain logic hides behind `Track` methods and per-domain editor packages (§5.2, §5.3).
- Timeline and editor state lives in feature-scoped providers.
- Dialogs use promise-based `dialog-hooks`.
- Cloud and storage access goes through repositories.
- Web and Electron differences stay behind helpers and services.

### 5.1 Rendering

Editors are performance-critical. Leaf components read high-churn data through focused hooks; parents pass only structural props.

- Mount `<Notes zIndex={2} />`. `Notes` reads its data with `useNotes()`.
- Do not pass `notes` or `selectedNoteIds` down through props. Each prop layer widens re-render scope.
- Hooks return memoized derived data. Visual and interaction layers subscribe separately.

Example: [Notes.tsx](app/src/features/piano-roll/components/canvas/Notes.tsx), [useNotes.tsx](app/src/features/piano-roll/hooks/useNotes.tsx).

### 5.2 Domain Layering

Stateful entities own data. Curried functions hold logic. The entity binds the functions into methods.

- `Track` and `Song` keep data private and expose named methods and subscriptions.
- Logic is `(args) => (context) => result`. Queries read the context; mutations change it. Large operations compose small ones.
- `Track` binds its internal `TrackEventsQuery`/`TrackEventsMutator` functions with private `bindQuery`/`bindMutation` into methods such as `getEvents`, `addEvent`, and `setPan`. Each mutation runs in a transaction: one change, one notification.
- The functions and the event store are not exported. Code that must work with any event storage depends on `TrackEventStore`.
- Rules that need no stored state, such as event selectors and note transforms, are pure functions.
- Editor packages repeat this shape: an editor object owns the `Track` or `Song`, curried functions take it (or a small context interface), and `createXEditor` binds them.

Why: data flow stays explicit, storage can change behind methods, and small contexts are easy to test. This replaces the MobX design, which leaked mutable state into `app`.

Example: [Track.ts](packages/core/src/entities/track/Track.ts), [createPianoRollEditor.ts](packages/pianoroll-editor/src/createPianoRollEditor.ts).

### 5.3 Editor Packages

Each `*-editor` package's `createXEditor` returns a plain-method object. That object is the only path from `app` to a domain's storage.

- `app` never sees the concrete editor class or its query/mutation functions.
- Editors without batch logic, such as event-list and velocity, are plain classes that delegate to `Track`.
- `app` subscribes through the editor (`observeItems`, or `onItemsChanged` for event-list). The piano roll reads windowed notes through app hooks that subscribe to the track, and edits through its editor.
- Implementation can change freely behind the methods.

Most queries scan the full event list on every call. This is fine at current event counts. If a query becomes slow, replace it inside its editor package, for example with an index updated on mutation. `app` does not change.

### 5.4 Design Principles

- **Explicit over implicit.** Show where values change and who is notified at the call site, not in hidden dependency tracking.
- **Scoped over global.** Give code only the data it uses. Code for one track gets the track, not the song.
- **Proportional over speculative.** Add structure only for a current need.
- **Separate what changes for different reasons.** Keep UI state (scroll, tool, dialogs) apart from domain state (notes, tempo, automation).

These are judgment calls. When a change seems to need more structure or scope, check that the problem really needs it.

### 5.5 Core State in React

App-wide services (`songStore`, `player`, MIDI devices, synths) are module singletons created in `app/src/services/services.ts`. Classes still take their dependencies through constructors; `services.ts` is the only place that wires them. `initServices()` starts them when the app launches.

Core objects (`Song`, `Track`) are mutable. React Compiler assumes that values read during render do not change, so components must not read core objects during render. Use these hooks instead:

| Need | Hook | Notes |
| --- | --- | --- |
| A song value for rendering | `useSongSelector((song) => song.name)` | Re-renders only when the selected value changes (`Object.is`). The selector cannot return `Song` or `Track` (`NotCoreObject`); return values or IDs such as `song.trackIds`. |
| A track value for rendering | `useTrackSelector(trackId, (track) => track.channel)` | Returns `undefined` while the track does not exist. |
| Read or write the song in a handler | `useSongCallback((song, name: string) => { song.name = name })` | Receives the current song at call time. |
| Read or write a track in a handler | `useTrackCallback(trackId, (track, ...args) => ...)` | Returns `undefined` without calling the callback if the track does not exist. |
| Playback position or state for rendering | `usePlayerPosition()`, `useIsPlaying()`, `usePlayerLoop()` | |
| The playhead, or anything else that moves in every frame | `useHeardTickEffect()` | `usePlayerPosition()` is up to 100 ms ahead of the sound and changes every 50 ms. Do not put the heard tick in React state. |
| Player operations, or the position in a handler | `usePlayer()` | `getPosition()` and `getIsPlaying()` read at call time without subscribing. |
| An editor facade | `useSongEditor`, `useTrackEditor`, `useConductorTrackEditor` | The factory receives the core instance as an argument. Use `useDisposableTrackEditor` for a facade with `dispose`. |

Callbacks passed to `useSongCallback`, `useTrackCallback`, and the editor hooks must depend only on their arguments. Compose other values (`pushHistory`, atoms) outside the callback:

```ts
export function useAddTrack() {
  const { pushHistory } = useHistory()
  const addNewTrack = useSongCallback((song) => song.addNewTrack())

  return () => {
    pushHistory()
    addNewTrack()
  }
}
```

These rules are enforced by lint:

- `app/scripts/check-callback-captures.mjs` reports callbacks that capture variables from the enclosing component or hook.
- Biome's `noRestrictedImports` allows importing `app/src/services/services` only from hooks, actions, services, feature `context`, and tests, and allows `app/src/hooks/internal` (hooks that return core instances) only from the editor hooks, `useSyncTrackQuery`, and `useEventView`.

### 5.6 Phone Layout

`useIsCompact` is true in a browser window of the size of a phone, and never in the desktop app. Then `RootView` shows `CompactBar` and `CompactFooter` (`app/src/components/Compact`) instead of the navigation and the transport panel.

- The editors stay the same components. They leave out toolbars, split panes and scroll bars, and put their tools into the bars with `CompactTools`, a portal, so that the tools keep the scopes of the editor.
- A finger has more tools than the mouse (hand, resize). They are in `compactTool`, next to the saved `mouseMode` of larger screens. Read the tool in use with `usePianoRollTool` or `useTempoTool`.
- What needs a right click or a key elsewhere is in `SelectionBar`, which is there with the selection tool, or in the menu through `CompactMenuPortal` if it needs no selection.

## 6. Platform Dependencies

- Web: Web Audio / AudioWorklet, Web MIDI, IndexedDB, File System Access (optional).
- Desktop: Electron preload APIs for files and SoundFont scanning.
- Cloud: Firebase Auth, Firestore, Functions.

The web app supports the browsers in `browserslist` of the root `package.json`. The oldest Chrome is 115, because spessasynth does not start in older ones. APIs that one of them does not have fail the build:

- JavaScript: the `lib` in `tsconfig.base.json` and `app/tsconfig.json` has only what all of them support, so `Set.prototype.union` is a type error. Do not add `ESNext` there.
- Web APIs: `pnpm lint:browsers` runs eslint-plugin-compat, which is part of `pnpm build:app`. It knows globals and what is on `navigator`, but not methods of other objects, HTML attributes or CSS. Look those up.
- Syntax: Vite compiles for the same list.

When the list changes, change `lib` with it.

Behavior varies with browser capability and permissions. Some flows need Firebase auth and matching indexes and rules. Export and playback speed depend on CPU and audio support.
