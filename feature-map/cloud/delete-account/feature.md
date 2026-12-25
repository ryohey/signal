# See the profile and delete the account

## What it does

From the menu under the name at the top right of the app, a signed-in person can open their public profile, open their settings, and delete their account.

## Ways in

- Click the name at the top right and choose Profile: `profile`
- Click the name, choose User Settings, then press Profile: `profile`
- Click the name, choose User Settings, then Delete Account, then Delete: `delete`
- Leave the confirmation with Cancel: `cancel`

## Rules

- [observed] Profile in the menu opens the page of the person on signalmidi.app in a new window. `profile`
- [observed] User Settings opens a dialog with Profile and Delete Account. Profile there opens the same page and leaves the dialog open. Cancel closes it. `profile`
- [observed] Delete Account first asks for confirmation and says that all songs and accounts stored in the cloud will be deleted and cannot be restored. `cancel`
- [observed] Cancel in the confirmation closes it, and the person stays signed in. `cancel`
- [observed] Delete closes the confirmation and signs the person out without a message, also after a reload. `delete`

## Pitfalls

- The function deleteAccount in the repository signal-backend removes the songs of the person, published ones too, then the profile and the account. Replays stand in for it, so no log checks this.
- The function has to be deployed before a version of the app that calls it. Without it, Delete shows a message and the account stays.
- To check the function itself, start the emulators with `pnpm run firebase` and delete an account in the app that `pnpm dev` starts.
- The menu under the name on the pages with published songs has Edit Profile and no User Settings. The account is deleted from the app.
