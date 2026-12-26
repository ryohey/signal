import styled from "@emotion/styled"
import type { FC } from "react"
import bass from "../assets/instruments/bass.png"
import brass from "../assets/instruments/brass.png"
import chromaticPercussion from "../assets/instruments/chromatic-percussion.png"
import drumKit from "../assets/instruments/drum-kit.png"
import ensemble from "../assets/instruments/ensemble.png"
import ethnic from "../assets/instruments/ethnic.png"
import guitar from "../assets/instruments/guitar.png"
import organ from "../assets/instruments/organ.png"
import percussive from "../assets/instruments/percussive.png"
import piano from "../assets/instruments/piano.png"
import pipe from "../assets/instruments/pipe.png"
import reed from "../assets/instruments/reed.png"
import soundEffects from "../assets/instruments/sound-effects.png"
import strings from "../assets/instruments/strings.png"
import synthEffects from "../assets/instruments/synth-effects.png"
import synthLead from "../assets/instruments/synth-lead.png"
import synthPad from "../assets/instruments/synth-pad.png"
import { getCategoryIndex } from "../midi/GM"

// General MIDI program families, in groups of eight programs.
const categoryIcons = [
  piano,
  chromaticPercussion,
  organ,
  guitar,
  bass,
  strings,
  ensemble,
  brass,
  reed,
  pipe,
  synthLead,
  synthPad,
  synthEffects,
  ethnic,
  percussive,
  soundEffects,
]

const Icon = styled.img`
  vertical-align: middle;
  flex-shrink: 0;
`

export const InstrumentIcon: FC<{
  programNumber?: number
  isRhythmTrack?: boolean
  size?: number
}> = ({ programNumber = 0, isRhythmTrack = false, size = 18 }) => (
  <Icon
    src={
      isRhythmTrack ? drumKit : categoryIcons[getCategoryIndex(programNumber)]
    }
    width={size}
    height={size}
    alt=""
    draggable={false}
  />
)
