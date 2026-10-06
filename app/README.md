# App Workspace Guide

This document explains the architecture and directory layout of the app workspace.

## Purpose

The app workspace contains the React application for composing, editing, arranging, and exporting songs.

## Directory Overview

- `src/features`: Feature modules (piano roll, arrange, transport, etc.)
- `src/components`: Shared React components
- `src/stores`: App integration stores and service adapters
- `src/entities`: Shared app-side entities
- `src/services`: Platform and browser service integrations
- `src/helpers`: Shared helper functions
- `src/player`: App-level playback orchestration
- `src/theme`: Theme and style tokens

## State Management Policy

Signal follows a strict app/core state boundary:

- The app layer uses Jotai for UI-driven state composition.
- The core domain engine keeps its internal state implementation private.
- App synchronization with core is done through `useSyncExternalStore`-compatible adapters.

This policy keeps React integration predictable and prevents framework-specific leakage.

## Feature Conventions

Each feature in `src/features` should:

- Own feature UI, hooks, and feature-specific entities.
- Depend on stable package interfaces.
- Avoid direct imports of core internal state implementation details.

## React Compiler

React Compiler is enabled in opt-in mode (`compilationMode: "annotation"`, configured in `reactCompiler.mts`).
Only components and hooks that contain the `"use memo"` directive are compiled:

```tsx
export const Notes: FC<NotesProps> = ({ zIndex }) => {
  "use memo"
  // ...
}
```

- Opt in per component after confirming it follows the Rules of React.
- If an opted-in component cannot be compiled, a `[react-compiler]` warning is printed by Vite and the component stays uncompiled.
- Use `"use no memo"` to temporarily exclude a component while debugging.
- Tagged templates with interpolations inside a component (e.g. emotion's `` css`color: ${theme.textColor};` ``) are not supported yet, and neither are `try` with a `finally` clause or an arrow function as a default parameter value (hoist it to a module-level constant). Move such code out of the component or restructure it before opting in.
- An `eslint-disable` comment for a `react-hooks` rule inside a component makes the compiler skip it (`CompileError` with category `Suppression`). This project lints with Biome, so such comments have no effect; remove them instead of keeping them.
- The compiler treats property reads as side-effect free and removes unused ones. Do not rely on bare reads such as `void el.offsetWidth` to force a reflow inside compiled code; call a method such as `el.getBoundingClientRect()` instead.
- The compiler caches the result of a function call made during render, and recomputes it only when its inputs (the function and its arguments) change. Calls that read mutable external state through a stable reference, such as `editor.getItemsByIds(ids)` on an editor from context, can return stale values. Subscribe to that state through a hook instead, or leave the component uncompiled.

## Related Documents

- `../README.md`
- `../packages/core/README.md`
- `./src/features/*/README.md`
