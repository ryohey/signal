import { z } from "zod"

export const EventListClipboardDataSchema = z.object({
  type: z.literal("event_list_events"),
  // all on one tick: an event and, for a note, its lyric
  events: z.array(z.any().describe("TrackEvent")),
})

export type EventListClipboardData = z.infer<
  typeof EventListClipboardDataSchema
>
