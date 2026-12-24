# Open the desktop app with a MIDI file

## What it does

A MIDI file can be opened from outside of the app, for example with a double click in the Finder.

## Ways in

- On macOS, open a file while the app is running: `while-running`
- On macOS, open a file after closing the window: `after-closing-the-window`
- On macOS, open a file while the app is not running [unrecorded: the scripts cannot look inside an app that macOS started. The song did open when tried by hand on 2026-12-23]
- On Windows, start signal.exe with a file: `start-with-file`
- On Windows, start the app a second time: `start-twice`
- On Windows, double click a file [unrecorded: the package for the Microsoft Store does not tell Windows that it opens MIDI files]

## Rules

- [observed] On macOS the file replaces the song. With unsaved changes the app asks first. `while-running`
- [observed] On macOS, a file that is opened after the window was closed opens in a new window. `after-closing-the-window`
- [observed] On Windows, starting signal.exe with a file opens it, and Save writes to that file. `start-with-file`
- [observed] On Windows only one app runs at a time. Starting it again brings the window of the first one to the front, and opens the given file there. With unsaved changes the app asks first. `start-twice`

## Pitfalls

- Up to version 0.4.0 a file given to signal.exe was ignored, and starting the app again opened a second window that never finished loading.
