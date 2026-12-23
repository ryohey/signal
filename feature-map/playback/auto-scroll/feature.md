# Follow the playback position

## What it does

Scrolls the screen during playback so that the playback position stays in view. It can be turned off.

## Ways in

- Click the auto scroll button (an arrow pointing to a bar) in the toolbar of the piano roll, arrange view or tempo screen: `turn-off`, `button-on-other-screens`

## Rules

- [observed] Auto scroll is on when the app starts. While the position is still well inside the screen, the view does not move; when it gets near the right edge, the view jumps ahead so that the position is near the left edge. `follow`
- [observed] With auto scroll off, the view stays where it is during playback. Turning it on again during playback brings the position back into view at once. `turn-off`
- [observed] The arrange view and the tempo screen follow the playback position too. The view does not go past the end of its scroll bar. `other-screens`
- [observed] The button is one setting for all screens: turning it off on one turns it off on the others. `button-on-other-screens`
- [observed] Scrolling away during playback while it is on brings the view straight back to the position. `scrolled-away`
- [observed] While nothing is playing, the view stays where it was scrolled to. `not-playing`

## Pitfalls

- With auto scroll on, another part of the song cannot be looked at during playback. Turn it off first.
