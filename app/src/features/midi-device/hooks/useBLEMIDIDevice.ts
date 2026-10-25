import { atom, useAtomValue, useSetAtom } from "jotai"
import { useCallback, useSyncExternalStore } from "react"
import { BLEMIDI } from "web-ble-midi"
import { bluetoothMIDIDeviceStore } from "../../../services/services"
import type { Device } from "./useMIDIDevice"

export function useBLEMIDIDevice() {
  const btInputs = useBTInputs()
  const btEnabledInputs = useBTEnabledInputs()
  const inputDevices: Device[] = btInputs.map((d) => ({
    id: d.id,
    name: d.name ?? "Bluetooth MIDI Device",
    isConnected: btInputs.some((i) => i.id === d.id),
    isEnabled: btEnabledInputs[d.id],
    isBluetooth: true,
  }))

  return {
    inputDevices,
    isBluetoothSupported: BLEMIDI.isSupported(),
    isLoading: useAtomValue(isLoadingAtom),
    requestError: useAtomValue(requestErrorAtom),
    requestBluetoothMIDIDevice: useSetAtom(requestBluetoothMIDIDeviceAtom),
    setInputEnable: useCallback(
      (deviceId: string, isEnabled: boolean) => {
        bluetoothMIDIDeviceStore.setInputEnable(deviceId, isEnabled)
      },
      [bluetoothMIDIDeviceStore],
    ),
  }
}

function useBTInputs() {
  return useSyncExternalStore(
    bluetoothMIDIDeviceStore.onInputsChanged.subscribe,
    () => bluetoothMIDIDeviceStore.inputs,
  )
}

function useBTEnabledInputs() {
  return useSyncExternalStore(
    bluetoothMIDIDeviceStore.onEnabledInputsChanged.subscribe,
    () => bluetoothMIDIDeviceStore.enabledInputs,
  )
}

// atoms
const isLoadingAtom = atom(false)
const requestErrorAtom = atom<Error | null>(null)

// actions
const requestBluetoothMIDIDeviceAtom = atom(null, async (_get, set) => {
  set(isLoadingAtom, true)
  set(requestErrorAtom, null)
  try {
    const device = await BLEMIDI.scan()
    bluetoothMIDIDeviceStore.registerDevice(device)
    await bluetoothMIDIDeviceStore.setInputEnable(device.id, true)
  } catch (e) {
    set(requestErrorAtom, e as Error)
  } finally {
    set(isLoadingAtom, false)
  }
})
