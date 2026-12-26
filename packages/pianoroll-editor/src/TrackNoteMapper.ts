import {
  isNoteEvent,
  type TrackEventStore,
  type NoteEvent as TrackNoteEvent,
} from "@signal-app/core"
import type { NoteCopy, NoteEvent } from "./entities"
import type { PianoRollMutationContext } from "./mutations"
import type { PianoRollQueryContext } from "./queries"

export class TrackNoteMapper
  implements PianoRollQueryContext, PianoRollMutationContext
{
  constructor(private readonly track: TrackEventStore) {}

  // query

  getNoteById = (id: number) => {
    const event = this.track.getEventById(id)
    if (event && isNoteEvent(event)) {
      return event
    }
    return undefined
  }

  getNoteLyric = (id: number) => this.track.getNoteLyric(id)?.text

  getAllNotes = () => this.track.getEvents().filter(isNoteEvent)

  // mutation

  addNote = ({ lyric, ...note }: NoteCopy) => {
    const event = this.track.addEvent<TrackNoteEvent>({
      ...note,
      type: "channel",
      subtype: "note",
    } as const)
    if (lyric !== undefined) {
      this.track.setNoteLyric(event.id, lyric)
    }
    return event
  }

  removeNote = (id: number) => this.track.removeEvent(id)

  updateNote = (update: Partial<NoteEvent> & { id: number }) =>
    this.track.updateEvent(update.id, update) as NoteEvent
}
