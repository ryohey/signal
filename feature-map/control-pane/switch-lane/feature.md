# Choose which controller to edit

## What it does

The control pane below the piano roll shows one graph at a time: velocity, pitch bend, or a controller. A row of tabs chooses which one, and a settings dialog chooses which tabs there are.

## Ways in

- Click a tab above the graph: `tabs`
- Add a tab: open the settings with the three dots, pick a name in the right list and press Add: `add-tab`
- Remove a tab: pick a name in the left list of the settings and press Remove: `remove-tab`
- Press Restore Defaults in the settings: `restore-defaults`
- Drag the names in the left list of the settings to change the order of the tabs [unrecorded: the names can be dragged in a replay, but no check reads the order of the tabs]

## Rules

- [observed] Drawing in the graph edits what the chosen tab stands for. Choosing a tab changes nothing in the song. `tabs`
- [observed] An added tab is still there after the page is reloaded. `add-tab`
- [observed] Needs a decision: the tab labelled Balance writes controller 9. In the MIDI standard, Balance is controller 8, which the list calls CC8. `add-tab`
- [observed] Needs a decision: removing the tab that is shown takes the tab away, but its graph stays open and can still be drawn in. `remove-tab`
- [observed] Restore Defaults brings removed tabs back and takes added tabs away. `restore-defaults`
- [observed] Needs a decision: undo after closing the settings takes back the last edit of the song and also the tab added since then. Redo brings the tab back. `undo-tab-list`

## Pitfalls

- A new tab goes to the end of the row.
- The pencil, line and curve buttons at the right of the tabs are not tabs. They choose how to draw.
