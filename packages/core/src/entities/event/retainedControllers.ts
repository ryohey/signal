import { type ControllerEvent, MIDIControlEvents } from "midifile-ts"
import type { TrackEventOf } from "./TrackEvent"

type Controller = TrackEventOf<ControllerEvent>

const RPN = {
  msb: MIDIControlEvents.REGIST_PARM_NUM_MSB,
  lsb: MIDIControlEvents.REGIST_PARM_NUM_LSB,
}
const NRPN = {
  msb: MIDIControlEvents.NONREG_PARM_NUM_MSB,
  lsb: MIDIControlEvents.NONREG_PARM_NUM_LSB,
}
const DATA_ENTRIES: readonly number[] = [
  MIDIControlEvents.MSB_DATA_ENTRY,
  MIDIControlEvents.LSB_DATA_ENTRY,
]
const DATA_STEPS: readonly number[] = [
  MIDIControlEvents.DATA_INCREMENT,
  MIDIControlEvents.DATA_DECREMENT,
]

/**
 * The controller events that still have an effect after all of the given ones,
 * in the order they were sent. The events must be ordered by tick.
 *
 * That is the last event of every controller, except for registered parameters
 * such as the pitch bend range. Those share the same controllers: a parameter
 * is selected first, and the data that follows belongs to it. So the last data
 * of every parameter is kept, together with its selection.
 */
export const getRetainedControllers = (
  events: readonly Controller[],
): Controller[] => {
  // A key moves to the end when it is written again
  const retained = new Map<string, Controller[]>()
  const write = (key: string, value: Controller[]) => {
    retained.delete(key)
    retained.set(key, value)
  }

  const selections = {
    rpn: new Map<number, Controller>(),
    nrpn: new Map<number, Controller>(),
  }
  let selected: keyof typeof selections | null = null

  for (const e of events) {
    const type = e.controllerType
    if (type === RPN.msb || type === RPN.lsb) {
      selected = "rpn"
      selections.rpn.set(type, e)
    } else if (type === NRPN.msb || type === NRPN.lsb) {
      selected = "nrpn"
      selections.nrpn.set(type, e)
    } else if (DATA_ENTRIES.includes(type) || DATA_STEPS.includes(type)) {
      if (selected === null) {
        continue
      }
      const selection = [...selections[selected].values()].sort(
        (a, b) => b.controllerType - a.controllerType,
      )
      const key = [
        selected,
        ...selection.map((s) => `${s.controllerType}=${s.value}`),
      ].join()
      // An entry replaces the previous one and the steps from there
      const previous = (retained.get(key) ?? []).filter(
        (d) =>
          (DATA_ENTRIES.includes(d.controllerType) &&
            d.controllerType !== type) ||
          (DATA_STEPS.includes(type) && !isSelection(d)),
      )
      write(key, [...selection, ...previous, e])
    } else {
      write(`controller ${type}`, [e])
    }
  }

  return [
    ...[...retained.values()].flat(),
    // Data that comes later belongs to the parameter selected last
    ...(selected === null ? [] : selections[selected].values()),
  ]
}

const isSelection = ({ controllerType }: Controller) =>
  [RPN.msb, RPN.lsb, NRPN.msb, NRPN.lsb].some((t) => t === controllerType)
