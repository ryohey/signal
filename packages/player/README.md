# @signal-app/player

## Purpose

Provides MIDI event scheduling and playback components for Signal.

## Responsibilities

- Schedule MIDI events with stable timing.
- Manage playback lifecycle and loop behavior.
- Drive sound output through synthesizer adapters.

## Representative Classes and APIs

- `Player`
  - Core playback controller with `play`, `stop`, `reset`, `position`, loop controls, and channel-wide panic helpers (`allSoundsOff`).
  - `stopAt(tick)` stops and stays at the tick. Unlike setting `position`, it does not notify `onSeek`.
  - Emits subscribe-style observables (`onPositionChanged`, `onIsPlayingChanged`, `onLoopChanged`) through reactive adapters.
  - Takes the timer that drives playback (`StartTimer`), by default `setInterval`. The app passes one that runs in a worker, because browsers slow down the timers of a hidden page.
- `EventScheduler<E>`
  - Look-ahead scheduler converting tick windows to timestamped events.
  - Supports loop boundary stitching and loop-end cleanup event injection.
- `PlaybackTimeline` / `getTickAtTime(timeline, time)`
  - `Player.timeline` records which part of the song is heard when. Loops, seeks and tempo changes are already resolved into segments.
  - `getTickAtTime` is a pure function that returns the audible tick at a time of `performance.now()`. `Player.position` is the end of the look-ahead window instead.
  - It is only for display. `EventScheduler` and `Player` write it and never read it to control playback.
- `SoundFontSynth`
  - `SynthOutput` implementation backed by `WorkletSynthesizer`.
  - Handles channel events plus SysEx buffering and dispatch.
  - `setSystemParameters` stores spessasynth global system parameters and applies them once the synth exists.
  - `loadInstrument(key, data)` adds the SoundFont file of a single instrument, which an `sf1Instrument` event then selects for a channel. A program change goes back to the loaded SoundFont.
- `InstrumentPreviewer`
  - Plays a few notes with the SoundFont file of a single instrument, on a synth of its own.
- `renderAudio(...)`
  - Offline rendering pipeline using `OfflineAudioContext` and SpessaSynth worklet.
  - Reports progress and supports cancellation.
  - Accepts optional `systemParameters` and `instruments` to render with the same settings and single instruments as playback.
- `SoundFont`
  - Loads/parses SF2/SF3 data and exposes drum-kit preset/sample metadata.

## Core Concepts

- EventScheduler: Reads and schedules chronological events.
- Player: Controls playback state and emits events to synth backends.

## Boundary Rules

- Keep transport and playback concerns isolated from app UI.
- Expose typed APIs suitable for both app and tooling use.

## Architecture Notes

- Uses event-source abstraction (`IEventSource`) so timeline/event retrieval is provided by consumers.
- Uses `SynthOutput` abstraction so output backend can vary (realtime synth, offline render target, etc.).
- Relies on millisecond tick conversion and throttled position sync to balance precision and UI update cost.

- Single instruments play on a second synth, which exists only once one is loaded. Adding a file to a synth resets it, and bank select is not reliable after a GM reset. `InstrumentRouter` sends the notes of a channel to one of the two synths and all other events to both. Both `SoundFontSynth` and `renderAudio` use it.

## Libraries and External Factors

- Dependencies: `spessasynth_core`, `spessasynth_lib`.
- Peer dependencies: `midifile-ts`, `lodash`.
- Requires Web Audio APIs (AudioContext/OfflineAudioContext + AudioWorklet); autoplay policies and browser support can affect startup timing.
