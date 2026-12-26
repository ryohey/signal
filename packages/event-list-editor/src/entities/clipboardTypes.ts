import { z } from "zod"

export const EventListClipboardDataSchema = z.object({
  type: z.literal("event_list_events"),
  // the lyric of a note follows it
  events: z.array(z.any().describe("TrackEvent")),
})

export type EventListClipboardData = z.infer<
  typeof EventListClipboardDataSchema
>
