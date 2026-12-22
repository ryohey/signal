# Connect a MIDI keyboard over Bluetooth

## What it does

Connects a MIDI keyboard over Bluetooth, so that its keys can be heard and recorded.

## Ways in

- Press Settings, then MIDI, then the Bluetooth button next to Inputs, and pick the keyboard: `connect`

## Rules

- [observed] The keyboard is not listed before it is connected. Once picked, it is listed and already enabled, and its keys are played to the enabled outputs. `connect`
- [observed] While its check box is off, its keys are not played. `uncheck`
- [observed] Needs a decision: after the check box is turned off and on again, one press of a key is played twice. `uncheck`
- [observed] With only a Bluetooth keyboard enabled, keys can be recorded with the R key. `record`
- [observed] Needs a decision: with only a Bluetooth keyboard enabled, the transport bar has no record button. `record`
- [observed] After the page is reloaded, the keyboard is connected and enabled again without pressing anything, and its keys are played. `after-reload`

## Pitfalls

- The window in which the browser lets the user pick the keyboard is not part of the page. In a replay the keyboard is picked at once.
- After a reload, a replay stands for a browser that remembers the permission for the keyboard.
