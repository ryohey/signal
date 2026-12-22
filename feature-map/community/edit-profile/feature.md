# Edit the profile

## What it does

Changes the display name and the bio that others see. Both are on the Edit Profile page and are saved with Save.

## Ways in

- Edit Profile in the menu under your name, on the pages of the community: `change-name-and-bio`
- The address of the page, /profile: `saved-after-reload`
- There is no cancel button. Changes are dropped by going to another page: `leave-without-saving`

## Rules

- [observed] A new profile has the name of the account and an empty bio. `change-name-and-bio`
- [observed] Save keeps the name and the bio and says that the profile was updated. The new name shows in the menu at once, and the bio on your own page. `change-name-and-bio`
- [observed] The saved name and bio are still there after reloading. `saved-after-reload`
- [observed] Leaving the page without Save keeps the old name and bio. `leave-without-saving`
- [observed] Without signing in, the page asks to sign in. After signing in to an account that was used before, the fields appear. `signed-out`
- [observed] Needs a decision: when a new account signs in on this page itself, the page says that it failed to load the profile and keeps loading. The fields appear after reloading. `first-sign-in-on-profile`
- [observed] Needs a decision: after the name is changed, songs published before keep showing the old name in the list of recent tracks. `published-songs-keep-old-name`
- [observed] Needs a decision: an empty name can be saved, and then no name shows in the menu. `empty-name`

## Pitfalls

- Signing in on this page needs a new account step in a log, even if the same person signed in before.
