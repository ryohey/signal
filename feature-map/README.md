# Feature Map

What signal can do, written down in four layers, from the most stable to the least. When a version is rebuilt, the upper layers stay and the lower ones need repair.

| Layer | Content | Where | Changes when |
| --- | --- | --- | --- |
| 1 | Index of features | this README | a feature is added or removed |
| 2 | Description of a feature | `<ID>/feature.md` | someone decides to change the behavior |
| 3 | Operation logs, and scripts for the desktop app | `<ID>/<name>.jsonl`, `<ID>/<name>.desktop.ts` | the steps to do something change |
| 4 | Fast tests | `<ID>/*.test.ts` | the internals change |

## Index

An ID is also the path of the folder. Once given, an ID never changes.

| ID | Feature | Where in the app |
| --- | --- | --- |
| [`piano-roll/draw-note`](piano-roll/draw-note/feature.md) | Draw a note | Piano roll |
| [`piano-roll/move-note`](piano-roll/move-note/feature.md) | Move a note | Piano roll |
| [`piano-roll/resize-note`](piano-roll/resize-note/feature.md) | Change the length of a note | Piano roll |
| [`piano-roll/delete-note`](piano-roll/delete-note/feature.md) | Delete notes | Piano roll |
| [`piano-roll/select-notes`](piano-roll/select-notes/feature.md) | Select notes | Piano roll |
| [`piano-roll/copy-and-paste-notes`](piano-roll/copy-and-paste-notes/feature.md) | Cut, copy and paste notes | Piano roll |
| [`piano-roll/duplicate-notes`](piano-roll/duplicate-notes/feature.md) | Duplicate notes | Piano roll |
| [`piano-roll/transpose-notes`](piano-roll/transpose-notes/feature.md) | Transpose notes | Piano roll |
| [`piano-roll/quantize-notes`](piano-roll/quantize-notes/feature.md) | Quantize notes | Piano roll |
| [`piano-roll/humanize-notes`](piano-roll/humanize-notes/feature.md) | Humanize notes | Piano roll |
| [`piano-roll/set-note-velocity`](piano-roll/set-note-velocity/feature.md) | Change the velocity of selected notes in a dialog | Piano roll |
| [`piano-roll/preview-pitch`](piano-roll/preview-pitch/feature.md) | Hear a pitch with the piano keys | Piano roll |
| [`piano-roll/show-scale`](piano-roll/show-scale/feature.md) | Show the notes of a scale | Piano roll |
| [`piano-roll/change-instrument`](piano-roll/change-instrument/feature.md) | Change the instrument of a track | Piano roll |
| [`piano-roll/insert-instrument-change`](piano-roll/insert-instrument-change/feature.md) | Change the instrument in the middle of a song | Piano roll |
| [`piano-roll/change-volume-and-pan`](piano-roll/change-volume-and-pan/feature.md) | Change the volume and pan of a track | Piano roll |
| [`piano-roll/note-colors`](piano-roll/note-colors/feature.md) | Tell notes apart by their color | Piano roll |
| [`piano-roll/snap-to-grid`](piano-roll/snap-to-grid/feature.md) | Choose the grid that notes snap to | Piano roll |
| [`piano-roll/scroll-and-zoom`](piano-roll/scroll-and-zoom/feature.md) | Scroll and zoom the piano roll | Piano roll |
| [`control-pane/switch-lane`](control-pane/switch-lane/feature.md) | Choose which controller to edit | Control pane below the piano roll |
| [`control-pane/edit-velocity`](control-pane/edit-velocity/feature.md) | Draw the velocity of notes | Control pane below the piano roll |
| [`control-pane/draw-events`](control-pane/draw-events/feature.md) | Draw controller events with the pencil | Control pane below the piano roll |
| [`control-pane/draw-lines-and-curves`](control-pane/draw-lines-and-curves/feature.md) | Draw lines and curves of controller events | Control pane below the piano roll |
| [`control-pane/move-events`](control-pane/move-events/feature.md) | Select and move controller events | Control pane below the piano roll |
| [`control-pane/copy-and-paste-events`](control-pane/copy-and-paste-events/feature.md) | Cut, copy, paste and duplicate controller events | Control pane below the piano roll |
| [`control-pane/delete-events`](control-pane/delete-events/feature.md) | Delete controller events | Control pane below the piano roll |
| [`control-pane/set-event-value`](control-pane/set-event-value/feature.md) | Set the value of controller events with a number | Control pane below the piano roll |
| [`tracks/select-track`](tracks/select-track/feature.md) | Choose the track to edit | Track list |
| [`tracks/add-track`](tracks/add-track/feature.md) | Add a track | Track list |
| [`tracks/delete-track`](tracks/delete-track/feature.md) | Delete a track | Track list |
| [`tracks/rename-track`](tracks/rename-track/feature.md) | Rename a track | Track list |
| [`tracks/change-channel`](tracks/change-channel/feature.md) | Change the MIDI channel of a track | Track list |
| [`tracks/change-color`](tracks/change-color/feature.md) | Change the color of a track | Track list |
| [`tracks/reorder-tracks`](tracks/reorder-tracks/feature.md) | Change the order of tracks | Track list |
| [`tracks/solo-and-mute`](tracks/solo-and-mute/feature.md) | Solo and mute tracks | Track list |
| [`tracks/ghost-tracks`](tracks/ghost-tracks/feature.md) | Show the notes of other tracks | Track list |
| [`event-list/edit-event`](event-list/edit-event/feature.md) | Edit an event as numbers | Event list |
| [`event-list/add-event`](event-list/add-event/feature.md) | Add an event to the list | Event list |
| [`event-list/copy-and-paste-event`](event-list/copy-and-paste-event/feature.md) | Cut, copy and paste events in the list | Event list |
| [`event-list/delete-event`](event-list/delete-event/feature.md) | Delete events from the list | Event list |
| [`arrange/select-range`](arrange/select-range/feature.md) | Select a range of the song | Arrange view |
| [`arrange/move-selection`](arrange/move-selection/feature.md) | Move a selection | Arrange view |
| [`arrange/copy-and-paste-selection`](arrange/copy-and-paste-selection/feature.md) | Cut, copy and paste a selection | Arrange view |
| [`arrange/duplicate-selection`](arrange/duplicate-selection/feature.md) | Duplicate a selection | Arrange view |
| [`arrange/delete-selection`](arrange/delete-selection/feature.md) | Delete a selection | Arrange view |
| [`arrange/transpose-selection`](arrange/transpose-selection/feature.md) | Transpose a selection | Arrange view |
| [`arrange/quantize-selection`](arrange/quantize-selection/feature.md) | Quantize a selection | Arrange view |
| [`arrange/humanize-selection`](arrange/humanize-selection/feature.md) | Humanize a selection | Arrange view |
| [`arrange/set-selection-velocity`](arrange/set-selection-velocity/feature.md) | Change the velocity of a selection | Arrange view |
| [`arrange/manage-tracks`](arrange/manage-tracks/feature.md) | Add, duplicate and delete tracks from the arrange view | Arrange view |
| [`arrange/open-track`](arrange/open-track/feature.md) | Open a track in the piano roll | Arrange view |
| [`arrange/note-colors`](arrange/note-colors/feature.md) | Tell tracks and selections apart by their color | Arrange view |
| [`arrange/scroll-and-zoom`](arrange/scroll-and-zoom/feature.md) | Scroll and zoom the arrange view | Arrange view |
| [`tempo/change-tempo`](tempo/change-tempo/feature.md) | Change the tempo | Tempo screen, transport bar |
| [`tempo/move-points`](tempo/move-points/feature.md) | Select and move tempo points | Tempo screen |
| [`tempo/copy-and-paste-points`](tempo/copy-and-paste-points/feature.md) | Cut, copy, paste and duplicate tempo points | Tempo screen |
| [`tempo/delete-points`](tempo/delete-points/feature.md) | Delete tempo points | Tempo screen |
| [`tempo/scroll-and-zoom`](tempo/scroll-and-zoom/feature.md) | Scroll and zoom the tempo screen | Tempo screen |
| [`playback/play-and-pause`](playback/play-and-pause/feature.md) | Play and pause | Transport bar |
| [`playback/stop`](playback/stop/feature.md) | Stop | Transport bar |
| [`playback/skip-bars`](playback/skip-bars/feature.md) | Skip forward and back by a bar | Transport bar |
| [`playback/move-position`](playback/move-position/feature.md) | Move the playback position | Ruler |
| [`playback/loop`](playback/loop/feature.md) | Repeat a part of the song | Ruler, transport bar |
| [`playback/metronome`](playback/metronome/feature.md) | Turn the metronome on and off | Transport bar |
| [`playback/auto-scroll`](playback/auto-scroll/feature.md) | Follow the playback position | Toolbar |
| [`playback/record`](playback/record/feature.md) | Record from a MIDI keyboard | Transport bar |
| [`playback/vertical-view`](playback/vertical-view/feature.md) | Watch the notes fall on a keyboard | Vertical view |
| [`song/edit-time-signature`](song/edit-time-signature/feature.md) | Add, change, move and remove time signatures | Ruler |
| [`song/insert-and-delete-time`](song/insert-and-delete-time/feature.md) | Insert and delete time | Ruler |
| [`song/undo-and-redo`](song/undo-and-redo/feature.md) | Undo and redo | Edit menu |
| [`file/new-song`](file/new-song/feature.md) | Start a new song | File menu |
| [`file/open-song`](file/open-song/feature.md) | Open a MIDI file | File menu, drag and drop |
| [`file/save-song`](file/save-song/feature.md) | Save the song | File menu |
| [`file/download-song`](file/download-song/feature.md) | Download the song as a MIDI file | File menu |
| [`file/export-audio`](file/export-audio/feature.md) | Export the song as WAV or MP3 | File menu |
| [`file/restore-song`](file/restore-song/feature.md) | Restore unsaved work after a crash | When the app starts |
| [`cloud/sign-in`](cloud/sign-in/feature.md) | Sign in and out | Tab at the top right |
| [`cloud/save-song`](cloud/save-song/feature.md) | Save, rename and copy a song in the cloud | File menu while signed in |
| [`cloud/open-song`](cloud/open-song/feature.md) | Open a song from the cloud | File menu while signed in |
| [`cloud/open-from-address`](cloud/open-from-address/feature.md) | Open a cloud song from its address | Address bar |
| [`cloud/delete-song`](cloud/delete-song/feature.md) | Delete a song from the cloud | Dialog of cloud files |
| [`cloud/import-and-export`](cloud/import-and-export/feature.md) | Import and export MIDI files while signed in | File menu while signed in |
| [`cloud/publish-song`](cloud/publish-song/feature.md) | Publish a song | File menu while signed in |
| [`cloud/delete-account`](cloud/delete-account/feature.md) | See the profile and delete the account | User menu |
| [`settings/change-language`](settings/change-language/feature.md) | Change the language | Settings dialog |
| [`settings/change-theme`](settings/change-theme/feature.md) | Change the theme | Settings dialog |
| [`settings/show-note-labels`](settings/show-note-labels/feature.md) | Show note names on notes | Settings dialog |
| [`settings/choose-midi-devices`](settings/choose-midi-devices/feature.md) | Choose MIDI inputs and outputs | Settings dialog |
| [`settings/choose-soundfont`](settings/choose-soundfont/feature.md) | Add and choose SoundFonts | Settings dialog |
| [`settings/connect-bluetooth-keyboard`](settings/connect-bluetooth-keyboard/feature.md) | Connect a MIDI keyboard over Bluetooth | Settings dialog |
| [`settings/change-effects`](settings/change-effects/feature.md) | Change effects and synthesizer settings | Settings dialog |
| [`desktop/files`](desktop/files/feature.md) | Open and save files in the desktop app | Menu bar of the desktop app |
| [`desktop/edit-menu`](desktop/edit-menu/feature.md) | Edit from the menu bar | Menu bar of the desktop app |
| [`desktop/cloud`](desktop/cloud/feature.md) | Sign in and use cloud files in the desktop app | Menu bar of the desktop app |
| [`desktop/soundfont-folders`](desktop/soundfont-folders/feature.md) | Use the SoundFonts of a folder | Settings dialog of the desktop app |
| [`desktop/open-from-computer`](desktop/open-from-computer/feature.md) | Open the desktop app with a MIDI file | Finder, Explorer |
| [`desktop/window`](desktop/window/feature.md) | Close and quit the desktop app | Window of the desktop app |
| [`app/switch-screen`](app/switch-screen/feature.md) | Switch between the screens | Every screen |
| [`app/open-help`](app/open-help/feature.md) | Look up the keyboard shortcuts | Every screen |
| [`app/without-webgl2`](app/without-webgl2/feature.md) | Work without WebGL 2 | Every screen |

### Not covered

These features cannot be replayed yet, so they have no ID.

| Feature | Why |
| --- | --- |
| Opening a MIDI file of another site from an address (`/edit?open=…`) | Needs the cloud functions and the network |
| The dialogs of the operating system for opening and saving files | The scripts for the desktop app stand in for them |
| The pages with published songs, and the profile | They are in [signal-community](https://github.com/ryohey/signal-community) |
| Updates of the desktop app | The stores install them |
| What is heard during playback | Replays only read what is sent to MIDI outputs, and exported files |

## Usage

```sh
pnpm install
pnpm --dir packages/feature-replay exec playwright install chromium   # first time only
git fetch origin
pnpm replay build main                # the baseline
pnpm replay build store               # what is in the stores as 0.4.0
pnpm replay build work --ref HEAD     # the version to compare, here the last commit
pnpm replay check                     # replay every log on both and compare
pnpm replay status                    # write the result to status.md
```

Add other versions with `pnpm replay build <name> --ref <branch or tag>`. The fast tests run without a browser: `pnpm --dir feature-map test`.

### Desktop app

Logs only replay the page inside of the desktop app. Scripts named `<name>.desktop.ts` start the real app and choose the items of its menu bar, press keys through the operating system, and read the files it writes.

```sh
pnpm build:electron
SKIP_SIGNING=true npm run package --prefix electron
pnpm replay desktop                   # or some features: pnpm replay desktop desktop/window
```

They use the keyboard, so leave the computer alone for the minutes they take. On macOS the terminal needs the permission for Accessibility. The songs and settings of an installed signal are not touched. The workflow "Desktop app" runs them on macOS and Windows every night, and by hand, but not for pull requests.

### Cloud

Logs with an `account` step need the Firebase emulators for authentication, Firestore and functions on their usual ports. Start them in another terminal with `pnpm run firebase`, which needs a clone of [signal-backend](https://github.com/ryohey/signal-backend) next to this repository. Without them, `check` skips these logs and says so. The builds stay the same: the replay sends what they ask Firebase to the emulators.

See [vocabulary.md](vocabulary.md) for how to write logs, and [packages/feature-replay](../packages/feature-replay/README.md) for how they are replayed.

### Random operations

```sh
pnpm replay fuzz --minutes 10 --target work --seed 1
pnpm replay fuzz control-pane --target work --minutes 5   # start only from these logs
```

Goes on from the end of the logs with random operations, in the baseline and the target side by side, until they show something different. It leaves out the steps that are not needed and writes what remains to `.replay/fuzz/<target>/`, as a log and, when only the pictures differ, with both pictures. Another seed gives other operations. What was found before is not reported again, so delete the findings of a bug once it is fixed.

A finding is not always a bug: `KNOWN_DIFFERENCES` and `isPlaybackScroll` in `packages/feature-replay/src/fuzz.ts` list what changed on purpose. When you change the fuzzer, let it compare the baseline with a copy of itself first (`cp -r .replay/targets/main .replay/targets/main-again`). It should find nothing.

Turn what turns out to be a bug into a log of the feature, so that `check` finds it from then on.

## Conventions

- Everything in this folder is written in English.
- Every rule in a description is marked `[observed]` or `[confirmed]`. `[observed]` is what an AI saw the baseline do. `[confirmed]` is what a person has accepted as correct. Only people may write `[confirmed]`.
- Every entry under "Ways in" has at least one log or script. If there is none yet, write `[unrecorded: reason]`.
- Logs contain no screen coordinates and no CSS selectors.
- Differences between versions that are fine go into `differences.md` in the folder of the feature, with the reason.

`pnpm replay lint` checks the conventions that a program can judge.
