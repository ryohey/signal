export type MouseDownHandler<
  Params extends unknown[] = [],
  Event = MouseEvent,
> = (e: Event, ...params: Params) => void
