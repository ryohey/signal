import { atom, useAtomValue, useSetAtom } from "jotai"
import { useEffect, useSyncExternalStore } from "react"
import { usePlayer } from "../../../hooks/usePlayer"
import MIDIDeviceOutput from "../../../services/MIDIDeviceOutput"
import {
  bluetoothMIDIDeviceStore,
  midiDeviceStore,
  midiInput,
  synth,
  synthGroup,
} from "../../../services/services"

export interface Device {
  id: string
  name: string
  isConnected: boolean
  isEnabled: boolean
  isBluetooth?: boolean
}

export function MIDIDeviceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useSyncOutputDevices()

  return children
}

export function useMIDIDevice() {
  const inputs = useAtomValue(inputsAtom)
  const outputs = useAtomValue(outputsAtom)
  const enabledInputs = useEnabledInputs()
  const enabledOutputs = useEnabledOutputs()
  const isFactorySoundEnabled = useIsFactorySoundEnabled()

  const inputDevices: Device[] = inputs.map((device) => ({
    id: device.id,
    name: formatName(device),
    isConnected: device.state === "connected",
    isEnabled: enabledInputs[device.id],
    isBluetooth: false,
  }))

  const outputDevices: Device[] = [
    {
      ...factorySound,
      isEnabled: isFactorySoundEnabled,
    },
    ...outputs.map((device) => ({
      id: device.id,
      name: formatName(device),
      isConnected: device.state === "connected",
      isEnabled: enabledOutputs[device.id],
      isBluetooth: false,
    })),
  ]

  return {
    inputDevices,
    outputDevices,
    isLoading: useAtomValue(isLoadingAtom),
    requestError: useAtomValue(requestErrorAtom),
    midiInputRouting: useMidiInputRouting(),
    initMIDIDevice: useSetAtom(requestMIDIAccessAtom),
    setInputEnable: (deviceId: string, isEnabled: boolean) => {
      midiDeviceStore.setInputEnable(deviceId, isEnabled)
    },
    setMidiInputRouting: midiDeviceStore.setMidiInputRouting,
    setOutputEnable: (deviceId: string, isEnabled: boolean) => {
      if (deviceId === factorySound.id) {
        midiDeviceStore.isFactorySoundEnabled = isEnabled
      } else {
        midiDeviceStore.setOutputEnable(deviceId, isEnabled)
      }
    },
  }
}

function useEnabledInputs() {
  return useSyncExternalStore(
    midiDeviceStore.onEnabledInputsChanged.subscribe,
    () => midiDeviceStore.enabledInputs,
  )
}

function useEnabledOutputs() {
  return useSyncExternalStore(
    midiDeviceStore.onEnabledOutputsChanged.subscribe,
    () => midiDeviceStore.enabledOutputs,
  )
}

function useIsFactorySoundEnabled() {
  return useSyncExternalStore(
    midiDeviceStore.onIsFactorySoundEnabledChanged.subscribe,
    () => midiDeviceStore.isFactorySoundEnabled,
  )
}

function useMidiInputRouting() {
  return useSyncExternalStore(
    midiDeviceStore.onMidiInputRoutingChanged.subscribe,
    () => midiDeviceStore.midiInputRouting,
  )
}

const formatName = (device: MIDIPort) =>
  (device?.name ?? "") +
  ((device.manufacturer?.length ?? 0) > 0 ? `(${device.manufacturer})` : "")

const factorySound = {
  id: "signal-midi-app",
  name: "Signal Factory Sound",
  isConnected: true,
}

export function useBTEnabledInputs() {
  return useSyncExternalStore(
    bluetoothMIDIDeviceStore.onEnabledInputsChanged.subscribe,
    () => bluetoothMIDIDeviceStore.enabledInputs,
  )
}

export const useCanRecord = () => {
  const enabledInputs = useEnabledInputs()
  const enabledBTInputs = useBTEnabledInputs()
  return [enabledInputs, enabledBTInputs].some((inputs) =>
    Object.values(inputs).includes(true),
  )
}

// atoms
const isLoadingAtom = atom(false)
const requestErrorAtom = atom<Error | null>(null)
const inputsAtom = atom<readonly MIDIInput[]>([])
const outputsAtom = atom<readonly MIDIOutput[]>([])

// actions
const requestMIDIAccessAtom = atom(null, async (_get, set) => {
  try {
    set(isLoadingAtom, true)
    set(inputsAtom, [])
    set(outputsAtom, [])

    if (navigator.requestMIDIAccess === undefined) {
      throw new Error("Web MIDI API is not supported by your browser")
    }

    const midiAccess = await navigator.requestMIDIAccess({
      sysex: true,
    })

    const updateDevices = () => {
      set(inputsAtom, Array.from(midiAccess.inputs.values()))
      set(outputsAtom, Array.from(midiAccess.outputs.values()))
    }
    // The devices that are already connected do not cause an event
    updateDevices()
    midiAccess.onstatechange = updateDevices

    midiInput.connect(midiAccess)
  } catch (error) {
    set(requestErrorAtom, error as Error)
  } finally {
    set(isLoadingAtom, false)
  }
})

// sync synthGroup.output to enabledOutputIds/isFactorySoundEnabled
function useSyncOutputDevices() {
  const { allSoundsOff } = usePlayer()
  const outputs = useAtomValue(outputsAtom)
  const enabledOutputs = useEnabledOutputs()
  const isFactorySoundEnabled = useIsFactorySoundEnabled()

  return useEffect(() => {
    allSoundsOff()

    const midiDeviceEntries = outputs.map((device) => ({
      synth: new MIDIDeviceOutput(device),
      isEnabled: enabledOutputs[device.id],
    }))

    synthGroup.outputs = [
      {
        synth,
        isEnabled: isFactorySoundEnabled,
      },
      ...midiDeviceEntries,
    ]
  }, [outputs, enabledOutputs, isFactorySoundEnabled, allSoundsOff])
}
