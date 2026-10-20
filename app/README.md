# App Workspace Guide

This document explains the architecture and directory layout of the app workspace.

## Purpose

The app workspace contains the React application for composing, editing, arranging, and exporting songs.

## Directory Overview

- `src/features`: Feature modules (piano roll, arrange, transport, etc.)
- `src/components`: Shared React components
- `src/entities`: Shared app-side entities
- `src/services`: App-wide service instances (`services.ts`), their startup (`initServices.ts`) and reactions, and platform and browser service integrations
- `src/hooks`: Shared hooks, including the bridges between React and core state
- `src/helpers`: Shared helper functions
- `src/player`: App-level playback orchestration
- `src/theme`: Theme and style tokens

## State Management Policy

Signal follows a strict app/core state boundary:

- The app layer uses Jotai for UI-driven state composition.
- The core domain engine keeps its internal state implementation private.
- App synchronization with core is done through `useSyncExternalStore`-compatible adapters.

This policy keeps React integration predictable and prevents framework-specific leakage.

## Reading and Writing Core State

App-wide services (`songStore`, `player`, MIDI devices, synths) are module singletons created in `src/services/services.ts`. Classes still take their dependencies through constructors; `services.ts` is the only place that wires them. `initServices()` starts them when the app launches.

Core objects (`Song`, `Track`) are mutable. React Compiler assumes that values read during render do not change, so components must not read core objects during render. Use these hooks instead:

| Need | Hook | Notes |
| --- | --- | --- |
| A song value for rendering | `useSongSelector((song) => song.name)` | Re-renders only when the selected value changes (`Object.is`). The selector cannot return `Song` or `Track` (`NotCoreObject`); return values or IDs such as `song.trackIds`. |
| A track value for rendering | `useTrackSelector(trackId, (track) => track.channel)` | Returns `undefined` while the track does not exist. |
| Read or write the song in a handler | `useSongCallback((song, name: string) => { song.name = name })` | Receives the current song at call time. |
| Read or write a track in a handler | `useTrackCallback(trackId, (track, ...args) => ...)` | Returns `undefined` without calling the callback if the track does not exist. |
| Playback position or state for rendering | `usePlayerPosition()`, `useIsPlaying()`, `usePlayerLoop()` | |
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

- `scripts/check-callback-captures.mjs` reports callbacks that capture variables from the enclosing component or hook.
- Biome's `noRestrictedImports` allows importing `src/services/services` only from hooks, actions, services, feature `context`, and tests, and allows `src/hooks/internal` (hooks that return core instances) only from the editor hooks, `useSyncTrackQuery`, and `useEventView`.

## Feature Conventions

Each feature in `src/features` should:

- Own feature UI, hooks, and feature-specific entities.
- Depend on stable package interfaces.
- Avoid direct imports of core internal state implementation details.

## React Compiler

React Compiler is enabled in opt-out mode (`compilationMode: "infer"`, configured in `reactCompiler.mts`).
Every component and hook under `src` is compiled, and so are the React packages bundled from their source (`@signal-app/ui`, `dialog-hooks`, `@signal-app/firebaseui-web-react`, `@signal-app/community`; listed in `sourceDirs`). Do not add `useMemo`, `useCallback`, or `React.memo` for new code, except for list items as noted below.
Add the `"use no memo"` directive to a component or hook that the compiler cannot handle or that breaks the Rules of React:

```tsx
export const useHistory = () => {
  "use no memo"
  // ...
}
```

- If a component or hook cannot be compiled, `pnpm lint` fails (`scripts/check-react-compiler.mts`) and Vite prints a `[react-compiler]` warning. Fix it or add `"use no memo"`.
- The compiler only recognizes functions named like components (`Notes`) or hooks (`useNotes`) that contain JSX or hook calls. Add the `"use memo"` directive to compile other functions, such as `_Notes` or a hook that calls no other hook.
- A component written as an arrow function with an expression body (`() => <div />`) cannot have a directive. Use a block body to opt it out.
- Hooks that return an object with getters (e.g. `useHistory`) are not supported (`Handle get functions in ObjectExpression`) and are opted out. Prefer splitting each getter into its own hook.
- Assigning to a property of a value returned from a hook is rejected (`This value cannot be modified`). Import the module singleton from `src/services/services` instead, and assign in a handler or effect.
- Components wrapped in MobX `observer(...)` (in `@signal-app/community`) are not compiled, because the compiler skips anonymous functions. Keep MobX store reads inside such components; a compiled component reads mutable store values only once per input change.
- Tagged templates with interpolations inside a component (e.g. emotion's `` css`color: ${theme.textColor};` ``) are not supported yet, and neither are `try` with a `finally` clause or an arrow function as a default parameter value (hoist it to a module-level constant). Move such code out of the component, restructure it, or opt the component out.
- An `eslint-disable` comment for a `react-hooks` rule inside a component makes the compiler skip it (`CompileError` with category `Suppression`). This project lints with Biome, so such comments have no effect; remove them instead of keeping them.
- The compiler treats property reads as side-effect free and removes unused ones. Do not rely on bare reads such as `void el.offsetWidth` to force a reflow inside compiled code; call a method such as `el.getBoundingClientRect()` instead.
- Keep `React.memo` on components rendered as list items (e.g. `NoteHitArea`, `TrackListItem`). The compiler caches the array built by `items.map(...)` as a whole, so when one item changes, every element is recreated and every item re-renders. `key` only keeps each item mounted; it does not skip rendering. `React.memo` skips the items whose props are unchanged, which requires unchanged items to keep their object identity.
- The compiler caches the result of a function call made during render, and recomputes it only when its inputs (the function and its arguments) change. Calls that read mutable external state through a stable reference, such as `editor.getItemsByIds(ids)` on an editor from context, can return stale values. Subscribe to that state through a hook instead, or leave the component uncompiled.

## Related Documents

- `../README.md`
- `../packages/core/README.md`
- `./src/features/*/README.md`
