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
- [observed] When AI apps such as Claude or ChatGPT are connected to the account, User Settings lists them. Disconnect ends the access of an app at once.
- [observed] Delete Account first asks for confirmation and says that all songs and accounts stored in the cloud will be deleted and cannot be restored. `cancel`
- [observed] Cancel in the confirmation closes it, and the person stays signed in. `cancel`
- [observed] Delete closes the confirmation and signs the person out without a message, also after a reload. `delete`

## Pitfalls

- The API of the repository signal-backend removes the songs of the person, published ones too, then the profile and the account. Its tests check this, and no log does.
- For versions from before the API, replays stand in for the function that deletes the account.
- The menu under the name on the pages with published songs has Edit Profile and no User Settings. The account is deleted from the app.
