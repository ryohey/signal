# Close and quit the desktop app

## What it does

The desktop app has one window. It asks before unsaved changes are lost, and opens again where it was.

## Ways in

- Close the window with its button, or with Close in the menu bar: `close`
- Quit the app from the menu bar or the Dock: `quit`
- Start the app again: `size-and-position`, `background`
- On macOS, click the icon in the Dock, or choose New or Open, after closing the window: `without-window`

## Rules

- [observed] With unsaved changes, closing the window and quitting ask first, with Close and Cancel. Cancel keeps the window and the song. `close`, `quit`
- [observed] On Windows the app ends when its window closes. On macOS it goes on running without a window, and a click on its icon in the Dock opens a new window with a new song. `close`, `without-window`
- [observed] Quitting with unsaved changes and answering Close ends the app. `quit`
- [observed] On macOS, while there is no window, New and Open in the menu bar open one. Items that need a song do nothing. `without-window`
- [observed] The menu bar has no Reload, which would drop the song. It is only there while developing. [unrecorded: the script of the menu bar checks it, see desktop/edit-menu]
- [observed] The window appears once its page is drawn, or after 5 seconds. Until the page is drawn it has the background color of the theme that was used last, not white. `background`
- [observed] The window opens with the size and at the position it had when it was closed. `size-and-position`

## Pitfalls

- Up to version 0.4.0 the View menu had Reload. With unsaved changes it closed the app.
