import type { SF1Instrument } from "@signal-app/sf1"
import { uniq } from "lodash-es"
import { drumKitProgramNumbers } from "../../../midi/GM"

// A SoundFont with about all of General MIDI follows its program numbers
const MIN_GM_PROGRAMS = 100
const MIN_SPECIAL_BANK = 120

// The first one that matches counts, so special names come before general ones
const programsByName: readonly [RegExp, number][] = [
  [/harpsichord/, 6],
  [/clavi/, 7],
  [/\b(fm|electric|e\.?) ?piano|rhodes|wurli/, 4],
  [/honky/, 3],
  [/piano|grand|upright/, 0],
  [/celesta/, 8],
  [/glocken/, 9],
  [/music ?box/, 10],
  [/vibraphone/, 11],
  [/marimba/, 12],
  [/xylophone/, 13],
  [/tubular/, 14],
  [/dulcimer/, 15],
  [/percussive organ/, 17],
  [/rock organ/, 18],
  [/church|pipe organ/, 19],
  [/accordion/, 21],
  [/harmonica/, 22],
  [/organ/, 16],
  [/synth.*bass|lately bass/, 38],
  [/(upright|double|acoustic|deep) bass|contrabass/, 32],
  [/pick(ed)? bass/, 34],
  [/fretless/, 35],
  [/slap/, 36],
  [/bass(?!oon)/, 33],
  [/ukulele|(nylon|classical|spanish).*guitar/, 24],
  [/distort/, 30],
  [/overdr/, 29],
  [/electric guitar|e-guitar/, 27],
  [/guitar/, 25],
  [/violin|fiddle/, 40],
  [/viola/, 41],
  [/cello/, 42],
  [/jaw harp/, 104],
  [/harp/, 46],
  [/timpani/, 47],
  [/synth.*strings/, 50],
  [/strings/, 48],
  [/choir|voice/, 52],
  [/synth.*brass/, 62],
  [/trumpet/, 56],
  [/trombone/, 57],
  [/tuba/, 58],
  [/french horn/, 60],
  [/brass/, 61],
  [/soprano sax/, 64],
  [/alto sax/, 65],
  [/baritone sax/, 67],
  [/sax/, 66],
  [/oboe/, 68],
  [/bassoon/, 70],
  [/clarinet/, 71],
  [/piccolo/, 72],
  [/recorder/, 74],
  [/ocarina/, 79],
  [/flute/, 73],
  [/square/, 80],
  [/\bsaw/, 81],
  [/\blead\b/, 80],
  [/new age/, 88],
  [/\bpad\b/, 89],
  [/sitar/, 104],
  [/banjo/, 105],
  [/shamisen/, 106],
  [/koto/, 107],
  [/kalimba/, 108],
  [/bagpipe/, 109],
  [/steel drum|\bhang\b/, 114],
  [/\bbell/, 14],
]

const findProgramByName = (name: string) =>
  programsByName.find(([pattern]) => pattern.test(name.toLowerCase()))?.[1]

const isGeneralMIDI = (instruments: readonly SF1Instrument[]) =>
  uniq(
    instruments.filter((i) => i.bank === 0 && !i.isDrum).map((i) => i.program),
  ).length >= MIN_GM_PROGRAMS

/**
 * The General MIDI program that sounds most like an instrument, for where the
 * instrument is not available. Returns undefined when nothing is known.
 */
export const getFallbackProgram = (
  instrument: SF1Instrument,
  // All of the same SoundFont
  instruments: readonly SF1Instrument[],
  fontName: string,
  isRhythmTrack: boolean,
): number | undefined => {
  const { name, bank, program } = instrument
  if (isRhythmTrack) {
    return drumKitProgramNumbers.includes(program) ? program : 0
  }
  if (instrument.isDrum) {
    return undefined
  }
  // Banks from 120 on are often a set of other sounds, such as those of the MT-32
  if (isGeneralMIDI(instruments) && bank < MIN_SPECIAL_BANK) {
    return program
  }
  return (
    findProgramByName(name) ??
    (instruments.length === 1 ? findProgramByName(fontName) : undefined) ??
    // Often left at 0, whatever the sound is
    (program === 0 || bank >= MIN_SPECIAL_BANK ? undefined : program)
  )
}
