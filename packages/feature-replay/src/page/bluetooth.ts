export type PageBluetooth = {
  sendToInput: (data: number[]) => void
}

// Stands in for Bluetooth and a keyboard in reach. The browser remembers
// that the page was allowed to use it.
//
// Runs inside the page, see runtime.ts. Only for logs that open a song with
// "bluetooth".
export const installBluetooth = () => {
  const ALLOWED_KEY = "replay-bluetooth"

  const characteristic = Object.assign(new EventTarget(), {
    value: null as DataView | null,
    startNotifications: async () => characteristic,
    stopNotifications: async () => characteristic,
    readValue: async () => new DataView(new ArrayBuffer(0)),
  })
  const server = {
    connected: false,
    connect: async () => {
      server.connected = true
      return server
    },
    disconnect: () => {
      server.connected = false
      device.dispatchEvent(new Event("gattserverdisconnected"))
    },
    getPrimaryService: async () => ({
      getCharacteristic: async () => characteristic,
    }),
  }
  const device = Object.assign(new EventTarget(), {
    id: "replay-bluetooth",
    name: "Test Bluetooth Keyboard",
    gatt: server,
  })

  Object.defineProperty(navigator, "bluetooth", {
    value: {
      requestDevice: async () => {
        localStorage.setItem(ALLOWED_KEY, "true")
        return device
      },
      getDevices: async () =>
        localStorage.getItem(ALLOWED_KEY) === null ? [] : [device],
    },
  })

  window.__bluetooth = {
    sendToInput: (data) => {
      if (!server.connected) {
        return
      }
      // every message comes with the time in two bytes that start with a 1
      characteristic.value = new DataView(
        new Uint8Array([0x80, 0x80, ...data]).buffer,
      )
      characteristic.dispatchEvent(new Event("characteristicvaluechanged"))
    },
  }
}
