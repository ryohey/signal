import { flow } from "lodash-es"
import { type PianoNotesClipboardData, toNotesClipboardData } from "../entities"
import { getNotesWithLyrics } from "./queries"
import type { PianoRollEditorQuery } from "./type"

export const getNotesClipboardData = (
  noteIds: readonly number[],
  startTick?: number,
): PianoRollEditorQuery<PianoNotesClipboardData | null> =>
  flow(getNotesWithLyrics(noteIds), toNotesClipboardData(startTick))
