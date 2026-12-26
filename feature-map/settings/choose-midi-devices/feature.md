# Choose MIDI inputs and outputs

## What it does

Chooses which MIDI keyboards the app listens to, which synthesizers and built-in sound it plays to, and which track receives what is played on a keyboard.

## Ways in

- Press Settings, then MIDI, then the check box of an output: `enable-output`
- Press Settings, then MIDI, then the check box of an input: `enable-input`
- Bluetooth MIDI devices [unrecorded: needs a device]
- What the built-in sound plays [unrecorded: needs a SoundFont]

## Rules

- [observed] The devices that are connected when the app starts are listed, also an output on a computer without any input. `enable-output`, `output-without-input`
- [observed] A connected synthesizer is off until it is checked. While it is checked, playback is sent to it, and after unchecking it nothing is sent. `enable-output`
- [observed] The record button is only there while an input is checked. `enable-input`
- [observed] The checked devices, including the unchecked built-in sound, and the routing choice (Active Track or Multi Track) stay after the page is reloaded. `kept-after-reload`

## Pitfalls

- The built-in sound, Signal Factory Sound, is on from the start and is listed among the outputs.
