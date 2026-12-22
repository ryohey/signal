# Vocabulary of Operation Logs

A log holds one JSON object per line. `do` performs an operation and `see` checks the result. Nothing outside this page is accepted. If a word is missing, do not work around it with a similar one. Report it as missing vocabulary.

Places in the song are given as ticks (480 per quarter note, 1920 per bar of 4/4), `pitch` (60 is middle C, shown as C4), track names, and BPM.

## Operations

| Step | Meaning |
| --- | --- |
| `{"do":"open","song":"one-track"}` | Open a song from [songs](songs). Always the first line |
| `{"do":"screen","name":"arrange"}` | Switch the screen: `pianoRoll`, `arrange`, `tempo` |
| `{"do":"tool","name":"selection"}` | Switch the tool: `pencil`, `selection`. Piano roll and tempo screen only |
| `{"do":"click","on":…,"at":…}` | Click a [place](#places) or a [button](#buttons-and-fields) |
| `{"do":"drag","on":…,"from":…,"to":…}` | Drag |
| `{"do":"wheel","on":…,"at":…,"direction":"up"}` | Turn the mouse wheel: `up`, `down`, `left`, `right`. `"notches":3` turns it further |
| `{"do":"key","keys":"Mod+Shift+Z"}` | Press keys. Letters are capital (`R`). `Mod` is Ctrl or ⌘. Others are `ArrowUp`, `Delete`, `Backspace`, `Escape`, `Enter`, `Space`, `,`, `?` |
| `{"do":"input","on":…,"value":95}` | Put a value into a field, a list of choices, or a slider |
| `{"do":"wait","seconds":2}` | Let time pass, for example while playing. It takes no real time |
| `{"do":"midiKey","pitch":64,"seconds":0.5}` | Hold a key of the connected MIDI keyboard. `velocity` and `channel` are optional |
| `{"do":"chooseFile","song":"tempo-changes"}` | The file that the next file dialog returns |
| `{"do":"cancelFileDialog"}` | Cancel the next dialog for opening or saving a file |
| `{"do":"dropFile","song":"tempo-changes"}` | Drop a MIDI file on the window |
| `{"do":"answer","with":"cancel"}` | How to answer the next confirmation of the browser. It is OK otherwise |
| `{"do":"reload"}` | Reload the page |
| `{"do":"account","name":"Alice"}` | Who signs in at the next sign-in window. The window is closed without signing in otherwise. See [Cloud](#cloud) |
| `{"do":"visit","page":"/home"}` | Go to another page of the site: `/home` with the published songs, `/profile`, or `/edit`, which is the app itself |

- `click` and `drag` accept `"button":"right"` or `"middle"`. `click` accepts `"times":2` for a double click.
- `click`, `drag`, and `wheel` accept `"hold":["Shift"]` with `Shift`, `Mod`, and `Alt`. To press the key only after the mouse button is down, give `drag` a `"holdWhileMoving":["Shift"]`.
- `tool` presses the key 1 or 2, which only works after a click on the piano roll or the tempo graph. In the control pane, click `toolbar.pencil` or `toolbar.selection` instead.
- A click on `toolbar.volume` or `toolbar.pan` hits the handle of the slider.
- `input` leaves the field with a click next to it. To leave it with a key, add `"finish":"Enter"`, `"Escape"`, or `"Tab"`.
- A choice in a list is given by the text it shows, not by its internal value.
- After every step the replay saves the song to read it, so the app never has unsaved changes. If that matters, open the song with `"keepUnsaved":true`. Then the song is only saved by a `see` that starts with `song.`, which also gives a new song a file
- Playback goes on for about 0.1 seconds with every step.

## Places

These are drawn on a canvas and are given as positions in the song.

| `on` | Position | What it is |
| --- | --- | --- |
| `pianoRoll` | `{"tick":960,"pitch":60}` | An empty place in the piano roll |
| `pianoRoll.note` | `{"tick":960,"pitch":60,"part":"center"}` | The note that starts there. `part` is `left`, `center`, or `right` |
| `pianoRoll.instrument` | `{"tick":0}` | The label of the instrument change at that time |
| `pianoKeys` | `{"pitch":60}` | A key of the keyboard on the left |
| `ruler` | `{"tick":960}` | The ruler at the top of every screen |
| `ruler.timeSignature` | `{"tick":0}` | The time signature on the ruler |
| `velocity` | `{"tick":960,"value":80}` | A place in the velocity tab of the control pane |
| `velocity.note` | `{"tick":960,"value":80}` | The same, on the bar of the note that starts there |
| `control` | `{"tick":960,"value":80}` | A place in the graph of any other tab of the control pane. Pitch bend goes from 0 to 16383, with 8192 in the middle |
| `control.point` | `{"tick":960}` | The point at that time, in the tab that is open |
| `arrange` | `{"tick":120,"track":"piano"}` | The row of that track in the arrange view |
| `arrange.track` | `{"track":"piano"}` | The name of that track on the left of the arrange view |
| `tempo` | `{"tick":960,"bpm":90}` | A place in the tempo graph |
| `tempo.point` | `{"tick":1920}` | The tempo point at that time |

- With the selection tool, the edges of the first and the last selected note belong to the box around the selection.
- When dragging a note, `to` is where the grabbed part ends up. For `right`, give the tick at which the note should end.
- Tracks go by the name they had when the song was opened, even if they are renamed on the way. When tracks are added, removed, or reordered, use `#1` for the first track after the conductor track, `#2` for the next, and so on.
- The track list is open after opening a song.
- Places covered by something else or scrolled out of the screen cannot be used. A label with the instrument name covers the top left of the piano roll. Scroll with `wheel` first.
- `wheel` works on `pianoRoll`, `control`, `arrange`, `tempo`, `toolbar.quantizeValue`, and `control.curve`.
- `drag` also works on `trackList`, from `{"track":"piano"}` to `{"track":"bass"}`, and on `text`, from one name to another.

## Buttons and fields

| `on` | `at` | What it is |
| --- | --- | --- |
| `text` | `{"name":"File"}` | Anything that shows exactly this text: tabs, menus and their items, buttons, items of a list, check boxes. If it is there more than once, add `"index":2` |
| `field` | `{"name":"Channel"}` | The field with this label in the open dialog. Without `name`, the `index`-th field of the dialog |
| `eventList` | `{"row":1,"column":"Value"}` | A cell of the event list: `Tick`, `Event`, `Duration`, `Value`. Rows count from 1 and include all events of the track, not only notes |
| `cloudFile.menu` | `{"name":"My Song"}` | The button with three dots next to a song in the dialog of cloud files |
| `shareButton` | `{"service":"X"}` | A button for sharing: `X`, `Facebook`, `WhatsApp`, `VK`, `Weibo`, `Email` |
| `colorPicker` | `{"index":3}` | A color in the dialog for the track color |
| `trackList` | `{"track":"piano"}` | A track in the track list |
| `trackList.icon`, `.solo`, `.mute`, `.ghost`, `.channel` | `{"track":"piano"}` | Its instrument icon and its buttons |

The rest needs no `at`:

- `transport.` with `rewind`, `stop`, `play`, `record`, `fastForward`, `loop`, `metronome`, `tempo`, `position`. `record` is only there while a MIDI input is enabled, `loop` only after a loop has been set
- `toolbar.` with `trackList`, `trackName`, `eventList`, `instrument`, `volume`, `pan`, `pencil`, `selection`, `quantize`, `quantizeValue`, `autoScroll`
- `quantize.up` and `quantize.down` in the popup of `toolbar.quantizeValue`
- `control.` with `pencil`, `line`, `curve`, `curveMenu`, `settings`
- `scrollbar.horizontal.` and `scrollbar.vertical.` with `back`, `forward`, `zoomIn`, `zoomOut`, `resetZoom`
- `dialog.dropdown`, the arrow next to the OK button
- `community.` with `songPlay`, the large button on the page of a song, and `play`, `previous`, `next` of the player at the bottom. They are on the pages with published songs

`input` works on `transport.tempo`, `toolbar.volume`, `toolbar.pan`, `toolbar.trackName` (double click it first, and finish with Enter), `field`, and `eventList`.

## Checks

| Step | What it checks |
| --- | --- |
| `song.notes`, with `track` | All notes of a track. Velocities are included with `--velocity` |
| `song.controls`, with `track` | Everything but the notes of a track, such as instrument, volume, and pitch bend |
| `song.trackNames` | Track names. The first one is the conductor track, which holds the tempo |
| `song.tracks` | Name, channel, and color of every track |
| `song.tempo` | All tempo changes |
| `song.timeSignatures` | All time signatures |
| `value`, with `on` and `at` | What a button or a field shows: a text, a number, or for a toggle, tab, or check box whether it is on. Null if it is not on the screen |
| `screen` | The current screen |
| `view` | The part of the song that is on the screen |
| `loop` | Where the loop flags are on the ruler. Whether the loop is on is the value of `transport.loop` |
| `dialog` | The title of the open dialog, or null |
| `menu` | The items of the open menu that can be chosen |
| `visible`, with `text` | Whether this text is on the screen |
| `eventList` | The visible rows of the event list |
| `played.notes` | The notes that were sent to the MIDI output. `at` is in seconds from the first one, `seconds` is the length or null if it still sounds |
| `played.controls` | Everything else that was sent there |
| `messages` | Confirmations and warnings of the browser |
| `opened` | Addresses that were opened in a new window or as an email. IDs of users and songs are shown as `<id>` |
| `copied` | The text that was copied last, with IDs shown as `<id>` |
| `cloudFiles` | The names in the dialog of cloud files, from top to bottom |
| `files` | Files the app has written: `overwrite`, `saveAs`, `download` |

- Record checks with `pnpm replay see <case> song.notes --track piano`, `… see <case> visible --text "Transpose"`, or `… see <case> value '{"on":"trackList.solo","at":{"track":"bass"}}'`.
- `song.` checks look at the saved song. The song is also compared between versions after every step, even without a check.
- `played.`, `messages`, `opened`, and `files` list what happened since the last check of the same kind.
- `transport.position` shows bar, beat, and ticks: `0002:03:240`.
- Channels are the numbers the app shows, from 1. In the song files they start at 0.
- `within` allows for what a pixel cannot express, such as `{"bpm":0.6}` in the tempo graph.

## MIDI devices

A MIDI keyboard and a synthesizer are always connected but, as with real ones, not enabled. To hear what is played or to record:

```
{"do":"click","on":"text","at":{"name":"Settings"}}
{"do":"click","on":"text","at":{"name":"MIDI"}}
{"do":"click","on":"text","at":{"name":"Test Synthesizer"}}
{"do":"click","on":"text","at":{"name":"Test Keyboard"}}
{"do":"click","on":"text","at":{"name":"Close"}}
```

The sound of the app itself cannot be checked, because replays run without a SoundFont. The metronome is only heard there.

## Cloud

Signing in needs an `account` step. Whatever provider is chosen, the person with that name signs in, and the same name is the same person until the end of the log:

```
{"do":"open","song":"one-track"}
{"do":"account","name":"Alice"}
{"do":"click","on":"text","at":{"name":"Sign In"}}
{"do":"click","on":"text","at":{"name":"Sign in with Google"}}
```

- Every replay starts with an empty cloud that no other replay can see.
- In a log with `account` or `visit`, the song is only read by a `see` that starts with `song.`, as with `"keepUnsaved":true`. While somebody is signed in, that does not save the song. It opens the File menu, so no dialog may be open.
- An opened song counts as saved, and Save is off until something changes.
- `song.` checks and all places on a canvas only work on `/edit`.
- Dates and times are those of the real clock. Do not put them in a check.
- These logs need the [emulators](README.md#cloud).

## What cannot be expressed

- Things that are only visible as a picture, such as colors of notes, ghost notes, and the position of the playback cursor
- Anything that needs the network, a SoundFont, or the desktop app
