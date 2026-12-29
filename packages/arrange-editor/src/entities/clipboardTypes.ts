import type { TrackEvent } from "@signal-app/core"
import { z } from "zod"

// Only checks what is needed to place the event
const TrackEventSchema = z.custom<TrackEvent>(
  (e) => z.object({ tick: z.number() }).safeParse(e).success,
)

export const ArrangeEventsClipboardDataSchema = z.object({
  type: z.literal("arrange_events"),
  events: z.record(
    z.union([z.number(), z.string()]).describe("trackIndex"),
    z.array(TrackEventSchema),
  ),
  selectedTrackIndex: z.number(),
})

export type ArrangeEventsClipboardData = z.infer<
  typeof ArrangeEventsClipboardDataSchema
>
