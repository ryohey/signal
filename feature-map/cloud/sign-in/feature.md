# Sign in and out

## What it does

Signs a person in with an account of Google, GitHub or Apple, and out again. While signed in, the tab at the top right shows the name of the person, and the File menu of the app works with songs in the cloud.

## Ways in

- Click Sign In at the top right of the app, then choose a provider: `google`
- Choose "Sign up to use cloud save" in the File menu of the app: `file-menu`
- Sign out: click the name at the top right and choose Sign Out: `sign-out`

## Rules

- [observed] Choosing Google signs the person in, closes the dialog, shows "Successfully signed in" and shows the name at the top right. `google`
- [observed] Signing in with GitHub works from the dialog that the File menu opens. `file-menu`
- [observed] Without an account chosen in the window of the provider, the dialog stays open. Close then leaves the person signed out, without a message. `close-without-signing-in`
- [observed] The window of the provider opens at the click, even when Google takes long to load. It says "Loading..." until then.
- [observed] When the browser blocks the window of the provider, the dialog stays open and says so.
- [observed] Signed out, the File menu offers New, Open, Save, Save As, Download MIDI File, "Sign up to use cloud save" and Export. `close-without-signing-in`
- [observed] Signed in, the File menu has Import MIDI and Export MIDI instead of Save As and Download MIDI File, and no "Sign up to use cloud save". `google`, `file-menu`
- [observed] The person stays signed in after reloading the page. `sign-out`
- [observed] In the app, the menu under the name has Profile, User Settings and Sign Out. `sign-out`
- [observed] Signing out brings back Sign In and the File menu for signed-out people. `sign-out`

## Pitfalls

- The File menu lists only what can be chosen at the moment, so Save is missing while there is nothing to save.
