# Close, quit and reload the desktop app

## What it does

The desktop app has one window. It asks before unsaved changes are lost, and opens again where it was.

## Ways in

- Close the window with its button, or with Close in the menu bar: `close`
- Quit the app from the menu bar or the Dock: `quit`
- Choose Reload in the View menu: `reload`
- Start the app again: `size-and-position`
- On macOS, click the icon in the Dock after closing the window: `without-window`

## Rules

- [observed] With unsaved changes, closing the window and quitting ask first, with Close and Cancel. Cancel keeps the window and the song. `close`, `quit`
- [observed] On Windows the app ends when its window closes. On macOS it goes on running without a window, and a click on its icon in the Dock opens a new window with a new song. `close`, `without-window`
- [observed] Needs a decision: on macOS, quitting with unsaved changes and answering Close only closes the window. The app goes on running and has to be quit again. `quit`
- [observed] Needs a decision: on macOS, the items of the menu bar do nothing while there is no window. New does not open one. `without-window`
- [observed] Reload starts with a new song. `reload`
- [observed] Needs a decision: with unsaved changes, Reload asks whether to close the app. Close then closes the window instead of reloading. `reload`
- [observed] The window opens with the size and at the position it had when it was closed. `size-and-position`

## Pitfalls

- Reload is only in the menu bar of the desktop app. It is meant for development, but the versions in the stores have it too.
