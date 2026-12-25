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

## Feature Conventions

Each feature in `src/features` should:

- Own feature UI, hooks, and feature-specific entities.
- Depend on stable package interfaces.
- Avoid direct imports of core internal state implementation details.

## Text and Page Translation

The page translation of browsers replaces text nodes with elements of its own. When React then removes or updates a text node that it holds, it throws and the whole app goes blank, or the text stops updating. React holds a text node only when the text has siblings, or is returned by a component without an element around it. So:

- Give a text that can change or disappear an element of its own: `<span>{name}</span> <Icon />`. `<Localized>` already does this.
- Join the parts of a text into one string: `` {`${percent}%`} `` instead of `{percent}%`.
- An `<option>` can only hold text. Use the string from `useLocalization()` there, not `<Localized>`.

## React Compiler

React Compiler is enabled in opt-out mode (`compilationMode: "infer"`, configured in `reactCompiler.mts`).
Every component and hook under `src` is compiled, and so are the React packages bundled from their source (`@signal-app/ui`, `dialog-hooks`; listed in `sourceDirs`). Do not add `useMemo`, `useCallback`, or `React.memo` for new code, except for list items as noted below.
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
- Tagged templates with interpolations inside a component (e.g. emotion's `` css`color: ${theme.textColor};` ``) are not supported yet, and neither are `try` with a `finally` clause or an arrow function as a default parameter value (hoist it to a module-level constant). Move such code out of the component, restructure it, or opt the component out.
- An `eslint-disable` comment for a `react-hooks` rule inside a component makes the compiler skip it (`CompileError` with category `Suppression`). This project lints with Biome, so such comments have no effect; remove them instead of keeping them.
- The compiler treats property reads as side-effect free and removes unused ones. Do not rely on bare reads such as `void el.offsetWidth` to force a reflow inside compiled code; call a method such as `el.getBoundingClientRect()` instead.
- Keep `React.memo` on components rendered as list items (e.g. `NoteHitArea`, `TrackListItem`). The compiler caches the array built by `items.map(...)` as a whole, so when one item changes, every element is recreated and every item re-renders. `key` only keeps each item mounted; it does not skip rendering. `React.memo` skips the items whose props are unchanged, which requires unchanged items to keep their object identity.
- The compiler caches the result of a function call made during render, and recomputes it only when its inputs (the function and its arguments) change. Calls that read mutable external state through a stable reference, such as `editor.getItemsByIds(ids)` on an editor from context, can return stale values. Subscribe to that state through a hook instead, or leave the component uncompiled.

## Related Documents

- `../README.md`
- `../packages/core/README.md`
- `./src/features/*/README.md`
