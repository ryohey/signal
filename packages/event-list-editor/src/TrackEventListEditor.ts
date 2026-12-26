import { isSetTempoEvent, type Track, type TrackEvent } from "@signal-app/core"
import { ObservableValue, type Unsubscribe } from "@signal-app/observable"
import type { EventListClipboardData } from "./entities/clipboardTypes"
import {
  createNewEvent,
  type NewEventKind,
  type NewNoteAttributes,
} from "./entities/createNewEvent"
import { getEventController } from "./entities/EventController"
import type { EventListItem } from "./entities/EventListItem"
import { getEventsByIdsOrAll } from "./trackQueries/queries"

const isCopyable = (event: TrackEvent) =>
  event.type === "channel" || isSetTempoEvent(event)

// Unlike the other domain editors (tempo/control/pianoroll/arrange), this
// editor's items are heterogeneous by design - it's a generic inspector over
// whatever TrackEvent subtype is currently in view - so there's no single
// simplified DTO to compose mutations from. A plain class is enough: each
// method is a thin, single-call delegation to an existing core Track mutator
// or query, not a point-free combinator built from smaller primitives.
export class TrackEventListEditor {
  private readonly _items = new ObservableValue<readonly EventListItem[]>([])
  private _selectedIds: readonly number[] = []
  // Recreated only in updateSelectedIds, not per checked event.
  private _matchesSelection: (e: TrackEvent) => boolean = () => true
  private readonly unsubscribeEventsChanged: Unsubscribe

  constructor(private readonly track: Track) {
    this.updateItems()
    this.unsubscribeEventsChanged = this.track.subscribeEventsChanged(
      (e) => this._matchesSelection(e),
      this.updateItems,
    )
  }

  dispose = () => {
    this.unsubscribeEventsChanged()
  }

  // ids: which events to show. Empty means show every event in the track.
  updateSelectedIds = (ids: readonly number[]) => {
    this._selectedIds = ids
    const idSet = new Set(ids)
    this._matchesSelection =
      ids.length > 0 ? (e) => idSet.has(e.id) : () => true
    this.updateItems()
  }

  private updateItems = () => {
    const events = getEventsByIdsOrAll(this._selectedIds)(this.track)
    this._items.set(
      events.map((e) => ({
        id: e.id,
        tick: e.tick,
        controller: getEventController(e),
      })),
    )
  }

  get items(): readonly EventListItem[] {
    return this._items.value
  }

  get onItemsChanged() {
    return this._items.onChanged
  }

  // Returns the id of the new event, or undefined if the track cannot have it.
  // Later events stay where they are.
  insertEvent = (
    kind: NewEventKind,
    tick: number,
    noteAttributes: NewNoteAttributes,
  ): number | undefined => {
    const event = createNewEvent(kind, tick, noteAttributes)(this.track)
    return this.track.addEvents([event])[0]?.id
  }

  // Meta events other than the tempo occur once, or belong to other events.
  canCopyEvent = (id: number): boolean => {
    const event = this.track.getEventById(id)
    return event !== undefined && isCopyable(event)
  }

  // Copies the event to the same tick and returns the id of the copy.
  duplicateEvent = (id: number): number | undefined =>
    this.canCopyEvent(id)
      ? this.addCopies(this.getEventWithLyric(id))
      : undefined

  getEventClipboardData = (id: number): EventListClipboardData | null =>
    this.canCopyEvent(id)
      ? {
          type: "event_list_events",
          events: this.getEventWithLyric(id),
        }
      : null

  // Returns the id of the new event, or undefined if the track cannot have it.
  pasteEvent = (
    data: EventListClipboardData,
    tick: number,
  ): number | undefined => {
    const events = data.events.map((e): TrackEvent => ({ ...e, tick }))
    return events.some(isSetTempoEvent) && !this.track.isConductorTrack
      ? undefined
      : this.addCopies(events)
  }

  private getEventWithLyric = (id: number): TrackEvent[] =>
    [this.track.getEventById(id), this.track.getNoteLyric(id)].filter(
      (e) => e !== undefined,
    )

  // The ids of the originals keep the copy of a lyric linked to its note
  private addCopies = (events: readonly TrackEvent[]): number | undefined =>
    this.track.addEvents(events)[0]?.id

  removeEvent = (id: number): void => {
    this.track.removeEvents([id])
  }

  updateEvent = (id: number, patch: Record<string, unknown>): void => {
    this.track.updateEvent(id, patch)
  }
}
