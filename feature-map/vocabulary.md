# Vocabulary of Operation Logs

A log holds one JSON object per line. `do` performs an operation and `see` checks the song. Nothing outside this page is accepted. If a word is missing, do not work around it with a similar one. Report it as missing vocabulary.

Places in the song are given as ticks (480 per quarter note), `pitch` (60 is middle C), track names, and BPM.

## Operations

| Step | Meaning |
| --- | --- |
| `{"do":"open","song":"one-track"}` | Open a song from [songs](songs). Always the first line |
| `{"do":"screen","name":"arrange"}` | Switch the screen: `pianoRoll`, `arrange`, `tempo` |
| `{"do":"tool","name":"selection"}` | Switch the tool: `pencil`, `selection`. Piano roll and tempo screen only |
| `{"do":"click","on":…,"at":…}` | Click |
| `{"do":"drag","on":…,"from":…,"to":…}` | Drag |
| `{"do":"wheel","on":"tempo","at":{"tick":2400,"bpm":100},"direction":"up"}` | Turn the mouse wheel by one notch |
| `{"do":"key","keys":"Mod+Shift+Z"}` | Press keys. `Mod` is Ctrl or ⌘. Arrow keys are `ArrowUp` and so on |
| `{"do":"input","on":"transport.tempo","value":95}` | Type into the BPM field of the transport bar |

`click` and `drag` accept `"hold":["Shift"]`. To press the key only after the mouse button is down, give `drag` a `"holdWhileMoving":["Shift"]`.

## Places

| `on` | Position | What it is |
| --- | --- | --- |
| `pianoRoll` | `{"tick":960,"pitch":60}` | An empty place in the piano roll |
| `pianoRoll.note` | `{"tick":960,"pitch":60,"part":"center"}` | The note that starts there. `part` is `left`, `center`, or `right` |
| `arrange` | `{"tick":120,"track":"piano"}` | The row of that track in the arrange view |
| `tempo` | `{"tick":960,"bpm":90}` | A place in the tempo graph |
| `tempo.point` | `{"tick":1920}` | The tempo point at that time |

- When dragging a note, `to` is where the grabbed part ends up. For `right`, give the tick at which the note should end.
- Tracks go by the name they had when the song was opened, even if they are renamed on the way.
- The piano roll always shows the first track of the song. There is no step to select another track yet.
- Places covered by something else cannot be used. A label with the instrument name covers the top left of the piano roll.
- Places off the screen cannot be used. There are no steps to scroll or zoom yet.

## Checks

Checks look at the content of the saved song, not at the picture on the screen.

| Step | What it checks |
| --- | --- |
| `{"see":"song.notes","track":"piano","is":[…]}` | All notes of a track |
| `{"see":"song.controls","track":"piano","is":[…]}` | Everything but the notes of a track, such as instrument and volume |
| `{"see":"song.trackNames","is":[…]}` | Track names. The first one is the conductor track, which holds the tempo |
| `{"see":"song.tempo","is":[…],"within":{"bpm":0.6}}` | All tempo changes. One pixel of the graph is about 0.5 BPM, so `within` allows for that |
