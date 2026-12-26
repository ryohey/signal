# Skip forward and back by a bar

## What it does

Moves the playback position to the start of the next bar, or back to the start of a bar.

## Ways in

- Click the fast forward or rewind button in the transport bar: `buttons`
- Press D (forward) or A (back): `keys`

## Rules

- [observed] Forward goes to the start of the next bar. `buttons`, `keys`
- [observed] Back from the middle of a bar goes to the start of that bar. From the start of a bar it goes to the bar before. `from-middle-of-bar`, `buttons`
- [observed] Back at the start of the song does nothing. `buttons`
- [observed] Bars follow the time signatures of the song. `time-signature`
- [observed] A bar that a time signature cuts short counts as a bar, and forward stops at the time signature after it. `incomplete-bar`
- [observed] Skipping during playback does not stop it. `while-playing`
- [observed] The piano roll scrolls so that the new position stays in view. `view-follows`
- [observed] Forward cannot pass a limit several bars after the last note (in a short song in 4/4, the fourth beat of bar 9, which is not the start of a bar). `view-follows`

## Pitfalls

- During playback the position moves on right after a skip, so back usually returns to the start of the current bar and not to the bar before.
