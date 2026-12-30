# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Follow the shared [release note instructions](AGENTS.md) when preparing a PR.

## Development Commands

### Core Commands

- `pnpm dev` - Start development tasks via Turbo (`turbo run dev --parallel`)
- `pnpm build` - Build app artifacts for distribution (`pnpm build:app`)
- `pnpm test` - Run tests across all packages using turbo
- `pnpm lint` - Run lint tasks via Turbo
- `pnpm format` - Run format tasks via Turbo
- `pnpm check` - Run check tasks via Turbo
- `pnpm replay` - Replay the operation logs of `feature-map/` against builds of the app (see `feature-map/README.md`)
- `pnpm typecheck` - Run TypeScript type-check across all packages and app via Turbo

### App-specific Commands

- `pnpm --dir app dev` - Start dev server for the main app
- `pnpm --dir app build` - Build the main React application
- `pnpm --dir app test` - Run tests for the app
- `pnpm --dir app lint` - Run Biome linting for the app
- `pnpm --dir app format` - Format app code with Biome
- `pnpm --dir app check` - Run Biome checks for the app
- `pnpm --dir app typecheck` - Run TypeScript type-check for app

### Electron Commands

- `pnpm dev:electron` - Start Electron development (builds and watches `packages/player`, the app dev server, and electron)
- `pnpm build:electron` - Build the Electron application
- `pnpm make:electron` - Package Electron app for distribution
- `pnpm make:darwin` - Package for macOS
- `pnpm make:win` - Package for Windows

### Dependencies

- Package manager is pnpm (workspace defined in `pnpm-workspace.yaml`; `electron/` stays on npm)
- External library versions are pinned in the `catalog:` section of `pnpm-workspace.yaml`; reference them as `"catalog:"` in `package.json`
- Internal packages are referenced as `"workspace:*"`
- pnpm does not hoist, so every package must declare what it imports (including `@types/*`)

### Backend

- Firestore rules, indexes, and Cloud Functions live in [signal-backend](https://github.com/ryohey/signal-backend), the only repository that deploys to Firebase
- The pages with published songs (`/home`, `/songs`, `/users`, `/profile`, `/reports`, `/embed`) live in [signal-community](https://github.com/ryohey/signal-community). `vercel.json` forwards to them in production; `pnpm dev` redirects to their dev server on port 5173
- The app reaches the backend only through `app/src/services/cloud.ts`, which uses the npm package `@signal-app/api` from `client/` in signal-backend. Do not import Firebase here
- `pnpm run firebase` - Start the Firebase emulators from a clone of signal-backend next to this repository
- `FIREBASE_USE_PRODUCTION=true`, in the shell or `.env`, makes `pnpm dev` and `pnpm dev:electron` use the production backend, with real accounts and songs, instead of the emulators

### Docker

- `docker compose up` - Run the entire application in Docker

## Architecture Overview

Signal is a web-based music sequencer built with React and TypeScript, with cross-platform Electron support. The project uses a monorepo structure managed by Turbo.

### Core Components

**Main Application (`/app`)**

- React application using Jotai for app/feature-side state
- WebGL-based rendering for performance-critical UI components (piano roll, arrange view)
- Web Audio API integration for MIDI playback and audio synthesis
- Feature-oriented architecture with hooks/scopes and reactive bridges to core

**Core Domain (`/packages/core`):**

- Core keeps its internal state implementation private
- App synchronization is done via `useSyncExternalStore`-compatible subscriptions
- In components, read core values with `useSongSelector`/`useTrackSelector` and mutate in handlers with `useSongCallback`/`useTrackCallback` (see `ARCHITECTURE.md` §5.5)

Representative core modules:

- `SongStore` - Current song lifecycle and change notifications
- `Track` - Event storage with named read/write methods (`getEvents`, `addEvent`, `updateEvents`, `transaction`, ...); its internal query/mutate functions are private
- `Song` - Track list with song-level methods such as `addNewTrack`, `duplicateTrack`, and `moveTrack`
- Per-domain Editor facade packages (e.g. `@signal-app/tempo-editor`'s `createTempoEditor`) build on `Track` and expose plain query/mutation/observe methods for app-side use
- MIDI/device services and repositories

**Key Views:**

- Piano Roll Editor - MIDI note editing with WebGL-accelerated rendering
- Arrange View - Multi-track timeline view
- Tempo Graph - Tempo automation editing
- Vertical View - Read-only view of notes falling on a keyboard
- Control Pane - Parameter automation (velocity, pan, etc.)

**Packages (`/packages`)**

- `@signal-app/player` - Audio playback engine with SoundFont synthesis
- `@signal-app/pianoroll-editor` - Editor facade for piano roll note editing
- `@signal-app/arrange-editor` - Editor facade for multi-track arrange editing
- `@signal-app/control-editor` - Editor facade for pitchBend/controller automation lanes
- `@signal-app/velocity-editor` - Editor facade for the note velocity lane
- `@signal-app/lyrics-editor` - Editor facade for the lyrics lane
- `@signal-app/tempo-editor` - Editor facade for tempo automation
- `@signal-app/ruler-editor` - Editor facade for the timeline ruler's time signatures
- `@signal-app/event-list-editor` - Editor facade for the event list panel
- `@signal-app/observable` - Framework-independent observable primitives
- `@signal-app/geometry` - Point/size/rect geometry primitives
- `@signal-app/feature-replay` - Replays operation logs against versions of the app and compares the results
- `dialog-hooks` - React hooks for modal dialogs
- `@signal-app/ui` - Shared design-system-like UI components

**Feature Map (`/feature-map`)**

- What the app can do: an index, one description per feature, operation logs, and fast tests
- Consult the feature's `feature.md` before changing its behavior. Only people mark behavior as `[confirmed]`

**Hosting (`/hosting`)**

- The Cloudflare Worker for the editor on signalmidi.app. New files and pages need a route in `hosting/wrangler.jsonc`. Until Vercel is gone, change `vercel.json` too

**Electron Application (`/electron`)**

- Cross-platform desktop wrapper
- File system access for local MIDI files
- Native OS integration (menus, file associations)

Note: The static website project has been moved to a separate repository and is not part of this workspace.

### Data Architecture

**Song Structure:**

- `Song` - Top-level container with tracks, tempo, time signatures
- `Track` - Individual instrument track with MIDI events
- `TrackEvent` - MIDI events (notes, control changes, program changes)

**Audio Pipeline:**

- App-wide services (Web Audio context, player, MIDI I/O) are module singletons in `app/src/services/services.ts`, started by `initServices`
- SoundFont-based synthesis via `SoundFontSynth`
- Real-time MIDI input/output through `MIDIInput`/`MIDIDeviceOutput`
- Audio rendering for export via `renderAudio`

### Technology Stack

- **Frontend:** React 19, TypeScript, Jotai, Emotion CSS-in-JS
- **Core State Engine:** Internal reactive domain engine (encapsulated within `@signal-app/core`)
- **Audio:** Web Audio API, SoundFont synthesis, WebMIDI API
- **Graphics:** WebGL for performance-critical rendering
- **Build/Quality:** Vite, Turbo (monorepo), Biome
- **Desktop:** Electron with Forge
- **Cloud:** `@signal-app/api` (auth, song storage), Cloudflare Workers (`hosting/README.md`), with Vercel as a fallback for now

### File Organization

- Component co-location pattern: related files grouped by feature
- Shared utilities in `/helpers` and `/services`
- App-side domain entities in `/entities` (scales, tick transforms); shared geometry lives in `@signal-app/geometry`
- WebGL shaders and rendering code in `/gl` and component-specific shader directories

### Rendering and Performance Policy

This codebase is highly performance-sensitive. Minimize React re-renders and avoid broad prop drilling for high-churn editor data.

Preferred pattern:

- Leaf components fetch required data via focused hooks.
- Parent components pass only structural/static props when possible.
- Use memoized derived data and targeted subscriptions.

Example pattern:

- Prefer `<Notes zIndex={2} />` where `Notes` internally uses `useNotes()`
- Avoid `<Notes notes={...} selectedNoteIds={...} zIndex={2} />` when it causes wider invalidation and render fan-out

Relevant files:

- `app/src/features/piano-roll/components/canvas/Notes.tsx`
- `app/src/features/piano-roll/hooks/useNotes.tsx`

The application emphasizes real-time performance for audio and UI, using WebGL acceleration for intensive graphics operations and optimized audio scheduling for glitch-free playback.

## Documentation Map

- `ARCHITECTURE.md` - Current architecture overview and global policies
- `app/README.md` - App workspace structure and state boundary policy
- `app/src/features/*/README.md` - Feature-level architecture details
- `feature-map/README.md` - Feature map and how to check versions against it
- `packages/*/README.md` - Package-specific design and API notes
