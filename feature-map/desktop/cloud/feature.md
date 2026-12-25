# Sign in and use cloud files in the desktop app

## What it does

In the desktop app a person signs in with their browser. While signed in, the items of the File menu in the menu bar work with songs in the cloud instead of files.

## Ways in

- Click Sign In at the top right: `sign-in-and-out`
- Click the name at the top right and choose Sign Out: `sign-in-and-out`
- Choose Save, Open, or New in the menu bar: `save-and-open`, `unsaved-changes`
- Choose Save As or Rename: `save-as-and-rename`
- Choose Import: `import`
- Open a MIDI file with the app from outside: `open-from-outside`
- Close the sign-in window without signing in: `sign-in-window`
- The rest of the sign-in on signalmidi.app [unrecorded: needs a real account]
- Export MIDI while signed in [unrecorded: the desktop app has no item for it]

## Rules

- [observed] Sign In opens no dialog in the app. Once the person has signed in with the browser, their name is at the top right, without a message. `sign-in-and-out`
- [observed] The menu under the name has Profile, User Settings, and Sign Out. After Sign Out, Save writes to a file again, here the file the song was opened from. `sign-in-and-out`
- [observed] Save stores the song in the cloud and says "Song created". Later saves say "Song saved". No file is written. `save-and-open`
- [observed] Open shows the dialog Files, and choosing a song opens it. `save-and-open`
- [observed] Save As asks for a name, starting from the current one, and stores a copy. Rename asks in an empty field and changes the name of the stored song. `save-as-and-rename`
- [observed] Needs a decision: Rename on a song that is not stored in the cloud yet stores it under the given name. `save-as-and-rename`
- [observed] With unsaved changes, Open and New ask "Do you want to save your changes to the song?". Cancel keeps the song, Yes saves it and goes on. `unsaved-changes`
- [observed] Closing the window with unsaved changes asks the same question as when signed out. `unsaved-changes`
- [observed] A file opened from outside replaces the song, and the next save stores it as a new song in the cloud. `open-from-outside`
- [observed] With unsaved changes, opening from outside asks "Do you want to save your changes to the song?" like Open. Cancel keeps the song, Yes saves it and goes on. `open-from-outside`
- [observed] Import replaces the song with the picked file and stores it in the cloud. `import`
- [observed] When the current song is already stored in the cloud, the imported song is stored as another song. `import`
- [observed] Needs a decision: with unsaved changes, answering No and then closing the file dialog still stores the current song in the cloud. `cancel-import`
- [observed] Import right after New stores the picked file under its own name, without asking for one. `import-after-new`
- [observed] Sign In opens a window of the app with signalmidi.app. Closing it changes nothing and shows no message. `sign-in-window`
- [observed] While somebody is signed in, a version older than signal-backend supports shows "Please update signal" at every start. Close or Escape dismisses it, and the person stays signed in. [unrecorded: the emulators support every version]

## Pitfalls

- A check of the song does not work while somebody is signed in to the desktop app, because it needs the File menu of the browser. Check the event list or the dialog Files instead.
- The dialog Files can open on top of another dialog that still waits for an answer.
