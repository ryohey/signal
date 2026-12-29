import type { TrackEvent } from "@signal-app/core"
import { z } from "zod"

// Only checks what is needed to place the event
const TrackEventSchema = z.custom<TrackEvent>(
  (e) => z.object({ tick: z.number() }).safeParse(e).success,
)

export const EventListClipboardDataSchema = z.object({
  type: z.literal("event_list_events"),
  // the lyric of a note follows it
  events: z.array(TrackEventSchema),
})

export type EventListClipboardData = z.infer<
  typeof EventListClipboardDataSchema
>
